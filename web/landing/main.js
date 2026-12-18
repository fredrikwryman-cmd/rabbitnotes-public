/* RN-D08: design-only navigation and theme behavior. No encryption or network calls. */
(() => {
  const body = document.body;
  const params = new URLSearchParams(location.search);
  const requested = params.get('theme');
  let stored; try { stored = localStorage.getItem('rn-theme'); } catch {} 
  const initial = stored || 'light';
  function setTheme(theme) {
    const value = theme === 'dark' ? 'dark' : 'light';
    // RN-SPIRAL: på sidor med spiralblocket styr temat bara ramen (html), arket och texten förblir ljusa.
    if (body.classList.contains('rn-sheet')) { document.documentElement.dataset.theme = value; body.dataset.theme = 'light'; }
    else body.dataset.theme = value;
    try { localStorage.setItem('rn-theme', value); } catch {}
    document.querySelectorAll('[data-set-theme]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.setTheme === value));
    });
    const shown = body.dataset.theme;
    document.querySelectorAll('.product-light').forEach(el => el.setAttribute('aria-hidden', String(shown !== 'light')));
    document.querySelectorAll('.product-dark').forEach(el => el.setAttribute('aria-hidden', String(shown !== 'dark')));
  }
  setTheme(initial);
  document.querySelectorAll('[data-set-theme]').forEach(button => {
    button.addEventListener('click', () => setTheme(button.dataset.setTheme));
  });
})();

/* RN-UX-01: public navigation only. No private page or link data. */
(() => {
  const nav = document.querySelector('.header-nav');
  if (!nav) return;
  const header = nav.closest('.header');
  if (!header) return;
  for (const link of nav.querySelectorAll('a[href]')) {
    if (link.getAttribute('href') === location.pathname) link.setAttribute('aria-current', 'page');
  }
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'rn-menu-toggle';
  nav.id = 'rn-main-navigation'; button.setAttribute('aria-controls', nav.id);
  const mobile = matchMedia('(max-width:700px)');
  function setOpen(open, restore = false) {
    nav.classList.toggle('rn-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Stäng meny' : 'Meny';
    if (restore && mobile.matches) button.focus();
  }
  setOpen(false); header.insertBefore(button, nav); header.classList.add('rn-nav-ready');
  // RN-NY: grön knapp "Ny" bredvid Meny i mobil. Efter Meny i DOM, placeras till vänster om den med CSS i logo.css.
  const ny = document.createElement('a');
  ny.className = 'rn-menu-toggle rn-new'; ny.href = '/create';
  const nyLabel = () => { const en = document.documentElement.lang === 'en'; ny.textContent = en ? 'New' : 'Ny'; ny.setAttribute('aria-label', en ? 'New note' : 'Ny anteckning'); };
  nyLabel(); button.after(ny); document.addEventListener('rn-language-change', nyLabel);
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  header.addEventListener('keydown', event => { if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { event.preventDefault(); setOpen(false, true); } });
  mobile.addEventListener('change', () => setOpen(false));
})();

/* RN-MOBILE-MENU-SETTINGS: theme and language toggles are rows in the Meny list on all screens. Desktop keeps Skapa anteckning beside Meny. */
(() => {
  const header = document.querySelector('.header');
  const nav = header && header.querySelector('.header-nav');
  const theme = header && header.querySelector('fieldset.theme-switch');
  const lang = header && header.querySelector('.rn-lang-group');
  const create = nav && nav.querySelector('.header-create');
  if (!header || !nav || !theme || !lang || !create) return;
  const row = (sv, en) => { const r = document.createElement('div'); r.className = 'rn-menu-row'; const l = document.createElement('span'); l.dataset.sv = sv; l.dataset.en = en; r.append(l); return r; };
  const themeRow = row('Utseende', 'Appearance'), langRow = row('Språk', 'Language');
  themeRow.append(theme); langRow.append(lang);
  const label = () => { const en = document.documentElement.lang === 'en'; for (const s of [themeRow.firstChild, langRow.firstChild]) s.textContent = en ? s.dataset.en : s.dataset.sv; };
  const mobile = matchMedia('(max-width:700px)');
  function place() {
    const toggle = header.querySelector('.rn-menu-toggle');
    if (mobile.matches || !toggle) { nav.append(themeRow, langRow, create); }
    else { nav.append(themeRow, langRow); header.insertBefore(create, toggle); }
    label();
  }
  place(); mobile.addEventListener('change', place); document.addEventListener('rn-language-change', label);
  document.addEventListener('click', event => {
    const toggle = header.querySelector('.rn-menu-toggle');
    if (toggle && toggle.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) toggle.click();
  });
})();

/* RN-LANDING-2: decorative cipher text on the landing ticket. Random characters only, no note data. */
(() => {
  const els = document.querySelectorAll('[data-rn-cipher]');
  if (!els.length) return;
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  const rnd = () => abc[Math.floor(Math.random() * abc.length)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...els].map(el => {
    const probe = document.createElement('span'); probe.textContent = 'MMMMMMMMMM'; probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre'; el.append(probe);
    const cw = probe.getBoundingClientRect().width / 10 || 8.4; probe.remove();
    const rows = Number(el.dataset.rnRows || 3);
    const n = Math.max(1, Math.floor(el.clientWidth / cw)) * rows;
    return { el, text: Array.from({ length: n }, rnd) };
  });
  function draw() {
    for (const it of items) {
      const hot = Math.floor(Math.random() * it.text.length);
      for (let k = 0; k < 4; k++) it.text[Math.floor(Math.random() * it.text.length)] = rnd();
      const frag = document.createDocumentFragment(); let plain = '';
      it.text.forEach((c, i) => { if (i >= hot && i < hot + 10) { if (plain) { frag.append(plain); plain = ''; } const sp = document.createElement('span'); sp.className = 'on'; sp.textContent = c; frag.append(sp); } else plain += c; });
      if (plain) frag.append(plain); it.el.replaceChildren(frag);
    }
  }
  draw(); if (!reduced) setInterval(draw, 140);
})();

/* RN-PWA: statusradens färg följer temat, och service workern registreras (bara sidans skal sparas). */
(() => {
  const meta = document.querySelector('meta[name="theme-color"]');
  const sync = () => {
    if (!meta) return;
    const html = getComputedStyle(document.documentElement).backgroundColor;
    const c = html && html !== 'rgba(0, 0, 0, 0)' && html !== 'transparent' ? html : getComputedStyle(document.body).backgroundColor;
    if (c) meta.setAttribute('content', c);
  };
  sync();
  new MutationObserver(sync).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'class']});
  new MutationObserver(sync).observe(document.body, {attributes: true, attributeFilter: ['data-theme', 'class']});
  // CSP:n kräver Trusted Types för skriptadresser. En egen policy släpper bara igenom /sw.js.
  if ('serviceWorker' in navigator) addEventListener('load', () => {
    let url = '/sw.js';
    try { if (window.trustedTypes) url = window.trustedTypes.createPolicy('rn-sw', { createScriptURL: u => (u === '/sw.js' ? u : '') }).createScriptURL('/sw.js'); } catch {}
    navigator.serviceWorker.register(url).catch(() => {});
  });
})();

/* RN-LANDNING-1B: skalfaktorn för startsidans desktoplayout (fönsterbredd / 1440, högst 1920 / 1440). Används av biljetten. */
(() => {
  if (!document.querySelector('.homepage')) return;
  const set = () => document.documentElement.style.setProperty('--rn-s', String(Math.min(innerWidth, 1920) / 1440));
  set(); addEventListener('resize', set);
})();
