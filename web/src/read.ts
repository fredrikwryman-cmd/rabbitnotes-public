import './stub-burn';
import {rnEvent} from './track';
import './ticket.css';
import '../../reader.mjs';
const status=document.getElementById('status')!, open=document.getElementById('open') as HTMLButtonElement, pw=document.getElementById('pw') as HTMLInputElement, title=document.getElementById('reader-title')!, intro=document.getElementById('reader-intro')!;
const reader=document.querySelector<HTMLElement>('.reader')!, label=document.getElementById('reader-label')!, detail=document.getElementById('reader-detail')!, note=document.getElementById('note')!, next=document.getElementById('reader-new')!;
let timer:ReturnType<typeof setTimeout>|undefined;let rnWasOpened=false;
let rnPasswordReported='';
function present(){
 clearTimeout(timer);const state=status.dataset.state||'';
 // RN-STATS-8B: a wrong password keeps the field visible; a consumed or invalid link hides it.
 if(state==='password_error'&&!pw.hidden){if(rnPasswordReported!==pw.value){rnPasswordReported=pw.value;rnEvent('note_password_error');}}else if(state!=='password_error')rnPasswordReported='';const opened=state==='opened',unavailable=['invalid_read_link','unavailable'].includes(state)||(state==='password_error'&&pw.hidden),fatal=['network_break','integrity_failure','unsupported_crypto'].includes(state)||(state==='server_error'&&open.disabled);const busy=state==='opening';open.firstChild!.textContent=busy?'Öppnar…':'Öppna Krypterad Anteckning';
 reader.dataset.state=opened&&note.textContent!.length>1200?'long_note':state;reader.classList.toggle('opened',opened);reader.classList.toggle('unavailable',unavailable||fatal);reader.setAttribute('aria-busy',String(busy));
 label.textContent=opened?'ÖPPNAD':unavailable||fatal?'OTILLGÄNGLIG':'FÖRSEGLAD';
 title.textContent=opened?'':unavailable?'Anteckningen är inte tillgänglig.':fatal?(state==='unsupported_crypto'?'Webbläsaren stöds inte':'Anteckningen kunde inte öppnas.'):pw.hidden?'Krypterad Privat Anteckning':'Lösenord krävs';
 intro.hidden=opened||unavailable||fatal;document.getElementById('reader-pw-label')!.hidden=pw.hidden;document.getElementById('reader-note-hint')!.hidden=!opened;open.hidden=opened||unavailable||fatal;next.hidden=!(opened||unavailable||fatal||state==='password_error'&&pw.hidden);detail.hidden=true;detail.textContent='';
 if(state==='password_error')pw.setAttribute('aria-invalid','true');else pw.removeAttribute('aria-invalid');
 const messages:Record<string,string>={network_break:'Anslutningen bröts. Anteckningen kan redan ha förbrukats.',server_error:'Öppningen kunde inte bekräftas. Anteckningen kan redan ha förbrukats.',integrity_failure:'Anteckningen kunde inte verifieras. Den kan redan ha förbrukats.',unsupported_crypto:'Använd en webbläsare med stöd för säker kryptografi.'};
 if(messages[state]){detail.textContent=messages[state];detail.hidden=false;}
 if(state==='temporary_block'){const seconds=Number(status.dataset.retry);detail.hidden=false;if(Number.isSafeInteger(seconds)&&seconds>0){const until=performance.now()+seconds*1000;const tick=()=>{const left=Math.max(0,Math.ceil((until-performance.now())/1000));detail.textContent=left?'Försök igen om cirka '+left+' sekunder.':'Du kan försöka igen.';if(left)timer=setTimeout(tick,1000);};tick();}else detail.textContent='Försök igen senare.';}
 if(opened){if(!rnWasOpened){document.dispatchEvent(new Event('rn-confirmed-action'));}note.focus({preventScroll:true});}rnWasOpened=opened;
}
new MutationObserver(present).observe(status,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['data-state','data-retry']});present();
addEventListener('pagehide',()=>{clearTimeout(timer);detail.textContent='';detail.hidden=true;});

/* RN-READER-HOLD-COPY */
const rnPaper=document.getElementById('note');if(rnPaper){let started=0;let x=0,y=0;let busy=false;rnPaper.addEventListener('pointerdown',e=>{if(e.button!==0||!rnPaper.textContent)return;started=performance.now();x=e.clientX;y=e.clientY;rnPaper.dataset.hold='1';});const cancel=()=>{started=0;delete rnPaper.dataset.hold;};rnPaper.addEventListener('pointercancel',cancel);rnPaper.addEventListener('pointerleave',cancel);rnPaper.addEventListener('pointermove',e=>{if(Math.abs(e.clientX-x)>10||Math.abs(e.clientY-y)>10)cancel();});rnPaper.addEventListener('pointerup',async()=>{const held=started&&performance.now()-started>=450;cancel();if(!held||busy||!rnPaper.textContent||(rnPaper.dataset.revealing&&!rnPaper.dataset.revealComplete))return;busy=true;try{await navigator.clipboard.writeText(rnPaper.textContent||String());rnPaper.dataset.copied='1';document.dispatchEvent(new Event('rn-confirmed-action'));setTimeout(()=>delete rnPaper.dataset.copied,1600);}catch{const status=document.getElementById('status');if(status)status.textContent=document.documentElement.lang==='en'?'Copy manually.':'Kopiera manuellt.';}finally{busy=false;}});window.addEventListener('pagehide',cancel);window.addEventListener('blur',cancel);}

/* RN-READER-CIPHER */
{const mq=matchMedia(`(min-width:0px)`);let frame=0;let layer:HTMLElement|null=null;function stop(){cancelAnimationFrame(frame);layer?.remove();layer=null;}function sync(){if(!mq.matches||reader.dataset.state!==`sealed`){stop();return;}if(layer)return;layer=document.createElement(`div`);layer.className=`rn-cipher-layer rn-reader-cipher`;layer.setAttribute(`aria-hidden`,`true`);reader.querySelector(`.summary`)!.append(layer);const alphabet=`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=`;const random=()=>alphabet[Math.floor(Math.random()*alphabet.length)];const rnProbe=document.createElement(`span`);rnProbe.textContent=`MMMMMMMMMM`;rnProbe.style.cssText=`position:absolute;visibility:hidden;white-space:pre`;layer.append(rnProbe);const rnChar=rnProbe.getBoundingClientRect().width/10||9.6;rnProbe.remove();const count=Math.max(1,Math.floor(layer.clientWidth/rnChar))*(matchMedia(`(max-width:700px)`).matches?3:6);const final=Array.from({length:count},random);const start=performance.now();const reduced=matchMedia(`(prefers-reduced-motion: reduce)`).matches;let last=-100;function draw(now:number){if(!layer)return;const elapsed=now-start;if(elapsed-last>=70||reduced){last=elapsed;const fragment=document.createDocumentFragment();for(let i=0;i<count;i++){const age=elapsed-i*30;if(!reduced&&age<0)break;const span=document.createElement(`span`);if(!reduced&&age<900){span.className=`rn-cipher-active`;span.textContent=random();}else span.textContent=final[i];fragment.append(span);}layer.replaceChildren(fragment);}if(!reduced&&elapsed<(count-1)*30+970)frame=requestAnimationFrame(draw);}draw(start);}new MutationObserver(sync).observe(reader,{attributes:true,attributeFilter:[`data-state`]});mq.addEventListener(`change`,sync);addEventListener(`pagehide`,stop);sync();}

/* RN-DESKTOP-PLAINTEXT-REVEAL */ /* RN-DESKTOP-REVEAL-GROWTH */ {
let frame = 0;
let layer: HTMLElement | null = null;
let skip: HTMLButtonElement | null = null;
let shown = false;
let final: string[] = [];
let compactHeight = 0;
let contentPadding = 0;
let lastHeight = -1;
const mq = matchMedia('(min-width:0px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function randomSource() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let turn = 0;
  const groups = [alphabet.slice(0, 26), alphabet.slice(26, 52), alphabet.slice(52, 62), alphabet.slice(62)];
  return () => {
    const group = groups[turn++ % groups.length];
    return group[Math.floor(Math.random() * group.length)];
  };
}

function clearRuntime() {
  cancelAnimationFrame(frame);
  frame = 0;
  skip?.remove();
  skip = null;
  layer = null;
  final = [];
  compactHeight = 0;
  contentPadding = 0;
  lastHeight = -1;
  note.style.height = '';
  note.style.overflow = '';
  delete note.dataset.revealing;
}

// RN-01: när läsvyn lämnas (pagehide, eller när läget inte längre är "opened") avbryts animationen,
// den tillfälliga kopian av anteckningen töms och textytan rensas. Inget skrivs tillbaka.
function wipe() {
  cancelAnimationFrame(frame);
  frame = 0;
  layer?.replaceChildren();
  final.length = 0;
  note.replaceChildren();
  delete note.dataset.revealComplete;
  clearRuntime();
  shown = false;
}

function finishReveal() {
  if (!layer) return;
  cancelAnimationFrame(frame);
  frame = 0;
  const fragment = document.createDocumentFragment();
  for (const ch of final) {
    const span = document.createElement('span');
    span.textContent = ch;
    fragment.append(span);
  }
  layer.replaceChildren(fragment);
  layer.removeAttribute('aria-hidden');
  const target = Math.max(compactHeight, Math.ceil(layer.scrollHeight + contentPadding));
  if (target !== lastHeight) lastHeight = target;
  note.style.height = target + 'px';
  note.style.overflow = 'visible';
  delete note.dataset.revealing;
  note.dataset.revealComplete = '1';
  // RN-SKIP-HOLD: keep the skip button's space so the buttons below never move.
  if (skip) {
    skip.style.visibility = 'hidden';
    skip.disabled = true;
    skip.tabIndex = -1;
    skip.setAttribute('aria-hidden', 'true');
  }
  layer = null;
  final = [];
}

function renderComplete() {
  finishReveal();
}

function syncHeight() {
  if (!layer) return;
  const target = Math.max(compactHeight, Math.ceil(layer.scrollHeight + contentPadding));
  if (target === lastHeight) return;
  lastHeight = target;
  note.style.height = target + 'px';
}

function reveal() {
  if (status.dataset.state !== 'opened') {
    wipe();
    return;
  }
  if (!mq.matches) {
    finishReveal();
    return;
  }
  if (shown || note.dataset.revealComplete || !note.textContent) return;
  shown = true;
  final = Array.from(note.textContent);
  const randomChar = randomSource();
  layer = document.createElement('div');
  layer.className = 'rn-cipher-layer rn-decrypt-overlay';
  layer.setAttribute('aria-hidden', 'true');
  note.dataset.revealing = '1';
  note.replaceChildren(layer);
  const computed = getComputedStyle(note);
  compactHeight = note.getBoundingClientRect().height;
  contentPadding = Number.parseFloat(computed.paddingTop) + Number.parseFloat(computed.paddingBottom);
  note.style.height = compactHeight + 'px';
  note.style.overflow = 'hidden';
  skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'secondary rn-reveal-skip';
  skip.textContent = document.documentElement.lang === 'en' ? 'Show full message now' : 'Visa hela meddelandet direkt';
  skip.addEventListener('click', renderComplete);
  note.after(skip);
  const start = performance.now();
  let last = -100;

  function draw(now: number) {
    if (!layer || status.dataset.state !== 'opened') return;
    const elapsed = now - start;
    if (elapsed - last < 70 && !reduced.matches) {
      frame = requestAnimationFrame(draw);
      return;
    }
    last = elapsed;
    const fragment = document.createDocumentFragment();
    let waiting = false;
    for (let i = 0; i < final.length; i++) {
      const age = elapsed - i * 30;
      if (!reduced.matches && age < 0) {
        waiting = true;
        break;
      }
      const span = document.createElement('span');
      if (!reduced.matches && age < 900 && !/\s/.test(final[i])) {
        span.className = 'rn-cipher-active';
        span.textContent = randomChar();
        waiting = true;
      } else {
        span.textContent = final[i];
      }
      fragment.append(span);
    }
    layer.replaceChildren(fragment);
    syncHeight();
    if (!waiting) {
      finishReveal();
      return;
    }
    frame = requestAnimationFrame(draw);
  }

  if (reduced.matches) renderComplete();
  else draw(start);
}

new MutationObserver(reveal).observe(reader, { attributes: true, attributeFilter: ['data-state'] });
addEventListener('pagehide', wipe);
mq.addEventListener('change', () => finishReveal());
reveal();
}
async function rnVisualReference(link:string){const bytes=new TextEncoder().encode(new URL(link,location.href).hash);const digest=new Uint8Array(await crypto.subtle.digest(`SHA-256`,bytes));return Array.from(digest.slice(0,6),v=>v.toString(16).padStart(2,`0`)).join(``).toUpperCase();}

