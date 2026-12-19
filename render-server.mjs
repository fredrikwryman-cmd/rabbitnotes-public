import {makeServer} from './server.mjs';
import {attachWeb} from './web-static.mjs';
import {Limiter} from './limiter.mjs';
import {storage} from './storage.mjs';
import {stats} from './stats.mjs';
import {statsStore} from './stats-store.mjs';
import {renderClientIp} from './proxy-source.mjs';
import {relayStore} from './relay.mjs';
// Render support confirms that its public ingress sets CF-Connecting-IP.
export function renderServer({db,files,gate,origins,write=()=>{},useRenderClientIp=false}){
  if(!Array.isArray(origins)||!origins.length||origins.some(x=>typeof x!=='string'||new URL(x).origin!==x||!x.startsWith('https://')))throw Error('invalid demo origins');
  const limiter=new Limiter({maxPending:6,caps:[20000,5000,1000,5000]});
  const store=storage(db,{maxNotes:2000});
  const collector=stats();
  const statsDb=statsStore(db,collector);
  // A bounded creation budget protects the free test database from accidental load.
  let budget=60,windowStart=Date.now();
  const create=async (data,ctx={})=>{
    const now=Date.now();if(now-windowStart>=60000){windowStart=now;budget=60;}
    if(budget<=0)return {status:503,body:{error:'temporary'}};budget--;
    const result=await store.create(data);
    // RN-STATS-8A: counted only when the note really was stored.
    if(result.status===201)collector.anteckningSkapad({ttl:data.ttl,ctBytes:Buffer.from(data.ct,'base64url').length,ip:ctx.ip,ua:ctx.ua,id:Buffer.from(result.body.id,'base64url')});
    return result;
  };
  // Revoke always answers 202, so this counts attempts, not confirmed deletions.
  const revoke=async data=>{const r=await store.revoke(data);if(r.status===202)collector.anteckningAterkallad();return r;};
  // Events are cheap but must not be a free write amplifier; same shape as the creation budget.
  let eventBudget=600,eventWindow=Date.now();
  const raknaHandelse=namn=>{const nu=Date.now();if(nu-eventWindow>=60000){eventWindow=nu;eventBudget=600;}if(eventBudget<=0)return false;eventBudget--;return collector.handelse(namn);};
  const noteOutcome=(outcome,id)=>{
    if(outcome==='success')collector.anteckningOppnad({id:Buffer.from(id,'base64url')});
    else if(outcome==='failure')collector.anteckningMisslyckad();
  };
  // Rabbit Relay: blind postbox for the iOS app, same database, own table and caps (RELAY.md).
  const relay=relayStore(db);
  const server=makeServer({db,limiter,gate,...store,create,revoke,event:raknaHandelse,noteOutcome,statsRead:()=>statsDb.read(),relay},{origin:origins,write,openSource:useRenderClientIp?renderClientIp:null,maxActive:6,tls:true});
  const assets=new Map(files);assets.set('/healthz',{type:'text/plain; charset=utf-8',body:Buffer.from('ok\n')});
  attachWeb(server,{files:assets,gate,directDemo:true,collector,clientIp:useRenderClientIp?renderClientIp:null});
  return {server,limiter,store,collector,statsDb,relay};
}
