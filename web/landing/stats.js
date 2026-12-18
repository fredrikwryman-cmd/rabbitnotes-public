// RN-STATS-NY: statistiksidan efter designutkastet 11 dec 2026. Allt byggs med DOM-anrop,
// aldrig innerHTML, och höjder och bredder sätts med style.setProperty, så sajtens CSP och
// Trusted Types håller. Nyckeln skickas bara i en header, aldrig i adressen.
(function(){
 'use strict';
 var el=function(id){return document.getElementById(id)};
 var DAG=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'});
 var TID=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',hour:'2-digit',minute:'2-digit'});
 var LANG=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',day:'numeric',month:'long',year:'numeric'});
 var KORT=new Intl.DateTimeFormat('sv-SE',{timeZone:'UTC',day:'numeric',month:'long'});
 var TICK=new Intl.DateTimeFormat('sv-SE',{timeZone:'UTC',day:'numeric',month:'short'});
 var data=null,period=30;

 function rensa(n){while(n.firstChild)n.removeChild(n.firstChild);return n}
 function skapa(namn,klass,text){var n=document.createElement(namn);if(klass)n.className=klass;if(text!==undefined&&text!==null)n.textContent=String(text);return n}
 function tal(v){return typeof v==='number'&&isFinite(v)?v.toLocaleString('sv-SE'):'0'}
 function snitt(a,b){return b>0?(a/b).toLocaleString('sv-SE',{minimumFractionDigits:1,maximumFractionDigits:1}):'–'}
 function dagNu(skift){var t=new Date();t.setTime(t.getTime()+(skift||0)*86400000);return DAG.format(t)}
 function datum(d){return new Date(d+'T12:00:00Z')}

 // ---- låsning och hämtning ---------------------------------------------------
 var status=el('status'),nyckel=el('key');
 function sagTill(text,ton){status.textContent=text;if(ton)status.dataset.ton=ton;else status.removeAttribute('data-ton')}
 function visa(upplast){
  el('dashboard').hidden=!upplast;el('nav').hidden=!upplast;el('lock').hidden=!upplast;
  el('updated').hidden=!upplast;el('lock-screen').hidden=upplast;
 }
 function hamta(n){
  sagTill('Hämtar…');
  return fetch('/api/v1/stats',{method:'GET',cache:'no-store',credentials:'omit',headers:{'Authorization':'Bearer '+n}})
   .then(function(r){if(r.status===404)throw new Error('nyckel');if(!r.ok)throw new Error('serverfel');return r.json()})
   .then(function(d){
    data=d;try{sessionStorage.setItem('rn-stats-key',n)}catch(e){}
    nyckel.value='';sagTill('');visa(true);
    var g=new Date(d.generated);el('updated-time').textContent=LANG.format(g)+' kl. '+TID.format(g);
    rita();
   })
   .catch(function(e){visa(false);sagTill(e&&e.message==='nyckel'?'Fel nyckel.':'Det gick inte att hämta statistiken just nu.','fel')});
 }
 el('key-form').addEventListener('submit',function(e){e.preventDefault();var n=nyckel.value.trim();if(!n){sagTill('Skriv in nyckeln.','fel');return}hamta(n)});
 el('lock').addEventListener('click',function(){
  try{sessionStorage.removeItem('rn-stats-key')}catch(e){}
  data=null;visa(false);sagTill('Låst.');nyckel.focus();
 });

 // ---- hjälpare över data ---------------------------------------------------
 function dagar(){return data?Object.keys(data.days).sort():[]}
 function v(dag,k){var d=data.days[dag];return d&&typeof d[k]==='number'?d[k]:0}
 function summa(k,urval){var s=0;for(var i=0;i<urval.length;i++)s+=v(urval[i],k);return s}
 // Besök (sessioner) började räknas i 8B; äldre dygn visar antalet unika i stället.
 function besok(dag){return v(dag,'visits.total')||v(dag,'visitors.unique')}
 function summaBesok(u){var s=0;for(var i=0;i<u.length;i++)s+=besok(u[i]);return s}
 function urval(){var a=dagar();return period===0?a:a.slice(-period)}
 function prefix(p,u){
  var ut={};
  for(var i=0;i<u.length;i++){var d=data.days[u[i]];
   for(var k in d){if(!Object.prototype.hasOwnProperty.call(d,k)||k.indexOf(p)!==0)continue;var kort=k.slice(p.length);ut[kort]=(ut[kort]||0)+d[k]}}
  return ut;
 }
 function sorterat(o){return Object.keys(o).map(function(k){return [k,o[k]]}).sort(function(a,b){return b[1]-a[1]})}
 function namnge(o,karta,ordning){return ordning.map(function(k){return [karta[k],o[k]||0]})}
 function snyggTak(max){
  var x=Math.max(1,max)/4,p=Math.pow(10,Math.floor(Math.log(x)/Math.LN10)),f=x/p;
  var steg=(f<=1?1:f<=2?2:f<=5?5:10)*p;return Math.max(4,Math.ceil(steg)*4);
 }

 // ---- stapeldiagram ----------------------------------------------------------
 function diagram(yta,grupper,serier,visaVarden,standard){
  rensa(yta);
  var max=0;grupper.forEach(function(g){g.values.forEach(function(x){max=Math.max(max,x)})});
  var tak=snyggTak(max);
  var chart=skapa('div','chart'),axel=skapa('div','chart-axis');axel.setAttribute('aria-hidden','true');
  for(var i=0;i<5;i++)axel.appendChild(skapa('span',null,tal(tak-tak*i/4)));
  var plot=skapa('div','plot');plot.style.setProperty('--columns',String(grupper.length||1));
  var fot=skapa('div','chart-foot',standard);fot.setAttribute('aria-live','polite');
  grupper.forEach(function(g){
   var grupp=skapa('div','group');
   g.values.forEach(function(x,j){
    var text=g.label+' · '+serier[j]+' · '+tal(x);
    var b=skapa('button','stick'+(j?' secondary':'')+(x===0?' zero':''));b.type='button';
    b.style.setProperty('--value',String(x/tak*100));
    b.setAttribute('aria-label',text);b.title=text;
    if(visaVarden){var s=skapa('span','value',tal(x));s.setAttribute('aria-hidden','true');b.appendChild(s)}
    var visaText=function(){fot.textContent=text};
    b.addEventListener('focus',visaText);b.addEventListener('pointerenter',visaText);b.addEventListener('click',visaText);
    grupp.appendChild(b);
   });
   if(g.tick){var l=skapa('span','label',g.tick);l.setAttribute('aria-hidden','true');grupp.appendChild(l)}
   plot.appendChild(grupp);
  });
  chart.appendChild(axel);chart.appendChild(plot);yta.appendChild(chart);yta.appendChild(fot);
 }

 // ---- listor och kort ------------------------------------------------------
 function lista(rader,mono){
  var max=rader.reduce(function(m,r){return Math.max(m,r[1])},1);
  var ul=skapa('ul','breakdown');
  rader.forEach(function(r){
   var li=skapa('li');li.appendChild(skapa('span',mono?'mono':'',r[0]));li.appendChild(skapa('b',null,tal(r[1])));
   var m=skapa('span','mini');m.setAttribute('aria-hidden','true');m.style.setProperty('--fill',(r[1]/max*100)+'%');li.appendChild(m);
   ul.appendChild(li);
  });
  return ul;
 }
 function kort(yta,titel,rader,tom){
  var a=skapa('article','panel');a.appendChild(skapa('h3',null,titel));
  rader=rader.filter(function(r){return r[1]>0});
  if(!rader.length)a.appendChild(skapa('p','empty',tom||'Inget registrerat än.'));
  else if(rader.length===1){var p=skapa('p');p.appendChild(skapa('span','single',tal(rader[0][1])));p.appendChild(skapa('br'));p.appendChild(skapa('span','caption',rader[0][0]));a.appendChild(p)}
  else a.appendChild(lista(rader));
  yta.appendChild(a);
 }

 // ---- avsnitt ----------------------------------------------------------------
 function ritaOversikt(){
  var alla=dagar(),t=data.totals;
  el('since').textContent=alla.length?'Från '+LANG.format(datum(alla[0])):'';
  el('k-visits').textContent=tal(summaBesok(alla));
  el('k-views').textContent=tal(t['pageviews.total']||0);
  el('k-sent').textContent=tal(t['notes.created']||0);
  el('k-opened').textContent=tal(t['notes.opened']||0);
  el('t-per').textContent=snitt(t['notes.created']||0,summa('senders.unique',alla));
  el('t-revoked').textContent=tal(t['notes.revoked']||0);
  el('t-expired').textContent=tal(t['notes.expired']||0);
 }
 function ritaDagar(){
  var alla=dagar().slice(-30),n=alla.length,glest=Math.max(1,Math.ceil(n/8));
  el('days-note').textContent=n===1?'1 dygn med statistik':n+' dygn med statistik';
  diagram(el('days'),alla.map(function(d,i){
   return {label:d,tick:(i%glest===0||i===n-1)?TICK.format(datum(d)).replace('.',''):'',values:[v(d,'visitors.unique'),v(d,'notes.created')]};
  }),['Unika besökare','Skickade länkar'],n<=10,n?'Visar dygn från '+KORT.format(datum(alla[0]))+'.':'Ingen data än.');
 }
 function ritaJamforelse(){
  var idag=dagNu(0),igar=dagNu(-1),yta=rensa(el('comparison'));
  el('cmp-note').textContent=KORT.format(datum(idag))+' jämfört med '+KORT.format(datum(igar));
  el('cmp-foot').textContent='Dagens siffror gäller fram till kl. '+TID.format(new Date(data.generated))+'.';
  ['Mätetal','I dag','I går'].forEach(function(t){yta.appendChild(skapa('span','column',t))});
  [['Unika besökare',function(d){return tal(v(d,'visitors.unique'))}],['Besök',function(d){return tal(besok(d))}],
   ['Skickade länkar',function(d){return tal(v(d,'notes.created'))}],['Unika avsändare',function(d){return tal(v(d,'senders.unique'))}],
   ['Länkar per avsändare',function(d){return snitt(v(d,'notes.created'),v(d,'senders.unique'))}]].forEach(function(r){
   yta.appendChild(skapa('span',null,r[0]));yta.appendChild(skapa('b',null,r[1](idag)));yta.appendChild(skapa('b',null,r[1](igar)));
  });
 }
 function ritaTrafik(){
  var u=urval();
  el('range-note').textContent=u.length?(u.length===1?u[0]:u[0]+' till '+u[u.length-1])+' · '+u.length+' dygn':'Ingen data än.';
  el('link-range').textContent='Vald period · '+(period===0?'Allt':period+' dagar');
  var timmar=prefix('hour.',u),rader=[],topp=0,toppTimme='00';
  for(var h=0;h<24;h++){var k=(h<10?'0':'')+h,x=timmar[k]||0;rader.push(x);if(x>topp){topp=x;toppTimme=k}}
  el('peak').textContent=topp?'Topp kl. '+toppTimme+' · '+tal(topp):'Ingen trafik än';
  diagram(el('hours'),rader.map(function(x,h){var t=(h<10?'0':'')+h;return {label:t+':00',tick:h%4===0?t:'',values:[x]}}),['Sidvisningar'],false,'Välj en stapel för att se exakta siffror.');
  var sidor=sorterat(prefix('page.',u)).slice(0,10),ps=rensa(el('pages'));
  if(sidor.length)ps.appendChild(lista(sidor,true));else ps.appendChild(skapa('p','empty','Inga sidvisningar än.'));
  var aud=rensa(el('audience'));
  kort(aud,'Trafikkällor',sorterat(prefix('referrer.',u)).map(function(r){return [r[0]==='direkt'?'Direkt':r[0]==='annan'?'Annan':r[0],r[1]]}));
  kort(aud,'Språk',namnge(prefix('lang.',u),{sv:'Svenska',en:'Engelska'},['sv','en']));
  kort(aud,'Enhet',namnge(prefix('device.',u),{desktop:'Dator',mobile:'Mobil',tablet:'Surfplatta'},['desktop','mobile','tablet']));
  var l=rensa(el('links')),medLosen=summa('event.note_password_on',u),skickade=summa('notes.created',u),fel=summa('event.note_password_error',u);
  kort(l,'Lösenord',[['Med lösenord',medLosen],['Utan lösenord',Math.max(0,skickade-medLosen)]]);
  kort(l,'Vald giltighetstid',namnge(prefix('ttl.',u),{'1h':'1 timme','24h':'24 timmar','7d':'7 dagar','30d':'30 dagar'},['1h','24h','7d','30d']));
  kort(l,'Storlek på chiffertexten',namnge(prefix('ct.',u),{under_200:'Under 200 byte','200_999':'200–999 byte','1000_4999':'1 000–4 999 byte','5000_plus':'5 000 byte och över'},['under_200','200_999','1000_4999','5000_plus']));
  kort(l,'Tid till öppning',namnge(prefix('delay.',u),{under_5min:'Under 5 minuter',under_1h:'Under 1 timme',under_24h:'Under 1 dygn',langre:'Längre',okand:'Okänd'},['under_5min','under_1h','under_24h','langre','okand']));
  kort(l,'Delningar',[['Via delningsknappen',summa('event.share',u)]],'Ingen delning registrerad än.');
  kort(l,'Kopieringar',[['Kopiera länk',summa('event.copy_link',u)],['Kopiera igen',summa('event.copy_again',u)]],'Inga kopieringar registrerade.');
  kort(l,'Fel lösenord',[['Fel lösenord',fel]],'Inga felaktiga lösenord registrerade.');
  kort(l,'Förbrukade eller ogiltiga länkar',[['Registrerade händelser',Math.max(0,summa('notes.open_failed',u)-fel)]],'Inga misslyckade öppningar registrerade.');
  kort(l,'Robotar',namnge(prefix('bot.',u),{requests:'Robotanrop totalt',healthz:'Hälsokontroll',ua:'Känd robot'},['requests','healthz','ua']));
 }
 var KOLUMNER=['Datum','Unika besökare','Besök','Sidvisningar','Skickade','Öppnade','Återkallade','Utgångna','Unika avsändare','Länkar per avsändare'];
 function radFor(d){
  return [d,v(d,'visitors.unique'),besok(d),v(d,'pageviews.total'),v(d,'notes.created'),v(d,'notes.opened'),v(d,'notes.revoked'),v(d,'notes.expired'),v(d,'senders.unique'),snitt(v(d,'notes.created'),v(d,'senders.unique'))];
 }
 function ritaPerDag(){
  var kol=rensa(el('columns'));KOLUMNER.forEach(function(k){var th=skapa('th',null,k);th.scope='col';kol.appendChild(th)});
  var tb=rensa(el('daily'));
  dagar().slice().reverse().forEach(function(d){
   var r=radFor(d),tr=skapa('tr'),th=skapa('th',null,r[0]);th.scope='row';tr.appendChild(th);
   for(var i=1;i<r.length;i++)tr.appendChild(skapa('td',null,typeof r[i]==='number'?tal(r[i]):r[i]));
   tb.appendChild(tr);
  });
 }
 function rita(){ritaOversikt();ritaDagar();ritaJamforelse();ritaTrafik();ritaPerDag()}

 // ---- reglage --------------------------------------------------------------
 var filter=document.querySelectorAll('[data-range]');
 Array.prototype.forEach.call(filter,function(b){b.addEventListener('click',function(){
  period=Number(b.dataset.range);
  Array.prototype.forEach.call(filter,function(o){o.setAttribute('aria-pressed',String(o===b))});
  if(data)ritaTrafik();
 })});
 el('csv').addEventListener('click',function(){
  if(!data)return;
  var rader=[KOLUMNER.join(';')];dagar().slice().reverse().forEach(function(d){rader.push(radFor(d).join(';'))});
  var url=URL.createObjectURL(new Blob(['﻿'+rader.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'})),a=skapa('a');
  a.href=url;a.download='rabbitnotes-statistik-'+dagNu(0)+'.csv';document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(url)},1000);
 });
 var nav=el('nav');
 nav.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var c=nav.querySelector('[aria-current]');if(c)c.removeAttribute('aria-current');a.setAttribute('aria-current','location')});

 try{var sparad=sessionStorage.getItem('rn-stats-key');if(sparad)hamta(sparad)}catch(e){}
})();
