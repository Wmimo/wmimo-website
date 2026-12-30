# LAN Sharing & Console / Smart TV Proxy Guide

Turn your PC or phone running Wmimo into a local network gateway to proxy consoles and TVs clientlessly.

## 🚀 Step 1: Enable LAN Sharing

```yaml
mixed-port: 7890       # Mixed HTTP/SOCKS5 port
allow-lan: true        # Allow LAN devices to connect
bind-address: "*"      # Listen on all interfaces
```

## 🎮 Step 2: Configure Proxy on Consoles & TVs

- **Nintendo Switch**: Go to Internet Settings → Current Wi-Fi → Change Settings → Enable Proxy Server → Enter the Wmimo device's LAN IP and port `7890`;
- **PS5 / Xbox**: Navigate to Network Settings → Advanced Settings → Proxy Server → Enter your Wmimo device's LAN IP and port `7890`;
- **Apple TV / Smart TVs**: In Wi-Fi details, set HTTP Proxy to Manual and enter your LAN IP and port `7890`.

## 🔒 LAN Access Control & Core Basic Options (v1.5.1.1602)

- **LAN Access Control**: Configure `skip-auth-prefixes`, `lan-allowed-ips`, and `lan-disallowed-ips`, with empty-list safety checks on `authentication`.
- **Core Basic Settings**: `global-ua` and `etag-support` moved into Core Basic (editable even in custom overwrite mode), alongside `redir-port`, `tproxy-port`, `inbound-tfo`, `inbound-mptcp`, `interface-name`, `routing-mark`, `geodata-loader` (`standard` / `memconservative`), `geosite-matcher` (`succinct` / `mph`), and **NTP** `dialer-proxy`.
- **Non-Overwrite Mode Fix**: `port`, `socks-port`, and `bind-address` now properly apply in non-overwrite patch mode.
