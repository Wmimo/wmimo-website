# 订阅管理与远程规则集 (Providers)

深入掌握 Proxy Providers 多订阅聚合、Rule Providers 远程规则订阅、自动更新策略与 Geo 数据库维护。

> [!NOTE]
> 💡 **什么是 Provider？** Provider（提供者）是 Mihomo / Clash 核心中用于实现配置模块化与解耦的强大特性。通过 Provider，您可以将节点列表与分流规则托管在外部远程链接或独立本地文件中，实现多订阅动态合并与定时自动更新。

## 📦 1. 代理集合 (Proxy Providers)

Proxy Providers 允许从一个或多个订阅链接动态拉取节点，并自动进行本地缓存与健康检查。策略组可以直接引用 Provider 包含的全部节点：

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

## 🛡️ 2. 远程分流规则集 (Rule Providers)

Rule Providers 让您无需在主配置文件中手写成千上万行规则，可以直接引用社区（如 Loyalsoldier、MetaCubeX 等）持续维护的分流规则集：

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

## 🔗 3. 在 Rules 中引用 Provider 规则

在 `rules:` 段中使用 `RULE-SET` 指令引用已定义的 Rule Provider：

```yaml
rules:
  - RULE-SET,ai-services,AI-Services
  - RULE-SET,direct-domains,DIRECT
  - RULE-SET,telegram-cidr,Telegram,no-resolve
  - GEOIP,CN,DIRECT
  - MATCH,Proxy
```

## 🌍 4. GeoIP 与 GeoSite 数据库自动更新

Mihomo 内核支持直接通过配置开启 Geo 数据库的定时静默拉取与更新，确保国内外 IP 和顶级域识别始终处于最新状态：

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

## ⚡ 5. 客户端级订阅增强

- **JS 脚本链与 YAML 覆写**：在客户端「配置覆写」中支持全局多 JS 脚本串联执行（含试运行预览与 `#1`/`#2` 顺序角标），以及 YAML 覆写自动开启 `overwrite-proxy-groups` / `overwrite-rule-providers` / `overwrite-sub-rules`。详见 [JS 脚本与配置覆写](?doc=scripts)。
- **订阅更新间隔**：支持按天/小时/分钟设置自动更新间隔，或选择「禁用」（**v1.5.1.1602** 已修复设为禁用时的卡死/黑屏问题）。
- **核心拉取选项**：可在核心基础设置中调整 `global-ua`、`etag-support`、`geodata-loader` 与 `geosite-matcher`。
