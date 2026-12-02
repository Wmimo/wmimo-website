# 域名与协议嗅探器 (Sniffer) 实战指南

从 TLS SNI、HTTP 与 QUIC 首包中自动提取真实目标域名，解决纯 IP 流量无法命中分流规则的问题。

## 🔍 嗅探器工作原理

部分桌面与移动应用在联网时直接向目标 IP 发起连接，导致基于域名的分流规则无法命中。Sniffer 能在 TLS ClientHello、HTTP 与 QUIC 首包握手阶段提取 SNI/Host 等域名信息，并**重新触发规则匹配**。

## 🛠️ 标准嗅探器配置示例

```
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
