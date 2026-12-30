# Domain & Protocol Sniffer Guide

Extract real target domain names from TLS SNI, HTTP, and QUIC handshakes to route raw IP requests accurately.

## 🔍 How Sniffer Works

Some desktop and mobile apps connect directly to IP addresses, causing domain rules to miss. Sniffer extracts hostnames (SNI / Host) from TLS ClientHello, HTTP, and QUIC initial packets to **re-evaluate routing rules**.

## 🛠️ Standard Sniffer Configuration Example

```yaml
sniffer:
  enable: true
  parse-pure-ip: true           # Deep-sniff raw IP connections
  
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

## 📋 Sniffer UI Options

Available under **Core Settings → Sniffer** (all fields completed and saved on pop in v1.5.1.1602):

| Field | Description |
| --- | --- |
| `override-destination` | Replace destination address with the sniffed domain. |
| `force-dns-mapping` | Force sniffing on DNS-mapped connections. |
| `parse-pure-ip` | Perform deep sniffing on raw IP requests. |
| `force-domain` | Domains that always undergo sniffing. |
| `skip-domain` | Domains excluded from sniffing (e.g. IoT, Apple push). |
| `skip-src-address` | Source IP CIDR ranges to skip. |
| `skip-dst-address` | Destination IP CIDR ranges to skip. |
| `port-whitelist` | Only sniff traffic targeting these ports. |
