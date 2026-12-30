# TUN 虚拟网卡模式配置

了解 TUN 虚拟网卡的工作原理以及在各操作系统下的权限配置要求。

## 🛡️ TUN 模式概述

传统系统代理仅能接管支持 HTTP / SOCKS5 协议的应用流量，而 **TUN 模式** 在操作系统底层创建虚拟网络设备（L3 Virtual Network Device），接管全系统的 IP 层数据包。

- **全应用支持**：无缝支持命令行工具（git, curl, docker）、游戏客户端与系统级服务；
- **智能防污染**：内置 Fake-IP / Redir-Host DNS 引擎，彻底解决 DNS 污染；
- **局域网直连**：自动绕过局域网 IP 与国内白名单，不影响本地网络设备互访。

## 🪟 Windows 配置

在 Wmimo **「概览」** 页或系统托盘中开启 **「TUN 模式」** 开关。首次启用若系统弹出 UAC 提权提示，点击“是”允许加载 Wintun 驱动即可。

## 🍎 macOS 配置

macOS 通过系统原生 `utun` 虚拟网卡或 **Network Extension** 接管流量。在 Wmimo **「概览」** 页开启 **「TUN 模式」** 后，按系统弹窗提示授权安装系统扩展与管理员权限即可。

## 🐧 Linux 权限设置

在 Linux 下，TUN 虚拟网卡创建需要 `CAP_NET_ADMIN` 权限。您可以通过终端执行以下指令完成提权：

```bash
sudo setcap cap_net_admin,cap_net_bind_service=+ep /path/to/wmimo-core
```

## 📱 Android 移动端

Android 端由系统级 **VpnService** 原生驱动，首次连接时在弹出的系统 VPN 授权提示中点击「确定」即可，并可在客户端内按应用粒度配置分流。在 **应用设置 → 启动与连接** 中还支持实时同步的 **始终开启连接**、**开机自动连接**、**唤醒锁（WakeLock）** 与 **从最近任务隐藏**，以及 **4 款桌面小组件**（详见 [桌面小组件与系统集成](?doc=widgets)）。

## 📱 iOS 移动端

iOS 端基于系统 **NetworkExtension**（`NEPacketTunnelProvider`）框架实现，针对系统严格的 15MB 扩展内存上限做了专门裁剪；首次开启时在系统弹窗中确认「允许添加 VPN 配置」即可接管全机流量。

## ⚙️ 高级 TUN 设置项（v1.5.1.1602）

在 **核心设置 → TUN** 中已补齐以下参数（返回即自动保存）：

- **性能与路由**：`gso`、`gso-max-size`、`route-address`、`route-exclude-address`
- **网卡与用户过滤**：`include-interface`、`exclude-interface`、`include-uid` / `exclude-uid`（Android / Linux）
- **原生扩展标志**：`include-all-networks`、`exclude-local-networks`、`exclude-cellular-services`、`exclude-apns`、`exclude-device-communication`、`enforce-routes`、`auto-route-use-sub-ranges-by-default`
