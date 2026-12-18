/* Rabbit/Notes · /create mobil, låst skärm (steg 1–3 i ett)
   Claude Design, låst av Fredrik 2026-12-12.
   Monteras från create.ts efter att biljetten renderats: mountCreateMobile().
   Rör inte krypteringen, länkarna eller kopieringen. Bara layout och visning.
   Ingen innerHTML. Allt via createElement, textContent, classList och style.setProperty. */
import './create-mobile.css';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
const rnd = (): string => ALPHA.charAt(Math.floor(Math.random() * ALPHA.length));
const rndLine = (n: number): string => { let s = ''; for (let i = 0; i < n; i++) s += rnd(); return s; };

function q<T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T | null {
  return root.querySelector<T>(sel);
}

export function mountCreateMobile(): void {
  const html = document.documentElement;
  const ticket = q('.ticket');
  const work = q('.ticket > .work');
  const stub = q('.ticket > .stub');
  const text = q<HTMLTextAreaElement>('#text');
  const create = q<HTMLButtonElement>('#create');
  const editor = q('#editor-area');
  const summary = q('#created-summary');
  const result = q('#result');
  const protectedBox = q<HTMLInputElement>('#protected');
  const pw = q<HTMLInputElement>('#pw');
  if (!ticket || !work || !stub || !text || !create || !editor || !summary || !result || !protectedBox || !pw) return;

  const en = (): boolean => html.lang === 'en';
  const mq = window.matchMedia('(max-width:700px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const vv = window.visualViewport;

  let active = false;
  let writing = false;
  let pwWriting = false;
  let pwBlurTimer = 0;
  // Höjden när inget fält har fokus. Tangentbordet får inte stänga av mobilvyn eller ändra SE-läget.
  let stableH = window.innerHeight;
  const fieldFocused = (): boolean => document.activeElement === text || document.activeElement === pw;
  let blurTimer = 0;
  let decorated = false;
  let pwSaved = '';
  let pwUsed = false;
  let pwShown = false;
  let cipherTimer = 0;
  let pwTimer = 0;
  let workH = 0;

  /* ---------- Element som läggs till ---------- */
  const peek = document.createElement('button');
  peek.type = 'button';
  peek.className = 'cmx-peek';
  peek.setAttribute('aria-pressed', 'false');

  const ttlBox = document.createElement('span');
  ttlBox.className = 'cmx-ttl';

  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'cmx-retry';

  const cipher = document.createElement('div');
  cipher.className = 'cmx-cipher';
  cipher.setAttribute('aria-hidden', 'true');

  const pwBox = document.createElement('div');
  pwBox.className = 'cmx-pwbox';
  pwBox.hidden = true;
  const pwLabel = document.createElement('span');
  pwLabel.className = 'cmx-pwlabel';
  const pwValue = document.createElement('span');
  pwValue.className = 'cmx-pwvalue';
  pwBox.append(pwLabel, pwValue);

  const showPw = document.createElement('button');
  showPw.type = 'button';
  showPw.className = 'primary cmx-showpw';
  showPw.setAttribute('aria-pressed', 'false');

  const pwLabelEl = protectedBox.closest('label');
  const pwRowSpan = protectedBox.closest('.control-row')?.querySelector('span') ?? null;

  // Lösenordsfältet ligger på samma rad som kryssrutan i mobilen. Originalplatsen sparas så att datorvyn får tillbaka den.
  const pwWrap = document.createElement('div');
  pwWrap.className = 'cmx-pwwrap';
  const pwHome = pw.previousElementSibling;
  const pwRow = protectedBox.closest('.control-row');
  const ensureInserted = (): void => {
    if (pwRow && pwWrap.parentElement !== pwRow) pwRow.append(pwWrap);
    if (pw.parentElement !== pwWrap) pwWrap.append(pw);
    if (pw.nextElementSibling !== peek) pw.after(peek);
    const sealed = q('.rn-sealed-status', summary);
    if (sealed && ttlBox.parentElement !== sealed) sealed.append(ttlBox);
    if (sealed && retry.previousElementSibling !== sealed) sealed.after(retry);
    if (cipher.parentElement !== result) result.prepend(cipher);
    if (pwBox.parentElement !== result) cipher.after(pwBox);
    const rev = q('#copy-revoke', result);
    if (rev && rev.nextElementSibling !== showPw) rev.after(showPw);
  };

  const texts = (): void => {
    pw.placeholder = en() ? 'Password' : 'Lösenord';
    peek.textContent = peek.getAttribute('aria-pressed') === 'true' ? (en() ? 'Hide' : 'Dölj') : (en() ? 'Show' : 'Visa');
    retry.textContent = en() ? 'Copy the link' : 'Kopiera länken';
    pwLabel.textContent = en() ? 'YOUR PASSWORD · CANNOT BE CHANGED' : 'DITT LÖSENORD · KAN INTE ÄNDRAS';
    showPw.textContent = pwShown ? (en() ? 'Hide password' : 'Dölj lösenord') : (en() ? 'Show password' : 'Visa lösenord');
    if (pwLabelEl && pwRowSpan) pwLabelEl.setAttribute('data-cmx-label', (pwRowSpan.textContent ?? '').trim());
  };

  /* ---------- Aktivering ---------- */
  const setActive = (on: boolean): void => {
    active = on;
    html.classList.toggle('rn-cmx', on);
    // iOS föreslår starkt lösenord för type=password. I mobilvyn är fältet text, maskerat med -webkit-text-security.
    pw.type = on ? 'text' : 'password';
    if (!on) { if (pwHome) pwHome.after(pw); else editor.prepend(pw); peek.remove(); pwWrap.remove(); pw.removeAttribute('placeholder'); }
    pw.classList.toggle('cmx-pw-mask', on);
    if (!on) { pw.classList.remove('cmx-pw-shown'); peek.setAttribute('aria-pressed', 'false'); }
    if (on) { pw.setAttribute('autocomplete', 'one-time-code'); pw.setAttribute('autocapitalize', 'off'); pw.setAttribute('autocorrect', 'off'); pw.spellcheck = false; }
    if (!on) {
      html.classList.remove('rn-cmx-write', 'rn-cmx-pwwrite', 'rn-cmx-done', 'rn-cmx-pw', 'rn-cmx-copyfail', 'rn-cmx-se', 'rn-cmx-fix');
      undecorate();
    }
  };

  const viewportH = (): number => (vv ? vv.height : window.innerHeight);
  const isSE = (): boolean => stableH < 700;

  /* ---------- Viloläge: mät och räkna ---------- */
  /* Fasta mått enligt Claude Designs justering (LAST 2026-12-12) när de får plats: arbetsytan 400 pt, stubben 150 pt,
     glipan 14 pt. Låga skärmar (SE) behåller den räknade layouten. */
  // Raden med kryssrutan blir 12 pt högre när lösenordsfältet (44 pt) ligger i den. Det tas från textfältet.
  const PW_ROW_EXTRA = 12;
  const fixedFits = (): boolean => !isSE() && stableH - (ticket.getBoundingClientRect().top + window.scrollY) - 10 >= 400 + 14 + 150;
  const fixedLayout = (): void => {
    const pwOn = protectedBox.checked;
    ticket.style.setProperty('--cmx-gap', '14px');
    ticket.style.setProperty('--cmx-rest-y', '0px');
    // Textfältet har en fast höjd, samma med och utan lösenord (raden med kryssrutan är alltid 44 pt).
    ticket.style.setProperty('--cmx-text-h', `${120 - PW_ROW_EXTRA}px`);
    workH = 398;
    ticket.style.setProperty('--cmx-work-h', '398px');
    ticket.style.setProperty('--cmx-stub-h', '148px');
    ticket.style.setProperty('--cmx-stub-btn', '48px');
    ticket.style.setProperty('--cmx-ciph-min', '52px');
    ticket.style.setProperty('--cmx-ciph-f', '13px');
    ticket.style.setProperty('--cmx-link-f', '13px');
    ticket.style.setProperty('--cmx-link-pad', '0px');
    ticket.style.setProperty('--cmx-rev-f', pwOn ? '16px' : '19px');
    ticket.style.setProperty('--cmx-title', '27px');
    ticket.style.setProperty('--cmx-pwf', '21px');
    ticket.style.setProperty('--cmx-pwlbl', '14px');
    ticket.style.setProperty('--cmx-ico', '44px');
  };

  const restLayout = (): void => {
    const fix = fixedFits();
    html.classList.toggle('rn-cmx-fix', fix);
    if (fix) { fixedLayout(); return; }
    const se = isSE();
    const pwOn = protectedBox.checked;
    // Perforeringen och stubben står still med och utan lösenord: allt räknas som utan lösenord, och raden med
    // lösenordsfältet tas från textfältet.
    const gap = se ? 30 : 34;
    const stubMin = se ? 132 : 205;
    ticket.style.setProperty('--cmx-gap', `${gap}px`);
    ticket.style.setProperty('--cmx-rest-y', '0px');
    const top = (ticket.getBoundingClientRect().top + window.scrollY);
    const avail = stableH - top - 10 - gap;
    const lh = parseFloat(getComputedStyle(text).lineHeight) || 25.6;
    const pad = 34;
    const maxRows = se ? 5 : 6;
    const minRows = 2;
    if (!editor.hidden) {
      // Mät utan att vänta på textfältets övergång: arbetsytans höjd minus textfältets nuvarande höjd.
      ticket.style.setProperty('--cmx-work-h', 'auto');
      const extra = PW_ROW_EXTRA;
      // Raden med kryssrutan är alltid 44 pt, så den mäts redan in i 'other'.
      const other = work.offsetHeight - text.offsetHeight - extra;
      let rows = maxRows;
      while (rows > minRows && other + rows * lh + pad + stubMin > avail) rows--;
      const th = Math.round(rows * lh + pad);
      ticket.style.setProperty('--cmx-text-h', `${th - extra}px`);
      workH = other + th;
    }
    if (workH > 0) {
      ticket.style.setProperty('--cmx-work-h', `${workH}px`);
      ticket.style.setProperty('--cmx-stub-h', `${Math.max(stubMin, Math.round(avail - workH))}px`);
    }
    // Storlekar i stubben och på biljetten efter rivning
    const s = se && pwOn;
    ticket.style.setProperty('--cmx-stub-btn', s ? '40px' : se ? '46px' : '52px');
    ticket.style.setProperty('--cmx-ciph-min', s ? '18px' : '34px');
    ticket.style.setProperty('--cmx-ciph-f', se ? '11px' : '14px');
    ticket.style.setProperty('--cmx-link-f', s ? '12px' : '14px');
    ticket.style.setProperty('--cmx-link-pad', s ? '0px' : se ? '2px' : '6px');
    ticket.style.setProperty('--cmx-rev-f', pwOn ? (se ? '14px' : '16px') : (se ? '17px' : '19px'));
    ticket.style.setProperty('--cmx-title', se ? '22px' : '27px');
    ticket.style.setProperty('--cmx-pwf', se ? '17px' : '21px');
    ticket.style.setProperty('--cmx-pwlbl', se ? '13px' : '14px');
    iconLayout();
  };

  /* Ikonstorlek så att luften är lika stor över, mellan och under raderna */
  const iconLayout = (): void => {
    if (html.classList.contains('rn-cmx-fix')) return;
    const row = q('#rn-share-row', summary);
    if (!row || row.hidden || summary.hidden) return;
    const G = isSE() ? 12 : 16;
    ticket.style.setProperty('--cmx-ico', '0px');
    const h = row.getBoundingClientRect().height;
    const max = isSE() ? 44 : 54;
    const ico = Math.max(28, Math.min(max, Math.floor((h - 4 * G) / 3)));
    ticket.style.setProperty('--cmx-ico', `${ico}px`);
  };



  const layout = (): void => {
    // Aktiveringen avgörs bara när inget fält i biljetten har fokus, annars stänger tangentbordet av mobilvyn.
    if (!fieldFocused()) stableH = window.innerHeight;
    // RN-MOBIL-1812: när de nya mobilskärmarna är på lämnar den här vyn över fälten helt.
    if (html.classList.contains('rn-m1812-on')) { if (active) setActive(false); return; }
    const want = active && fieldFocused() ? true : mq.matches && stableH >= 520 && stableH >= window.innerWidth;
    if (want !== active) setActive(want);
    if (!active) return;
    html.style.setProperty('--cmx-vh', `${Math.round(stableH)}px`);
    ensureInserted();
    texts();
    html.classList.toggle('rn-cmx-pw', protectedBox.checked || pwUsed);
    html.classList.toggle('rn-cmx-se', isSE());
    // Medan ett fält har fokus ändras ingenting i layouten (tangentbordet flyttar bara hela sidan).
    if (!fieldFocused()) restLayout();
  };

  /* ---------- Tangentbordet ----------
     Sidan är låst (html och body har skärmens höjd och overflow:hidden), så dokumentet kan inte rulla och ingen kod
     här rullar det. Det som flyttar sidan när tangentbordet kommer in är iOS: den synliga ytan (visualViewport)
     skjuts ned så att det markerade fältet hamnar ovanför tangentbordet. Det syns som att sidan åker upp.
     Medan ett fält i biljetten har fokus motverkas den förskjutningen: sidan flyttas ned exakt lika mycket som iOS
     har flyttat den, räknat från läget när fältet fick fokus. Både den synliga ytan (visualViewport.offsetTop) och
     dokumentets rullning (window.scrollY) räknas, eftersom iOS kan använda vilken som helst av dem. Skyddet gäller
     under hela övergången från lösenordsförslaget till tangentbordet, så länge något av fälten har fokus.
     Det som användaren själv rullar med fingret räknas bort, så manuell rullning fungerar som vanligt.
     Allt nollställs när inget fält längre har fokus. Ingen timeout, ingen scrollTo. */
  let userPan = 0;
  let touching = false;
  let vvFrame = 0;
  let base: number | null = null;
  const pagePos = (): number => window.scrollY + (vv ? Math.max(0, vv.offsetTop) : 0);
  const applyVv = (): void => {
    vvFrame = 0;
    if (active && fieldFocused() && base === null) base = pagePos();
    const off = Math.max(0, pagePos() - (base ?? 0));
    if (!active || !fieldFocused()) {
      // När tangentbordet stängs rullar iOS tillbaka i efterhand. Skyddet ligger kvar tills sidan är tillbaka i
      // startläget, så att ingenting studsar. Ett eget tryck på sidan avslutar det direkt.
      if (active && base !== null && !touching && off - userPan > 1) {
        const fix = Math.max(0, Math.round(off - userPan));
        html.style.setProperty('--cmx-vvfix', `${fix}px`);
        html.classList.toggle('rn-cmx-vvfix', fix > 0);
        return;
      }
      base = null;
      userPan = 0;
      html.classList.remove('rn-cmx-vvfix');
      html.style.setProperty('--cmx-vvfix', '0px');
      return;
    }
    if (touching) { userPan = Math.max(0, off - (parseFloat(html.style.getPropertyValue('--cmx-vvfix')) || 0)); return; }
    const fix = Math.max(0, Math.round(off - userPan));
    html.style.setProperty('--cmx-vvfix', `${fix}px`);
    html.classList.toggle('rn-cmx-vvfix', fix > 0);
  };
  const queueVv = (): void => { if (!vvFrame) vvFrame = requestAnimationFrame(applyVv); };
  vv?.addEventListener('scroll', queueVv);
  vv?.addEventListener('resize', queueVv);
  window.addEventListener('scroll', queueVv, { passive: true });
  // Startläget sparas när fältet får fokus, innan iOS hunnit flytta något. Vid fältbyte behålls det första startläget.
  const markBase = (): void => { if (active && base === null) base = pagePos(); };
  text.addEventListener('focus', markBase);
  pw.addEventListener('focus', markBase);
  document.addEventListener('touchstart', (e) => {
    const t = e.target as Element | null;
    // Tryck i fälten och på knapparna räknas inte som manuell rullning.
    if (t && (t.closest('.editor') || t.closest('#pw') || t.closest('button'))) return;
    touching = true;
    if (!fieldFocused() && base !== null) { base = null; userPan = 0; html.classList.remove('rn-cmx-vvfix'); html.style.setProperty('--cmx-vvfix', '0px'); }
  }, { passive: true });
  document.addEventListener('touchend', () => { touching = false; }, { passive: true });
  document.addEventListener('touchcancel', () => { touching = false; }, { passive: true });
  text.addEventListener('focus', queueVv);
  pw.addEventListener('focus', queueVv);
  // Vid fältbyte flyttas fokus direkt till det andra fältet; nollställningen sker först när inget fält har fokus.
  text.addEventListener('blur', queueVv);
  pw.addEventListener('blur', queueVv);
  // Visa/Dölj tar inte fokus från lösenordsfältet, så tangentbordet ligger kvar.
  peek.addEventListener('pointerdown', (e) => { if (document.activeElement === pw) e.preventDefault(); });
  // Tryck utanför fälten stänger tangentbordet.
  document.addEventListener('pointerdown', (e) => {
    if (!active || !fieldFocused()) return;
    const t = e.target as Element | null;
    if (t && (t.closest('.editor') || t.closest('#pw') || t.closest('.cmx-peek') || t.closest('#create'))) return;
    (document.activeElement as HTMLElement | null)?.blur();
  }, true);

  /* Tom text: tillbaka till skrivläget. Spara lösenordet för Visa lösenord. */
  document.addEventListener('click', (e) => {
    const t = e.target as Element | null;
    if (!t || !t.closest('#create')) return;
    if (active && !text.value.trim()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      text.focus({ preventScroll: true });
      return;
    }
    pwUsed = protectedBox.checked && pw.value.length > 0;
    pwSaved = pwUsed ? pw.value : '';
  }, true);

  /* Visa/Dölj i lösenordsfältet */
  peek.addEventListener('click', () => {
    const on = peek.getAttribute('aria-pressed') !== 'true';
    // Visa/Dölj ändrar bara synligheten. Markörens läge sparas och läggs tillbaka, fältet byts aldrig ut.
    const a = pw.selectionStart, b = pw.selectionEnd;
    peek.setAttribute('aria-pressed', String(on));
    pw.classList.toggle('cmx-pw-shown', on);
    texts();
    if (document.activeElement === pw && a !== null && b !== null) pw.setSelectionRange(a, b);
  });
  /* Lösenordsfältet ligger strax ovanför tangentbordets överkant. Vid ett vanligt tryck rullar Safari då upp hela
     sidan för att ge fältet luft ovanför tangentbordet. Trycket fångas därför och fältet får fokus med
     preventScroll, så att sidan står kvar. Markören läggs sist i lösenordet. Gäller bara när fältet inte redan
     har fokus; tryck i ett redan markerat fält fungerar som vanligt (markörflytt, markering). */
  pw.addEventListener('touchend', (e) => {
    if (!active || document.activeElement === pw || pw.hidden) return;
    e.preventDefault();
    pw.focus({ preventScroll: true });
    const end = pw.value.length;
    pw.setSelectionRange(end, end);
  }, { passive: false });
  protectedBox.addEventListener('change', () => {
    window.setTimeout(layout, 0);
    // Textfältet krymper med en övergång. Visa de sista raderna när den är klar.
    window.setTimeout(() => { if (!writing) text.scrollTop = text.scrollHeight; }, 420);
  });

  /* ---------- Efter rivning ---------- */
  const sealedText = (): HTMLElement | null => q('.rn-sealed-status > span:nth-child(2)', summary);
  let sealedOrig = '';
  const rev = (): HTMLElement | null => q('#copy-revoke', result);
  let revOrig = '';

  const revLabel = (): void => {
    const b = rev();
    if (!b) return;
    const node = Array.from(b.childNodes).find((n) => n.nodeType === Node.TEXT_NODE);
    if (!node) return;
    const cur = (node.nodeValue ?? '').trim();
    if (!revOrig) revOrig = cur;
    const want = en() ? 'Revocation link' : 'Återkallelselänk';
    if (cur === revOrig && cur !== want) node.nodeValue = want;
  };

  const ttlText = (): string => {
    const c = q<HTMLInputElement>('input[name=validity]:checked');
    return (c?.nextElementSibling?.textContent ?? '').trim();
  };

  /* Delningsikonerna pulserar i en diagonal våg: fördröjning (kolumn + rad) x 0,12 s i rutnätet med 5 kolumner. */
  const pulseDelays = (): void => {
    const items = Array.from(summary.querySelectorAll<HTMLElement>('#rn-share-row .rn-share-item:not(.rn-share-desktop)'));
    items.forEach((el, i) => el.style.setProperty('--d', `${((i % 5) + Math.floor(i / 5)) * 0.12}s`));
  };

  const decorate = (): void => {
    decorated = true;
    pulseDelays();
    const st = sealedText();
    if (st) { if (!sealedOrig) sealedOrig = st.textContent ?? ''; st.textContent = en() ? 'COPIED' : 'KOPIERAD'; }
    ttlBox.textContent = ttlText();
    revLabel();
    startCipher();
    window.setTimeout(iconLayout, 0);
  };

  const undecorate = (): void => {
    if (!decorated) return;
    decorated = false;
    const st = sealedText();
    if (st && sealedOrig) st.textContent = sealedOrig;
    const b = rev();
    if (b && revOrig) {
      const node = Array.from(b.childNodes).find((n) => n.nodeType === Node.TEXT_NODE);
      if (node) node.nodeValue = revOrig;
    }
    window.clearInterval(cipherTimer);
    window.clearInterval(pwTimer);
    pwShown = false;
    pwBox.hidden = true;
    cipher.hidden = false;
    showPw.setAttribute('aria-pressed', 'false');
    html.classList.remove('rn-cmx-copyfail');
  };

  /* Chiffertexten: centrerad, rullar in från mitten (mittraden först, sedan över och under) */
  const startCipher = (): void => {
    window.clearInterval(cipherTimer);
    const se = isSE();
    const lines = se ? (pwUsed ? 1 : 2) : 3;
    const charW = (se ? 11 : 14) * 0.602;
    const L = html.classList.contains('rn-cmx-fix') ? 32 : Math.max(16, Math.min(se ? 30 : 34, Math.floor((result.clientWidth - 8) / charW)));
    const order = lines === 3 ? [1, 0, 2] : [0, 0, 0];
    const finals: string[] = [];
    cipher.replaceChildren();
    const spans: HTMLSpanElement[] = [];
    for (let i = 0; i < lines; i++) {
      finals.push(rndLine(L));
      const s = document.createElement('span');
      cipher.append(s);
      spans.push(s);
    }
    const t0 = performance.now();
    const encMs = 380 + (pwUsed ? 2400 : 1600);
    const mid = (L - 1) / 2;
    const draw = (): void => {
      const el = performance.now() - t0;
      const enc = el < encMs && !reduced.matches;
      cipher.classList.toggle('is-enc', enc);
      spans.forEach((s, li) => {
        if (!enc) { s.textContent = finals[li] ?? ''; return; }
        const half = Math.max(0, (el - 380 - (order[li] ?? 0) * 220) / 16);
        let out = '';
        for (let i = 0; i < L; i++) out += Math.abs(i - mid) <= half ? rnd() : '\u00a0';
        s.textContent = out;
      });
      if (!enc) window.clearInterval(cipherTimer);
    };
    draw();
    if (!reduced.matches) cipherTimer = window.setInterval(draw, 90);
  };

  /* Visa lösenord: avkrypteras fram, kan inte markeras eller kopieras */
  const showPassword = (): void => {
    window.clearInterval(pwTimer);
    const chars = Array.from(pwSaved);
    pwValue.replaceChildren();
    const spans = chars.map((ch) => { const s = document.createElement('span'); s.textContent = ch; pwValue.append(s); return s; });
    const t0 = performance.now();
    const draw = (): void => {
      const el = performance.now() - t0;
      let busy = false;
      spans.forEach((s, i) => {
        const ch = chars[i] ?? '';
        if (!reduced.matches && el < 150 + i * 45 && ch !== ' ') { s.textContent = rnd(); s.className = 'is-s'; busy = true; }
        else { s.textContent = ch; s.className = ''; }
      });
      if (!busy) window.clearInterval(pwTimer);
    };
    draw();
    pwTimer = window.setInterval(draw, 45);
  };
  showPw.addEventListener('click', () => {
    pwShown = !pwShown;
    showPw.setAttribute('aria-pressed', String(pwShown));
    pwBox.hidden = !pwShown;
    cipher.hidden = pwShown;
    if (pwShown) showPassword(); else { window.clearInterval(pwTimer); pwValue.replaceChildren(); }
    texts();
  });
  pwBox.addEventListener('copy', (e) => e.preventDefault());
  pwBox.addEventListener('contextmenu', (e) => e.preventDefault());

  /* Kopieringen misslyckades: "Länken kopierades inte" + Kopiera länken */
  retry.addEventListener('click', () => { q<HTMLButtonElement>('#copy-again', result)?.click(); });
  const checkCopy = (): void => {
    if (!active || summary.hidden) return;
    const status = (q('#status')?.textContent ?? '').toLowerCase();
    const failed = status.includes('kunde inte') || status.includes('could not');
    const again = (q('#copy-again', result)?.textContent ?? '').toLowerCase();
    const ok = again.includes('kopierad') || again.includes('copied');
    const fail = failed && !ok && !html.classList.contains('rn-cmx-copyok');
    if (ok) html.classList.add('rn-cmx-copyok');
    html.classList.toggle('rn-cmx-copyfail', fail);
    const st = sealedText();
    const want = fail ? (en() ? 'Link was not copied' : 'Länken kopierades inte') : (en() ? 'COPIED' : 'KOPIERAD');
    if (st && st.textContent !== want) st.textContent = want;
  };

  /* Nollställning: Kryptera ny anteckning / lämnar sidan */
  const forget = (): void => {
    pwSaved = '';
    pwUsed = false;
    html.classList.remove('rn-cmx-copyok');
    undecorate();
    window.setTimeout(layout, 0);
  };
  q('#new-note')?.addEventListener('click', forget, true);
  window.addEventListener('pagehide', forget);

  /* ---------- Bevaka sidans tillstånd ---------- */
  const refresh = (): void => {
    if (!active) return;
    const done = !summary.hidden;
    html.classList.toggle('rn-cmx-done', done);
    if (done && !decorated) decorate();
    if (!done && decorated) forget();
    if (done) { revLabel(); checkCopy(); }
    ensureInserted();
  };
  const mo = new MutationObserver((records) => {
    if (records.every((r) => cipher.contains(r.target) || pwBox.contains(r.target))) return;
    refresh();
  });
  mo.observe(ticket, { attributes: true, attributeFilter: ['data-ticket-state', 'hidden', 'data-state'], subtree: true, childList: true, characterData: true });

  mq.addEventListener('change', layout);
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', () => window.setTimeout(layout, 200));
  vv?.addEventListener('resize', layout);
  document.addEventListener('rn-language-change', () => { texts(); if (decorated) { const st = sealedText(); if (st) st.textContent = en() ? 'COPIED' : 'KOPIERAD'; revOrig = ''; revLabel(); } });
  document.fonts?.ready.then(layout).catch(() => undefined);

  layout();
  refresh();
}
