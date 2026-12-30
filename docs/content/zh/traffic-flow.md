# Android 流量走向完全图解（规则 / 全局 / 直连 × 分应用 × TUN）

在 Android 端同时调节 **出站模式**、**分应用代理** 与 **TUN 开关** 时，App 的实际流量到底走哪条路？本文基于 Wmimo 实际源代码（`WmimoVpnService.kt` + `hev-socks5-tunnel` + Mihomo 内核），结合 **9 组实机截图** 逐一拆解。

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
  - `分应用代理 = 禁用`：**全机所有 App** 都进入 Wmimo。
  - `分应用代理 = 绕过所选（黑名单）`：**勾选的 App** 直接走系统物理网络（完全不进内核，不计入 Wmimo 流量统计）；**未勾选的 App** 进入 Wmimo。
- **第 2 层（Mihomo 出站模式）**：决定「**已经进入** Wmimo 内核的流量怎么出去」。
  - **`规则 (Rule)`**：按订阅/覆写规则分流（如国内直连、海外走香港策略组节点）。
  - **`全局 (Global)`**：所有进入内核的流量强制走 `GLOBAL` 当前选中节点（如新加坡）。
  - **`直连 (Direct)`**：所有进入内核的流量均走 `DIRECT`（物理网卡直出，不经代理服务器）。

---

## 2. 全部 9 种实机组合对照

### A. 分应用代理：禁用 · TUN：启用（全机进内核）

| 规则 (Rule) | 全局 (Global) | 直连 (Direct) |
| :---: | :---: | :---: |
| ![规则 · 分应用禁用 · TUN启用](../assets/images/docs/traffic-flow/01-rule-perapp-off-tun-on.jpg) | ![全局 · 分应用禁用 · TUN启用](../assets/images/docs/traffic-flow/02-global-perapp-off-tun-on.jpg) | ![直连 · 分应用禁用 · TUN启用](../assets/images/docs/traffic-flow/03-direct-perapp-off-tun-on.jpg) |
| 全机流量按规则分流（国内直连 / 国外走香港） | 全机流量强制走 `GLOBAL` 节点（新加坡） | 全机流量 `DIRECT` 直出 |

### B. 分应用代理：绕过所选 · TUN：启用

| 规则 (Rule) | 全局 (Global) | 直连 (Direct) |
| :---: | :---: | :---: |
| ![规则 · 绕过所选 · TUN启用](../assets/images/docs/traffic-flow/04-rule-bypass-tun-on.jpg) | ![全局 · 绕过所选 · TUN启用](../assets/images/docs/traffic-flow/05-global-bypass-tun-on.jpg) | ![直连 · 绕过所选 · TUN启用](../assets/images/docs/traffic-flow/06-direct-bypass-tun-on.jpg) |
| 勾选 App 彻底绕过；其余按规则分流 | 勾选 App 彻底绕过；其余全部走新加坡 | 勾选 App 彻底绕过；其余全部 `DIRECT` |

### C. 分应用代理：绕过所选 · TUN：禁用

| 规则 (Rule) | 全局 (Global) | 直连 (Direct) |
| :---: | :---: | :---: |
| ![规则 · 绕过所选 · TUN禁用](../assets/images/docs/traffic-flow/07-rule-bypass-tun-off.jpg) | ![全局 · 绕过所选 · TUN禁用](../assets/images/docs/traffic-flow/08-global-bypass-tun-off.jpg) | ![直连 · 绕过所选 · TUN禁用](../assets/images/docs/traffic-flow/09-direct-bypass-tun-off.jpg) |
| 勾选 App 彻底绕过；其余**仍按规则分流** | 勾选 App 彻底绕过；其余**仍全部走新加坡** | 勾选 App 彻底绕过；其余**仍全部 `DIRECT`** |

---

## 3. 两个最容易误解的现象

### 为什么关了 `TUN` 开关（组 C），顶部还有 `VPN` 图标、流量依然走内核？

在 Android 上，只要处于「已连接」状态，Wmimo 始终通过系统原生 **`VpnService`（`hev-socks5-tunnel`）** 接管设备流量并转发到 Mihomo 的 `mixed-port`（`7890`）。

首页的 **`TUN` 开关** 在 Android 上仅修改 Mihomo YAML 配置中的 `tun.enable` 字段并触发重连，**不会关闭 Android 原生 `VpnService`**。因此：
- 想让某个 App **彻底不走代理、不进内核** → 请使用 **「分应用代理（绕过所选）」**。
- 想让全机临时不走代理服务器但保持 VPN 连接 → 切换到 **「直连 (Direct)」** 模式。

### 为什么刚切换模式后，「IP 信息」卡片还是显示旧的出口 IP？

「IP 信息」卡片带有自动刷新倒计时（如截图中 `224s`–`240s`），刚切换模式或节点时显示的是上一次缓存的出口 IP。点击卡片右上角的 **刷新按钮** 即可立即获取最新出口 IP。

---

## 相关文档

- [出站与分流模式](?doc=modes)
- [TUN 虚拟网卡](?doc=tun)
- [桌面小组件与系统集成](?doc=widgets)
