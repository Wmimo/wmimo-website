# DNS & Fake-IP Anti-Pollution Best Practices

Deep dive into the Fake-IP enhanced mode mechanism and domestic direct split DNS routing in Wmimo.

## ⚡ Why Fake-IP is Recommended

Traditional `redir-host` mode waits for real DNS lookups upfront, adding 50–200ms of round-trip overhead and exposing unencrypted queries to middlebox tampering.

> [!TIP]
> **🚀 How Fake-IP Works:** When an app queries a domain, Wmimo instantly returns a synthetic IP from a reserved range (e.g. `198.18.0.0/16`) in < 1ms. When the app connects to that IP, Wmimo restores the domain name and forwards it to the remote proxy server for actual resolution, **preventing local DNS leaks and poisoning**.

## 🛠️ Standard Anti-Pollution DNS Configuration Example

```yaml
dns:
  enable: true
  listen: 0.0.0.0:1053
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  
  # Fake-IP exclusion list (ensure system checks receive real IPs)
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "time.*.com"
    - "ntp.*.com"

  # Default fallback nameservers when no policy matches
  nameserver:
    - 223.5.5.5
    - 119.29.29.29

  # Split DNS routing policies
  nameserver-policy:
    "geosite:cn,private":
      - 223.5.5.5
      - 119.29.29.29
    "geosite:geolocation-!cn":
      - "https://1.1.1.1/dns-query#Proxy"
      - "https://8.8.8.8/dns-query#Proxy"
```

## 📋 Key Configuration Fields

| Parameter Field | Description & Recommendation |
| --- | --- |
| `enhanced-mode` | Enhanced DNS mode, recommended to set to `fake-ip`. |
| `fake-ip-range` | Reserved virtual IP CIDR pool, defaults to `198.18.0.1/16`. |
| `nameserver-policy` | GeoSite-based split resolution: Domestic domains use local DNS, foreign domains use encrypted DoH. |
| `fake-ip-filter` | Exclusion whitelist ensuring local LAN and NTP time services receive real IPs. |
| `fake-ip-filter-mode` | Filter mode: `blacklist` or `whitelist`. |
| `proxy-server-nameserver` | Dedicated DNS list used to resolve proxy server hostnames (editable in UI since v1.5.1.1602). |
| `use-hosts` | Whether DNS queries consult `hosts` entries. |
| `direct-nameserver-follow-policy` | Whether direct DNS follows `nameserver-policy`. |
| `listen` | Local DNS listener address (e.g. `0.0.0.0:1053`). |
| `ipv6-timeout` | Timeout for IPv6 DNS queries in milliseconds (default `300`). |
| `cache-algorithm` | DNS cache eviction algorithm: `arc` or `lru`. |
| `overwrite-nameserver-policy` | Whether Wmimo overwrites `nameserver-policy`. |
| `fallback-filter` | Fallback filter rules editable under **DNS Advanced** (`geoip`, `geoip-code`, `ipcidr`, `domain`, `geosite`). |
