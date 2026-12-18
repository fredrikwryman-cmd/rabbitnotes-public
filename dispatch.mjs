import {open} from './open.mjs';
export const temporary=()=>({status:503,body:{error:'temporary'}});
export async function dispatch({db,limiter,create,revoke,gate,event,noteOutcome},route,data,ip,ua){
 if(!gate())return temporary();
 // RN-STATS-8A: an event only bumps a counter in memory. No identifier is sent or stored.
 if(route==='event'){event?.(data.e);return {status:204,body:{}};}
 if(route!=='open'){try{return await (route==='notes'?create(data,{ip,ua}):revoke(data))}catch{return temporary()}}
 let token,outcome='error';
 try{const id=Buffer.from(data.id,'base64url');const a=limiter.admit(id,ip);if(!a.allowed)return a.reason==='rate_limited'?{status:429,body:{error:'rate_limited'},headers:{'Retry-After':String(a.retryAfter)}}:temporary();token=a.token;
 const result=await open(db,id,Buffer.from(data.t,'base64url'));outcome=result.status===200?'success':result.status===404?'failure':'error';return result;
 }catch{return temporary()}finally{if(token!==undefined)limiter.complete(token,outcome);noteOutcome?.(outcome,data.id);}
}
