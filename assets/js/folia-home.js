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

  /* 2. Multi-Stage Sticky Depth + Dual Rising Curtain Choreography */
  function initHeroCurtainEffect() {
    const heroInner = document.querySelector('.home-hero-inner');
    const showcaseInner = document.querySelector('.showcase-sheet-inner');
    const heroHint = document.getElementById('heroScrollHint');
    const showcaseHint = document.getElementById('showcaseScrollHint');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    if (!heroInner && !showcaseInner) return;

    let ticking = false;
    let lastP1 = -1;
    let lastP2 = -1;
    let lastHeroHintHidden = false;
    let lastShowcaseHintHidden = false;
    let lastHeroHidden = false;
    let lastShowcaseHidden = false;
    let wasDesktopCurtain = null;

    function resetStage(el) {
      if (!el) return;
      el.style.transform = '';
      el.style.opacity = '';
      el.style.visibility = '';
    }

    function updateStageDepth(el, progress, prevProgress) {
      if (!el || progress === prevProgress) return prevProgress;
      const scale = 1 - progress * 0.055;
      const translateY = -(progress * 28);
      const opacity = Math.max(0, 1 - progress * 1.35);
      el.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      return progress;
    }

    function updateHeroDepth() {
      ticking = false;
      const scrollY = window.scrollY;
      const isDesktopCurtain = !prefersReducedMotion && vw >= 960 && vh >= 680;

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

      if (!isDesktopCurtain) {
        if (wasDesktopCurtain !== false) {
          wasDesktopCurtain = false;
          lastP1 = -1;
          lastP2 = -1;
          lastHeroHidden = false;
          lastShowcaseHidden = false;
          resetStage(heroInner);
          resetStage(showcaseInner);
        }
        return;
      }

      wasDesktopCurtain = true;

      if (heroInner) {
        const hideHero = scrollY >= vh + 40;
        if (hideHero !== lastHeroHidden) {
          lastHeroHidden = hideHero;
          heroInner.style.visibility = hideHero ? 'hidden' : '';
        }
        if (!hideHero) {
          const p1 = Math.round(Math.min(Math.max(scrollY / vh, 0), 1) * 1000) / 1000;
          lastP1 = updateStageDepth(heroInner, p1, lastP1);
        }
      }

      if (showcaseInner) {
        const hideShowcase = scrollY >= vh * 2 + 40;
        if (hideShowcase !== lastShowcaseHidden) {
          lastShowcaseHidden = hideShowcase;
          showcaseInner.style.visibility = hideShowcase ? 'hidden' : '';
        }
        if (!hideShowcase) {
          const p2 = Math.round(Math.min(Math.max((scrollY - vh) / vh, 0), 1) * 1000) / 1000;
          lastP2 = updateStageDepth(showcaseInner, p2, lastP2);
        }
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateHeroDepth);
    }

    function onResize() {
      refreshViewport();
      lastP1 = -1;
      lastP2 = -1;
      onScroll();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    updateHeroDepth();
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
