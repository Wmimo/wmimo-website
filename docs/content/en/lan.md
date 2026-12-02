# LAN Sharing & Console / Smart TV Proxy Guide

Turn your PC or phone running Wmimo into a local network gateway to proxy consoles and TVs clientlessly.

## 🚀 Step 1: Enable LAN Sharing

```
mixed-port: 7890       # 混合代理端口
allow-lan: true        # 允许局域网设备接入
bind-address: "*"      # 监听所有网卡
```

## 🎮 Step 2: Configure Proxy on Consoles & TVs

- **Nintendo Switch**: Go to Internet Settings → Current Wi-Fi → Change Settings → Enable Proxy Server → Enter the Wmimo device's LAN IP and port `7890`;
- **PS5 / Xbox**: Navigate to Network Settings → Advanced Settings → Proxy Server → Enter your Wmimo device's LAN IP and port `7890`;
- **Apple TV / Smart TVs**: In Wi-Fi details, set HTTP Proxy to Manual and enter your LAN IP and port `7890`.
