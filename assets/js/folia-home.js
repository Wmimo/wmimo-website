/**
 * Wmimo Homepage Controller (folia-home.js)
 * Hero Client Theme Showcase Sync · Scroll Reveal
 */
(function () {
  'use strict';

  /* 1. Hero Real HD Client Screenshot Showcase */
  function initHeroShowcase() {
    const stage = document.getElementById('appShowcaseStage');
    const imgDark = document.getElementById('shotImgDark');
    const imgLight = document.getElementById('shotImgLight');
    const modeBtns = document.querySelectorAll('#appShowcaseStage .sc-mode-btn');
    if (!stage && !imgDark && !imgLight) return;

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

  /* 2. Scroll Reveal */
  function initHomepageScrollReveal() {
    const targets = document.querySelectorAll('.highlight-card, .manifesto-article');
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
    }, { rootMargin: '80px 0px 80px 0px', threshold: 0 });

    targets.forEach(el => io.observe(el));
  }

  function boot() {
    initHeroShowcase();
    initHomepageScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
