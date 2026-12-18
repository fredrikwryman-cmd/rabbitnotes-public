/* Rabbit/Notes - rörelsen i mobilskärmarna M07, M08, M09, M10, M11 och M13.
   Uttagen ur den godkända prototypen (web/src/mobile-1812/js/app.js, leverans 2026-12-18).
   Uttrycken, tiderna och kurvorna är oförändrade. Bara två saker skiljer mot prototypen:
   bildadresserna pekar på /landing/assets/mobile-1812/ och giltighetstiderna kommer från
   produktionens egna fyra val (1 h, 24 h, 7 d, 30 d) i stället för prototypens 1 h/24 h/48 h/oändligt.
   Inget här rör kryptering, länkar eller kopiering. */

const A = '/landing/assets/mobile-1812/';
export const cl = (x: number): number => Math.max(0, Math.min(1, x));

/** En ritad del: style-sträng, och för teckenlager även texten. */
export type Del = {s: string; t?: string};

const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
const rnd = (k: number, slot: number): string =>
  AB[((Math.imul(k + 7, 2654435761) ^ Math.imul(slot + 3, 40503)) >>> 0) % AB.length];

/* Press-sprites: en bit ur hela designbilden, flyttad fyra pixlar ned och höger. */
const K = (src: string, x: number, y: number, w: number, h: number, dx: number, dy: number, ex?: string): string =>
  `position:absolute;left:${x + dx}px;top:${y + dy}px;width:${w}px;height:${h}px;` +
  `background:url("${A}${src}") ${-x}px ${-y}px / 853px 1844px no-repeat;pointer-events:none;` + (ex || '');

/* Giltighetstiderna: samma fyra värden som produktionen godtar, i samma ordning som biljettens val. */
export const TTL = ['1h', '24h', '7d', '30d'] as const;
export const TTL_ETIKETT = ['1 h', '24 h', '7 d', '30 d'];
/* Två färdiga pillerbredder ur prototypens bildmaterial: smal för tre tecken, bred för fyra. */
const PILLER = [
  {bild: 'm10-p-1h.webp', bredd: 120},
  {bild: 'm10-pill.webp', bredd: 136},
  {bild: 'm10-p-1h.webp', bredd: 120},
  {bild: 'm10-pill.webp', bredd: 136},
];

export type Vy = {
  m7layers: Del[]; m7chars: Del[]; m7notis: Del[];
  m8layers: Del[];
  m9layers: Del[];
  m10layers: Del[]; m10chars: Del[];
  m11layers: Del[]; m11chars: Del[]; m11notis: Del[];
  m13layers: Del[]; m13chars: Del[]; m13parts: Del[];
  m7logo: Del[]; m7logoCh: Del[];
  m10logo: Del[]; m10logoCh: Del[];
  m11logo: Del[]; m11logoCh: Del[];
  m13logo: Del[]; m13logoCh: Del[];
};

/* M13: delarnas plats, storlek och bildfil. Prototypens standardläge, utan flyttläget. */
const P13 = [
  {n: 'lbl1', x: 60, y: 496, w: 193, h: 38}, {n: 'lbl2', x: 60, y: 562, w: 221, h: 38},
  {n: 'code', x: 272, y: 475, w: 358, h: 78}, {n: 'chk', x: 302, y: 545, w: 69, h: 70},
  {n: 'kort', x: 80, y: 640, w: 112, h: 112}, {n: 'pil', x: 210, y: 678, w: 64, h: 36},
  {n: 'bock', x: 269, y: 640, w: 112, h: 112}, {n: 'rubrik', x: 58, y: 813, w: 717, h: 79},
  {n: 'streck', x: 72, y: 882, w: 359, h: 39}, {n: 'text', x: 60, y: 947, w: 718, h: 93},
  {n: 'knapp', x: 48, y: 1134, w: 758, h: 152},
];
const i13 = (n: string): number => P13.findIndex((p) => p.n === n);
const SRC13 = (n: string): string =>
  n === 'streck' ? `${A}m12-ul.svg` : n === 'kort' ? `${A}m13-p-rund.webp` : n === 'bock' ? `${A}m13-p-bock2.webp`
    : ['code', 'chk'].includes(n) ? `${A}m13-p-${n}0.webp` : `${A}m13-p-${n}.webp`;

export class Motion {
  reduced = false;
  pressed = '';
  t0 = performance.now();
  /* M07: valt giltighetsval, markerat fält, lösenordskryss och krypteringsvisningen */
  m7sel = 1;
  m7check = false;
  m7enc = 0;
  m7seed = 0;
  m7notis = '';
  /* M08 och M09: fokus och det gröna strecket under rubriken */
  m8f = false; m8on = false; m8u = 0;
  m9f = false; m9on = false; m9u = 0;
  /* M10 och M13: egna starttider så att animationerna kan spelas om */
  m10t0 = 0; m10sel = 1;
  m11notis = '';
  m13t0 = 0; m13clk = 0; m13clkT = -1e9; m13bk = 0; m13bkT = -1e9; m13kT = -1e9;
  private m10sch: number[] | null = null;
  private m10land: number[] | null = null;

  /* Loggan: prototypens intro (kaninen kikar upp, ordmärket avkrypteras, laptopen glider upp,
     studs och lutning) och därefter viloläget med de två skutten. */
  private logoAt(t: number): {layers: Del[]; chars: Del[]} {
    const layers: Del[] = [], chars: Del[] = [];
    const LG = `${A}logo-cut.webp`, LB = [148, 177, 203, 232, 260, 270, 287, 307, 340, 366, 386, 413, 437];
    const CUT = (x: number, y: number, w: number, h: number, bx: number, by: number, extra?: string): string =>
      `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url("${LG}") ${-bx}px ${-by}px / 853px 1844px no-repeat;pointer-events:none;` + (extra || '');
    const S0 = 1.1, WC = 292, DX = 14.5, DY = 10;
    const SC = (cx: number, cy: number, s: number): string =>
      `translate(${(cx - WC) * (s - 1) + DX}px,${(cy - 315) * (s - 1) + DY}px) scale(${s})`;
    const LAB = '9AFX#*+012=<>%&BC34';
    const lrnd = (i: number): string => LAB[((Math.imul(i + 11, 2654435761) ^ Math.imul(Math.floor(t / 55) + 5, 40503)) >>> 0) % LAB.length];
    if (t < 2450) {
      const rise = 1 - Math.pow(1 - cl(t / 540), 2), d = 68 * (1 - rise);
      const lap = cl((t - 540) / 160), le = 1 - Math.pow(1 - lap, 3);
      const ga = cl((t - 750) / 320), ge = 1 - Math.pow(1 - ga, 3), gb = cl((t - 1070) / 430);
      const sc = t < 1070 ? 1 + 0.3 * ge : 1 + 0.3 * Math.pow(1 - gb, 2);
      const rot = t < 1070 ? 360 * ge : 8 * Math.sin(gb * Math.PI * 2) * (1 - gb);
      const tf = (oy: number): string => `transform-origin:38px ${oy}px;transform:rotate(${rot}deg) scale(${sc});`;
      layers.push({s: CUT(50, 252, 85, 78, 50, 252 - d, tf(62))});
      if (lap < 1) layers.push({s: `position:absolute;left:56px;top:329px;width:66px;height:3px;border-radius:2px;background:#32E642;pointer-events:none;opacity:${1 - lap}`});
      if (t >= 540) {const off = 40 * (1 - le); layers.push({s: CUT(50, 328 + off, 85, 44, 50, 328, tf(314 - 328 - off) + `opacity:${le}`)});}
      for (let i = 0; i < 12; i++) {
        const x = LB[i], w = LB[i + 1] - x, land = 200 + i * 50;
        const vp = cl((t - 1500 - i * 40) / 450);
        const ve = vp < 0.5 ? 4 * vp * vp * vp : 1 - Math.pow(-2 * vp + 2, 3) / 2, vs = 1 + 0.05 * Math.sin(vp * Math.PI);
        const wa = cl((t - 1500) / 320), wb = cl((t - 1820) / 430);
        const wsc = S0 * (t < 1820 ? 1 + 0.11 * (1 - Math.pow(1 - wa, 3)) : 1 + 0.11 * Math.pow(1 - wb, 2));
        const gx = (x + w / 2 - WC) * (wsc - 1) + DX, gy = (313 - 315) * (wsc - 1) + DY;
        const vt = vp > 0 && vp < 1 ? ` perspective(260px) rotateX(${-360 * ve}deg) scale(${vs})` : '';
        if (t >= land) layers.push({s: CUT(x, 282, w, 62, x, 282, `transform:translate(${gx}px,${gy}px) scale(${wsc})${vt};transform-origin:50% 50%;`)});
        else chars.push({t: lrnd(i), s: `position:absolute;left:${x}px;top:288px;width:${w}px;height:52px;display:flex;align-items:center;justify-content:center;font:400 44px/1 'DejaVu Sans Mono',Menlo,monospace;color:#7FE38A;pointer-events:none;transform:${SC(x + w / 2, 314, S0)}`});
      }
    } else {
      const t2 = t - 2450, lp = (t2 % 4000) / 4000, tilt = lp < 0.2 ? 7 * Math.sin(lp / 0.2 * Math.PI * 2) * (1 - lp / 0.2) : 0;
      const hq = (t2 % 3900) / 3900;
      const hs = hq >= 0.4 && hq < 0.46 ? Math.sin((hq - 0.4) / 0.06 * Math.PI) : hq >= 0.5 && hq < 0.56 ? Math.sin((hq - 0.5) / 0.06 * Math.PI) : 0;
      layers.push({s: CUT(50, 252, 85, 122, 50, 252, `transform:rotate(${tilt}deg) scale(${1 + 0.05 * hs},${1 - 0.1 * hs});transform-origin:50% 100%`)});
      const BZ = (x1: number, y1: number, x2: number, y2: number) => (s: number): number => {
        s = cl(s); let u = s;
        for (let i = 0; i < 8; i++) {
          const xx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - s;
          const dd = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
          if (Math.abs(xx) < 1e-5 || !dd) break;
          u -= xx / dd;
        }
        u = cl(u);
        return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
      };
      const eL = BZ(0.2, 0.8, 0.2, 1.15), eS = BZ(0.5, 0, 0.2, 1), p = (t2 % 3900) / 3900, SD = 29, SP = 11;
      const sy = p < 0.38 ? 0 : p < 0.46 ? SD * eS((p - 0.38) / 0.08) : p < 0.52 ? SD * (1 - eS((p - 0.46) / 0.06)) : 0;
      const sx = p < 0.44 ? 0 : p < 0.52 ? SP * eL((p - 0.44) / 0.08) : p < 0.8 ? SP : p < 0.9 ? SP * (1 - eL((p - 0.8) / 0.1)) : 0;
      const WM = (f: string, dx: number, dy: number): string =>
        `position:absolute;left:138px;top:270px;width:310px;height:100px;background:url("${A}${f}") -138px -270px / 853px 1844px no-repeat;pointer-events:none;transform:translate(${(293 - WC) * (S0 - 1) + DX + dx * S0}px,${(320 - 315) * (S0 - 1) + DY + dy * S0}px) scale(${S0})`;
      layers.push({s: WM('wm-l.webp', -sx, 0)}, {s: WM('wm-s.webp', 0, sy)}, {s: WM('wm-r.webp', sx, 0)});
    }
    return {layers, chars};
  }

  /* En notisrad över den riktiga sidans eget meddelande. Tom text ger inget lager alls. */
  private notis(text: string, x: number, y: number, w: number, h: number): Del[] {
    if (!text) return [];
    return [{t: text, s: `position:absolute;left:${x}px;top:${y}px;width:${w}px;min-height:${h}px`, }];
  }

  renderVals(): Vy {
    const now = performance.now();
    const t = this.reduced ? 10000 : now - this.t0;
    const pressed = this.pressed;
    const blinkOn = Math.floor(now / 530) % 2 === 1;
    const bob = this.reduced ? 0 : (Math.floor(now / 320) % 3) * 6;

    /* ---------------- M07 Ny anteckning ---------------- */
    const I7 = 'm07-bas.webp';
    const m7layers: Del[] = [], m7chars: Del[] = [];
    if (this.m7enc) {
      const me = now - this.m7enc, pz = cl(me / 450), sm = pz * pz * (3 - 2 * pz);
      m7layers.push({s: `position:absolute;left:73px;top:510px;width:349px;height:27px;background:url("${A}m07-ul.webp") 0 0 / 349px 27px no-repeat;pointer-events:none;clip-path:inset(0 ${(1 - sm) * 100}% 0 0)`});
      const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
      const CPL = 29, CW = 22.6, n = CPL * 4, LY = [670, 737, 803, 869], SPD = 48, endT = 300 + n * SPD + 400;
      const PP = 2400, ph = (me % PP) / PP, pos = me < endT ? (ph < 0.5 ? ph * 2 : (1 - ph) * 2) * n : -99;
      for (let i = 0; i < n; i++) {
        const a = 300 + i * SPD, set = a + 450;
        if (me < a) break;
        const row = Math.floor(i / CPL), col = i % CPL, inBand = Math.abs(i - pos) < 5;
        const live = me < set || inBand;
        const ch = live ? rnd(i * 13 + 5, Math.floor(me / 55)) : B64[((Math.imul(i + 7, 2654435761) ^ this.m7seed) >>> 0) % 64];
        m7chars.push({t: ch, s: `position:absolute;left:${100 + col * CW}px;top:${LY[row] - 54}px;width:${CW}px;height:52px;display:flex;align-items:flex-end;justify-content:center;font:400 37px/1 'DejaVu Sans Mono',Menlo,monospace;color:${live ? '#1FAE33' : '#171916'};pointer-events:none`});
      }
    } else if (blinkOn) {
      m7layers.push({s: 'position:absolute;left:92px;top:574px;width:4px;height:59px;background:#171916;pointer-events:none'});
    }
    if (pressed === 'm7ny') m7layers.push({s: K(I7, 486, 252, 158, 140, 4, 4)});
    if (pressed === 'm7meny') m7layers.push({s: K(I7, 633, 252, 172, 140, 4, 4)});
    /* markeringen av vald giltighetstid */
    const CH = [[65, 1162, 226, 1226], [249, 1158, 429, 1230], [452, 1160, 612, 1228], [636, 1159, 791, 1229]];
    {
      const [x1, y1, x2, y2] = CH[this.m7sel];
      m7layers.push({s: `position:absolute;left:${x1}px;top:${y1}px;width:${x2 - x1}px;height:${y2 - y1}px;background:rgb(124,220,67);mix-blend-mode:multiply;border-radius:10px;pointer-events:none`});
    }
    /* de fyra giltighetstiderna, bocken framför den valda */
    TTL_ETIKETT.forEach((lb, k) => {
      const mitt = (CH[k][0] + CH[k][2]) / 2;
      m7chars.push({t: (this.m7sel === k ? '✓ ' : '') + lb, s: `position:absolute;left:${mitt - 80}px;top:1170px;width:160px;height:46px;display:flex;align-items:center;justify-content:center;font:800 31px/1 'Source Sans 3','Open Sans',sans-serif;color:#171916;white-space:nowrap;pointer-events:none`});
    });
    if (this.m7check) {
      m7layers.push({s: 'position:absolute;left:69px;top:1323px;width:57px;height:57px;background:rgb(124,220,67);mix-blend-mode:multiply;border-radius:8px;pointer-events:none'});
      m7chars.push({t: '✓', s: "position:absolute;left:69px;top:1323px;width:57px;height:57px;display:flex;align-items:center;justify-content:center;font:800 40px/1 'Open Sans',sans-serif;color:#171916;pointer-events:none"});
    }
    if (pressed === 'm7go') m7layers.push({s: K(I7, 48, 1434, 760, 146, 4, 4)});
    {
      const sp7 = ((t + 2700) % 3600) / 3600, o7 = pressed === 'm7go' ? 4 : 0;
      m7layers.push({s: `position:absolute;left:${55 + o7}px;top:${1441 + o7}px;width:738px;height:121px;border-radius:16px;overflow:hidden;pointer-events:none;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 100%) ${-30 + sp7 * 160}% 0 / 22% 100% no-repeat`});
    }

    /* ---------------- M08 skrivläge ---------------- */
    const I8 = 'm08-bas.webp', m8layers: Del[] = [];
    if (blinkOn || this.m8f) m8layers.push({s: `position:absolute;left:105px;top:410px;width:10px;height:58px;background:url("${A}m08-bas2.webp") -119px -410px / 853px 1844px no-repeat;pointer-events:none`});
    const ULS = (img: string, x: number, y: number, w: number, h: number, st: number, on: boolean): string => {
      const pz = cl((now - st) / 450), sm = pz * pz * (3 - 2 * pz), e = on ? sm : 1 - sm;
      if (e <= 0) return 'display:none';
      return `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url("${A}${img}") 0 0 / ${w}px ${h}px no-repeat;pointer-events:none;clip-path:inset(0 ${(1 - e) * 100}% 0 0)`;
    };
    if (this.m8u) m8layers.push({s: ULS('m08-ul.webp', 90, 359, 187, 34, this.m8u, this.m8on)});
    if (pressed === 'm8x') m8layers.push({s: K(I8, 45, 152, 92, 94, 4, 4)});
    if (pressed === 'm8klar') m8layers.push({s: K(I8, 630, 143, 190, 106, 4, 4)});
    {
      const sp8 = ((t + 600) % 3600) / 3600, o8 = pressed === 'm8klar' ? 4 : 0;
      m8layers.push({s: `position:absolute;left:${635 + o8}px;top:${149 + o8}px;width:170px;height:82px;border-radius:12px;overflow:hidden;pointer-events:none;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 100%) ${-30 + sp8 * 160}% 0 / 22% 100% no-repeat`});
    }

    /* ---------------- M09 lösenordsfält ---------------- */
    const I9 = 'm09-bas.webp', m9layers: Del[] = [];
    if (blinkOn || this.m9f) m9layers.push({s: `position:absolute;left:128px;top:663px;width:10px;height:56px;background:url("${A}m09-bas2.webp") -144px -663px / 853px 1844px no-repeat;pointer-events:none`});
    if (this.m9u) m9layers.push({s: ULS('m09-ul.webp', 100, 590, 205, 43, this.m9u, this.m9on)});
    if (pressed === 'm9x') m9layers.push({s: K(I9, 66, 405, 94, 98, 4, 4)});
    if (pressed === 'm9klar') m9layers.push({s: K(I9, 624, 405, 168, 98, 4, 4)});
    if (pressed === 'm9visa') m9layers.push({s: K(I9, 638, 654, 115, 72, 3, 3)});
    {
      const sp9 = ((t + 1500) % 3600) / 3600, o9 = pressed === 'm9klar' ? 4 : 0;
      m9layers.push({s: `position:absolute;left:${631 + o9}px;top:${412 + o9}px;width:150px;height:76px;border-radius:12px;overflow:hidden;pointer-events:none;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 100%) ${-30 + sp9 * 160}% 0 / 22% 100% no-repeat`});
    }

    /* ---------------- M10 Engångslänken är klar ---------------- */
    const tM = this.reduced ? 10000 : now - (this.m10t0 || this.t0);
    const I10 = 'm10-bas3.webp', m10layers: Del[] = [], m10chars: Del[] = [], t10 = tM - 500;
    {
      const SEL = this.m10sel, PV = PILLER[SEL];
      const pp = cl((tM - 450) / 380);
      const bo = (p: number): number => 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2);
      m10layers.push({s: `position:absolute;left:314px;top:526px;width:142px;height:78px;background:url("${A}m10-pillbg.webp") 0 0 / 142px 78px no-repeat;pointer-events:none`});
      m10layers.push({s: `position:absolute;left:316px;top:528px;width:${PV.bredd}px;height:74px;background:url("${A}${PV.bild}") 0 0 / ${PV.bredd}px 74px no-repeat;pointer-events:none`});
      if (pp > 0) m10chars.push({t: TTL_ETIKETT[SEL], s: `position:absolute;left:316px;top:528px;width:${PV.bredd}px;height:74px;display:flex;align-items:center;justify-content:center;font:800 43px/1 'Source Sans 3','Open Sans',sans-serif;color:#171916;white-space:nowrap;pointer-events:none;transform:scale(${bo(pp)});transform-origin:50% 50%;opacity:${Math.min(1, pp * 4)}`});
    }
    /* ikonerna landar en och en och pulserar sedan i oregelbunden ordning */
    const IC = [[74, 710, 110, 112], [223, 710, 108, 111], [370, 711, 110, 111], [518, 712, 109, 110], [666, 712, 109, 111], [75, 845, 107, 106], [223, 848, 109, 100], [369, 849, 113, 97], [519, 846, 106, 107], [664, 844, 111, 108], [72, 990, 115, 93], [223, 981, 110, 110], [370, 976, 111, 116], [518, 988, 111, 101], [667, 974, 106, 118], [75, 1119, 109, 119], [222, 1118, 111, 117], [370, 1119, 110, 112], [517, 1119, 111, 111], [666, 1119, 112, 118]];
    const SG = 170, SD = 2300, PB = 400 - SD * 0.45;
    if (!this.m10sch) {
      const a: number[] = [];
      for (let c = 0; c < 200; c++) {
        const hv = (x: number): number => ((Math.imul(x + 1, 2654435761) ^ Math.imul(c + 7, 40503)) >>> 0) % 997;
        const pm = [...Array(20).keys()].sort((x, y) => hv(x) - hv(y));
        if (a.length && pm[0] === a[a.length - 1]) pm.push(pm.shift() as number);
        a.push(...pm);
      }
      this.m10sch = a;
    }
    const sch = this.m10sch;
    const jit = (k: number): number => (k === 0 ? 0 : ((Math.imul(k + 3, 2246822519) >>> 0) % 71) - 35);
    const PL = (i: number): {lift: number; done: boolean} => {
      let lift = 0;
      const k0 = Math.floor((t10 - PB) / SG);
      for (let k = Math.max(0, k0 - 16); k <= k0 + 1; k++) {
        if (sch[k] !== i) continue;
        const u = (t10 - (PB + k * SG + jit(k))) / SD;
        if (u >= 0 && u <= 1) {const e = (1 - Math.cos(u * 2 * Math.PI)) / 2; lift = Math.max(lift, 0.55 * e + 0.45 * Math.pow(e, 30));}
      }
      const f = sch.indexOf(i);
      return {lift, done: t10 > PB + f * SG + jit(f) + SD / 2};
    };
    if (!this.m10land) {
      const hv = (x: number): number => (Math.imul(x + 3, 2654435761) >>> 0) % 1009;
      const ord = [...Array(20).keys()].sort((a, b) => hv(a) - hv(b));
      const land: number[] = [];
      ord.forEach((ic, r) => {land[ic] = Math.max(0, r * SG / 2 + ((Math.imul(r + 11, 2246822519) >>> 0) % 51) - 25);});
      this.m10land = land;
    }
    const landning = this.m10land;
    IC.forEach(([x, y, w, h], i) => {
      const LT = landning[i], tt = (t10 - LT) / 2;
      if (tt <= 0) return;
      const pl = PL(i), p = Math.min(1, tt / 480);
      const s = (tt < 200 ? 1.6 - 0.6 * Math.pow(tt / 200, 2)
        : (tt < 700 ? 1 - 0.1 * Math.cos((tt - 200) / 500 * Math.PI * 3) * Math.exp(-(tt - 200) / 160) * (tt < 260 ? (tt - 200) / 60 : 1) + (tt < 260 ? -0.1 * (1 - (tt - 200) / 60) : 0) : 1))
        + 0.22 * pl.lift * cl((t10 - LT - 400) / 80);
      const lift = pl.lift * cl((t10 - LT - 400) / 80), sk = pl.done ? 0.35 + 0.65 * lift : lift;
      m10layers.push({s: `position:absolute;left:${x - 6}px;top:${y - 6}px;width:${w + 12}px;height:${h + 12}px;background:url("${A}m10-ikoner.webp") ${-(x - 6)}px ${-(y - 6)}px / 853px 1844px no-repeat;pointer-events:none;transform-origin:50% 50%;transform:scale(${s});opacity:${Math.min(1, p * 3)};filter:drop-shadow(0 5px 0 rgba(23,25,22,.9)) drop-shadow(0 ${8 + 14 * lift}px ${8 + 10 * lift}px rgba(0,0,0,${0.55 * sk}))`});
    });
    /* klottret ritas fram drag för drag */
    m10layers.push({s: `position:absolute;left:0;top:1488px;width:853px;height:252px;background:url("${A}m10-klotter.svg?r=${Math.round(this.m10t0 || this.t0)}") 0 0 / 853px 252px no-repeat;pointer-events:none`});
    {
      const pu = cl((tM - 300) / 600), eu = 1 - Math.pow(1 - pu, 3);
      if (pu > 0) m10layers.push({s: `position:absolute;left:60px;top:476px;width:410px;height:42px;background:url("${A}m10-ul.webp") 0 0 / 410px 42px no-repeat;pointer-events:none;clip-path:inset(0 ${(1 - eu) * 100}% 0 0)`});
    }
    /* koden fälls fram som en flygplatstavla, ett tecken i taget från vänster */
    {
      const CUT = [3, 23, 42, 62, 83, 103, 114, 136, 154, 173, 194, 205, 224, 244, 264, 289];
      const N = CUT.length - 1, FL = 55, NF = 3, POOL = [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14];
      let st = 300;
      for (let j = 0; j < N; j++) {
        const a = CUT[j], w = CUT[j + 1] - a, lt = tM - st;
        st += (NF + 1) * FL;
        if (lt < 0) break;
        const f = Math.floor(lt / FL), ph = Math.min(1, (lt % FL) / FL * 2.2);
        const g = f >= NF ? j : POOL[(j * 7 + f * 5) % POOL.length], phase = f > NF ? 1 : ph;
        const ga = CUT[g], gw = CUT[g + 1] - ga, bx = -ga + (w - gw) / 2;
        m10layers.push({s: `position:absolute;left:${465 + a}px;top:443px;width:${w}px;height:42px;overflow:hidden;background:url("${A}m10-code.webp") ${bx}px 0 / 290px 42px no-repeat;pointer-events:none;transform-origin:50% 0;transform:scaleY(${phase})`});
      }
    }
    {
      const pc = cl((tM - 800) / 260), ec = 1 - Math.pow(1 - pc, 3), pop = pc > 0 && pc < 1 ? 1 + 0.12 * Math.sin(pc * Math.PI) : 1;
      if (pc > 0) m10layers.push({s: `position:absolute;left:250px;top:546px;width:50px;height:48px;background:url("${A}m10-chk.webp") 0 0 / 50px 48px no-repeat;pointer-events:none;clip-path:inset(0 ${(1 - ec) * 100}% 0 0);transform:scale(${pop});transform-origin:50% 50%`});
    }
    if (pressed === 'm10ny') m10layers.push({s: K(I10, 486, 252, 158, 140, 4, 4)});
    if (pressed === 'm10meny') m10layers.push({s: K(I10, 633, 252, 172, 140, 4, 4)});
    if (pressed === 'm10go') m10layers.push({s: K('m10-bas8t.webp', 50, 1273, 602, 138, 4, 4)});
    if (pressed === 'm10rev') m10layers.push({s: K('m10-bas8t.webp', 664, 1273, 136, 140, 4, 4)});
    {
      const sp = ((t + 2000) % 3600) / 3600, o = pressed === 'm10go' ? 4 : 0;
      m10layers.push({s: `position:absolute;left:${60 + o}px;top:${1281 + o}px;width:576px;height:112px;border-radius:16px;overflow:hidden;pointer-events:none;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 100%) ${-30 + sp * 160}% 0 / 22% 100% no-repeat`});
    }

    /* ---------------- M11 Återkalla anteckning ---------------- */
    const I11 = 'm11-bas2.webp', m11layers: Del[] = [];
    m11layers.push({s: `position:absolute;left:68px;top:1184px;width:50px;height:65px;background:url("${A}m11-pil-L.webp") 0 0 / 50px 65px no-repeat;pointer-events:none;transform:translateY(${bob}px)`});
    m11layers.push({s: `position:absolute;left:738px;top:1184px;width:50px;height:65px;background:url("${A}m11-pil-R.webp") 0 0 / 50px 65px no-repeat;pointer-events:none;transform:translateY(${bob}px)`});
    if (pressed === 'm11ny') m11layers.push({s: K(I11, 490, 282, 134, 118, 4, 4)});
    if (pressed === 'm11meny') m11layers.push({s: K(I11, 633, 281, 164, 119, 4, 4)});
    if (pressed === 'm11ja') m11layers.push({s: K(I11, 46, 877, 764, 134, 4, 4)});
    if (pressed === 'm11avb') m11layers.push({s: K(I11, 49, 1041, 250, 85, 4, 4)});
    if (pressed === 'm11mer') m11layers.push({s: K(I11, 323, 1041, 356, 85, 4, 4)});
    {
      const sp = ((t + 900) % 3600) / 3600, o = pressed === 'm11ja' ? 4 : 0;
      m11layers.push({s: `position:absolute;left:${58 + o}px;top:${889 + o}px;width:733px;height:98px;border-radius:16px;overflow:hidden;pointer-events:none;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.4) 50%,rgba(255,255,255,0) 100%) ${-30 + sp * 160}% 0 / 22% 100% no-repeat`});
    }

    /* ---------------- M13 Återkallelse bekräftad ---------------- */
    const I13 = 'm13-bas7t.webp', m13layers: Del[] = [];
    const tM13 = this.reduced ? 10000 : now - (this.m13t0 || this.t0);
    const R13 = Math.round(this.m13t0 || this.t0);
    m13layers.push({s: `position:absolute;left:0;top:1488px;width:853px;height:252px;background:url("${A}m10-klotter.svg?r=${R13}") 0 0 / 853px 252px no-repeat;pointer-events:none`});
    /* delarna kommer in uppifrån och ner i sin y-ordning */
    const EN: Record<number, number> = {};
    P13.map((p, i) => i).filter((i) => P13[i].n !== 'streck').sort((a, b) => P13[a].y - P13[b].y).forEach((i, r) => {EN[i] = 300 + r * 260;});
    const iR = i13('rubrik'), iB = i13('bock');
    const TC = Math.max(EN[iB] ?? 0, EN[iR] ?? 0) + 450, TP = TC + 320, TS = TP + 350;
    const pk13 = (t0: number): number => {const u = tM13 - t0; return u < 0 || u > 300 ? 0 : u < 110 ? u / 110 : 1 - (u - 110) / 190;};
    /* runda knappen: plus som vrids till kryss vid tryck */
    {
      const iK = i13('kort'), tA = (EN[iK] ?? 0) + 420, auto = tM13 >= tA ? 1 : 0, n = auto + this.m13clk;
      this.m13kT = Math.max(auto ? tA : -1e9, this.m13clkT);
      const u = cl((tM13 - this.m13kT) / 320), c1 = 1.70158;
      const eb = n > 0 ? 1 + (c1 + 1) * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2) : 0;
      const aT = n % 2 ? -45 : 0, aP = n > 0 && (n - 1) % 2 ? -45 : 0, ang = n > 0 ? aP + (aT - aP) * eb : 0;
      const pe = cl((tM13 - (EN[iK] ?? 0)) / 320), ee = 1 - Math.pow(1 - pe, 3), psc = 1 - 0.1 * pk13(this.m13kT);
      m13layers.push({s: `position:absolute;left:${P13[iK].x}px;top:${P13[iK].y}px;width:112px;height:112px;background:url("${A}m13-plus.webp") 0 0 / 100% 100% no-repeat;pointer-events:none;opacity:${pe};transform:translateY(${(1 - ee) * -18}px) scale(${psc}) rotate(${ang}deg);transform-origin:50% 48.2%`});
    }
    /* koden fälls in som på M10 */
    {
      const iC = i13('code'), bx = P13[iC].x + 31, by = P13[iC].y + 16;
      const CUT = [3, 23, 42, 62, 83, 103, 114, 136, 154, 173, 194, 205, 224, 244, 264, 289];
      const FL = 55, NF = 3, POOL = [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14];
      let st = (EN[iC] ?? 0) + 250;
      for (let j = 0; j < CUT.length - 1; j++) {
        const a = CUT[j], w = CUT[j + 1] - a, lt = tM13 - st;
        st += (NF + 1) * FL;
        if (lt < 0) break;
        const f = Math.floor(lt / FL), ph = Math.min(1, (lt % FL) / FL * 2.2);
        const g = f >= NF ? j : POOL[(j * 7 + f * 5) % POOL.length], phase = f > NF ? 1 : ph;
        const ga = CUT[g], gw = CUT[g + 1] - ga;
        m13layers.push({s: `position:absolute;left:${bx + a}px;top:${by}px;width:${w}px;height:42px;overflow:hidden;background:url("${A}m10-code.webp") ${-ga + (w - gw) / 2}px 0 / 290px 42px no-repeat;pointer-events:none;transform-origin:50% 0;transform:scaleY(${phase})`});
      }
    }
    /* rutan bockas i */
    {
      const iK = i13('chk'), pc = cl((tM13 - (EN[iK] ?? 0) - 380) / 260), ec = 1 - Math.pow(1 - pc, 3);
      const pop = pc > 0 && pc < 1 ? 1 + 0.12 * Math.sin(pc * Math.PI) : 1;
      if (pc > 0) m13layers.push({s: `position:absolute;left:${P13[iK].x + 11}px;top:${P13[iK].y + 15}px;width:50px;height:48px;background:url("${A}m10-chk.webp") 0 0 / 100% 100% no-repeat;pointer-events:none;clip-path:inset(0 ${(1 - ec) * 100}% 0 0);transform:scale(${pop});transform-origin:50% 50%`});
    }
    /* bocken ritas i den tomma cirkeln */
    if (tM13 >= TC) {
      m13layers.push({s: `position:absolute;left:${P13[iB].x}px;top:${P13[iB].y}px;width:112px;height:112px;background:url("${A}m13-check2.svg?r=${R13}-${this.m13bk}") 0 0 / 100% 100% no-repeat;pointer-events:none;transform:scale(${1 - 0.1 * Math.max(pk13(TP), pk13(this.m13bkT))});transform-origin:50% 50%`});
    }
    /* delarna själva, med prototypens skuggor */
    const m13anim = (i: number, n: string): string => {
      if (n === 'streck') return tM13 < TS - 500 ? 'display:none;' : '';
      const pe = cl((tM13 - (EN[i] ?? 0)) / 320), ee = 1 - Math.pow(1 - pe, 3);
      let ox = 0, sc = 1;
      const oy = (1 - ee) * -18;
      if (n === 'kort') sc = 1 - 0.1 * pk13(this.m13kT);
      if (n === 'rubrik') {const k = pk13(TP); ox += 4 * k;}
      if (n === 'bock') sc = 1 - 0.1 * Math.max(pk13(TP), pk13(this.m13bkT));
      if (n === 'pil' && pe >= 1) ox += bob;
      return `opacity:${pe};transform:translate(${ox}px,${oy + (n === 'rubrik' ? 4 * pk13(TP) : 0)}px) scale(${sc});transform-origin:50% 50%;`;
    };
    const m13parts: Del[] = P13.map((p, i) => {
      const btn = p.n === 'knapp', pr = btn && pressed === 'm13go';
      const src = p.n === 'streck' ? `${SRC13(p.n)}?r=${R13}` : SRC13(p.n);
      return {s: `position:absolute;left:${p.x + (pr ? 4 : 0)}px;top:${p.y + (pr ? 4 : 0)}px;width:${p.w}px;height:${p.h}px;background:url("${src}") 0 0 / 100% 100% no-repeat;pointer-events:none;filter:drop-shadow(0 3px 0 rgba(23,25,22,.5)) drop-shadow(0 10px 8px rgba(23,25,22,.45));${m13anim(i, p.n)}`};
    });
    {
      const i = i13('knapp'), o = pressed === 'm13go' ? 4 : 0, sp = ((t + 2000) % 3600) / 3600;
      m13layers.push({s: `position:absolute;left:${P13[i].x + 14 + o}px;top:${P13[i].y + 16 + o}px;width:725px;height:112px;border-radius:16px;overflow:hidden;pointer-events:none;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 100%) ${-30 + sp * 160}% 0 / 22% 100% no-repeat`});
    }
    if (pressed === 'm13ny') m13layers.push({s: K(I13, 486, 252, 158, 140, 4, 4)});
    if (pressed === 'm13meny') m13layers.push({s: K(I13, 633, 252, 172, 140, 4, 4)});

    const LG7 = this.logoAt(t), LG10 = this.logoAt(tM), LG11 = this.logoAt(t), LG13 = this.logoAt(tM13);
    return {
      m7layers, m7chars, m7notis: this.notis(this.m7notis, 80, 600, 690, 150),
      m8layers, m9layers,
      m10layers, m10chars,
      m11layers, m11chars: [], m11notis: this.notis(this.m11notis, 60, 700, 740, 120),
      m13layers, m13chars: [], m13parts,
      m7logo: LG7.layers, m7logoCh: LG7.chars,
      m10logo: LG10.layers, m10logoCh: LG10.chars,
      m11logo: LG11.layers, m11logoCh: LG11.chars,
      m13logo: LG13.layers, m13logoCh: LG13.chars,
    };
  }
}
