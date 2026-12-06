<div align="center">
  <img src="assets/images/app_icon_256.png" width="84" height="84" alt="Wmimo Logo" />

  <h1>Wmimo 官方网站与知识库中心</h1>

  <p><strong>让开源更彻底。</strong></p>

  <p>
    <a href="https://github.com/Wmimo/Wmimo">Wmimo</a> 跨平台网络代理客户端的官方网站、全平台下载中心与技术开发知识库。
  </p>

  <p>
    <a href="https://wmimo.buzz">
      <img src="https://img.shields.io/badge/Website-wmimo.buzz-00BCDF?style=flat-square" alt="Website" />
    </a>
    <a href="https://github.com/Wmimo/Wmimo">
      <img src="https://img.shields.io/badge/Client-Wmimo%2FWmimo-181717?style=flat-square&logo=github" alt="Main Repository" />
    </a>
    <a href="https://wmimo.buzz/docs/">
      <img src="https://img.shields.io/badge/Docs-57%20篇文档-0284C7?style=flat-square" alt="Documentation" />
    </a>
    <a href="https://www.gnu.org/licenses/gpl-3.0.html">
      <img src="https://img.shields.io/badge/License-GPL--3.0-10B981?style=flat-square" alt="License" />
    </a>
  </p>

  <p>
    <a href="https://wmimo.buzz">官方网站</a> ·
    <a href="https://wmimo.buzz/download.html">下载中心</a> ·
    <a href="https://wmimo.buzz/docs/">技术文档</a> ·
    <a href="https://github.com/Wmimo/Wmimo">项目源码</a>
  </p>

  <p>
    <a href="README.md">English</a> &nbsp;|&nbsp; <strong>简体中文</strong>
  </p>

  <br />

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/images/showcase_dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="assets/images/showcase_light.png" />
    <img src="assets/images/showcase_dark.png" width="760" alt="Wmimo 客户端预览" />
  </picture>
</div>

---

## 项目概览

**Wmimo Website** 是 Wmimo 项目的官方门户与知识库仓库。全站遵循 **Zero-Build 零构建架构**，基于原生 HTML5、CSS3 与 ES6+ 实现，无需复杂前端打包工具链，即可提供完整中英双语、深浅双主题与纯 Markdown 驱动的技术文档阅读体验。

| 模块 | 入口 | 说明 |
| :--- | :--- | :--- |
| **官方网站首页** | [`index.html`](index.html) | 产品理念、实时交互式仪表盘演示、5 级网络体检与项目初衷 |
| **全平台下载中心** | [`download.html`](download.html) | 系统自动识别与五大平台 21 个官方安装包直链，附带完整 SHA-256 校验 |
| **文档与知识库** | [`docs/`](docs/) | 15 篇中英双语使用指南（`docs/content/`）+ 42 篇架构与模块开发文档（`docs/dev-docs/`） |
| **自动更新元数据** | [`mautoupdate.json`](mautoupdate.json) | 供 Wmimo 客户端拉取的官方 `stable` / `beta` 双通道版本清单 |
| **关于与社区** | [`community.html`](community.html) | 开源初心、社区交流入口与项目赞助支持说明 |

---

## 项目理念

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Open by Design · 彻底开源</strong><br />
      公开完整客户端源码与核心集成实现，让用户可以放心使用，让开发者能够真正复现、审查和二次开发。
    </td>
    <td width="50%" valign="top">
      <strong>Knowledge Sharing · 知识沉淀</strong><br />
      将系统架构、模块边界与跨平台适配经验持续整理为公开 Markdown 文档，让工程知识可查阅、可复用。
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Simplicity · 轻量易维护</strong><br />
      采用零构建原生 Web 技术栈与统一 CSS 设计令牌，剔除冗余依赖，保持仓库结构清晰、长期易维护。
    </td>
    <td width="50%" valign="top">
      <strong>Privacy · 隐私与透明</strong><br />
      零第三方追踪、零侵入式广告，所有构建产物均通过 GitHub Actions 公开构建并附带完整 SHA-256 指纹。
    </td>
  </tr>
</table>

---

## 技术栈

| 层面 | 技术选型 | 职责 |
| :--- | :--- | :--- |
| **官方网站** | `HTML5` · `CSS3` · `JavaScript ES6+` | 零构建响应式界面、统一设计系统、双语国际化及 Obsidian 风格 Markdown + Mermaid 阅读器 |
| **Wmimo 客户端** | `Flutter` · `Dart` · `Mihomo` | 原生覆盖 Windows、macOS、Linux、Android 与 iOS 的跨平台全协议代理客户端 |

---

## 本地预览

无需安装任何依赖或执行构建命令，在仓库根目录启动任意静态文件服务器即可预览：

```bash
git clone https://github.com/Wmimo/wmimo-website.git
cd wmimo-website
python3 -m http.server 8765
```

在浏览器中打开 [http://127.0.0.1:8765](http://127.0.0.1:8765) 即可访问。

---

## 参与贡献

欢迎通过 Issue 与 Pull Request 一起完善 Wmimo 网站与文档：

- 修正错别字、失效链接或过时的技术说明
- 补充使用教程、架构设计文档与开发实战指南
- 优化响应式布局、交互细节与中英文国际化译文
- 反馈问题或提出新功能建议

**相关仓库**

- **客户端主仓库**：[Wmimo/Wmimo](https://github.com/Wmimo/Wmimo)
- **网站与文档仓库**：[Wmimo/wmimo-website](https://github.com/Wmimo/wmimo-website)
- **问题反馈**：[Wmimo/wmimo-website/issues](https://github.com/Wmimo/wmimo-website/issues)

---

## 开源协议

本仓库遵循 [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html) 开源协议。  
Copyleft © 2026 Wmimo Project.

<div align="center">
  <sub><strong>Wmimo</strong> — 让开源更彻底。</sub>
</div>
