# 域名与协议嗅探器 (Sniffer) 实战指南

从 TLS SNI、HTTP 与 QUIC 首包中自动提取真实目标域名，解决纯 IP 流量无法命中分流规则的问题。

## 🔍 嗅探器工作原理

部分桌面与移动应用在联网时直接向目标 IP 发起连接，导致基于域名的分流规则无法命中。Sniffer 能在 TLS ClientHello、HTTP 与 QUIC 首包握手阶段提取 SNI/Host 等域名信息，并**重新触发规则匹配**。

## 🛠️ 标准嗅探器配置示例

```yaml
sniffer:
  enable: true
  parse-pure-ip: true           # 对纯 IP 请求执行深度嗅探
  
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]

  force-domain:
    - "+.netflix.com"
    - "+.nflxvideo.net"
    - "+.spotify.com"

  skip-domain:
    - "Mijia Cloud"
    - "dlg.io.mi.com"
    - "+.push.apple.com"
    - "+.apple.com"
```

## 📋 嗅探器界面配置项说明

在 **核心设置 → 嗅探器 (Sniffer)** 中（v1.5.1.1602 已全部补齐并支持返回即保存）：

| 字段 | 说明 |
| --- | --- |
| `override-destination` | 是否用嗅探到的域名覆盖目标地址。 |
| `force-dns-mapping` | 对 DNS 映射结果强制执行嗅探。 |
| `parse-pure-ip` | 对纯 IP 请求执行深度嗅探。 |
| `force-domain` | 强制执行嗅探的域名列表。 |
| `skip-domain` | 跳过嗅探的域名列表（如米家、Apple 推送）。 |
| `skip-src-address` | 跳过嗅探的源 IP 网段列表。 |
| `skip-dst-address` | 跳过嗅探的目标 IP 网段列表。 |
| `port-whitelist` | 仅对指定端口列表启用嗅探。 |
