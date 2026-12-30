# Android 流量走向完全图解（规则 / 全局 / 直连 × 分应用 × TUN）

在 Android 端同时调节 **出站模式**、**分应用代理** 与 **TUN 开关** 时，App 的实际流量到底走哪条路？本文基于 Wmimo 实际源代码（`WmimoVpnService.kt` + `hev-socks5-tunnel` + Mihomo 内核），结合 **9 组实机截图** 逐一详细说明。

---

## 1. 两层分流机制

```mermaid
flowchart LR
    Apps["Android 应用流量"] --> L1{"第 1 层：VpnService + 分应用代理"}
    L1 -->|"绕过（黑名单选中 / 白名单未选中）"| Phys["系统物理网络（完全不进 Wmimo）"]
    L1 -->|"进入 VPN（未绕过）"| Tun["hev-socks5-tunnel → 127.0.0.1:7890"]
    Tun --> L2{"第 2 层：Mihomo 出站模式"}
    L2 -->|"规则 (Rule)"| Rule["按规则分流（国内直连 / 国外走策略组节点）"]
    L2 -->|"全局 (Global)"| Global["全部强制走 GLOBAL 选中节点"]
    L2 -->|"直连 (Direct)"| Direct["全部 DIRECT 直出（经内核转发）"]
```

- **第 1 层（Android `VpnService` + 分应用代理）**：决定「哪个 App 的流量**进入** Wmimo 内核，哪个 App **彻底绕过**」。
- **第 2 层（Mihomo 出站模式）**：决定「**已经进入** Wmimo 内核的流量怎么出去」。

---

## 2. 9 种情况逐一详细说明

---

### A 组：分应用代理 = 禁用 · TUN = 启用（全机进内核）

#### 情况 1：规则 (Rule) + 分应用禁用 + TUN 启用

![规则 · 分应用禁用 · TUN启用](../assets/images/docs/traffic-flow/01-rule-perapp-off-tun-on.jpg)

- **进入内核范围**：全机所有 App（除系统自身特殊回环外）。
- **流量完整路径**：`任意 App` → `Android VpnService` → `hev-socks5-tunnel` → `Mihomo (127.0.0.1:7890)` → **规则引擎匹配**。
- **实际出口**：
  - 命中直连规则（国内域名 / `GEOIP,CN` / 局域网）→ **`DIRECT`（本地物理网络直出）**。
  - 命中代理规则（如 Google / GitHub / YouTube）→ **策略组选中节点（截图中香港节点，59ms）**。
- **流量统计**：全机经过内核的流量都会计入「本次上传 / 本次下载」。
- **适用场景**：**日常主力推荐模式**，兼顾国内直连低延迟与海外服务自动代理。

---

#### 情况 2：全局 (Global) + 分应用禁用 + TUN 启用

![全局 · 分应用禁用 · TUN启用](../assets/images/docs/traffic-flow/02-global-perapp-off-tun-on.jpg)

- **进入内核范围**：全机所有 App。
- **流量完整路径**：`任意 App` → `Android VpnService` → `hev-socks5-tunnel` → `Mihomo (127.0.0.1:7890)` → **跳过规则匹配** → **`GLOBAL` 策略组**。
- **实际出口**：无论国内外域名/IP，**全部强制走 `GLOBAL` 当前选中节点（截图中新加坡节点，87ms）**。
- **注意事项**：访问国内网站、网银或本地服务也会绕行海外节点，速度变慢且消耗套餐流量。
- **适用场景**：临时排查某网站是否因规则分流遗漏导致打不开，或需要全机统一海外出口 IP 时使用。

---

#### 情况 3：直连 (Direct) + 分应用禁用 + TUN 启用

![直连 · 分应用禁用 · TUN启用](../assets/images/docs/traffic-flow/03-direct-perapp-off-tun-on.jpg)

- **进入内核范围**：全机所有 App。
- **流量完整路径**：`任意 App` → `Android VpnService` → `hev-socks5-tunnel` → `Mihomo (127.0.0.1:7890)` → **强制 `DIRECT`** → 本地物理网卡。
- **实际出口**：**不经过任何代理服务器**，顶部节点显示 `DIRECT`，出口 IP 为你当前的本地宽带 / 4G / 5G IP。
- **流量统计**：因为流量仍经过了 Mihomo 内核，所以首页「流量统计」依然会有读写波动。
- **适用场景**：想保留 VPN 连接不断开（例如保持前台常驻或快速切回），但临时让全部流量走本地网络时使用。

---

### B 组：分应用代理 = 绕过所选（黑名单） · TUN = 启用

#### 情况 4：规则 (Rule) + 绕过所选 + TUN 启用

![规则 · 绕过所选 · TUN启用](../assets/images/docs/traffic-flow/04-rule-bypass-tun-on.jpg)

- **勾选的 App（黑名单）**：
  - 完整路径：`App` → **直接走系统物理网卡**。
  - **完全不经过** `VpnService`、`hev-socks5-tunnel` 和 Mihomo，不触发 DNS 劫持，不计入 Wmimo 流量统计，也不受规则影响。
- **未勾选的其他 App**：
  - 完整路径：`App` → `VpnService` → `Mihomo` → 按规则分流（国内直连 / 国外走香港节点）。
- **适用场景**：**最推荐的进阶日常模式**——把网银、支付、政务、游戏、局域网投屏等不想被 VPN 接管的 App 加入「绕过所选」，其余 App 照常走规则分流。

---

#### 情况 5：全局 (Global) + 绕过所选 + TUN 启用

![全局 · 绕过所选 · TUN启用](../assets/images/docs/traffic-flow/05-global-bypass-tun-on.jpg)

- **勾选的 App（黑名单）**：直接走系统物理网卡，**完全不受全局代理影响**（国内 App 依然直连高速访问）。
- **未勾选的其他 App**：全部强制走 `GLOBAL` 选中节点（截图中新加坡节点，87ms）。
- **适用场景**：只有少数几个 App 需要确保直连（例如微信/支付宝），其他全部 App 统一强制走同一海外出口节点时使用。

---

#### 情况 6：直连 (Direct) + 绕过所选 + TUN 启用

![直连 · 绕过所选 · TUN启用](../assets/images/docs/traffic-flow/06-direct-bypass-tun-on.jpg)

- **勾选的 App（黑名单）**：直接走系统物理网卡（不进 Wmimo 内核，不计入流量统计）。
- **未勾选的其他 App**：先进入 Wmimo 内核，再强制 `DIRECT` 从本地物理网卡发出（会经过内核并计入流量统计）。
- **最终出口**：全机所有 App 最终都是本地真实 IP 直连，区别仅在于「勾选的 App 不经过内核，未勾选的 App 经过内核转发」。

---

### C 组：分应用代理 = 绕过所选（黑名单） · TUN = 禁用

> **关键底层说明**：在 Android 端，只要处于「已连接」状态，Wmimo 始终通过原生 **`VpnService`（`hev-socks5-tunnel`）** 接管系统流量并转发至 Mihomo 的 `mixed-port`（`7890`）。首页 **`TUN` 开关** 在 Android 上仅修改 Mihomo YAML 配置里的 `tun.enable` 并重连，**不会关闭 Android 原生 `VpnService`**。因此 C 组状态栏依然显示 `VPN` 图标，流量路径与 B 组一致。

#### 情况 7：规则 (Rule) + 绕过所选 + TUN 禁用

![规则 · 绕过所选 · TUN禁用](../assets/images/docs/traffic-flow/07-rule-bypass-tun-off.jpg)

- **勾选的 App（黑名单）**：直接走系统物理网卡，完全绕过 VPN 与内核。
- **未勾选的其他 App**：仍被 Android `VpnService` 捕获并转发进 Mihomo，**继续按规则分流**（国内直连 / 国外走香港节点）。
- **与情况 4 的差异**：仅 Mihomo YAML 中 `tun.enable` 为 `false`，避免在内核内部重复创建第二套 TUN 接口；对实际流量出口行为基本无差异。

---

#### 情况 8：全局 (Global) + 绕过所选 + TUN 禁用

![全局 · 绕过所选 · TUN禁用](../assets/images/docs/traffic-flow/08-global-bypass-tun-off.jpg)

- **勾选的 App（黑名单）**：直接走系统物理网卡，完全绕过 VPN 与内核。
- **未勾选的其他 App**：仍被 Android `VpnService` 捕获并转发进 Mihomo，**继续全部强制走 `GLOBAL` 节点（新加坡，87ms）**。
- **与情况 5 的差异**：同上，仅关闭 Mihomo YAML 内部的 `tun.enable`，实际出口仍是新加坡节点。

---

#### 情况 9：直连 (Direct) + 绕过所选 + TUN 禁用

![直连 · 绕过所选 · TUN禁用](../assets/images/docs/traffic-flow/09-direct-bypass-tun-off.jpg)

- **勾选的 App（黑名单）**：直接走系统物理网卡，不进内核。
- **未勾选的其他 App**：仍经 `VpnService` → `Mihomo` → **`DIRECT` 直出**。
- **与情况 6 的差异**：仅关闭 Mihomo YAML 内部的 `tun.enable`，所有流量最终均为本地物理网络直出。

---

## 3. 两个最容易误解的现象

1. **为什么刚切换模式后，「IP 信息」卡片还是显示旧的出口 IP（如 `Hong Kong`）？**
   - 「IP 信息」卡片有自动刷新倒计时（截图中为 `224s`–`240s`），显示的是上次缓存的结果。点击卡片右上角 **刷新按钮** 即可立即获取当前真实出口 IP。
2. **如果真的想让某个 App 完全不走 VPN，应该改哪个开关？**
   - 不要只关 `TUN` 开关；请开启 **「分应用代理 → 绕过所选」** 并勾选对应 App，或直接断开首页顶部主开关。

---

## 相关文档

- [出站与分流模式](?doc=modes)
- [TUN 虚拟网卡](?doc=tun)
- [桌面小组件与系统集成](?doc=widgets)
