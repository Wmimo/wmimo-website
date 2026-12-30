# JS Scripts & Config Overwrites

Starting with **v1.5.x**, Wmimo provides full **JavaScript script chaining** and **YAML config overwrite (Profile Patch)** support, allowing you to inject proxy groups, routing rules, DNS settings, and custom logic without modifying the upstream subscription.

---

## 1. Global Multi-Script Chaining

Wmimo lets you enable multiple global JS scripts simultaneously (`enabled_global_scripts`) and execute them in order:

- **Shared Runtime with IIFE Isolation**: All scripts in the chain share a single `JavascriptRuntime` instance, with each script wrapped in an **IIFE** so local variables never collide while keeping execution fast.
- **Execution Order Badges**: Script cards show `#1`, `#2`, etc. Reordering the list automatically reloads the chain.
- **Auto-Detection & Templates**: Automatically detects `.js` files or scripts defining `main()`, provides JavaScript syntax highlighting, and includes one-tap template creation.
- **Remote Script Guard**: Remote JS downloads reject HTML error pages (e.g. 404/502) so broken responses never overwrite a working script.

## 2. Dry-Run Preview

From the script card `⋮` menu or inside the editor (`Ctrl/Cmd + S` to save), you can run a **Dry-Run Preview**:

- Inspect the transformed configuration without disconnecting the active VPN tunnel.
- Displays a loading indicator and exact execution duration in milliseconds (`ms`).
- Logs a warning if an intermediate step short-circuits with a non-object result.

## 3. Basic JS Script Template

```javascript
function main(config) {
  // Ensure proxy-groups exists
  if (!Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"] = [];
  }

  // Prepend a custom routing rule
  if (!Array.isArray(config["rules"])) {
    config["rules"] = [];
  }
  config["rules"].unshift("DOMAIN-SUFFIX,example.com,DIRECT");

  return config;
}
```

## 4. Automatic YAML Overwrite Flags

When applying a YAML patch (Profile Patch) that defines any of the following non-empty sections without explicit `overwrite-*` flags, Wmimo (including **Android**) automatically enables the matching overwrite flag so your sections are never silently dropped:

| YAML Section | Auto-Enabled Flag |
| :--- | :--- |
| `proxy-groups` | `overwrite-proxy-groups: true` |
| `rule-providers` | `overwrite-rule-providers: true` |
| `sub-rules` | `overwrite-sub-rules: true` |

> **Tip**: Set `overwrite-*: false` explicitly in your patch if you want to opt out for a specific section.
