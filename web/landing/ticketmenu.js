/* RN-MENY-1B (Claude Design, låst av Fredrik 2026-12-12): Biljettmenyn i datorvyn (min-width 701 px).
   Den befintliga Meny-knappen blir fliken. Öppna och stänga (klick, Esc, klick utanför) sköts av den befintliga
   menykoden, och den här filen följer knappens aria-expanded. Länkarna tas från den befintliga menyn.
   Utseende och Språk trycker på de befintliga knapparna, så temat och språket fungerar som i dag. Mobilen rörs inte. */
(() => {
  const header = document.querySelector('header.top') || document.querySelector('.header');
  if (!header) return;
  const desk = matchMedia('(min-width:701px)');
  const TEXT = {
    sv: ['Så fungerar det', 'Integritet', 'Säkerhet', 'Frågor', 'Hem', 'UTSEENDE', 'Ljust', 'Mörkt', 'SPRÅK', 'Huvudnavigation'],
    en: ['How it works', 'Privacy', 'Security', 'FAQ', 'Home', 'APPEARANCE', 'Light', 'Dark', 'LANGUAGE', 'Main navigation'],
  };
  const en = () => document.documentElement.lang === 'en';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function init(tab) {
    const oldNav = header.querySelector('.header-nav');
    const links = oldNav ? [...oldNav.querySelectorAll('a[href]')].filter(a => !a.classList.contains('header-create')).slice(0, 5) : [];
    const fallback = ['/sa-fungerar-det', '/integritet', '/sakerhet', '/fragor', '/'];
    const nav = el('nav', 'rn-tm'); nav.id = 'rn-tm-nav';
    nav.append(el('div', 'rn-tm-body'), el('div', 'rn-tm-stub'));
    const rowTexts = [];
    for (let i = 0; i < 5; i++) {
      const a = el('a', 'rn-tm-row rn-tm-l' + (i + 1));
      a.href = links[i] ? links[i].getAttribute('href') : fallback[i];
      const inner = el('span', 'rn-tm-in'), t = el('span', 'rn-tm-t'), arrow = el('span', 'rn-tm-a', '→');
      arrow.setAttribute('aria-hidden', 'true');
      inner.append(t, arrow);
      a.append(el('span', 'rn-tm-n', '0' + (i + 1)), inner);
      if (a.pathname === location.pathname) { a.classList.add('rn-tm-cur'); a.setAttribute('aria-current', 'page'); }
      a.addEventListener('click', () => { for (const r of nav.querySelectorAll('.rn-tm-row')) r.classList.toggle('rn-tm-cur', r === a); });
      rowTexts.push(t); nav.append(a);
    }
    const setRow = (cls, a, b) => {
      const row = el('div', 'rn-tm-set ' + cls), lbl = el('span', 'rn-tm-lbl'), btns = el('div', 'rn-tm-btns');
      const bA = el('button'), bB = el('button'); bA.type = bB.type = 'button';
      btns.append(bA, bB); row.append(lbl, btns); nav.append(row);
      const pair = [[bA, a], [bB, b]];
      const sync = () => { for (const [mine, orig] of pair) mine.setAttribute('aria-pressed', String(!!orig && orig.getAttribute('aria-pressed') === 'true')); };
      for (const [mine, orig] of pair) {
        mine.addEventListener('click', () => { if (orig) orig.click(); sync(); });
        if (orig) new MutationObserver(sync).observe(orig, { attributes: true, attributeFilter: ['aria-pressed'] });
      }
      sync();
      return { lbl, bA, bB };
    };
    const q = s => header.querySelector(s) || document.querySelector(s);
    const ut = setRow('rn-tm-ut', q('[data-set-theme="light"],#light'), q('[data-set-theme="dark"],#dark'));
    const sp = setRow('rn-tm-sp', q('[data-rn-lang="sv"]'), q('[data-rn-lang="en"]'));
    sp.bA.textContent = 'SV'; sp.bB.textContent = 'EN';
    header.append(nav);

    function label() {
      const L = en() ? TEXT.en : TEXT.sv;
      rowTexts.forEach((t, i) => { t.textContent = L[i]; });
      ut.lbl.textContent = L[5]; ut.bA.textContent = L[6]; ut.bB.textContent = L[7]; sp.lbl.textContent = L[8];
      nav.setAttribute('aria-label', L[9]);
    }
    // Skalan: som headern skalas i dag. Skalad header (startsidan och /create, /n, /r från 1024 px): fönsterbredd / 1440,
    // högst 1920 / 1440. Annars samma höjd som dagens Meny-knapp (48 px).
    function place() {
      const scaled = innerWidth >= 1024 && (header.matches('header.top') || !!header.closest('.homepage'));
      const k = scaled ? Math.min(innerWidth, 1920) / 1440 : 48 / 82;
      header.style.setProperty('--rn-tm-k', String(k));
      let x, y;
      if (tab.offsetParent === header) { x = tab.offsetLeft; y = tab.offsetTop; }
      else { const t = tab.getBoundingClientRect(), h = header.getBoundingClientRect(); x = t.left - h.left - header.clientLeft; y = t.top - h.top - header.clientTop; }
      // Rättelse 2 (Claude Design): menyn hänger under fliken med högerkanten i linje med flikens högerkant (440 px bred), och börjar på y 219.
      header.style.setProperty('--rn-tm-x', (x + tab.offsetWidth - 440 * k) + 'px');
      header.style.setProperty('--rn-tm-y', (y + (219 - 121) * k) + 'px');
    }
    function mode() {
      if (desk.matches) { tab.classList.add('rn-tm-tab'); tab.setAttribute('aria-controls', nav.id); place(); }
      else { tab.classList.remove('rn-tm-tab'); if (oldNav && oldNav.id) tab.setAttribute('aria-controls', oldNav.id); }
    }
    // Stängd meny tar ingen plats (display:none). Vid öppning visas den först och animeras sedan in; vid stängning döljs den efter animationen.
    let hideTimer = 0;
    function open() {
      const o = tab.getAttribute('aria-expanded') === 'true' && desk.matches;
      clearTimeout(hideTimer);
      if (o) { place(); nav.classList.add('rn-tm-show'); void nav.offsetWidth; nav.classList.add('rn-tm-open'); }
      else { nav.classList.remove('rn-tm-open'); hideTimer = setTimeout(() => nav.classList.remove('rn-tm-show'), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360); }
    }
    new MutationObserver(open).observe(tab, { attributes: true, attributeFilter: ['aria-expanded'] });
    const unpress = () => tab.classList.remove('rn-tm-press');
    tab.addEventListener('pointerdown', () => { if (desk.matches) tab.classList.add('rn-tm-press'); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) tab.addEventListener(ev, unpress);
    label(); mode(); open();
    desk.addEventListener('change', () => { mode(); open(); });
    addEventListener('resize', () => { if (desk.matches) place(); });
    document.addEventListener('rn-language-change', label);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (desk.matches) place(); });
  }

  const find = () => header.querySelector('.rn-menu-toggle:not(.rn-new)');
  const t = find();
  if (t) init(t);
  else { const mo = new MutationObserver(() => { const b = find(); if (b) { mo.disconnect(); init(b); } }); mo.observe(header, { childList: true, subtree: true }); }

  // "Så fungerar det ↓" på startsidan: pilen gör ett större hopp vid klick.
  const how = document.querySelector('.homepage .hero a.rn-how');
  if (how) how.addEventListener('click', () => { how.classList.remove('rn-how-hop'); void how.offsetWidth; how.classList.add('rn-how-hop'); setTimeout(() => how.classList.remove('rn-how-hop'), 520); });
})();
