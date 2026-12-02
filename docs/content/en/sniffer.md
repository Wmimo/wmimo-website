# Domain & Protocol Sniffer Guide

Extract real target domain names from TLS SNI, HTTP, and QUIC handshakes to route raw IP requests accurately.

## 🔍 How Sniffer Works

Some desktop and mobile apps connect directly to IP addresses, causing domain rules to miss. Sniffer extracts hostnames (SNI / Host) from TLS ClientHello, HTTP, and QUIC initial packets to **re-evaluate routing rules**.

## 🛠️ Standard Sniffer Configuration Example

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
