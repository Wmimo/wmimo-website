# Subscription Management & Rule Providers

Master Proxy Providers aggregation, Rule Providers remote subscriptions, automatic update intervals, and Geo database maintenance.

> [!NOTE]
> 💡 **What is a Provider?** Providers in Mihomo / Clash enable modular, decoupled configurations. Manage node lists and routing rules via external URLs or standalone files with scheduled updates and multi-subscription merging.

## 📦 1. Proxy Providers (Node Sets)

Proxy Providers dynamically pull nodes from one or more subscription links with local caching and health checks. Policy groups can directly reference all nodes inside a provider:

```yaml
proxy-providers:
  Provider-A:
    type: http
    url: "https://example.com/api/v1/client/subscribe?token=xxx"
    path: ./profiles/proxies/provider-a.yaml
    interval: 86400              # Auto-update interval (seconds); 86400 = 24h
    proxy: DIRECT                # Outbound proxy used to fetch subscription
    filter: "(?i)HK|JP|SG"       # Regex include filter
    exclude-filter: "(?i)info|expire|traffic"
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300              # Health-check interval (seconds)
      timeout: 5000
      lazy: true                 # Only check when group is in use

  Local-Nodes:
    type: file
    path: ./profiles/proxies/custom-nodes.yaml
    health-check:
      enable: true
      url: https://cp.cloudflare.com/generate_204
      interval: 600
```

## 🛡️ 2. Rule Providers (Remote Rule Sets)

Rule Providers remove the need to hand-maintain thousands of rules—subscribe directly to community-maintained rulesets (such as Loyalsoldier or MetaCubeX):

```yaml
rule-providers:
  # 1. Rule set: OpenAI / ChatGPT / Claude (Domain format)
  ai-services:
    type: http
    behavior: domain             # Supports domain / ipcidr / classical
    format: yaml                 # Supports yaml / text / mrs (Mihomo binary format)
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/openai.yaml"
    path: ./rules/openai.yaml
    interval: 86400

  # 2. Rule set: Domestic direct domains (Domain format)
  direct-domains:
    type: http
    behavior: domain
    format: text
    url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/direct.txt"
    path: ./rules/direct.txt
    interval: 86400

  # 3. Rule set: Telegram IP ranges (IP-CIDR format)
  telegram-cidr:
    type: http
    behavior: ipcidr
    format: yaml
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/telegram.yaml"
    path: ./rules/telegram.yaml
    interval: 86400
```

## 🔗 3. Referencing Providers in Rules

Use the `RULE-SET` directive inside the `rules:` block to match traffic against a defined Rule Provider:

```yaml
rules:
  - RULE-SET,ai-services,AI-Services
  - RULE-SET,direct-domains,DIRECT
  - RULE-SET,telegram-cidr,Telegram,no-resolve
  - GEOIP,CN,DIRECT
  - MATCH,Proxy
```

## 🌍 4. Automated GeoIP & GeoSite Database Updates

Mihomo supports automated background updating of GeoIP and GeoSite databases to keep IP and domain resolution rules up to date:

```yaml
# Geo data loading and auto-update settings
geodata-mode: true               # Enable high-performance Geo data mode
geo-auto-update: true            # Enable scheduled auto-updates
geo-update-interval: 48          # Update interval (hours)

geox-url:
  geoip: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geoip.dat"
  geosite: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat"
  mmdb: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/country.mmdb"
```

## ⚡ 5. App-Level Subscription Enhancements

- **JS Script Chaining & YAML Overwrites**: Chain multiple global JS scripts with dry-run previews and `#1`/`#2` order badges, plus automatic `overwrite-proxy-groups` / `overwrite-rule-providers` / `overwrite-sub-rules` handling on Android. See [JS Scripts & Config Overwrites](?doc=scripts).
- **Update Interval**: Configure auto-refresh in days, hours, minutes, or **Disable** (the freeze/black-screen bug on Disable was fixed in **v1.5.1.1602**).
- **Core Fetch Options**: Customize `global-ua`, `etag-support`, `geodata-loader`, and `geosite-matcher` under Core Basic Settings.
