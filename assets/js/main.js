/**
 * Wmimo Official Website - Advanced Interactive Animation & UI Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initHeaderScroll();
  initMobileNav();
  initToast();
  initCodeCopy();
  initBackToTop();
  initScrollReveal();
  initSpotlight();
  initMagneticHover();
  initStatCounters();
  initDocsSidebarFilter();
  initAssetsFilter();
  initDocsTableOfContents();
  initInstantPrefetch();
});





/* ==========================================================================
   Cursor Spotlight Engine (Disabled in Flat Engineering Theme)
   ========================================================================== */
function initSpotlight() {
  return;
}

/* ==========================================================================
   Scroll-Driven Stagger Reveal Engine
   ========================================================================== */
function initScrollReveal() {
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const targets = document.querySelectorAll(
    '.feature-card, .platform-card, .stat-item, .hero-content > *, .page-hero > *, .dl-smart-console, .about-pillar-card, .about-tech-card, .about-way-card, .about-sponsor-card, .about-faq-card, .bottom-cta-box, .docs-article > h2, .docs-article > .callout, .docs-article > .code-block-wrapper, .docs-table-wrapper'
  );

  targets.forEach((el, i) => {
    if (prefersReducedMotion) {
      el.classList.add('is-revealed');
      return;
    }
    if (!el.classList.contains('reveal-on-scroll')) {
      el.classList.add('reveal-on-scroll');
      el.style.setProperty('--reveal-delay', `${(i % 4) * 40}ms`);
    }
  });

  if (prefersReducedMotion) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;
        target.classList.add('is-revealed');
        observer.unobserve(target);
        setTimeout(() => {
          target.style.willChange = 'auto';
        }, 600);
      }
    });
  }, {
    threshold: 0.06,
    rootMargin: '0px 0px -24px 0px'
  });

  document.querySelectorAll('.reveal-on-scroll, .reveal-stagger').forEach(el => {
    observer.observe(el);
  });
}

/* ==========================================================================
   Magnetic Hover Micro-Interaction for Primary Buttons (rAF-Throttled)
   ========================================================================== */
function initMagneticHover() {
  if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const buttons = document.querySelectorAll('.btn-primary, .theme-toggle-btn');

  buttons.forEach(btn => {
    let rafId = null;
    let resetTimer = null;
    let rect = null;
    let clientX = 0;
    let clientY = 0;

    btn.addEventListener('mouseenter', () => {
      if (resetTimer) {
        clearTimeout(resetTimer);
        resetTimer = null;
      }
      rect = btn.getBoundingClientRect();
      btn.style.transition = 'transform 0.14s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease, opacity 0.18s ease';
    });

    btn.addEventListener('mousemove', (e) => {
      clientX = e.clientX;
      clientY = e.clientY;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        if (!rect) rect = btn.getBoundingClientRect();
        const x = clientX - (rect.left + rect.width / 2);
        const y = clientY - (rect.top + rect.height / 2);
        btn.style.transform = `translate3d(${(x * 0.14).toFixed(2)}px, ${(y * 0.14).toFixed(2)}px, 0)`;
        rafId = null;
      });
    }, { passive: true });

    btn.addEventListener('mouseleave', () => {
      rect = null;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      btn.style.transition = 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease, opacity 0.18s ease';
      btn.style.transform = 'translate3d(0, 0, 0)';
      resetTimer = setTimeout(() => {
        btn.style.transform = '';
        btn.style.transition = '';
        resetTimer = null;
      }, 380);
    });
  });
}

/* ==========================================================================
   Number Counters Animation for Stats
   ========================================================================== */
function initStatCounters() {
  const statNumbers = document.querySelectorAll('.stat-number, .featured-stat-val');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => counterObserver.observe(el));
}

function animateCounter(el) {
  const text = el.innerText.trim();
  const match = text.match(/^([\D]*)(\d+[\.\d]*)(.*)$/);
  if (!match) return;

  const prefix = match[1] || '';
  const targetNum = parseFloat(match[2]);
  const suffix = match[3] || '';
  const duration = 1200;
  const startTime = performance.now();

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const currentVal = (targetNum * easeOut).toFixed(targetNum % 1 === 0 ? 0 : 1);

    el.innerText = `${prefix}${currentVal}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.innerText = text;
    }
  }

  requestAnimationFrame(update);
}

/* ==========================================================================
   Back to Top Floating Button
   ========================================================================== */
function initBackToTop() {
  const btn = document.createElement('button');
  btn.className = 'back-to-top-btn';
  btn.setAttribute('aria-label', window.WmimoI18n ? window.WmimoI18n.t('btn.back_to_top') : '回到顶部');
  btn.setAttribute('title', window.WmimoI18n ? window.WmimoI18n.t('btn.back_to_top') : '回到顶部');
  btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>`;
  document.body.appendChild(btn);

  let backToTopTicking = false;
  window.addEventListener('scroll', () => {
    if (!backToTopTicking) {
      backToTopTicking = true;
      requestAnimationFrame(() => {
        btn.classList.toggle('is-visible', window.scrollY > 300);
        backToTopTicking = false;
      });
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ==========================================================================
   Theme Switcher (Dark / Light) with Zero-FOUC Synchronization
   ========================================================================== */
function initTheme() {
  // Sync UI icons with the theme already applied synchronously in <head>
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  syncThemeUI(currentTheme);

  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', (event) => {
      const activeTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      toggleThemeWithTransition(newTheme, btn, event);
      const darkMsg = window.WmimoI18n ? window.WmimoI18n.t('toast.theme_dark') : '已切换至深色主题';
      const lightMsg = window.WmimoI18n ? window.WmimoI18n.t('toast.theme_light') : '已切换至浅色主题';
      showToast(newTheme === 'dark' ? darkMsg : lightMsg);
    });
  });
}

function toggleThemeWithTransition(newTheme, triggerBtn, event) {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || prefersReduced) {
    applyTheme(newTheme, true);
    return;
  }

  let x = window.innerWidth - 48;
  let y = 30;
  if (triggerBtn) {
    const rect = triggerBtn.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  } else if (event && typeof event.clientX === 'number') {
    x = event.clientX;
    y = event.clientY;
  }

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const root = document.documentElement;
  const isToDark = newTheme === 'dark';
  root.classList.add('theme-transitioning', isToDark ? 'theme-to-dark' : 'theme-to-light');

  const transition = document.startViewTransition(() => {
    applyTheme(newTheme, true);
  });

  transition.ready.then(() => {
    const clipPath = isToDark
      ? [`circle(${endRadius}px at ${x}px ${y}px)`, `circle(0px at ${x}px ${y}px)`]
      : [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`];

    document.documentElement.animate(
      { clipPath },
      {
        duration: isToDark ? 520 : 560,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both',
        pseudoElement: isToDark ? '::view-transition-old(root)' : '::view-transition-new(root)'
      }
    );
  }).catch(() => {});

  transition.finished.finally(() => {
    root.classList.remove('theme-transitioning', 'theme-to-dark', 'theme-to-light');
  });
}

function applyTheme(theme, animateIcon) {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('wmimo_theme', theme);
  } catch (e) {}
  syncThemeUI(theme, animateIcon);
}

function syncThemeUI(theme, animateIcon) {
  // Update theme icons and tooltips
  const themeIcons = document.querySelectorAll('.theme-icon-slot');
  themeIcons.forEach(slot => {
    if (theme === 'dark') {
      slot.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>`;
      const btn = slot.closest('button');
      if (btn) btn.setAttribute('title', '切换为浅色模式');
    } else {
      slot.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>`;
      const btn = slot.closest('button');
      if (btn) btn.setAttribute('title', '切换为深色模式');
    }
    if (animateIcon) {
      slot.classList.remove('is-flipping');
      void slot.offsetWidth;
      slot.classList.add('is-flipping');
    }
  });

  // Update screenshot if present
  const screenshotImg = document.querySelector('.screenshot-img');
  if (screenshotImg) {
    screenshotImg.src = theme === 'dark' 
      ? 'assets/images/app_screenshot_dark.png' 
      : 'assets/images/app_screenshot_light.png';
  }
}


/* ==========================================================================
   Mobile Hamburger Drawer Navigation
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-toggle-btn');
  const drawer = document.querySelector('.mobile-drawer');

  if (!toggleBtn || !drawer) return;

  function closeDrawer() {
    drawer.classList.remove('is-open');
    document.body.classList.remove('mobile-drawer-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="22" height="22"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>`;
  }

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = drawer.classList.toggle('is-open');
    document.body.classList.toggle('mobile-drawer-open', isOpen);
    toggleBtn.setAttribute('aria-expanded', isOpen);
    toggleBtn.innerHTML = isOpen
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="22" height="22"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="22" height="22"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>`;
  });

  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('is-open') && !drawer.contains(e.target) && !toggleBtn.contains(e.target)) {
      closeDrawer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });
}

/* ==========================================================================
   Global Toast Notification System
   ========================================================================== */
let toastContainer = null;

function initToast() {
  toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
}

function showToast(message, type = 'info', duration = 2500) {
  if (!toastContainer) initToast();

  const toast = document.createElement('div');
  toast.className = 'toast';
  
  let iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00BCDF" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>`;
  if (type === 'success') {
    iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
  }

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, duration);
}

// Global copy helper
window.copyToClipboard = function(text, successMsg = '已成功复制到剪贴板') {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMsg, 'success');
    }).catch(() => {
      fallbackCopy(text, successMsg);
    });
  } else {
    fallbackCopy(text, successMsg);
  }
};

function fallbackCopy(text, successMsg) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();
  try {
    document.execCommand('copy');
    showToast(successMsg, 'success');
  } catch (err) {
    showToast('复制失败，请手动选择复制', 'error');
  }
  document.body.removeChild(textArea);
}

/* ==========================================================================
   Header Scroll State (Sleek Glassmorphic Floating Bar)
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  let headerTicking = false;
  function update() {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
    headerTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!headerTicking) {
      headerTicking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

/* ==========================================================================
   Code Copy Buttons with Animated Visual Feedback
   ========================================================================== */
function initCodeCopy() {
  document.querySelectorAll('.code-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const codeBlock = btn.closest('.code-block-wrapper');
      if (!codeBlock) return;
      const code = codeBlock.querySelector('code, pre')?.innerText || '';
      
      const copySuccessMsg = window.WmimoI18n ? window.WmimoI18n.t('toast.code_copied') : '代码已复制';
      window.copyToClipboard(code.trim(), copySuccessMsg);
      
      const originalText = btn.innerText;
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>${copySuccessMsg}</span>`;
      btn.classList.add('copied');

      setTimeout(() => {
        btn.innerText = originalText;
        btn.classList.remove('copied');
      }, 2000);
    });
  });
}

/* ==========================================================================
   Documentation Sidebar In-Place Search Filter (No Popup Modal)
   ========================================================================== */
function initDocsSidebarFilter() {
  const searchInput = document.getElementById('sidebarSearchInput');
  const clearBtn = document.getElementById('sidebarSearchClear');
  const emptyMsg = document.getElementById('sidebarSearchEmpty');
  const navGroups = document.querySelectorAll('.docs-sidebar .docs-nav-group');
  const navItems = document.querySelectorAll('.docs-sidebar .docs-nav-item');

  if (!searchInput) return;

  function performFilter(query) {
    const q = query.trim().toLowerCase();

    if (!q) {
      if (clearBtn) clearBtn.style.display = 'none';
      if (emptyMsg) emptyMsg.style.display = 'none';
      navItems.forEach(item => item.style.display = '');
      navGroups.forEach(group => group.style.display = '');
      return;
    }

    if (clearBtn) clearBtn.style.display = 'flex';

    let totalMatches = 0;

    navGroups.forEach(group => {
      let groupMatches = 0;
      const items = group.querySelectorAll('.docs-nav-item');
      
      items.forEach(item => {
        const text = item.innerText.toLowerCase();
        const href = item.querySelector('a')?.getAttribute('href')?.toLowerCase() || '';
        
        if (text.includes(q) || href.includes(q)) {
          item.style.display = '';
          groupMatches++;
          totalMatches++;
        } else {
          item.style.display = 'none';
        }
      });

      if (groupMatches > 0) {
        group.style.display = '';
      } else {
        group.style.display = 'none';
      }
    });

    if (emptyMsg) {
      emptyMsg.style.display = totalMatches === 0 ? 'block' : 'none';
    }
  }

  searchInput.addEventListener('input', (e) => {
    performFilter(e.target.value);
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      performFilter('');
      searchInput.focus();
    });
  }

  // Clear search on Escape key
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      performFilter('');
      searchInput.blur();
    }
  });
}


/* ==========================================================================
   GitHub Releases Style Assets Category Filter
   ========================================================================== */
function initAssetsFilter() {
  const filterBtns = document.querySelectorAll('.gh-filter-btn');
  const rows = document.querySelectorAll('.gh-asset-row');
  if (!filterBtns.length || !rows.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      const cat = btn.getAttribute('data-filter');
      rows.forEach(row => {
        const rowCat = row.getAttribute('data-platform');
        if (cat === 'all' || rowCat === cat) {
          row.style.display = 'grid';
        } else {
          row.style.display = 'none';
        }
      });
    });
  });
}





function initCommunityScrollReveal() {
  // Unified inside initScrollReveal() to prevent double observer conflicts
}

function initSlidingPills() {
  const selectors = ['.lang-capsule', '.docs-track-switcher', '.showcase-theme-switch', '.dl-plat-tabs'];
  selectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((container) => {
      if (container.dataset.slidingPillBound) return;
      container.dataset.slidingPillBound = '1';
      container.classList.add('has-sliding-pill');

      const thumb = document.createElement('span');
      thumb.className = 'sliding-pill-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      container.prepend(thumb);

      let syncRaf = 0;

      function syncThumb(instant) {
        const active = container.querySelector('.is-active, .active');
        if (!active || active.offsetWidth === 0) {
          thumb.style.opacity = '0';
          return;
        }
        const applyPos = () => {
          thumb.style.width = `${active.offsetWidth}px`;
          thumb.style.height = `${active.offsetHeight}px`;
          thumb.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
          thumb.style.opacity = '1';
        };
        if (instant) {
          thumb.style.transition = 'none';
          applyPos();
          requestAnimationFrame(() => {
            thumb.style.transition = '';
          });
        } else {
          applyPos();
        }
      }

      function scheduleSync(instant) {
        if (syncRaf) cancelAnimationFrame(syncRaf);
        syncRaf = requestAnimationFrame(() => {
          syncRaf = 0;
          syncThumb(instant);
        });
      }

      const mo = new MutationObserver(() => scheduleSync(false));
      mo.observe(container, { subtree: true, attributes: true, attributeFilter: ['class'] });

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => scheduleSync(true));
        ro.observe(container);
      }

      window.addEventListener('resize', () => scheduleSync(true), { passive: true });
      window.addEventListener('wmimo-lang-change', () => scheduleSync(true));

      scheduleSync(true);
    });
  });
}

function initGlobalFloatingLogos() {
  if (!document.body) return;
  let container = document.querySelector('.home-floating-cats');
  if (!container) {
    const inSubdir = window.location.pathname.includes('/docs/');
    const imgSrc = inSubdir ? '../assets/images/cat_icon.png' : 'assets/images/cat_icon.png';
    container = document.createElement('div');
    container.className = 'home-floating-cats';
    container.setAttribute('aria-hidden', 'true');
    let html = '';
    for (let i = 1; i <= 20; i++) {
      html += `<div class="cat-float-item cat-item-${i}"><div class="cat-float-inner"><img src="${imgSrc}" alt="" loading="lazy" decoding="async" draggable="false"></div></div>`;
    }
    container.innerHTML = html;
    document.body.prepend(container);
  }

  if (window.matchMedia && (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(pointer: fine)').matches
  )) {
    return;
  }

  const cats = Array.from(container.querySelectorAll('.cat-float-item'));
  if (!cats.length) return;

  const depthFactors = [0.25, 0.45, 0.65, 0.32, 0.55, 0.38, 0.22, 0.72, 0.48, 0.52, 0.60, 0.76, 0.50, 0.68, 0.34, 0.58, 0.70, 0.42, 0.62, 0.46];
  const HEART_UNIFORM_SIZE = 32;
  const DWELL_DELAY_MS = 3000;
  const HEART_FOLLOW_LEASH_PX = 320;

  // Arc-length reparameterized heart curve so all 20 logos have uniform spacing with zero overlap
  const heartOffsets = (() => {
    const SAMPLES = 720;
    const SCALE = 8.8;
    const pts = [];
    const cum = [0];
    for (let k = 0; k <= SAMPLES; k++) {
      const t = (k / SAMPLES) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3) * SCALE;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * SCALE;
      pts.push({ x, y });
      if (k > 0) {
        cum.push(cum[k - 1] + Math.hypot(x - pts[k - 1].x, y - pts[k - 1].y));
      }
    }
    const totalLen = cum[SAMPLES];
    const result = [];
    let cursor = 0;
    for (let i = 0; i < cats.length; i++) {
      const target = (i / cats.length) * totalLen;
      while (cursor < SAMPLES && cum[cursor] < target) cursor++;
      result.push(pts[cursor]);
    }
    return result;
  })();

  const state = cats.map((el, idx) => ({
    el,
    depth: depthFactors[idx % depthFactors.length],
    baseW: HEART_UNIFORM_SIZE,
    baseCX: 0,
    baseCY: 0,
    radius: 200,
    x: 0,
    y: 0,
    scale: 1,
    drawnX: NaN,
    drawnY: NaN,
    drawnScale: NaN,
    wasNear: false
  }));

  let vw = window.innerWidth || 1280;
  let vh = window.innerHeight || 800;
  let halfW = vw * 0.5 || 1;
  let halfH = vh * 0.5 || 1;

  // Cache resting geometry once (and on resize) -> ZERO layout reads inside rAF tick!
  function cacheLayout() {
    vw = window.innerWidth || 1280;
    vh = window.innerHeight || 800;
    halfW = vw * 0.5 || 1;
    halfH = vh * 0.5 || 1;
    for (let i = 0; i < state.length; i++) {
      const s = state[i];
      const w = s.el.offsetWidth || HEART_UNIFORM_SIZE;
      const h = s.el.offsetHeight || HEART_UNIFORM_SIZE;
      s.baseW = w;
      s.baseCX = s.el.offsetLeft + w * 0.5;
      s.baseCY = s.el.offsetTop + h * 0.5;
      s.radius = Math.min(260, Math.max(180, w * 1.3 + 120));
    }
  }
  cacheLayout();
  window.addEventListener('resize', cacheLayout, { passive: true });

  let mouseX = -9999;
  let mouseY = -9999;
  let anchorX = -9999;
  let anchorY = -9999;
  let heartOriginX = -9999;
  let heartOriginY = -9999;
  let heartFollowX = 0;
  let heartFollowY = 0;
  let normX = 0;
  let normY = 0;
  let pointerActive = false;
  let heartMode = false;
  let dwellTimer = null;
  let rafId = null;
  let lastFrameTime = 0;

  function setHeartMode(active) {
    if (heartMode === active) return;
    heartMode = active;
    if (active) {
      heartOriginX = mouseX;
      heartOriginY = mouseY;
      heartFollowX = mouseX;
      heartFollowY = mouseY;
    }
    container.classList.toggle('is-heart-mode', active);
    wakeLoop();
  }

  function scheduleDwellTimer() {
    if (dwellTimer) clearTimeout(dwellTimer);
    dwellTimer = setTimeout(() => {
      if (pointerActive && !document.hidden) {
        setHeartMode(true);
      }
    }, DWELL_DELAY_MS);
  }

  function wakeLoop() {
    if (!rafId && !document.hidden) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }

    // Frame-rate independent delta time (clamped to 50ms for tab-switch safety)
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    let stillMoving = false;

    if (heartMode && pointerActive) {
      const targetHX = Math.max(140, Math.min(vw - 140, mouseX));
      const targetHY = Math.max(140, Math.min(vh - 140, mouseY));
      const followAlpha = 1 - Math.exp(-7.0 * dt);
      heartFollowX += (targetHX - heartFollowX) * followAlpha;
      heartFollowY += (targetHY - heartFollowY) * followAlpha;
    }

    const beat = heartMode ? 1 + Math.sin(now * 0.0032) * 0.04 : 1;
    const baseAlphaPos = 1 - Math.exp(-5.4 * dt);
    const baseAlphaScale = 1 - Math.exp(-6.0 * dt);

    for (let i = 0; i < state.length; i++) {
      const s = state[i];
      let tx = 0;
      let ty = 0;
      let targetScale = 1;
      let isNear = false;

      if (heartMode && pointerActive) {
        const pt = heartOffsets[i];
        tx = heartFollowX + pt.x * beat - s.baseCX;
        ty = heartFollowY + pt.y * beat - s.baseCY;
        targetScale = (HEART_UNIFORM_SIZE / s.baseW) * beat;
        stillMoving = true;
      } else {
        tx = pointerActive ? normX * s.depth * 18 : 0;
        ty = pointerActive ? normY * s.depth * 14 : 0;

        if (pointerActive) {
          const dx = mouseX - s.baseCX;
          const dy = mouseY - s.baseCY;
          const dist = Math.hypot(dx, dy);
          if (dist < s.radius && dist > 1) {
            const strength = Math.pow(1 - dist / s.radius, 1.4);
            const pull = (10 + s.depth * 8) * strength;
            tx += (dx / dist) * pull;
            ty += (dy / dist) * pull;
            targetScale = 1 + strength * 0.045;
            isNear = strength > 0.14;
          }
        }
      }

      const alphaPos = heartMode ? (1 - Math.exp(-(4.2 + (i % 5) * 0.42) * dt)) : baseAlphaPos;
      s.x += (tx - s.x) * alphaPos;
      s.y += (ty - s.y) * alphaPos;
      s.scale += (targetScale - s.scale) * baseAlphaScale;

      // Direct compositor fast-path transform (skip style write when settled)
      if (
        Number.isNaN(s.drawnX) ||
        Math.abs(s.x - s.drawnX) > 0.02 ||
        Math.abs(s.y - s.drawnY) > 0.02 ||
        Math.abs(s.scale - s.drawnScale) > 0.0005
      ) {
        s.drawnX = s.x;
        s.drawnY = s.y;
        s.drawnScale = s.scale;
        s.el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) scale(${s.scale.toFixed(3)})`;
      }

      if (isNear !== s.wasNear) {
        s.wasNear = isNear;
        s.el.classList.toggle('is-near', isNear);
      }

      if (
        Math.abs(tx - s.x) > 0.08 ||
        Math.abs(ty - s.y) > 0.08 ||
        Math.abs(targetScale - s.scale) > 0.001
      ) {
        stillMoving = true;
      }
    }

    if (stillMoving) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('is-page-hidden', document.hidden);
    if (document.hidden) {
      if (dwellTimer) clearTimeout(dwellTimer);
      setHeartMode(false);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (document.hidden || e.pointerType === 'touch') return;
    pointerActive = true;
    mouseX = e.clientX;
    mouseY = e.clientY;
    normX = (mouseX - halfW) / halfW;
    normY = (mouseY - halfH) / halfH;

    if (heartMode) {
      // Allow the formed heart to follow the pointer up to HEART_FOLLOW_LEASH_PX before gently dispersing
      const leashDist = Math.hypot(mouseX - heartOriginX, mouseY - heartOriginY);
      if (leashDist > HEART_FOLLOW_LEASH_PX) {
        anchorX = mouseX;
        anchorY = mouseY;
        setHeartMode(false);
        scheduleDwellTimer();
      }
    } else {
      const moved = Math.hypot(mouseX - anchorX, mouseY - anchorY);
      if (moved > 8) {
        anchorX = mouseX;
        anchorY = mouseY;
        scheduleDwellTimer();
      } else if (!dwellTimer) {
        scheduleDwellTimer();
      }
    }

    wakeLoop();
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    pointerActive = false;
    mouseX = -9999;
    mouseY = -9999;
    anchorX = -9999;
    anchorY = -9999;
    normX = 0;
    normY = 0;
    if (dwellTimer) {
      clearTimeout(dwellTimer);
      dwellTimer = null;
    }
    setHeartMode(false);
    wakeLoop();
  });
}

/* ==========================================================================
   Instant Hover / Touch Document Prefetcher
   ========================================================================== */
function initInstantPrefetch() {
  if (!document.head) return;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;

  const prefetched = new Set();
  const MAX_PREFETCH = 8;

  function maybePrefetch(target) {
    if (prefetched.size >= MAX_PREFETCH) return;
    const link = target && target.closest ? target.closest('a[href]') : null;
    if (!link) return;
    if (link.hasAttribute('download') || link.target === '_blank') return;

    const raw = link.getAttribute('href') || '';
    if (!raw || raw.startsWith('#') || /^(?:mailto|tel|javascript):/i.test(raw)) return;
    if (/\.(?:exe|dmg|deb|appimage|apk|ipa|zip|tar\.gz|rpm)(?:[?#].*)?$/i.test(raw)) return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (e) {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;

    const key = url.pathname + url.search;
    if (prefetched.has(key)) return;
    prefetched.add(key);

    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.as = 'document';
    hint.href = url.href;
    document.head.appendChild(hint);
  }

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'touch') maybePrefetch(e.target);
  }, { passive: true });
  document.addEventListener('touchstart', (e) => maybePrefetch(e.target), { passive: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initGlobalFloatingLogos();
    initSlidingPills();
  });
} else {
  initGlobalFloatingLogos();
  initSlidingPills();
}

/* ==========================================================================
   Documentation Table of Contents (TOC) & Scrollspy Engine
   Builds sticky desktop TOC and collapsible mobile TOC with active scrollspy
   ========================================================================== */
function initDocsTableOfContents() {
  // Markdown Docs Reader manages TOC dynamically on its own
  if (document.getElementById('docsArticleBody')) return;
  const docsLayout = document.querySelector('.docs-layout');
  const article = document.querySelector('.docs-article');
  if (!docsLayout || !article) return;

  // Query all H2 and H3 headings in article (skip callouts / code blocks)
  const headings = Array.from(article.querySelectorAll('h2, h3')).filter(h => {
    return !h.closest('.callout') && !h.closest('.code-block-wrapper') && h.innerText.trim().length > 0;
  });

  if (headings.length < 2) return;

  // 1. Assign IDs to headings if missing & append subtle anchor symbol
  headings.forEach((heading, idx) => {
    if (!heading.id) {
      const i18nKey = heading.getAttribute('data-i18n');
      if (i18nKey) {
        heading.id = i18nKey.replace(/^doc[a-z_]*\./, '').replace(/_/g, '-');
      } else {
        const textSlug = heading.innerText.trim()
          .toLowerCase()
          .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
          .replace(/^-+|-+$/g, '');
        heading.id = textSlug || `section-${idx + 1}`;
      }
    }

    // Add anchor link if not present
    if (!heading.querySelector('.docs-heading-anchor-link')) {
      const anchor = document.createElement('a');
      anchor.className = 'docs-heading-anchor-link';
      anchor.href = `#${heading.id}`;
      anchor.setAttribute('aria-label', '永久锚点链接');
      anchor.textContent = '#';
      heading.appendChild(anchor);
    }
  });

  // 2. Helper to generate TOC link items
  function getHeadingText(h) {
    // Clone heading to remove anchor symbol text if present
    const clone = h.cloneNode(true);
    const anchor = clone.querySelector('.docs-heading-anchor-link');
    if (anchor) anchor.remove();
    return clone.innerText.trim();
  }

  function buildTocListHtml() {
    return headings.map(h => {
      const isH3 = h.tagName.toLowerCase() === 'h3';
      const depthClass = isH3 ? 'docs-toc-link depth-3' : 'docs-toc-link depth-2';
      const text = getHeadingText(h);
      return `<li><a href="#${h.id}" class="${depthClass}" data-target-id="${h.id}">${text}</a></li>`;
    }).join('');
  }

  // 3. Desktop Sticky TOC (.docs-toc)
  let desktopToc = docsLayout.querySelector('.docs-toc');
  if (!desktopToc) {
    desktopToc = document.createElement('aside');
    desktopToc.className = 'docs-toc';
    desktopToc.id = 'docsToc';
    docsLayout.appendChild(desktopToc);
  }

  const tocTitleText = window.WmimoI18n ? window.WmimoI18n.t('docs.toc_title') : '本页目录';
  const backTopText = window.WmimoI18n ? window.WmimoI18n.t('docs.toc_back_to_top') : '返回顶部';

  desktopToc.innerHTML = `
    <div class="docs-toc-inner">
      <div class="docs-toc-header">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
          <line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="7" y2="18"/>
        </svg>
        <span data-i18n="docs.toc_title">${tocTitleText}</span>
      </div>
      <nav class="docs-toc-nav" id="docsTocNav">
        <ul class="docs-toc-list">
          ${buildTocListHtml()}
        </ul>
      </nav>
      <div class="docs-toc-footer">
        <a href="#top" class="docs-toc-backtop">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>
          <span data-i18n="docs.toc_back_to_top">${backTopText}</span>
        </a>
      </div>
    </div>
  `;

  // 4. Mobile Collapsible TOC (.docs-mobile-toc)
  let mobileToc = article.querySelector('.docs-mobile-toc');
  if (!mobileToc) {
    mobileToc = document.createElement('details');
    mobileToc.className = 'docs-mobile-toc';
    mobileToc.id = 'docsMobileToc';
    const header = article.querySelector('.docs-article-header');
    if (header && header.nextSibling) {
      article.insertBefore(mobileToc, header.nextSibling);
    } else {
      article.prepend(mobileToc);
    }
  }

  const headingCountLabel = (window.WmimoI18n && window.WmimoI18n.getCurrentLang() === 'en')
    ? `${headings.length} sections`
    : `${headings.length} 节`;

  mobileToc.innerHTML = `
    <summary class="docs-mobile-toc-summary">
      <div class="docs-mobile-toc-title">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
          <line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="7" y2="18"/>
        </svg>
        <span data-i18n="docs.toc_title">${tocTitleText}</span>
        <span class="docs-mobile-toc-count">${headingCountLabel}</span>
      </div>
      <svg class="docs-mobile-toc-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </summary>
    <nav class="docs-mobile-toc-nav">
      <ul class="docs-toc-list">
        ${buildTocListHtml()}
      </ul>
    </nav>
  `;

  // Close mobile details on link click
  mobileToc.querySelectorAll('.docs-toc-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileToc.removeAttribute('open');
    });
  });

  // Handle back to top smooth scroll
  const backTopBtn = desktopToc.querySelector('.docs-toc-backtop');
  if (backTopBtn) {
    backTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (history.pushState) {
        history.pushState(null, '', window.location.pathname);
      }
    });
  }

  // Handle smooth scroll & URL hash on TOC link click
  const allTocLinks = Array.from(document.querySelectorAll('.docs-toc-link'));
  allTocLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('data-target-id');
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
        if (history.pushState) {
          history.pushState(null, '', `#${targetId}`);
        }
      }
    });
  });

  // 5. Scrollspy Navigation
  function setActiveLink(activeId) {
    allTocLinks.forEach(link => {
      const isTarget = link.getAttribute('data-target-id') === activeId;
      link.classList.toggle('active', isTarget);
      link.classList.toggle(':target-current', isTarget);
      link.setAttribute('aria-current', isTarget ? 'true' : 'false');
      if (isTarget && link.closest('.docs-toc')) {
        // Keep active link visible in desktop TOC scroll container
        link.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  }

  let currentActiveId = headings[0]?.id || '';
  setActiveLink(currentActiveId);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        currentActiveId = entry.target.id;
        setActiveLink(currentActiveId);
      }
    });
  }, {
    rootMargin: '-88px 0px -65% 0px',
    threshold: 0
  });

  headings.forEach(h => observer.observe(h));

  // 6. Language sync handler
  window.addEventListener('wmimo:langchange', () => {
    headings.forEach(h => {
      const targetId = h.id;
      const text = getHeadingText(h);
      document.querySelectorAll(`.docs-toc-link[data-target-id="${targetId}"]`).forEach(l => {
        l.textContent = text;
      });
    });
    const newTocTitle = window.WmimoI18n ? window.WmimoI18n.t('docs.toc_title') : '本页目录';
    const newBackTop = window.WmimoI18n ? window.WmimoI18n.t('docs.toc_back_to_top') : '返回顶部';
    document.querySelectorAll('[data-i18n="docs.toc_title"]').forEach(el => el.textContent = newTocTitle);
    document.querySelectorAll('[data-i18n="docs.toc_back_to_top"]').forEach(el => el.textContent = newBackTop);
  });
}

/* ==========================================================================
   Seasonal Holiday Logo Switcher (synced with Wmimo desktop & mobile apps)
   ========================================================================== */
(function initHolidayLogo() {
  function getEasterSunday(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function getThanksgivingDay(year) {
    const nov1 = new Date(year, 10, 1);
    const offsetToThu = (4 - nov1.getDay() + 7) % 7;
    return new Date(year, 10, 1 + offsetToThu + 21);
  }

  function getActiveHolidayId(now) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const m = today.getMonth() + 1;
    const day = today.getDate();
    const MS_PER_DAY = 86400000;

    if ((m === 12 && day === 31) || (m === 1 && day <= 3)) return 'new_year';
    if (m === 2 && day >= 13 && day <= 15) return 'valentine';
    if (m === 3 && day >= 16 && day <= 18) return 'st_patrick';
    if (Math.abs((today - getEasterSunday(today.getFullYear())) / MS_PER_DAY) <= 1) return 'easter';
    if (m === 7 && day >= 3 && day <= 5) return 'independence';
    if ((m === 10 && day >= 29) || (m === 11 && day === 1)) return 'halloween';
    if (Math.abs((today - getThanksgivingDay(today.getFullYear())) / MS_PER_DAY) <= 1) return 'thanksgiving';
    if (m === 12 && day >= 23 && day <= 26) return 'christmas';
    return null;
  }

  function apply() {
    const holidayId = getActiveHolidayId(new Date());
    if (!holidayId) return;
    const inSubdir = window.location.pathname.includes('/docs/');
    const prefix = inSubdir ? '../assets/images/holidays/' : 'assets/images/holidays/';
    const holidaySrc = prefix + holidayId + '.png';

    document.querySelectorAll('.site-logo img').forEach(img => {
      img.src = holidaySrc;
    });
    document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]').forEach(link => {
      link.href = holidaySrc;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
})();
