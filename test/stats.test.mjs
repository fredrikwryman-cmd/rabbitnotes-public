import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stats,dayKey,enhet,kalla,arRobot,ctSpann,fordrojning,HANDELSER} from '../stats.mjs';
import {statsStore,nyckelOk,UPSERT} from '../stats-store.mjs';
import {validate,limit,EVENTS} from '../validator.mjs';

const IP='203.0.113.9', UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/605.1';

test('ingen IP, user agent eller engangskod hamnar i det som skrivs till databasen', ()=>{
  const s=stats();
  s.sidvisning({path:'/',ip:IP,ua:UA,referer:'https://www.google.com/search?q=hemligt'});
  s.anteckningSkapad({ttl:'24h',ctBytes:900,ip:IP,ua:UA,id:Buffer.from('0123456789abcdef')});
  s.handelse('copy_link');
  const poster=s.tomPost();
  const text=JSON.stringify(poster);
  assert.ok(poster.length>0,'det ska finnas raknare');
  for(const [dag,nyckel,varde] of poster){
    assert.match(dag,/^\d{4}-\d{2}-\d{2}$/);
    assert.match(nyckel,/^[a-z_]+\.[A-Za-z0-9_./-]+$/,'nyckeln '+nyckel+' har oväntad form');
    assert.ok(Number.isInteger(varde)&&varde>0);
  }
  assert.ok(!text.includes(IP),'IP-adressen far inte finnas med');
  assert.ok(!text.includes('iPhone')&&!text.includes('Mozilla'),'user agent far inte finnas med');
  assert.ok(!text.includes('hemligt'),'sokvag eller query far inte finnas med');
  assert.ok(!text.includes('0123456789abcdef'),'anteckningens id far inte finnas med');
});

test('engangskoden skrivs aldrig ut och galler bara en dag', ()=>{
  const s=stats();
  s.sidvisning({path:'/',ip:IP,ua:UA});
  assert.equal(s.antalKoder,1);
  const poster=s.tomPost();
  assert.ok(!JSON.stringify(poster).includes('='),'ingen base64-kod i utdata');
  assert.equal(poster.filter(([,k])=>k==='visitors.unique')[0][2],1);
});

test('dagssaltet byts vid midnatt och koderna raderas', ()=>{
  // Två tidpunkter på var sin sida om midnatt, svensk tid.
  const fore=Date.parse('2026-12-10T22:30:00Z');   // 23:30 svensk tid
  const efter=Date.parse('2026-12-10T23:30:00Z');  // 00:30 nästa dygn
  assert.notEqual(dayKey(fore),dayKey(efter),'testet forutsatter dygnsbyte');
  const s=stats({now:()=>fore});
  s.sidvisning({path:'/',ip:IP,ua:UA,t:fore});
  const saltFore=s._saltProv();
  assert.equal(s.antalKoder,1);
  s.sidvisning({path:'/',ip:IP,ua:UA,t:efter});
  assert.notEqual(s._saltProv(),saltFore,'saltet ska vara nytt');
  assert.equal(s.antalKoder,1,'gamla koder ska vara borta, bara dagens finns');
  const poster=s.tomPost();
  const unika=poster.filter(([,k])=>k==='visitors.unique');
  assert.equal(unika.length,2,'samma besokare raknas en gang per dygn');
  assert.notEqual(unika[0][0],unika[1][0]);
});

test('samma besokare raknas en gang per dag, olika besokare var for sig', ()=>{
  const s=stats();
  s.sidvisning({path:'/',ip:IP,ua:UA});
  s.sidvisning({path:'/fragor',ip:IP,ua:UA});
  s.sidvisning({path:'/',ip:'198.51.100.4',ua:UA});
  const m=new Map(s.tomPost().map(([,k,v])=>[k,v]));
  assert.equal(m.get('visitors.unique'),2);
  assert.equal(m.get('pageviews.total'),3);
});

test('robotar hamnar i egen raknare och aldrig i besokssiffrorna', ()=>{
  const s=stats();
  s.sidvisning({path:'/healthz',ua:'UptimeRobot/2.0'});
  s.sidvisning({path:'/',ua:'Mozilla/5.0 (compatible; GPTBot/1.2)',ip:IP});
  s.sidvisning({path:'/',ua:'Mozilla/5.0 (compatible; bingbot/2.0)',ip:IP});
  const m=new Map(s.tomPost().map(([,k,v])=>[k,v]));
  assert.equal(m.get('bot.requests'),3);
  assert.equal(m.get('bot.healthz'),1);
  assert.equal(m.get('pageviews.total'),undefined);
  assert.equal(m.get('visitors.unique'),undefined);
});

test('/api/v1/event avvisar okanda namn', ()=>{
  const s=stats();
  for(const namn of HANDELSER) assert.equal(s.handelse(namn),true,namn+' ska accepteras');
  for(const namn of ['hittepa','','page_view','__proto__','copy_link ','SHARE',null,undefined,1])
    assert.equal(s.handelse(namn),false,String(namn)+' ska avvisas');
  assert.deepEqual([...EVENTS],[...HANDELSER],'servern och insamlaren maste ha samma lista');
});

test('validatorn slapper bara igenom kanda handelsenamn och korta kroppar', ()=>{
  const giltig=Buffer.from(JSON.stringify({v:1,e:'share'}));
  assert.equal(validate('event',giltig),true);
  assert.equal(validate('event',Buffer.from(JSON.stringify({v:1,e:'hittepa'}))),false);
  assert.equal(validate('event',Buffer.from(JSON.stringify({v:1,e:'share',extra:1}))),false);
  assert.equal(validate('event',Buffer.from(JSON.stringify({v:2,e:'share'}))),false);
  assert.equal(limit('event'),64,'kroppen far vara hogst 64 byte');
  assert.ok(giltig.length<=64);
});

test('statistiken gor inga databasanrop mellan svepen', async ()=>{
  let anrop=0;
  const db={connect(){anrop++;throw Error('databasen ska inte roras')},query(){anrop++;throw Error('databasen ska inte roras')}};
  const s=stats(); const lager=statsStore(db,s);
  for(let i=0;i<200;i++){
    s.sidvisning({path:'/',ip:'198.51.100.'+(i%250),ua:UA,referer:'https://bing.com/'});
    s.anteckningSkapad({ttl:'7d',ctBytes:1500,ip:IP,ua:UA,id:Buffer.from(String(i).padStart(16,'0'))});
    s.anteckningMisslyckad(); s.handelse('share');
  }
  assert.equal(anrop,0,'ingen databaskontakt fore flush');
  await assert.rejects(()=>lager.flush());
  assert.ok(anrop>0,'flush ska vara det enda som rör databasen');
  assert.ok(s.antalNycklar>0,'raknarna ska laggas tillbaka nar skrivningen misslyckas');
});

test('flush skriver deltan och lagger tillbaka vid fel', async ()=>{
  const fragor=[];
  const c={query:async(q,p)=>{fragor.push([q,p]);return q==='COMMIT'?{command:'COMMIT'}:{rows:[]}},release(){}};
  const s=stats(); const lager=statsStore({connect:async()=>c},s);
  s.sidvisning({path:'/',ip:IP,ua:UA});
  const n=await lager.flush();
  assert.ok(n>0);
  assert.equal(s.antalNycklar,0,'raknarna ska vara tomma efter lyckad skrivning');
  const upserts=fragor.filter(([q])=>q===UPSERT);
  assert.equal(upserts.length,n);
  assert.match(UPSERT,/value = stats_daily\.value \+ EXCLUDED\.value/);
  assert.equal(await lager.flush(),0,'tom flush ska inte rora databasen');
});

test('/api/v1/stats kraver ratt nyckel', ()=>{
  const nyckel='x'.repeat(40);
  assert.equal(nyckelOk('Bearer '+nyckel,nyckel),true);
  assert.equal(nyckelOk('Bearer '+nyckel,undefined),false,'utan RN_STATS_KEY ska det alltid misslyckas');
  assert.equal(nyckelOk('Bearer '+nyckel,''),false);
  assert.equal(nyckelOk('Bearer fel',nyckel),false);
  assert.equal(nyckelOk(nyckel,nyckel),false,'maste vara Bearer');
  assert.equal(nyckelOk(undefined,nyckel),false);
  assert.equal(nyckelOk('Bearer '+nyckel,'kort'),false,'for kort nyckel accepteras aldrig');
});

test('indelningar', ()=>{
  assert.equal(enhet('Mozilla/5.0 (iPhone)'),'mobile');
  assert.equal(enhet('Mozilla/5.0 (iPad)'),'tablet');
  assert.equal(enhet('Mozilla/5.0 (Windows NT 10.0; Win64)'),'desktop');
  assert.equal(arRobot('UptimeRobot/2.0','/'),true);
  assert.equal(arRobot('Mozilla/5.0 (iPhone)','/healthz'),true);
  assert.equal(arRobot('Mozilla/5.0 (iPhone)','/'),false);
  assert.equal(kalla('https://www.google.com/search?q=x','rabbitnotes.se'),'google.com');
  assert.equal(kalla('https://rabbitnotes.se/fragor','rabbitnotes.se'),'direkt');
  assert.equal(kalla('','rabbitnotes.se'),'direkt');
  assert.equal(kalla('https://nagon-blogg.example/inlagg','rabbitnotes.se'),'annan');
  assert.equal(ctSpann(199),'under_200');assert.equal(ctSpann(200),'200_999');
  assert.equal(ctSpann(4999),'1000_4999');assert.equal(ctSpann(5000),'5000_plus');
  assert.equal(fordrojning(1000),'under_5min');assert.equal(fordrojning(7e5),'under_1h');
  assert.equal(fordrojning(9e6),'under_24h');assert.equal(fordrojning(9e7),'langre');
});

test('besok raknas per session, unika besokare per dygn', ()=>{
  const s=stats();
  const bas=Date.UTC(2026,11,10,9,0,0);
  const sid=(ip,t)=>s.sidvisning({path:'/',ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',ip,t});
  // Tystnaden raknas fran forra sidvisningen, inte fran besokets borjan. Bada sidor
  // av gransen provas: exakt 30 minuter hor till samma besok, 30 minuter och en sekund
  // ar ett nytt besok.
  sid('1.1.1.1',bas);                     // besok 1
  sid('1.1.1.1',bas+60*1000);             // samma besok
  sid('1.1.1.1',bas+31*60*1000);          // exakt 30 min efter forra: samma besok
  sid('1.1.1.1',bas+61*60*1000+1000);     // 30 min och 1 s efter forra: besok 2
  sid('2.2.2.2',bas+2000);                // besok 3, annan besokare
  const m=new Map(s.tomPost().map(([,k,v])=>[k,v]));
  assert.equal(m.get('visitors.unique'),2,'tva unika besokare');
  assert.equal(m.get('visits.total'),3,'tre besok: 1.1.1.1 tva ganger, 2.2.2.2 en gang');
  assert.equal(m.get('pageviews.total'),5,'fem sidvisningar');
});
