# Build & Compile from Source

Step-by-step guide for developers to setup build environments and compile Wmimo across platforms.

## 🛠️ Prerequisites & Environment

- **Flutter SDK**: `>= 3.35.0` (CI currently pins `3.47.9`)
- **Dart SDK**: `>= 3.12.2`
- **Go**: `1.26` (required only when building Apple Mihomo cores)
- **Windows**: Visual Studio 2022 Desktop C++ workload
- **macOS / iOS**: Xcode 15+ and CocoaPods toolchain (macOS host required)
- **Linux**: `gtk3`, `clang`, `cmake`, `ninja-build`

## ⚡ Quick Start

```bash
# 1. Clone repository
git clone https://github.com/Wmimo/Wmimo.git
cd Wmimo

# 2. Install dependencies and generate i18n files
flutter pub get
dart run slang

# 3. Download Mihomo cores for all platforms
dart run tool/download_all_cores.dart

# 4. Run in debug mode
flutter run
```

## 📦 Compile Release Binaries

Run the corresponding build command for your target operating system:

```bash
# Windows Release (x64 installer & portable zip)
flutter build windows --release

# macOS Release (Universal .app / .dmg)
flutter build macos --release

# Linux Release (package Deb, RPM, AppImage, Arch & Tarball)
flutter build linux --release
bash tool/package_linux.sh v1.5.1.1602

# Android Release (split ABIs, universal APK, and Google Play AAB)
flutter build apk --release --flavor standard --split-per-abi
flutter build apk --release --flavor standard
flutter build appbundle --release --flavor standard

# iOS Release (unsigned universal IPA for sideloading / TrollStore)
flutter build ipa --release --no-codesign
```
