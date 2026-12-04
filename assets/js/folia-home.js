/**
 * Wmimo Interactive Homepage Controller (folia-home.js)
 * Powers:
 * 1. Live Interactive Hero Client Dashboard (ticking SVG sparklines, mode/engine toggles)
 * 2. Bento 1 Desktop/Mobile & Dark/Light Switcher
 * 3. Bento 2 Chain Proxy / Profile Patch Switcher
 * 4. Bento 3 5-Stage NetCheck Animated Diagnostic Runner
 * 5. Bento 4 Live Filterable Core Logs Console
 * 6. 5-Platform OS-Detected Download Card Highlight
 */
(function () {
  'use strict';

  /* 1. Live Hero Client Dashboard (Ticking Sparklines + Clickable Controls) */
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

    const downPts = [14, 18, 15, 22, 19, 25, 21, 24, 18, 20, 23, 19];
    const upPts = [2.1, 2.8, 2.4, 3.2, 2.5, 3.6, 2.9, 3.1, 2.4, 2.7, 3.0, 2.6];
    let sessionGiB = 2.48;
    let activeMode = 'rule';

    function renderSpark(svg, values, maxVal) {
      const w = 160;
      const h = 36;
      const step = w / (values.length - 1);
      const coords = values.map((v, idx) => {
        const x = (idx * step).toFixed(1);
        const y = (h - 3 - Math.min(1, v / maxVal) * (h - 7)).toFixed(1);
        return [x, y];
      });
      const lineD = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
      const areaD = `${lineD} L${w},${h} L0,${h} Z`;
      const linePath = svg.querySelector('.spark-line');
      const areaPath = svg.querySelector('.spark-area');
      if (linePath) linePath.setAttribute('d', lineD);
      if (areaPath) areaPath.setAttribute('d', areaD);
    }

    function tickTraffic() {
      if (document.hidden) return;
      const mult = activeMode === 'direct' ? 0.35 : 1;
      const nextDown = +(Math.max(2.4, (11 + Math.random() * 16) * mult)).toFixed(1);
      const nextUp = +(Math.max(0.4, (1.4 + Math.random() * 2.4) * mult)).toFixed(1);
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
      if (pingEl) pingEl.textContent = `${21 + Math.floor(Math.random() * 9)} ms`;
    }

    renderSpark(downSvg, downPts, 32);
    renderSpark(upSvg, upPts, 5);
    setInterval(tickTraffic, 1500);

    // Interactive Routing Mode Buttons
    const modeBtns = document.querySelectorAll('.live-mode-btn[data-demo-mode]');
    const modeNodes = {
      rule: '🇭🇰 HK · IPLC-01 (VLESS Reality)',
      global: '🇯🇵 JP · Tokyo-Edge (Hysteria2)',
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

    // Interactive Engine Toggle Pills
    document.querySelectorAll('.live-switch-pill[data-demo-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextOn = !btn.classList.contains('is-on');
        btn.classList.toggle('is-on', nextOn);
        btn.setAttribute('aria-pressed', String(nextOn));
      });
    });
  }

  /* 2. Bento 1: Desktop/Mobile & Dark/Light Showcase Switcher */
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

    // Desktop <-> Mobile device pane toggle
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

    // Mobile Per-App Proxy checkbox interactive badge toggle
    document.querySelectorAll('.phone-app-row input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => {
        const badge = cb.parentElement && cb.parentElement.querySelector('code');
        if (badge) badge.textContent = cb.checked ? 'PROXY' : 'DIRECT';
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
    if (!btn || !list) return;

    const results = [
      'en0 · 正常',
      '198.18.0.14 · 2 ms',
      '127.0.0.1:9090 · OK',
      'utun3 · 已接管',
      '204 No Content · 38 ms'
    ];
    let running = false;

    btn.addEventListener('click', () => {
      if (running) return;
      running = true;
      const rows = Array.from(list.querySelectorAll('.nc-row'));
      rows.forEach(r => {
        r.classList.remove('is-pass');
        r.classList.add('is-checking');
        const val = r.querySelector('.nc-val');
        if (val) val.textContent = '检测中...';
      });

      rows.forEach((r, idx) => {
        setTimeout(() => {
          r.classList.remove('is-checking');
          r.classList.add('is-pass');
          const val = r.querySelector('.nc-val');
          if (val) val.textContent = results[idx] || 'OK';
          if (idx === rows.length - 1) running = false;
        }, 260 * (idx + 1));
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

  /* 7. Scroll Reveal for Below-the-Fold Sections */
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
