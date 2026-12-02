/**
 * Wmimo Static Markdown Documentation Reader
 * Dual-Track Support: User Docs (15 bilingual .md) + Developer Docs (42 dev-docs/*.md)
 * Zero-dependency GFM Markdown parser + Relative .md Link Resolver + Auto TOC + Pagination
 */
(function () {
  const GITHUB_BLOB_BASE = 'https://github.com/aimy1/Wmimo/blob/main/';

  const USER_DOCS_MANIFEST = [
    { slug: 'quickstart',    zh: '快速上手指南',                 en: 'Quick Start Guide' },
    { slug: 'modes',         zh: '出站与分流模式',               en: 'Outbound & Routing Modes' },
    { slug: 'tun',           zh: 'TUN 虚拟网卡',                 en: 'TUN Virtual Network Interface' },
    { slug: 'dns',           zh: 'DNS 与 Fake-IP 防污染',        en: 'DNS & Fake-IP Anti-Pollution' },
    { slug: 'rules',         zh: '高级规则与进程分流',           en: 'Advanced Rules & Process Routing' },
    { slug: 'protocols',     zh: '新一代协议与 NAT',             en: 'Next-Gen Protocols & NAT' },
    { slug: 'sniffer',       zh: '域名与协议嗅探器 (Sniffer)',   en: 'Domain & Protocol Sniffer' },
    { slug: 'groups',        zh: '策略组调度与自动容灾',         en: 'Proxy Groups & Failover' },
    { slug: 'lan',           zh: '局域网共享与游戏主机代理',     en: 'LAN Sharing & Console Proxy' },
    { slug: 'dashboard',     zh: '外部控制器与 Web 仪表盘',      en: 'External Controller & Web UI' },
    { slug: 'subscriptions', zh: '订阅管理与远程规则集',         en: 'Subscriptions & Rule Providers' },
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
        { path: 'README.md',      title: '开发文档中心 (dev-docs/)' },
        { path: 'DEVELOPMENT.md', title: '全栈开发文档总导航' }
      ]
    },
    {
      titleZh: '从零搭建教程 (tutorials/)',
      titleEn: 'Tutorials (8 Steps)',
      items: [
        { path: 'tutorials/README.md',                        title: '教程总览与路线图' },
        { path: 'tutorials/01-project-bootstrap.md',          title: '01 · Flutter 工程骨架与依赖' },
        { path: 'tutorials/02-mihomo-core-integration.md',    title: '02 · Mihomo 核心与 Controller' },
        { path: 'tutorials/03-vpn-tun-tunnel.md',             title: '03 · VPNService 与 TUN 网卡' },
        { path: 'tutorials/04-profile-subscription-engine.md',title: '04 · 订阅解析与分流引擎' },
        { path: 'tutorials/05-ui-shell-and-navigation.md',    title: '05 · 设计令牌与双端导航' },
        { path: 'tutorials/06-proxy-dashboard-and-tools.md',  title: '06 · 仪表盘、节点与诊断工具' },
        { path: 'tutorials/07-i18n-backup-and-sync.md',       title: '07 · 多语言与备份同步' },
        { path: 'tutorials/08-testing-ci-and-release.md',     title: '08 · 测试、CI/CD 与发布' }
      ]
    },
    {
      titleZh: '底层核心 (modules/core/)',
      titleEn: 'Core Modules',
      items: [
        { path: 'modules/README.md',                         title: '全模块架构总览' },
        { path: 'modules/core/app-bootstrap-and-lifecycle.md', title: '应用启动引导与生命周期' },
        { path: 'modules/core/clash-api-and-config.md',      title: 'Clash API 与配置模型' },
        { path: 'modules/core/vpn-service-and-libclash.md',  title: 'VPN 服务与 libclash 引擎层' },
        { path: 'modules/core/core-watchdog.md',             title: '核心看门狗与崩溃自愈' },
        { path: 'modules/core/rust-workspace.md',            title: 'Rust Workspace 核心库' }
      ]
    },
    {
      titleZh: '业务引擎 (modules/engine/)',
      titleEn: 'Engine Modules',
      items: [
        { path: 'modules/engine/profile-manager.md',           title: 'ProfileManager 与订阅解析' },
        { path: 'modules/engine/profile-patch-and-diversion.md', title: 'ProfilePatch 与分流模板' },
        { path: 'modules/engine/clash-setting-dns-geo-tun.md', title: 'DNS / Fake-IP / TUN / GEO' },
        { path: 'modules/engine/chain-proxy-manager.md',       title: '多跳链式代理引擎' },
        { path: 'modules/engine/setting-backup-and-sync.md',   title: '设置与 WebDAV / iCloud 同步' },
        { path: 'modules/engine/board-provider.md',            title: '机场面板对接模块' },
        { path: 'modules/engine/auto-update-and-fdroid.md',    title: '自动更新与 F-Droid 合规' }
      ]
    },
    {
      titleZh: '五大平台原生 (modules/platforms/)',
      titleEn: 'Native Platforms',
      items: [
        { path: 'modules/platforms/windows-native.md', title: 'Windows 原生实现' },
        { path: 'modules/platforms/macos-native.md',   title: 'macOS 原生实现' },
        { path: 'modules/platforms/linux-native.md',   title: 'Linux 原生实现' },
        { path: 'modules/platforms/android-native.md', title: 'Android 原生实现' },
        { path: 'modules/platforms/ios-native.md',     title: 'iOS 原生实现' }
      ]
    },
    {
      titleZh: '界面与工程基建 (modules/ui/)',
      titleEn: 'UI & Tooling',
      items: [
        { path: 'modules/ui/theme-navigation-and-onboarding.md', title: '主题、导航与引导流' },
        { path: 'modules/ui/home-dashboard-and-traffic.md',      title: '首页仪表盘与流量图表' },
        { path: 'modules/ui/proxy-board-and-nodes.md',           title: '代理面板与节点识别' },
        { path: 'modules/ui/connections-rules-and-logs.md',      title: '连接、规则与实时日志' },
        { path: 'modules/ui/speedtest-engine.md',                title: '宽带测速引擎' },
        { path: 'modules/ui/netcheck-diagnostics.md',            title: '5 级网络链路体检' },
        { path: 'modules/ui/settings-framework-and-qrcode.md',   title: '设置框架与二维码识别' },
        { path: 'modules/ui/i18n-donate-and-ci.md',              title: '多语言、测试与 CI/CD' },
        { path: 'modules/ui/tooling-and-scripts.md',             title: 'tool/ 脚本与发版 Checklist' }
      ]
    },
    {
      titleZh: '专题参考',
      titleEn: 'References',
      items: [
        { path: 'APPLE_DEVELOPMENT.md',       title: 'Apple (macOS & iOS) 签名打包' },
        { path: 'FDROID_SUBMISSION.md',       title: 'F-Droid 官方主仓上架指南' },
        { path: 'BENCHMARKS.md',              title: '性能基准与质量验证报告' },
        { path: 'LICENSES_AND_COMPONENTS.md', title: '核心组件与许可证架构' }
      ]
    }
  ];

  const DEV_DOCS_MANIFEST = DEV_DOCS_GROUPS.flatMap(g => g.items);
  const VALID_USER_SLUGS = new Set(USER_DOCS_MANIFEST.map(d => d.slug));
  const VALID_DEV_PATHS = new Set(DEV_DOCS_MANIFEST.map(d => d.path));

  const mdCache = new Map();
  let currentTrack = 'user';
  let currentId = 'quickstart';
  let scrollObserver = null;

  function getLang() {
    if (window.WmimoI18n && typeof window.WmimoI18n.getCurrentLang === 'function') {
      return window.WmimoI18n.getCurrentLang();
    }
    return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'zh';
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
    baseParts.pop(); // remove filename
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

  function renderInline(raw, context) {
    const codeTokens = [];
    let s = raw.replace(/``([^`]+)``|`([^`]+)`/g, (_, dbl, sgl) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escapeHtml((dbl || sgl || '').trim())}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    s = escapeHtml(s);

    // Markdown links: [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      let safeUrl = url.trim();
      if (/^javascript:/i.test(safeUrl)) return label;

      // Resolve relative .md links inside dev-docs track
      if (context && context.track === 'dev' && !/^(https?:\/\/|mailto:|#|\?)/i.test(safeUrl)) {
        const [rawPath, hashPart] = safeUrl.split('#');
        const anchor = hashPart ? `#${hashPart}` : '';
        const resolved = resolveRelativePath(context.id, rawPath);
        if (!resolved.wentAboveRoot && VALID_DEV_PATHS.has(resolved.path)) {
          return `<a href="?dev=${encodeURIComponent(resolved.path)}${anchor}" data-dev-link="${escapeHtml(resolved.path)}">${label}</a>`;
        }
        // Links pointing outside dev-docs/ (e.g. ../rust/README.md, ../SECURITY.md) -> GitHub repo
        const ghPath = resolved.wentAboveRoot ? resolved.path : `dev-docs/${resolved.path}`;
        return `<a href="${GITHUB_BLOB_BASE}${ghPath}${anchor}" target="_blank" rel="noopener">${label}</a>`;
      }

      const isExternal = /^https?:\/\//i.test(safeUrl);
      const attrs = isExternal ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${safeUrl}"${attrs}>${label}</a>`;
    });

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

      // Fenced code blocks
      const fenceMatch = trimmed.match(/^(`{3,})(.*)$/);
      if (fenceMatch) {
        const fence = fenceMatch[1];
        const lang = (fenceMatch[2] || '').trim();
        i++;
        const codeLines = [];
        while (i < lines.length && !lines[i].trim().startsWith(fence)) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        const langLabel = lang ? lang.toUpperCase() : 'CODE';
        const copyLabel = getLang() === 'en' ? 'Copy' : '复制';
        out.push(
          `<div class="code-block-wrapper">` +
            `<div class="code-header"><span>${escapeHtml(langLabel)}</span></div>` +
            `<button type="button" class="code-copy-btn">${copyLabel}</button>` +
            `<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>` +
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
          out.push(`<div class="docs-article-header"><h1>${renderInline(text, context)}</h1>${subtitleHtml}</div>`);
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

      // Blockquote / GitHub-style Callout
      if (trimmed.startsWith('>')) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          qLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        let kind = 'info';
        if (qLines.length && /^\[!(TIP|NOTE|IMPORTANT|WARNING|CAUTION)\]$/i.test(qLines[0].trim())) {
          const tag = qLines[0].trim().slice(2, -1).toUpperCase();
          kind = tag === 'TIP' ? 'tip' : 'info';
          qLines.shift();
        }
        const bodyHtml = qLines.map(l => renderInline(l, context)).join('<br>');
        out.push(`<div class="callout callout-${kind}"><div class="callout-body">${bodyHtml}</div></div>`);
        continue;
      }

      // GFM Table
      if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
        const headerCells = parseTableRow(lines[i]);
        i += 2;
        const bodyRows = [];
        while (i < lines.length && lines[i].trim().includes('|')) {
          bodyRows.push(parseTableRow(lines[i]));
          i++;
        }
        const thead = `<thead><tr>${headerCells.map(c => `<th>${renderInline(c, context)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${bodyRows.map(r => `<tr>${r.map(c => `<td>${renderInline(c, context)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        out.push(`<div class="docs-table-wrapper"><table class="docs-table">${thead}${tbody}</table></div>`);
        continue;
      }

      // Unordered List (supports loose lists)
      if (/^[-*+]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length) {
          if (!lines[i].trim()) {
            if (i + 1 < lines.length && /^[-*+]\s+/.test(lines[i + 1].trim())) {
              i++;
              continue;
            }
            break;
          }
          if (!/^[-*+]\s+/.test(lines[i].trim())) break;
          let itemText = lines[i].trim().replace(/^[-*+]\s+/, '');
          i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^[-*+]\s+/.test(lines[i].trim())) {
            itemText += ' ' + lines[i].trim();
            i++;
          }
          items.push(`<li>${renderInline(itemText, context)}</li>`);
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

  function renderDevSidebar() {
    const devNav = document.getElementById('docsNavDev');
    if (!devNav) return;
    const isEn = getLang() === 'en';
    devNav.innerHTML = DEV_DOCS_GROUPS.map(group => {
      const itemsHtml = group.items.map(item =>
        `<li class="docs-nav-item"><a href="?dev=${encodeURIComponent(item.path)}" data-dev-link="${escapeHtml(item.path)}">${escapeHtml(item.title)}</a></li>`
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

    document.querySelectorAll('.docs-mobile-toc').forEach(el => el.remove());

    const headings = Array.from(articleEl.querySelectorAll('h2[id], h3[id]')).filter(h => h.offsetParent !== null);

    if (!headings.length) {
      if (tocAside) {
        tocAside.innerHTML = '';
        tocAside.style.visibility = 'hidden';
      }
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
          `<nav class="docs-toc-nav"><ul class="docs-toc-list">${itemsHtml}</ul></nav>` +
          `<div class="docs-toc-footer">` +
            `<a href="#" class="docs-toc-backtop" onclick="window.scrollTo({top:0,behavior:'smooth'});return false;">↑ ${isEn ? 'Back to top' : '返回顶部'}</a>` +
          `</div>` +
        `</div>`;
    }

    const headerEl = articleEl.querySelector('.docs-article-header');
    if (headerEl) {
      const mobileToc = document.createElement('details');
      mobileToc.className = 'docs-mobile-toc';
      mobileToc.innerHTML =
        `<summary class="docs-mobile-toc-summary">` +
          `<span class="docs-mobile-toc-title">` +
            `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></svg>` +
            `<span>${isEn ? 'On This Page' : '本页目录'}</span>` +
            `<span class="docs-mobile-toc-count">${headings.length}</span>` +
          `</span>` +
          `<svg class="docs-mobile-toc-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>` +
        `</summary>` +
        `<nav class="docs-mobile-toc-nav"><ul class="docs-toc-list">${itemsHtml}</ul></nav>`;
      headerEl.insertAdjacentElement('afterend', mobileToc);
    }

    const allLinks = document.querySelectorAll('.docs-toc-link');
    scrollObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            allLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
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
            `<span class="sub">${isEn ? '← Previous' : '← 上一篇'}</span>` +
            `<span class="title">${escapeHtml(prev.title)}</span></a>`
        : '<span></span>';
      if (next) {
        html += `<a href="?dev=${encodeURIComponent(next.path)}" class="docs-pag-btn" style="text-align:right;align-items:flex-end;" data-dev-link="${escapeHtml(next.path)}">` +
          `<span class="sub">${isEn ? 'Next →' : '下一篇 →'}</span>` +
          `<span class="title">${escapeHtml(next.title)}</span></a>`;
      }
      pagEl.innerHTML = html;
      return;
    }

    const idx = USER_DOCS_MANIFEST.findIndex(d => d.slug === id);
    const prev = idx > 0 ? USER_DOCS_MANIFEST[idx - 1] : null;
    const next = idx >= 0 && idx < USER_DOCS_MANIFEST.length - 1 ? USER_DOCS_MANIFEST[idx + 1] : null;
    let html = prev
      ? `<a href="?doc=${prev.slug}" class="docs-pag-btn" data-doc-link="${prev.slug}">` +
          `<span class="sub">${isEn ? '← Previous' : '← 上一篇'}</span>` +
          `<span class="title">${escapeHtml(isEn ? prev.en : prev.zh)}</span></a>`
      : '<span></span>';
    if (next) {
      html += `<a href="?doc=${next.slug}" class="docs-pag-btn" style="text-align:right;align-items:flex-end;" data-doc-link="${next.slug}">` +
        `<span class="sub">${isEn ? 'Next →' : '下一篇 →'}</span>` +
        `<span class="title">${escapeHtml(isEn ? next.en : next.zh)}</span></a>`;
    }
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

  async function loadEntry(track, id, opts = {}) {
    const resolvedTrack = track === 'dev' ? 'dev' : 'user';
    const resolvedId = resolvedTrack === 'dev'
      ? (VALID_DEV_PATHS.has(id) ? id : 'README.md')
      : (VALID_USER_SLUGS.has(id) ? id : 'quickstart');

    currentTrack = resolvedTrack;
    currentId = resolvedId;

    const lang = getLang();
    const fetchUrl = resolvedTrack === 'dev'
      ? `dev-docs/${resolvedId}`
      : `content/${lang}/${resolvedId}.md`;
    const cacheKey = `${resolvedTrack}:${fetchUrl}`;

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

    let mdText = mdCache.get(cacheKey);
    if (!mdText) {
      try {
        const resp = await fetch(fetchUrl);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        mdText = await resp.text();
        mdCache.set(cacheKey, mdText);
      } catch (err) {
        bodyEl.innerHTML = `<div class="callout callout-info"><div class="callout-body">Failed to load <code>${escapeHtml(fetchUrl)}</code>.</div></div>`;
        return;
      }
    }

    bodyEl.innerHTML = parseMarkdown(mdText, { track: resolvedTrack, id: resolvedId });
    wireCodeCopyButtons(bodyEl);
    renderPagination(resolvedTrack, resolvedId);

    if (resolvedTrack === 'dev') {
      const meta = DEV_DOCS_MANIFEST.find(d => d.path === resolvedId);
      document.title = meta ? `${meta.title} - Wmimo Dev Docs` : 'Wmimo Dev Docs';
    } else {
      const meta = USER_DOCS_MANIFEST.find(d => d.slug === resolvedId);
      if (meta) {
        document.title = lang === 'en' ? `${meta.en} - Wmimo Docs` : `${meta.zh} - Wmimo 使用文档`;
      }
    }

    const articleRoot = document.getElementById('docsArticleRoot') || bodyEl;
    rebuildToc(articleRoot);

    if (!opts.preserveScroll) {
      if (window.location.hash) {
        const target = document.querySelector(window.location.hash);
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function runSidebarSearch() {
    const input = document.getElementById('sidebarSearchInput');
    const clearBtn = document.getElementById('sidebarSearchClear');
    const emptyEl = document.getElementById('sidebarSearchEmpty');
    if (!input) return;

    const q = input.value.trim().toLowerCase();
    if (clearBtn) clearBtn.style.display = q ? 'flex' : 'none';
    const activeContainer = document.getElementById(currentTrack === 'dev' ? 'docsNavDev' : 'docsNavUser');
    if (!activeContainer) return;

    let visibleCount = 0;
    activeContainer.querySelectorAll('.docs-nav-group').forEach(group => {
      let groupVisible = 0;
      group.querySelectorAll('.docs-nav-item').forEach(item => {
        const match = !q || item.textContent.toLowerCase().includes(q);
        item.style.display = match ? '' : 'none';
        if (match) {
          groupVisible++;
          visibleCount++;
        }
      });
      group.style.display = groupVisible > 0 ? '' : 'none';
    });

    if (emptyEl) emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }

  function initSidebarControls() {
    const input = document.getElementById('sidebarSearchInput');
    const clearBtn = document.getElementById('sidebarSearchClear');
    if (input) input.addEventListener('input', runSidebarSearch);
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (input) input.value = '';
        runSidebarSearch();
        if (input) input.focus();
      });
    }

    document.querySelectorAll('.docs-track-btn[data-docs-track]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextTrack = btn.getAttribute('data-docs-track');
        if (nextTrack === currentTrack) return;
        if (input) input.value = '';
        if (nextTrack === 'dev') {
          loadEntry('dev', 'README.md', { pushState: true });
        } else {
          loadEntry('user', 'quickstart', { pushState: true });
        }
        runSidebarSearch();
      });
    });
  }

  function initDelegatedDocLinks() {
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

  document.addEventListener('DOMContentLoaded', () => {
    renderDevSidebar();
    initSidebarControls();
    initDelegatedDocLinks();
    const initial = getRouteFromUrl();
    loadEntry(initial.track, initial.id, { pushState: false });

    window.addEventListener('popstate', () => {
      const route = getRouteFromUrl();
      loadEntry(route.track, route.id, { pushState: false });
    });

    window.addEventListener('wmimo-lang-change', () => {
      renderDevSidebar();
      loadEntry(currentTrack, currentId, { pushState: false, preserveScroll: true });
    });
  });
})();
