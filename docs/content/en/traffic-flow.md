# Android Traffic Flow Guide (Rule / Global / Direct × Per-App × TUN)

How does traffic actually move on Android when you combine **Outbound Mode**, **Per-App Proxy**, and the **TUN switch**? This guide breaks it down straight from Wmimo's actual source code (`WmimoVpnService.kt` + `hev-socks5-tunnel` + Mihomo core), with a detailed breakdown for **every single one of the 9 real-device scenarios**.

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
- **Layer 2 (Mihomo Outbound Mode)** decides **where captured traffic exits**.

---

## 2. Detailed Breakdown of All 9 Scenarios

---

### Group A: Per-App Proxy = Disabled · TUN = Enabled (All Apps Captured)

#### Scenario 1: Rule + Per-App Disabled + TUN Enabled

![Rule · Per-App Off · TUN On](../assets/images/docs/traffic-flow/01-rule-perapp-off-tun-on.jpg)

- **Captured scope**: All apps on the device.
- **Traffic path**: `Any App` → `Android VpnService` → `hev-socks5-tunnel` → `Mihomo (127.0.0.1:7890)` → **Rule engine**.
- **Actual exit**:
  - Matching direct rules (domestic domains / `GEOIP,CN` / LAN) → **`DIRECT` (physical network)**.
  - Matching proxy rules (e.g. Google / GitHub / YouTube) → **Active proxy group node (Hong Kong, 59ms in screenshot)**.
- **Traffic stats**: All traffic passing through Mihomo is counted under Upload / Download.
- **Best for**: **Recommended daily default**, keeping domestic services fast and foreign traffic proxied automatically.

---

#### Scenario 2: Global + Per-App Disabled + TUN Enabled

![Global · Per-App Off · TUN On](../assets/images/docs/traffic-flow/02-global-perapp-off-tun-on.jpg)

- **Captured scope**: All apps on the device.
- **Traffic path**: `Any App` → `Android VpnService` → `hev-socks5-tunnel` → `Mihomo (127.0.0.1:7890)` → **Bypass rules** → **`GLOBAL` group**.
- **Actual exit**: Regardless of domain/IP, **all traffic exits via the selected `GLOBAL` node (Singapore, 87ms in screenshot)**.
- **Trade-off**: Domestic sites, banking apps, and local services also detour through the remote node, increasing latency and quota usage.
- **Best for**: Checking whether a site is failing due to missing rules, or forcing one uniform exit IP device-wide.

---

#### Scenario 3: Direct + Per-App Disabled + TUN Enabled

![Direct · Per-App Off · TUN On](../assets/images/docs/traffic-flow/03-direct-perapp-off-tun-on.jpg)

- **Captured scope**: All apps on the device.
- **Traffic path**: `Any App` → `Android VpnService` → `hev-socks5-tunnel` → `Mihomo (127.0.0.1:7890)` → **Forced `DIRECT`** → physical interface.
- **Actual exit**: **No proxy server used**. The header shows `DIRECT` and your exit IP is your real ISP / cellular IP.
- **Traffic stats**: Traffic still traverses Mihomo, so live counters continue to update.
- **Best for**: Temporarily bypassing proxy servers while keeping the VPN service connected for quick toggling back.

---

### Group B: Per-App Proxy = Bypass Selected (Blacklist) · TUN = Enabled

#### Scenario 4: Rule + Bypass Selected + TUN Enabled

![Rule · Bypass · TUN On](../assets/images/docs/traffic-flow/04-rule-bypass-tun-on.jpg)

- **Selected apps (blacklisted)**:
  - Path: `App` → **physical network directly**.
  - Completely skips `VpnService`, `hev-socks5-tunnel`, Mihomo, DNS hijacking, rules, and Wmimo traffic stats.
- **Unselected apps**:
  - Path: `App` → `VpnService` → `Mihomo` → split by rules (domestic direct / foreign Hong Kong node).
- **Best for**: **Best advanced daily setup** — exclude banking, payment, gaming, or LAN casting apps while letting everything else use rule-based routing.

---

#### Scenario 5: Global + Bypass Selected + TUN Enabled

![Global · Bypass · TUN On](../assets/images/docs/traffic-flow/05-global-bypass-tun-on.jpg)

- **Selected apps (blacklisted)**: Go directly out the physical network and are **unaffected by Global mode**.
- **Unselected apps**: Forced through the selected `GLOBAL` node (Singapore, 87ms in screenshot).
- **Best for**: Keeping a few specific apps on direct local access while routing every other app through a single foreign exit node.

---

#### Scenario 6: Direct + Bypass Selected + TUN Enabled

![Direct · Bypass · TUN On](../assets/images/docs/traffic-flow/06-direct-bypass-tun-on.jpg)

- **Selected apps (blacklisted)**: Go directly out the physical network (never enter Mihomo or count toward stats).
- **Unselected apps**: Enter Mihomo and are forwarded straight out as `DIRECT` (still counted in stats).
- **Actual exit**: Every app exits with your local ISP IP; the only difference is whether traffic passes through the core.

---

### Group C: Per-App Proxy = Bypass Selected (Blacklist) · TUN = Disabled

> **Important Android note**: While connected on Android, Wmimo always uses the native **`VpnService` (`hev-socks5-tunnel`)** to capture traffic and forward it to Mihomo's `mixed-port` (`7890`). Toggling the **`TUN` switch** on Android only updates `tun.enable` in Mihomo's YAML config and reconnects — **it does not stop Android's native `VpnService`**. That is why Group C still shows the `VPN` status bar icon and follows the same routing as Group B.

#### Scenario 7: Rule + Bypass Selected + TUN Disabled

![Rule · Bypass · TUN Off](../assets/images/docs/traffic-flow/07-rule-bypass-tun-off.jpg)

- **Selected apps (blacklisted)**: Direct physical network, completely bypassing VPN and core.
- **Unselected apps**: Still captured by Android `VpnService` and forwarded into Mihomo, **continuing to split by rules** (domestic direct / foreign Hong Kong node).
- **Difference from Scenario 4**: Only disables `tun.enable` inside Mihomo's YAML config (avoids spinning up a second internal TUN); effective routing is the same.

---

#### Scenario 8: Global + Bypass Selected + TUN Disabled

![Global · Bypass · TUN Off](../assets/images/docs/traffic-flow/08-global-bypass-tun-off.jpg)

- **Selected apps (blacklisted)**: Direct physical network, completely bypassing VPN and core.
- **Unselected apps**: Still captured by Android `VpnService` and forwarded into Mihomo, **continuing to exit via `GLOBAL` (Singapore, 87ms)**.
- **Difference from Scenario 5**: Only disables `tun.enable` inside Mihomo's YAML config; actual exit remains Singapore.

---

#### Scenario 9: Direct + Bypass Selected + TUN Disabled

![Direct · Bypass · TUN Off](../assets/images/docs/traffic-flow/09-direct-bypass-tun-off.jpg)

- **Selected apps (blacklisted)**: Direct physical network, bypassing the core.
- **Unselected apps**: Still enter via `VpnService` → `Mihomo` → **`DIRECT`**.
- **Difference from Scenario 6**: Only disables `tun.enable` inside Mihomo's YAML config; all traffic still exits directly over the physical network.

---

## 3. Two Common Misconceptions

1. **Why does the IP Info card still display the old exit IP (e.g. `Hong Kong`) right after switching modes?**
   - The **IP Info** card caches its last check with an auto-refresh countdown (`224s`–`240s` in the screenshots). Tap the **refresh button** in the top-right corner of the card to fetch the latest exit IP immediately.
2. **Which switch truly keeps an app off the VPN?**
   - Do not rely on turning off `TUN` alone — enable **Per-App Proxy → Bypass Selected** and check that app, or disconnect the main VPN toggle at the top.

---

## Related Guides

- [Outbound & Routing Modes](?doc=modes)
- [TUN Virtual Network Interface](?doc=tun)
- [Widgets & System Integration](?doc=widgets)
