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

    if (scrollHint) {
      scrollHint.addEventListener('click', (e) => {
        const manifesto = document.getElementById('section-manifesto');
        if (!manifesto) return;
        e.preventDefault();
        const isDesktopCurtain = window.innerWidth >= 960 && window.innerHeight >= 680;
        if (isDesktopCurtain) {
          window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
        } else {
          manifesto.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    if (!heroInner) return;

    let ticking = false;
    function updateHeroDepth() {
      ticking = false;
      const isDesktopCurtain = !prefersReducedMotion && window.innerWidth >= 960 && window.innerHeight >= 680;
      if (scrollHint) {
        scrollHint.classList.toggle('is-hidden', window.scrollY > 40);
      }
      if (!isDesktopCurtain) {
        heroInner.style.transform = '';
        heroInner.style.opacity = '';
        return;
      }
      const vh = Math.max(window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / vh, 0), 1);
      const scale = 1 - progress * 0.055;
      const translateY = -(progress * 28);
      const opacity = 1 - progress * 0.72;
      heroInner.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      heroInner.style.opacity = opacity.toFixed(3);
    }

    function onScrollOrResize() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateHeroDepth);
    }

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    updateHeroDepth();
  }

  /* 3. Scroll Reveal */
  function initHomepageScrollReveal() {
    const targets = document.querySelectorAll('.manifesto-article');
    if (!targets.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    targets.forEach((el, idx) => {
      el.classList.add('motion-reveal');
      el.style.setProperty('--motion-delay', `${Math.min((idx % 3) * 60, 120)}ms`);
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '160px 0px 160px 0px', threshold: 0 });

    targets.forEach(el => io.observe(el));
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
