import {createHash,randomBytes} from 'node:crypto';
// RN-STATS-8A: counters live in memory and are written to the database only when the
// hourly sweep runs or the process shuts down. Nothing here identifies a visitor: the
// per-day code is a one-way hash over a random daily salt that never leaves memory and
// is thrown away at midnight, Stockholm time, together with every code made from it.
const DAG=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'});
const TIMME=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',hour:'2-digit',hour12:false});
export const dayKey=t=>DAG.format(t);
export const hourKey=t=>TIMME.format(t).padStart(2,'0');

// Robots are counted apart and never reach the visitor figures.
const BOT=/bot\b|bots?\/|crawl|spider|slurp|uptimerobot|pingdom|headlesschrome|phantomjs|curl\/|wget\/|python-requests|go-http-client|libwww|httpclient|facebookexternalhit|embedly|quora link preview|whatsapp|telegrambot|discordbot|slackbot|twitterbot|linkedinbot|archive\.org|semrush|ahrefs|mj12|dotbot|petalbot|yandex|baiduspider|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-web|perplexitybot|ccbot|applebot|bingbot|googlebot|google-extended|duckduckbot|bytespider|meta-externalagent/i;
const PLATTA=/ipad|tablet|playbook|silk|kindle|(android(?!.*mobile))/i;
const MOBIL=/mobile|iphone|ipod|android|windows phone|blackberry|opera mini/i;
// A fixed list keeps the key space bounded; anything else becomes "annan".
const KALLOR=['google.com','google.se','bing.com','duckduckgo.com','ecosia.org','startpage.com','brave.com','yahoo.com','yandex.com','reddit.com','chatgpt.com','openai.com','perplexity.ai','claude.ai','gemini.google.com','copilot.microsoft.com','news.ycombinator.com','github.com','facebook.com','instagram.com','linkedin.com','x.com','t.co','youtube.com','medium.com','producthunt.com'];
export const HANDELSER=Object.freeze(['share','copy_link','copy_again','lang_switch','theme_switch','note_password_on','note_password_error']);
const TTL=['1h','24h','7d','30d'];

export function enhet(ua){const s=typeof ua==='string'?ua:'';return PLATTA.test(s)?'tablet':MOBIL.test(s)?'mobile':'desktop';}
export function arRobot(ua,path){return path==='/healthz'||BOT.test(typeof ua==='string'?ua:'');}
export function kalla(referer,egenVard){
  if(typeof referer!=='string'||!referer)return 'direkt';
  let v;try{v=new URL(referer).hostname.toLowerCase().replace(/^www\./,'')}catch{return 'annan'}
  if(!v)return 'annan';
  if(v===egenVard||v.endsWith('.'+egenVard)||v==='rabbitnotes.se'||v==='rabbitnotes.onrender.com')return 'direkt';
  return KALLOR.includes(v)?v:'annan';
}
export function ctSpann(n){return n<200?'under_200':n<1000?'200_999':n<5000?'1000_4999':'5000_plus';}
export function fordrojning(ms){return ms<300000?'under_5min':ms<3600000?'under_1h':ms<86400000?'under_24h':'langre'}

export function stats({now=Date.now,random=randomBytes,maxKoder=20000}={}){
  // RN-STATS-8B: koder ar en Map kod -> senaste sidvisning, sa att ett besok (session)
  // gar att skilja fran en unik besokare. Vardet ar en tidsstampel, aldrig en identitet,
  // och hela tabellen raderas vid midnatt tillsammans med saltet.
  const SESSION=30*60*1000;
  let salt=random(32),dag=dayKey(now()),koder=new Map(),avsandare=new Set(),skapade=new Map();
  const raknare=new Map();                       // "dag\u0000nyckel" -> antal
  const rullaOmDygnetBytt=t=>{const d=dayKey(t);if(d!==dag){dag=d;salt=random(32);koder.clear();avsandare.clear();skapade.clear();}return d;};
  // One-way, salted with a value that only exists in this process and only for today.
  const kod=(ip,ua)=>createHash('sha256').update(String(ip??'')).update('\u0000').update(String(ua??'')).update('\u0000').update(salt).digest('base64');
  const rakna=(d,nyckel,n=1)=>{const k=d+'\u0000'+nyckel;raknare.set(k,(raknare.get(k)??0)+n);};

  return {
    get dag(){return dag},
    get antalNycklar(){return raknare.size},
    get antalKoder(){return koder.size},
    _saltProv(){return salt.toString('hex').slice(0,8)},

    sidvisning({path,ua,referer,ip,egenVard='rabbitnotes.se',t=now()}){
      const d=rullaOmDygnetBytt(t);
      if(arRobot(ua,path)){rakna(d,'bot.requests');if(path==='/healthz')rakna(d,'bot.healthz');else rakna(d,'bot.ua');return 'bot';}
      rakna(d,'pageviews.total');
      rakna(d,'page.'+path);
      rakna(d,'hour.'+hourKey(t));
      rakna(d,'lang.'+(path==='/en/'||path.startsWith('/en/')?'en':'sv'));
      rakna(d,'device.'+enhet(ua));
      rakna(d,'referrer.'+kalla(referer,egenVard));
      const k=kod(ip,ua);
      const sedd=koder.get(k);
      if(sedd===undefined){if(koder.size<maxKoder){koder.set(k,t);rakna(d,'visitors.unique');rakna(d,'visits.total');}}
      else{if(t-sedd>SESSION)rakna(d,'visits.total');koder.set(k,t);}
      return 'page';
    },

    // Note counters. The server never sees the password, the key or the text.
    anteckningSkapad({ttl,ctBytes,ip,ua,id,t=now()}){
      const d=rullaOmDygnetBytt(t);
      rakna(d,'notes.created');
      if(TTL.includes(ttl))rakna(d,'ttl.'+ttl);
      if(Number.isFinite(ctBytes))rakna(d,'ct.'+ctSpann(ctBytes));
      const k=kod(ip,ua);
      if(avsandare.size<maxKoder&&!avsandare.has(k)){avsandare.add(k);rakna(d,'senders.unique');}
      // Hashed with the same daily salt, so the stored key says nothing about the note.
      if(id&&skapade.size<maxKoder)skapade.set(createHash('sha256').update(id).update(salt).digest('base64'),t);
    },
    anteckningOppnad({id,t=now()}){
      const d=rullaOmDygnetBytt(t);rakna(d,'notes.opened');
      const h=id?createHash('sha256').update(id).update(salt).digest('base64'):null;
      const start=h&&skapade.get(h);
      if(start){skapade.delete(h);rakna(d,'delay.'+fordrojning(t-start));}else rakna(d,'delay.okand');
    },
    anteckningMisslyckad({t=now()}={}){rakna(rullaOmDygnetBytt(t),'notes.open_failed');},
    anteckningAterkallad({t=now()}={}){rakna(rullaOmDygnetBytt(t),'notes.revoked');},
    anteckningarUtgangna(n,{t=now()}={}){if(n>0)rakna(rullaOmDygnetBytt(t),'notes.expired',n);},
    handelse(namn,{t=now()}={}){if(!HANDELSER.includes(namn))return false;rakna(rullaOmDygnetBytt(t),'event.'+namn);return true;},

    // Deltas, so the upsert may add them. Only called by the hourly sweep and at shutdown.
    tomPost(){const ut=[...raknare].map(([k,v])=>{const i=k.indexOf('\u0000');return [k.slice(0,i),k.slice(i+1),v]});raknare.clear();return ut;},
    aterlagg(poster){for(const [d,n,v] of poster)rakna(d,n,v);}
  };
}
