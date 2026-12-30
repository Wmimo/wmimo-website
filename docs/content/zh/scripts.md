# JS 脚本与配置覆写

从 **v1.5.x** 起，Wmimo 提供完整的 **JavaScript 脚本链式处理** 与 **YAML 配置覆写（Profile Patch）** 能力，可以在不修改机场原始订阅的前提下，统一注入策略组、分流规则、DNS、节点筛选与自定义逻辑。

---

## 1. 全局多脚本链式执行

Wmimo 支持同时启用多个全局 JS 脚本（保存于 `enabled_global_scripts`），并按顺序串联执行：

- **统一运行时与作用域隔离**：整条脚本链共享单个 `JavascriptRuntime` 实例，并通过 **IIFE（立即执行函数）** 隔离每个脚本的局部变量，避免变量污染的同时显著降低启动开销。
- **执行顺序角标**：脚本列表直观展示 `#1`、`#2` 等顺序徽章，拖拽排序后自动重载生效。
- **自动识别**：自动检测 `.js` 后缀或包含 `main()` 入口函数的脚本文件，并提供 JS 语法高亮与一键模板创建。
- **远程脚本保护**：拉取远程 JS 脚本时会自动检测并拦截 HTML 错误页，防止把 404/502 页面当作脚本保存执行。

## 2. 试运行预览（Dry-Run）

在脚本列表的 `⋮` 菜单或编辑器内（支持 `Ctrl/Cmd + S` 保存），可以直接运行 **试运行预览**：

- 无需断开当前 VPN 连接即可查看脚本执行后的输出配置。
- 界面会显示加载状态与实际执行耗时（`ms`），便于排查性能与逻辑错误。
- 若中间某个脚本返回异常结果，会在日志中记录警告并安全短路。

## 3. JS 脚本基本模板

```javascript
function main(config) {
  // 示例：确保存在自定义代理组
  if (!Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"] = [];
  }

  // 示例：向规则列表顶部插入自定义分流规则
  if (!Array.isArray(config["rules"])) {
    config["rules"] = [];
  }
  config["rules"].unshift("DOMAIN-SUFFIX,example.com,DIRECT");

  return config;
}
```

## 4. YAML 配置覆写自动生效规则

当使用 YAML 补丁（Profile Patch）覆写订阅时，只要 YAML 中定义了以下非空段落，即使未显式写出 `overwrite-*` 开关，Wmimo（尤其是 **Android 端**）也会自动开启对应覆写标志，避免自定义策略组或规则集被默认配置静默丢弃：

| YAML 段落 | 自动启用的覆写标志 |
| :--- | :--- |
| `proxy-groups` | `overwrite-proxy-groups: true` |
| `rule-providers` | `overwrite-rule-providers: true` |
| `sub-rules` | `overwrite-sub-rules: true` |

> **提示**：如果你仍想完全禁止覆写某一段落，只需在 YAML 补丁中显式声明对应的 `overwrite-*: false`。
