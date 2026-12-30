# Advanced Routing Rules & Process-Level Routing Guide

Master Mihomo rule syntax for pinpoint outbound traffic dispatching across games, messaging apps, and domains.

## 🎯 Rule Matching Principles

- **Top-Down Matching**: When a rule matches, traffic is immediately dispatched to the target group and evaluation stops;
- **Catch-All Policy (MATCH)**: Placed at the bottom of the ruleset to handle all unmatched traffic.

## 🎮 Practical: Process-Name Based Routing (PROCESS-NAME)

Route directly by desktop executable name (with `.exe` on Windows, or the plain binary name on macOS / Linux) without maintaining complex IP lists:

```
rules:
  # 游戏客户端直连或走专属低延迟游戏节点
  - PROCESS-NAME,steam.exe,DIRECT
  - PROCESS-NAME,steamwebhelper.exe,DIRECT
  - PROCESS-NAME,epicgameslauncher.exe,DIRECT

  # 通讯与生产力软件按跨平台进程名分流
  - PROCESS-NAME,Telegram.exe,TelegramGroup  # Windows
  - PROCESS-NAME,Telegram,TelegramGroup      # macOS / Linux

  # 国内服务与局域网直连
  - GEOIP,private,DIRECT,no-resolve
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT

  # 最终兜底走默认代理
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
