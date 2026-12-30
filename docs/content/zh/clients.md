# Clash / Mihomo 客户端生态导航

汇总主流的 Clash 与 Mihomo 客户端生态项目，方便您查找与对比选型。

> [!NOTE]
> **⚠️ 温馨提示：** 已停更的客户端通常不再维护内核，无法兼容 Hysteria 2、TUIC、VLESS Reality 等新协议，建议迁移至活跃维护、更安全美观的新客户端。

## 📊 Clash / Mihomo 客户端汇总表

| 客户端 | 状态 | Win | Mac | Android | iOS | Linux | 仓库 / 链接 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **★ Wmimo** | `🟢 活跃` | ✅ | ✅ | ✅ | ✅ | ✅ | [GitHub 官方](https://github.com/Wmimo/Wmimo) |
| **FlClash** | `🟢 活跃` | ✅ | ✅ | ✅ | ❌ | ✅ | [官方 Releases](https://github.com/chen08209/FlClash/releases) |
| **Clash Verge Rev** | `🟢 活跃` | ✅ | ✅ | ❌ | ❌ | ✅ | [官方 Releases](https://github.com/clash-verge-rev/clash-verge-rev/releases) |
| **ClashMi** | `🟢 活跃` | ✅ | ✅ | ✅ | ✅ | ✅ | [官方 Releases](https://github.com/KaringX/clashmi/releases) |
| **Hiddify Next** | `🟢 活跃` | ✅ | ✅ | ✅ | ✅ | ✅ | [官方 Releases](https://github.com/hiddify/hiddify-app/releases) |
| **Clash Meta for Android** | `🟢 活跃` | ❌ | ❌ | ✅ | ❌ | ❌ | [官方 Releases](https://github.com/MetaCubeX/ClashMetaForAndroid/releases) |
| **Karing** | `🟢 活跃` | ✅ | ✅ | ✅ | ✅ | ✅ | [官方 Releases](https://github.com/KaringX/karing/releases) |
| **Sing-box** | `🟢 活跃` | ✅ | ✅ | ✅ | ✅ | ✅ | [官方 Releases](https://github.com/SagerNet/sing-box/releases) |
| **Clash Nyanpasu** | `🟢 活跃` | ✅ | ✅ | ❌ | ❌ | ❌ | [官方 Releases](https://github.com/libnyanpasu/clash-nyanpasu/releases) |
| **Clash-Party** | `🟢 活跃` | ✅ | ✅ | ❌ | ❌ | ❌ | [官方 Releases](https://github.com/mihomo-party-org/clash-party/releases) |
| **Shadowrocket (小火箭)** | `🟢 活跃` | ❌ | ❌ | ❌ | ✅ | ❌ | [App Store](https://apps.apple.com/us/app/shadowrocket/id932747118) |
| **Clash for Windows (CFW)** | `🔴 停更` | ✅ | ✅ | ❌ | ❌ | ❌ | [备份仓库](https://github.com/clashbk/clash_for_windows/) |
| **Clash for Android (CFA)** | `🔴 停更` | ❌ | ❌ | ✅ | ❌ | ❌ | [备份仓库](https://github.com/clashbk/clash_for_android) |
| **Clash Verge (旧版)** | `🔴 停更` | ✅ | ✅ | ❌ | ❌ | ✅ | [备份仓库](https://github.com/clashbk/Clash_Verge) |

## 🎯 各平台客户端选型推荐

- **Windows 用户**：推荐 **Wmimo**（Flutter + Mihomo 核心，内置 Wintun 驱动与完整系统托盘交互）或 [FlClash](https://github.com/chen08209/FlClash/releases)。
- **macOS 用户**：推荐 **Wmimo**（Apple Silicon 与 Intel 通用二进制，原生支持状态栏控制与 `utun` 接管）或 [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases)。
- **Linux 用户**：推荐 **Wmimo**（同时提供 `x64` 与 `arm64` 的 Deb、RPM、AppImage、Arch 与 Tarball 构建产物）。
- **Android 用户**：推荐 **Wmimo**（原生 VpnService 驱动，支持分应用代理、4 款桌面小组件、实时系统连接设置、手机/电视盒适配，并提供分架构 APK 与 `.aab`）或 [Clash Meta for Android](https://github.com/MetaCubeX/ClashMetaForAndroid/releases)。
- **iOS 用户**：可选择 **Wmimo** 通用 `.ipa`（适配 TrollStore 与第三方自签名，严控扩展内存占用），或使用 App Store 内的 [Shadowrocket](https://apps.apple.com/us/app/shadowrocket/id932747118)、[Surge for iOS](https://apps.apple.com/us/app/surge-5/id1442620678)。
