<div align="center">
  <img src="assets/images/app_icon_256.png" width="84" height="84" alt="Wmimo Logo" />

  <h1>Wmimo Website &amp; Documentation</h1>

  <p><strong>Making Open Source Truly Open.</strong></p>

  <p>
    The official website, download center, and developer knowledge base for the
    <a href="https://github.com/Wmimo/Wmimo">Wmimo</a> cross-platform proxy client.
  </p>

  <p>
    <a href="https://wmimo.buzz">
      <img src="https://img.shields.io/badge/Website-wmimo.buzz-00BCDF?style=flat-square" alt="Website" />
    </a>
    <a href="https://github.com/Wmimo/Wmimo">
      <img src="https://img.shields.io/badge/Client-Wmimo%2FWmimo-181717?style=flat-square&logo=github" alt="Main Repository" />
    </a>
    <a href="https://wmimo.buzz/docs/">
      <img src="https://img.shields.io/badge/Docs-57%20Guides-0284C7?style=flat-square" alt="Documentation" />
    </a>
    <a href="https://www.gnu.org/licenses/gpl-3.0.html">
      <img src="https://img.shields.io/badge/License-GPL--3.0-10B981?style=flat-square" alt="License" />
    </a>
  </p>

  <p>
    <a href="https://wmimo.buzz">Website</a> ·
    <a href="https://wmimo.buzz/download.html">Downloads</a> ·
    <a href="https://wmimo.buzz/docs/">Documentation</a> ·
    <a href="https://github.com/Wmimo/Wmimo">Source Code</a>
  </p>

  <p>
    <strong>English</strong> &nbsp;|&nbsp; <a href="README.zh-CN.md">简体中文</a>
  </p>

  <br />

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/images/showcase_dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="assets/images/showcase_light.png" />
    <img src="assets/images/showcase_dark.png" width="760" alt="Wmimo Client Preview" />
  </picture>
</div>

---

## Overview

**Wmimo Website** is the public portal and knowledge base repository for the Wmimo project. Built on a **Zero-Build Architecture** with native HTML5, CSS3, and ES6+, it requires no bundlers or heavy toolchains while delivering full bilingual support, dark/light themes, and a Markdown-driven documentation engine.

| Module | Entry | Description |
| :--- | :--- | :--- |
| **Homepage** | [`index.html`](index.html) | Product overview, live interactive dashboard preview, 5-stage NetCheck demo, and project manifesto |
| **Download Center** | [`download.html`](download.html) | OS auto-detection and direct links for 21 native packages across 5 platforms with SHA-256 verification |
| **Knowledge Base** | [`docs/`](docs/) | 15 bilingual user guides (`docs/content/`) + 42 architecture & engineering dev docs (`docs/dev-docs/`) |
| **Auto-Update Feed** | [`mautoupdate.json`](mautoupdate.json) | Official `stable` and `beta` release metadata consumed by the Wmimo client |
| **Community & About** | [`community.html`](community.html) | Open-source mission, community channels, and sponsorship information |

---

## Project Philosophy

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Open by Design</strong><br />
      Full source code and core integration details are openly published so users can trust the client and developers can inspect, reproduce, and extend it.
    </td>
    <td width="50%" valign="top">
      <strong>Knowledge Sharing</strong><br />
      Architecture decisions, module boundaries, and cross-platform lessons are maintained as public Markdown docs so engineering knowledge stays reusable.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Simplicity &amp; Maintainability</strong><br />
      Zero-build native web stack with unified CSS design tokens keeps the repository lightweight, fast to load, and effortless to maintain.
    </td>
    <td width="50%" valign="top">
      <strong>Privacy &amp; Transparency</strong><br />
      Zero third-party trackers, zero intrusive ads, and transparent GitHub Actions builds with full SHA-256 checksums.
    </td>
  </tr>
</table>

---

## Tech Stack

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Website** | `HTML5` · `CSS3` · `JavaScript ES6+` | Zero-build responsive UI, unified design tokens, i18n, and Obsidian-style Markdown + Mermaid reader |
| **Wmimo Client** | `Flutter` · `Dart` · `Mihomo` | Native cross-platform proxy client for Windows, macOS, Linux, Android, and iOS |

---

## Local Preview

No build step or package installation is required — serve the repository root with any static HTTP server:

```bash
git clone https://github.com/Wmimo/wmimo-website.git
cd wmimo-website
python3 -m http.server 8765
```

Open [http://127.0.0.1:8765](http://127.0.0.1:8765) in your browser.

---

## Contributing

Contributions via Issues and Pull Requests are always welcome:

- Fix typos, broken links, or outdated technical instructions
- Expand user guides, architecture notes, or developer tutorials
- Improve responsive layout, accessibility, or bilingual (`en` / `zh`) copy
- Report bugs or propose enhancements

**Related Repositories**

- **Client Source**: [Wmimo/Wmimo](https://github.com/Wmimo/Wmimo)
- **Website & Docs**: [Wmimo/wmimo-website](https://github.com/Wmimo/wmimo-website)
- **Issues & Feedback**: [Wmimo/wmimo-website/issues](https://github.com/Wmimo/wmimo-website/issues)

---

## License

Licensed under the [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html).  
Copyleft © 2026 Wmimo Project.

<div align="center">
  <sub><strong>Wmimo</strong> — Making Open Source Truly Open.</sub>
</div>
