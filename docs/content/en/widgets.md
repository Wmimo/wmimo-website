# Widgets & System Integration

Wmimo provides **4 native Android home screen widgets**, and **v1.5.1.1602** wires live native synchronization for all Android connection and background keep-alive settings.

---

## 1. Android Home Screen Widgets (4 Widgets)

| Widget | Recommended Size | Purpose |
| :--- | :--- | :--- |
| **1×1 Compact Toggle** | `1×1` | One-tap VPN connect / disconnect |
| **Node Status** | `2×1` | Shows VPN state, current node latency, quick toggle, and mode cycle |
| **Live Traffic** | `2×2` | Shows live upload/download speeds, session total, and plan quota |
| **Quick Switch** | `4×2` | Switch nodes, outbound modes, and profiles directly from home screen |

### Adding Widgets on Xiaomi (MIUI / HyperOS)

MIUI / HyperOS prioritizes Xiaomi's own card store by default, placing classic Android AppWidgets under a secondary entry:

1. Pinch in or long-press an empty area on the home screen and tap **Widgets**.
2. Scroll to the bottom or open **All** → **Apps with widgets / Android Widgets**.
3. Locate **Wmimo** and drag the desired widget onto the home screen.

> **v1.5.1.1602 Fix**: All 4 widgets now use a raster PNG `previewImage`, declare `android:enabled="true"` explicitly, and separate `APPWIDGET_UPDATE` into its own `<intent-filter>` for better launcher discovery on Xiaomi and other OEM ROMs.

---

## 2. Launch & Connect Settings (Live Native Sync)

Under **App Settings → Launch & Connect**, all 4 options are now wired live to Android native APIs in **v1.5.1.1602**:

| Setting | Purpose | Native Behavior |
| :--- | :--- | :--- |
| **Always-on Connection** | Keeps the VPN active via OS supervision | On Android, enabling opens system VPN Settings so you can toggle OS Always-on VPN (iOS/macOS call native `setAlwaysOn`) |
| **Auto Connect at Boot** | Starts VPN via `BootCompletedReceiver` on boot | Synced immediately to Android SharedPreferences on toggle |
| **Wake Lock** | Holds a partial CPU wake lock to reduce idle drops | Acquired/released live in `WmimoVpnService` (`ACTION_UPDATE`) |
| **Hide from [Recent Tasks]** | Hides Wmimo from the Android recents switcher | Applied immediately via `setExcludeFromRecents` when toggled on or off |

---

## 3. Collapsible Sidebar (Desktop & Tablet)

- On desktop and tablet layouts using the sidebar, Wmimo supports both **manual collapse/expand** and **automatic compact mode**.
- Uses a single layout pass with `RepaintBoundary` isolation to eliminate frame-by-frame resize jank.
