/* RN-TICKET-TEAR-01: presentation only; never reads link values or note data. */
export function mountTicketTear(result: HTMLElement, summary: HTMLElement) {
  const ticket = result.closest<HTMLElement>('.ticket');
  const stub = result.closest<HTMLElement>('.stub');
  const rule = summary.querySelector<HTMLElement>('.rule');
  if (!ticket || !stub || !rule) throw Error('Missing ticket presentation anchors');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.id = 'rn-tear-toggle';
  toggle.setAttribute('aria-controls', 'result');
  const disclosure = document.createElement('div'); disclosure.id = 'rn-tear-disclosure';
  disclosure.hidden = true;
  rule.after(toggle, disclosure);
  const print = document.createElement('div');
  print.className = 'rn-tear-print'; print.setAttribute('aria-hidden', 'true');
  // Deterministic decorative characters, unrelated to any secret or protocol.
  const alphabet = 'aX9mK2pQ7V4nT8zB3cR6wLyFhJkD5sNqEuG0H1jP';
  let seed = 173; let sample = '';
  for (let i = 0; i < 8192; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; sample += alphabet[(seed >>> 16) % alphabet.length]; }
  print.textContent = sample; stub.append(print);
  type CopyId = 'copy-read' | 'copy-revoke';
  type VisualState = 'intact' | 'partial' | 'ready' | 'tearing' | 'torn';
  let phase: VisualState = 'intact'; let revealed = false;
  const copies = new Set<CopyId>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  function setPhase(next: VisualState) { phase = next; ticket!.dataset.ticketState = next; }
  function caption() {
    const en = document.documentElement.lang === 'en';
    toggle.textContent = revealed ? (en ? 'Hide links' : 'Dölj länkar') : (en ? 'Show links again' : 'Visa länkar igen');
    toggle.setAttribute('aria-expanded', String(revealed));
  }
  function finish() { clearTimeout(timer); timer = undefined; if (phase === 'tearing') setPhase('torn'); }
  function begin() {
    if (phase !== 'ready') return;
    setPhase('tearing');
    toggle.disabled = false; toggle.removeAttribute('aria-hidden');
    if (result.contains(document.activeElement)) toggle.focus({preventScroll:true});
    result.inert = false;
    if (reduced.matches) finish(); else timer = setTimeout(finish, 600);
  }
  function record(id: CopyId): boolean {
    if (phase !== 'intact' && phase !== 'partial') return false;
    copies.add(id);
    if (!copies.has('copy-read')) { setPhase('partial'); return false; }
    setPhase('ready');
    begin();
    return true;
  }
  function reveal(next: boolean) {
    revealed = next;
    if (next) {
      disclosure.hidden = false; disclosure.append(result); result.inert = false;
    } else {
      if (result.contains(document.activeElement)) toggle.focus({preventScroll:true});
      result.inert = false; stub!.prepend(result); disclosure.hidden = true;
    }
    ticket!.dataset.ticketReveal = String(next); caption();
  }
  function reset() {
    clearTimeout(timer); timer = undefined; copies.clear();
    if (result.parentElement !== stub) stub!.prepend(result);
    result.inert = false; disclosure.hidden = true; revealed = false;
    toggle.disabled = true; toggle.setAttribute('aria-hidden','true');
    delete ticket!.dataset.ticketReveal; setPhase('intact'); caption();
  }
  toggle.addEventListener('click', () => {
    if (phase !== 'tearing' && phase !== 'torn') return;
    finish(); reveal(!revealed);
  });
  document.addEventListener('rn-language-change', caption);
  const settle = () => { if (phase === 'tearing') finish(); else if (phase === 'ready') { clearTimeout(timer); begin(); finish(); } };
  reduced.addEventListener('change', settle); mobile.addEventListener('change', settle);
  reset(); return {record, reset};
}
