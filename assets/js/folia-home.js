/**
 * Wmimo High-Craft Interactive Homepage Controller (folia-home.js)
 * Smooth Cubic Bézier Sparklines · Real iOS Toggle Switches · Interactive Bento Widgets
 */
(function () {
  'use strict';

  /* Smooth Cubic Bézier SVG Path Generator */
  function buildSmoothPath(points) {
    if (points.length < 2) return '';
    let d = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }

  /* 1. Live Hero Client Dashboard */
  function initLiveHeroClient() {
    const downValEl = document.getElementById('liveDownSpeed');
    const upValEl = document.getElementById('liveUpSpeed');
    const downSvg = document.getElementById('liveDownSpark');
    const upSvg = document.getElementById('liveUpSpark');
    const connEl = document.getElementById('liveConnCount');
    const pingEl = document.getElementById('liveNodePing');
    const totalEl = document.getElementById('liveSessionTotal');
    const nodeNameEl = document.getElementById('liveNodeName');

    if (!downSvg || !upSvg) return;

    const downPts = [14, 18, 16, 22, 19, 25, 21, 24, 18, 21, 24, 19];
    const upPts = [2.0, 2.7, 2.3, 3.1, 2.5, 3.4, 2.8, 3.0, 2.4, 2.7, 2.9, 2.6];
    let sessionGiB = 2.48;
    let activeMode = 'rule';

    function renderSpark(svg, values, maxVal) {
      const w = 216;
      const h = 52;
      const step = w / (values.length - 1);
      const pts = values.map((v, idx) => [
        idx * step,
        Math.max(5, Math.min(h - 5, h - 5 - (v / maxVal) * (h - 12)))
      ]);
      const lineD = buildSmoothPath(pts);
      const areaD = `${lineD} L${w},${h} L0,${h} Z`;
      const linePath = svg.querySelector('.spark-line');
      const areaPath = svg.querySelector('.spark-area');
      const tip = svg.querySelector('.spark-tip');
      if (linePath) linePath.setAttribute('d', lineD);
      if (areaPath) areaPath.setAttribute('d', areaD);
      if (tip) {
        const last = pts[pts.length - 1];
        tip.setAttribute('cx', last[0].toFixed(1));
        tip.setAttribute('cy', last[1].toFixed(1));
      }
    }

    function tickTraffic() {
      if (document.hidden) return;
      const mult = activeMode === 'direct' ? 0.35 : 1;
      const nextDown = +(Math.max(2.5, (12 + Math.random() * 15) * mult)).toFixed(1);
      const nextUp = +(Math.max(0.4, (1.5 + Math.random() * 2.2) * mult)).toFixed(1);
      downPts.shift();
      downPts.push(nextDown);
      upPts.shift();
      upPts.push(nextUp);
      sessionGiB += nextDown / 2200;

      renderSpark(downSvg, downPts, 32);
      renderSpark(upSvg, upPts, 5);
      if (downValEl) downValEl.textContent = `${nextDown.toFixed(1)} MB/s`;
      if (upValEl) upValEl.textContent = `${nextUp.toFixed(1)} MB/s`;
      if (totalEl) totalEl.textContent = `${sessionGiB.toFixed(2)} GiB`;
      if (connEl) connEl.textContent = String(24 + Math.floor(Math.random() * 11));
      if (pingEl) pingEl.textContent = `${21 + Math.floor(Math.random() * 8)} ms`;
    }

    renderSpark(downSvg, downPts, 32);
    renderSpark(upSvg, upPts, 5);
    setInterval(tickTraffic, 1600);

    // Routing Mode Segmented Control
    const modeBtns = document.querySelectorAll('.live-mode-btn[data-demo-mode]');
    const modeNodes = {
      rule: 'HK · IPLC-01 · VLESS Reality',
      global: 'JP · Tokyo-Edge · Hysteria 2',
      direct: 'DIRECT · Local Direct Route'
    };
    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        activeMode = btn.getAttribute('data-demo-mode') || 'rule';
        modeBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        if (nodeNameEl && modeNodes[activeMode]) {
          nodeNameEl.textContent = modeNodes[activeMode];
        }
        tickTraffic();
      });
    });

    // iOS Sliding Toggle Switches (Hero + Bento Mobile)
    document.querySelectorAll('.ios-toggle-row').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextOn = !btn.classList.contains('is-on');
        btn.classList.toggle('is-on', nextOn);
        btn.setAttribute('aria-pressed', String(nextOn));
        const code = btn.querySelector('code');
        if (code) code.textContent = nextOn ? 'PROXY' : 'DIRECT';
      });
    });
  }

  /* 2. Bento 1: Desktop/Mobile & Dark/Light Showcase */
  function initBentoShowcase() {
    const stage = document.getElementById('appShowcaseStage');
    const imgDark = document.getElementById('shotImgDark');
    const imgLight = document.getElementById('shotImgLight');
    const modeBtns = document.querySelectorAll('#appShowcaseStage .sc-mode-btn');

    function setShotMode(mode) {
      const target = mode === 'light' ? 'light' : 'dark';
      if (stage) stage.setAttribute('data-active-shot', target);
      if (imgDark) imgDark.classList.toggle('is-visible', target === 'dark');
      if (imgLight) imgLight.classList.toggle('is-visible', target === 'light');
      modeBtns.forEach(btn => btn.classList.toggle('is-active', btn.getAttribute('data-sc-mode') === target));
    }

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => setShotMode(btn.getAttribute('data-sc-mode')));
    });

    const syncTheme = () => {
      const t = document.documentElement.getAttribute('data-theme');
      setShotMode(t === 'light' ? 'light' : 'dark');
    };
    syncTheme();

    const mo = new MutationObserver(ms => {
      for (const m of ms) {
        if (m.attributeName === 'data-theme') {
          syncTheme();
          break;
        }
      }
    });
    mo.observe(document.documentElement, { attributes: true });

    const devBtns = document.querySelectorAll('[data-device-view]');
    const desktopPane = document.getElementById('devicePaneDesktop');
    const mobilePane = document.getElementById('devicePaneMobile');
    devBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-device-view');
        devBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        if (desktopPane) desktopPane.classList.toggle('is-active', target === 'desktop');
        if (mobilePane) mobilePane.classList.toggle('is-active', target === 'mobile');
      });
    });
  }

  /* 3. Bento 2: Chain Proxy / YAML Patch Tabs */
  function initBentoChainPatch() {
    const tabs = document.querySelectorAll('[data-b2-tab]');
    const pChain = document.getElementById('b2PanelChain');
    const pPatch = document.getElementById('b2PanelPatch');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-b2-tab');
        tabs.forEach(t => t.classList.toggle('is-active', t === tab));
        if (pChain) pChain.classList.toggle('is-active', target === 'chain');
        if (pPatch) pPatch.classList.toggle('is-active', target === 'patch');
      });
    });
  }

  /* 4. Bento 3: 5-Stage NetCheck Animated Diagnostic Runner */
  function initNetCheckDemo() {
    const btn = document.getElementById('runNetCheckBtn');
    const list = document.getElementById('netCheckList');
    const statusEl = document.getElementById('ncSummaryText');
    const msEl = document.getElementById('ncSummaryMs');
    const fillEl = document.getElementById('ncProgressFill');
    if (!btn || !list) return;

    const results = [
      'en0 · 正常',
      '198.18.0.14 · 2 ms',
      '127.0.0.1:9090',
      'utun3 · 已接管',
      '204 OK · 36 ms'
    ];
    let running = false;

    btn.addEventListener('click', () => {
      if (running) return;
      running = true;
      const rows = Array.from(list.querySelectorAll('.nc-row'));
      if (statusEl) statusEl.textContent = '并发检测中...';
      if (msEl) msEl.textContent = '0 / 5';
      if (fillEl) fillEl.style.width = '8%';

      rows.forEach(r => {
        r.classList.remove('is-pass');
        r.classList.add('is-checking');
        const chk = r.querySelector('.nc-check');
        const val = r.querySelector('.nc-val');
        if (chk) chk.textContent = '…';
        if (val) val.textContent = '检测中';
      });

      rows.forEach((r, idx) => {
        setTimeout(() => {
          r.classList.remove('is-checking');
          r.classList.add('is-pass');
          const chk = r.querySelector('.nc-check');
          const val = r.querySelector('.nc-val');
          if (chk) chk.textContent = '✓';
          if (val) val.textContent = results[idx] || 'OK';
          if (fillEl) fillEl.style.width = `${((idx + 1) / rows.length) * 100}%`;
          if (msEl) msEl.textContent = idx === rows.length - 1 ? '出口延迟 36 ms' : `${idx + 1} / 5`;
          if (idx === rows.length - 1) {
            if (statusEl) statusEl.textContent = '5 / 5 全部通过';
            running = false;
          }
        }, 240 * (idx + 1));
      });
    });
  }

  /* 5. Bento 4: Interactive Core Logs Filter */
  function initDemoLogs() {
    const levelBtns = document.querySelectorAll('.log-lvl-btn[data-log-level]');
    const searchInput = document.getElementById('demoLogSearch');
    const stream = document.getElementById('demoLogStream');
    if (!stream) return;

    let activeLevel = 'ALL';

    function filterLogs() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      stream.querySelectorAll('.log-line').forEach(line => {
        const lv = line.getAttribute('data-level') || 'INFO';
        const matchLv = activeLevel === 'ALL' || lv === activeLevel;
        const matchQ = !q || line.textContent.toLowerCase().includes(q);
        line.style.display = (matchLv && matchQ) ? '' : 'none';
      });
    }

    levelBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        activeLevel = btn.getAttribute('data-log-level') || 'ALL';
        levelBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        filterLogs();
      });
    });

    if (searchInput) searchInput.addEventListener('input', filterLogs);
  }

  /* 6. Auto-Highlight Detected OS in 5-Platform Download Matrix */
  function initHomeOsMatrixHighlight() {
    const ua = (navigator.userAgent || '').toLowerCase();
    let osKey = 'windows';
    if (ua.includes('android')) osKey = 'android';
    else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) osKey = 'ios';
    else if (ua.includes('mac os') || ua.includes('macintosh')) osKey = 'macos';
    else if (ua.includes('linux')) osKey = 'linux';

    document.querySelectorAll('.home-dl-card[data-home-os]').forEach(card => {
      card.classList.toggle('is-detected-os', card.getAttribute('data-home-os') === osKey);
    });
  }

  /* 7. Scroll Reveal */
  function initHomepageScrollReveal() {
    const targets = document.querySelectorAll('.bento-card, .home-dl-card, .manifesto-header, .manifesto-content > *');
    if (!targets.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    targets.forEach((el, idx) => {
      el.classList.add('motion-reveal');
      el.style.setProperty('--motion-delay', `${Math.min((idx % 4) * 55, 165)}ms`);
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '80px 0px 80px 0px', threshold: 0 });

    targets.forEach(el => io.observe(el));
  }

  function boot() {
    initLiveHeroClient();
    initBentoShowcase();
    initBentoChainPatch();
    initNetCheckDemo();
    initDemoLogs();
    initHomeOsMatrixHighlight();
    initHomepageScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
