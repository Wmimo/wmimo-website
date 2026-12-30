# 常见问题排查 (FAQ)

收集了用户在使用 Wmimo 过程中最常见的问题与解决方案。

## 1. 导入订阅时提示连接超时？

• 检查订阅链接是否能够通过本地浏览器直接下载；  
• 确认当前运营商 DNS 是否能够解析订阅服务器域名；  
• 可尝试在设置中配置自定义 DNS（如 `223.5.5.5` / `119.29.29.29`）后重试。

## 2. 开启 TUN 模式后无法打开网页？

• 检查是否与其他 VPN 或虚拟网卡工具（如其他代理客户端）同时运行产生了路由冲突；  
• 退出其他代理工具，在 Wmimo 中关闭 TUN 并重新开启一次；  
• 检查防火墙是否拦截了 `wmimo-core` 进程的网络出站请求。

## 3. Linux AppImage 无法在 Ubuntu 24.04 运行？

Ubuntu 24.04 默认不再附带旧版 libfuse2 库。通过终端安装即可正常运行：

```bash
sudo apt update && sudo apt install libfuse2 -y
```

## 4. 订阅更新后节点没有刷新？

进入侧边栏 **「订阅」** 页面，点击对应订阅卡片上的刷新图标手动触发一次全量拉取。

## 5. 导入/编辑订阅时把更新间隔设为「禁用」导致卡死或黑屏？

该问题已在 **v1.5.1.1602** 修复（原因是返回 `DialogUtilsResult(null)` 未显式指定 `<Duration>` 泛型引发路由弹出 `TypeError`）。请升级到最新版本。

## 6. 小米手机（MIUI / HyperOS）在桌面小组件列表找不到 Wmimo？

小米桌面默认展示「小米卡片」商店，传统 Android 小组件位于二级入口：**桌面双指捏合 / 长按空白处 → 添加小部件 → 全部 / 滑到底部 → 支持添加小部件的应用 / Android 小部件 → 找到 Wmimo**。**v1.5.1.1602** 已改为栅格 PNG 预览图并拆分独立 `APPWIDGET_UPDATE` 过滤器以提升兼容性。

## 7. Android 开启「始终开启连接」「开机自启」「唤醒锁」「从最近任务隐藏」无效？

**v1.5.1.1602** 已将这 4 项全部移至 **应用设置 → 启动与连接** 并接通实时原生同步；其中「始终开启连接」开启后会直接跳转系统 VPN 设置页供用户开启 OS 级 Always-on VPN。

## 8. 远程 JS 脚本加载失败或覆写策略组不生效？

- 远程 JS 拉取已加入 HTML 错误页检测，避免将 404/502 页面作为脚本保存。
- Android YAML 覆写只要包含非空的 `proxy-groups` / `rule-providers` / `sub-rules` 段落，已自动开启对应 `overwrite-*` 标志，无需手动补写。详见 [JS 脚本与配置覆写](?doc=scripts)。

## 9. Linux / Android 安装包如何选择与校验？

- **Linux**（同时提供 `x64` 与 `arm64`）：Debian/Ubuntu 选 `.deb`，Fedora/RHEL/openSUSE 选 `.rpm`，Arch Linux 选 `.pkg.tar.zst`，免安装选 `.AppImage` 或 `.tar.gz`。
- **Android**：常规手机选 `arm64-v8a.apk`，不确定架构选 `universal.apk`，商店分发格式选 `universal.aab`。
- 下载后可对照发布页的 `SHA256SUMS.txt` 校验文件完整性。
