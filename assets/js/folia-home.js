/**
 * Wmimo Homepage Interactive Controller (folia-home.js)
 * Powers the minimalist Light / Dark client preview switch with automatic
 * synchronization to the site's active color theme.
 */

(function() {
  'use strict';

  function initClientShowcase() {
    const stage = document.getElementById('appShowcaseStage');
    const imgDark = document.getElementById('shotImgDark');
    const imgLight = document.getElementById('shotImgLight');
    const modeBtns = document.querySelectorAll('.showcase-theme-switch .sc-mode-btn');

    if (!stage || !imgDark || !imgLight) return;

    function setShotMode(mode) {
      const target = mode === 'light' ? 'light' : 'dark';
      stage.setAttribute('data-active-shot', target);
      imgDark.classList.toggle('is-visible', target === 'dark');
      imgLight.classList.toggle('is-visible', target === 'light');
      modeBtns.forEach((btn) => {
        const active = btn.getAttribute('data-sc-mode') === target;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }

    function syncWithSiteTheme() {
      const theme = document.documentElement.getAttribute('data-theme');
      setShotMode(theme === 'light' ? 'light' : 'dark');
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setShotMode(btn.getAttribute('data-sc-mode'));
      });
    });

    syncWithSiteTheme();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === 'data-theme') {
          syncWithSiteTheme();
          break;
        }
      }
    });
    observer.observe(document.documentElement, { attributes: true });
  }

  function initShowcaseMicroParallax() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frame = document.querySelector('.home-showcase-frame');
    if (!frame) return;

    let ticking = false;
    function update() {
      ticking = false;
      const rect = frame.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height * 0.5)));
      const scale = (0.975 + progress * 0.025).toFixed(4);
      const translateY = (12 - progress * 18).toFixed(2);
      frame.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  }

  function initHomepageScrollReveal() {
    const targets = document.querySelectorAll('.manifesto-header, .manifesto-body p, .dev-footer-bar');
    if (!targets.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    targets.forEach((el, idx) => {
      el.classList.add('motion-reveal');
      el.style.setProperty('--motion-delay', `${Math.min((idx % 4) * 55, 165)}ms`);
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -48px 0px', threshold: 0.05 });

    targets.forEach((el) => io.observe(el));
  }

  function boot() {
    initClientShowcase();
    initShowcaseMicroParallax();
    initHomepageScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
