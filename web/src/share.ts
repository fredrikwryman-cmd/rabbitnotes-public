import './share-desktop.css';
import {rnEvent} from './track';
// RN-SHARE-01: local vector art and explicit, user-initiated sharing only.
const RN_SVG = 'http://www.w3.org/2000/svg';
const RN_ART: Record<string,string> = {
 "applemessages": '<rect x="7" y="7" width="54" height="54" rx="14" fill="#31d259"/><path d="M17 33c0-9 8-15 17-15s17 6 17 15-8 15-17 15l-7-1-9 5 3-9c-3-3-4-6-4-10z" fill="#fff" stroke="none"/>',
 "googlemessages": '<rect x="7" y="7" width="54" height="54" rx="14" fill="#eaf2ff"/><path d="M15 27a8 8 0 0 1 8-8h23a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8H29l-10 6 2-7a8 8 0 0 1-6-7z" fill="#2976ea" stroke="none"/><circle cx="26" cy="33" r="2" fill="#fff" stroke="none"/><circle cx="34" cy="33" r="2" fill="#fff" stroke="none"/><circle cx="42" cy="33" r="2" fill="#fff" stroke="none"/>',
 "protonmail": '<rect x="7" y="7" width="54" height="54" rx="14" fill="#6d4aff"/><rect x="16" y="21" width="36" height="26" rx="5" fill="#f3edff" stroke="none"/><path d="M17 25l17 12 17-12" stroke="#ad97ff" stroke-width="4"/>',
 "line": '<rect x="7" y="7" width="54" height="54" rx="14" fill="#16bf61"/><path d="M16 32c0-9 8-15 18-15s18 6 18 15c0 11-11 16-21 20l1-6c-9-1-16-6-16-14z" fill="#fff" stroke="none"/><path d="M21 27v9h5m4-9v9m4 0v-9l6 9v-9m4 0h5m-5 0v9h5m-5-5h4" stroke="#148747" stroke-width="1.7"/>',
 "wechat": '<rect x="7" y="7" width="54" height="54" rx="14" fill="#13b856"/><path d="M13 29c0-7 7-12 15-12s15 5 15 12-7 12-15 12l-5-1-8 4 2-7c-3-2-4-5-4-8z" fill="#fff" stroke="#158945"/><path d="M27 39c0-7 7-12 15-12s15 5 15 12-7 12-15 12l-5-1-7 4 2-7c-3-2-5-5-5-8z" fill="#e3ffe8" stroke="#158945"/><circle cx="23" cy="26" r="1.6" fill="#137c43" stroke="none"/><circle cx="31" cy="26" r="1.6" fill="#137c43" stroke="none"/><circle cx="38" cy="37" r="1.6" fill="#137c43" stroke="none"/><circle cx="46" cy="37" r="1.6" fill="#137c43" stroke="none"/>',

 // RN-SHARE-02
 sms:`<path fill="#32E642" d="M32 6C15 6 5 17 5 31c0 10 5 17 13 21l-4 9 15-7h4c17 0 27-10 27-24S49 6 32 6Z"/><path fill="white" stroke="none" d="M18 29a4 4 0 1 0 8 0 4 4 0 1 0-8 0m10 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0m10 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0"/>`,
 snapchat:`<rect x="5" y="5" width="55" height="55" rx="13" fill="#FFED00"/><path fill="white" d="M32 13c-10 0-14 8-13 18l-7 3q-3 3 6 5c-1 5-6 7-10 9q6 4 12 3l3 5q5-2 9-1 5-1 10 1l3-5q7 1 12-3c-6-2-10-5-11-9q9-2 6-5l-7-3c1-10-3-18-13-18Z"/>`,
 instagram:`<rect x="6" y="6" width="53" height="53" rx="13" fill="#D83A87"/><path fill="#F78C38" stroke="none" d="M8 36 57 16v30q0 11-11 11H19Q8 57 8 45Z"/><rect x="15" y="15" width="35" height="35" rx="9" fill="none" stroke="white" stroke-width="4"/><circle cx="32.5" cy="32.5" r="9" fill="none" stroke="white" stroke-width="4"/><circle cx="43" cy="22" r="2.5" fill="white" stroke="none"/>`,
 signal:`<path fill="#3268E8" d="M32 5a26 26 0 0 0-22 40L5 58l15-5A26 26 0 1 0 32 5Z"/><path fill="none" stroke="white" stroke-width="3" stroke-dasharray="4 4" d="M32 11a20 20 0 0 0-17 32l-4 9 11-4A20 20 0 1 0 32 11Z"/><path fill="white" stroke="none" d="M32 17a14 14 0 0 0-12 22l-3 7 8-3a14 14 0 1 0 7-26Z"/>`,
 tiktok:`<rect x="5" y="5" width="55" height="55" rx="12" fill="#171916"/><path fill="none" stroke="#25F4EE" stroke-width="8" d="M34 14v29a10 10 0 1 1-10-10m10-19q3 14 15 14"/><path fill="none" stroke="#FE2C55" stroke-width="8" d="M39 17v29a10 10 0 1 1-10-10m10-19q3 14 15 14"/><path fill="none" stroke="white" stroke-width="7" d="M36 15v29a10 10 0 1 1-10-10m10-19q3 14 15 14"/>`,
 viber:`<path fill="#8265CF" d="M12 8h40q8 0 8 9v27q0 9-8 9H30L15 61V52Q5 51 5 43V17q0-9 7-9Z"/><path fill="white" d="M22 18q-8 0-6 9 4 15 21 21 8 2 11-7l-9-5-4 4q-9-4-12-12l4-4Z"/><path stroke="white" fill="none" d="M35 15q14 1 15 16M35 22q7 1 8 9"/>`,
 linkedin:`<rect x="5" y="5" width="55" height="55" rx="6" fill="#0878B5"/><circle cx="18" cy="19" r="5" fill="white" stroke="none"/><path fill="white" stroke="none" d="M13 28h10v23H13Zm15 0h9v4q4-5 10-5 8 0 8 12v12H45V39q0-5-4-5t-4 5v12h-9Z"/>`,
 googlechat:`<path fill="#34A853" d="M9 10h47v37H34L19 59V47H9Z"/><path fill="#4285F4" d="M9 10h14v37H9Z"/><path fill="#FBBC04" d="M23 10h33v13H23Z"/><path fill="white" stroke="none" d="M23 24h21v4H23Zm0 9h15v4H23Z"/>`,
 x:`<rect x="5" y="5" width="55" height="55" rx="9" fill="#171916"/><path fill="white" stroke="none" d="M15 14h10l25 37H40Zm34 0h-6L15 51h6Z"/>`,
 whatsapp:`<path fill="#25D366" d="M31 5a26 26 0 0 0-22 40L5 58l14-4a26 26 0 1 0 12-49Z"/><path fill="white" d="M21 16c-4-1-8 5-6 10 5 13 13 20 24 22 5 1 10-4 9-8l-9-5-5 5c-7-3-11-8-13-13l4-4Z"/>`,
 messenger:`<path fill="#168AFF" d="M32 6C17 6 6 17 6 31c0 9 5 16 11 20v9l12-7h4c15 0 26-10 26-24S47 6 32 6Z"/><path fill="white" d="m14 36 14-16 10 9 13-9-14 17-10-9Z"/>`,
 telegram:`<path fill="#26BFE8" d="M4 28 59 7 47 57 30 43 20 52l1-17Z"/><path fill="#F7FEFF" d="m21 35 27-19-18 27-10 9Z"/><path fill="#169BC2" d="m30 43 17 14 12-50-11 9Z"/>`,
 gmail:`<path fill="#FFF" d="M7 16h50v36H7Z"/><path fill="#F44336" d="M7 14 32 32 57 14v14L32 46 7 28Z"/><path fill="#D93025" d="M7 14v38h9V21Z"/><path fill="#EA4335" d="M57 14v38h-9V21Z"/>`,
 outlook:`<path fill="#31B8EC" d="M26 16h31v35H26Z"/><path fill="#0B73C9" d="m26 25 15 13 16-13v26H26Z"/><path fill="#087CD5" d="m5 13 33-7v52L5 51Z"/><ellipse cx="21" cy="32" rx="8" ry="12" fill="none" stroke="white" stroke-width="4"/>`,
 teams:`<circle cx="39" cy="14" r="10" fill="#8E85E6"/><circle cx="54" cy="22" r="7" fill="#7972CE"/><path fill="#7871C8" d="M44 31h15v14q0 11-11 11H39Z"/><path fill="#938BEF" d="M23 27h25v18q0 14-13 14T22 45Z"/><rect x="5" y="23" width="29" height="31" rx="2" fill="#5148AD"/><path fill="none" stroke="white" stroke-width="5" d="M12 32h15m-7 0v15"/>`,
 discord:`<path fill="#7979F5" d="m18 13 10-3 3 5h4l3-5 10 3c8 11 11 22 11 35l-13 7-5-8q-9 4-18 0l-5 8-13-7c0-13 4-24 13-35Z"/><ellipse cx="23" cy="33" rx="4.5" ry="6" fill="white"/><ellipse cx="42" cy="33" rx="4.5" ry="6" fill="white"/><path fill="none" d="M20 43q12 6 24 0"/>`,
 slack:`<rect x="22" y="4" width="13" height="30" rx="6.5" fill="#36C5F0"/><path fill="#36C5F0" d="M17 28H10a6.5 6.5 0 1 1 7-6.5Z"/><rect x="39" y="22" width="25" height="13" rx="6.5" fill="#2EB67D"/><path fill="#2EB67D" d="M39 17V10a6.5 6.5 0 1 1 6.5 7Z"/><rect x="30" y="39" width="13" height="25" rx="6.5" fill="#ECB22E"/><path fill="#ECB22E" d="M48 39h7a6.5 6.5 0 1 1-7 6.5Z"/><rect x="4" y="30" width="22" height="13" rx="6.5" fill="#E01E5A"/><path fill="#E01E5A" d="M26 48v7a6.5 6.5 0 1 1-6.5-7Z"/>`,
 share:`<path d="m18 31 30-17M18 33l30 17" fill="none" stroke-width="7"/><circle cx="13" cy="32" r="10" fill="#32E642"/><circle cx="49" cy="12" r="10" fill="#32E642"/><circle cx="49" cy="52" r="10" fill="#32E642"/>`,
 email:`<rect x="5" y="13" width="54" height="39" rx="3" fill="white"/><path d="m5 16 27 21 27-21" fill="none" stroke="#E34235" stroke-width="5"/><path d="m5 16 27 21 27-21" fill="none" stroke-width="2"/>`
};
type Destination={id:string;name:string;url?:string;view:'all'|'desktop'|'mobile'};
const RN_DEST:Destination[]=[
 {"id":"applemessages","name":"iMessage","view":"desktop"},
 {"id":"googlemessages","name":"Google Meddelanden","url":"https://messages.google.com/web/","view":"desktop"},
 {"id":"protonmail","name":"Proton Mail","url":"https://mail.proton.me/","view":"desktop"},
 {"id":"line","name":"LINE","url":"https://www.line.me/en/","view":"desktop"},
 {"id":"wechat","name":"WeChat","url":"https://web.wechat.com/","view":"desktop"},

 {"id":"sms","name":"SMS / iMessage / RCS","view":"mobile"},
 {"id":"whatsapp","name":"WhatsApp","url":"https://web.whatsapp.com/","view":"all"},
 {"id":"messenger","name":"Messenger","url":"https://www.messenger.com/","view":"all"},
 {"id":"snapchat","name":"Snapchat","url":"https://web.snapchat.com/","view":"all"},
 {"id":"instagram","name":"Instagram Direct","url":"https://www.instagram.com/direct/inbox/","view":"all"},
 {"id":"signal","name":"Signal","view":"all"},
 {"id":"telegram","name":"Telegram","url":"https://web.telegram.org/","view":"all"},
 {"id":"discord","name":"Discord","url":"https://discord.com/app","view":"all"},
 {"id":"tiktok","name":"TikTok","url":"https://www.tiktok.com/messages","view":"all"},
 {"id":"teams","name":"Microsoft Teams","url":"https://teams.microsoft.com/","view":"all"},
 {"id":"gmail","name":"Gmail","url":"https://mail.google.com/","view":"all"},
 {"id":"outlook","name":"Outlook","url":"https://outlook.live.com/mail/","view":"all"},
 {"id":"slack","name":"Slack","url":"https://app.slack.com/","view":"all"},
 {"id":"email","name":"E-post","view":"mobile"},
 {"id":"share","name":"Dela","view":"mobile"},
 {"id":"viber","name":"Viber","url":"https://www.viber.com/","view":"desktop"},
 {"id":"linkedin","name":"LinkedIn","url":"https://www.linkedin.com/messaging/","view":"desktop"},
 {"id":"googlechat","name":"Google Chat","url":"https://chat.google.com/","view":"desktop"},
 {"id":"x","name":"X","url":"https://x.com/messages","view":"desktop"}
];
function icon(id:string):SVGElement{
 const svg=document.createElementNS(RN_SVG,'svg');
 const attrs={'viewBox':'0 0 68 68','fill':'none','stroke':'#171916','stroke-width':'2.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true','focusable':'false'};
 for(const [key,value] of Object.entries(attrs))svg.setAttribute(key,value);
 for(const match of RN_ART[id].matchAll(/<([a-z]+) +([^<>]*?)[/]>/g)){
 const child=document.createElementNS(RN_SVG,match[1]);
 for(const attr of match[2].matchAll(/([a-zA-Z0-9_-]+)="([^"]*)"/g))child.setAttribute(attr[1],attr[2]);
 svg.appendChild(child);
 }
 return svg;
}
export function mountShare(readLink:HTMLTextAreaElement,result:HTMLElement,status:HTMLElement){
 const row=document.createElement('div');row.id='rn-share-row';row.hidden=true;row.setAttribute('role','group');
 const anchor=document.getElementById('valid-summary');if(!anchor)throw Error('Missing share anchor');anchor.after(row);
 let active=false,epoch=0;
 const en=()=>document.documentElement.lang==='en';
 const say=(sv:string,eng:string)=>{status.textContent=en()?eng:sv;};
 function validLink(){try{const u=new URL(readLink.value);return active&&!result.hidden&&u.origin===location.origin&&/^\/(?:sv\/|en\/)?n$/.test(u.pathname)&&(!u.search||/^\?b=[1-5]$/.test(u.search))&&u.hash.length>1?u.href:'';}catch{return '';}}
 function hide(){active=false;epoch++;row.hidden=true;}
 function reveal(){active=true;if(!validLink()){hide();return;}row.hidden=false;}
 const buttons:Array<[HTMLButtonElement,Destination]>=[];

 const desktopShare = matchMedia('(min-width:701px)');
 const desktopOrder = [
  'applemessages','googlemessages','whatsapp','messenger','signal','telegram','viber',
  'line','wechat','snapchat','instagram','discord','tiktok','x',
  'gmail','outlook','protonmail','teams','slack','googlechat','linkedin',
 ];
 const waveDelay = [0,.16,.48,.56,.91,1.03,1.42,.19,.37,.45,.81,1.09,1.29,1.52,.31,.48,.74,.85,1.12,1.55,1.65];
 const waveLift = [.052,.065,.039,.074,.051,.063,.044,.068,.045,.078,.052,.038,.070,.055,.043,.071,.054,.067,.047,.059,.079];
 const desktopLabels = new Map<string,HTMLSpanElement>();
 row.classList.add('rn-share-grid-21');
 function updateDesktopLabels(){
  for(const [b,d] of buttons){
   const label=desktopLabels.get(d.id);
   const name=d.id==='googlemessages'?(en()?'Google Messages':'Google Meddelanden'):
     d.id==='instagram'?'Instagram':d.id==='teams'?'Teams':d.name;
   if(label)label.textContent=name;
   const hint=d.id==='applemessages'?(en()?'Copy the link for Apple Messages':'Kopiera länken för Apple Meddelanden'):
     d.id==='googlemessages'?(en()?'Open Google Messages and paste the link':'Öppna Google Meddelanden och klistra in länken'):
     d.id==='line'?(en()?'Copy the link and open the LINE website':'Kopiera länken och öppna LINE:s webbplats'):'';
   if(hint){b.title=hint;b.setAttribute('aria-label',hint);}
  }
 }
 function orderShareButtons(){
  if(!desktopShare.matches){for(const [b] of buttons)row.append(b);return;}
  const found=new Map(buttons.map(([b,d])=>[d.id,b] as const));
  for(const [i,id] of desktopOrder.entries()){
   const b=found.get(id);
   if(!b)continue;
   const lift=waveLift[i]*2.12+.012;
   b.style.setProperty('--rn-desktop-delay',(waveDelay[i]*1.58-3.05).toFixed(3)+'s');
   b.style.setProperty('--rn-desktop-peak',(1+lift).toFixed(4));
   b.style.setProperty('--rn-desktop-soft',(1+lift*.52).toFixed(4));
   b.style.setProperty('--rn-desktop-dip',(1-lift*.18).toFixed(4));
   row.append(b);
  }
 }
 function language(){row.setAttribute('aria-label',en()?'Share note':'Dela anteckning');for(const [b,d] of buttons){const name=d.id==='share'?(en()?'More sharing options (including messages)':'Fler delningsalternativ (inklusive Meddelanden)'):d.id==='email'?(en()?'Email':'E-post'):d.name;const label=d.id==='signal'?(en()?'Signal — choose Signal in the system share menu, or paste manually':'Signal — välj Signal i delningsmenyn eller klistra in manuellt'):d.url?(en()?`Open ${name} and paste the link`:`Öppna ${name} och klistra in länken`):name;b.title=label;b.setAttribute('aria-label',label);}}
 for(const d of RN_DEST){
  // Keep the full grid; unavailable native share falls back to copy feedback.
  const b=document.createElement('button');b.type='button';b.className=`rn-share-item rn-share-${d.view}`;b.dataset.service=d.id;b.append(icon(d.id));row.append(b);buttons.push([b,d]);
  if(d.view!=='mobile'){
   const label=document.createElement('span');
   label.className='rn-share-desktop-label';
   label.setAttribute('aria-hidden','true');
   desktopLabels.set(d.id,label);
   b.append(label);
  }

  b.addEventListener('click',async()=>{
   rnEvent('share');
   const link=validLink();if(!link)return;const current=epoch;

   if(d.view==='desktop'&&!desktopShare.matches)return;
   if(d.id==='applemessages'){
    try{
     await navigator.clipboard.writeText(link);
     if(epoch===current&&validLink()===link)say(
      'Länken är kopierad. På en Mac kan du klistra in den i Meddelanden.',
      'Link copied. On a Mac, paste it into Messages.',
     );
    }catch{if(epoch===current)say('Kopiera länken manuellt.','Copy the link manually.');}
    return;
   }
   if(d.id==='sms'){location.href='sms:';return;}
   if(d.id==='signal'||d.id==='share'){
    if(typeof navigator.share!=='function'){say('Länken är kopierad. Öppna önskad app och klistra in den.','Encrypted link copied. Open your preferred app and paste it.');return;}
    try{await navigator.share({url:link});}catch(e){if(epoch===current&&!(e instanceof DOMException&&e.name==='AbortError'))say('Delning kunde inte öppnas.','Could not open sharing.');}return;
   }
   if(d.id==='email'){location.href='mailto:?body='+encodeURIComponent(link);return;}
   if(!d.url)return;
   // RN-SHARE-04: app first, best-effort browser fallback.
   if(matchMedia('(max-width:700px)').matches){
    const apps:Record<string,string>={"messenger":"fb-messenger://","snapchat":"snapchat://","instagram":"instagram://","telegram":"tg://","discord":"discord://","tiktok":"snssdk1233://","teams":"msteams://","gmail":"googlegmail://","outlook":"ms-outlook://","slack":"slack://open"};
    const webs:Record<string,string>={"whatsapp":"https://api.whatsapp.com/send","messenger":"https://www.messenger.com/","snapchat":"https://web.snapchat.com/","instagram":"https://www.instagram.com/direct/inbox/","telegram":"https://web.telegram.org/"};
    const fallback=webs[d.id]||d.url;
    const native=apps[d.id];
    const open=(url:string)=>{const a=document.createElement('a');a.href=url;a.rel='noopener noreferrer';a.target='_blank';a.click();};
    if(!native){open(fallback);return;}
    let timer:number=0;let cancelled=false;const started=Date.now();
    const cancel=()=>{cancelled=true;window.clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',cancel);};
    const visibility=()=>{if(document.hidden)cancel();};
    document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',cancel,{once:true});
    timer=window.setTimeout(()=>{const shouldOpen=!cancelled&&!document.hidden&&Date.now()-started<3500&&epoch===current&&validLink()===link;cancel();if(shouldOpen)location.assign(fallback);},1800);
    try{location.assign(native);}catch{cancel();open(fallback);}return;
   }
   // Open a blank tab during the click, but never transmit the private link to the service URL.
   let win:Window|null=null;
   try{const copying=navigator.clipboard.writeText(link);win=window.open('about:blank','_blank');if(win)win.opener=null;await copying;if(epoch!==current||validLink()!==link){win?.close();return;}if(!win){say('Delningsfönstret blockerades. Öppna appen och klistra in länken.','Sharing window was blocked. Open the app and paste the link.');return;}const mobile=matchMedia('(max-width:700px)').matches;win.location.replace(mobile&&d.id==='whatsapp'?'https://wa.me/':mobile&&d.id==='snapchat'?'https://www.snapchat.com/':d.url);say('Krypterad länk kopierad','Encrypted link copied');}catch{win?.close();if(epoch===current)say('Kopiera länken manuellt.','Copy the link manually.');}
  });
 }
 orderShareButtons();
 desktopShare.addEventListener('change',orderShareButtons);
 language();updateDesktopLabels();document.addEventListener('rn-language-change',()=>{const wasActive=active;hide();language();updateDesktopLabels();if(wasActive)reveal();});
 return {hide,reveal};
}
