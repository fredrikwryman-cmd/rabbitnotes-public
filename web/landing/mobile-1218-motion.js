/* Rabbit/Notes: adapted first-five screen motion from approved prototype, 2026-12-18; first-party only. */
/* 2026-12-18: skarm 01-05 ar nu de levererade scenerna i 853 x 1447 (designfil 1797585632-b480). */
(()=>{'use strict';
const IMG = '/landing/assets/mobile-1218/pasted-1797214986662-0.webp';
const cl = (x) => Math.max(0, Math.min(1, x));
const L = (x, y, w, h) => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url("${IMG}") ${-x}px ${-y}px / 853px 1844px no-repeat;`;
// rader som skrivs in: x, y, bredd, höjd, antal tecken, start ms, ms per tecken
const TYPE = [
  { id: 't1', x: 48, y: 444, w: 604, h: 96, n: 14, t0: 300, ms: 75 },
  { id: 't2', x: 48, y: 538, w: 482, h: 96, n: 11, t0: 1450, ms: 75 },
];
class RNMobileMotion{constructor(reduced){this.reduced=reduced;this.t0=performance.now();this.state={pressed:'',menuOpen:false};}setState(p){Object.assign(this.state,p);} renderVals(){
    const t = this.reduced ? 10000 : performance.now() - this.t0, { pressed } = this.state;
    const press = (id) => (pressed === id ? 'transform:translate(4px,4px);' : '');
    const down = (id) => () => this.setState({ pressed: id });
    const layers = [], carets = [];
    for (const r of TYPE) {
      const k = Math.floor(cl((t - r.t0) / (r.n * r.ms)) * r.n + 1e-6), rev = Math.round(r.w * k / r.n);
      // skarm 01: rubriken skalad till 0,77 runt sin linje (t1 y 529, t2 y 636) och flyttad upp 24 resp. 48 px
      const TS = 0.77, TT = { t1: [85, -49], t2: [98, -73] }[r.id];
      layers.push({ style: L(r.x, r.y, r.w, r.h) + `clip-path:inset(0 ${r.w - rev}px 0 0);` + (TT ? `transform-origin:0 ${TT[0]}px;transform:scale(${TS});margin-top:${TT[1]}px;` : '') });
      const typing = t >= r.t0 && t < r.t0 + r.n * r.ms + 250;
      if (typing && Math.floor(t / 260) % 2 === 0) {
        if (TT) { const ly = r.y + TT[0]; carets.push(`position:absolute;left:${r.x + (rev + 2) * TS}px;top:${ly + (r.y + r.h * 0.18 - ly) * TS + TT[1]}px;width:4px;height:${r.h * 0.64 * TS}px;background:#171916`); }
        else carets.push(`position:absolute;left:${r.x + rev + 2}px;top:${r.y + r.h * 0.18}px;width:4px;height:${r.h * 0.64}px;background:#171916`);
      }
    }
    // loggan: intro som i inspelningen (kaninen kikar upp bakom en grön linje, ordmärket avkrypteras, laptopen glider upp, studs och lutning), sedan viloläget
    const logoAt = (t) => { const layers = [], logoChars = [];
    const LG = '/landing/assets/mobile-1218/logo-cut.webp', LB = [148, 177, 203, 232, 260, 270, 287, 307, 340, 366, 386, 413, 437];
    const CUT = (x, y, w, h, bx, by, extra) => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url("${LG}") ${-bx}px ${-by}px / 853px 1844px no-repeat;pointer-events:none;` + (extra || '');
    // ordmärket: 10 % större i vila, centrerat mellan kaninen (högerkant 120) och Ny-knappen (vänsterkant 492)
    // ordmärkets mitt (292) flyttas till mitten mellan kaninen (121) och Ny (492) = 306,5, och 10 px ned mot linjen
    const S0 = 1.1, WC = 292, DX = 14.5, DY = 10, SC = (cx, cy, s) => `translate(${(cx - WC) * (s - 1) + DX}px,${(cy - 315) * (s - 1) + DY}px) scale(${s})`;
    const LAB = '9AFX#*+012=<>%&BC34', lrnd = (i) => LAB[((Math.imul(i + 11, 2654435761) ^ Math.imul(Math.floor(t / 55) + 5, 40503)) >>> 0) % LAB.length];
    if (t < 2450) {
      const rise = 1 - Math.pow(1 - cl(t / 540), 2), d = 68 * (1 - rise);
      const lap = cl((t - 540) / 160), le = 1 - Math.pow(1 - lap, 3), bp = cl((t - 750) / 550);
      // förstoringen: växer till 1,3 och snurrar samtidigt ett helt varv, landar sedan med lutning höger och vänster
      const ga = cl((t - 750) / 320), ge = 1 - Math.pow(1 - ga, 3), gb = cl((t - 1070) / 430);
      const sc = t < 1070 ? 1 + 0.3 * ge : 1 + 0.3 * Math.pow(1 - gb, 2), rot = t < 1070 ? 360 * ge : 8 * Math.sin(gb * Math.PI * 2) * (1 - gb);
      const tf = (oy) => `transform-origin:38px ${oy}px;transform:rotate(${rot}deg) scale(${sc});`;
      layers.push({ style: CUT(50, 252, 85, 78, 50, 252 - d, tf(62)) });
      if (lap < 1) layers.push({ style: `position:absolute;left:56px;top:329px;width:66px;height:3px;border-radius:2px;background:#32E642;pointer-events:none;opacity:${1 - lap}` });
      if (t >= 540) { const off = 40 * (1 - le); layers.push({ style: CUT(50, 328 + off, 85, 44, 50, 328, tf(314 - 328 - off) + `opacity:${le}`) }); }
      for (let i = 0; i < 12; i++) { const x = LB[i], w = LB[i + 1] - x, land = 200 + i * 50;
        // samtidigt som kaninen snurrar: varje bokstav gör en volt framåt och förstoras, i en våg från vänster
        const vp = cl((t - 1500 - i * 40) / 450), ve = vp < 0.5 ? 4 * vp * vp * vp : 1 - Math.pow(-2 * vp + 2, 3) / 2, vs = 1 + 0.05 * Math.sin(vp * Math.PI);
        // hela ordmärket förstoras samtidigt som kaninen, från vänsterkanten
        const wa = cl((t - 1500) / 320), wb = cl((t - 1820) / 430), wsc = S0 * (t < 1820 ? 1 + 0.11 * (1 - Math.pow(1 - wa, 3)) : 1 + 0.11 * Math.pow(1 - wb, 2));
        // förstoringen utgår från ordmärkets mitt så att det ryms mellan kaninen och Ny-knappen
        const gx = (x + w / 2 - WC) * (wsc - 1) + DX, gy = (313 - 315) * (wsc - 1) + DY;
        const vt = vp > 0 && vp < 1 ? ` perspective(260px) rotateX(${-360 * ve}deg) scale(${vs})` : '';
        if (t >= land) layers.push({ style: CUT(x, 282, w, 62, x, 282, `transform:translate(${gx}px,${gy}px) scale(${wsc})${vt};transform-origin:50% 50%;`) });
        else logoChars.push({ ch: lrnd(i), s: `position:absolute;left:${x}px;top:288px;width:${w}px;height:52px;display:flex;align-items:center;justify-content:center;font:400 44px/1 'DejaVu Sans Mono',Menlo,monospace;color:#7FE38A;pointer-events:none;transform:${SC(x + w / 2, 314, S0)}` }); }
    } else {
      const t2 = t - 2450, lp = (t2 % 4000) / 4000, tilt = lp < 0.2 ? 7 * Math.sin(lp / 0.2 * Math.PI * 2) * (1 - lp / 0.2) : 0;
      // två små skutt i takt med att ordmärket glider isär
      const hq = (t2 % 3900) / 3900, hs = hq >= 0.4 && hq < 0.46 ? Math.sin((hq - 0.4) / 0.06 * Math.PI) : hq >= 0.5 && hq < 0.56 ? Math.sin((hq - 0.5) / 0.06 * Math.PI) : 0;
      layers.push({ style: CUT(50, 252, 85, 122, 50, 252, `transform:rotate(${tilt}deg) scale(${1 + 0.05 * hs},${1 - 0.1 * hs});transform-origin:50% 100%`) });
      // ordmärket som i klippet (Snittet, 3,9 s): snedstrecket faller och studsar upp, sedan glider Rabbit och Notes isär, håller och glider ihop igen
      const BZ = (x1, y1, x2, y2) => (s) => { s = cl(s); let u = s; for (let i = 0; i < 8; i++) { const xx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - s, dd = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2); if (Math.abs(xx) < 1e-5 || !dd) break; u -= xx / dd; } u = cl(u); return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u; };
      const eL = BZ(0.2, 0.8, 0.2, 1.15), eS = BZ(0.5, 0, 0.2, 1), p = (t2 % 3900) / 3900, SD = 29, SP = 11;
      const sy = p < 0.38 ? 0 : p < 0.46 ? SD * eS((p - 0.38) / 0.08) : p < 0.52 ? SD * (1 - eS((p - 0.46) / 0.06)) : 0;
      const sx = p < 0.44 ? 0 : p < 0.52 ? SP * eL((p - 0.44) / 0.08) : p < 0.8 ? SP : p < 0.9 ? SP * (1 - eL((p - 0.8) / 0.1)) : 0;
      const WM = (f, dx, dy) => `position:absolute;left:138px;top:270px;width:310px;height:100px;background:url("/landing/assets/mobile-1218/${f.replace(".png", ".webp")}") -138px -270px / 853px 1844px no-repeat;pointer-events:none;transform:translate(${(293 - WC) * (S0 - 1) + DX + dx * S0}px,${(320 - 315) * (S0 - 1) + DY + dy * S0}px) scale(${S0})`;
      layers.push({ style: WM('wm-l.png', -sx, 0) }, { style: WM('wm-s.png', 0, sy) }, { style: WM('wm-r.png', sx, 0) });
    }
    return { layers, logoChars }; };
    const LG0 = logoAt(t); layers.push(...LG0.layers); const logoChars = LG0.logoChars;
    // knappar
    const sp2 = ((t + 1800) % 3600) / 3600, sx2 = -30 + sp2 * 160;
    layers.push({ style: L(486, 252, 145, 148) + 'cursor:pointer;' + press('ny'), down: down('ny'), shine: true,
      shineBox: 'position:absolute;left:11px;top:15px;width:114px;height:93px;border-radius:12px;overflow:hidden;pointer-events:none',
      shineBand: `position:absolute;top:0;bottom:0;left:${sx2}%;width:22%;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 100%)` });
    layers.push({ style: L(631, 252, 187, 148) + 'cursor:pointer;' + press('meny'), down: () => { this.menuAt = performance.now(); this.setState({ pressed: 'meny', menuOpen: true }); if (navigator.vibrate) navigator.vibrate(12); } });
    // menykortet rullar ned under Meny-knappen på 280 ms, samma som på startsidan för desktop
    const MS = 853 / 1011, mp = this.menuAt ? cl((performance.now() - this.menuAt) / 280) : 1, me = 1 - Math.pow(1 - mp, 3);
    const menuStyle = `position:absolute;left:0px;top:392px;width:${1011 * MS}px;height:${1068 * MS}px;background:url("/landing/assets/mobile-1218/s01-menykort.webp") 0 0 / 100% 100% no-repeat;clip-path:inset(0 0 ${(1 - me) * 100}% 0)`;
    const menuRows = [85, 200, 310, 420, 530].map((y) => `position:absolute;left:${80 * MS}px;top:${y * MS}px;width:${660 * MS}px;height:${105 * MS}px;cursor:pointer`);
    const menuClose = () => this.setState({ menuOpen: false });
    const sp = (t % 3600) / 3600, sx = -30 + sp * 160;
    layers.push({ style: L(30, 878, 804, 162) + 'cursor:pointer;' + press('skapa'), down: down('skapa'), shine: true,
      shineBox: 'position:absolute;left:14px;top:12px;width:762px;height:110px;border-radius:16px;overflow:hidden;pointer-events:none',
      shineBand: `position:absolute;top:0;bottom:0;left:${sx}%;width:22%;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 100%)` });
    // Så fungerar det: text är länk, pilarna guppar
    // samma stegvisa rörelse som pilarna på M04: tre steg om 6 px, 320 ms per steg
    const bob = (Math.floor(performance.now() / 320) % 3) * 6;
    // 3D-djup sett rakt uppifrån: tunn kant rakt nedåt plus mjuk skugga; vid tryck sänks texten och skuggan krymper
    const SH = (p) => `filter:drop-shadow(0 ${p ? 1 : 2}px 0 rgba(23,25,22,.35)) drop-shadow(0 ${p ? 2 : 6}px ${p ? 2 : 6}px rgba(23,25,22,${p ? 0.2 : 0.35}));`;
    const D3 = (src, x, y, w, h, p) => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url("${src}") ${-x}px ${-y}px / 853px 1844px no-repeat;pointer-events:none;` + SH(p);
    layers.push({ style: D3('/landing/assets/mobile-1218/hd-m02.webp', 172, 1286, 508, 78, pressed === 'how') + 'pointer-events:auto;cursor:pointer;' + press('how'), down: down('how') });
    layers.push({ style: D3('/landing/assets/mobile-1218/hd-m02.webp', 118, 1286, 54, 78, false) + `transform:translateY(${bob}px)` });
    layers.push({ style: D3('/landing/assets/mobile-1218/hd-m02.webp', 680, 1286, 56, 78, false) + `transform:translateY(${bob}px)` });
    const O = '/landing/assets/mobile-1218/g-m03-ovl.webp', now = performance.now(), m3 = this.m3t ? now - this.m3t : -1;
    const C = (x, y, w, h) => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url("${O}") ${-x}px ${-y}px / 853px 1844px no-repeat;pointer-events:none;`;
    const m3layers = [];
    // avrivning strax innan texten rullar in: start 650 ms efter trycket, 400 ms, delarna glider 10 px åt var sitt håll
    const m3e = m3 >= 650 ? 1 - Math.pow(1 - cl((m3 - 650) / 400), 3) : 0, m3dx = 10 * m3e, m3dxL = 10 * m3e, m3torn = m3 >= 650;
    const m3left = `position:absolute;left:0;top:-90px;width:853px;height:1844px;pointer-events:none;transform:translateX(${-m3dxL}px)`;
    const m3leftImg = `position:absolute;left:15px;top:350px;width:578px;height:843px;transform:translateX(${-m3dxL}px);filter:drop-shadow(2px 3px 3px rgba(0,0,0,.22))`;
    const m3stub = `position:absolute;left:593px;top:350px;width:247px;height:843px;transform:translateX(${m3dx}px);filter:drop-shadow(-2px 3px 3px rgba(0,0,0,.28))`;
    // pilarna vid rubriken Så fungerar det, samma gupp som på startsidan
    const AR = (sx, w, dx) => `position:absolute;left:${dx}px;top:238px;width:${w}px;height:78px;background:url("/landing/assets/mobile-1218/hd-m02.webp") ${-sx}px -1286px / 853px 1844px no-repeat;pointer-events:none;transform-origin:0 0;transform:translateY(${bob}px) scale(1.1);${SH(false)}`;
    const m3arrows = [AR(118, 54, 77), AR(680, 56, 714)];
    const wipe = (x, y, w, h, a, dur) => { const p = cl((m3 - a) / dur); if (m3 < 0 || p <= 0) return; m3layers.push(C(x, y, w, h) + `clip-path:inset(0 ${(1 - p) * 100}% 0 0)`); if (p < 1) m3layers.push(`position:absolute;left:${x + p * w - 26}px;top:${y}px;width:34px;height:${h}px;background:rgba(50,230,66,.45);pointer-events:none`); };
    wipe(79, 567, 419, 59, 220, 520);
    if (m3 >= 780) { const p = cl((m3 - 780) / 220), sc = p < 1 ? 0.5 + 0.6 * p - 0.1 * Math.sin(p * Math.PI) : 1; m3layers.push(C(300, 670, 58, 54) + `opacity:${Math.min(1, p * 2)};transform:scale(${sc})`); }
    const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    const rnd = (k, slot) => AB[((Math.imul(k + 7, 2654435761) ^ Math.imul(slot + 3, 40503)) >>> 0) % AB.length];
    const m3rows = []; let kk = 0;
    const roll = (lines, x, y0s, pitch, fs, col, start, perRow, perChar) => {
      const flat = lines.join('').length; let gi = 0;
      lines.forEach((txt, ri) => {
        const chars = []; const a0 = start + ri * perRow;
        for (let ci = 0; ci < txt.length; ci++, gi++, kk++) {
          const a = a0 + ci * perChar, set = a + 380; let c, st = 'display:inline-block;text-align:center;width:' + pitch + 'px;';
          if (m3 < a) { c = '\u00a0'; }
          else if (m3 < set) { c = rnd(kk, Math.floor(m3 / 55)); st += 'color:#1FAE33;'; }
          else { c = txt[ci]; const head = Math.floor((m3 - start - lines.length * perRow - 900) / 70) % (flat + 30); st += (head >= 0 && gi > head - 11 && gi <= head && m3 > start + lines.length * perRow + 900) ? 'color:#1FAE33;' : 'color:' + col + ';'; }
          chars.push({ c, style: st });
        }
        m3rows.push({ style: 'position:absolute;left:' + x + 'px;top:' + (y0s[ri] - 90) + 'px;white-space:pre;font:400 ' + fs + "px/1 'DejaVu Sans Mono',Menlo,Consolas,monospace;pointer-events:none", chars });
      });
    };
    if (m3 >= 0) {
      roll(['KLrJWOQKvvMtt4x/', 'fZMXTtcec9', 'A80gIR/tsF09KuOfEO', 'nbbkhwMOH'], 80 - m3dxL, [741, 796, 857, 914], 25, 40, '#4E4B45', 1050, 260, 22);
      roll(['US/BAUQwy', 'LFw5W74HU', 'q53BpH9z7', '4Rs70MEch', '01kctW/0m', 'SGg8ZEzdL', 'vVkgphEeS'], 618 + m3dx, [684, 737, 791, 844, 897, 951, 1004], 19.5, 30, '#8C887F', 1200, 170, 20);
    }
    const sp3 = ((t + 900) % 3600) / 3600;
    const m3btn = `position:absolute;left:${60 - m3dxL}px;top:871px;width:510px;height:259px;background:url("/landing/assets/mobile-1218/g-m03-knapp2.webp") 0 0 / 510px 259px no-repeat;cursor:pointer;transition:transform 70ms;` + (pressed === 'm3' ? 'transform:translate(5px,5px);filter:brightness(.96);' : '');
    const m3shine = `position:absolute;top:0;bottom:0;left:${-30 + sp3 * 160}%;width:22%;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 100%)`;
    const m3down = () => { this.m3t = performance.now(); this.setState({ pressed: 'm3' }); if (navigator.vibrate) navigator.vibrate(15); };
    const m4layers = [], step = Math.floor(now / 320) % 3;
    m4layers.push(D3('/landing/assets/mobile-1218/hd-m04.webp', 240, 328, 70, 58, false) + `transform:translateX(${step * 6}px) scale(0.9);margin-top:-38px;margin-left:15px`);
    m4layers.push(D3('/landing/assets/mobile-1218/hd-m04.webp', 495, 328, 70, 58, false) + `transform:translateX(${step * 6}px) scale(0.9);margin-top:-38px;margin-left:-10px`);
    const M4T = [['Skriv din anteckning och välj giltighetstid.', 470], ['Länken kopieras automatiskt när du skapar den. Copy/Paste.', 744], ['En öppning. Därefter är länken förbrukad.', 1021]];
    this.m4 = this.m4 || [0, 0, 0];
    const RECTS = [[36, 385, 778, 237], [36, 658, 778, 237], [36, 934, 778, 237]];
    const B4 = (sx, sy, w, h, dx, dy) => `position:absolute;left:${dx}px;top:${dy}px;width:${w}px;height:${h}px;background:url("/landing/assets/mobile-1218/g-m04-bas7.webp") ${-sx}px ${-sy}px / 853px 1447px no-repeat;pointer-events:none;`;
    const pk = pressed && pressed.indexOf('m4') === 0 ? +pressed[2] : -1;
    if (pk >= 0) { const [x, y, w, h] = RECTS[pk];
      m4layers.push(B4(x, y - 12, w + 8, 8, x, y - 2), B4(x - 12, y, 8, h + 8, x - 2, y), B4(x, y, w, h, x + 5, y + 5)); }
    // korttexten skrivs in som den krypterade anteckningen på M03: tomt, gröna slumptecken som rullar, sedan rätt tecken, och därefter en grön våg som löper genom texten
    const m4text = [];
    M4T.forEach(([txt, y], k) => { const st = this.m4[k]; if (!st) return; const m = now - st, off = k === pk ? 5 : 0;
      const flat = txt.replace(/ /g, '').length, endT = flat * 22 + 380 + 900;
      const head = m > endT ? Math.floor((m - endT) / 70) % (flat + 30) : -1; let gi = 0;
      const words = txt.split(' ').map((wd) => ({ chars: [...wd].map((c) => { const i = gi++, a = i * 22, set = a + 380; let col = 'transparent', r = '', rs = 'display:none';
        if (m >= a && m < set) { r = rnd(k * 1000 + i, Math.floor(m / 55)); rs = "position:absolute;left:50%;top:0;transform:translateX(-50%);color:#1FAE33;font-family:'DejaVu Sans Mono',Menlo,Consolas,monospace"; }
        else if (m >= set) col = head >= 0 && i > head - 11 && i <= head ? '#1FAE33' : '#171916';
        return { c, s: 'position:relative;color:' + col, r, rs }; }) }));
      m4text.push({ style: `position:absolute;left:${90 + off}px;top:${y + off}px;width:690px;display:flex;flex-wrap:wrap;column-gap:0.28em;font:400 38px/54px 'Noto Sans','Open Sans',sans-serif;pointer-events:none`, words });
    });
    const tap = (k) => () => { this.setState({ pressed: 'm4' + k }); if (navigator.vibrate) navigator.vibrate(12); if (!this.m4[k]) this.m4[k] = performance.now(); };
    // M05: pilarna rör sig mot rubriken, knappen trycks ned
    const O5 = '/landing/assets/mobile-1218/g-m05-bas10t.webp';
    const P5 = (sx, sy, w, h, dx, dy, extra) => `position:absolute;left:${dx}px;top:${dy - (dy >= 1436 ? 397 : dy >= 560 ? 161 : dy >= 321 ? 71 : 0)}px;width:${w}px;height:${h}px;background:url("${O5}") ${-sx}px ${-sy}px / 853px 1844px no-repeat;pointer-events:none;` + (extra || '');
    const m5layers = [
      P5(55, 452, 62, 54, 55, 398), P5(741, 452, 60, 54, 741, 398),
      D3('/landing/assets/mobile-1218/hd-m05.webp', 55, 398, 62, 54, false) + `transform:translateX(${bob}px);margin-top:-71px`,
      D3('/landing/assets/mobile-1218/hd-m05.webp', 741, 398, 60, 54, false) + `transform:translateX(${-bob}px);margin-top:-71px`,
    ];
    if (pressed === 'm5') m5layers.push(P5(72, 906, 712, 7, 70, 919), P5(56, 921, 8, 152, 68, 921), P5(70, 921, 703, 150, 75, 926));
    if (pressed === 'm5l') m5layers.push(P5(142, 343, 578, 58, 142, 393));
    m5layers.push(D3('/landing/assets/mobile-1218/hd-m05.webp', 140, 385, 585, 75, pressed === 'm5l') + 'margin-top:-71px;' + (pressed === 'm5l' ? 'transform:translate(4px,4px);' : ''));
    if (pressed === 'm5w') m5layers.push(P5(258, 1444, 340, 48, 258, 1492), P5(258, 1492, 340, 48, 262, 1496));
    const m5web = () => { this.setState({ pressed: 'm5w' }); if (navigator.vibrate) navigator.vibrate(12); };
    const m5link = () => { this.setState({ pressed: 'm5l' }); if (navigator.vibrate) navigator.vibrate(12); };
    const m5down = () => { this.setState({ pressed: 'm5' }); if (navigator.vibrate) navigator.vibrate(15); };
    // M06 Krypterat och anonymt: korten trycks ned och brödtexten skrivs in som på M04 (gröna slumptecken, sedan grön våg)
    const Y6 = [310.5, 531, 756.5, 977.5], R6 = [[36, 364, 778, 192], [36, 581, 778, 199], [36, 808, 778, 195], [36, 1028, 778, 197]];
    const M6T = ['Krypteras på din enhet innan den skickas.', 'Efter en öppning kan länken inte användas igen.', 'Gör en ännu inte öppnad anteckning otillgänglig.', 'Mottagaren öppnar länken utan konto.'];
    this.m6 = this.m6 || [0, 0, 0, 0];
    const B6 = (sx, sy, w, h, dx, dy) => `position:absolute;left:${dx}px;top:${dy}px;width:${w}px;height:${h}px;background:url("/landing/assets/mobile-1218/g-m06-bas9.webp") ${-sx}px ${-sy}px / 853px 1447px no-repeat;pointer-events:none;`;
    const m6layers = [], pk6 = pressed && pressed.indexOf('m6') === 0 ? +pressed[2] : -1;
    if (pk6 >= 0) { const [x, y, w, h] = R6[pk6]; m6layers.push(B6(x, y - 12, w + 8, 8, x, y - 2), B6(x - 12, y, 8, h + 8, x - 2, y), B6(x, y, w, h, x + 5, y + 5)); }
    // korttitlarna star mitt i kortet bredvid ikonen och byts mot brodtexten nar kortet trycks
    [[402, 39, 448.5], [619, 40, 669], [846, 38, 894.5], [1066, 39, 1115.5]].forEach(([ty, th, cy], k) => { if (this.m6[k]) return; const o = k === pk6 ? 5 : 0;
      m6layers.push(`position:absolute;left:${210 + o}px;top:${cy - th / 2 - 7 + o}px;width:561px;height:${th + 15}px;background:url("/landing/assets/mobile-1218/m06-titlar.webp") -236px ${-(ty - 7)}px / 853px 1447px no-repeat;pointer-events:none;transform-origin:0 50%;transform:scale(1.06);`); });
    const m6text = [];
    M6T.forEach((txt, k) => { const st = this.m6[k]; if (!st) return; const m = now - st, off = k === pk6 ? 5 : 0;
      const flat = txt.replace(/ /g, '').length, endT = flat * 22 + 380 + 900;
      const head = m > endT ? Math.floor((m - endT) / 70) % (flat + 30) : -1; let gi = 0;
      const words = txt.split(' ').map((wd) => ({ chars: [...wd].map((c) => { const i = gi++, a = i * 22, set = a + 380; let col = 'transparent', r = '', rs = 'display:none';
        if (m >= a && m < set) { r = rnd(k * 1000 + 500 + i, Math.floor(m / 55)); rs = "position:absolute;left:50%;top:0;transform:translateX(-50%);color:#1FAE33;font-family:'DejaVu Sans Mono',Menlo,Consolas,monospace"; }
        else if (m >= set) col = head >= 0 && i > head - 11 && i <= head ? '#1FAE33' : '#171916';
        return { c, s: 'position:relative;color:' + col, r, rs }; }) }));
      m6text.push({ style: `position:absolute;left:${212 + off}px;top:${Y6[k] + 90 + off}px;width:575px;display:flex;flex-wrap:wrap;column-gap:0.28em;font:600 36px/48px 'Noto Sans','Open Sans',sans-serif;pointer-events:none`, words });
    });
    // skarm 01: brodtexten och dess pappersremsa (y 640-842) ar borttagna; allt nedanfor flyttas upp 202 px
    for (const l of layers) { const m = /top:(-?[\d.]+)px/.exec(l.style); if (m && +m[1] >= 1251) l.style += ';margin-top:-397px'; else if (m && +m[1] >= 842) l.style += ';margin-top:-299px'; }
    const tap6 = (k) => () => { this.setState({ pressed: 'm6' + k }); if (navigator.vibrate) navigator.vibrate(12); if (!this.m6[k]) this.m6[k] = performance.now(); };
return {layers,carets,logoChars,menuStyle,menuRows,menuClose,m3arrows,m3left,m3leftImg,m3torn,m3stub,m3rows,m3layers,m3btn,m3shine,m3down,m4layers,m4text,m4tap1:tap(0),m4tap2:tap(1),m4tap3:tap(2),m6layers,m6text,m6tap1:tap6(0),m6tap2:tap6(1),m6tap3:tap6(2),m6tap4:tap6(3),m5layers:m5layers.concat(['position:absolute;left:510px;top:1641px;width:295px;height:52px;background:#5E5A52;mix-blend-mode:lighten;pointer-events:none','position:absolute;left:256px;top:1490px;width:348px;height:56px;background:#5E5A52;mix-blend-mode:lighten;pointer-events:none']),m5down,m5link,m5web};
}}
window.RNMobileMotion=RNMobileMotion;
})();
