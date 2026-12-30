# 从源码本地编译构建

本文档指导开发者配置本地开发环境并从源码编译 Wmimo 各平台客户端产物。

## 🛠️ 环境要求

- **Flutter SDK**: `>= 3.35.0`（CI 当前锁定 `3.47.9`）
- **Dart SDK**: `>= 3.12.2`
- **Go**: `1.26`（仅构建 macOS / iOS 核心时必需）
- **Windows**: Visual Studio 2022 C++ 桌面开发工作负载
- **macOS / iOS**: Xcode 15+ 与 CocoaPods 工具链（仅限在 macOS 主机编译）
- **Linux**: `gtk3`, `clang`, `cmake`, `ninja-build`

## ⚡ 快速开始

```bash
# 1. 克隆代码仓库
git clone https://github.com/Wmimo/Wmimo.git
cd Wmimo

# 2. 安装依赖并生成国际化多语言代码
flutter pub get
dart run slang

# 3. 下载对应平台的 Mihomo 内核文件
dart run tool/download_all_cores.dart

# 4. 本地调试运行
flutter run
```

## 📦 编译 Release 版本

针对不同目标平台，运行对应构建命令：

```bash
# Windows Release (生成 x64 安装程序与便携包)
flutter build windows --release

# macOS Release (构建 Universal 通用架构 .app / .dmg)
flutter build macos --release

# Linux Release (一键打包 Deb, RPM, AppImage, Arch 与 Tarball)
flutter build linux --release
bash tool/package_linux.sh v1.5.1.1602

# Android Release (分架构 / 通用 APK 与 Google Play AAB)
flutter build apk --release --flavor standard --split-per-abi
flutter build apk --release --flavor standard
flutter build appbundle --release --flavor standard

# iOS Release (构建无签名通用 IPA，供自签或 TrollStore 使用)
flutter build ipa --release --no-codesign
```
