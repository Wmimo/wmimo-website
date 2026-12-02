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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initClientShowcase);
  } else {
    initClientShowcase();
  }
})();
