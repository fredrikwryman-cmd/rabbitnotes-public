import {lstatSync,readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {headers,NOINDEX} from './headers.mjs';
import {proxySource} from './proxy-source.mjs';
export function loadWeb(root){
 const files=new Map();let total=0;
 function add(url,path,type){const st=lstatSync(path);if(!st.isFile()||st.isSymbolicLink()||st.size>2*1024*1024)throw Error('invalid web asset');total+=st.size;if(total>16*1024*1024)throw Error('web assets too large');files.set(url,{type,body:readFileSync(path)});}
 if(!lstatSync(root).isDirectory()||!lstatSync(join(root,'assets')).isDirectory())throw Error('missing web build');
 for(const [url,file] of [['/create','index.html'],['/n','n.html'],['/r','r.html']])add(url,join(root,file),'text/html; charset=utf-8');
 for(const [url,file,type] of [["/","landing/index.html","text/html; charset=utf-8"],["/landing/styles.css","landing/styles.css","text/css; charset=utf-8"],["/landing/main.js","landing/main.js","text/javascript; charset=utf-8"],["/landing/assets/fonts/DejaVuSansMono.ttf","landing/assets/fonts/DejaVuSansMono.ttf","font/ttf"],["/landing/assets/fonts/OpenSans-Bold.ttf","landing/assets/fonts/OpenSans-Bold.ttf","font/ttf"],["/landing/assets/fonts/OpenSans-Regular.ttf","landing/assets/fonts/OpenSans-Regular.ttf","font/ttf"],["/landing/assets/logo/rabbit-notes-mark.svg","landing/assets/logo/rabbit-notes-mark.svg","image/svg+xml"],["/landing/assets/tickets/create-desktop-dark.png","landing/assets/tickets/create-desktop-dark.png","image/png"],["/landing/assets/tickets/create-desktop-light.png","landing/assets/tickets/create-desktop-light.png","image/png"],["/landing/assets/tickets/create-mobile-dark.png","landing/assets/tickets/create-mobile-dark.png","image/png"],["/landing/assets/tickets/create-mobile-light.png","landing/assets/tickets/create-mobile-light.png","image/png"]])add(url,join(root,file),type);
 for(const page of ['sa-fungerar-det','integritet','fragor'])add('/'+page,join(root,'landing',page+'.html'),'text/html; charset=utf-8');
 add('/sakerhet',join(root,'landing/sakerhet.html'),'text/html; charset=utf-8');
 // RN-SEO-04: hidden content pages. No links from the site and no sitemap entry.
 for(const [url,file] of [['/alternativ','alternativ.html'],['/alternativ/privnote','alternativ-privnote.html'],['/alternativ/bitwarden-send','alternativ-bitwarden-send.html'],['/alternativ/onetimesecret','alternativ-onetimesecret.html'],['/guider/skicka-losenord-sakert','guide-skicka-losenord-sakert.html']])add(url,join(root,'landing',file),'text/html; charset=utf-8');
 // RN-STATS-8B: the internal statistics page. Its markup is kept under a key that is not a
 // URL, so it can only be reached through RN_STATS_PATH; the script and stylesheet are
 // ordinary assets and never mention that path.
 add('/landing/stats.js',join(root,'landing/stats.js'),'text/javascript; charset=utf-8');
 add('/landing/stats.css',join(root,'landing/stats.css'),'text/css; charset=utf-8');
 add('/landing/assets/fonts/SpaceGrotesk-700.woff2',join(root,'landing/assets/fonts/SpaceGrotesk-700.woff2'),'font/woff2');
 add('\u0000stats',join(root,'landing/stats.html'),'text/html; charset=utf-8');
 // RN-404: egen 404-sida på svenska och engelska. Nycklarna är inga adresser.
 add('\u0000404',join(root,'landing/404.html'),'text/html; charset=utf-8');
 add('\u0000404en',join(root,'landing/en/404.html'),'text/html; charset=utf-8');
 add('/landing/security.js',join(root,'landing/security.js'),'text/javascript; charset=utf-8');
 add('/landing/i18n.js',join(root,'landing/i18n.js'),'text/javascript; charset=utf-8');
 // RN-SPLASH-05: splashen Bränn efter läsning, bara på / och /en/.
 add('/landing/splash.js',join(root,'landing/splash.js'),'text/javascript; charset=utf-8');
 add('/landing/splash.css',join(root,'landing/splash.css'),'text/css; charset=utf-8');
 for(const f of ['background.webp','mobile.webp','card.webp','rabbit.webp'])add('/landing/assets/splash-genie/'+f,join(root,'landing/assets/splash-genie/'+f),'image/webp');
 // GPT-010: approved Startsida 01, local art and living logo (no CSP exceptions).
 for(const f of ['startsida-01.css','startsida-01.js','living-logo.js'])add('/landing/'+f,join(root,'landing',f),f.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8');
 for(const f of ['base','heading','create-main','create-top','menu','arrow','down','menu-card','paper','ticket','logo','atlas','surround'])add('/landing/assets/startsida-01/'+f+'.webp',join(root,'landing/assets/startsida-01/'+f+'.webp'),'image/webp');
 for(const f of ['background','heading','subheading','create-main','create-top','menu','how','fact-encrypted','fact-valid','ticket'])add('/landing/assets/startsida-1214/'+f+'.webp',join(root,'landing/assets/startsida-1214/'+f+'.webp'),'image/webp');
 // GPT-013A: bounded first-party artwork and runtime for Swedish light mobile landing.
 for(const f of ['mobile-1218.css','mobile-1218-motion.js','mobile-1218.js'])add('/landing/'+f,join(root,'landing',f),f.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8');
 // RN-MOBIL-1218B: bakgrunder och rubriker till M02-M06 enligt 6b0e20b.
 for(const f of ['M02-bas.webp', 'M03-bas.webp', 'M03-hd-m03.webp', 'M04-bas.webp', 'M04-hd-m04.webp', 'M05-bas.webp', 'M06-bas.webp', 'M06-hd-m06.webp'])add('/landing/assets/mobile-1218/'+f,join(root,'landing/assets/mobile-1218/'+f),'image/webp');
 for(const f of ['g-m03-bas2t.webp', 'g-m03-knapp2.webp', 'g-m03-ovl.webp', 'g-m03-vanster3.webp', 'g-m04-bast.webp', 'g-m05-bas10t.webp', 'g-m06-bast.webp', 'hd-m02.webp', 'hd-m03.webp', 'hd-m04.webp', 'hd-m05.webp', 'hd-m06.webp', 'g-m03-bas4.webp', 'g-m03-vanster4.webp', 'g-m04-bas7.webp', 'g-m05-bas12.webp', 'g-m06-bas9.webp', 'hd-m03b.webp', 'hd-m04c.webp', 'logo-cut.webp', 'm02-bas2t.webp', 'm02-bas7.webp', 'm03-glipa3.webp', 'm03-glipa4.webp', 'm03-stub3.webp', 'm03-stub4.webp', 'm06-titlar.webp', 'num-2av5.webp', 'num-3av5.webp', 'num-4av5.webp', 'num-5av5.webp', 'pasted-1797214986662-0.webp', 's01-menykort.webp', 'wm-l.webp', 'wm-r.webp', 'wm-s.webp'])add('/landing/assets/mobile-1218/'+f,join(root,'landing/assets/mobile-1218/'+f),'image/webp');
 // RN-MOBIL-1812: mobilskärmarna M07-M11 och M13 på /create och /r. Eget förstapartsmaterial, inga CSP-undantag.
 for(const f of ["logo-cut.webp", "m07-bas.webp", "m07-ul.webp", "m07.webp", "m08-bas.webp", "m08-bas2.webp", "m08-ul.webp", "m08.webp", "m09-bas.webp", "m09-bas2.webp", "m09-ul.webp", "m09.webp", "m10-bas3.webp", "m10-bas8t.webp", "m10-chk.webp", "m10-code.webp", "m10-ikoner.webp", "m10-p-1h.webp", "m10-pill.webp", "m10-pillbg.webp", "m10-ul.webp", "m10.webp", "m11-bas2.webp", "m11-pil-L.webp", "m11-pil-R.webp", "m11.webp", "m13-bas7t.webp", "m13-p-bock2.webp", "m13-p-chk0.webp", "m13-p-code0.webp", "m13-p-knapp.webp", "m13-p-lbl1.webp", "m13-p-lbl2.webp", "m13-p-pil.webp", "m13-p-rubrik.webp", "m13-p-rund.webp", "m13-p-text.webp", "m13-plus.webp", "m13.webp", "wm-l.webp", "wm-r.webp", "wm-s.webp"])add('/landing/assets/mobile-1812/'+f,join(root,'landing/assets/mobile-1812/'+f),'image/webp');
 for(const f of ["m10-klotter.svg", "m12-ul.svg", "m13-check2.svg"])add('/landing/assets/mobile-1812/'+f,join(root,'landing/assets/mobile-1812/'+f),'image/svg+xml');
 add('/landing/assets/fonts/SourceSans3-800.woff2',join(root,'landing/assets/fonts/SourceSans3-800.woff2'),'font/woff2');
 // RN-HERO-05: avkrypteringen av startsidans överdel, bara på / och /en/.
 add('/landing/hero.js',join(root,'landing/hero.js'),'text/javascript; charset=utf-8');
 add('/landing/hero.css',join(root,'landing/hero.css'),'text/css; charset=utf-8');
 // RN-SPIRAL: spiralblocket som bakgrund på landnings- och informationssidorna.
 add('/landing/sheet.css',join(root,'landing/sheet.css'),'text/css; charset=utf-8');
 add('/landing/assets/perforering.svg',join(root,'landing/assets/perforering.svg'),'image/svg+xml');
 // RN-LOGO-SNITTET: animerat ordmärke i headern.
 add('/landing/logo.css',join(root,'landing/logo.css'),'text/css; charset=utf-8');
 // Keep source files in Git, but do not serve obsolete URLs; retain a bounded asset budget (16 MiB for new mobile artwork).
 // RN-MENY-1B: biljettmenyn i datorvyn.
 add('/landing/ticketmenu.css',join(root,'landing/ticketmenu.css'),'text/css; charset=utf-8');
 add('/landing/ticketmenu.js',join(root,'landing/ticketmenu.js'),'text/javascript; charset=utf-8');
 add('/landing/assets/fonts/BricolageGrotesque-800.woff2',join(root,'landing/assets/fonts/BricolageGrotesque-800.woff2'),'font/woff2');
 add('/landing/assets/fonts/BricolageGrotesque-800-latin.woff2',join(root,'landing/assets/fonts/BricolageGrotesque-800-latin.woff2'),'font/woff2');
  // RN-TEMP-LOGO: tillfällig logga i headern.
 add('/landing/rabbit-mark.png',join(root,'landing/rabbit-mark.png'),'image/png');
 add('/landing/rabbitnotes-og.png',join(root,'landing/rabbitnotes-og.png'),'image/png');
 for(const n of ['sv','en','note-sv','note-en'])add('/landing/rabbitnotes-og-'+n+'.jpg',join(root,'landing/rabbitnotes-og-'+n+'.jpg'),'image/jpeg');
 // RN-OG-SLUMP: fem förhandsbilder per språk för läslänkar.
 for(let b=1;b<=5;b++)for(const l of ['sv','en'])add('/landing/rabbitnotes-og-note-'+b+'-'+l+'.jpg',join(root,'landing/rabbitnotes-og-note-'+b+'-'+l+'.jpg'),'image/jpeg');
 // RN-ICONS-2026: approved browser, home-screen and social icons, exact public paths.
 for(const f of ["favicon.ico","favicon.svg","favicon-16x16.png","favicon-32x32.png","favicon-48x48.png","favicon-96x96.png","favicon-192x192.png","android-chrome-192x192.png","android-chrome-512x512.png","apple-touch-icon.png","maskable-icon-512x512.png","og-image.png"])add('/'+f,join(root,'landing/assets/brand-icons',f),f.endsWith('.svg')?'image/svg+xml':f.endsWith('.ico')?'image/x-icon':'image/png');
 // Compatibility with old installed manifests and Apple's alternative icon URL.
 for(const [oldUrl,newUrl] of [['/apple-touch-icon-precomposed.png','/apple-touch-icon.png'],['/landing/icon-192.png','/android-chrome-192x192.png'],['/landing/icon-512.png','/android-chrome-512x512.png'],['/landing/icon-maskable-512.png','/maskable-icon-512x512.png']])files.set(oldUrl,files.get(newUrl));
 // RN-PWA: manifest and shell-only service worker.
 add('/manifest.webmanifest',join(root,'landing/manifest.webmanifest'),'application/manifest+json; charset=utf-8');
 add('/sw.js',join(root,'landing/sw.js'),'text/javascript; charset=utf-8');
 // RN-SEO-05: live sedan lanseringen; informationssidorna svarar utan noindex.
 add('/robots.txt',join(root,'landing/robots.txt'),'text/plain; charset=utf-8');
 // RN-SECURITY-TXT: contact for vulnerability reports (RFC 9116).
 add('/.well-known/security.txt',join(root,'landing/security.txt'),'text/plain; charset=utf-8');
 add('/sitemap.xml',join(root,'landing/sitemap.xml'),'application/xml; charset=utf-8');
 // RN-EN-06A: English information pages. Separate stable URLs under /en/, which do not
 // collide with the /sv/n, /en/n, /sv/r and /en/r reader aliases built below.
 for(const [url,file] of [['/en/','en/index.html'],['/en/how-it-works','en/how-it-works.html'],['/en/privacy','en/privacy.html'],['/en/security','en/security.html'],['/en/faq','en/faq.html'],['/en/alternatives','en/alternatives.html'],['/en/alternatives/privnote','en/alternatives-privnote.html'],['/en/alternatives/bitwarden-send','en/alternatives-bitwarden-send.html'],['/en/alternatives/onetimesecret','en/alternatives-onetimesecret.html'],['/en/guides/share-passwords-securely','en/guide-share-passwords-securely.html']])add(url,join(root,'landing',file),'text/html; charset=utf-8');
 // RN-LANG-02: exact static language aliases; API, request validation and headers unchanged.
 for(const route of ['/n','/r']){
  const original=files.get(route);
  files.set('/sv'+route,original);
  let english=original.body.toString('utf8').replace('<html lang="sv">','<html lang="en">');
  if(route==='/n'){
   english=english.replaceAll('Du har fått ett krypterat meddelande','You have received an encrypted message').replaceAll('Öppna din privata engångsanteckning via Rabbit/Notes. Meddelandet kan endast öppnas en gång.','Open your private one-time note via Rabbit/Notes. The message can only be opened once.');
   // RN-OG-IMAGES: the English reader link shows the English share image.
   english=english.replace('rabbitnotes-og-note-sv.jpg','rabbitnotes-og-note-en.jpg').replace(/(property="og:image:alt" content=")[^"]*/,'$1Rabbit/Notes: An encrypted message. Valid for one opening.');
  }
  files.set('/en'+route,{type:original.type,body:Buffer.from(english,'utf8')});
 }
 // RN-OG-SLUMP: /sv/n?b=N och /en/n?b=N får samma sida men med bild N. Nycklarna är inga adresser.
 for(const l of ['sv','en'])for(let n=1;n<=5;n++){const o=files.get('/'+l+'/n');files.set('\u0000n-'+l+'-'+n,{type:o.type,body:Buffer.from(o.body.toString('utf8').replace(/rabbitnotes-og-note-(sv|en)\.jpg/g,'rabbitnotes-og-note-'+n+'-'+l+'.jpg'),'utf8')});}
 const assets=readdirSync(join(root,'assets'));if(!assets.length||assets.length>64)throw Error('invalid asset count');
 for(const f of assets){const font=/^(OpenSans-(Regular|Bold|Semibold)|DejaVuSansMono)-[A-Za-z0-9_-]+\.ttf$/.test(f);const logo=/^rabbit-mark-[A-Za-z0-9_-]+\.png$/.test(f);const woff=/^BricolageGrotesque-800-[A-Za-z0-9_-]+\.woff2$/.test(f);const svg=/^perforering-[A-Za-z0-9_-]+\.svg$/.test(f);if(!font&&!logo&&!woff&&!svg&&!/^[A-Za-z0-9_-]+\.(js|css)$/.test(f))throw Error('unexpected web asset');add('/assets/'+f,join(root,'assets',f),font?'font/ttf':logo?'image/png':woff?'font/woff2':svg?'image/svg+xml':f.endsWith('.js')?'text/javascript; charset=utf-8':'text/css; charset=utf-8');}
 return files;
}
export function attachWeb(server,{files,gate,token,peer='127.0.0.1',directDemo=false,collector,clientIp=null}){
 const api=server.listeners('request')[0];server.removeListener('request',api);
 server.on('request',(req,res)=>{
  if(req.url?.startsWith('/api/'))return api(req,res);
  // RN-LAUNCH-12: X-Robots-Tag kommer nu ur headers(), som satter noindex bara pa
  // appsidorna och API:et. Den hemliga statistiksidan far den uttryckligen nedan.
  // RN-OG-SLUMP: läslänkens bildnummer. Bara exakt /sv/n?b=1-5 och /en/n?b=1-5 godtas.
  const bildlank=/^\/(sv|en)\/n\?b=([1-5])$/.exec(req.url??'');
  const sokvag=bildlank?'/'+bildlank[1]+'/n':(req.url??'');
  const h={...headers(sokvag,true),'Connection':'close'};
  const reject=(code)=>{req.resume();res.writeHead(code,{...h,'Content-Length':'0'});res.end();};
  if(!directDemo&&(req.socket.remoteAddress!==peer||!proxySource(req,token)))return reject(403);
  if(!gate())return reject(503);
  if(!['GET','HEAD'].includes(req.method))return reject(405);
  if(req.headers['transfer-encoding']||Number(req.headers['content-length']??0)!==0)return reject(400);
  // RN-DOMAIN-07: the redirect to rabbitnotes.se is built but NOT enabled. On 10 December
  // 2026 ns1/ns2.loopia.se answer 194.9.94.85/.86 for rabbitnotes.se, which is Loopia's
  // parking page, so redirecting old links would send them away from the app. Set
  // RN_REDIRECT_HOST=rabbitnotes.onrender.com once the A record points at Render again.
  const oldHost=process.env.RN_REDIRECT_HOST;
  if(oldHost&&(req.headers.host??'').toLowerCase().split(':')[0]===oldHost&&req.url!=='/healthz'){
   // Carry over only a path that starts with a single slash; anything else goes to the root.
   // charCode 92 is a backslash, which some browsers fold into a slash.
   const u=req.url??'';const target=u[0]==='/'&&u[1]!=='/'&&u.charCodeAt(1)!==92?u:'/';
   req.resume();res.writeHead(301,{...h,'Location':'https://rabbitnotes.se'+target,'Content-Length':'0'});res.end();return;
  }
  // RN-EN-06B: /en also answers a permanent redirect; everything else is served or 404.
  if(req.url==='/en'){req.resume();res.writeHead(301,{...h,'Location':'/en/','Content-Length':'0'});res.end();return;}
  // RN-STATS-8B: the statistics page answers only on the path in RN_STATS_PATH. Without the
  // variable it does not exist, and every other address, /statistik included, gets the usual 404.
  const hemlig=process.env.RN_STATS_PATH;
  if(hemlig&&/^\/[A-Za-z0-9_-]{24,120}$/.test(hemlig)&&req.url===hemlig){
   const sida=files.get('\u0000stats');
   if(sida){res.writeHead(200,{...h,'X-Robots-Tag':NOINDEX,'Content-Type':sida.type,'Content-Length':sida.body.length});return res.end(req.method==='HEAD'?undefined:sida.body);}
  }
  const f=files.get(bildlank?'\u0000n-'+bildlank[1]+'-'+bildlank[2]:req.url);
  if(!f){
   // RN-404: okända adresser får 404 med en riktig sida, engelsk under /en/.
   const nf=files.get((req.url??'').startsWith('/en/')?'\u0000404en':'\u0000404');
   if(!nf)return reject(404);
   req.resume();res.writeHead(404,{...h,'X-Robots-Tag':NOINDEX,'Content-Type':nf.type,'Content-Length':nf.body.length});return res.end(req.method==='HEAD'?undefined:nf.body);
  }
  // RN-STATS-8A: count HTML pages fetched with GET. Assets, /api/ and HEAD are not page views;
  // /healthz and known robots are counted in a separate figure inside the collector.
  if(collector&&req.method==='GET'&&f.type.startsWith('text/html'))
   try{collector.sidvisning({path:sokvag,ua:req.headers['user-agent'],referer:req.headers.referer,ip:(clientIp&&clientIp(req))||req.socket.remoteAddress});}catch{}
  else if(collector&&req.url==='/healthz')try{collector.sidvisning({path:'/healthz',ua:req.headers['user-agent']});}catch{}
  res.writeHead(200,{...h,'Content-Type':f.type,'Content-Length':f.body.length});res.end(req.method==='HEAD'?undefined:f.body);
 });return server;
}

