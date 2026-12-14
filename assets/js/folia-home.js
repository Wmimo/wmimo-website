/**
 * Wmimo Homepage Controller (folia-home.js)
 * Hero Client Theme Showcase Sync · Scroll Reveal
 */
(function () {
  'use strict';

  /* 1. Hero Real HD Desktop + Mobile Client Screenshot Showcase */
  function initHeroShowcase() {
    const stage = document.getElementById('appShowcaseStage');
    const darkImgs = document.querySelectorAll('.showcase-img-dark');
    const lightImgs = document.querySelectorAll('.showcase-img-light');
    const modeBtns = document.querySelectorAll('#appShowcaseStage .sc-mode-btn');
    if (!stage && !darkImgs.length && !lightImgs.length) return;

    function setShotMode(mode) {
      const target = mode === 'light' ? 'light' : 'dark';
      if (stage) stage.setAttribute('data-active-shot', target);
      darkImgs.forEach(img => img.classList.toggle('is-visible', target === 'dark'));
      lightImgs.forEach(img => img.classList.toggle('is-visible', target === 'light'));
      modeBtns.forEach(btn => btn.classList.toggle('is-active', btn.getAttribute('data-sc-mode') === target));
    }

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => setShotMode(btn.getAttribute('data-sc-mode')));
    });

    function syncTheme() {
      const t = document.documentElement.getAttribute('data-theme');
      setShotMode(t === 'light' ? 'light' : 'dark');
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
