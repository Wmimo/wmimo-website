# External Controller & Web Dashboard Guide

Expose RESTful APIs to inspect live connections, throughput, and routing rules in MetaCubeXD, YACD, or Zashboard.

## ⚙️ Enable External Controller

```yaml
external-controller: 127.0.0.1:9090     # Controller listen address
secret: "your_password_here"            # Secret bearer token
```

## 🖥️ Recommended Web Dashboards

- **MetaCubeXD (Recommended)**: `https://metacubex.github.io/metacubexd/` — Full Mihomo feature support.
- **YACD Dashboard**: `https://yacd.haishan.me/` — Classic and lightweight.
- **Zashboard**: `https://zashboard.pages.dev/` — Modern multi-view third-party Web UI.
