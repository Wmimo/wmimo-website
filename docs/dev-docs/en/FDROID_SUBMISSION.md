# F-Droid Main Repository Submission Guide

This document describes how to submit **Wmimo** to the **F-Droid main repository** ([`fdroid/fdroiddata`](https://gitlab.com/fdroid/fdroiddata)), including local compliance verification and the submission workflow.

---

## 1. Compliance Changes Already Completed in This Repository

To meet F-Droid's requirements for **100% reproducible builds from source** and **no self-updating / no closed-source dependencies**, this repository has completed the following configuration:

1. **Dedicated `fdroid` build flavor ([build.gradle.kts](../android/app/build.gradle.kts) & [fdroid AndroidManifest.xml](../android/app/src/fdroid/AndroidManifest.xml))**:
   - Added `standard` / `fdroid` product flavors; the `fdroid` flavor produces unsigned APKs by default (signed uniformly by the F-Droid server) and disables the Google encrypted dependency metadata block (`dependenciesInfo`).
   - Automatically removes the `REQUEST_INSTALL_PACKAGES` permission (including `<uses-permission-sdk-23>` declared by both the main manifest and third-party plugins).
2. **Dart-layer distribution channel isolation ([app_distribution.dart](../lib/app/utils/app_distribution.dart))**:
   - Passing `--dart-define=FDROID=true` at build time disables in-app self-update checks, APK installation triggers, and background remote config polling ([auto_update_manager.dart](../lib/app/modules/auto_update_manager.dart), [remote_config_manager.dart](../lib/app/modules/remote_config_manager.dart), [version_update_screen.dart](../lib/screens/version_update_screen.dart)).
3. **Pure-Dart FOSS stub modules replacing non-source dependencies (`third_party/`)**:
   - [flutter_js_fdroid_stub](../third_party/flutter_js_fdroid_stub/pubspec.yaml): replaces `flutter_js`, which depends on prebuilt QuickJS `.so` binaries from JitPack, while retaining pure YAML override support.
   - [app_installer_fdroid_stub](../third_party/app_installer_fdroid_stub/pubspec.yaml): replaces `app_installer`, which invokes `REQUEST_INSTALL_PACKAGES`.
4. **Source cleanup and Mihomo source-build scripts (`tool/`)**:
   - [prepare_fdroid_source.sh](../tool/prepare_fdroid_source.sh): injects FOSS stub dependencies and cleans up Git-tracked keystores and non-Android prebuilt files; supports the optional `--strip-asn` flag to strip the bundled `ASN.mmdb` to reduce APK size.
   - [build_mihomo_android.sh](../tool/build_mihomo_android.sh): cross-compiles `libwmimoService.so` from upstream `MetaCubeX/mihomo` source using Android NDK Clang and the Go toolchain (`CGO_ENABLED=1 GOOS=android -tags with_gvisor`).
5. **Fastlane store metadata and F-Droid build recipe**:
   - Store metadata: `fastlane/metadata/android/` (including `en-US` and `zh-CN` text, changelogs, icons, and `featureGraphic.png`).
   - Build recipe template: [com.wmimo.app.yml](../fdroid/com.wmimo.app.yml).

---

## 2. Pre-Submission Checklist

1. **Add device screenshots (strongly recommended)**:
   - Place 2–4 Android physical device or emulator screenshots in `fastlane/metadata/android/en-US/images/phoneScreenshots/` (e.g., `1.png`, `2.png`, `3.png`).
2. **Create a new release tag**:
   - After committing all F-Droid changes, publish a new Git tag (e.g., `v1.5.1.1602`), and update `versionName`, `versionCode`, and `commit` in [com.wmimo.app.yml](../fdroid/com.wmimo.app.yml) along with the corresponding `fastlane/metadata/android/*/changelogs/<versionCode>.txt`.
3. **Prepare notes on bundled Geo resources (for F-Droid review)**:
   - `assets/datas/geosite.zip` and `assets/datas/geoip.zip` are packaged from the open-source ruleset [`MetaCubeX/meta-rules-dat`](https://github.com/MetaCubeX/meta-rules-dat); `ASN.mmdb` is the free MaxMind GeoLite2 ASN database (CC BY-SA 4.0). If reviewers raise questions about the bundled database binaries, enable `bash tool/prepare_fdroid_source.sh --strip-asn` during the `prebuild` stage or provide instructions for generating them online.

---

## 3. Local Testing with F-Droid Server (Recommended)

Verify in a Linux environment equipped with Docker / F-Droid Buildserver, Go, and Android NDK:

```bash
# 1. Fork and clone fdroiddata
git clone https://gitlab.com/fdroid/fdroiddata.git
cd fdroiddata

# 2. Copy the recipe template and align it with the latest release tag
cp /path/to/Wmimo/fdroid/com.wmimo.app.yml metadata/com.wmimo.app.yml

# 3. Run lint checks, scanning, and local build testing
fdroid lint com.wmimo.app
fdroid readmeta
fdroid build -v -l com.wmimo.app
fdroid scanner com.wmimo.app
```

> Make sure the `srclibs` repository in `fdroiddata` already contains the `flutter`, `go`, and `mihomo` tags/versions specified in the recipe; if official `fdroiddata` uses globally pinned Go/Flutter tag names, adjust `fdroid/com.wmimo.app.yml` to match the latest available versions in the official `srclibs/` directory.

---

## 4. Submitting a Merge Request to Upstream

1. Push the locally verified `metadata/com.wmimo.app.yml` to a branch in your fork of `fdroid/fdroiddata`.
2. Open a Merge Request against the `master` branch of `fdroid/fdroiddata` on GitLab, and ensure all `lint`, `scanner`, and build checks in GitLab CI pass.
3. In the MR description, include:
   - Build architecture overview for this repository: `Flutter UI` + `MetaCubeX/mihomo` (`libwmimoService.so`, cross-compiled from source using Android NDK Clang).
   - An explanation that `third_party/*_fdroid_stub` is used exclusively by the F-Droid source-only flavor to remove the QuickJS JitPack binary dependency and the self-update installer.
