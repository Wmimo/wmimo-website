# TUN Virtual Network Adapter Mode

Learn how TUN mode captures system-level traffic and configure OS permissions across platforms.

## 🛡️ TUN Mode Overview

Traditional system proxies only capture HTTP / SOCKS5 traffic from proxy-aware apps, whereas **TUN Mode** creates an OS-level L3 virtual network interface to intercept all IP packets system-wide.

- **Global App Support**: Seamlessly proxies CLI tools (git, curl, docker), game launchers, and system background services;
- **Anti-Pollution DNS**: Built-in Fake-IP / Redir-Host engine to eliminate DNS pollution and DNS leaks completely;
- **LAN Passthrough**: Automatically bypasses local subnet IPs and domestic whitelists without interrupting local device discovery.

## 🪟 Windows Configuration

Toggle **TUN Mode** on from **Overview** or the tray menu. Approve the UAC elevation prompt on first launch to load the Wintun driver.

## 🍎 macOS Configuration

macOS captures traffic via a native `utun` interface or **Network Extension**. Enable **TUN Mode** on the **Overview** page and approve the system prompts for the network extension and administrator authorization.

## 🐧 Linux Permissions Setup

Under Linux, creating a TUN network device requires `CAP_NET_ADMIN` capability. Run the following command in terminal:

```bash
sudo setcap cap_net_admin,cap_net_bind_service=+ep /path/to/wmimo-core
```

## 📱 Android Mobile

On Android, TUN runs on the native **VpnService** API. Confirm the system VPN prompt on first connect, with optional per-app split tunneling inside the app. **App Settings → Launch & Connect** also provides live native controls for **Always-on Connection**, **Auto Connect at Boot**, **Wake Lock**, and **Hide from Recent Tasks**, plus **4 home screen widgets** (see [Widgets & System Integration](?doc=widgets)).

## 📱 iOS Mobile

iOS relies on the system **NetworkExtension** (`NEPacketTunnelProvider`) framework, specifically tuned within iOS's strict 15MB extension memory limit. Allow the VPN profile dialog on first toggle.

## ⚙️ Advanced TUN Options (v1.5.1.1602)

All of the following fields are exposed under **Core Settings → TUN** and saved on pop:

- **Performance & Routing**: `gso`, `gso-max-size`, `route-address`, `route-exclude-address`
- **Interface & UID Filtering**: `include-interface`, `exclude-interface`, `include-uid` / `exclude-uid` (Android / Linux)
- **Native Extension Flags**: `include-all-networks`, `exclude-local-networks`, `exclude-cellular-services`, `exclude-apns`, `exclude-device-communication`, `enforce-routes`, `auto-route-use-sub-ranges-by-default`
