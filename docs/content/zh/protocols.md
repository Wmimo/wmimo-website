# 新一代网络协议与 Full Cone NAT 指南

详解 Hysteria 2、TUIC v5、VLESS Reality 协议优势及游戏全锥型 NAT 优化。

## ⚡ 新一代协议横向对比

| 协议名称 | 传输机制 | 核心优势 | 最佳场景 |
| --- | --- | --- | --- |
| **Hysteria 2** | 基于 UDP (QUIC Brutal) | 突破 TCP 丢包降速限制，依据设定速率与拥塞控制保持吞吐表现 | 高丢包跨国链路、弱网环境、大文件下载 |
| **TUIC v5** | 基于 UDP (0-RTT QUIC) | 0-RTT 低握手延迟，原生多路复用 | 移动端网络切换、高频网页浏览与短连接请求 |
| **VLESS Reality** | 基于 TCP/TLS | 免去自签名证书指纹特征，复用真实站点 TLS 握手外观 | 高审查网络环境、长期稳定连接 |

## 🎮 Full Cone NAT（全锥型 NAT）游戏联机优化

开启 Wmimo 的 TUN 模式进行海外主机与 PC 联机游戏时，NAT 类型直接决定能否与其他玩家建立 P2P 直连。

> [!NOTE]
> **为什么需要 Full Cone NAT？** 普通的对称型 NAT（Symmetric NAT / Type D）会为每个连接分配不同的公网端口，导致游戏内无法直连。开启 `endpoint-independent-nat: true` 后，公网映射端口保持恒定，游戏内 NAT 类型可自动提升至 **Open (Type A)**。

```yaml
tun:
  enable: true
  stack: system
  endpoint-independent-nat: true  # 启用全锥型 NAT 穿透
  auto-route: true
```
