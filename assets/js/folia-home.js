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

  /* 2. Full-Screen Sticky Hero Depth + Rising Curtain Choreography */
  function initHeroCurtainEffect() {
    const heroInner = document.querySelector('.home-hero-inner');
    const scrollHint = document.getElementById('heroScrollHint');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let vw = window.innerWidth || 1280;
    let vh = Math.max(window.innerHeight || 800, 1);

    function refreshViewport() {
      vw = window.innerWidth || 1280;
      vh = Math.max(window.innerHeight || 800, 1);
    }

    if (scrollHint) {
      scrollHint.addEventListener('click', (e) => {
        const targetSection = document.getElementById('section-showcase') || document.getElementById('section-manifesto');
        if (!targetSection) return;
        e.preventDefault();
        const isDesktopCurtain = vw >= 960 && vh >= 680;
        if (isDesktopCurtain) {
          window.scrollTo({ top: vh, behavior: 'smooth' });
        } else {
          targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    if (!heroInner) return;

    let ticking = false;
    let lastProgress = -1;
    let lastHintHidden = false;
    let lastHeroHidden = false;
    let wasDesktopCurtain = null;

    function updateHeroDepth() {
      ticking = false;
      const scrollY = window.scrollY;
      const isDesktopCurtain = !prefersReducedMotion && vw >= 960 && vh >= 680;

      if (scrollHint) {
        const hideHint = scrollY > 40;
        if (hideHint !== lastHintHidden) {
          lastHintHidden = hideHint;
          scrollHint.classList.toggle('is-hidden', hideHint);
        }
      }

      if (!isDesktopCurtain) {
        if (wasDesktopCurtain !== false) {
          wasDesktopCurtain = false;
          lastProgress = -1;
          heroInner.style.transform = '';
          heroInner.style.opacity = '';
          if (lastHeroHidden) {
            lastHeroHidden = false;
            heroInner.style.visibility = '';
          }
        }
        return;
      }

      wasDesktopCurtain = true;
      const hideHero = scrollY >= vh + 40;
      if (hideHero !== lastHeroHidden) {
        lastHeroHidden = hideHero;
        heroInner.style.visibility = hideHero ? 'hidden' : '';
      }
      if (hideHero) return;

      const progress = Math.round(Math.min(Math.max(scrollY / vh, 0), 1) * 1000) / 1000;
      if (progress === lastProgress) return;
      lastProgress = progress;

      const scale = 1 - progress * 0.055;
      const translateY = -(progress * 28);
      const opacity = Math.max(0, 1 - progress * 1.35);
      heroInner.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      heroInner.style.opacity = opacity.toFixed(3);
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateHeroDepth);
    }

    function onResize() {
      refreshViewport();
      lastProgress = -1;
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
