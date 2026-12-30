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
    interval: 86400              # 自动更新间隔（秒），86400 为 24 小时
    proxy: DIRECT                # 拉取订阅时使用的出站代理
    filter: "(?i)香港|日本|新加坡" # 正则过滤：仅保留匹配国家/地区的节点
    exclude-filter: "(?i)官网|剩余|流量"
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300              # 健康检查测速周期（秒）
      timeout: 5000
      lazy: true                 # 仅在策略组被使用时触发测速，节省流量与并发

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
  # 1. 规则集：OpenAI / ChatGPT / Claude (Domain 格式)
  ai-services:
    type: http
    behavior: domain             # 支持 domain / ipcidr / classical
    format: yaml                 # 支持 yaml / text / mrs (Mihomo 专属二进制加速格式)
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/openai.yaml"
    path: ./rules/openai.yaml
    interval: 86400

  # 2. 规则集：国内直连域名 (Classical 格式)
  direct-domains:
    type: http
    behavior: domain
    format: text
    url: "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/direct.txt"
    path: ./rules/direct.txt
    interval: 86400

  # 3. 规则集：电报 Telegram IP 段 (IP-CIDR 格式)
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
# Geo 数据加载与更新配置
geodata-mode: true               # 启用高性能内存 Geo 索引模式
geo-auto-update: true            # 开启定时自动更新
geo-update-interval: 48          # 更新周期（小时）

geox-url:
  geoip: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geoip.dat"
  geosite: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat"
  mmdb: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/country.mmdb"
```

## ⚡ 5. App-Level Subscription Enhancements

- **JS Script Chaining & YAML Overwrites**: Chain multiple global JS scripts with dry-run previews and `#1`/`#2` order badges, plus automatic `overwrite-proxy-groups` / `overwrite-rule-providers` / `overwrite-sub-rules` handling on Android. See [JS Scripts & Config Overwrites](?doc=scripts).
- **Update Interval**: Configure auto-refresh in days, hours, minutes, or **Disable** (the freeze/black-screen bug on Disable was fixed in **v1.5.1.1602**).
- **Core Fetch Options**: Customize `global-ua`, `etag-support`, `geodata-loader`, and `geosite-matcher` under Core Basic Settings.
