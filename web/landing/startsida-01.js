/* GPT-010: real menu interactions, scoped to approved homepage. */
(() => {
  'use strict';
  const hero = document.querySelector('.rn-s01'); if (!hero) return;
  const toggle = hero.querySelector('.rn-s01-toggle'), nav = hero.querySelector('.rn-s01-nav');
  function setOpen(open, restore = false) {
    toggle.setAttribute('aria-expanded', String(open)); nav.hidden = !open;
    if (!open && restore) toggle.focus();
  }
  toggle.addEventListener('click', () => setOpen(nav.hidden));
  document.addEventListener('click', e => { if (!nav.hidden && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !nav.hidden) { e.preventDefault(); setOpen(false, true); } });
  nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  // Native theme and language handlers remain in main.js / i18n.js.
  const sync = () => { const dark = document.documentElement.dataset.theme === 'dark'; hero.dataset.theme = dark ? 'dark' : 'light'; };
  new MutationObserver(sync).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] }); sync();
})();
