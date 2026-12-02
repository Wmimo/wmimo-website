# Cross-Platform Proxy Client Development Practical Guide

Comprehensive guide covering system proxy, TUN/VPN, DNS Fake-IP, loop prevention, Platform Adapter and mobile embedding.

> [!NOTE]
> **Target Cores:** Mihomo / sing-box and related proxy cores **Client Frameworks:** Flutter / Rust / Electron / Native GUI **Platforms:** Windows, Linux, macOS, Android, iOS **Objective:** From System Proxy, TUN/VPN, DNS, and routing loops to Rust Platform Adapters and mobile embedding, establish an actionable architecture for cross-platform proxy clients.

## 0. Clarify First: What Are We Actually Developing?

A proxy client is not as simple as "importing a subscription URL and launching a proxy core".

A production client must solve at least three core problems:

1. **Core: How should traffic be processed?**
2. **Platform: How does OS traffic enter the Core?**
3. **GUI / Backend: How does the user control Core and Platform?**

Therefore, the entire architecture can be decomposed into:

```
┌──────────────────────────────────────────────┐
│                    GUI                       │
│       Flutter / Tauri / Native / Electron   │
└──────────────────────┬───────────────────────┘
                       │
                       │ IPC / FFI / API
                       ▼
┌──────────────────────────────────────────────┐
│               Client Backend                 │
│                                              │
│  配置 / 订阅 / 节点 / 状态机 / 生命周期 / 日志 │
└───────────────┬───────────────────┬──────────┘
                │                   │
                ▼                   ▼
       ┌────────────────┐   ┌──────────────────┐
       │   Proxy Core   │   │ Platform Adapter │
       │                │   │                  │
       │ Mihomo         │   │ Windows          │
       │ sing-box       │   │ Linux            │
       │                │   │ macOS            │
       │ DNS            │   │ Android          │
       │ Routing        │   │ iOS              │
       │ Proxy          │   │                  │
       │ TUN/tun2socks  │   │ System / TUN/VPN  │
       └────────┬───────┘   └────────┬─────────┘
                │                    │
                └──────────┬─────────┘
                           ▼
                  Operating System
```

Core Principle:

> [!NOTE]
> **GUI is not responsible for proxy traffic. Client Backend is not responsible for low-level networking. Proxy Core handles proxy logic, while Platform Adapter handles OS network interception.**

This principle forms the cornerstone of all subsequent architecture design.

---

## 1. Two Fundamental Operating Modes of Proxy Clients

The vast majority of proxy clients can be abstracted into two operating modes:

```
System Proxy
TUN / VPN
```

They are not two distinct "proxy protocols", but two **mechanisms for delivering traffic to the Proxy Core**.

---

## 2. System Proxy: Applications Actively Connect to Core

The logic behind System Proxy is very straightforward.

Assume the Core listens on:

```
HTTP   127.0.0.1:7890
SOCKS  127.0.0.1:7891
```

The client updates operating system proxy settings:

```
HTTP  → 127.0.0.1:7890
HTTPS → 127.0.0.1:7890
SOCKS → 127.0.0.1:7891
```

Data flow:

```
Application
     │
     │ HTTP / HTTPS / SOCKS
     ▼
OS Proxy Configuration
     │
     ▼
127.0.0.1:7890
     │
     ▼
Proxy Core
     │
     ├── DIRECT
     │
     └── PROXY
```

The most critical concept here is:

> [!NOTE]
> **System Proxy does not intercept IP-layer packets. It merely notifies proxy-aware applications: "If you need a proxy, connect to this address."**

Consequently:

```
浏览器
     ↓
读取系统代理
     ↓
127.0.0.1:7890
     ↓
Core
```

May work normally.

However:

```
某些游戏
某些后台服务
某些 CLI
某些 UDP 应用
某些自己实现网络栈的程序
```

May completely ignore system proxy configuration.

Thus, the characteristics of System Proxy are:

| Feature | System Proxy |
| --- | --- |
| Implementation Difficulty | Low |
| Privilege Requirements | Low (Standard User) |
| CPU Overhead | Low |
| Full System Interception | No |
| UDP Support | Application-Dependent |
| Gaming Traffic | Not Guaranteed |
| Background Daemons | Not Guaranteed |
| DNS Handling | May Bypass Core |

---

## 3. TUN: Direct IP-Layer Traffic Interception

The TUN approach operates on a completely different paradigm.

System Proxy:

```
应用 → 主动连接代理
```

TUN Mode:

```
应用 → 操作系统网络栈 → TUN → Core
```

Typical data flow:

```
Application
     │
     ▼
Operating System Network Stack
     │
     ▼
TUN Interface
     │
     │ IPv4 / IPv6 Packet
     ▼
Tun2socks / User-space Network Stack
     │
     │ TCP / UDP
     ▼
Proxy Core
     │
     ├── DNS
     ├── Routing
     ├── DIRECT
     └── PROXY
     │
     ▼
Physical Network
     │
     ▼
Internet
```

Hence:

```
System Proxy
= 应用主动使用代理

TUN
= 系统把 IP 流量送到虚拟网络接口
```

---

## 4. Why Can TUN Packets Not Be Directly Passed to SOCKS?

This is the key to understanding TUN virtual network adapters.

What TUN reads from the kernel is:

```
IPv4 / IPv6 Packet
```

For example, an individual TCP packet:

```
┌────────────────────────────────┐
│ IPv4 Header                    │
├────────────────────────────────┤
│ TCP Header                     │
├────────────────────────────────┤
│ Application Payload            │
└────────────────────────────────┘
```

Whereas proxy protocols like SOCKS5, Shadowsocks, VLESS, and Trojan require:

```
TCP Stream
```

Or:

```
UDP Datagram
```

Therefore, a protocol translation layer is mandatory:

```
L3 IP Packet
      │
      ▼
┌──────────────────┐
│   tun2socks       │
│ / user-space stack│
└────────┬─────────┘
         │
         ▼
TCP / UDP
         │
         ▼
Proxy Protocol
```

Common implementation strategies include:

```
gVisor Netstack
lwIP
系统网络栈
Core 自带用户态协议栈
```

Do not mistake tun2socks for "yet another proxy server".

It solves the fundamental challenge:

> [!NOTE]
> **How to reconstruct IP packets from TUN into bidirectional TCP / UDP streams that the Core can process.**

---

## 5. The Most Dangerous TUN Pitfall: Routing Loop

This is the foremost problem that must be resolved when developing a TUN client.

Suppose:

```
代理服务器：
1.2.3.4:443
```

Under normal operation:

```
Core
 ↓
1.2.3.4:443
 ↓
Internet
```

However, you configured a default route:

```
0.0.0.0/0 → TUN
```

As a result, connections initiated by the Core itself are recirculated into:

```
TUN
 ↓
Core
 ↓
TUN
 ↓
Core
 ↓
...
```

Triggering an infinite loop:

```
Routing Loop
```

The devastating symptoms typically include:

- CPU spikes to 100%
- Massive bandwidth storm
- Core repeatedly attempts connections to itself
- Complete host network disconnect
- DNS resolution failure
- TUN interface hangs and cannot cleanly exit

Therefore, TUN clients adhere to an ironclad architectural rule:

> [!NOTE]
> **Traffic where the Core connects to the proxy server itself MUST bypass the TUN interface.**

Each operating system implements this prevention differently.

---

## 6. Windows Routing Loop Prevention

Common approaches on Windows:

```
TUN 全局接管
       │
       ├── 普通应用 → TUN
       │
       └── Proxy Core → Physical NIC
```

You can leverage:

```
IP_UNICAST_IF
WFP
进程 / PID 过滤
物理网卡 IfIndex 绑定
```

The core concept is not "disconnecting Core", but rather:

> [!NOTE]
> **Explicitly bind Core outbound sockets to the physical network interface.**

For example:

```
Application
    ↓
Wintun
    ↓
Core
    │
    ├── 普通代理流量
    │
    └── Core → Proxy Server
                  ↓
             Physical NIC
```

Rather than:

```
Core → Wintun → Core
```

---

## 7. Linux Loop Prevention: Policy Routing

A standard solution on Linux is:

```
普通流量
    ↓
TUN

Core 流量
    ↓
fwmark
    ↓
独立路由表
    ↓
Physical NIC
```

Conceptually:

```
┌──────────────────────────┐
│ Main Routing Table       │
│ default → tun0           │
└──────────────────────────┘

┌──────────────────────────┐
│ Table 100                │
│ default → Physical NIC  │
└──────────────────────────┘
```

Core outbound sockets are marked:

```
SO_MARK = 0x1
```

Then routing rules evaluate:

```
ip rule
```

Direct marked packets:

```
fwmark 0x1
```

To the physical routing table:

```
table 100
```

Thus:

```
Core
 ↓
mark 0x1
 ↓
table 100
 ↓
eth0 / wlan0
 ↓
Internet
```

While standard applications route through TUN:

```
Application
 ↓
main routing
 ↓
tun0
 ↓
Core
```

---

## 8. Android Loop Prevention: protect()

Android is the most typical platform encountering this issue.

Android VpnService provides:

```
VpnService
```

When the VPN takes over global traffic:

```
0.0.0.0/0
```

Sockets created by the Core would otherwise be captured by the VPN.

Therefore, before Core initiates an outbound connection:

```
socket()
connect(proxy_server)
```

It must invoke:

```
VpnService.protect(socket)
```

Execution logic:

```
Application
     ↓
VPN
     ↓
Core
     │
     │ protect(socket)
     ▼
Physical Wi-Fi / Cellular
     ↓
Proxy Server
```

Without `protect()`:

```
Core
 ↓
VPN
 ↓
Core
 ↓
VPN
 ↓
...
```

On Android, `protect()` is not an optional optimization, but a critical prerequisite for VPN Core integration.

---

## 9. Why DNS Is the Core Challenge for Proxy Clients

A TUN interface does not just process TCP and UDP.

DNS resolution must be fundamentally accounted for.

If:

```
Application
 ↓
公网 DNS
 ↓
真实 IP
```

Then severe issues arise:

```
DNS Leak
DNS 污染
域名分流失效
```

For instance, routing rules like:

```
DOMAIN-SUFFIX,google.com,PROXY
```

If an application resolves a domain to IP locally first:

```
google.com
```

Resolved to:

```
142.x.x.x
```

The Core subsequently only receives:

```
142.x.x.x:443
```

Domain-based routing rules (DOMAIN, DOMAIN-SUFFIX, GEOSITE) are irrevocably lost.

---

## 10. Fake-IP Mechanism

Consequently, modern proxy cores adopt the Fake-IP paradigm.

For example:

```
Application
    │
    │ DNS: google.com
    ▼
Proxy Core DNS
    │
    ▼
198.18.0.23
```

Core maintains the mapping in memory:

```
198.18.0.23
        ↕
google.com
```

When the application connects:

```
Application
 ↓
198.18.0.23:443
 ↓
TUN
 ↓
Core
```

Core looks up the reverse mapping:

```
198.18.0.23
      ↓
google.com
```

And restores the domain:

```
google.com
      ↓
Routing Rules
      ↓
PROXY
      ↓
Proxy Node
```

This allows the Core to recover the original domain name even when receiving a synthetic Fake-IP.

---

## 11. Fake-IP Data Structures

Logically, it can be abstracted as:

```
struct FakeIpEntry {
    ip: IpAddr,
    domain: String,
    expires_at: Instant,
}
```

Mapping storage:

```
198.18.0.23 → google.com
198.18.0.24 → github.com
198.18.0.25 → example.com
```

Real core implementations are more complex (e.g. Radix trees with LRU pools), but client architecture fundamentally requires:

```
DNS Query
   ↓
Fake-IP allocation
   ↓
Mapping table
   ↓
TUN packet
   ↓
Restore domain
   ↓
Routing
```

---

## 12. Windows: System Proxy

Windows system proxy is typically configured via:

```
HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings
```

Registry and WinINet API configurations.

Key registry values:

```
ProxyEnable
ProxyServer
ProxyOverride
```

For example:

```
ProxyEnable = 1

ProxyServer =
127.0.0.1:7890

ProxyOverride =
<local>;localhost;127.*;10.*;192.168.*
```

After modification, the OS must be notified to flush settings:

```
InternetSetOptionW(
    NULL,
    INTERNET_OPTION_SETTINGS_CHANGED,
    NULL,
    0
);

InternetSetOptionW(
    NULL,
    INTERNET_OPTION_REFRESH,
    NULL,
    0
);
```

---

## 13. Windows Clients Must Not Blindly Disable Proxy

This is a rampant bug in junior proxy client implementations.

Suppose the user initially had:

```
ProxyEnable = 1
ProxyServer = 192.168.1.10:8080
PAC = ...
```

When your client starts:

```
保存原配置
     ↓
设置 127.0.0.1:7890
```

Upon exit, you must:

```
恢复原配置
```

Rather than:

```
ProxyEnable = 0
```

Otherwise, your client corrupts the user's preexisting network environment.

Therefore, the Backend must record and restore:

```
struct PreviousProxyState {
    enabled: bool,
    server: Option<String>,
    bypass: Option<String>,
    pac_url: Option<String>,
}
```

---

## 14. Windows: TUN Virtual Adapter

Windows lacks a standard user-space TUN character device interface like Linux's `/dev/net/tun`.

Modern proxy clients universally utilize:

```
Wintun
```

Typical architectural stack:

```
Applications
      ↓
Windows TCP/IP Stack
      ↓
Wintun
      ↓
Proxy Core
      ↓
Routing / DNS / Proxy
      ↓
Physical NIC
```

The Platform Adapter is tasked with:

```
创建 Wintun
配置 IP
配置路由
启动 / 停止接口
清理路由
恢复系统状态
```

---

## 15. Windows Privilege Model

Do not run the entire GUI process:

```
Administrator
```

With Administrator privileges.

Recommended architecture:

```
┌──────────────────────┐
│ GUI                  │
│ 普通用户              │
└──────────┬───────────┘
           │
           │ Named Pipe / IPC
           ▼
┌──────────────────────┐
│ Privileged Service   │
│ Windows Service      │
│                      │
│ Wintun               │
│ Route                │
│ Firewall / WFP       │
└──────────────────────┘
```

This ensures:

```
GUI
```

Runs strictly as a standard unprivileged user.

While:

```
Service
```

Handles privileged operations such as loading Wintun drivers and mutating routing tables.

---

## 16. Linux: System Proxy

Linux lacks a single centralized "system proxy API" recognized by all processes.

Common configuration sources include:

```
GNOME
KDE
Environment Variables
Application-specific settings
```

Environment variables:

```bash
export HTTP_PROXY=http://127.0.0.1:7890
export HTTPS_PROXY=http://127.0.0.1:7890
export ALL_PROXY=socks5://127.0.0.1:7891
export NO_PROXY=localhost,127.0.0.1
```

GNOME desktop uses gsettings:

```bash
gsettings
```

KDE Plasma provides corresponding kioslaverc mechanisms.

Therefore, the crucial realization for Linux System Proxy:

> [!NOTE]
> **Desktop proxy settings are voluntary conventions, not kernel-level traffic interception.**

---

## 17. Linux: TUN Interface

Linux provides direct kernel access via:

```
/dev/net/tun
```

Upon creating the TUN adapter:

```
Application
    ↓
Linux Network Stack
    ↓
tun0
    ↓
Proxy Core
```

The Platform Adapter must orchestrate:

```
TUN
IP address
Routing
Policy Routing
DNS
Firewall
Permissions
```

Routine system verification:

```bash
ip addr
ip route
ip rule
```

---

## 18. Linux Privilege Separation

Recommended best practice:

```
GUI
 ↓
Unix Socket / D-Bus
 ↓
Privileged Helper
 ↓
TUN / Route / Firewall
```

Rather than:

```
Flutter GUI
 ↓
sudo
 ↓
各种 shell 命令
```

For required network capabilities, consider:

```
CAP_NET_ADMIN
CAP_NET_BIND_SERVICE
Polkit
systemd service
```

For example, using Linux Capabilities:

```bash
sudo setcap cap_net_admin,cap_net_bind_service=+ep /path/to/proxy-core
```

In commercial distribution, adapt the privilege model according to distribution packages (Debian/RPM/Flatpak/AppImage).

---

## 19. macOS: System Proxy

macOS system proxy configuration is managed via:

```
SystemConfiguration
networksetup
```

Networksetup or SystemConfiguration framework.

For example:

```bash
networksetup -setwebproxy "Wi-Fi" 127.0.0.1 7890
networksetup -setsecurewebproxy "Wi-Fi" 127.0.0.1 7890
networksetup -setsocksfirewallproxy "Wi-Fi" 127.0.0.1 7891
```

Disabling:

```bash
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
```

Production clients should favor native SystemConfiguration APIs over subshelling command-line tools.

---

## 20. macOS: Network Extension

Modern macOS network takeover centers around:

```
Network Extension
```

Apple Network Extension framework.

Key component:

```
NEPacketTunnelProvider
```

Lifecycle logic:

```
Main App
   │
   ▼
VPN Configuration
   │
   ▼
System Extension
   │
   ▼
NEPacketTunnelProvider
   │
   ▼
Proxy Core
```

The container App and System Extension reside in isolated sandbox domains.

Consequently, design robust IPC via App Groups / Mach ports:

```
配置同步
状态同步
启动 / 停止
错误传递
IPC
```

---

## 21. Android: VpnService

The cardinal difference between Android and desktop platforms is:

> [!NOTE]
> **On Android, the official OS-level entry point for intercepting network traffic is VpnService.**

Fundamental code structure:

```kotlin
class LocalVpnService : VpnService() {

    private var vpnInterface: ParcelFileDescriptor? = null

    fun startVpn() {
        val builder = Builder()
            .setSession("ProxyClient")
            .setMtu(1500)
            .addAddress("172.19.0.1", 30)
            .addRoute("0.0.0.0", 0)
            .addRoute("::", 0)
            .addDnsServer("198.18.0.1")

        vpnInterface = builder.establish()
    }
}
```

Key VpnService APIs:

```
Builder.establish()
addAddress()
addRoute()
addDnsServer()
addAllowedApplication()
addDisallowedApplication()
protect()
```

---

## 22. Is Android VPN Truly a "Remote VPN"?

No, it is not.

Two distinct architectural concepts must be distinguished.

Android VpnService:

```
VpnService
```

Merely instantiates a local virtual TUN interface:

```
本地虚拟网络接口
```

It does not imply an end-to-end IPsec/WireGuard tunnel to a remote gateway.

```
Android → 某个 VPN 服务器
```

The actual end-to-end data pipeline is:

```
Android
 ↓
VpnService
 ↓
Proxy Core
 ↓
Shadowsocks / VLESS / Trojan / ...
 ↓
Remote Proxy Server
 ↓
Internet
```

Therefore:

```
VpnService = 系统流量接管机制

代理节点 = Core 的远程出站
```

The two layers must never be conflated.

---

## 23. Android: Per-App Split Tunneling

Android provides native per-application routing:

```kotlin
addAllowedApplication()
addDisallowedApplication()
```

Implemented via VpnService.Builder methods:

```
白名单
黑名单
Split Tunnel
```

For example:

```
Chrome → VPN
Steam → VPN
微信 → DIRECT
```

Ultimately managed by:

```
VpnService Builder
```

Determining which UID traffic is routed into the VPN virtual interface.

---

## 24. Android: How to Run the Core

On desktop, the core can run as an independent background daemon process:

```
启动 mihomo.exe
```

Android should not naively replicate the desktop fork/exec model.

Recommended mobile architecture:

```
Flutter / Native
       │
       ▼
Kotlin VpnService
       │
       │ tunFd
       ▼
Native Core
```

The Core can be compiled and embedded via:

```
.so
JNI
C ABI
AAR
Rust library
```

Such as compiling into an AAR library or shared C object (`.so`):

```
Kotlin
  │
  ├── establish()
  │
  ├── tunFd
  │
  └── protect()
          │
          ▼
       Rust Core
```

---

## 25. Android: Lifecycle of tunFd

This is one of the most error-prone areas in mobile proxy client development.

The safe lifecycle sequence must be:

```
用户点击启动
      ↓
请求 VPN 权限
      ↓
VpnService 启动
      ↓
Builder.establish()
      ↓
获得 ParcelFileDescriptor
      ↓
获得 tunFd
      ↓
把 fd 交给 Native Core
      ↓
Core 开始读取 Packet
```

Tear down sequence:

```
用户点击停止
      ↓
停止 Core
      ↓
停止所有出站连接
      ↓
关闭 TUN
      ↓
关闭 ParcelFileDescriptor
      ↓
VpnService stop
```

Never allow Core worker threads to read or write to an invalid or closed file descriptor.

---

## 26. Android: protect() Invocation Pipeline

It is highly advised to abstract socket protection into:

```
Rust Core
   │
   │ connect(proxy_server)
   ▼
Native socket
   │
   │ JNI / callback
   ▼
Kotlin VpnService.protect(fd)
   │
   ▼
Android Network
   │
   ▼
Physical Interface
```

The Platform Adapter can expose a unified trait:

```
trait SocketProtector {
    fn protect(&self, fd: RawFd) -> Result<(), PlatformError>;
}
```

Android implementation:

```
protect(fd)
```

Linux implementation:

```
fwmark
```

Windows implementation:

```
interface binding / WFP
```

This decouples the Core from OS-specific routing intricacies:

```
Android
Windows
Linux
```

It merely calls the abstract socket protector before connecting.

---

## 27. iOS: Network Extension Framework

System-level network capture on iOS is exclusively governed by:

```
Network Extension
NEPacketTunnelProvider
```

Main Container App:

```
Flutter / SwiftUI
```

Packet Tunnel Provider Extension:

```
NEPacketTunnelProvider
```

They must not be conceptualized as ordinary monolithic processes.

Dual-target architecture:

```
┌────────────────────────┐
│ Main App               │
│ Flutter / SwiftUI      │
└───────────┬────────────┘
            │
            │ VPN configuration
            ▼
┌────────────────────────┐
│ Network Extension      │
│                        │
│ NEPacketTunnelProvider │
│        │               │
│        ▼               │
│    Proxy Core          │
└───────────┬────────────┘
            │
            ▼
      iOS Network Stack
```

---

## 28. iOS: packetFlow Pipeline

iOS forbids arbitrary POSIX device file access like desktop systems:

```
/dev/net/tun
```

Instead, it provides NEPacketTunnelFlow:

```
packetFlow
```

Reading packets:

```swift
packetFlow.readPackets { packets, protocols in
    // process packets
}
```

Writing packets back:

```swift
packetFlow.writePackets(
    packets,
    withProtocols: protocols
)
```

Hence, tun2socks must integrate directly with packetFlow queues:

```
iOS kernel
    ↓
packetFlow
    ↓
Proxy Core
    ↓
packetFlow
    ↓
iOS kernel
```

---

## 29. iOS: Main App and Extension Synchronization

Main App (UI & Management):

```
订阅
节点
配置
UI
状态
```

Extension (Headless Network Tunnel):

```
VPN
Packet
Core
Routing
DNS
```

Sharing state requires App Groups:

```
App Group
```

Communication workflow:

```
Main App
   │
   │ shared container
   ▼
App Group
   ▲
   │
Network Extension
```

Do not architect the system under the assumption:

```
Flutter UI 直接控制 packetFlow
```

Rather, design around strict IPC and memory limits (15MB Network Extension ceiling).

```
Flutter
 ↓
Native iOS layer
 ↓
VPN Manager
 ↓
Network Extension
 ↓
Core
```

---

## 30. True Discrepancies Across the Five Platforms

| Platform | System Proxy | TUN / VPN | Core Entry Point | Loop Prevention |
| --- | --- | --- | --- | --- |
| Windows | WinINet / Registry | Wintun Driver | Wintun + Route Table | Interface Binding / WFP |
| Linux | GNOME / KDE / Env Vars | `/dev/net/tun` | TUN + ip rule / route | fwmark / Policy Routing |
| macOS | SystemConfiguration Framework | Network Extension / utun | NEPacketTunnelProvider | Scoped Routes / NE Mechanism |
| Android | Limited System Proxy | VpnService API | ParcelFileDescriptor (tunFd) | `protect()` socket call |
| iOS | Restricted (Managed Profiles) | Network Extension Framework | `NEPacketTunnelProvider` | Apple Scoped Routing |

What architects should abstract is NOT:

```
Windows = TUN
Linux = TUN
Android = TUN
```

Rather, abstract the capabilities:

```
Platform Adapter
        │
        ├── Create Traffic Capture
        ├── Configure Routing
        ├── Configure DNS
        ├── Protect Core Egress
        ├── Configure System Proxy
        └── Restore System State
```

---

## 31. PlatformAdapter

Rust can converge platform discrepancies into a unified interface.

```
pub trait PlatformAdapter: Send + Sync {

    fn enable_system_proxy(
        &self,
        settings: &SystemProxySettings,
    ) -> Result<(), AdapterError>;

    fn disable_system_proxy(
        &self,
    ) -> Result<(), AdapterError>;

    fn enable_tun(
        &self,
        settings: &TunSettings,
    ) -> Result<(), AdapterError>;

    fn disable_tun(
        &self,
    ) -> Result<(), AdapterError>;

    fn protect_socket(
        &self,
        fd: RawFd,
    ) -> Result<(), AdapterError>;

    fn status(
        &self,
    ) -> PlatformStatus;

    fn emergency_restore(
        &self,
    ) -> Result<(), AdapterError>;
}
```

However, keep in mind:

> [!NOTE]
> **Unified interfaces do not imply that underlying implementations must be identical.**

For instance:

```
WindowsAdapter
 ├── WinINet
 ├── Wintun
 └── WFP

LinuxAdapter
 ├── gsettings
 ├── /dev/net/tun
 ├── ip rule
 └── nftables

AndroidAdapter
 ├── VpnService
 ├── tunFd
 └── protect()

IOSAdapter
 ├── NETunnelProviderManager
 └── NEPacketTunnelProvider
```

---

## 32. The Boundary Between Core and Platform

This is one of the most critical architectural boundaries in the entire project.

### Proxy Core Responsibilities

```
代理协议
DNS
Fake-IP
Routing
TCP
UDP
TLS
节点
出站
tun2socks
连接管理
```

### Platform Layer Responsibilities

```
TUN 创建
VPN 创建
路由
系统代理
DNS 系统配置
权限
Socket 防回环
网络状态恢复
```

### Client Backend Responsibilities

```
订阅
配置
节点管理
状态机
Core 生命周期
Platform 生命周期
日志
错误处理
```

### GUI Responsibilities

```
界面
交互
节点选择
模式切换
实时状态
流量显示
```

---

## 33. Recommended Project Directory Layout

If using a modular workspace:

```
Flutter + Rust
```

You can adopt the following structure:

```
proxy-client/
├── apps/
│   ├── desktop/
│   ├── android/
│   └── ios/
│
├── crates/
│   ├── core/
│   ├── config/
│   ├── subscription/
│   ├── routing/
│   ├── platform/
│   │   ├── windows/
│   │   ├── linux/
│   │   ├── macos/
│   │   ├── android/
│   │   └── ios/
│   │
│   ├── ipc/
│   └── ffi/
│
├── native/
│   ├── windows/
│   ├── android/
│   └── ios/
│
└── flutter/
    ├── lib/
    └── assets/
```

If Core utilizes Mihomo / sing-box rather than implementing proxy protocols from scratch, you can further simplify:

```
proxy-client/
├── frontend/
│
├── backend/
│   ├── config
│   ├── controller
│   ├── process
│   └── state
│
├── core/
│   └── mihomo / sing-box
│
├── platform/
│   ├── windows
│   ├── linux
│   ├── macos
│   ├── android
│   └── ios
│
└── native/
```

---

## 34. Core Lifecycle Management

Never allow the GUI to arbitrarily invoke lifecycle commands:

```
start core
kill core
restart core
set proxy
set tun
```

A dedicated state machine in Backend should govern the lifecycle.

For example:

```
enum ClientState {
    Stopped,
    Starting,
    Running,
    Stopping,
    Error,
}
```

Proxy modes:

```
enum TrafficMode {
    SystemProxy,
    Tun,
}
```

Complete operational states:

```
Stopped
   ↓
Starting
   ↓
CoreReady
   ↓
PlatformReady
   ↓
Running
```

Shutdown and cleanup:

```
Running
   ↓
Stopping
   ↓
RestorePlatform
   ↓
StopCore
   ↓
Stopped
```

---

## 35. Startup Sequence

Recommended sequence:

```
1. 读取配置
2. 验证配置
3. 启动 Core
4. 等待 Core Ready
5. 创建 / 配置 Platform
6. 配置 DNS / Route
7. 启用 System Proxy 或 TUN
8. 状态切换 Running
```

Rather than inverting the order:

```
先改系统路由
再启动 Core
```

Otherwise, if Core fails to start:

```
系统已经被接管
但没有处理流量的 Core
```

The user immediately experiences a total network blackout.

---

## 36. Teardown & Stop Sequence

The recommended shutdown sequence is the exact reverse:

```
1. 停止接收新的系统流量
2. 关闭 TUN / System Proxy
3. 恢复 DNS / Route
4. 停止 Core
5. 清理临时资源
6. 状态 = Stopped
```

If Core terminates prematurely:

```
Core
 ↓
Crash
 ↓
TUN 仍然存在
 ↓
系统流量继续进入 TUN
 ↓
用户断网
```

Therefore, the platform layer must implement:

```
emergency_restore()
```

---

## 37. Fail-Safe & Crash Recovery

Production environments must anticipate sudden failures:

```
客户端崩溃
Core 崩溃
系统重启
强制关机
网络切换
用户拔网线
Wi-Fi → Ethernet
Wi-Fi → Cellular
```

Windows particularly requires guards against:

```
ProxyEnable = 1
ProxyServer = 127.0.0.1:7890
```

While Core process is no longer running.

Therefore:

```
启动
 ↓
检查残留状态
 ↓
验证 Core
 ↓
清理孤儿配置
```

If necessary, introduce:

```
Watchdog
```

---

## 38. IPv6 Routing & Leak Prevention

If only IPv4 is configured:

```
0.0.0.0/0
```

Without explicit handling for:

```
::/0
```

The OS may send traffic through IPv6:

```
Physical NIC
 ↓
Internet
```

Completely bypassing the IPv4 TUN interface.

Hence, the IPv6 routing policy must be explicitly configured:

```
支持 IPv6
```

Alternatively:

```
明确阻断 IPv6
```

Never leave IPv6 unmanaged:

```
什么都不配置
```

---

## 39. MTU Sizing & Fragmentation

TUN should never blindly assume:

```
MTU = 1500
```

Different network environments require adjusted values.

For instance:

```
Ethernet
Wi-Fi
Cellular
VPN
Proxy Protocol
```

All impact the effective path MTU.

If the proxy protocol introduces protocol encapsulation overhead:

```
Original Packet
+
Proxy Header
+
Encryption Overhead
```

Packets may exceed the Path MTU and become fragmented or dropped.

Therefore, consider the following settings:

```
MTU
MSS
Fragmentation
TCP MSS Clamping
```

---

## 40. Complete Windows TUN Data Flow

```
┌─────────────────────┐
│ Application         │
│ Chrome / Steam etc. │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│ Windows TCP/IP      │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│ Wintun              │
└─────────┬───────────┘
          │ L3 Packet
          ▼
┌─────────────────────┐
│ Proxy Core          │
│                     │
│ tun2socks           │
│ DNS                 │
│ Fake-IP             │
│ Routing             │
└─────────┬───────────┘
          │
          │ Proxy Socket
          │
          │ interface binding
          ▼
┌─────────────────────┐
│ Physical NIC        │
└─────────┬───────────┘
          │
          ▼
     Proxy Server
          │
          ▼
       Internet
```

---

## 41. Complete Android VPN Data Flow

```
┌────────────────────┐
│ Android App        │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│ Android Network    │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│ VpnService         │
│ Builder.establish  │
└─────────┬──────────┘
          │
          │ tunFd
          ▼
┌────────────────────┐
│ Rust / Native Core │
│                    │
│ Packet → TCP/UDP   │
│ DNS                │
│ Routing            │
└─────────┬──────────┘
          │
          │ protect(fd)
          ▼
┌────────────────────┐
│ Wi-Fi / Cellular   │
└─────────┬──────────┘
          │
          ▼
     Proxy Server
```

---

## 42. Complete iOS Data Flow

```
┌─────────────────────┐
│ Main App             │
│ Flutter / Swift      │
└──────────┬──────────┘
           │
           ▼
NETunnelProviderManager
           │
           ▼
┌─────────────────────┐
│ NEPacketTunnelProvider│
└──────────┬──────────┘
           │
           ▼
      packetFlow
           │
           ▼
┌─────────────────────┐
│ Embedded Core        │
│ DNS / Routing / Proxy│
└──────────┬──────────┘
           │
           ▼
     iOS Network
           │
           ▼
        Internet
```

---

## 43. Flutter and Rust Integration

If the GUI is built with Flutter and Backend in Rust, we recommend:

```
Flutter
   │
   │ FFI / plugin
   ▼
Rust Client Backend
   │
   ├── Config
   ├── Subscription
   ├── State
   ├── Core Controller
   └── Platform Adapter
```

However, Android / iOS system capabilities still necessitate native platform layers.

For Android:

```
Flutter
 ↓
Dart
 ↓
Platform Channel / FFI
 ↓
Kotlin VpnService
 ↓
Rust Core
```

iOS:

```
Flutter
 ↓
Swift
 ↓
NETunnelProviderManager
 ↓
Network Extension
 ↓
Rust Core
```

Windows:

```
Flutter
 ↓
Rust
 ↓
Windows Service
 ↓
Wintun / WFP
```

Therefore:

> [!NOTE]
> **Cross-platform does not mean all code must be written in a single language.**

What truly should be unified is:

```
业务模型
Core API
配置模型
状态模型
PlatformAdapter 抽象
```

Rather than forcing every OS-specific API to be wrapped in Rust.

---

## 44. What a Clean Core API Should Look Like

The Client Backend must never depend on the GUI.

For example:

```
pub trait ProxyController {

    fn start(
        &self,
        config: CoreConfig,
    ) -> Result<(), CoreError>;

    fn stop(
        &self,
    ) -> Result<(), CoreError>;

    fn reload(
        &self,
        config: CoreConfig,
    ) -> Result<(), CoreError>;

    fn status(
        &self,
    ) -> CoreStatus;

    fn connections(
        &self,
    ) -> Vec<ConnectionInfo>;
}
```

The GUI only needs to:

```
start()
stop()
reload()
status()
connections()
```

Without needing to know:

```
Wintun
VpnService
NEPacketTunnelProvider
ip rule
fwmark
```

---

## 45. A Complete Startup Workflow

Taking TUN mode as an example:

```
用户点击“启动”
       │
       ▼
GUI
       │
       ▼
Client Backend
       │
       ├── 读取配置
       ├── 检查配置
       └── 启动 Core
               │
               ▼
          Core Ready
               │
               ▼
        Platform Adapter
               │
       ┌───────┴────────┐
       │                │
       ▼                ▼
     TUN/VPN          DNS/Route
       │                │
       └───────┬────────┘
               ▼
         Platform Ready
               │
               ▼
             Running
```

---

## 46. A Complete Shutdown Workflow

```
用户点击“停止”
       │
       ▼
Client Backend
       │
       ▼
停止新的流量接管
       │
       ▼
Disable TUN / VPN
       │
       ▼
恢复 Route / DNS
       │
       ▼
恢复 System Proxy
       │
       ▼
Stop Core
       │
       ▼
Cleanup
       │
       ▼
Stopped
```

---

## 47. Recommended Development Roadmap

Do not attempt to develop across all five platforms simultaneously.

Recommended progression:

### Phase 1: Windows

First accomplish:

```
Core Controller
System Proxy
配置备份
配置恢复
Wintun
TUN
Routing
DNS
防回环
Crash Recovery
```

Objective:

```
Windows 上可以稳定运行
```

---

### Phase 2: Linux

Incorporate:

```
/dev/net/tun
ip rule
ip route
fwmark
systemd-resolved
nftables
CAP_NET_ADMIN
```

Then verify:

```
Linux TUN
```

---

### Phase 3: macOS

First implement:

```
System Proxy
```

Then implement:

```
Network Extension
```

Do not initially mix:

```
utun
root helper
Network Extension
```

all together at the start.

---

### Phase 4: Android

Core objectives:

```
VpnService
tunFd
Rust / Native Core
protect()
DNS
App Routing
```

Key test scenarios:

```
Wi-Fi
5G
切网
锁屏
后台
VPN 重启
Core 崩溃
```

---

### Phase 5: iOS

Finally tackle:

```
Network Extension
NEPacketTunnelProvider
App Group
Extension 生命周期
Core 嵌入
内存
签名
Entitlement
```

iOS should be done last because its restrictions on processes, entitlements, and Extension lifecycles are the most stringent.

---

## 48. The Final Overall Architecture

Ultimately, the entire project should converge into:

```
                         ┌───────────────────┐
                         │       GUI         │
                         │ Flutter / Native  │
                         └─────────┬─────────┘
                                   │
                                   ▼
                         ┌───────────────────┐
                         │  Client Backend   │
                         │                   │
                         │ Config            │
                         │ Subscription      │
                         │ State Machine     │
                         │ Core Controller   │
                         └─────────┬─────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
                    ▼                             ▼
          ┌──────────────────┐         ┌────────────────────┐
          │    Proxy Core    │         │  Platform Adapter  │
          │                  │         │                    │
          │ DNS              │         │ Windows            │
          │ Routing          │         │ Linux              │
          │ Proxy            │         │ macOS              │
          │ TUN              │         │ Android            │
          │ tun2socks        │         │ iOS                │
          └─────────┬────────┘         └─────────┬──────────┘
                    │                            │
                    └──────────────┬─────────────┘
                                   ▼
                         Operating System
                                   │
                                   ▼
                              Internet
```

The final separation of concerns is crystal clear:

```
GUI
↓
用户怎么控制

Client Backend
↓
整个客户端怎么运行

Proxy Core
↓
流量怎么代理

Platform Adapter
↓
系统流量怎么进入 Core

Operating System
↓
真正的网络设备与系统能力
```

---

## 49. Four Core Maxims Developers Must Remember

### Rule 1

> [!NOTE]
> **System Proxy relies on applications actively choosing to use the proxy; it is not true global traffic capture.**

### Rule 2

> [!NOTE]
> **TUN receives Layer 3 IP Packets, whereas proxy Cores typically handle Layer 4 TCP/UDP streams; thus, protocol stack translation is mandatory.**

### Rule 3

> [!NOTE]
> **The most perilous pitfall with TUN is not interface creation, but preventing the Core's own outbound connections from re-entering the TUN loop.**

### Rule 4

> [!NOTE]
> **What a cross-platform client truly needs to unify are the Core, Backend, configuration, and abstract interfaces—not the underlying network plumbing of each OS.**

---

## 50. Final Architectural Principles

If the entire guide is condensed into a single architectural axiom, it is:

```
                  GUI
                   │
                   ▼
             Client Backend
                   │
          ┌────────┴────────┐
          ▼                 ▼
      Proxy Core       Platform Adapter
          │                 │
          │                 │
          │          ┌──────┼──────┐
          │          ▼      ▼      ▼
          │       Windows Linux Android ...
          │
          ▼
      Proxy Network
```

**Proxy Core dictates "how to proxy".**

**Platform Adapter dictates "how to capture OS traffic".**

**Client Backend dictates "how to orchestrate Core and Platform".**

**GUI dictates "how users interact".**

Once these four layers are decoupled, Windows, Linux, macOS, Android, and iOS can genuinely share a unified client architecture.

---

## Appendix: Pre-Implementation Verification Checklist

### Core Subsystem

- ☐ Configuration Loading
- ☐ Configuration Validation
- ☐ DNS Resolution
- ☐ Fake-IP Allocation & Pool
- ☐ Routing Engine & Rules
- ☐ TCP Inbound / Outbound
- ☐ UDP NAT / Full-Cone / Session Tracking
- ☐ TUN Stack / tun2socks
- ☐ Proxy Outbounds (Shadowsocks, VMess, VLESS, Trojan, WireGuard)
- ☐ Core Status & Metrics Monitoring

### Platform Layer

- ☐ System Proxy Configuration
- ☐ TUN / VPN Interface Creation
- ☐ System Routing Table Management
- ☐ OS DNS Settings & Fallback
- ☐ Socket Loopback Prevention (SO_BINDTODEVICE / SO_MARK / fwmark / protect)
- ☐ Elevation & Privilege Handling (Admin / Root / Capabilities / Entitlements)
- ☐ Clean State Restoration on Exit
- ☐ Network Interface Roaming & Rebind
- ☐ Crash Recovery & Auto Rollback

### Client Backend

- ☐ Core Process / Thread Lifecycle
- ☐ Platform Adapter Lifecycle
- ☐ Central State Machine Transitions
- ☐ Profile & Config File Management
- ☐ Subscription Fetching & Auto-Update
- ☐ Log Aggregation & Rotation
- ☐ Unified Error Handling & Diagnostics

### GUI Frontend

- ☐ Node / Proxy Selection List
- ☐ Routing Mode Selector (Rule / Global / Direct)
- ☐ Connect / Disconnect Action Control
- ☐ Real-Time Status & Ping Indicators
- ☐ Traffic Speed & Bandwidth Statistics
- ☐ Active Connections Inspector
- ☐ Live Log Viewer
- ☐ User Settings & Preferences

### Android Specifics

- ☐ VpnService Implementation
- ☐ VpnService.prepare() Authorization Prompt
- ☐ ParcelFileDescriptor (tunFd) Handover
- ☐ VpnService.protect() Socket Protection
- ☐ Per-App Proxy (addAllowedApplication / addDisallowedApplication)
- ☐ ConnectivityManager Network Callback Switching
- ☐ Foreground Service & Notification Management

### iOS Specifics

- ☐ NetworkExtension Framework Integration
- ☐ NEPacketTunnelProvider Lifecycle Subclass
- ☐ NEPacketTunnelFlow Read / Write Loop
- ☐ NETunnelProviderManager & NEVPNManager Configuration
- ☐ App Group IPC & Shared File Directory
- ☐ Extension 15MB Memory Limit & Crash Prevention
- ☐ Core Embedded as Static / Dynamic Framework (C-ABI)
- ☐ Apple Developer Entitlement & Code Signing

---

> [!NOTE]
> **Scope & Verification Note: This architecture guide focuses on cross-platform design patterns and system boundary constraints. Because OS networking APIs, privilege models, and kernel behaviors vary across releases, verify details against official platform documentation and your target Core version before production implementation.**
