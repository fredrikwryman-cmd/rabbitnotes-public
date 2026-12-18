/* Rabbit/Notes - mobilskärmarna M07, M08, M09, M10, M11 och M13 (leverans 2026-12-18).
   Skärmarna är ett skinn ovanpå den riktiga biljetten. All kryptering, alla länkar, kopieringen,
   delningen och återkallelsen körs av produktionens egna element: skinnet klickar på dem och läser
   deras tillstånd. Ingenting i create.ts, revoke.ts, client.mjs eller protocol.mjs ändras härifrån.

   Koordinatsystemet är prototypens: allt ritas i designrutan 853 x 1844 och räknas om per skärm med
   kartan nedan (oförändrad från prototypens js/karta.js). */
import './mobile-1812.css';
import {Motion, TTL, type Del} from './mobile-1812-motion';

type Karta = {W: number; H: number; L: number; R: number; dx: number; rem: number[][]};
const KARTA: Record<string, Karta> = {
  M07: {W: 936, H: 1587, L: 46, R: 810, dx: 41, rem: [[0, 19], [222, 246], [396, 406], [540, 570], [884, 936], [1048, 1056], [1075, 1085], [1262, 1276], [1295, 1309], [1402, 1424], [1636, 1653], [1807, 1844]]},
  M08: {W: 853, H: 1446, L: 0, R: 853, dx: 0, rem: [[1085, 1844]]},
  M09: {W: 853, H: 1446, L: 0, R: 853, dx: 0, rem: [[935, 1844]]},
  M10: {W: 976, H: 1654, L: 45, R: 808, dx: 61, rem: [[0, 19], [222, 246], [398, 420], [1426, 1442], [1735, 1844]]},
  M11: {W: 1008, H: 1709, L: 30, R: 818, dx: 77, rem: [[0, 8], [248, 272], [842, 866], [1765, 1844]]},
  M13: {W: 856, H: 1451, L: 45, R: 808, dx: 1, rem: [[0, 19], [222, 246], [398, 408], [600, 648], [880, 935], [1064, 1094], [1178, 1240], [1404, 1440], [1735, 1844]]},
};
const mapY = (k: string, y: number): number => {
  const m = KARTA[k]; let off = 0;
  for (const [a, b] of m.rem) {if (y >= b) off += b - a; else if (y > a) return a - off; else break;}
  return y - off;
};
const mapX = (k: string, x: number): number => {
  const m = KARTA[k];
  if (x < m.L) return x;
  if (x >= m.R) return x + (m.W - 853);
  return x + m.dx;
};
const num = (st: string, key: string): number | null => {
  const r = new RegExp('(?:^|;)\\s*' + key + '\\s*:\\s*(-?[\\d.]+)px').exec(st);
  return r ? parseFloat(r[1]) : null;
};
function mapStyle(k: string, st: string): string {
  const l = num(st, 'left'), t = num(st, 'top');
  if (l === null && t === null) return st;
  const w = num(st, 'width') || 0, h = num(st, 'height') || 0;
  let out = st;
  if (l !== null) {const cx = l + w / 2, nl = l + (mapX(k, cx) - cx); out = out.replace(/((?:^|;)\s*left\s*:\s*)(-?[\d.]+)px/, (_m, p: string) => p + (Math.round(nl * 100) / 100) + 'px');}
  if (t !== null) {const cy = t + h / 2, nt = t + (mapY(k, cy) - cy); out = out.replace(/((?:^|;)\s*top\s*:\s*)(-?[\d.]+)px/, (_m, p: string) => p + (Math.round(nt * 100) / 100) + 'px');}
  return out;
}
/* klickytor: övre och nedre kant räknas om var för sig */
function mapBox(k: string, box: number[]): number[] {
  const [x, y, w, h] = box;
  const cx = x + w / 2, nx = x + (mapX(k, cx) - cx);
  const y0 = mapY(k, y), y1 = mapY(k, y + h);
  return [nx, y0, w, Math.max(8, y1 - y0)];
}

type Yta = {namn: string; ruta: number[]; etikett: string; markor?: string};
type Lista = {namn: string; notis?: boolean; omslag?: string};
type Skarm = {id: string; titel: string; listor: Lista[]; ytor: Yta[]};

const IKON_RUTOR = [[74, 710, 110, 112], [223, 710, 108, 111], [370, 711, 110, 111], [518, 712, 109, 110], [666, 712, 109, 111], [75, 845, 107, 106], [223, 848, 109, 100], [369, 849, 113, 97], [519, 846, 106, 107], [664, 844, 111, 108], [72, 990, 115, 93], [223, 981, 110, 110], [370, 976, 111, 116], [518, 988, 111, 101], [667, 974, 106, 118], [75, 1119, 109, 119], [222, 1118, 111, 117], [370, 1119, 110, 112], [517, 1119, 111, 111], [666, 1119, 112, 118]];
/* Delningsikonerna i bilden, rad för rad, med produktionens egna data-service-namn i share.ts. */
const IKON_TJANST = ['sms', 'whatsapp', 'messenger', 'snapchat', 'instagram', 'signal', 'telegram', 'discord', 'tiktok', 'teams', 'gmail', 'outlook', 'slack', 'email', 'share', 'applemessages', 'protonmail', 'linkedin', 'x', 'viber'];
const IKON_NAMN = ['SMS', 'WhatsApp', 'Messenger', 'Snapchat', 'Instagram', 'Signal', 'Telegram', 'Discord', 'TikTok', 'Microsoft Teams', 'Gmail', 'Outlook', 'Slack', 'E-post', 'Dela', 'iMessage', 'Proton Mail', 'LinkedIn', 'X', 'Viber'];

const SKARMAR: Record<string, Skarm> = {
  M07: {
    id: 'M07', titel: 'Ny anteckning',
    listor: [{namn: 'm7logo'}, {namn: 'm7logoCh'}, {namn: 'm7layers'}, {namn: 'm7chars'}, {namn: 'm7notis', notis: true}],
    ytor: [
      {namn: 'm7ny', ruta: [486, 254, 150, 130], etikett: 'Ny anteckning'},
      {namn: 'm7meny', ruta: [636, 254, 165, 130], etikett: 'Meny'},
      {namn: 'm7fld', ruta: [80, 560, 690, 360], etikett: 'Skriv din anteckning', markor: 'text'},
      {namn: 'm7c0', ruta: [62, 1155, 172, 86], etikett: 'Giltig i 1 timme'},
      {namn: 'm7c1', ruta: [246, 1154, 192, 86], etikett: 'Giltig i 24 timmar'},
      {namn: 'm7c2', ruta: [449, 1155, 170, 86], etikett: 'Giltig i 7 dagar'},
      {namn: 'm7c3', ruta: [633, 1155, 166, 86], etikett: 'Giltig i 30 dagar'},
      {namn: 'm7chk', ruta: [60, 1315, 430, 75], etikett: 'Lösenordsskydda'},
      {namn: 'm7go', ruta: [51, 1437, 752, 140], etikett: 'Skapa engångslänk'},
    ],
  },
  M08: {
    id: 'M08', titel: 'Ny anteckning, skrivläge',
    listor: [{namn: 'm8layers'}],
    ytor: [
      {namn: 'm8x', ruta: [47, 154, 86, 88], etikett: 'Avbryt och töm anteckningen'},
      {namn: 'm8klar', ruta: [632, 145, 185, 102], etikett: 'Klar'},
    ],
  },
  M09: {
    id: 'M09', titel: 'Lösenord',
    listor: [{namn: 'm9layers'}],
    ytor: [
      {namn: 'm9x', ruta: [68, 407, 89, 93], etikett: 'Avbryt lösenordsskydd'},
      {namn: 'm9klar', ruta: [626, 407, 163, 93], etikett: 'Klar'},
      {namn: 'm9visa', ruta: [640, 656, 110, 67], etikett: 'Visa lösenordet'},
    ],
  },
  M10: {
    id: 'M10', titel: 'Engångslänken är klar',
    listor: [{namn: 'm10logo'}, {namn: 'm10logoCh'}, {namn: 'm10layers'}, {namn: 'm10chars'}],
    ytor: [
      {namn: 'm10ny', ruta: [486, 254, 150, 130], etikett: 'Ny anteckning'},
      {namn: 'm10meny', ruta: [636, 254, 165, 130], etikett: 'Meny'},
      {namn: 'm10go', ruta: [52, 1276, 596, 132], etikett: 'Ny anteckning'},
      {namn: 'm10rev', ruta: [666, 1276, 132, 132], etikett: 'Kopiera återkallelselänken'},
      ...IKON_RUTOR.map((ruta, i) => ({namn: 'm10ik' + i, ruta, etikett: 'Dela länken med ' + IKON_NAMN[i]})),
    ],
  },
  M11: {
    id: 'M11', titel: 'Återkalla anteckning',
    listor: [
      {namn: 'm11logo', omslag: 'position:absolute;left:0;top:0;width:0;height:0;transform:translate(1px,23px);pointer-events:none'},
      {namn: 'm11logoCh', omslag: 'position:absolute;left:0;top:0;width:0;height:0;transform:translate(1px,23px);pointer-events:none'},
      {namn: 'm11layers'}, {namn: 'm11notis', notis: true},
    ],
    ytor: [
      {namn: 'm11ny', ruta: [490, 282, 134, 118], etikett: 'Ny anteckning'},
      {namn: 'm11meny', ruta: [633, 281, 164, 119], etikett: 'Meny'},
      {namn: 'm11ja', ruta: [46, 877, 764, 134], etikett: 'Ja, återkalla anteckning'},
      {namn: 'm11avb', ruta: [49, 1041, 250, 85], etikett: 'Avbryt'},
      {namn: 'm11mer', ruta: [323, 1041, 356, 85], etikett: 'Mer information om säkerheten'},
    ],
  },
  M13: {
    id: 'M13', titel: 'Återkallelse bekräftad',
    listor: [{namn: 'm13logo'}, {namn: 'm13logoCh'}, {namn: 'm13parts'}, {namn: 'm13layers'}],
    ytor: [
      {namn: 'm13ny', ruta: [486, 254, 150, 130], etikett: 'Ny anteckning'},
      {namn: 'm13meny', ruta: [636, 254, 165, 130], etikett: 'Meny'},
      {namn: 'm13kort', ruta: [80, 640, 112, 112], etikett: 'Visa knappen igen'},
      {namn: 'm13bock', ruta: [269, 640, 112, 112], etikett: 'Rita bocken igen'},
      {namn: 'm13go', ruta: [48, 1134, 758, 152], etikett: 'Skapa ny anteckning'},
    ],
  },
};

/* Menykortet: samma kort och samma rader som startsidans mobilvy (mobile-1218). */
const MENY_LANKAR: Array<[string, string]> = [
  ['Så fungerar det', '/sa-fungerar-det'], ['Integritet', '/integritet'],
  ['Säkerhet', '/sakerhet'], ['Frågor', '/fragor'], ['Hem', '/'],
];

const el = (tag: string, cls?: string): HTMLElement => {const e = document.createElement(tag); if (cls) e.className = cls; return e;};
const hitta = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;

type Byggd = {sk: Skarm; sektion: HTMLElement; ram: HTMLElement; scen: HTMLElement; listor: Array<{def: Lista; box: HTMLElement; noder: HTMLElement[]}>; meny: HTMLElement};

/* Typsnittet till giltighetstiderna. Laddas härifrån så att adressen till /landing/assets/
   står kvar ordagrant och inte skrivs om av byggverktyget. */
function laddaTypsnitt(): void {
  const F = (globalThis as {FontFace?: typeof FontFace}).FontFace;
  if (!F || !document.fonts) return;
  try {
    const f = new F('Source Sans 3', 'url(/landing/assets/fonts/SourceSans3-800.woff2) format("woff2")', {weight: '800', style: 'normal', display: 'swap'});
    document.fonts.add(f);
    void f.load().catch(() => undefined);
  } catch {/* typsnittet är en förbättring, inte ett krav */}
}

export function mountMobile1812(lage: 'create' | 'revoke'): void {
  const html = document.documentElement;
  if (hitta('rn-m1812')) return;
  const appRot = hitta('app');
  if (!appRot) return;
  const app: HTMLElement = appRot;

  /* De riktiga elementen. Saknas något monteras ingenting: den vanliga sidan blir kvar. */
  const P = {
    text: hitta<HTMLTextAreaElement>('text'), pw: hitta<HTMLInputElement>('pw'),
    skydd: hitta<HTMLInputElement>('protected'), ttl: hitta<HTMLSelectElement>('ttl'),
    skapa: hitta<HTMLButtonElement>('create'), nyNot: hitta<HTMLButtonElement>('new-note'),
    sammanfattning: hitta('created-summary'), resultat: hitta('result'),
    kopieraRev: hitta<HTMLButtonElement>('copy-revoke'), felText: hitta('field-error'),
    status: hitta('status'), aterkalla: hitta<HTMLButtonElement>('revoke'), nasta: hitta<HTMLAnchorElement>('revoke-next'),
    arbete: document.querySelector<HTMLElement>('.work'),
  };
  if (lage === 'create' && (!P.text || !P.pw || !P.skydd || !P.ttl || !P.skapa || !P.nyNot || !P.sammanfattning || !P.resultat || !P.kopieraRev)) return;
  if (lage === 'revoke' && (!P.aterkalla || !P.nasta || !P.arbete)) return;

  laddaTypsnitt();
  const ORDNING = lage === 'create' ? ['M07', 'M08', 'M09', 'M10'] : ['M11', 'M13'];
  const motion = new Motion();
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const mq = matchMedia('(max-width: 800px) and (orientation: portrait)');
  motion.reduced = rm.matches;

  const rot = el('div');
  rot.id = 'rn-m1812';
  rot.setAttribute('aria-label', 'Rabbit/Notes');
  let aktiv = false, redo = false, visad = ORDNING[0], raf = 0;
  /* De riktiga fältens ursprungliga plats, så att datorvyn får tillbaka dem. */
  const hemText = P.text?.parentElement ?? null, hemPw = P.pw?.parentElement ?? null;

  /* ---------- skärmarnas uppbyggnad ---------- */
  const byggda: Byggd[] = ORDNING.map((id) => {
    const sk = SKARMAR[id], m = KARTA[id];
    const sektion = el('section', 'rn-m-skarm');
    sektion.setAttribute('aria-label', sk.titel);
    const ram = el('div', 'rn-m-ram'), scen = el('div', 'rn-m-scen');
    scen.style.width = m.W + 'px';
    scen.style.height = m.H + 'px';
    const bas = document.createElement('img');
    bas.className = 'rn-m-bas';
    bas.src = `/landing/assets/mobile-1812/${id.toLowerCase()}.webp`;
    bas.alt = '';
    bas.draggable = false;
    bas.decoding = 'async';
    bas.style.width = m.W + 'px';
    bas.style.height = m.H + 'px';
    scen.append(bas);
    const listor = sk.listor.map((def) => {
      let host: HTMLElement = scen;
      if (def.omslag) {host = el('div'); host.style.cssText = def.omslag; scen.append(host);}
      const box = el('div');
      box.style.display = 'contents';
      host.append(box);
      return {def, box, noder: [] as HTMLElement[]};
    });
    for (const y of sk.ytor) {
      const knapp = document.createElement('button');
      knapp.type = 'button';
      knapp.className = 'rn-m-yta';
      knapp.dataset.namn = y.namn;
      const [x, yy, w, h] = mapBox(id, y.ruta);
      knapp.style.cssText = `left:${x}px;top:${yy}px;width:${w}px;height:${h}px;cursor:${y.markor || 'pointer'}`;
      const sr = el('span', 'rn-m-sr');
      sr.textContent = y.etikett;
      knapp.append(sr);
      knapp.setAttribute('aria-label', y.etikett);
      knapp.addEventListener('click', (e) => {e.preventDefault(); handla(y.namn);});
      scen.append(knapp);
    }
    /* menykortet, i skärmens egen skala */
    const k = m.W / 853;
    const meny = el('nav', 'rn-m-meny');
    meny.hidden = true;
    meny.setAttribute('aria-label', 'Huvudnavigation');
    const kort = el('div', 'rn-m-meny-kort');
    kort.style.cssText = `left:0;top:${mapY(id, 392)}px;width:${m.W}px;height:${Math.round(901 * k)}px;background-image:url("/landing/assets/mobile-1218/s01-menykort.webp")`;
    MENY_LANKAR.forEach(([namn, href], i) => {
      const a = document.createElement('a');
      a.className = 'rn-m-yta';
      a.href = href;
      a.style.cssText = `left:${65 * k}px;top:${(58 + 99 * i) * k}px;width:${650 * k}px;height:${88 * k}px`;
      a.setAttribute('aria-label', namn);
      const sr = el('span', 'rn-m-sr'); sr.textContent = namn; a.append(sr);
      kort.append(a);
    });
    const temaRad: Array<[string, number, number, () => void]> = [
      ['Ljust', 383, 190, () => {stangMeny();}],
      ['Mörkt', 590, 180, () => {stangMeny(); hitta('dark')?.click();}],
    ];
    temaRad.forEach(([namn, x, w, fn]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'rn-m-yta';
      b.style.cssText = `left:${x * k}px;top:${598 * k}px;width:${w * k}px;height:${85 * k}px`;
      b.setAttribute('aria-label', namn);
      const sr = el('span', 'rn-m-sr'); sr.textContent = namn; b.append(sr);
      b.addEventListener('click', (e) => {e.preventDefault(); fn();});
      kort.append(b);
    });
    const sv = document.createElement('button');
    sv.type = 'button'; sv.className = 'rn-m-yta';
    sv.style.cssText = `left:${485 * k}px;top:${706 * k}px;width:${151 * k}px;height:${82 * k}px`;
    sv.setAttribute('aria-label', 'Svenska');
    const svSr = el('span', 'rn-m-sr'); svSr.textContent = 'Svenska'; sv.append(svSr);
    sv.addEventListener('click', (e) => {e.preventDefault(); stangMeny();});
    kort.append(sv);
    const en = document.createElement('button');
    en.type = 'button'; en.className = 'rn-m-yta';
    en.style.cssText = `left:${644 * k}px;top:${706 * k}px;width:${154 * k}px;height:${82 * k}px`;
    en.setAttribute('aria-label', 'English');
    const enSr = el('span', 'rn-m-sr'); enSr.textContent = 'English'; en.append(enSr);
    en.addEventListener('click', (e) => {e.preventDefault(); stangMeny(); document.querySelector<HTMLElement>('[data-rn-lang="en"]')?.click();});
    kort.append(en);
    meny.append(kort);
    meny.addEventListener('click', (e) => {if (e.target === meny) stangMeny();});
    scen.append(meny);

    ram.append(scen);
    sektion.append(ram);
    rot.append(sektion);
    return {sk, sektion, ram, scen, listor, meny};
  });
  document.body.append(rot);

  const skarm = (id: string): Byggd => byggda[ORDNING.indexOf(id)];
  function stangMeny(): void {for (const b of byggda) b.meny.hidden = true;}
  function oppnaMeny(): void {stangMeny(); skarm(visad).meny.hidden = false;}

  function visa(id: string): void {
    if (!ORDNING.includes(id)) return;
    visad = id;
    stangMeny();
    byggda.forEach((b) => b.sektion.classList.toggle('is-on', b.sk.id === id));
    passa();
    rita();
  }
  function passa(): void {
    for (const b of byggda) {
      const w = b.ram.clientWidth;
      if (w) b.scen.style.transform = `scale(${w / KARTA[b.sk.id].W})`;
    }
  }

  /* ---------- koppling till de riktiga knapparna ---------- */
  const tryck = (id: string): void => {
    motion.pressed = id;
    if (navigator.vibrate) {try {navigator.vibrate(12);} catch {/* saknas */}}
    window.setTimeout(() => {if (motion.pressed === id) motion.pressed = ''; rita();}, 140);
  };
  const skrivTillbaka = (): void => {
    /* ger fälten tillbaka till biljetten */
    if (P.text && hemText && P.text.parentElement !== hemText) {hemText.append(P.text); P.text.className = ''; P.text.removeAttribute('style');}
    if (P.pw && hemPw && P.pw.parentElement !== hemPw) {hemPw.append(P.pw); P.pw.className = ''; P.pw.removeAttribute('style'); P.pw.type = 'password';}
  };
  const flyttaFalt = (): void => {
    if (lage !== 'create' || !P.text || !P.pw) return;
    const s8 = skarm('M08'), s9 = skarm('M09');
    if (P.text.parentElement !== s8.scen) {
      s8.scen.append(P.text);
      P.text.className = 'rn-m-falt';
      P.text.style.cssText = `position:absolute;left:${mapBox('M08', [108, 405, 640, 520])[0]}px;top:${mapY('M08', 405)}px;width:640px;height:520px;padding:0;margin:0;border:0;outline:none;resize:none;background:transparent;font:400 30px/53px 'DejaVu Sans Mono',Menlo,monospace;color:#171916;caret-color:#171916`;
    }
    if (P.pw.parentElement !== s9.scen) {
      s9.scen.append(P.pw);
      P.pw.className = 'rn-m-falt rn-m1812-mask';
      /* iOS föreslår starkt lösenord för type=password; i mobilvyn maskeras ett textfält i stället. */
      P.pw.type = 'text';
      P.pw.setAttribute('autocomplete', 'one-time-code');
      P.pw.setAttribute('autocapitalize', 'off');
      P.pw.setAttribute('autocorrect', 'off');
      P.pw.spellcheck = false;
      P.pw.hidden = false;
      P.pw.style.cssText = `position:absolute;left:${mapBox('M09', [132, 661, 495, 60])[0]}px;top:${mapY('M09', 661)}px;width:495px;height:60px;padding:0;margin:0;border:0;outline:none;background:transparent;font:400 32px/60px 'DejaVu Sans Mono',Menlo,monospace;letter-spacing:4px;color:#171916;caret-color:#171916`;
    }
  };

  function valjTtl(k: number): void {
    if (!P.ttl) return;
    motion.m7sel = k;
    const radio = document.querySelector<HTMLInputElement>(`input[name=validity][value="${TTL[k]}"]`);
    if (radio) {radio.checked = true; radio.dispatchEvent(new Event('change', {bubbles: true}));}
    P.ttl.value = TTL[k];
  }

  function handla(namn: string): void {
    if (namn.endsWith('meny')) {tryck(namn); oppnaMeny(); return;}
    tryck(namn);
    switch (namn) {
      /* ----- M07 ----- */
      case 'm7ny': nyAnteckning(); break;
      case 'm7fld': visa('M08'); P.text?.focus({preventScroll: true}); break;
      case 'm7c0': valjTtl(0); break;
      case 'm7c1': valjTtl(1); break;
      case 'm7c2': valjTtl(2); break;
      case 'm7c3': valjTtl(3); break;
      case 'm7chk': {
        if (!P.skydd) break;
        P.skydd.checked = !P.skydd.checked;
        P.skydd.dispatchEvent(new Event('change', {bubbles: true}));
        motion.m7check = P.skydd.checked;
        if (P.skydd.checked) {visa('M09'); P.pw?.focus({preventScroll: true});}
        else if (P.pw) {P.pw.value = ''; motion.m9on = false; motion.m9u = performance.now();}
        break;
      }
      case 'm7go': P.skapa?.click(); break;
      /* ----- M08 ----- */
      case 'm8x':
        if (P.text) {P.text.value = ''; P.text.dispatchEvent(new Event('input', {bubbles: true})); P.text.blur();}
        motion.m8f = false;
        if (motion.m8on) {motion.m8on = false; motion.m8u = performance.now();}
        motion.m7enc = 0;
        visa('M07');
        break;
      case 'm8klar':
        P.text?.blur();
        motion.m8f = false;
        visa('M07');
        if (!motion.m7check && P.text && P.text.value.length > 0) startaKryptering();
        break;
      /* ----- M09 ----- */
      case 'm9x':
        if (P.pw) {P.pw.value = ''; P.pw.blur();}
        if (P.skydd && P.skydd.checked) {P.skydd.checked = false; P.skydd.dispatchEvent(new Event('change', {bubbles: true}));}
        motion.m7check = false;
        motion.m9f = false;
        if (motion.m9on) {motion.m9on = false; motion.m9u = performance.now();}
        visa('M07');
        break;
      case 'm9klar':
        P.pw?.blur();
        motion.m9f = false;
        visa('M07');
        if (motion.m7check && P.text && P.text.value.length > 0) startaKryptering();
        break;
      case 'm9visa':
        if (P.pw) P.pw.classList.toggle('rn-m1812-mask');
        break;
      /* ----- M10 ----- */
      case 'm10ny': case 'm10go': nyAnteckning(); break;
      case 'm10rev': P.kopieraRev?.click(); break;
      /* ----- M11 ----- */
      case 'm11ny': location.href = '/create'; break;
      case 'm11ja': P.aterkalla?.click(); break;
      case 'm11avb': location.href = '/'; break;
      case 'm11mer': location.href = '/sakerhet'; break;
      /* ----- M13 ----- */
      case 'm13ny': location.href = '/create'; break;
      case 'm13go': location.href = '/create'; break;
      case 'm13kort': motion.m13clk += 1; motion.m13clkT = performance.now() - (motion.m13t0 || motion.t0); break;
      case 'm13bock': motion.m13bk += 1; motion.m13bkT = performance.now() - (motion.m13t0 || motion.t0); break;
      default:
        if (namn.startsWith('m10ik')) {
          const i = Number(namn.slice(5));
          document.querySelector<HTMLButtonElement>(`#rn-share-row [data-service="${IKON_TJANST[i]}"]`)?.click();
        }
    }
    rita();
  }

  function startaKryptering(): void {
    motion.m7enc = performance.now();
    motion.m7seed = (Math.random() * 1e9) | 0;
  }
  function nyAnteckning(): void {
    P.nyNot?.click();
    motion.m7enc = 0;
    motion.m7check = false;
    motion.m7sel = 1;
    motion.m8on = false; motion.m8u = 0; motion.m8f = false;
    motion.m9on = false; motion.m9u = 0; motion.m9f = false;
    motion.m7notis = '';
    visa('M07');
  }

  /* fältens egna händelser: det gröna strecket och markören */
  if (P.text) {
    P.text.addEventListener('focus', () => {motion.m8f = true;});
    P.text.addEventListener('blur', () => {motion.m8f = false;});
    P.text.addEventListener('input', () => {
      const har = P.text!.value.length > 0;
      if (har !== motion.m8on) {motion.m8on = har; motion.m8u = performance.now();}
    });
  }
  if (P.pw) {
    P.pw.addEventListener('focus', () => {motion.m9f = true;});
    P.pw.addEventListener('blur', () => {motion.m9f = false;});
    P.pw.addEventListener('input', () => {
      const har = P.pw!.value.length > 0;
      if (har !== motion.m9on) {motion.m9on = har; motion.m9u = performance.now();}
    });
  }

  /* ---------- bevakning av den riktiga sidans tillstånd ---------- */
  function lasTillstand(): void {
    if (!aktiv) return;
    if (lage === 'create') {
      if (P.ttl) {const i = TTL.indexOf(P.ttl.value as typeof TTL[number]); if (i >= 0) motion.m7sel = i;}
      if (P.skydd) motion.m7check = P.skydd.checked;
      const klar = !!P.sammanfattning && !P.sammanfattning.hidden;
      if (klar && visad !== 'M10') {motion.m10t0 = performance.now(); motion.m10sel = motion.m7sel; visa('M10');}
      if (!klar && visad === 'M10') visa('M07');
      /* produktionens egna meddelanden visas som de är */
      const fel = P.felText && !P.felText.hidden ? (P.felText.textContent ?? '') : '';
      const st = P.arbete?.dataset.state ?? '';
      const trasigt = ['create_failed', 'copy_failed', 'unsupported_crypto'].includes(st);
      motion.m7notis = klar ? '' : (fel || (trasigt ? (P.status?.textContent ?? '') : ''));
    } else {
      const st = P.arbete?.dataset.state ?? '';
      if (st === 'confirmed' && visad !== 'M13') {motion.m13t0 = performance.now(); visa('M13');}
      motion.m11notis = ['invalid_revoke_link', 'unsupported_crypto', 'unconfirmed'].includes(st) ? (P.status?.textContent ?? '') : '';
      const ja = skarm('M11').scen.querySelector<HTMLButtonElement>('[data-namn="m11ja"]');
      if (ja) ja.disabled = !!P.aterkalla?.disabled;
    }
  }

  /* ---------- ritning ---------- */
  function sync(lista: {def: Lista; box: HTMLElement; noder: HTMLElement[]}, items: Del[], id: string): void {
    const {def, box, noder} = lista;
    while (noder.length < items.length) {const n = el('div', def.notis ? 'rn-m-notis' : undefined); box.append(n); noder.push(n);}
    while (noder.length > items.length) {const n = noder.pop(); if (n) box.removeChild(n);}
    items.forEach((it, i) => {
      const n = noder[i] as HTMLElement & {__st?: string; __tx?: string};
      const st = mapStyle(id, it.s);
      if (n.__st !== st) {n.style.cssText = st; n.__st = st;}
      const tx = it.t ?? '';
      if (n.__tx !== tx) {n.textContent = tx; n.__tx = tx;}
    });
  }
  function rita(): void {
    if (!aktiv) return;
    const v = motion.renderVals() as unknown as Record<string, Del[]>;
    const b = skarm(visad);
    for (const l of b.listor) sync(l, v[l.def.namn] ?? [], b.sk.id);
  }
  function slinga(): void {
    if (!aktiv) return;
    if (!document.hidden) {lasTillstand(); rita();}
    raf = requestAnimationFrame(slinga);
  }

  /* ---------- på och av ---------- */
  function satt(on: boolean): void {
    if (on === aktiv) return;
    aktiv = on;
    html.classList.toggle('rn-m1812-on', on);
    if (on) {
      app.inert = true;
      flyttaFalt();
      motion.t0 = performance.now();
      if (lage === 'revoke') motion.m13t0 = 0;
      visa(ORDNING[0]);
      lasTillstand();
      passa();
      rita();
      if (!rm.matches) raf = requestAnimationFrame(slinga);
    } else {
      app.inert = false;
      cancelAnimationFrame(raf);
      stangMeny();
      skrivTillbaka();
    }
    /* create-mobile.ts läser om sitt läge på resize och stänger av sig när skinnet är på */
    window.dispatchEvent(new Event('resize'));
  }
  function synka(): void {
    satt(redo && mq.matches && html.lang === 'sv' && html.classList.contains('light'));
  }

  mq.addEventListener('change', synka);
  rm.addEventListener('change', () => {motion.reduced = rm.matches; rita();});
  new MutationObserver(synka).observe(html, {attributes: true, attributeFilter: ['class', 'lang']});
  window.addEventListener('resize', passa);
  window.visualViewport?.addEventListener('resize', passa);
  window.addEventListener('orientationchange', () => window.setTimeout(passa, 200));
  document.fonts?.ready.then(() => {passa(); rita();}).catch(() => undefined);

  /* Den vanliga sidan göms först när allt bildmaterial finns. Misslyckas en bild blir den kvar. */
  const bilder = Array.from(rot.querySelectorAll('img.rn-m-bas')) as HTMLImageElement[];
  Promise.all(bilder.map((i) => i.decode())).then(() => {redo = true; synka();}).catch(() => undefined);
}
