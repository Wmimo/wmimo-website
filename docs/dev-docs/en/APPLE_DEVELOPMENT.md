# Apple (macOS & iOS) Integration & Development Guide

This document describes the architecture, underlying mechanisms, and build and deployment workflows for Wmimo on macOS and iOS.

---

## 1. macOS Architecture & Usage

### 1. Runtime Mechanism
- **System Proxy Mode (System Proxy)**:
  - Based on the native macOS `networksetup` command, the main application process automatically manages HTTP, HTTPS, and SOCKS5 proxy settings as well as the LAN bypass list.
  - Runs with standard user privileges and automatically resets network settings when exiting the application or switching modes.
- **TUN Virtual Interface Mode (TUN Mode)**:
  - The Mihomo core creates a `utun` device to intercept global traffic. Due to macOS kernel restrictions, creating a virtual network interface requires elevated privileges (UID 0 / SUID).
  - **Privilege Elevation & Authorization**:
    - The app includes a built-in `isServiceAuthorized` check for the core binary's ownership and SUID permission bits.
    - When the user enables TUN mode without authorization, the app calls `FlutterVpnService.authorizeService()`:
      - Executes native AppleScript elevation first: `osascript -e 'do shell script "chown root:admin \"...\" && chmod +sx \"...\"" with administrator privileges'`
      - Triggers the native macOS authorization dialog (supports **Touch ID** or administrator password).
      - Once SUID (`4755`) permissions are granted to the core one time, subsequent TUN mode startups run seamlessly without prompting for a password.

### 2. Build & Packaging
```bash
# 1. Download cores for all platforms and automatically build the macOS Universal Binary via lipo
dart run tool/download_all_cores.dart

# 2. Generate the macOS release build
flutter build macos --release

# 3. Run the native one-click packaging script (automatically extracts the pubspec.yaml version, embeds the core, performs ad-hoc signing, and generates the DMG and Portable Zip)
bash tool/package_macos.sh
```

Artifacts are written to the `dist/` directory:
- `dist/Wmimo-macOS-universal-<version>.dmg` (native drag-and-drop installer image with an Applications symlink)
- `dist/Wmimo-macOS-universal-<version>.zip` (portable archive that preserves executable permissions and SUID bits)

### 3. CI/CD Automation
The GitHub Actions workflow (`.github/workflows/release.yml`) includes a `build-macos` job. Any pushed release tag or manual trigger automatically compiles the Universal DMG and Zip on a `macos-latest` runner, aggregates SHA-256 checksums, and uploads them to the release.


---

## 2. iOS Architecture & Build

### 1. Architecture Overview
iOS strictly prohibits spawning child processes (`fork` / `exec` / `Process.start`). Network proxying must be implemented using Apple's **Network Extension** framework:
- **Main App (Flutter Runner)**: Handles UI rendering, node and subscription management, and rule configuration.
- **Packet Tunnel Extension (wmimoService)**: Standalone system extension process (`NEPacketTunnelProvider`) that handles system network traffic.
- **App Group (`group.com.wmimo.app`)**: Shared sandbox container between the main app and the extension process for syncing configuration files and databases.
- **Communication Bridge (`com.wmimo.app/native_helper`)**:
  - Flutter calls native iOS `AppDelegate.swift` via a MethodChannel.
  - The native layer uses `NETunnelProviderManager` to manage extension installation, authorization prompts, start, and stop operations.
- **Control Center & Home Screen Widget (`wmimoWidgetExtension`)**:
  - Built on iOS 18+ `ControlWidget` and iOS 16+ `AppIntent`, enabling one-tap proxy toggle from Control Center and the Lock Screen.
  - Controls `NETunnelProviderManager` directly from native code via `VpnServiceHandler`.

### 2. Building the Go Core (`Libclash.xcframework`)
Run the following on a macOS machine with Xcode and Go installed:
```bash
bash tool/build_apple_core.sh
```
This script copies the `tool/apple_bridge/libclash.go` bridge package and uses `gomobile bind` to compile `bind/apple/Libclash.xcframework`, containing device (`arm64`) and simulator (`arm64`, `x86_64`) architectures.
An XCFramework containing static libraries for all architectures is pre-bundled, so Xcode compilation and dependency checks pass out of the box.

### 3. Apple Developer Certificate Requirements
Before deploying to physical devices or distributing, configure the following in the Apple Developer Portal:
1. **App IDs**:
   - Main App: `com.wmimo.app`
   - Extension: `com.wmimo.app.wmimoService`
   - Widget: `com.wmimo.app.wmimoWidget`
2. **Entitlements**:
   - Enable **App Groups** (`group.com.wmimo.app`) for the main app, network extension, and widget.
   - Enable **Network Extensions** -> **Packet Tunnel Provider** for the network extension.
3. **Provisioning Profiles**:
   - Generate and configure corresponding provisioning profiles for the main app, extension, and widget separately.

---

## 3. Code Directory Mapping

| Path | Description |
| :--- | :--- |
| `bind/apple/LibVpnCore/` | iOS / macOS Network Extension core Swift interface layer (`LibVpnCore`, `ExtensionProvider`, etc.) |
| `bind/apple/Libclash.xcframework` | iOS / macOS proxy core multi-architecture XCFramework binary library |
| `ios/Runner/AppDelegate.swift` | iOS native MethodChannel bridge and `NETunnelProviderManager` controller |
| `ios/wmimoService/` | iOS Packet Tunnel Provider native network extension project |
| `ios/wmimoWidget/` | iOS Control Center toggle and Home Screen widget project (including the `VpnServiceHandler` controller) |
| `macos/Runner/AppDelegate.swift` | macOS native window control and MethodChannel bridge |
| `third_party/libclash_vpn_service/` | Cross-platform Dart VPN service dispatcher (includes macOS SUID authorization and iOS extension invocation) |
| `tool/apple_bridge/libclash.go` | Go Mihomo native bridge code |
| `tool/build_apple_core.sh` | Automated build script for `Libclash.xcframework` |
| `tool/package_macos.sh` | Native macOS one-click DMG / Zip packaging and core embedding script |
