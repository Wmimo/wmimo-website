# Frequently Asked Questions (FAQ)

Common troubleshooting tips and solutions when using Wmimo.

## 1. Connection timeout when importing subscription?

• Check if the subscription URL can be downloaded directly in your browser;  
• Verify if your local ISP DNS can resolve the subscription domain;  
• Configure custom DNS (e.g. `223.5.5.5` / `1.1.1.1`) in settings and retry.

## 2. Cannot open web pages after enabling TUN mode?

• Ensure no other VPN or virtual adapter tools are running simultaneously causing route conflicts;  
• Close conflicting software, toggle TUN off and back on in Wmimo;  
• Check if your firewall is blocking outbound connections from the `wmimo-core` process.

## 3. Linux AppImage fails to launch on Ubuntu 24.04?

Ubuntu 24.04 no longer includes legacy libfuse2 by default. Install it via terminal to launch AppImages:

```bash
sudo apt update && sudo apt install libfuse2 -y
```

## 4. Nodes did not refresh after updating profile?

Go to the **Subscriptions** sidebar tab and click the refresh icon on the target subscription card to pull the latest nodes.

## 5. Setting subscription update interval to "Disable" froze or showed a black screen?

Fixed in **v1.5.1.1602** (`DialogUtilsResult<Duration>(null)` explicit generic type prevents a `TypeError` on `DialogRoute.didPop`). Update to the latest release.

## 6. Wmimo widgets do not appear in Xiaomi (MIUI / HyperOS) widget picker?

MIUI / HyperOS lists classic Android AppWidgets under a secondary menu: **Pinch/long-press home screen → Widgets → All / Scroll to bottom → Apps with widgets / Android Widgets → Wmimo**. **v1.5.1.1602** also switched all 4 widgets to raster PNG `previewImage` icons and dedicated `APPWIDGET_UPDATE` intent filters.

## 7. Android Always-on VPN, boot auto-connect, wake lock, or hide-from-recents not taking effect?

**v1.5.1.1602** moved all 4 options to **App Settings → Launch & Connect** and wired live native sync. Enabling **Always-on Connection** on Android opens system VPN Settings so you can toggle OS Always-on VPN directly.

## 8. Remote JS script fails or YAML overwrite proxy groups are ignored?

- Remote JS downloads now reject HTML error pages instead of saving them as scripts.
- Non-empty `proxy-groups`, `rule-providers`, and `sub-rules` sections in YAML overwrites automatically enable the matching `overwrite-*` flags on Android. See [JS Scripts & Config Overwrites](?doc=scripts).

## 9. Which Linux / Android package should I download?

- **Linux** (`x64` & `arm64`): `.deb` (Debian/Ubuntu), `.rpm` (Fedora/RHEL/openSUSE), `.pkg.tar.zst` (Arch), `.AppImage` / `.tar.gz` (portable).
- **Android**: `arm64-v8a.apk` (most phones), `universal.apk` (if unsure), `universal.aab` (Google Play bundle).
- Verify downloads using `SHA256SUMS.txt` on the release page.
