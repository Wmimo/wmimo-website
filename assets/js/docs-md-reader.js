/**
 * Wmimo Obsidian-Grade Static Markdown Documentation Reader
 * Dual-Track Support: User Docs (18 bilingual .md) + Developer Docs (42 dev-docs/*.md with en/ fallback)
 * Features: Real Mermaid SVG diagrams (auto Dark/Light sync), Obsidian Callouts & Blockquotes,
 * Task Lists, Nested Lists, GFM Tables with alignment, Syntax Highlighting, Auto TOC & Pagination
 */
(function () {
  const GITHUB_BLOB_BASE = 'https://github.com/Wmimo/Wmimo/blob/main/';

  const DEV_DOC_AUTHOR = {
    name: 'Asniya',
    handle: 'aisaniya',
    url: 'https://github.com/aisaniya',
    avatar: '../assets/images/app_icon_128.png',
    roleZh: '核心开发者',
    roleEn: 'Core Developer'
  };

  const USER_DOCS_MANIFEST = [
    { slug: 'quickstart',    zh: '快速上手指南',                 en: 'Quick Start Guide' },
    { slug: 'modes',         zh: '出站与分流模式',               en: 'Outbound & Routing Modes' },
    { slug: 'traffic-flow',  zh: 'Android 流量走向图解',          en: 'Android Traffic Flow Guide' },
    { slug: 'tun',           zh: 'TUN 虚拟网卡',                 en: 'TUN Virtual Network Interface' },
    { slug: 'dns',           zh: 'DNS 与 Fake-IP 防污染',        en: 'DNS & Fake-IP Anti-Pollution' },
    { slug: 'rules',         zh: '高级规则与进程分流',           en: 'Advanced Rules & Process Routing' },
    { slug: 'protocols',     zh: '新一代协议与 NAT',             en: 'Next-Gen Protocols & NAT' },
    { slug: 'sniffer',       zh: '域名与协议嗅探器 (Sniffer)',   en: 'Domain & Protocol Sniffer' },
    { slug: 'groups',        zh: '策略组调度与自动容灾',         en: 'Proxy Groups & Failover' },
    { slug: 'lan',           zh: '局域网共享与游戏主机代理',     en: 'LAN Sharing & Console Proxy' },
    { slug: 'dashboard',     zh: '外部控制器与 Web 仪表盘',      en: 'External Controller & Web UI' },
    { slug: 'subscriptions', zh: '订阅管理与远程规则集',         en: 'Subscriptions & Rule Providers' },
    { slug: 'scripts',       zh: 'JS 脚本与配置覆写',            en: 'JS Scripts & Config Overwrites' },
    { slug: 'widgets',       zh: '桌面小组件与系统集成',         en: 'Widgets & System Integration' },
    { slug: 'clients',       zh: '客户端生态导航',               en: 'Client Ecosystem Directory' },
    { slug: 'faq',           zh: '常见问题排查 (FAQ)',           en: 'Troubleshooting FAQ' },
    { slug: 'build',         zh: '从源码本地编译',               en: 'Building from Source' },
    { slug: 'dev-guide',     zh: '跨平台开发实战指南',           en: 'Cross-Platform Dev Guide' }
  ];

  const DEV_DOCS_GROUPS = [
    {
      titleZh: '开发总览',
      titleEn: 'Overview',
      items: [
        { path: 'README.md',      title: '开发文档中心 (dev-docs/)', titleEn: 'Dev Docs Hub (dev-docs/)' },
        { path: 'DEVELOPMENT.md', title: '全栈开发文档总导航',       titleEn: 'Full-Stack Dev Guide' }
      ]
    },
    {
      titleZh: '从零搭建教程 (tutorials/)',
      titleEn: 'Tutorials (8 Steps)',
      items: [
        { path: 'tutorials/README.md',                         title: '教程总览与路线图',                 titleEn: 'Tutorials Roadmap' },
        { path: 'tutorials/01-project-bootstrap.md',           title: '01 · Flutter 工程骨架与依赖',       titleEn: '01 · Flutter Scaffold & Deps' },
        { path: 'tutorials/02-mihomo-core-integration.md',     title: '02 · Mihomo 核心与 Controller',    titleEn: '02 · Mihomo Core & Controller' },
        { path: 'tutorials/03-vpn-tun-tunnel.md',              title: '03 · VPNService 与 TUN 网卡',       titleEn: '03 · VPNService & TUN Tunnel' },
        { path: 'tutorials/04-profile-subscription-engine.md', title: '04 · 订阅解析与分流引擎',           titleEn: '04 · Profile & Routing Engine' },
        { path: 'tutorials/05-ui-shell-and-navigation.md',     title: '05 · 设计令牌与双端导航',           titleEn: '05 · Design Tokens & Navigation' },
        { path: 'tutorials/06-proxy-dashboard-and-tools.md',   title: '06 · 仪表盘、节点与诊断工具',       titleEn: '06 · Dashboard, Nodes & Diagnostics' },
        { path: 'tutorials/07-i18n-backup-and-sync.md',        title: '07 · 多语言与备份同步',             titleEn: '07 · i18n, Backup & Sync' },
        { path: 'tutorials/08-testing-ci-and-release.md',      title: '08 · 测试、CI/CD 与发布',           titleEn: '08 · Testing, CI/CD & Release' }
      ]
    },
    {
      titleZh: '底层核心 (modules/core/)',
      titleEn: 'Core Modules',
      items: [
        { path: 'modules/README.md',                           title: '全模块架构总览',               titleEn: 'Module Architecture Overview' },
        { path: 'modules/core/app-bootstrap-and-lifecycle.md', title: '应用启动引导与生命周期',       titleEn: 'App Bootstrap & Lifecycle' },
        { path: 'modules/core/clash-api-and-config.md',        title: 'Clash API 与配置模型',         titleEn: 'Clash API & Config Models' },
        { path: 'modules/core/vpn-service-and-libclash.md',    title: 'VPN 服务与 libclash 引擎层',   titleEn: 'VPN Service & libclash Engine' },
        { path: 'modules/core/core-watchdog.md',               title: '核心看门狗与崩溃自愈',         titleEn: 'Core Watchdog & Self-Healing' },
        { path: 'modules/core/rust-workspace.md',              title: 'Rust Workspace 核心库',        titleEn: 'Rust Workspace Core Crates' }
      ]
    },
    {
      titleZh: '业务引擎 (modules/engine/)',
      titleEn: 'Engine Modules',
      items: [
        { path: 'modules/engine/profile-manager.md',           title: 'ProfileManager 与订阅解析',    titleEn: 'ProfileManager & Parsing' },
        { path: 'modules/engine/profile-patch-and-diversion.md', title: 'ProfilePatch 与分流模板',    titleEn: 'ProfilePatch & Diversion' },
        { path: 'modules/engine/clash-setting-dns-geo-tun.md', title: 'DNS / Fake-IP / TUN / GEO',    titleEn: 'DNS / Fake-IP / TUN / GEO' },
        { path: 'modules/engine/chain-proxy-manager.md',       title: '多跳链式代理引擎',             titleEn: 'Chain Proxy Engine' },
        { path: 'modules/engine/setting-backup-and-sync.md',   title: '设置与 WebDAV / iCloud 同步',  titleEn: 'Settings & WebDAV / iCloud Sync' },
        { path: 'modules/engine/board-provider.md',            title: '机场面板对接模块',             titleEn: 'Board Provider Integration' },
        { path: 'modules/engine/auto-update-and-fdroid.md',    title: '自动更新与 F-Droid 合规',      titleEn: 'Auto-Update & F-Droid Compliance' }
      ]
    },
    {
      titleZh: '五大平台原生 (modules/platforms/)',
      titleEn: 'Native Platforms',
      items: [
        { path: 'modules/platforms/windows-native.md', title: 'Windows 原生实现', titleEn: 'Windows Native' },
        { path: 'modules/platforms/macos-native.md',   title: 'macOS 原生实现',   titleEn: 'macOS Native' },
        { path: 'modules/platforms/linux-native.md',   title: 'Linux 原生实现',   titleEn: 'Linux Native' },
        { path: 'modules/platforms/android-native.md', title: 'Android 原生实现', titleEn: 'Android Native' },
        { path: 'modules/platforms/ios-native.md',     title: 'iOS 原生实现',     titleEn: 'iOS Native' }
      ]
    },
    {
      titleZh: '界面与工程基建 (modules/ui/)',
      titleEn: 'UI & Tooling',
      items: [
        { path: 'modules/ui/theme-navigation-and-onboarding.md', title: '主题、导航与引导流',     titleEn: 'Theme, Navigation & Onboarding' },
        { path: 'modules/ui/home-dashboard-and-traffic.md',      title: '首页仪表盘与流量图表',   titleEn: 'Home Dashboard & Traffic Charts' },
        { path: 'modules/ui/proxy-board-and-nodes.md',           title: '代理面板与节点识别',     titleEn: 'Proxy Board & Node Parsing' },
        { path: 'modules/ui/connections-rules-and-logs.md',      title: '连接、规则与实时日志',   titleEn: 'Connections, Rules & Live Logs' },
        { path: 'modules/ui/speedtest-engine.md',                title: '宽带测速引擎',           titleEn: 'Speedtest Engine' },
        { path: 'modules/ui/netcheck-diagnostics.md',            title: '5 级网络链路体检',       titleEn: '5-Step Network Diagnostics' },
        { path: 'modules/ui/settings-framework-and-qrcode.md',   title: '设置框架与二维码识别',   titleEn: 'Settings Framework & QR Scanner' },
        { path: 'modules/ui/i18n-donate-and-ci.md',              title: '多语言、测试与 CI/CD',   titleEn: 'i18n, Testing & CI/CD' },
        { path: 'modules/ui/tooling-and-scripts.md',             title: 'tool/ 脚本与发版 Checklist', titleEn: 'tool/ Scripts & Release Checklist' }
      ]
    },
    {
      titleZh: '专题参考',
      titleEn: 'References',
      items: [
        { path: 'APPLE_DEVELOPMENT.md',       title: 'Apple (macOS & iOS) 签名打包', titleEn: 'Apple (macOS & iOS) Signing' },
        { path: 'FDROID_SUBMISSION.md',       title: 'F-Droid 官方主仓上架指南',     titleEn: 'F-Droid Submission Guide' },
        { path: 'BENCHMARKS.md',              title: '性能基准与质量验证报告',       titleEn: 'Benchmarks & Quality Report' },
        { path: 'LICENSES_AND_COMPONENTS.md', title: '核心组件与许可证架构',         titleEn: 'Core Components & Licenses' }
      ]
    }
  ];

  const DEV_DOCS_MANIFEST = DEV_DOCS_GROUPS.flatMap(g => g.items);
  const VALID_USER_SLUGS = new Set(USER_DOCS_MANIFEST.map(d => d.slug));
  const VALID_DEV_PATHS = new Set(DEV_DOCS_MANIFEST.map(d => d.path));

  const CALLOUT_META = {
    NOTE:      { cls: 'note',      labelZh: '说明', labelEn: 'Note',      icon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>' },
    INFO:      { cls: 'note',      labelZh: '信息', labelEn: 'Info',      icon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>' },
    TIP:       { cls: 'tip',       labelZh: '提示', labelEn: 'Tip',       icon: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>' },
    IMPORTANT: { cls: 'important', labelZh: '重要', labelEn: 'Important', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
    WARNING:   { cls: 'warning',   labelZh: '注意', labelEn: 'Warning',   icon: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' },
    CAUTION:   { cls: 'caution',   labelZh: '警告', labelEn: 'Caution',   icon: '<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>' }
  };

  const mdCache = new Map();
  const inFlightFetches = new Map();
  let activeLoadSeq = 0;
  let tocResizeCleanup = null;
  let refreshReadingMaxScroll = null;
  let currentTrack = 'user';
  let currentId = 'quickstart';
  let scrollObserver = null;
  let mermaidRenderId = 0;

  function getLang() {
    if (window.WmimoI18n && typeof window.WmimoI18n.getCurrentLang === 'function') {
      return window.WmimoI18n.getCurrentLang();
    }
    return document.documentElement.getAttribute('data-lang') === 'zh' ? 'zh' : 'en';
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') !== 'light';
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveRelativePath(baseFile, relLink) {
    const baseParts = baseFile.split('/');
    baseParts.pop();
    const relParts = relLink.split('/');
    let wentAboveRoot = false;
    for (const part of relParts) {
      if (!part || part === '.') continue;
      if (part === '..') {
        if (baseParts.length > 0) {
          baseParts.pop();
        } else {
          wentAboveRoot = true;
        }
      } else {
        baseParts.push(part);
      }
    }
    return { path: baseParts.join('/'), wentAboveRoot };
  }

  function slugifyHeading(text, usedIds) {
    const clean = text
      .replace(/`[^`]*`/g, s => s.slice(1, -1))
      .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-');
    let base = clean || 'section';
    let candidate = base;
    let idx = 2;
    while (usedIds.has(candidate)) {
      candidate = `${base}-${idx++}`;
    }
    usedIds.add(candidate);
    return candidate;
  }

  /* Lightweight Obsidian-style Syntax Highlighter */
  function highlightCode(code, lang) {
    const l = (lang || '').toLowerCase();
    const escaped = escapeHtml(code);
    if (!l || l === 'text' || l === 'plaintext') return escaped;

    const tokens = [];
    const stash = (cls, text) => {
      const idx = tokens.length;
      tokens.push(`<span class="tok-${cls}">${text}</span>`);
      return `\u0001_${idx}_\u0001`;
    };

    let s = escaped;

    // Comments (line & block)
    if (['dart', 'go', 'rust', 'kotlin', 'swift', 'js', 'javascript', 'ts', 'typescript', 'cpp', 'c', 'java'].includes(l)) {
      s = s.replace(/\/\*[\s\S]*?\*\//g, m => stash('comment', m));
      s = s.replace(/(^|[^:])(\/\/[^\n]*)/g, (_, pre, c) => pre + stash('comment', c));
    } else if (['bash', 'sh', 'shell', 'yaml', 'yml', 'python', 'py', 'toml', 'powershell', 'makefile'].includes(l)) {
      s = s.replace(/(^|\s)(#[^\n]*)/g, (_, pre, c) => pre + stash('comment', c));
    }

    // Strings
    s = s.replace(/(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;|'(?:\\.|[^'\n])*?')/g, m => stash('string', m));

    // YAML keys
    if (l === 'yaml' || l === 'yml') {
      s = s.replace(/^(\s*-?\s*)([A-Za-z0-9_.-]+)(\s*:)/gm, (_, pre, key, colon) => pre + stash('key', key) + colon);
      s = s.replace(/\b(true|false|null)\b/g, m => stash('keyword', m));
    } else if (l === 'json') {
      s = s.replace(/\b(true|false|null)\b/g, m => stash('keyword', m));
    } else if (['bash', 'sh', 'shell', 'powershell'].includes(l)) {
      s = s.replace(/\b(sudo|export|if|then|fi|for|do|done|cd|mkdir|cp|rm|git|flutter|dart|cargo|go|curl|chmod|setcap|systemctl|brew|apt|pacman|npm|npx|python3)\b/g, m => stash('keyword', m));
      s = s.replace(/(\$[A-Za-z_][A-Za-z0-9_]*|\$\{[^}]+\})/g, m => stash('var', m));
    } else {
      s = s.replace(/\b(import|export|from|class|struct|enum|interface|trait|impl|fn|func|function|void|async|await|return|if|else|switch|case|for|while|break|continue|final|const|let|var|val|mut|pub|static|override|extends|implements|new|try|catch|throw|true|false|null|nil|None|Some|Ok|Err|package|private|public|protected)\b/g, m => stash('keyword', m));
      s = s.replace(/\b([A-Z][A-Za-z0-9_]*)\b/g, m => stash('type', m));
    }

    // Numbers
    s = s.replace(/\b(\d+(?:\.\d+)?)\b/g, m => stash('number', m));

    return s.replace(/\u0001_(\d+)_\u0001/g, (_, idx) => tokens[Number(idx)] || '');
  }

  function renderInline(raw, context) {
    const codeTokens = [];
    let s = raw.replace(/``([^`]+)``|`([^`]+)`/g, (_, dbl, sgl) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escapeHtml((dbl || sgl || '').trim())}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    s = escapeHtml(s);

    // Images: ![alt](url)
    s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
      const safeUrl = url.trim();
      if (/^javascript:/i.test(safeUrl)) return alt;
      return `<img src="${safeUrl}" alt="${alt}" loading="lazy">`;
    });

    // Links: [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      let safeUrl = url.trim();
      if (/^javascript:/i.test(safeUrl)) return label;

      if (context && context.track === 'dev' && !/^(https?:\/\/|mailto:|#|\?)/i.test(safeUrl)) {
        const [rawPath, hashPart] = safeUrl.split('#');
        const anchor = hashPart ? `#${hashPart}` : '';
        const resolved = resolveRelativePath(context.id, rawPath);
        if (!resolved.wentAboveRoot && VALID_DEV_PATHS.has(resolved.path)) {
          return `<a href="?dev=${encodeURIComponent(resolved.path)}${anchor}" data-dev-link="${escapeHtml(resolved.path)}">${label}</a>`;
        }
        const ghPath = resolved.wentAboveRoot ? resolved.path : `dev-docs/${resolved.path}`;
        return `<a href="${GITHUB_BLOB_BASE}${ghPath}${anchor}" target="_blank" rel="noopener">${label}</a>`;
      }

      const isExternal = /^https?:\/\//i.test(safeUrl);
      const attrs = isExternal ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${safeUrl}"${attrs}>${label}</a>`;
    });

    // Obsidian Highlight ==text== & Strikethrough ~~text~~
    s = s.replace(/==([^=\n]+)==/g, '<mark>$1</mark>');
    s = s.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');

    // Bold & Italic
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || '');
    return s;
  }

  function parseTableRow(line) {
    let trimmed = line.trim();
    if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
    if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
    const cells = [];
    let buf = '';
    for (let i = 0; i < trimmed.length; i++) {
      if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
        buf += '|';
        i++;
      } else if (trimmed[i] === '|') {
        cells.push(buf.trim());
        buf = '';
      } else {
        buf += trimmed[i];
      }
    }
    cells.push(buf.trim());
    return cells;
  }

  function parseTableAlignments(sepLine) {
    return parseTableRow(sepLine).map(cell => {
      const c = cell.trim();
      if (c.startsWith(':') && c.endsWith(':')) return 'center';
      if (c.endsWith(':')) return 'right';
      return 'left';
    });
  }

  function renderDevAuthorByline() {
    const isEn = getLang() === 'en';
    const role = isEn ? DEV_DOC_AUTHOR.roleEn : DEV_DOC_AUTHOR.roleZh;
    const ariaLabel = isEn
      ? `Developer: ${DEV_DOC_AUTHOR.name} (@${DEV_DOC_AUTHOR.handle})`
      : `开发者：${DEV_DOC_AUTHOR.name}（@${DEV_DOC_AUTHOR.handle}）`;
    return (
      `<div class="docs-dev-author-bar">` +
        `<a href="${DEV_DOC_AUTHOR.url}" target="_blank" rel="noopener" class="docs-dev-author-link" aria-label="${escapeHtml(ariaLabel)}">` +
          `<img src="${DEV_DOC_AUTHOR.avatar}" alt="${escapeHtml(DEV_DOC_AUTHOR.name)}" class="docs-dev-author-avatar" width="28" height="28" decoding="async">` +
          `<span class="docs-dev-author-name">${escapeHtml(DEV_DOC_AUTHOR.name)}</span>` +
          `<span class="docs-dev-author-role">${escapeHtml(role)}</span>` +
          `<span class="docs-dev-author-sep" aria-hidden="true">·</span>` +
          `<span class="docs-dev-author-handle">` +
            `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>` +
            `<span>@${escapeHtml(DEV_DOC_AUTHOR.handle)}</span>` +
            `<span class="docs-dev-author-ext" aria-hidden="true">↗</span>` +
          `</span>` +
        `</a>` +
      `</div>`
    );
  }

  function parseMarkdown(md, context) {
    const lines = md.replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    const usedIds = new Set();
    let i = 0;
    let headerEmitted = false;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Skip standalone HTML comments (e.g. <!-- tutorial-nav -->)
      if (/^<!--[\s\S]*?-->$/.test(trimmed)) {
        i++;
        continue;
      }

      // Fenced code blocks & Obsidian Mermaid Diagrams
      const fenceMatch = trimmed.match(/^(`{3,})(.*)$/);
      if (fenceMatch) {
        const fence = fenceMatch[1];
        const lang = (fenceMatch[2] || '').trim().toLowerCase();
        i++;
        const codeLines = [];
        while (i < lines.length && !lines[i].trim().startsWith(fence)) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        const rawCode = codeLines.join('\n');

        if (lang === 'mermaid') {
          const encodedSrc = encodeURIComponent(rawCode);
          out.push(
            `<div class="obsidian-mermaid-wrap" data-mermaid-src="${encodedSrc}">` +
              `<div class="mermaid">${escapeHtml(rawCode)}</div>` +
            `</div>`
          );
          continue;
        }

        const langLabel = lang ? lang.toUpperCase() : 'TEXT';
        const copyLabel = getLang() === 'en' ? 'Copy' : '复制';
        out.push(
          `<div class="code-block-wrapper">` +
            `<div class="code-header"><span>${escapeHtml(langLabel)}</span></div>` +
            `<button type="button" class="code-copy-btn">${copyLabel}</button>` +
            `<pre><code>${highlightCode(rawCode, lang)}</code></pre>` +
          `</div>`
        );
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        out.push('<hr>');
        i++;
        continue;
      }

      // Headings
      const hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (hMatch) {
        const level = hMatch[1].length;
        const text = hMatch[2].trim();
        if (level === 1 && !headerEmitted) {
          headerEmitted = true;
          i++;
          while (i < lines.length && !lines[i].trim()) i++;
          let subtitleHtml = '';
          if (
            i < lines.length &&
            !/^(#{1,4}\s|`{3,}|>|\||[-*+]\s|\d+\.\s|---)/.test(lines[i].trim())
          ) {
            const subLines = [];
            while (
              i < lines.length &&
              lines[i].trim() &&
              !/^(#{1,4}\s|`{3,}|>|\||[-*+]\s|\d+\.\s|---)/.test(lines[i].trim())
            ) {
              subLines.push(lines[i].trim());
              i++;
            }
            subtitleHtml = `<p>${renderInline(subLines.join(' '), context)}</p>`;
          }
          const authorHtml = (context && context.track === 'dev') ? renderDevAuthorByline() : '';
          out.push(`<div class="docs-article-header"><h1>${renderInline(text, context)}</h1>${subtitleHtml}${authorHtml}</div>`);
          continue;
        }
        const id = slugifyHeading(text, usedIds);
        const anchor = level === 2 || level === 3
          ? `<a class="docs-heading-anchor-link" href="#${id}" aria-label="Link to section">#</a>`
          : '';
        out.push(`<h${level} id="${id}">${renderInline(text, context)}${anchor}</h${level}>`);
        i++;
        continue;
      }

      // Obsidian Callouts vs Plain Blockquotes
      if (trimmed.startsWith('>')) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          qLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        const calloutMatch = qLines.length && qLines[0].trim().match(/^\[!([A-Za-z]+)\](?:\s+(.*))?$/);
        if (calloutMatch) {
          const typeKey = calloutMatch[1].toUpperCase();
          const meta = CALLOUT_META[typeKey] || CALLOUT_META.NOTE;
          const customTitle = (calloutMatch[2] || '').trim();
          const titleText = customTitle || (getLang() === 'en' ? meta.labelEn : meta.labelZh);
          qLines.shift();
          const bodyHtml = qLines.filter(l => l.trim()).map(l => `<p>${renderInline(l, context)}</p>`).join('');
          out.push(
            `<div class="obsidian-callout obsidian-callout-${meta.cls}">` +
              `<div class="obsidian-callout-title">` +
                `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${meta.icon}</svg>` +
                `<span>${renderInline(titleText, context)}</span>` +
              `</div>` +
              (bodyHtml ? `<div class="obsidian-callout-content">${bodyHtml}</div>` : '') +
            `</div>`
          );
        } else {
          const bodyHtml = qLines.filter(l => l.trim()).map(l => `<p>${renderInline(l, context)}</p>`).join('');
          out.push(`<blockquote class="obsidian-blockquote">${bodyHtml}</blockquote>`);
        }
        continue;
      }

      // GFM Table with column alignment
      if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
        const headerCells = parseTableRow(lines[i]);
        const aligns = parseTableAlignments(lines[i + 1]);
        i += 2;
        const bodyRows = [];
        while (i < lines.length && lines[i].trim().includes('|')) {
          bodyRows.push(parseTableRow(lines[i]));
          i++;
        }
        const styleFor = idx => (aligns[idx] && aligns[idx] !== 'left' ? ` style="text-align:${aligns[idx]}"` : '');
        const thead = `<thead><tr>${headerCells.map((c, idx) => `<th${styleFor(idx)}>${renderInline(c, context)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${bodyRows.map(r => `<tr>${r.map((c, idx) => `<td${styleFor(idx)}>${renderInline(c, context)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        out.push(`<div class="docs-table-wrapper"><table class="docs-table">${thead}${tbody}</table></div>`);
        continue;
      }

      // Unordered List (with Obsidian task checkboxes & nested sub-lists)
      if (/^[-*+]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length) {
          if (!lines[i].trim()) {
            if (i + 1 < lines.length && /^\s*[-*+]\s+/.test(lines[i + 1])) {
              i++;
              continue;
            }
            break;
          }
          const rawLine = lines[i];
          const m = rawLine.match(/^(\s*)[-*+]\s+(.*)$/);
          if (!m) break;
          const indent = m[1].length;
          let content = m[2];
          i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-*+]\s+/.test(lines[i]) && !/^\s*`{3,}/.test(lines[i])) {
            content += ' ' + lines[i].trim();
            i++;
          }
          const taskMatch = content.match(/^\[([ xX])\]\s+(.*)$/);
          let liHtml;
          if (taskMatch) {
            const checked = taskMatch[1].toLowerCase() === 'x';
            liHtml = `<li class="task-list-item${checked ? ' is-checked' : ''}"><input type="checkbox" disabled${checked ? ' checked' : ''}><span>${renderInline(taskMatch[2], context)}</span></li>`;
          } else {
            liHtml = `<li>${renderInline(content, context)}</li>`;
          }
          if (indent >= 2 && items.length > 0) {
            const prev = items[items.length - 1];
            if (prev.endsWith('</ul></li>')) {
              items[items.length - 1] = prev.replace(/<\/ul><\/li>$/, `${liHtml}</ul></li>`);
            } else {
              items[items.length - 1] = prev.replace(/<\/li>$/, `<ul class="obsidian-sublist">${liHtml}</ul></li>`);
            }
          } else {
            items.push(liHtml);
          }
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      // Ordered List (supports loose lists)
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length) {
          if (!lines[i].trim()) {
            if (i + 1 < lines.length && /^\d+\.\s+/.test(lines[i + 1].trim())) {
              i++;
              continue;
            }
            break;
          }
          if (!/^\d+\.\s+/.test(lines[i].trim())) break;
          let itemParts = [lines[i].trim().replace(/^\d+\.\s+/, '')];
          i++;
          while (i < lines.length) {
            if (!lines[i].trim()) {
              if (i + 1 < lines.length && /^\s{2,}\S/.test(lines[i + 1]) && !/^\d+\.\s+/.test(lines[i + 1].trim())) {
                i++;
                continue;
              }
              break;
            }
            if (/^\s{2,}\S/.test(lines[i]) && !/^\d+\.\s+/.test(lines[i].trim())) {
              itemParts.push(lines[i].trim());
              i++;
            } else {
              break;
            }
          }
          items.push(`<li>${itemParts.map(p => renderInline(p, context)).join('<br>')}</li>`);
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4}\s|`{3,}|>|[-*+]\s|\d+\.\s|---)/.test(lines[i].trim())
      ) {
        if (lines[i].trim().includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
          break;
        }
        pLines.push(lines[i].trim());
        i++;
      }
      if (pLines.length) {
        out.push(`<p>${renderInline(pLines.join(' '), context)}</p>`);
      } else {
        i++;
      }
    }

    return out.join('\n');
  }

  /* Attach Obsidian-style Zoom / Pan / Reset / Fullscreen controls to a Mermaid wrap */
  function attachMermaidPanZoom(wrap) {
    const viewport = wrap.querySelector('.obsidian-mermaid-viewport');
    const stage = wrap.querySelector('.obsidian-mermaid-stage');
    if (!viewport || !stage) return;

    let scale = 1;
    let tx = 0;
    let ty = 0;
    let dragging = false;
    let startX = 0;
    let startY = 0;

    function applyTransform() {
      stage.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
      const resetBtn = wrap.querySelector('[data-mm-action="reset"]');
      if (resetBtn) {
        resetBtn.title = `${Math.round(scale * 100)}%`;
      }
    }

    function zoomBy(delta) {
      scale = Math.min(3.5, Math.max(0.4, +(scale + delta).toFixed(2)));
      applyTransform();
    }

    function resetView() {
      scale = 1;
      tx = 0;
      ty = 0;
      applyTransform();
    }

    wrap.querySelectorAll('[data-mm-action]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const act = btn.getAttribute('data-mm-action');
        if (act === 'in') zoomBy(0.25);
        else if (act === 'out') zoomBy(-0.25);
        else if (act === 'reset') resetView();
        else if (act === 'fullscreen') openMermaidLightbox(stage.innerHTML);
      });
    });

    viewport.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      dragging = true;
      startX = e.clientX - tx;
      startY = e.clientY - ty;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(e.pointerId);
    });

    viewport.addEventListener('pointermove', e => {
      if (!dragging) return;
      tx = e.clientX - startX;
      ty = e.clientY - startY;
      applyTransform();
    });

    const endDrag = () => {
      dragging = false;
      viewport.classList.remove('is-dragging');
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    viewport.addEventListener('wheel', e => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 0.15 : -0.15);
    }, { passive: false });
  }

  function openMermaidLightbox(svgHtml) {
    let modal = document.getElementById('wmimoMermaidLightbox');
    if (modal) modal.remove();

    modal = document.createElement('div');
    modal.id = 'wmimoMermaidLightbox';
    modal.className = 'obsidian-mermaid-lightbox';
    modal.innerHTML =
      `<div class="obsidian-mermaid-lightbox-inner">` +
        `<div class="obsidian-mermaid-viewport"><div class="obsidian-mermaid-stage">${svgHtml}</div></div>` +
        `<div class="obsidian-mermaid-controls">` +
          `<button type="button" data-mm-action="in" title="放大 / Zoom In">+</button>` +
          `<button type="button" data-mm-action="out" title="缩小 / Zoom Out">−</button>` +
          `<button type="button" data-mm-action="reset" title="重置 / Reset">↺</button>` +
          `<button type="button" data-mm-close="true" title="关闭 / Close (Esc)">✕</button>` +
        `</div>` +
      `</div>`;

    document.body.appendChild(modal);
    const inner = modal.querySelector('.obsidian-mermaid-lightbox-inner');
    attachMermaidPanZoom(inner);

    const close = () => {
      modal.remove();
      document.removeEventListener('keydown', onKey);
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    modal.addEventListener('click', e => {
      if (e.target === modal || e.target.closest('[data-mm-close]')) close();
    });
  }

  /* Render all Mermaid diagrams in container with Obsidian theme sync & Zoom/Pan */
  async function renderMermaidDiagrams(container) {
    if (!window.mermaid) return;
    const wraps = container.querySelectorAll('.obsidian-mermaid-wrap[data-mermaid-src]');
    if (!wraps.length) return;

    const dark = isDarkTheme();
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: dark ? 'dark' : 'default',
      flowchart: { htmlLabels: true, curve: 'basis' },
      fontFamily: "Plus Jakarta Sans, Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      themeVariables: dark
        ? {
            background: 'transparent',
            primaryColor: '#1A1F2B',
            primaryTextColor: '#F4F5F7',
            primaryBorderColor: '#00BCDF',
            lineColor: '#64748B',
            secondaryColor: '#13151A',
            tertiaryColor: '#181B22',
            edgeLabelBackground: '#13151A',
            clusterBkg: '#13151A',
            clusterBorder: 'rgba(255,255,255,0.14)'
          }
        : {
            background: 'transparent',
            primaryColor: '#F1F5F9',
            primaryTextColor: '#0F172A',
            primaryBorderColor: '#0284C7',
            lineColor: '#64748B',
            secondaryColor: '#F8FAFC',
            tertiaryColor: '#FFFFFF',
            edgeLabelBackground: '#FFFFFF',
            clusterBkg: '#F8FAFC',
            clusterBorder: '#CBD5E1'
          }
    });

    for (const wrap of wraps) {
      const src = decodeURIComponent(wrap.getAttribute('data-mermaid-src') || '');
      if (!src) continue;
      try {
        const uid = `wmimo-mermaid-${++mermaidRenderId}`;
        const { svg } = await window.mermaid.render(uid, src);
        wrap.innerHTML =
          `<div class="obsidian-mermaid-viewport"><div class="obsidian-mermaid-stage">${svg}</div></div>` +
          `<div class="obsidian-mermaid-controls">` +
            `<button type="button" data-mm-action="in" aria-label="Zoom in" title="放大">+</button>` +
            `<button type="button" data-mm-action="out" aria-label="Zoom out" title="缩小">−</button>` +
            `<button type="button" data-mm-action="reset" aria-label="Reset zoom" title="重置">↺</button>` +
            `<button type="button" data-mm-action="fullscreen" aria-label="Fullscreen" title="全屏查看">⤢</button>` +
          `</div>`;
        wrap.classList.add('is-rendered');
        attachMermaidPanZoom(wrap);
      } catch (err) {
        wrap.innerHTML = `<pre class="mermaid-fallback"><code>${escapeHtml(src)}</code></pre>`;
      }
    }
  }

  function renderDevSidebar() {
    const devNav = document.getElementById('docsNavDev');
    if (!devNav) return;
    const isEn = getLang() === 'en';
    devNav.innerHTML = DEV_DOCS_GROUPS.map(group => {
      const itemsHtml = group.items.map(item =>
        `<li class="docs-nav-item"><a href="?dev=${encodeURIComponent(item.path)}" data-dev-link="${escapeHtml(item.path)}">${escapeHtml((getLang() === 'en' && item.titleEn) ? item.titleEn : item.title)}</a></li>`
      ).join('');
      return (
        `<div class="docs-nav-group">` +
          `<div class="docs-nav-title">${escapeHtml(isEn ? group.titleEn : group.titleZh)}</div>` +
          `<ul class="docs-nav-list">${itemsHtml}</ul>` +
        `</div>`
      );
    }).join('');
  }

  function wireCodeCopyButtons(container) {
    const isEn = getLang() === 'en';
    container.querySelectorAll('.code-copy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pre = btn.parentElement && btn.parentElement.querySelector('pre');
        const text = pre ? pre.textContent : '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        const orig = btn.textContent;
        btn.classList.add('copied');
        btn.textContent = isEn ? 'Copied' : '已复制';
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.textContent = orig;
        }, 1600);
      });
    });
  }

  function rebuildToc(articleEl) {
    const tocAside = document.getElementById('docsToc');
    const isEn = getLang() === 'en';

    if (scrollObserver) {
      scrollObserver.disconnect();
      scrollObserver = null;
    }
    if (tocResizeCleanup) {
      tocResizeCleanup();
      tocResizeCleanup = null;
    }

    document.querySelectorAll('.docs-mobile-toc').forEach(el => el.remove());

    const headings = Array.from(articleEl.querySelectorAll('h2[id], h3[id]')).filter(h => h.offsetParent !== null);
    const mobileTocToggle = document.getElementById('docsMobileTocToggle');
    const mobileTocPanel = document.getElementById('docsMobileTocPanel');
    const mobileTocList = document.getElementById('docsMobileTocList');
    const mobileTocLabel = document.getElementById('docsMobileTocLabel');
    const mobileTocCount = document.getElementById('docsMobileTocCount');
    const mobileSubbarSep = document.getElementById('docsMobileSubbarSep');

    if (mobileTocPanel) mobileTocPanel.hidden = true;
    if (mobileTocToggle) mobileTocToggle.setAttribute('aria-expanded', 'false');

    if (!headings.length) {
      if (tocAside) {
        tocAside.innerHTML = '';
        tocAside.style.visibility = 'hidden';
      }
      if (mobileTocToggle) mobileTocToggle.hidden = true;
      if (mobileSubbarSep) mobileSubbarSep.hidden = true;
      if (mobileTocList) mobileTocList.innerHTML = '';
      if (mobileTocCount) mobileTocCount.textContent = '0';
      return;
    }

    const itemsHtml = headings.map(h => {
      const depthClass = h.tagName === 'H3' ? ' depth-3' : '';
      const label = h.textContent.replace(/#\s*$/, '').trim();
      return `<li><a class="docs-toc-link${depthClass}" href="#${h.id}">${escapeHtml(label)}</a></li>`;
    }).join('');

    if (tocAside) {
      tocAside.style.visibility = 'visible';
      tocAside.innerHTML =
        `<div class="docs-toc-inner">` +
          `<div class="docs-toc-header">` +
            `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></svg>` +
            `<span>${isEn ? 'On This Page' : '本页目录'}</span>` +
          `</div>` +
          `<nav class="docs-toc-nav"><div class="docs-toc-marker" id="docsTocMarker"></div><ul class="docs-toc-list">${itemsHtml}</ul></nav>` +
          `<div class="docs-toc-footer">` +
            `<a href="#" class="docs-toc-backtop" onclick="window.scrollTo({top:0,behavior:'smooth'});return false;">↑ ${isEn ? 'Back to top' : '返回顶部'}</a>` +
          `</div>` +
        `</div>`;
    }

    if (mobileTocList) mobileTocList.innerHTML = itemsHtml;
    if (mobileTocLabel) mobileTocLabel.textContent = isEn ? 'On This Page' : '本页目录';
    if (mobileTocCount) mobileTocCount.textContent = String(headings.length);
    if (mobileTocToggle) mobileTocToggle.hidden = false;
    if (mobileSubbarSep) mobileSubbarSep.hidden = false;

    const allLinks = document.querySelectorAll('.docs-toc-link');
    const marker = document.getElementById('docsTocMarker');
    const desktopMetrics = new Map();
    let currentTocId = headings[0]?.id || '';

    function measureDesktopToc() {
      desktopMetrics.clear();
      if (!tocAside) return;
      tocAside.querySelectorAll('.docs-toc-link').forEach(link => {
        const id = (link.getAttribute('href') || '').slice(1);
        if (!id) return;
        desktopMetrics.set(id, {
          top: link.offsetTop + 4,
          height: Math.max(16, link.offsetHeight - 8)
        });
      });
    }

    function setActiveTocId(id) {
      currentTocId = id;
      allLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
      });
      if (!marker) return;
      if (!desktopMetrics.size) measureDesktopToc();
      const m = desktopMetrics.get(id);
      if (m) {
        marker.style.transform = `translate3d(0, ${m.top}px, 0) scaleY(${m.height})`;
        marker.style.opacity = '1';
      }
    }

    allLinks.forEach(link => {
      link.addEventListener('click', () => {
        const id = (link.getAttribute('href') || '').slice(1);
        if (id) setActiveTocId(id);
        if (mobileTocPanel && mobileTocPanel.contains(link)) {
          mobileTocPanel.hidden = true;
          if (mobileTocToggle) mobileTocToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });

    if (tocAside) {
      let resizeRaf = 0;
      const onTocResize = () => {
        if (resizeRaf) return;
        resizeRaf = window.requestAnimationFrame(() => {
          resizeRaf = 0;
          measureDesktopToc();
          if (currentTocId) setActiveTocId(currentTocId);
        });
      };
      window.addEventListener('resize', onTocResize, { passive: true });
      tocResizeCleanup = () => window.removeEventListener('resize', onTocResize);
    }

    if (headings.length) {
      window.requestAnimationFrame(() => {
        measureDesktopToc();
        setActiveTocId(headings[0].id);
      });
    }

    scrollObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveTocId(entry.target.id);
          }
        });
      },
      { rootMargin: '-84px 0px -65% 0px', threshold: 0 }
    );
    headings.forEach(h => scrollObserver.observe(h));
  }

  function renderPagination(track, id) {
    const pagEl = document.getElementById('docsPagination');
    if (!pagEl) return;
    const isEn = getLang() === 'en';

    if (track === 'dev') {
      const idx = DEV_DOCS_MANIFEST.findIndex(d => d.path === id);
      const prev = idx > 0 ? DEV_DOCS_MANIFEST[idx - 1] : null;
      const next = idx >= 0 && idx < DEV_DOCS_MANIFEST.length - 1 ? DEV_DOCS_MANIFEST[idx + 1] : null;
      let html = prev
        ? `<a href="?dev=${encodeURIComponent(prev.path)}" class="docs-pag-btn" data-dev-link="${escapeHtml(prev.path)}">` +
            `<span class="sub">${isEn ? '← Previous page' : '← 上一篇'}</span>` +
            `<span class="title">${escapeHtml((getLang() === 'en' && prev.titleEn) ? prev.titleEn : prev.title)}</span></a>`
        : '<span class="docs-pag-spacer"></span>';
      html += next
        ? `<a href="?dev=${encodeURIComponent(next.path)}" class="docs-pag-btn" style="text-align:right;align-items:flex-end;" data-dev-link="${escapeHtml(next.path)}">` +
            `<span class="sub">${isEn ? 'Next page →' : '下一篇 →'}</span>` +
            `<span class="title">${escapeHtml((getLang() === 'en' && next.titleEn) ? next.titleEn : next.title)}</span></a>`
        : '<span class="docs-pag-spacer"></span>';
      pagEl.innerHTML = html;
      return;
    }

    const idx = USER_DOCS_MANIFEST.findIndex(d => d.slug === id);
    const prev = idx > 0 ? USER_DOCS_MANIFEST[idx - 1] : null;
    const next = idx >= 0 && idx < USER_DOCS_MANIFEST.length - 1 ? USER_DOCS_MANIFEST[idx + 1] : null;
    let html = prev
      ? `<a href="?doc=${prev.slug}" class="docs-pag-btn" data-doc-link="${prev.slug}">` +
          `<span class="sub">${isEn ? '← Previous page' : '← 上一篇'}</span>` +
          `<span class="title">${escapeHtml(isEn ? prev.en : prev.zh)}</span></a>`
      : '<span class="docs-pag-spacer"></span>';
    html += next
      ? `<a href="?doc=${next.slug}" class="docs-pag-btn" style="text-align:right;align-items:flex-end;" data-doc-link="${next.slug}">` +
          `<span class="sub">${isEn ? 'Next page →' : '下一篇 →'}</span>` +
          `<span class="title">${escapeHtml(isEn ? next.en : next.zh)}</span></a>`
      : '<span class="docs-pag-spacer"></span>';
    pagEl.innerHTML = html;
  }

  function syncTrackUI(track, id) {
    const userNav = document.getElementById('docsNavUser');
    const devNav = document.getElementById('docsNavDev');
    if (userNav) userNav.style.display = track === 'user' ? '' : 'none';
    if (devNav) devNav.style.display = track === 'dev' ? '' : 'none';

    document.querySelectorAll('.docs-track-btn[data-docs-track]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-docs-track') === track);
    });

    document.querySelectorAll('#docsNavUser .docs-nav-item').forEach(li => {
      const a = li.querySelector('a[data-doc-link]');
      li.classList.toggle('active', track === 'user' && Boolean(a && a.getAttribute('data-doc-link') === id));
    });
    document.querySelectorAll('#docsNavDev .docs-nav-item').forEach(li => {
      const a = li.querySelector('a[data-dev-link]');
      li.classList.toggle('active', track === 'dev' && Boolean(a && a.getAttribute('data-dev-link') === id));
    });
    document.querySelectorAll('.docs-catalog-card[data-doc-link]').forEach(card => {
      card.classList.toggle('active', track === 'user' && card.getAttribute('data-doc-link') === id);
    });
  }

  function scrollToHashTarget() {
    if (!window.location.hash) return false;
    let rawId = window.location.hash.slice(1);
    try {
      rawId = decodeURIComponent(rawId);
    } catch (e) {}
    const target = document.getElementById(rawId);
    if (target) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      if (refreshReadingMaxScroll) refreshReadingMaxScroll();
      return true;
    }
    return false;
  }

  function fetchDocMarkdown(track, id) {
    const resolvedTrack = track === 'dev' ? 'dev' : 'user';
    const resolvedId = resolvedTrack === 'dev'
      ? (VALID_DEV_PATHS.has(id) ? id : 'README.md')
      : (VALID_USER_SLUGS.has(id) ? id : 'quickstart');
    const lang = getLang();
    const fetchUrl = resolvedTrack === 'dev'
      ? (lang === 'en' ? `dev-docs/en/${resolvedId}` : `dev-docs/${resolvedId}`)
      : `content/${lang}/${resolvedId}.md`;
    const fallbackUrl = (resolvedTrack === 'dev' && lang === 'en')
      ? `dev-docs/${resolvedId}`
      : null;
    const cacheKey = `${resolvedTrack}:${lang}:${resolvedId}`;

    if (mdCache.has(cacheKey)) {
      const cached = mdCache.get(cacheKey);
      return Promise.resolve({
        mdText: cached.text ?? cached,
        fetchUrl: cached.fetchUrl ?? fetchUrl,
        lang,
        isFallback: Boolean(cached.isFallback),
      });
    }
    if (inFlightFetches.has(cacheKey)) {
      return inFlightFetches.get(cacheKey);
    }

    const doFetch = (url, isFallback) => fetch(url)
      .then(resp => {
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return resp.text();
      })
      .then(text => {
        const trimmed = text.trimStart().toLowerCase();
        if (trimmed.startsWith('<!doctype html') || trimmed.startsWith('<html')) {
          throw new Error('HTML fallback returned instead of Markdown');
        }
        const entry = { text, fetchUrl: url, lang, isFallback };
        mdCache.set(cacheKey, entry);
        return { mdText: text, fetchUrl: url, lang, isFallback };
      });

    const req = doFetch(fetchUrl, false)
      .catch(err => {
        if (fallbackUrl) {
          return doFetch(fallbackUrl, true);
        }
        throw err;
      })
      .finally(() => {
        inFlightFetches.delete(cacheKey);
      });

    inFlightFetches.set(cacheKey, req);
    return req;
  }

  function prefetchEntry(track, id) {
    fetchDocMarkdown(track, id).catch(() => {});
  }

  async function loadEntry(track, id, opts = {}) {
    const resolvedTrack = track === 'dev' ? 'dev' : 'user';
    const resolvedId = resolvedTrack === 'dev'
      ? (VALID_DEV_PATHS.has(id) ? id : 'README.md')
      : (VALID_USER_SLUGS.has(id) ? id : 'quickstart');

    const loadSeq = ++activeLoadSeq;
    currentTrack = resolvedTrack;
    currentId = resolvedId;

    const lang = getLang();
    const bodyEl = document.getElementById('docsArticleBody');
    const catalogEl = document.getElementById('catalog');
    if (!bodyEl) return;

    syncTrackUI(resolvedTrack, resolvedId);
    if (catalogEl) {
      catalogEl.style.display = (resolvedTrack === 'user' && resolvedId === 'quickstart') ? '' : 'none';
    }

    if (opts.pushState) {
      const newUrl = resolvedTrack === 'dev'
        ? `index.html?dev=${encodeURIComponent(resolvedId)}`
        : (resolvedId === 'quickstart' ? 'index.html' : `index.html?doc=${resolvedId}`);
      window.history.pushState({ track: resolvedTrack, id: resolvedId }, '', newUrl);
    }

    let mdText;
    let isFallback = false;
    try {
      const res = await fetchDocMarkdown(resolvedTrack, resolvedId);
      if (loadSeq !== activeLoadSeq) return;
      mdText = res.mdText;
      isFallback = Boolean(res.isFallback);
    } catch (err) {
      if (loadSeq !== activeLoadSeq) return;
      const failUrl = resolvedTrack === 'dev' ? `dev-docs/${resolvedId}` : `content/${lang}/${resolvedId}.md`;
      bodyEl.innerHTML = `<div class="obsidian-callout obsidian-callout-warning"><div class="obsidian-callout-title"><span>Load Error</span></div><div class="obsidian-callout-content"><p>Failed to load <code>${escapeHtml(failUrl)}</code>.</p></div></div>`;
      return;
    }

    const fallbackBanner = isFallback
      ? `<div class="obsidian-callout obsidian-callout-note" style="margin-bottom:1.25rem;"><div class="obsidian-callout-title"><span>🌐 Language Fallback</span></div><div class="obsidian-callout-content"><p>This developer guide is not yet translated into English. Showing the Chinese original.</p></div></div>`
      : '';

    bodyEl.classList.remove('is-leaving', 'is-entering');
    bodyEl.innerHTML = fallbackBanner + parseMarkdown(mdText, { track: resolvedTrack, id: resolvedId });
    window.requestAnimationFrame(() => {
      if (loadSeq === activeLoadSeq) bodyEl.classList.add('is-entering');
    });
    wireCodeCopyButtons(bodyEl);
    renderPagination(resolvedTrack, resolvedId);

    if (resolvedTrack === 'dev') {
      const meta = DEV_DOCS_MANIFEST.find(d => d.path === resolvedId);
      document.title = meta ? `${(lang === 'en' && meta.titleEn) ? meta.titleEn : meta.title} - Wmimo Dev Docs` : 'Wmimo Dev Docs';
    } else {
      const meta = USER_DOCS_MANIFEST.find(d => d.slug === resolvedId);
      if (meta) {
        document.title = lang === 'en' ? `${meta.en} - Wmimo Docs` : `${meta.zh} - Wmimo 使用文档`;
      }
    }

    const articleRoot = document.getElementById('docsArticleRoot') || bodyEl;
    rebuildToc(articleRoot);
    await renderMermaidDiagrams(bodyEl);
    if (loadSeq !== activeLoadSeq) return;
    if (refreshReadingMaxScroll) refreshReadingMaxScroll();

    // Update mobile nav toggle label & auto-collapse sidebar after selecting a doc
    const mobileTitleEl = document.getElementById('docsMobileNavTitle');
    if (mobileTitleEl) {
      if (resolvedTrack === 'dev') {
        const meta = DEV_DOCS_MANIFEST.find(d => d.path === resolvedId);
        mobileTitleEl.textContent = meta ? `${lang === 'en' ? 'Dev Docs' : '开发文档'} · ${(lang === 'en' && meta.titleEn) ? meta.titleEn : meta.title}` : (lang === 'en' ? 'Dev Docs' : '开发文档目录');
      } else {
        const meta = USER_DOCS_MANIFEST.find(d => d.slug === resolvedId);
        const prefix = lang === 'en' ? 'Docs' : '使用文档';
        mobileTitleEl.textContent = meta ? `${prefix} · ${lang === 'en' ? meta.en : meta.zh}` : prefix;
      }
    }
    const sidebarEl = document.getElementById('docsSidebar');
    const toggleBtn = document.getElementById('docsMobileNavToggle');
    const mobileTocPanel = document.getElementById('docsMobileTocPanel');
    const mobileTocToggle = document.getElementById('docsMobileTocToggle');
    if (sidebarEl && toggleBtn && opts.pushState) {
      sidebarEl.classList.remove('is-mobile-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
    if (mobileTocPanel && mobileTocToggle && opts.pushState) {
      mobileTocPanel.hidden = true;
      mobileTocToggle.setAttribute('aria-expanded', 'false');
    }

    if (!opts.preserveScroll) {
      if (scrollToHashTarget()) {
        return;
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (refreshReadingMaxScroll) refreshReadingMaxScroll();
    }
  }

  function initGlobalDocSearch() {
    const trigger = document.getElementById('docsSearchTrigger');
    const kbdEl = document.getElementById('docsCmdKbd');
    const modal = document.getElementById('docsSearchModal');
    const backdrop = document.getElementById('docsSearchBackdrop');
    const closeBtn = document.getElementById('docsSearchCloseBtn');
    const input = document.getElementById('docsGlobalSearchInput');
    const resultsEl = document.getElementById('docsSearchResults');
    if (!modal || !input || !resultsEl) return;

    if (kbdEl && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || '')) {
      kbdEl.textContent = '⌘ K';
    }

    let currentMatches = [];
    let selectedIdx = 0;

    function buildIndex() {
      const isEn = getLang() === 'en';
      const userItems = USER_DOCS_MANIFEST.map(d => ({
        track: 'user',
        id: d.slug,
        title: isEn ? d.en : d.zh,
        sub: isEn ? `User Guide · ${d.slug}` : `使用文档 · ${d.en}`,
        haystack: `${d.zh} ${d.en} ${d.slug}`.toLowerCase()
      }));
      const devItems = [];
      DEV_DOCS_GROUPS.forEach(g => {
        const groupLabel = isEn ? g.titleEn : g.titleZh;
        g.items.forEach(d => {
          devItems.push({
            track: 'dev',
            id: d.path,
            title: (getLang() === 'en' && d.titleEn) ? d.titleEn : d.title,
            sub: `${groupLabel} · ${d.path}`,
            haystack: `${d.title} ${d.titleEn || ''} ${g.titleZh} ${g.titleEn} ${d.path}`.toLowerCase()
          });
        });
      });
      return [...userItems, ...devItems];
    }

    function renderResults(query) {
      const isEn = getLang() === 'en';
      const q = (query || '').trim().toLowerCase();
      const all = buildIndex();
      currentMatches = q
        ? all.filter(item => item.haystack.includes(q)).slice(0, 24)
        : all.slice(0, 15);
      selectedIdx = 0;

      if (!currentMatches.length) {
        resultsEl.innerHTML = `<div class="docs-search-empty-state">${isEn ? 'No matching documentation found.' : '未找到匹配的文档章节'}</div>`;
        return;
      }

      resultsEl.innerHTML = currentMatches.map((item, idx) => {
        const badgeLabel = item.track === 'dev' ? (isEn ? 'Dev' : '开发') : (isEn ? 'Guide' : '指南');
        const badgeClass = item.track === 'dev' ? 'docs-search-track-badge is-dev' : 'docs-search-track-badge';
        return `<button type="button" class="docs-search-item${idx === 0 ? ' is-selected' : ''}" data-search-idx="${idx}" role="option">` +
          `<span class="docs-search-item-main">` +
            `<span class="docs-search-item-title">${escapeHtml(item.title)}</span>` +
            `<span class="docs-search-item-meta">${escapeHtml(item.sub)}</span>` +
          `</span>` +
          `<span class="${badgeClass}">${badgeLabel}</span>` +
        `</button>`;
      }).join('');
    }

    function highlightSelection() {
      const items = resultsEl.querySelectorAll('.docs-search-item');
      items.forEach((el, idx) => el.classList.toggle('is-selected', idx === selectedIdx));
      if (items[selectedIdx]) {
        items[selectedIdx].scrollIntoView({ block: 'nearest' });
      }
    }

    function selectMatch(idx) {
      const item = currentMatches[idx];
      if (!item) return;
      closeModal();
      loadEntry(item.track, item.id, { pushState: true });
    }

    function openModal() {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      input.value = '';
      renderResults('');
      window.requestAnimationFrame(() => input.focus());
    }

    function closeModal() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = '';
    }

    if (trigger) trigger.addEventListener('click', openModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    input.addEventListener('input', () => renderResults(input.value));

    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentMatches.length) {
          selectedIdx = (selectedIdx + 1) % currentMatches.length;
          highlightSelection();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (currentMatches.length) {
          selectedIdx = (selectedIdx - 1 + currentMatches.length) % currentMatches.length;
          highlightSelection();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        selectMatch(selectedIdx);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      }
    });

    resultsEl.addEventListener('click', e => {
      const btn = e.target.closest('.docs-search-item[data-search-idx]');
      if (!btn) return;
      selectMatch(Number(btn.getAttribute('data-search-idx')));
    });

    resultsEl.addEventListener('pointerover', e => {
      if (e.pointerType === 'touch') return;
      const btn = e.target.closest('.docs-search-item[data-search-idx]');
      if (!btn) return;
      const idx = Number(btn.getAttribute('data-search-idx'));
      if (idx === selectedIdx || Number.isNaN(idx)) return;
      selectedIdx = idx;
      resultsEl.querySelectorAll('.docs-search-item').forEach((el, i) => {
        el.classList.toggle('is-selected', i === selectedIdx);
      });
    }, { passive: true });

    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.hidden) openModal();
        else closeModal();
      } else if (e.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  function initSidebarControls() {
    const subbarEl = document.getElementById('docsMobileSubbar');
    const mobileToggle = document.getElementById('docsMobileNavToggle');
    const sidebarEl = document.getElementById('docsSidebar');
    const tocToggle = document.getElementById('docsMobileTocToggle');
    const tocPanel = document.getElementById('docsMobileTocPanel');

    function closeMobileNav() {
      if (sidebarEl && mobileToggle) {
        sidebarEl.classList.remove('is-mobile-open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    }

    function closeMobileToc() {
      if (tocPanel && tocToggle) {
        tocPanel.hidden = true;
        tocToggle.setAttribute('aria-expanded', 'false');
      }
    }

    if (mobileToggle && sidebarEl) {
      mobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMobileToc();
        const open = sidebarEl.classList.toggle('is-mobile-open');
        mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    if (tocToggle && tocPanel) {
      tocToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMobileNav();
        const nextOpen = tocPanel.hidden;
        tocPanel.hidden = !nextOpen;
        tocToggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });
    }

    document.addEventListener('click', (e) => {
      if (sidebarEl && sidebarEl.classList.contains('is-mobile-open')) {
        if (!sidebarEl.contains(e.target) && !(subbarEl && subbarEl.contains(e.target))) {
          closeMobileNav();
        }
      }
      if (tocPanel && !tocPanel.hidden) {
        if (!(subbarEl && subbarEl.contains(e.target))) {
          closeMobileToc();
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileNav();
        closeMobileToc();
      }
    });

    document.querySelectorAll('.docs-track-btn[data-docs-track]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextTrack = btn.getAttribute('data-docs-track');
        if (nextTrack === currentTrack) return;
        if (nextTrack === 'dev') {
          loadEntry('dev', 'README.md', { pushState: true });
        } else {
          loadEntry('user', 'quickstart', { pushState: true });
        }
      });
    });
  }

  function initDelegatedDocLinks() {
    document.addEventListener('pointerover', e => {
      if (e.pointerType === 'touch') return;
      const link = e.target.closest('a[data-dev-link], a[data-doc-link], .docs-catalog-card[data-doc-link]');
      if (!link) return;
      const devPath = link.getAttribute('data-dev-link');
      if (devPath && VALID_DEV_PATHS.has(devPath)) {
        prefetchEntry('dev', devPath);
        return;
      }
      const docSlug = link.getAttribute('data-doc-link');
      if (docSlug && VALID_USER_SLUGS.has(docSlug)) {
        prefetchEntry('user', docSlug);
      }
    }, { passive: true });

    document.addEventListener('click', e => {
      const link = e.target.closest('a[href]');
      if (!link) return;

      const devPath = link.getAttribute('data-dev-link');
      if (devPath && VALID_DEV_PATHS.has(devPath)) {
        e.preventDefault();
        loadEntry('dev', devPath, { pushState: true });
        return;
      }

      const docSlug = link.getAttribute('data-doc-link');
      if (docSlug && VALID_USER_SLUGS.has(docSlug)) {
        e.preventDefault();
        loadEntry('user', docSlug, { pushState: true });
        return;
      }

      const href = link.getAttribute('href') || '';
      const devMatch = href.match(/^(?:index\.html)?\?dev=([^#]+)(#.*)?$/i);
      if (devMatch) {
        const decoded = decodeURIComponent(devMatch[1]);
        if (VALID_DEV_PATHS.has(decoded)) {
          e.preventDefault();
          loadEntry('dev', decoded, { pushState: true });
          return;
        }
      }

      const docMatch = href.match(/^(?:index\.html)?\?doc=([a-z0-9-]+)(#.*)?$/i);
      if (docMatch && VALID_USER_SLUGS.has(docMatch[1])) {
        e.preventDefault();
        loadEntry('user', docMatch[1], { pushState: true });
      }
    });
  }

  function getRouteFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const dev = params.get('dev');
    if (dev && VALID_DEV_PATHS.has(dev)) {
      return { track: 'dev', id: dev };
    }
    const doc = params.get('doc');
    if (doc && VALID_USER_SLUGS.has(doc)) {
      return { track: 'user', id: doc };
    }
    return { track: 'user', id: 'quickstart' };
  }

  function observeThemeForMermaid() {
    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.attributeName === 'data-theme') {
          const bodyEl = document.getElementById('docsArticleBody');
          if (bodyEl) renderMermaidDiagrams(bodyEl);
        }
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  function initReadingProgressBar() {
    let bar = document.getElementById('docsReadingProgress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'docsReadingProgress';
      bar.className = 'docs-reading-progress';
      document.body.appendChild(bar);
    }
    let ticking = false;
    let maxScroll = 0;

    function update() {
      ticking = false;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    function refreshMaxScroll() {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    refreshReadingMaxScroll = refreshMaxScroll;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', refreshMaxScroll, { passive: true });

    const bodyEl = document.getElementById('docsArticleBody');
    if (bodyEl && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(refreshMaxScroll);
      ro.observe(bodyEl);
    }

    refreshMaxScroll();
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderDevSidebar();
    initSidebarControls();
    initGlobalDocSearch();
    initDelegatedDocLinks();
    observeThemeForMermaid();
    initReadingProgressBar();

    const initial = getRouteFromUrl();
    loadEntry(initial.track, initial.id, { pushState: false });

    window.addEventListener('popstate', () => {
      const route = getRouteFromUrl();
      if (route.track === currentTrack && route.id === currentId && document.getElementById('docsArticleBody')?.children.length) {
        scrollToHashTarget();
        return;
      }
      loadEntry(route.track, route.id, { pushState: false });
    });

    window.addEventListener('wmimo-lang-change', () => {
      renderDevSidebar();
      loadEntry(currentTrack, currentId, { pushState: false, preserveScroll: true });
    });
  });
})();
