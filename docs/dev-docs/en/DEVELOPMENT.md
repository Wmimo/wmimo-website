# Wmimo Full-Stack Developer Documentation (Developer Hub)

Welcome to the **Wmimo** Developer Documentation Hub. This directory is organized into two independent tracks: **From-Scratch Tutorials (`tutorials/`)** and **Module Architecture & Implementation Deep Dives (`modules/`)**, making it easy to either rebuild the project from the ground up or develop and troubleshoot individual subsystems.

---

## 1. From-Scratch Tutorials (`dev-docs/tutorials/`)

Written in build order from the lowest layer to final release, with step-by-step commands, core architecture diagrams, and minimal runnable code structures:

| Chapter | Document | Core Topics |
| :--- | :--- | :--- |
| **01** | [01-project-bootstrap.md](tutorials/01-project-bootstrap.md) | Flutter cross-platform project initialization, directory layering, `pubspec.yaml`, and `Biz` startup skeleton |
| **02** | [02-mihomo-core-integration.md](tutorials/02-mihomo-core-integration.md) | Integrating the Mihomo Go core, binary download scripts, and local HTTP / WebSocket Controller communication |
| **03** | [03-vpn-tun-tunnel.md](tutorials/03-vpn-tun-tunnel.md) | Wiring up the underlying `VPNService`, TUN virtual interface, and system proxy (Android / iOS / desktop) |
| **04** | [04-profile-subscription-engine.md](tutorials/04-profile-subscription-engine.md) | Concurrent Isolate YAML subscription parsing, config overrides, routing templates, and multi-hop chain proxy engine |
| **05** | [05-ui-shell-and-navigation.md](tutorials/05-ui-shell-and-navigation.md) | `ThemeDefine` design tokens, dual desktop sidebar / mobile bottom-bar shell, and two-step first-run onboarding |
| **06** | [06-proxy-dashboard-and-tools.md](tutorials/06-proxy-dashboard-and-tools.md) | Home micro-card dashboard, traffic waveform, proxy node board, speed test engine, and five-step network diagnostics |
| **07** | [07-i18n-backup-and-sync.md](tutorials/07-i18n-backup-and-sync.md) | Slang 10-language i18n, secure storage, and WebDAV / iCloud / ZIP backup & sync |
| **08** | [08-testing-ci-and-release.md](tutorials/08-testing-ci-and-release.md) | Unit tests, performance benchmarks, GitHub Actions cross-platform automated releases, and F-Droid open-source packaging |

---

## 2. Module Deep-Dive Guides (`dev-docs/modules/`)

### 1. Core Runtime (`modules/core/`)
- [app-bootstrap-and-lifecycle.md](modules/core/app-bootstrap-and-lifecycle.md) — App bootstrap, single-instance lock, `Biz` event bus, URL Scheme, and lifecycle
- [vpn-service-and-libclash.md](modules/core/vpn-service-and-libclash.md) — `VPNService` state machine and `third_party/libclash_vpn_service` cross-platform bridge
- [clash-api-and-config.md](modules/core/clash-api-and-config.md) — `ClashHttpApi` control protocol and `ClashConfig` configuration model
- [core-watchdog.md](modules/core/core-watchdog.md) — `CoreWatchdog` core daemon monitoring, disconnect recovery, and state sync
- [rust-workspace.md](modules/core/rust-workspace.md) — `rust/` 7 modular crate boundaries and dual-licensing overview

### 2. Business Engines & Managers (`modules/engine/`)
- [profile-manager.md](modules/engine/profile-manager.md) — `ProfileManager` and `SubscriptionConverter` concurrent Isolate parsing engine
- [profile-patch-and-diversion.md](modules/engine/profile-patch-and-diversion.md) — `ProfilePatchManager` config overrides and `DiversionTemplateManager` routing templates
- [chain-proxy-manager.md](modules/engine/chain-proxy-manager.md) — `ChainProxyManager` multi-hop chain proxy (`dialer-proxy`) and topology validation
- [clash-setting-dns-geo-tun.md](modules/engine/clash-setting-dns-geo-tun.md) — `ClashSettingManager`, DNS / Fake-IP, Sniffer, TUN, and offline GEO database management
- [setting-backup-and-sync.md](modules/engine/setting-backup-and-sync.md) — `SettingManager`, WebDAV, iCloud Drive, LAN sync, and atomic ZIP restore
- [auto-update-and-fdroid.md](modules/engine/auto-update-and-fdroid.md) — `AutoUpdateManager`, `AppDistribution` channel isolation, and F-Droid pure-source stub modules
- [board-provider.md](modules/engine/board-provider.md) — Panel provider integration (`BoardProviderManager`, session persistence, announcements, and login flow)

### 3. Native Implementations for Five Operating Systems (`modules/platforms/`)
- [android-native.md](modules/platforms/android-native.md) — Android: `VpnService`, per-app hot-toggle proxy, quick settings tile, notification, and home-screen widget
- [ios-native.md](modules/platforms/ios-native.md) — iOS: `NEPacketTunnelProvider`, `Libclash.xcframework`, App Group, and Control Center widget
- [windows-native.md](modules/platforms/windows-native.md) — Windows: Wintun TUN, system proxy, UWP Loopback exemption, system tray, and portable mode
- [macos-native.md](modules/platforms/macos-native.md) — macOS: `osascript` SUID elevation, `networksetup`, menu bar, LaunchAgent, and DMG packaging
- [linux-native.md](modules/platforms/linux-native.md) — Linux: `setcap` / `pkexec` TUN, GTK3 desktop integration, XDG autostart, and multi-format packaging

### 4. UI Pages, Diagnostics, Speed Test & Engineering Infrastructure (`modules/ui/`)
- [theme-navigation-and-onboarding.md](modules/ui/theme-navigation-and-onboarding.md) — `ThemeDefine`, `HomeScreen` dual-platform shell, TV mode, global hotkeys, and first-run onboarding
- [home-dashboard-and-traffic.md](modules/ui/home-dashboard-and-traffic.md) — Home micro-card dashboard, `TrafficChartCard`, sidebar `SidebarTrafficCard`, and IP / website test cards
- [proxy-board-and-nodes.md](modules/ui/proxy-board-and-nodes.md) — `ProxyBoardScreen` policy groups, node region detection, sorting/filtering, and concurrent latency testing
- [connections-rules-and-logs.md](modules/ui/connections-rules-and-logs.md) — `ConnectionsScreen`, `RulesScreen`, and `LogsScreen` real-time stream rendering and search
- [speedtest-engine.md](modules/ui/speedtest-engine.md) — `SpeedTestScreen` multi-stream speed test engine, dial gauge, and network quality grading
- [netcheck-diagnostics.md](modules/ui/netcheck-diagnostics.md) — `NetCheckScreen` five-step concurrent diagnostic pipeline, advanced domain lookup, and one-click fix
- [i18n-donate-and-ci.md](modules/ui/i18n-donate-and-ci.md) — Slang 10-language system, `DonateScreen` donation module, automated test matrix, and CI/CD pipelines
- [settings-framework-and-qrcode.md](modules/ui/settings-framework-and-qrcode.md) — Declarative settings framework (`GroupScreen`), QR code recognition, and `InAppWebView` wrapper
- [tooling-and-scripts.md](modules/ui/tooling-and-scripts.md) — `tool/` automation script toolkit and standard release checklist

---

## 3. Topic Reference Documents

| Document | Description |
| :--- | :--- |
| [APPLE_DEVELOPMENT.md](APPLE_DEVELOPMENT.md) | macOS / iOS architecture, signing certificates, and packaging quick reference |
| [FDROID_SUBMISSION.md](FDROID_SUBMISSION.md) | F-Droid official main repository submission workflow and compliance checklist |
| [BENCHMARKS.md](BENCHMARKS.md) | Subscription parsing throughput benchmarks and multilingual completeness matrix |
| [LICENSES_AND_COMPONENTS.md](LICENSES_AND_COMPONENTS.md) | Core components and license architecture overview |
| [rust/README.md](../rust/README.md) | Rust Workspace documentation |
| [SECURITY.md](../SECURITY.md) | Security policy, APK SHA-256 certificate fingerprints, and Wintun signature verification |
| [THIRDPARTY_LICENSES.md](../THIRDPARTY_LICENSES.md) | Full third-party dependency license notices |
