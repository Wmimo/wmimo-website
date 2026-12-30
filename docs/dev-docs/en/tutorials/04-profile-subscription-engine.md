# Step 4 — Building the YAML Subscription Parser (Isolate), Config Override, and Diversion / Chain Proxy Engine

> This is article 4 of the Wmimo "Build from Scratch" tutorial series. It takes a deep dive into how Wmimo processes provider subscriptions ranging from a handful to 5,000+ nodes: multi-format conversion and encryption/decryption, high-throughput YAML parsing with `Isolate.run` and block slicing, dual-mode YAML/JS config overrides, the custom diversion rule engine, and the multi-hop chain proxy injector powered by Mihomo's `dialer-proxy`.

## 1. Module Role and Boundaries

The subscription and configuration engine sits between the UI layer and the underlying core runtime files. It transforms "raw subscription text from untrusted external sources" into a standard Clash/Mihomo configuration that is "structurally complete, supports custom diversion rules and multi-hop relays, and never blocks main-thread UI frame rates":

- **Subscription lifecycle management (`ProfileManager`)**: [lib/app/modules/profile_manager.dart](../../lib/app/modules/profile_manager.dart) handles local/remote/clipboard imports, traffic metadata (`subscription-userinfo`) parsing, encrypted subscription decryption, smart naming, and scheduled auto-updates (checked via a 30-minute Ticker on desktop).
- **High-performance node loader (`ProxyNodeLoader`)**: [lib/app/utils/proxy_node_loader.dart](../../lib/app/utils/proxy_node_loader.dart) uses file `stat` caching + `Isolate.run` + top-level block slicing (`extractBlock`) to achieve jank-free node parsing and automatic proxy group synthesis.
- **Config override engine (`ProfilePatchManager`)**: [lib/app/modules/profile_patch_manager.dart](../../lib/app/modules/profile_patch_manager.dart) supports built-in override modes, YAML patches, and `flutter_js` JavaScript scripts for dynamic config rewriting.
- **Diversion template engine (`DiversionTemplateManager`)**: [lib/app/modules/diversion_template_manager.dart](../../lib/app/modules/diversion_template_manager.dart) manages reusable `RuleProvider` (`.mrs`), `RuleTemplate`, and `ProxyGroupTemplate` definitions, which `ClashSettingManager.saveCorePatchFinal()` compiles into the final diversion rules.
- **Chain proxy engine (`ChainProxyManager`)**: [lib/app/modules/chain_proxy_manager.dart](../../lib/app/modules/chain_proxy_manager.dart) validates multi-hop topologies and idempotently injects cascaded proxy nodes using `dialer-proxy` into the subscription YAML.

---

## 2. Core Source File Map

| Module / File | Responsibility | Source Path |
| :--- | :--- | :--- |
| Subscription Manager | Manages `ProfileSetting`, remote fetching, `subscription-userinfo` parsing, decryption, and scheduled updates | [lib/app/modules/profile_manager.dart](../../lib/app/modules/profile_manager.dart) |
| Isolate YAML Parsing & Caching | Implements `Isolate.run` parsing, `extractBlock` slicing, file `stat` caching, and empty-group synthesis | [lib/app/utils/proxy_node_loader.dart](../../lib/app/utils/proxy_node_loader.dart) |
| Subscription Format Converter | Converts Base64 / node URIs (`vmess://`, `vless://`, `ss://`, `trojan://`, `hy2://`, etc.) into Clash YAML | [lib/app/utils/subscription_converter.dart](../../lib/app/utils/subscription_converter.dart) |
| Config Override (Patch) Engine | Supports built-in modes and external YAML / JS (`flutter_js` `main(config)`) script overrides | [lib/app/modules/profile_patch_manager.dart](../../lib/app/modules/profile_patch_manager.dart) |
| Diversion Template Manager | Maintains `RuleProvider`, `RuleTemplate`, and `ProxyGroupTemplate` data structures and persistence | [lib/app/modules/diversion_template_manager.dart](../../lib/app/modules/diversion_template_manager.dart) |
| Chain Proxy Engine | Validates multi-hop chains and idempotently injects `dialer-proxy` nodes into `proxies:` and `proxy-groups:` | [lib/app/modules/chain_proxy_manager.dart](../../lib/app/modules/chain_proxy_manager.dart) |
| Subscription Parsing Benchmark | Verifies Isolate parsing throughput on large-scale node lists | [test/benchmark_profile_scale_test.dart](../../test/benchmark_profile_scale_test.dart) |

---

## 3. Building the Configuration Pipeline from Scratch

When a user imports a remote subscription, configures diversion rules and chain proxies, and connects, the configuration data flows through the following pipeline:

```mermaid
flowchart LR
    A["Remote URL / Base64 / URI / Local YAML"] --> B["ProfileManager.addRemote / validFileContentFormat"]
    B -- "Optional decryption" --> C["ProfileDecryptUtils Decrypt & SubscriptionConverter Normalize to Clash YAML"]
    C --> D["ProxyNodeLoader.ensureProfileHasProxyGroups (Isolate.run)"]
    D -- "When proxy-groups is missing" --> E["Keep .orig backup and generate regional proxy groups"]
    D --> F["ChainProxyManager.applyToProfile (Idempotent dialer-proxy injection)"]
    F --> G{"Patch type selected by ProfilePatchManager"}
    G -- "JS script" --> H["flutter_js runs main(config) -> service_core_patch.yaml"]
    G -- "YAML / Built-in override" --> I["ClashSettingManager.saveCorePatchFinal() merges DiversionTemplate -> service_core_patch_final.json"]
    H --> I
    I --> J["FlutterVpnService._resolveConfigFile() assembles runtime_active_config.yaml"]
```

---

## 4. Deep Dive into Key Implementation Details

### Step 1: Subscription Download, Smart Naming, and Traffic Metadata Parsing (`ProfileManager`)

1. **Multi-path fallback download**: `ProfileManager.addRemote()` and `update()` first call `VPNService.getPortsByPrefer(true)` to try downloading the subscription through an already-running local proxy port, falling back to a direct connection if that fails. If a panel provider supporting `unbanSubscription` is configured (`BoardProviderManager`), it further attempts `downloadByProviderProxy` to fetch via the provider's relay proxy.
2. **Atomic replacement and URL trailer**: When updating a subscription, content is first written to `<id>.tmp`. After running `decryptProfile` (checking the `subscription-encryption: true` response header) and `validFileContentFormat`, it retries up to 3 times to rename the file to its final path and appends `#url:<original subscription URL>` at the end of the file so index scans can rebuild metadata.
3. **Response header extraction**: `ProfileSetting.updateSubscriptionTraffic(headers)` parses `subscription-userinfo: upload=...; download=...; total=...; expire=...`. If the user does not supply a remark, `extractSmartRemark()` auto-names the profile with priority **Scheme parameter → URL `#fragment` → Query parameter → Stripped domain → Single node name → Date fallback**.

### Step 2: Jank-Free Isolate YAML Parsing and "Block Slicing" (`ProxyNodeLoader`)

Calling `loadYaml(content)` directly on the UI thread for a subscription file containing tens of thousands of `rules:` lines causes severe frame drops. `ProxyNodeLoader` ([lib/app/utils/proxy_node_loader.dart](../../lib/app/utils/proxy_node_loader.dart)) solves this with four optimizations:

1. **File metadata (`stat`) cache**: `_nodesCache` and `_nodeCountCache` key on `(modified, size)` as an exact fingerprint, returning in-memory results in O(1) when the file is unchanged. `_loadingFutures` also deduplicates concurrent reads for the same `profileId`.
2. **`extractBlock` top-level slicing to skip rules**: When parsing nodes and proxy groups, the loader avoids building the entire YAML AST. It scans lines for top-level keys (no leading spaces or tabs), slices out only the `proxies:` and `proxy-groups:` blocks, and passes those to `loadYaml`—completely skipping `rules:` sections that can run tens of thousands of lines.
3. **`Isolate.run` background parsing**:
   ```dart
   final nodes = await Isolate.run(() => parseProfileContent(content));
   final count = await Isolate.run(() => _fastCountFileNodes(filePath));
   ```
   According to the project benchmark log (see `dev-docs/BENCHMARKS.md`), Isolate parsing for 5,000 nodes takes `~163 ms` without blocking main-thread UI rendering.
4. **Lightweight node counting (`_fastCountFileNodes`) and auto-grouping**: On list screens, node counts are computed without constructing a YAML DOM by counting `- ` / `-{` lines inside the `proxies:` block. For bare subscriptions containing only proxies, `_synthesizeProfileProxyGroupsSync` runs inside `Isolate.run`, backs up the original file to `.orig`, and automatically generates `url-test` groups plus `节点选择` / `自动选择` / `故障转移` / `GLOBAL` using 14 regional keywords (Hong Kong, Japan, Singapore, Taiwan, US, South Korea, etc.).

### Step 3: Config Override Engine (YAML and JS Scripts)

[lib/app/modules/profile_patch_manager.dart](../../lib/app/modules/profile_patch_manager.dart) classifies overrides into three types:

- **Built-in override (`kProfilePatchBuildinOverwrite` / `kProfilePatchBuildinNoOverwrite`)**: Controls whether `ClashSettingManager` takes over global settings such as DNS, Sniffer, and GeoX (`overwriteFinal` flag).
- **External YAML Patch**: Passes the patch file directly into the core configuration pipeline.
- **JavaScript Override (`ProfilePatchFileType.js`)**: `getProfilePatchScriptPath(corePath, id)` shows how to safely embed a JS runtime in Dart to transform YAML:
  ```dart
  final result = EmojiUtils.unemojify(fileCoreContent); // Escape emojis first to prevent yaml package crashes
  var doc = loadYaml(result.item1);
  var fileCoreContentArg = json.encode(doc);
  if (result.item2) {
    fileCoreContentArg = EmojiUtils.emojify(fileCoreContentArg);
  }
  final res = await flutterJs.evaluateAsync('''
    $fileScriptContent
    main($fileCoreContentArg)
  ''');
  ```
  After executing the user script's `main(config)`, the returned `Map` or `String` is serialized via `YamlWriter(allowUnquotedStrings: true)` to `PathUtils.serviceCorePatchPath()` (`service_core_patch.yaml`).

### Step 4: Custom Diversion Template Compilation (`DiversionTemplateManager`)

[lib/app/modules/diversion_template_manager.dart](../../lib/app/modules/diversion_template_manager.dart) maintains three global template tables (persisted to `diversion_template.json`):
- `RuleProvider`: Defines remote rule sets (`type: "http"`, `format: "mrs"`, `behavior: "domain" | "ipcidr"`, `interval`).
- `RuleTemplate`: Defines a list of rule prefixes without a target proxy group (supporting `RULE-SET`, `GEOSITE`, `GEOIP`, `IP-ASN`, `DOMAIN*`, `IP-CIDR*`, `PROCESS-NAME*`, `AND`/`OR`/`NOT`, `MATCH`). Referenced `RULE-SET` names are collected automatically via `getProviders()`.
- `ProxyGroupTemplate`: Defines proxy group templates (`select`, `url-test`, `load-balance`, `fallback`, `relay`).

When a `ProfileSetting` enables `overwriteRules` (and optionally `overwriteProxyGroups`), `ClashSettingManager.getPatchContent()` appends the user-bound outbound `target` to each `RuleTemplate` rule—if a rule ends with `,NO-RESOLVE`, the target is inserted right before it (producing `<rule>,<target>,NO-RESOLVE`)—and automatically gathers all referenced `RuleProvider` entries into `service_core_patch_final.json`.

### Step 5: Multi-Hop Chain Proxy Engine (`ChainProxyManager`)

[lib/app/modules/chain_proxy_manager.dart](../../lib/app/modules/chain_proxy_manager.dart) lets users chain multiple ordinary nodes into an arbitrary multi-hop route (`hops: [entry, ...transits, exit]`, length `>= 2`). Its core design is:

1. **Topology validation (`validateItem`)**:
   - Checks that the name is non-empty, there are at least 2 hops, there are no duplicate hops, and every hop exists.
   - **Key constraint (`groupInNonEntryHop`)**: Only the first hop (`i == 0`, the entry/landing node) may reference a proxy group name. Hop 2 and every subsequent hop must be concrete proxy nodes (because Mihomo's `dialer-proxy` relies on concrete nodes or restricted policies, and cloning transit/exit hops as standalone proxy entries requires the underlying node's server parameters).
2. **`dialer-proxy` cascade generation (`applyToProfileContent`)**:
   - Given a chain `[A, B, C]` with final name `🔗 链式代理`:
     - Clone `B`'s node config map, inject `dialer-proxy: A`, and name the internal intermediate node `⛓️ 🔗 链式代理 · Hop 2`.
     - Clone `C`'s node config map, inject `dialer-proxy: "⛓️ 🔗 链式代理 · Hop 2"`, and name the final node `🔗 链式代理`.
   - This reverse-linked chain lets Mihomo automatically build the multi-layer tunnel `local -> A -> B -> C -> target`.
3. **Comment markers for fully idempotent injection**:
   - Inside `proxies:`, generated single-line JSON-in-YAML nodes are wrapped with `# BEGIN WMIMO CHAIN PROXIES` and `# END WMIMO CHAIN PROXIES`.
   - In `proxy-groups:`, the chain node name is appended to every `select`/`selector` group (excluding `DIRECT`/`REJECT`) with the trailing marker `# WMIMO_CHAIN_PROXY_ITEM` (if a group uses a single-line flow list like `proxies: [A, B]`, it is expanded into a block list before insertion).
   - Every time a chain proxy is re-applied or disabled, `removeInjectedBlock()` strips the old marker block and marked lines first, ensuring repeated edits never pollute the original subscription nodes.
4. **Atomic writes and one-click activation**: Temp file + `rename` (on Windows, renaming the existing file to `.old_*` before replacing) ensures atomic updates. While the core is running, `applyToCurrentAndReload()` automatically triggers `VPNService.reload(smooth: true)` and can immediately switch to the chain node via `activateChainInPrimaryGroup`.

---

## 5. Cross-Platform Notes and Verification Commands

### Cross-Platform Notes

1. **Emoji compatibility in YAML parsing**: Dart's `yaml` package can throw encoding errors on certain anchors or flow syntaxes when node names or comments contain 4-byte emojis (such as country flags 🇭🇰🇺🇸). Therefore, before running a JS override, `ProfilePatchManager` escapes emojis with `EmojiUtils.unemojify`, encodes to JSON via `json.encode`, and restores them with `emojify`.
2. **Windows atomic file replacement**: Windows does not allow `File.rename` to directly overwrite an existing file that may be open or locked. Both `ProxyNodeLoader._atomicWrite` and `ChainProxyManager._atomicWrite` handle `Platform.isWindows` with a three-step sequence: rename the target file to `.old_<ts>`, rename `.tmp_<ts>` to the target path, and delete `.old`, with direct overwrite as a fallback.
3. **JS overrides in the F-Droid open-source flavor**: In F-Droid source builds, `flutter_js` is replaced by `third_party/flutter_js_fdroid_stub` to satisfy the no-prebuilt-binary review requirement (see [dev-docs/FDROID_SUBMISSION.md](../FDROID_SUBMISSION.md)).

### Debugging and Verification Commands

```bash
# 1. Run the subscription scale benchmark (verify 5,000-node Isolate parse time)
flutter test test/benchmark_profile_scale_test.dart

# 2. Run chain proxy validation and idempotent YAML injection tests
flutter test test/chain_proxy_test.dart test/chain_proxy_manager_test.dart

# 3. Run subscription search tests
flutter test test/profiles_search_test.dart

# 4. Run static analysis on the relevant modules
flutter analyze lib/app/modules/ lib/app/utils/proxy_node_loader.dart lib/app/utils/subscription_converter.dart
```

<!-- tutorial-nav -->

---

← Previous: [03 · Building the VPN / TUN & System Proxy Tunnel](03-vpn-tun-tunnel.md) · [Tutorial Index](README.md) · Next: [05 · Theming, Dual-Platform Shell & Onboarding Flow](05-ui-shell-and-navigation.md) →
