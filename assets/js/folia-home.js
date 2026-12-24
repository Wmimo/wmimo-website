/**
 * Wmimo Homepage Controller (folia-home.js)
 * Hero Client Theme Showcase Sync · Scroll Reveal
 */
(function () {
  'use strict';

  /* 1. Hero Real HD Multi-Theme & Accent Color Client Showcase */
  function initHeroShowcase() {
    const sheet = document.getElementById('section-showcase');
    const stage = document.getElementById('appShowcaseStage');
    const shots = document.querySelectorAll('.showcase-shot[data-shot-id]');
    const modeBtns = document.querySelectorAll('#appShowcaseStage .sc-mode-btn');
    const swatchBtns = document.querySelectorAll('#showcasePaletteBar .sc-swatch-btn');
    if (!shots.length) return;

    const lastShotByMode = {
      dark: 'dark-blue',
      light: 'light-cyan'
    };

    function activateShot(shotId) {
      const targetSwatch = Array.from(swatchBtns).find(b => b.getAttribute('data-shot-id') === shotId) || swatchBtns[0];
      if (!targetSwatch) return;
      const mode = targetSwatch.getAttribute('data-shot-mode') === 'light' ? 'light' : 'dark';
      const accentRgb = targetSwatch.getAttribute('data-accent-rgb');
      lastShotByMode[mode] = shotId;

      if (stage) stage.setAttribute('data-active-shot', shotId);
      if (sheet && accentRgb) {
        sheet.style.setProperty('--showcase-accent-rgb', accentRgb);
      }

      shots.forEach(img => {
        img.classList.toggle('is-visible', img.getAttribute('data-shot-id') === shotId);
      });

      swatchBtns.forEach(btn => {
        const active = btn.getAttribute('data-shot-id') === shotId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
      });

      modeBtns.forEach(btn => {
        btn.classList.toggle('is-active', btn.getAttribute('data-sc-mode') === mode);
      });

      window.dispatchEvent(new Event('resize'));
    }

    swatchBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        activateShot(btn.getAttribute('data-shot-id'));
      });
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-sc-mode') === 'light' ? 'light' : 'dark';
        activateShot(lastShotByMode[mode]);
      });
    });

    function syncTheme() {
      const t = document.documentElement.getAttribute('data-theme');
      const mode = t === 'light' ? 'light' : 'dark';
      activateShot(lastShotByMode[mode]);
    }
    syncTheme();

    const mo = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.attributeName === 'data-theme') {
          syncTheme();
          break;
        }
      }
    });
    mo.observe(document.documentElement, { attributes: true });
  }

  /* 2. Native Sticky Rising Curtain Scroll Choreography & Hints */
  function initHeroCurtainEffect() {
    const heroHint = document.getElementById('heroScrollHint');
    const showcaseHint = document.getElementById('showcaseScrollHint');

    let vw = window.innerWidth || 1280;
    let vh = Math.max(window.innerHeight || 800, 1);

    function refreshViewport() {
      vw = window.innerWidth || 1280;
      vh = Math.max(window.innerHeight || 800, 1);
    }

    function bindHintScroll(hintEl, fallbackId, multiplier) {
      if (!hintEl) return;
      hintEl.addEventListener('click', (e) => {
        const target = document.getElementById(fallbackId);
        if (!target) return;
        e.preventDefault();
        const isDesktopCurtain = vw >= 960 && vh >= 680;
        if (isDesktopCurtain) {
          window.scrollTo({ top: vh * multiplier, behavior: 'smooth' });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    bindHintScroll(heroHint, 'section-showcase', 1);
    bindHintScroll(showcaseHint, 'section-manifesto', 2);

    if (!heroHint && !showcaseHint) return;

    let ticking = false;
    let lastHeroHintHidden = false;
    let lastShowcaseHintHidden = false;

    function updateScrollHints() {
      ticking = false;
      const scrollY = window.scrollY;

      if (heroHint) {
        const hideHeroHint = scrollY > 40;
        if (hideHeroHint !== lastHeroHintHidden) {
          lastHeroHintHidden = hideHeroHint;
          heroHint.classList.toggle('is-hidden', hideHeroHint);
        }
      }

      if (showcaseHint) {
        const hideShowcaseHint = scrollY > vh + 40;
        if (hideShowcaseHint !== lastShowcaseHintHidden) {
          lastShowcaseHintHidden = hideShowcaseHint;
          showcaseHint.classList.toggle('is-hidden', hideShowcaseHint);
        }
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateScrollHints);
    }

    function onResize() {
      refreshViewport();
      onScroll();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    updateScrollHints();
  }

  /* 3. Scroll Reveal (Curtain handles manifesto reveal directly) */
  function initHomepageScrollReveal() {
    // Curtain sheet transitions the manifesto directly without double-fade lag
  }

  function boot() {
    initHeroShowcase();
    initHeroCurtainEffect();
    initHomepageScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
