# Advanced Routing Rules & Process-Level Routing Guide

Master Mihomo rule syntax for pinpoint outbound traffic dispatching across games, messaging apps, and domains.

## 🎯 Rule Matching Principles

- **Top-Down Matching**: When a rule matches, traffic is immediately dispatched to the target group and evaluation stops;
- **Catch-All Policy (MATCH)**: Placed at the bottom of the ruleset to handle all unmatched traffic.

## 🎮 Practical: Process-Name Based Routing (PROCESS-NAME)

Route directly by desktop executable name (with `.exe` on Windows, or the plain binary name on macOS / Linux) without maintaining complex IP lists:

```yaml
rules:
  # Route game launchers directly or via a low-latency gaming group
  - PROCESS-NAME,steam.exe,DIRECT
  - PROCESS-NAME,steamwebhelper.exe,DIRECT
  - PROCESS-NAME,epicgameslauncher.exe,DIRECT

  # Cross-platform process routing for messaging & productivity apps
  - PROCESS-NAME,Telegram.exe,TelegramGroup  # Windows
  - PROCESS-NAME,Telegram,TelegramGroup      # macOS / Linux

  # Direct LAN and domestic traffic
  - GEOIP,private,DIRECT,no-resolve
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT

  # Catch-all default proxy group
  - MATCH,Proxy
```

## 🧩 Common Rule Types Cheat Sheet

| Rule Keyword | Syntax Example | Description |
| --- | --- | --- |
| `DOMAIN-SUFFIX` | `DOMAIN-SUFFIX,google.com,Proxy` | Matches the root domain and all its subdomains. |
| `DOMAIN-KEYWORD` | `DOMAIN-KEYWORD,github,Proxy` | Matches whenever the domain contains the specified substring. |
| `GEOSITE` | `GEOSITE,bilibili,DIRECT` | Matches against pre-compiled GeoSite domain lists. |
| `GEOIP` | `GEOIP,CN,DIRECT` | Routes based on target IP geographical country code. |
| `AND / OR / NOT` | `AND,((GEOIP,CN),(DST-PORT,443)),DIRECT` | Multi-conditional composite boolean logic. |

> **Tip**: Non-empty `rule-providers`, `sub-rules`, and `proxy-groups` sections in YAML overwrites automatically enable the matching `overwrite-*` flags. See [JS Scripts & Config Overwrites](?doc=scripts).
