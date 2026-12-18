/* Rabbit/Notes · Hero Helhet 02 Avkrypteringen (bygger på Hero 05)
   Låst 2026-12-12 av Fredrik. Laddas bara på / och /en/.
   Ingen innerHTML: allt byggs med createElement och textContent. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // RN-HEADER-ARV: på /create och /n laddas skriptet med data-hero-scope="header". Då animeras bara headern
  // (kaninen och ordmärket), aldrig sidans h1, text eller knappar, och bara på desktop.
  var scope = d.currentScript ? d.currentScript.getAttribute('data-hero-scope') : null;
  var onlyHeader = scope === 'header';
  if (onlyHeader && window.matchMedia && !matchMedia('(min-width: 701px)').matches) return;

  // Väljare. Justera här om markupen skiljer sig.
  var SEL_MARK = '.brand .mark';
  var SEL_WORD = '.brand .brand-name';
  var SEL_H1 = 'main h1, h1';
  var SEL_BTN = '[data-hero="btn"]';           // den gröna knappen (a-elementet)
  var SEL_BTN_TEXT = '[data-hero="btn-text"]'; // knappens text, utan pilen
  var SEL_HOW = '[data-hero="how"]';           // Så fungerar det
  var SEL_CHIP = '[data-hero="chip"]';         // de tre etiketterna, i ordning

  var SCR = '#%&@$*+=<>/0123456789ABCDEFX';
  var STEP = 208;           // ms mellan teckenbyten
  var END = 6700;           // sista knapptrycket slutar 6650 ms

  // Tider i ms per teckenindex k (mellanslag räknas)
  var PLAN = {
    word: { show: function (k) { return 16 * k; },        res: function (k) { return 240 + 72 * k; },  hide: 'is-h', off: 0 },
    h1:   { show: function (k) { return 480 + 24 * k; },  res: function (k) { return 880 + 88 * k; },  hide: 'is-h', off: 0 },
    sub:  { show: function (k) { return 2480 + 6.4 * k; }, res: function (k) { return 2800 + 17.6 * k; }, hide: 'is-t', off: 100 },
    btn:  { show: function () { return 2300; },           res: function (k) { return 2700 + 40 * k; },   hide: 'is-h', off: 200, cls: ' is-d' }
  };

  function pick(k, t) {
    return SCR[((Math.imul(k + 1, 2654435761) + Math.imul(Math.floor(t / STEP) + 1, 40503)) >>> 0) % SCR.length];
  }

  var all = [], targets = [], layers = [], els = [], mark = null, word = null, t0 = 0;

  function build(target, plan) {
    var cs = getComputedStyle(target);
    var layer = d.createElement('span');
    layer.className = 'rn-hero-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.setProperty('color', cs.color);
    // RN-HERO-FARG: i länkar ritar Safari currentColor i -webkit-text-fill-color som länkblått. Fyllfärgen sätts därför
    // uttryckligen till originaltextens färg, läst innan originalet döljs (rn-hero-on läggs på efter walk).
    layer.style.setProperty('-webkit-text-fill-color', cs.color);
    ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'].forEach(function (p) {
      layer.style.setProperty(p, cs.getPropertyValue(p));
    });
    var k = 0, started = false;
    function walk(src, dst) {
      for (var n = src.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) {
          var parts = n.data.split(/(\s+)/);
          for (var i = 0; i < parts.length; i++) {
            var p = parts[i];
            if (!p) continue;
            if (/^\s+$/.test(p)) { if (started) { dst.appendChild(d.createTextNode(' ')); k++; } continue; }
            started = true;
            var w = d.createElement('span'); w.className = 'rn-hero-w';
            var cps = Array.from(p);
            for (var j = 0; j < cps.length; j++) {
              var s = d.createElement('span');
              s.className = 'rn-hero-c ' + plan.hide + ' is-s' + (plan.cls || '');
              s.textContent = cps[j];
              w.appendChild(s);
              all.push({ el: s, ch: cps[j], k: k, off: plan.off, show: plan.show(k), res: plan.res(k), hide: plan.hide, st: 0, cur: '' });
              k++;
            }
            dst.appendChild(w);
          }
        } else if (n.nodeType === 1) {
          if (n.tagName === 'BR') { dst.appendChild(d.createElement('br')); continue; }
          if (n.tagName === 'IMG' || n.tagName === 'SVG') continue;
          var c = n.cloneNode(false); c.removeAttribute('id');
          // Kopierade element med egen färg (t.ex. det gröna snedstrecket i ordmärket) behåller den: fyllfärgen sätts från
          // originalet. Slumptecknens gröna och grå färger har !important i hero.css och påverkas inte.
          c.style.setProperty('-webkit-text-fill-color', getComputedStyle(n).color);
          dst.appendChild(c); walk(n, c);
        }
      }
    }
    walk(target, layer);
    // Före mätningen: originaltypsnittet (is-s tas bort tillfälligt)
    target.classList.add('rn-hero-on');
    target.appendChild(layer);
    targets.push(target); layers.push(layer);
  }

  function measure() {
    all.forEach(function (c) { c.el.classList.remove('is-s'); });
    all.forEach(function (c) { c.w = c.el.getBoundingClientRect().width; });
    all.forEach(function (c) { c.el.style.setProperty('width', c.w + 'px'); c.el.classList.add('is-s'); c.el.textContent = pick(c.k + c.off, 0); });
  }

  function finish() {
    layers.forEach(function (l) { if (l.parentNode) l.parentNode.removeChild(l); });
    targets.forEach(function (t) { t.classList.remove('rn-hero-on'); });
    if (mark) mark.classList.remove('rn-hero-mark', 'is-run');
    if (word) word.classList.remove('rn-hero-wordpress');
    els.forEach(function (e) { e.classList.remove('rn-hero-el', 'is-btn', 'is-how', 'is-chip'); e.style.removeProperty('--rn-delay'); });
    html.classList.remove('rn-hero-busy', 'rn-hero-run');
  }

  function frame(now) {
    var t = now - t0, done = t >= END;
    for (var i = 0; i < all.length; i++) {
      var c = all[i], st = t < c.show ? 0 : t < c.res ? 1 : 2;
      if (st < 2) done = false;
      if (st !== c.st) {
        c.el.classList.toggle(c.hide, st === 0);
        c.el.classList.toggle('is-s', st < 2);
        if (st === 2) c.el.textContent = c.ch;
        c.st = st;
      }
      if (st < 2) { var r = pick(c.k + c.off, t); if (r !== c.cur) { c.el.textContent = r; c.cur = r; } }
    }
    if (done) finish(); else requestAnimationFrame(frame);
  }

  function run() {
    try {
      measure();
      if (mark) mark.classList.add('is-run');
      html.classList.add('rn-hero-run');
      requestAnimationFrame(function (now) { t0 = now; frame(now); });
    } catch (e) { finish(); }
  }

  function whenSplashGone(cb) {
    if (!html.classList.contains('rn-logo-wait')) { cb(); return; }
    var mo = new MutationObserver(function () {
      if (!html.classList.contains('rn-logo-wait')) { mo.disconnect(); cb(); }
    });
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
  }

  function setup() {
    try {
      html.classList.add('rn-hero-busy');
      mark = d.querySelector(SEL_MARK);
      if (mark) mark.classList.add('rn-hero-mark');
      word = d.querySelector(SEL_WORD);
      if (word) word.classList.add('rn-hero-wordpress');
      var h1 = onlyHeader ? null : d.querySelector(SEL_H1);
      var sub = h1 && h1.nextElementSibling && h1.nextElementSibling.tagName === 'P' ? h1.nextElementSibling : null;
      if (word) build(word, PLAN.word);
      if (h1) build(h1, PLAN.h1);
      if (sub) build(sub, PLAN.sub);
      var btn = onlyHeader ? null : d.querySelector(SEL_BTN), btnText = onlyHeader ? null : d.querySelector(SEL_BTN_TEXT), how = onlyHeader ? null : d.querySelector(SEL_HOW);
      if (btn) { btn.classList.add('rn-hero-el', 'is-btn'); els.push(btn); }
      if (btnText) build(btnText, PLAN.btn);
      if (how) { how.classList.add('rn-hero-el', 'is-how'); els.push(how); }
      Array.prototype.forEach.call(onlyHeader ? [] : d.querySelectorAll(SEL_CHIP), function (c, i) {
        c.classList.add('rn-hero-el', 'is-chip'); c.style.setProperty('--rn-delay', (3300 + 110 * i) + 'ms'); els.push(c);
      });
      var fonts = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
      fonts.then(function () { whenSplashGone(run); }, function () { whenSplashGone(run); });
    } catch (e) { finish(); }
  }

  // På /create och /n sätts temat av ett modulskript som körs efter det här. Vänta in det, annars läses fel färg.
  if (d.readyState === 'loading' || onlyHeader) d.addEventListener('DOMContentLoaded', setup); else setup();
})();
