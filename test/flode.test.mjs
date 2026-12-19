import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {renderServer} from '../render-server.mjs';

// En liten attrapp for Postgres. Den svarar pa precis de fragor koden staller,
// sa att hela vagen genom HTTP, validering, lagring och raknare kan koras lokalt.
function attrappDb(){
  const noteringar=new Map(), rader=[]; let skrivningar=0;
  const klient={
    async query(q,p=[]){
      if(typeof q!=='string')throw Error('ovantad fraga');
      if(/^(BEGIN|SET LOCAL|SELECT pg_advisory|ROLLBACK)/.test(q))return {rows:[]};
      if(q==='COMMIT')return {command:'COMMIT',rows:[]};
      if(/SELECT count\(\*\)/.test(q))return {rows:[{n:noteringar.size}]};
      if(/^INSERT INTO notes/.test(q)){
        const [id,rh,vh,iv,ct]=p; const slut=new Date(Date.now()+p[5]*1000).toISOString();
        noteringar.set(id.toString('hex'),{rh,vh,iv,ct,slut});
        return {rows:[{expires_at:slut}]};
      }
      if(/^DELETE FROM notes WHERE id = \$1 AND read_hash/.test(q)){
        const [id,rh]=p; const n=noteringar.get(id.toString('hex'));
        if(!n||!n.rh.equals(rh))return {rows:[]};
        noteringar.delete(id.toString('hex'));
        return {rows:[{format_version:1,iv:n.iv,ciphertext:n.ct,expires_at:n.slut}]};
      }
      if(/SELECT \$1::timestamptz/.test(q))return {rows:[{valid:true}]};
      if(/^DELETE FROM notes WHERE id=\$1 AND revoke_hash/.test(q)){
        const [id,vh]=p; const n=noteringar.get(id.toString('hex'));
        if(n&&n.vh.equals(vh))noteringar.delete(id.toString('hex'));
        return {rowCount:n?1:0,rows:[]};
      }
      if(/^DELETE FROM notes WHERE id IN/.test(q))return {rowCount:0,rows:[]};
      if(/^INSERT INTO stats_daily/.test(q)){skrivningar++;rader.push(p);return {rows:[]}}
      if(/FROM stats_daily/.test(q))return {rows:rader.map(([day,key,value])=>({day,key,value:String(value)}))};
      throw Error('oforutsedd fraga: '+q.slice(0,50));
    },
    release(){}
  };
  return {db:{connect:async()=>klient,query:(q,p)=>klient.query(q,p)},rader,get skrivningar(){return skrivningar}};
}

const b64=b=>Buffer.from(b).toString('base64url');

async function anrop(port,vag,kropp,metod='POST'){
  const r=await fetch('http://127.0.0.1:'+port+vag,{method:metod,
    headers:kropp?{'Content-Type':'application/json','Origin':'https://rabbitnotes.se'}:{'Origin':'https://rabbitnotes.se'},
    body:kropp?JSON.stringify(kropp):undefined});
  return {kod:r.status,kropp:await r.json().catch(()=>null)};
}

test('lokalt flode: skapa, oppna, aterkalla - raknarna stammer efter tvingad flush', async ()=>{
  const {db,rader}=attrappDb();
  const files=new Map([['/',{type:'text/html; charset=utf-8',body:Buffer.from('<!doctype html>sv')}],
                       ['/en/privacy',{type:'text/html; charset=utf-8',body:Buffer.from('<!doctype html>en')}]]);
  const {server,limiter,collector,statsDb}=renderServer({db,files,gate:()=>true,origins:['https://rabbitnotes.se']});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const port=server.address().port;
  try{
    // tre sidvisningar: tva fran samma besokare, en robot
    for(const [vag,ua] of [['/','Mozilla/5.0 (iPhone)'],['/en/privacy','Mozilla/5.0 (iPhone)'],['/','GPTBot/1.2']])
      await fetch('http://127.0.0.1:'+port+vag,{headers:{'User-Agent':ua,'Referer':'https://www.google.com/search?q=x'}});

    // skapa tva anteckningar
    const skapade=[];
    for(const ttl of ['24h','7d']){
      const t=randomBytes(32), r=randomBytes(32);
      const svar=await anrop(port,'/api/v1/notes',{v:1,iv:b64(randomBytes(12)),ct:b64(randomBytes(300)),
        vh:b64(createHash('sha256').update(t).digest()),rh:b64(createHash('sha256').update(r).digest()),ttl});
      assert.equal(svar.kod,201,'skapa '+ttl);
      skapade.push({id:svar.kropp.id,t:b64(t),r:b64(r)});
    }
    // oppna den forsta, misslyckas med en pahittad lank
    assert.equal((await anrop(port,'/api/v1/open',{v:1,id:skapade[0].id,t:skapade[0].t})).kod,200);
    assert.equal((await anrop(port,'/api/v1/open',{v:1,id:b64(randomBytes(16)),t:b64(randomBytes(32))})).kod,404);
    // aterkalla den andra
    assert.equal((await anrop(port,'/api/v1/revoke',{v:1,id:skapade[1].id,r:skapade[1].r})).kod,202);
    // handelser
    assert.equal((await anrop(port,'/api/v1/event',{v:1,e:'copy_link'})).kod,204);
    assert.equal((await anrop(port,'/api/v1/event',{v:1,e:'hittepa'})).kod,400,'okant namn ska ge 400');

    assert.equal(rader.length,0,'inget far ha skrivits till databasen fore flush');
    const antal=await statsDb.flush();
    assert.ok(antal>0);
    const m=new Map(rader.map(([,k,v])=>[k,v]));

    assert.equal(m.get('pageviews.total'),2,'roboten ska inte raknas som sidvisning');
    assert.equal(m.get('visitors.unique'),1,'samma besokare, en gang');
    assert.equal(m.get('bot.requests'),1);
    assert.equal(m.get('page./'),1); assert.equal(m.get('page./en/privacy'),1);
    assert.equal(m.get('lang.sv'),1); assert.equal(m.get('lang.en'),1);
    assert.equal(m.get('device.mobile'),2);
    assert.equal(m.get('referrer.google.com'),2);
    assert.equal(m.get('notes.created'),2);
    assert.equal(m.get('ttl.24h'),1); assert.equal(m.get('ttl.7d'),1);
    assert.equal(m.get('ct.200_999'),2);
    assert.equal(m.get('notes.opened'),1);
    assert.equal(m.get('delay.under_5min'),1,'skapad och oppnad i samma korning');
    assert.equal(m.get('notes.open_failed'),1);
    assert.equal(m.get('notes.revoked'),1);
    assert.equal(m.get('senders.unique'),1);
    assert.equal(m.get('event.copy_link'),1);
    assert.equal(m.get('event.hittepa'),undefined,'okant namn far aldrig bli en raknare');
    assert.equal(collector.antalNycklar,0,'raknarna ar tomma efter flush');

    // inget personligt i det som skrevs
    const text=JSON.stringify(rader);
    assert.ok(!text.includes('127.0.0.1')&&!text.includes('iPhone')&&!text.includes('GPTBot'));
    for(const s of skapade) assert.ok(!text.includes(s.id)&&!text.includes(s.t)&&!text.includes(s.r));
  } finally { limiter.close(); server.close(); await new Promise(r=>server.closeIdleConnections?.()||r()); }
});

test('/api/v1/stats ger 404 utan nyckel, med fel nyckel, och data med ratt nyckel', async ()=>{
  const {db}=attrappDb();
  const {server,limiter,statsDb,collector}=renderServer({db,files:new Map(),gate:()=>true,origins:['https://rabbitnotes.se']});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const port=server.address().port, url='http://127.0.0.1:'+port+'/api/v1/stats';
  const tidigare=process.env.RN_STATS_KEY;
  try{
    delete process.env.RN_STATS_KEY;
    assert.equal((await fetch(url,{headers:{Origin:'https://rabbitnotes.se'}})).status,404,'utan nyckel i miljon');
    process.env.RN_STATS_KEY='n'.repeat(40);
    assert.equal((await fetch(url,{headers:{Origin:'https://rabbitnotes.se'}})).status,404,'utan header');
    assert.equal((await fetch(url,{headers:{Origin:'https://rabbitnotes.se',Authorization:'Bearer fel'}})).status,404,'fel nyckel');
    collector.handelse('share'); await statsDb.flush();
    const r=await fetch(url,{headers:{Origin:'https://rabbitnotes.se',Authorization:'Bearer '+'n'.repeat(40)}});
    assert.equal(r.status,200);
    const d=await r.json();
    assert.ok(d.days&&d.totals&&d.generated);
    assert.equal(d.totals['event.share'],1);
    assert.equal((await fetch(url,{method:'POST',headers:{Origin:'https://rabbitnotes.se',Authorization:'Bearer '+'n'.repeat(40)}})).status,404,'bara GET');
  } finally {
    if(tidigare===undefined)delete process.env.RN_STATS_KEY; else process.env.RN_STATS_KEY=tidigare;
    limiter.close(); server.close();
  }
});

test('Render uses the client address for opening notes and rejects missing or invalid values', async ()=>{
  const {db}=attrappDb();
  const {server,limiter}=renderServer({
    db,files:new Map(),gate:()=>true,origins:['https://rabbitnotes.se'],useRenderClientIp:true,
  });
  const admitted=[];
  const admit=limiter.admit.bind(limiter);
  limiter.admit=(id,ip)=>{admitted.push(ip);return admit(id,ip);};
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const open=clientHeaders=>fetch(base+'/api/v1/open',{
    method:'POST',
    headers:{'Content-Type':'application/json',Origin:'https://rabbitnotes.se',...clientHeaders},
    body:JSON.stringify({v:1,id:b64(randomBytes(16)),t:b64(randomBytes(32))}),
  });
  try{
    assert.equal((await open({'cf-connecting-ip':'192.0.2.10'})).status,404);
    assert.equal((await open({'cf-connecting-ip':'2001:db8::1'})).status,404);
    // Missing or invalid header: fall back to the socket peer instead of refusing.
    assert.equal((await open({})).status,404);
    assert.equal((await open({'cf-connecting-ip':'invalid'})).status,404);
    assert.equal((await open({'cf-connecting-ip':'192.0.2.10, 192.0.2.11'})).status,404);
    assert.deepEqual(admitted.slice(0,2),['192.0.2.10','2001:db8::1']);
    assert.equal(admitted.length,5);
    assert.ok(admitted.slice(2).every(ip=>ip!=='invalid'&&!ip.includes(',')));
    assert.equal((await fetch(base+'/healthz')).status,200);
  }finally{
    limiter.close();
    await new Promise(resolve=>server.close(resolve));
  }
});
