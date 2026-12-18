/* RN-STUB-BURN: when the receiver opens the note, the stub tears off and burns on the spot like a bonfire:
   flames rise over the stub, the paper chars and disappears, then the flames die down and fade out. Decorative only. */
const statusEl = document.getElementById('status');
const ticket = document.querySelector<HTMLElement>('.ticket');
const stub = ticket?.querySelector<HTMLElement>('.stub');
if (statusEl && ticket && stub) {
  const ns = 'http://www.w3.org/2000/svg';
  let done = false;
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  function flames(target: HTMLElement, done: () => void, maxH = Infinity) {
      const r = target.getBoundingClientRect();
      const sw = r.width, sh = Math.min(r.height, maxH), W = sw * 1.3, Hh = sh * 1.55;
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('class', 'rn-burn'); svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', String(W)); svg.setAttribute('height', String(Hh));
      svg.style.left = (r.left + scrollX - (W - sw) / 2) + 'px'; svg.style.top = (r.bottom + scrollY - Hh - sh * 0.02) + 'px';
      const base = Hh - sh * 0.02, x0 = (W - sw) / 2;
      // back (red), middle (orange), front (amber) tongues across the stub width
      const palette = [['#E94F2F', '#F05C37'], ['#F4763C', '#F78E25'], ['#FFB42E', '#FFB82F']];
      type F = { el: SVGPathElement; cx: number; w: number; h: number; ph: number; sp: number; layer: number };
      const flames: F[] = [];
      const counts = [6, 7, 8], hs = [[1.05, 1.5], [0.75, 1.1], [0.4, 0.7]], ws = [0.26, 0.2, 0.15];
      for (let L = 0; L < 3; L++) {
        const g = document.createElementNS(ns, 'g'); svg.append(g);
        for (let k = 0; k < counts[L]; k++) {
          const el = document.createElementNS(ns, 'path');
          el.setAttribute('fill', palette[L][k % 2]);
          g.append(el);
          const cx = x0 + sw * ((k + 0.5) / counts[L]) + (Math.random() - 0.5) * sw * 0.06;
          flames.push({ el, cx, w: sw * ws[L] * (0.85 + Math.random() * 0.3), h: sh * (hs[L][0] + Math.random() * (hs[L][1] - hs[L][0])), ph: Math.random() * 6.28, sp: 0.006 + Math.random() * 0.006, layer: L });
        }
      }
      document.body.append(svg);
      const GROW = 380, HOLD = 1100, DIE = 1000, TOTAL = GROW + HOLD + DIE;
      let start = 0, charred = false, burned = false;
      const frame = (now: number) => {
        if (!start) start = now;
        const t = now - start;
        const life = t < GROW ? ease(t / GROW) : t < GROW + HOLD ? 1 : 1 - ease((t - GROW - HOLD) / DIE);
        for (const f of flames) {
          const flick = 0.82 + 0.18 * Math.sin(t * f.sp + f.ph) + 0.06 * Math.sin(t * f.sp * 2.7 + f.ph * 1.3);
          const h = f.h * life * flick, w = f.w * (0.7 + 0.3 * life);
          const sway = Math.sin(t * f.sp * 0.8 + f.ph) * f.w * 0.35;
          const tipX = f.cx + sway, tipY = base - h, l = f.cx - w / 2, rr = f.cx + w / 2;
          f.el.setAttribute('d', 'M' + l + ',' + base + ' C' + (l - w * 0.1) + ',' + (base - h * 0.45) + ' ' + (tipX - w * 0.25) + ',' + (base - h * 0.7) + ' ' + tipX + ',' + tipY + ' C' + (tipX + w * 0.25) + ',' + (base - h * 0.7) + ' ' + (rr + w * 0.1) + ',' + (base - h * 0.45) + ' ' + rr + ',' + base + ' Z');
        }
        svg.style.opacity = String(t < GROW + HOLD ? 1 : Math.max(0, 1 - (t - GROW - HOLD) / DIE));
        if (!charred && t > 200) { charred = true; target.classList.add('rn-charring'); }
        if (!burned && t > GROW + 500) { burned = true; target.classList.add('rn-burned'); }
        if (t < TOTAL) requestAnimationFrame(frame);
        else { svg.remove(); done(); }
      };
      requestAnimationFrame(frame);
  }
  function burn() {
    if (done) return; done = true;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    ticket!.dataset.ticketState = 'tearing';
    setTimeout(() => { ticket!.dataset.ticketState = 'torn'; }, reduced ? 0 : 600);
    const toast = document.createElement('div');
    toast.className = 'rn-burn-toast'; toast.setAttribute('role', 'status');
    const label = () => { toast.textContent = document.documentElement.lang === 'en' ? 'The note has been deleted from the server' : 'Anteckningen är raderad från servern'; };
    label(); document.addEventListener('rn-language-change', label);
    const showToast = () => { const r = stub!.getBoundingClientRect(); if (r.width > 0 && r.height > 0) { toast.style.left = (r.left + r.width / 2 + scrollX) + 'px'; toast.style.top = (r.top + r.height * 0.78 + scrollY) + 'px'; } else { toast.classList.add('rn-burn-toast-fixed'); } document.body.append(toast); requestAnimationFrame(() => toast.classList.add('rn-show')); };
    if (reduced) { stub!.classList.add('rn-burned'); showToast(); return; }
    setTimeout(() => flames(stub!, showToast), 700);
  }
  // RN-CARD-BURN: on phones the stub is hidden, so the reply button burns the whole card instead
  // and opens a new note when the fire has died down. Desktop keeps the plain link.
  const next = document.getElementById('reader-new') as HTMLAnchorElement | null;
  let leaving = false;
  next?.addEventListener('click', (e) => {
    if (leaving) { e.preventDefault(); return; }
    if (stub.getBoundingClientRect().width > 0) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault(); leaving = true;
    const href = next.href;
    document.querySelector('.rn-burn-toast')?.remove();
    flames(ticket, () => { location.href = href; }, 300);
  });
  new MutationObserver(() => { if (statusEl.dataset.state === 'opened') burn(); }).observe(statusEl, { attributes: true, attributeFilter: ['data-state'] });
}
export {};
