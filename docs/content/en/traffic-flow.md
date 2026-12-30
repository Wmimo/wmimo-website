# Android Traffic Flow Guide (Rule / Global / Direct × Per-App × TUN)

How does traffic actually move on Android when you combine **Outbound Mode**, **Per-App Proxy**, and the **TUN switch**? This guide breaks it down straight from Wmimo's actual source code (`WmimoVpnService.kt` + `hev-socks5-tunnel` + Mihomo core) using **9 real device screenshots**.

---

## 1. Two-Layer Routing Architecture

```mermaid
flowchart LR
    Apps["Android App Traffic"] --> L1{"Layer 1: VpnService + Per-App Proxy"}
    L1 -->|"Bypassed (blacklist selected / whitelist unselected)"| Phys["Direct Physical Network (No VPN)"]
    L1 -->|"Captured by VPN"| Tun["hev-socks5-tunnel → 127.0.0.1:7890"]
    Tun --> L2{"Layer 2: Mihomo Outbound Mode"}
    L2 -->|"Rule"| Rule["Split by rules (CN direct / foreign proxy group)"]
    L2 -->|"Global"| Global["Force all traffic to GLOBAL node"]
    L2 -->|"Direct"| Direct["All DIRECT (via core)"]
```

- **Layer 1 (`VpnService` + Per-App Proxy)** decides **which apps enter** the Wmimo core vs. **bypass it completely**.
  - `Per-App Proxy = Disabled`: **All apps** enter Wmimo.
  - `Per-App Proxy = Bypass Selected (Blacklist)`: **Selected apps** go straight out the physical network (never enter Wmimo or count toward traffic stats); **all other apps** enter Wmimo.
- **Layer 2 (Mihomo Outbound Mode)** decides **where captured traffic exits**.
  - **`Rule`**: Evaluates subscription/overwrite rules (e.g. domestic direct, foreign via proxy group).
  - **`Global`**: Routes all captured traffic through the node selected under `GLOBAL`.
  - **`Direct`**: Sends all captured traffic out via `DIRECT` without a proxy server.

---

## 2. All 9 Real-Device Combinations

### A. Per-App Proxy: Disabled · TUN: Enabled (All Apps Captured)

| Rule | Global | Direct |
| :---: | :---: | :---: |
| ![Rule · Per-App Off · TUN On](../assets/images/docs/traffic-flow/01-rule-perapp-off-tun-on.jpg) | ![Global · Per-App Off · TUN On](../assets/images/docs/traffic-flow/02-global-perapp-off-tun-on.jpg) | ![Direct · Per-App Off · TUN On](../assets/images/docs/traffic-flow/03-direct-perapp-off-tun-on.jpg) |
| All apps split by rules (domestic direct / foreign HK) | All apps forced via `GLOBAL` (Singapore) | All apps sent `DIRECT` |

### B. Per-App Proxy: Bypass Selected · TUN: Enabled

| Rule | Global | Direct |
| :---: | :---: | :---: |
| ![Rule · Bypass · TUN On](../assets/images/docs/traffic-flow/04-rule-bypass-tun-on.jpg) | ![Global · Bypass · TUN On](../assets/images/docs/traffic-flow/05-global-bypass-tun-on.jpg) | ![Direct · Bypass · TUN On](../assets/images/docs/traffic-flow/06-direct-bypass-tun-on.jpg) |
| Selected apps bypassed; others split by rules | Selected apps bypassed; others via Singapore | Selected apps bypassed; others `DIRECT` |

### C. Per-App Proxy: Bypass Selected · TUN: Disabled

| Rule | Global | Direct |
| :---: | :---: | :---: |
| ![Rule · Bypass · TUN Off](../assets/images/docs/traffic-flow/07-rule-bypass-tun-off.jpg) | ![Global · Bypass · TUN Off](../assets/images/docs/traffic-flow/08-global-bypass-tun-off.jpg) | ![Direct · Bypass · TUN Off](../assets/images/docs/traffic-flow/09-direct-bypass-tun-off.jpg) |
| Selected apps bypassed; others **still split by rules** | Selected apps bypassed; others **still via Singapore** | Selected apps bypassed; others **still `DIRECT`** |

---

## 3. Two Common Misconceptions

### Why is the `VPN` icon still shown when `TUN` is disabled (Group C)?

While connected on Android, Wmimo always uses the native **`VpnService` (`hev-socks5-tunnel`)** to capture traffic and forward it to Mihomo's `mixed-port` (`7890`).

Toggling the **`TUN` switch** on Android only sets `tun.enable` in Mihomo's YAML configuration and triggers a reconnect — **it does not shut down Android's native `VpnService`**. Therefore:
- To make specific apps **completely bypass the VPN and core** → use **Per-App Proxy (Bypass Selected)**.
- To temporarily send all traffic direct while staying connected → switch outbound mode to **`Direct`**.

### Why does the IP Info card still show the previous exit IP after switching?

The **IP Info** card caches its last lookup with an auto-refresh countdown (`224s`–`240s` in the screenshots). Tap the **refresh button** in the card's top-right corner to check the new exit IP immediately.

---

## Related Guides

- [Outbound & Routing Modes](?doc=modes)
- [TUN Virtual Network Interface](?doc=tun)
- [Widgets & System Integration](?doc=widgets)
