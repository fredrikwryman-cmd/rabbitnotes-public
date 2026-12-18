/* RN-SHARED-MENU: app pages get the same header as the landing pages: brand, Skapa anteckning (desktop) and Meny with links, Utseende and Språk. */
const header = document.querySelector<HTMLElement>('header.top');
const theme = header?.querySelector<HTMLElement>('.theme:not(.rn-lang-group)');
const lang = header?.querySelector<HTMLElement>('.rn-lang-group');
if (header && theme && lang) {
  const nav = document.createElement('nav');
  nav.className = 'header-nav'; nav.id = 'rn-main-navigation'; nav.setAttribute('aria-label', 'Huvudnavigation');
  const texts: [HTMLElement, string, string][] = [];
  for (const [href, sv, en] of [['/sa-fungerar-det', 'Så fungerar det', 'How it works'], ['/integritet', 'Integritet', 'Privacy'], ['/sakerhet', 'Säkerhet', 'Security'], ['/fragor', 'Frågor', 'FAQ'], ['/', 'Hem', 'Home']]) {
    const a = document.createElement('a'); a.href = href; nav.append(a); texts.push([a, sv, en]);
  }
  const create = document.createElement('a');
  create.className = 'header-create'; create.href = '/create';
  const createText = document.createElement('span');
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('viewBox', '0 0 24 24');
  const path = document.createElementNS(ns, 'path'); path.setAttribute('d', 'M3 12h16m-6-6 6 6-6 6'); svg.append(path);
  create.append(createText, ' ', svg);
  texts.push([createText, 'Skapa anteckning', 'Create a note']);
  const row = (sv: string, en: string, control: HTMLElement) => { const r = document.createElement('div'); r.className = 'rn-menu-row'; const l = document.createElement('span'); l.dataset.sv = sv; l.dataset.en = en; r.append(l, control); return r; };
  const themeRow = row('Utseende', 'Appearance', theme), langRow = row('Språk', 'Language', lang);
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'rn-menu-toggle'; button.setAttribute('aria-controls', nav.id);
  const mobile = matchMedia('(max-width:700px)');
  const en = () => document.documentElement.lang === 'en';
  function label() {
    for (const [el, sv, enText] of texts) el.textContent = en() ? enText : sv;
    for (const r of [themeRow, langRow]) { const s = r.firstChild as HTMLElement; s.textContent = en() ? s.dataset.en! : s.dataset.sv!; }
    const open = button.getAttribute('aria-expanded') === 'true';
    button.textContent = open ? (en() ? 'Close menu' : 'Stäng meny') : (en() ? 'Menu' : 'Meny');
  }
  function setOpen(open: boolean, restore = false) {
    nav.classList.toggle('rn-open', open); button.setAttribute('aria-expanded', String(open)); label();
    if (restore) button.focus();
  }
  // RN-NY: grön knapp "Ny" bredvid Meny i mobil. Den ligger efter Meny i DOM (så att Meny förblir första .rn-menu-toggle)
  // och placeras till vänster om den med CSS i logo.css.
  const ny = document.createElement('a');
  ny.className = 'rn-menu-toggle rn-new'; ny.href = '/create';
  const nyLabel = () => { ny.textContent = en() ? 'New' : 'Ny'; ny.setAttribute('aria-label', en() ? 'New note' : 'Ny anteckning'); };
  ny.addEventListener('click', event => {
    // På /create gör Ny samma sak som Kryptera ny anteckning, utan att ladda om sidan.
    const newNote = document.getElementById('new-note');
    if (newNote && document.getElementById('text')) { event.preventDefault(); newNote.click(); }
  });
  function place() {
    if (mobile.matches) { nav.append(themeRow, langRow, create); header!.append(button, ny, nav); }
    else { nav.append(themeRow, langRow); header!.append(create, button, ny, nav); }
    nyLabel();
  }
  place(); setOpen(false); header.classList.add('rn-nav-ready');
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if ((event.target as HTMLElement).closest('a')) setOpen(false); });
  header.addEventListener('keydown', event => { if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { event.preventDefault(); setOpen(false, true); } });
  document.addEventListener('click', event => { if (button.getAttribute('aria-expanded') === 'true' && !header.contains(event.target as Node)) setOpen(false); });
  mobile.addEventListener('change', () => { setOpen(false); place(); });
  document.addEventListener('rn-language-change', () => { label(); nyLabel(); });
}
export {};
