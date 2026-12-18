/* GPT-011: approved 2026-12-14 Genie desktop/mobile, existing fire transition. */
(function () {
  'use strict';

  // [VÄNTAR PÅ FREDRIK] Lågornas skalning på desktop.
  // 'slice' = som den låsta animationen (förstoras tills bredden täcks).
  var DESKTOP_FIT = 'slice';

  var KEY = 'rn-splash-seen';
  var FIRE_START = 800, RM_TOTAL = 800, SKIP_MS = 200;
  var FIRE_SPEED = 1.8, TOTAL = FIRE_START + 1600 * FIRE_SPEED;

  // ---------- Ska splashen visas? ----------
  var path = location.pathname;
  if (path !== '/' && path !== '/en/') return;
  // GPT-012: temporarily bypass the splash in the responsive mobile layout.
  if (window.matchMedia('(max-width: 800px), (max-height: 519px)').matches) return;
  // [TILLFÄLLIGT] Fredrik testar: splashen visas vid varje besök. Sätt till false för en gång per webbläsare.
  var ALWAYS_SHOW = true;
  if (!ALWAYS_SHOW) {
    try {
      if (window.localStorage.getItem(KEY) === '1') return;
      window.localStorage.setItem(KEY, '1');
    } catch (e) { return; }
  }

  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var dark = document.body && document.body.getAttribute('data-theme') === 'dark';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var T = { skip: en ? 'Skip' : 'Hoppa över' };

  // ---------- DOM ----------
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function sv(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  var root = el('div', 'rn-splash' + (dark ? ' rn-splash--dark' : '') + (reduced ? ' rn-splash--rm' : ''));
  var stage = el('div', 'rn-splash__stage');
  stage.hidden = true;
  stage.setAttribute('aria-hidden', 'true');
  var burn = el('div', 'rn-splash__burn');
  stage.appendChild(burn);

  var skipBtn = el('button', 'rn-splash__skip', T.skip);
  skipBtn.type = 'button';

  // ---------- Låst eldanimation ----------
  var FH = 844, OLD = 945, W2 = 472;
  var LEAD = [0, 70, 134, 197, W2, W2 + 70, W2 + 134, W2 + 197];
  function cseg(a, b) {
    var f;
    if (b[2] === 't') { f = a[2] === 'w' ? 0.25 : 0.60; return ' C' + (a[0] + (b[0] - a[0]) * f) + ',' + a[1] + ' ' + (b[0] - (b[0] - a[0]) * 0.13) + ',' + (b[1] + (a[1] - b[1]) * 0.28) + ' ' + b[0] + ',' + b[1]; }
    f = b[2] === 'w' ? 0.25 : 0.60;
    return ' C' + (a[0] + (b[0] - a[0]) * 0.13) + ',' + (a[1] + (b[1] - a[1]) * 0.28) + ' ' + (b[0] - (b[0] - a[0]) * f) + ',' + b[1] + ' ' + b[0] + ',' + b[1];
  }
  function ridge(top, bot) {
    var d = 'M' + top[0][0] + ',' + top[0][1], i;
    for (i = 1; i < top.length; i++) d += cseg(top[i - 1], top[i]);
    d += ' L' + bot[0][0] + ',' + bot[0][1];
    for (i = 1; i < bot.length; i++) d += cseg(bot[i - 1], bot[i]);
    return d + ' Z';
  }
  var DEFS = [
    { f: 'R1', top: [[-40, -20, 'v'], [110, -400, 't'], [228, -70, 'v'], [335, -260, 't'], [430, -40, 'v']], bot: [[430, 1060, 'w'], [345, 1380, 't'], [265, 1080, 'w'], [185, 1340, 't'], [105, 1060, 'w'], [35, 1300, 't'], [-40, 1040, 'w']] },
    { f: 'A1', top: [[-40, 430, 'v'], [18, 50, 't'], [125, 415, 'v'], [218, -130, 't'], [322, 430, 'v'], [402, 75, 't'], [430, 350, 'v']], bot: [[430, 1000, 'w'], [350, 1330, 't'], [260, 1020, 'w'], [170, 1380, 't'], [85, 1010, 'w'], [10, 1280, 't'], [-40, 1020, 'w']] },
    { f: 'R2', top: [[-40, 580, 'v'], [140, 150, 't'], [262, 540, 'v'], [392, 30, 't'], [430, 420, 'v']], bot: [[430, 1140, 'w'], [330, 1460, 't'], [235, 1130, 'w'], [140, 1400, 't'], [50, 1120, 'w'], [-40, 1160, 'w']] },
    { f: 'A2', top: [[-40, 700, 'v'], [78, 320, 't'], [150, 640, 'v'], [185, 520, 't'], [215, 600, 'v'], [238, 545, 't'], [262, 660, 'v'], [305, 280, 't'], [430, 660, 'v']], bot: [[430, 1050, 'w'], [340, 1350, 't'], [250, 1060, 'w'], [160, 1320, 't'], [70, 1040, 'w'], [-40, 1080, 'w']] }
  ];
  var ALL = DEFS.concat(DEFS.map(function (d) {
    function m(p) { return [390 - p[0], p[1], p[2]]; }
    return { f: d.f, top: d.top.map(m), bot: d.bot.map(m) };
  }));
  var GRAD = {
    R1: [[-420, 1000], [['0%', '#E94F2F'], ['40%', '#F05C37'], ['100%', '#F4763C']]],
    A1: [[-130, 950], [['0%', '#FFB42E'], ['100%', '#F78E25']]],
    R2: [[0, 1000], [['0%', '#F2582F'], ['100%', '#F47A3D']]],
    A2: [[250, 1100], [['0%', '#FFB82F'], ['100%', '#F99A26']]]
  };

  var svg = null, layers = [];
  if (!reduced) {
    svg = sv('svg', { 'class': 'rn-splash__fire', viewBox: '0 0 390 844', preserveAspectRatio: DESKTOP_FIT === 'slice' ? 'xMidYMid slice' : 'xMidYMid slice', focusable: 'false' });
    var defs = sv('defs', {});
    Object.keys(GRAD).forEach(function (k) {
      var g = sv('linearGradient', { id: 'rn-f' + k, x1: 0, x2: 0, y1: GRAD[k][0][0], y2: GRAD[k][0][1], gradientUnits: 'userSpaceOnUse' });
      GRAD[k][1].forEach(function (s) { g.appendChild(sv('stop', { offset: s[0], 'stop-color': s[1] })); });
      defs.appendChild(g);
    });
    svg.appendChild(defs);
    ALL.forEach(function (d) {
      var lo = 1e9, hi = -1e9, front = -1e9;
      d.top.concat(d.bot).forEach(function (p) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
      d.top.forEach(function (p) { front = Math.max(front, p[1]); });
      var g = sv('g', {});
      g.appendChild(sv('path', { d: ridge(d.top, d.bot), fill: 'url(#rn-f' + d.f + ')', stroke: 'url(#rn-f' + d.f + ')', 'stroke-width': 10, 'stroke-linejoin': 'round' }));
      svg.appendChild(g);
      layers.push({ g: g, minY: lo, maxY: hi, front: front });
      // Lågorna startar under skärmen, så att biljetten syns först och elden kommer nerifrån.
      g.setAttribute('transform', 'translate(0,' + ((FH + 60) - lo) + ')');
    });
    stage.appendChild(svg);
  }

  root.dataset.phase = 'loading';
  root.appendChild(stage);
  var genie = el('canvas', 'rn-splash__genie');
  genie.setAttribute('aria-hidden', 'true');
  root.appendChild(genie);
  root.appendChild(skipBtn);

  // Claude Design: approved Desktop and Mobile Genie LAST 2026-12-14.
  // The animation uses the original design coordinates; the desktop bitmap is
  // resampled to 1920x1080. The independent card stays transparent.
  var DESKTOP = {w:1157,h:650,cx:317,cy:175,cw:514,ch:344,rx:330,ry:110,shadow:22,sx:6,sy:10,lg:{x:1094,y:566,w:44,h:48}};
  var MOBILE = {w:941,h:1672,cx:85,cy:560,cw:771,ch:516,rx:150,ry:260,shadow:33,sx:9,sy:15,lg:{x:846,y:1532,w:70,h:82}};
  var T_L0=1000,T_L1=3200,T_G0=2540,T_B1=3950,T_POP1=4300;
  var cl=function(x){return Math.max(0,Math.min(1,x));};
  var ease=function(x){return x*x*(3-2*x);};
  var bgDesktop,bgMobile,note,g=genie.getContext('2d');
  var assetRoot='/landing/assets/splash-genie/';
  function load(name){return new Promise(function(resolve,reject){var i=new Image();i.onload=function(){resolve(i);};i.onerror=reject;i.src=assetRoot+name;});}
  function prepare(images){if(!g)throw Error('Canvas unavailable');bgDesktop=images[0];bgMobile=images[1];note=images[2];}
  function drawGenie(t){
    var w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);
    var dpr=Math.min(window.devicePixelRatio||1,2),pw=Math.round(w*dpr),ph=Math.round(h*dpr);
    if(genie.width!==pw||genie.height!==ph){genie.width=pw;genie.height=ph;}
    var isMobile=w/h<1, d=isMobile?MOBILE:DESKTOP, bg=isMobile?bgMobile:bgDesktop;
    var lg=d.lg,s=Math.max(w/d.w,h/d.h),vw=w/s,vh=h/s;
    // Cover without seams. Anchor at right/bottom to retain the target rabbit.
    var left=d.w-vw,top=d.h-vh;
    var factor=Math.min(1,vw*.88/d.cw,vh*.84/d.ch),cw=d.cw*factor,ch=d.ch*factor;
    // At the reference ratio, the original center and orbit are unchanged.
    var c0x=left+vw*(d.cx+d.cw/2)/d.w,c0y=top+vh*(d.cy+d.ch/2)/d.h;
    var tx=lg.x+lg.w/2,ty=lg.y+lg.h*.55;
    var orbit=function(p){
      var u=p<.5?2*p*p:p,th=2*Math.PI*u,z=Math.sin(Math.PI*u),sc=1-.45*z;
      var x=c0x+d.rx*Math.min(1,vw/d.w)*Math.sin(th),y=c0y-d.ry*Math.min(1,vh/d.h)*(1-Math.cos(th));
      var rot=.18*Math.cos(th)*z*(1-cl((p-.5)/.2));
      var halfX=(Math.abs(Math.cos(rot))*cw+Math.abs(Math.sin(rot))*ch)*sc/2;
      var halfY=(Math.abs(Math.cos(rot))*ch+Math.abs(Math.sin(rot))*cw)*sc/2;
      return {x:Math.max(left+halfX,Math.min(left+vw-halfX,x)),y:Math.max(top+halfY,Math.min(top+vh-halfY,y)),sc:sc,rot:rot};
    };
    g.setTransform(dpr*s,0,0,dpr*s,-left*s*dpr,-top*s*dpr);g.imageSmoothingQuality='high';
    g.drawImage(bg,0,0,d.w,d.h);
    function drawCard(o){g.save();g.translate(o.x,o.y);g.rotate(o.rot);g.scale(o.sc,o.sc);
      // Canvas shadow parameters are device pixels, not transformed by the CTM.
      g.shadowColor='rgba(0,0,0,.32)';g.shadowBlur=d.shadow*s*dpr;g.shadowOffsetX=d.sx*s*dpr;g.shadowOffsetY=d.sy*s*dpr;
      g.drawImage(note,-cw/2,-ch/2,cw,ch);g.restore();}
    if(t<T_L0)drawCard(orbit(0));
    else if(t<T_G0)drawCard(orbit(cl((t-T_L0)/(T_L1-T_L0))));
    else if(t<T_B1){
      var o=orbit(cl((t-T_L0)/(T_L1-T_L0))),ww=cw*o.sc,hh=ch*o.sc,x0=o.x-ww/2,y0=o.y-hh/2;
      var a0=cl((t-T_G0)/450),a=a0*(2-a0),sh=Math.pow(cl((t-T_G0-150)/(T_B1-T_G0-150)),2)*(ty-y0+10);
      var span=ty-y0,k0=hh*.2;
      for(var y=Math.floor(y0);y<ty;y++){
        var sy=(y-y0-sh)/hh;if(sy<0||sy>=1)continue;
        var fr=a*ease(cl((y-y0-k0)/Math.max(1,span-k0))),L=x0+(tx-3-x0)*fr,R=x0+ww+(tx+3-x0-ww)*fr;
        g.drawImage(note,0,Math.min(note.height-1,Math.floor(sy*note.height)),note.width,1,L,y,Math.max(1,R-L),1.5);
      }
    }
    if(t>=T_B1&&t<T_POP1){
      var z=1+.18*Math.sin(Math.PI*cl((t-T_B1)/(T_POP1-T_B1))),lw=lg.w*z,lh=lg.h*z;
      g.drawImage(bg,lg.x*bg.width/d.w,lg.y*bg.height/d.h,lg.w*bg.width/d.w,lg.h*bg.height/d.h,lg.x+lg.w/2-lw/2,lg.y+lg.h-lh,lw,lh);
    }
    // The looping prototype fades a new card in at 5050 ms. Production never
    // resurrects the swallowed card: its existing fire transition starts here.
  }

  // ---------- Förlopp ----------
  var t0 = 0, raf = 0, done = false, skipping = false, timeout = 0;
  var fireStarted = false, phase = "loading";

  function renderFire(ft) {
    var W = window.innerWidth, H = window.innerHeight;
    var k = Math.max(W / 390, H / FH), offY = (FH - H / k) / 2;
    var front = 1e9;
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      var s0 = (FH + 60) - L.minY, ex = -(L.maxY + 140);
      var p = (ft - LEAD[i]) / OLD; p = p < 0 ? 0 : p > 1 ? 1 : p;
      var x = p > 0 && p < 1 ? Math.sin(ft * 0.0026 + i * 2.1) * (5 + (i % 4) * 2.5) : 0;
      var y = s0 + (ex - s0) * p;
      L.g.setAttribute('transform', 'translate(' + x.toFixed(2) + ',' + y.toFixed(1) + ')');
      if (ft - LEAD[i] > 0) front = Math.min(front, y + L.front);
    }
    if (front < 1e9) {
      var sy = (front - offY) * k;
      var cut = Math.max(0, Math.min(H, H - sy));
      root.style.setProperty('--rn-burn', cut.toFixed(1) + 'px');
    }
  }

  function frame(now) {
    if (done) return;
    var t = now - t0;
    if (t >= FIRE_START) renderFire((t - FIRE_START) / FIRE_SPEED);
    if (t >= TOTAL) { finish(); return; }
    raf = requestAnimationFrame(frame);
  }

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf); clearTimeout(timeout);
    document.removeEventListener('keydown', onKey, true);
    var hadFocus = document.activeElement === skipBtn;
    locked.forEach(function (n) { n.inert = false; });
    document.documentElement.classList.remove('rn-splash-lock');
    if (hadFocus) {
      var h1 = document.getElementById('hero-title');
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    }
    if (root.parentNode) root.parentNode.removeChild(root);
    document.documentElement.classList.remove('rn-logo-wait');
  }

  function skip() {
    if (done || skipping) return;
    skipping = true;
    cancelAnimationFrame(raf);
    root.classList.add('rn-splash--skip');
    clearTimeout(timeout); timeout = setTimeout(finish, SKIP_MS);
  }

  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      skip();
    }
  }

  root.addEventListener('click', skip);
  document.addEventListener('keydown', onKey, true);

  // Ordmärket i headern väntar tills splashen är borta (se logo.css).
  document.documentElement.classList.add('rn-logo-wait');
  var locked = Array.from(document.body.children).filter(function (n) { return !n.inert && n.tagName !== 'SCRIPT'; });
  locked.forEach(function (n) { n.inert = true; });
  document.documentElement.classList.add('rn-splash-lock');
  document.body.insertBefore(root, document.body.firstChild);
  // Asset failure never blocks the site. No fire starts on skip or reduced motion.
  timeout = setTimeout(finish, 8000);
  function beginFire(now) {
    if (done || skipping || fireStarted) return;
    fireStarted = true; phase = 'fire'; root.dataset.phase = phase;
    // Burn away the final splash sheet, revealing the Hero. Never resurrect the swallowed card.
    burn.replaceChildren(genie); stage.hidden = false;
    drawGenie(T_POP1);
    root.classList.add('rn-splash--play'); t0 = now;
    raf = requestAnimationFrame(frame);
  }
  function genieFrame(now) {
    if (done || skipping) return;
    if (!t0) t0 = now;
    var t = now - t0; try { drawGenie(Math.min(t, T_POP1)); } catch(e) { finish(); return; }
    if (t >= T_POP1) { beginFire(now); return; }
    raf = requestAnimationFrame(genieFrame);
  }
  Promise.all([load('background.webp'),load('mobile.webp'),load('card.webp')]).then(function (images) {
    if (done || skipping) return;
    clearTimeout(timeout); timeout=setTimeout(finish,12000); prepare(images); drawGenie(0);
    phase = 'genie'; root.dataset.phase = phase;
    if (reduced) { clearTimeout(timeout); timeout = setTimeout(finish, RM_TOTAL); return; }
    raf = requestAnimationFrame(genieFrame);
  }).catch(finish);
})();
