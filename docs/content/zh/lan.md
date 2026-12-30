# 局域网共享与 Switch / PS5 / 智能电视代理指南

将运行 Wmimo 的电脑或手机作为局域网代理网关，免客户端为家庭多设备加速。

## 🚀 步骤一：开启局域网共享

```yaml
mixed-port: 7890       # 混合代理端口
allow-lan: true        # 允许局域网设备接入
bind-address: "*"      # 监听所有网卡
```

## 🎮 步骤二：主机与电视配置代理

- **Nintendo Switch**：进入「互联网设置」→ 选择当前 Wi-Fi →「更改设置」→ 启用「代理服务器」，输入运行 Wmimo 设备的局域网 IP 与端口 `7890`；
- **PS5 / Xbox**：进入「网络设定」→「进阶设定」→「Proxy 服务器」，填入运行 Wmimo 设备的局域网 IP 与端口 `7890`；
- **Apple TV / 智能电视**：在 Wi-Fi 详细信息中将 HTTP 代理设为「手动」，填入局域网 IP 与端口 `7890`。

## 🔒 局域网访问控制与核心基础选项（v1.5.1.1602）

- **局域网访问控制（LAN Access）**：支持配置 `skip-auth-prefixes`（免认证网段）、`lan-allowed-ips`（允许访问 IP 白名单）与 `lan-disallowed-ips`（禁止访问 IP 黑名单），以及更安全的 `authentication` 空值防护。
- **核心基础设置**：已将 `global-ua` 与 `etag-support` 移回核心基础设置（自定义覆写模式下也可编辑），并新增 `redir-port`、`tproxy-port`、`inbound-tfo`、`inbound-mptcp`、`interface-name`、`routing-mark`、`geodata-loader`（`standard` / `memconservative`）、`geosite-matcher`（`succinct` / `mph`），以及 **NTP** 中的 `dialer-proxy`。
- **非覆写模式修复**：`port`、`socks-port`、`bind-address` 现在在非覆写模式下也会正确生效。
