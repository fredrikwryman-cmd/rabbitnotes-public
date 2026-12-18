import {createHmac,randomBytes} from 'node:crypto';
import {isIP} from 'node:net';
import {performance} from 'node:perf_hooks';
export const H=3600000, DAY=24*H;
// Canonical binary prefixes; IPv4-mapped IPv6 treated as IPv4.
export function prefixes(ip){
 const v=isIP(ip); if(v===4)return [Buffer.from(ip.split('.').map(Number))];
 if(v!==6||ip.includes('%'))throw Error('invalid address');
 let s=ip.toLowerCase(); if(s.includes('.')){let i=s.lastIndexOf(':');let a=s.slice(i+1).split('.').map(Number);s=s.slice(0,i+1)+((a[0]<<8)|a[1]).toString(16)+':'+((a[2]<<8)|a[3]).toString(16);}
 let [l,r]=s.split('::');let a=l?l.split(':'):[],b=r?r.split(':'):[];let w=r===undefined?a:[...a,...Array(8-a.length-b.length).fill('0'),...b];let buf=Buffer.alloc(16);w.forEach((x,i)=>buf.writeUInt16BE(parseInt(x,16),i*2));
 if(buf.subarray(0,10).equals(Buffer.alloc(10))&&buf.readUInt16BE(10)===65535)return [buf.subarray(12)];
 return [buf.subarray(0,8),buf.subarray(0,6)];
}
// Timestamp histories remain exact; timestamps are neither rounded nor sampled.
// A singleton needs no separate array. Existing arrays are compacted in place.
function firstRecent(times,t){
 let lo=0,hi=times.length;
 while(lo<hi){let mid=(lo+hi)>>>1;if(t-times[mid]>=H)lo=mid+1;else hi=mid;}
 return lo;
}
function recentCount(times,t){
 if(times===undefined)return 0;
 if(typeof times==='number')return t-times<H?1:0;
 return times.length-firstRecent(times,t);
}
function appendTime(times,t,limit){
 if(times===undefined)return t;
 if(typeof times==='number')return t-times>=H?t:[times,t];
 const drop=Math.max(firstRecent(times,t),times.length-limit+1,0);
 if(drop===times.length)return t;
 if(drop){times.copyWithin(0,drop);times.length-=drop;}
 times.push(t);return times;
}
function historyLength(times){return typeof times==='number'?1:times.length;}

class Bounded {
 constructor(cap){this.cap=cap;this.map=new Map();this.buckets=new Map();this.nextExpiry=Infinity;}
 remove(k){let e=this.map.get(k);if(!e)return;let b=this.buckets.get(e.count);if(e.prev!==null)this.map.get(e.prev).next=e.next;else b.head=e.next;if(e.next!==null)this.map.get(e.next).prev=e.prev;else b.tail=e.prev;if(b.head===null)this.buckets.delete(e.count);this.map.delete(k);}
 get(k,t){let e=this.map.get(k);if(e&&t-e.last>=H){this.remove(k);return;}return e;}
 // Every count bucket is FIFO by last update. A cached lower bound on the
 // earliest expiry avoids scanning deleted Map slots on every capacity eviction.
 sweep(t){
  if(t<this.nextExpiry)return;
  let next=Infinity;
  for(const b of this.buckets.values()){
   while(b.head!==null){
    const e=this.map.get(b.head),expires=e.last+H;
    if(expires>t){next=Math.min(next,expires);break;}
    this.remove(b.head);
   }
  }
  this.nextExpiry=next;
 }
 put(k,e,t){this.remove(k);let evicted=false;if(this.map.size>=this.cap)this.sweep(t);if(this.map.size>=this.cap){let min=Infinity;for(const c of this.buckets.keys())min=Math.min(min,c);let b=this.buckets.get(min);this.remove(b.head);evicted=true;}if(!this.buckets.has(e.count))this.buckets.set(e.count,{head:null,tail:null});let b=this.buckets.get(e.count);e.prev=b.tail;e.next=null;if(b.tail!==null)this.map.get(b.tail).next=k;else b.head=k;b.tail=k;this.map.set(k,e);this.nextExpiry=Math.min(this.nextExpiry,e.last+H);return evicted;}
 clear(){this.map.clear();this.buckets.clear();this.nextExpiry=Infinity;}
}
export class Limiter {
 constructor({now=()=>performance.now(),caps=[200000,50000,10000,50000],autoSweep=true,maxPending}={}){if(maxPending!==undefined&&(!Number.isSafeInteger(maxPending)||maxPending<1))throw Error('invalid pending capacity');this.maxPending=maxPending;this.pending=new Map();this.pendingCounts=[new Map(),new Map(),new Map()];if(caps.length!==4||caps.some(c=>!Number.isSafeInteger(c)||c<1))throw Error('invalid capacity');this.now=now;this.tables=caps.map(c=>new Bounded(c));this.key=randomBytes(32);this.epoch=now();this.lastSweep=this.epoch;this.lastTick=this.epoch;this.pressureUntil=0;this.closed=false;this.timer=autoSweep?setInterval(()=>this.tick(this.now()),60000):null;this.timer?.unref();}
 close(){clearInterval(this.timer);this.closed=true;this.key.fill(0);this.tables.forEach(x=>x.clear());this.pending.clear();this.pendingCounts.forEach(x=>x.clear());}
 tick(t){if(this.closed)throw Error('closed limiter');if(!Number.isFinite(t)||t<this.lastTick)throw Error('non-monotonic clock');this.lastTick=t;if(t-this.epoch>=DAY){this.key.fill(0);this.key=randomBytes(32);this.tables.forEach(x=>x.clear());this.epoch=t;this.pressureUntil=0;this.pendingCounts=[new Map(),new Map(),new Map()];}if(t-this.lastSweep>=60000){this.tables.forEach(x=>x.sweep(t));this.lastSweep=t;}}
 keys(id,ip){if(this.closed)throw Error('closed limiter');if(!Buffer.isBuffer(id)||id.length!==16)throw Error('invalid id');let [p,q]=prefixes(ip);let h=(label,...parts)=>{let x=createHmac('sha256',this.key).update(label);for(let z of parts)x.update(z);return x.digest().subarray(0,16).toString('hex');};return [h('note',id,p),h('src',p),q?h('src48',q):null,h('load',id)];}
 check(id,ip){let t=this.now();this.tick(t);return this.statusFor(this.keys(id,ip),t);}
 statusFor(k,t){let wait=0;for(let i=0;i<3;i++){if(k[i]){let e=this.tables[i].get(k[i],t);wait=Math.max(wait,(e?.until??0)-t);}}return {allowed:wait<=0,retryAfter:Math.max(0,Math.ceil(wait/1000))};}
 // Called only for a failed verification which was admitted. No asynchronous I/O here.
 failure(id,ip){let t=this.now();this.tick(t);this.recordFailure(this.keys(id,ip),t);}
 aggressive(k,t){return t<this.pressureUntil||recentCount(this.tables[3].get(k[3],t)?.times,t)>=100;}
 recordFailure(k,t){let aggressive=this.aggressive(k,t);
 for(let i of [3,0,1,2]){if(!k[i])continue;let table=this.tables[i],old=table.get(k[i],t);let times=i===0?undefined:appendTime(old?.times,t,i===3?101:i===1?60:600);let count=i===0?Math.min((old?.count??0)+1,32):historyLength(times);let until=old?.until??0;
 if(i===0){let threshold=aggressive?1:5;if(count>=threshold)until=Math.max(until,t+Math.min(900000,30000*2**(count-threshold)));}
 else if(i!==3&&count>=(i===1?60:600))until=Math.max(until,t+H);
 if(table.put(k[i],{count,last:t,until,times},t))this.pressureUntil=t+H;
 }}
 // Prototype admission adapter. Reserve potential failures synchronously before
 // asynchronous DB I/O. Only actual failed verifications enter the rate counters.
 // A temporary in-flight capacity conflict is "busy", not a failed credential.
 admit(id,ip){
  if(this.maxPending===undefined)throw Error('configure pending capacity');
  const t=this.now();this.tick(t);const keys=this.keys(id,ip);
  const status=this.statusFor(keys,t);
  if(!status.allowed)return {...status,reason:'rate_limited'};
  if(this.pending.size>=this.maxPending)return {allowed:false,reason:'busy'};
  const threshold=this.aggressive(keys,t)?1:5;
  for(let i=0;i<3;i++){
   if(!keys[i])continue;
   const entry=this.tables[i].get(keys[i],t);
   const remaining=i===0?Math.max(1,threshold-(entry?.count??0)):
    (i===1?60:600)-recentCount(entry?.times,t);
   if((this.pendingCounts[i].get(keys[i])??0)>=remaining)return {allowed:false,reason:'busy'};
  }
  const token=Symbol('admission');
  this.pending.set(token,{keys,epoch:this.epoch});
  for(let i=0;i<3;i++)if(keys[i])this.pendingCounts[i].set(keys[i],(this.pendingCounts[i].get(keys[i])??0)+1);
  return {allowed:true,token};
 }
 complete(token,outcome){
  if(!['failure','success','error'].includes(outcome))throw Error('invalid outcome');
  const t=this.now();this.tick(t);
  const entry=this.pending.get(token);if(!entry)throw Error('unknown admission');
  this.pending.delete(token);
  // Rotation intentionally resets rate counters, but old requests still occupy
  // the global in-flight budget until completion. Never reinsert old HMAC keys.
  if(entry.epoch!==this.epoch)return;
  for(let i=0;i<3;i++)if(entry.keys[i]){
   const map=this.pendingCounts[i],n=map.get(entry.keys[i]);
   if(n===1)map.delete(entry.keys[i]);else map.set(entry.keys[i],n-1);
  }
  if(outcome==='failure')this.recordFailure(entry.keys,t);
 }
 sizes(){return this.tables.map(x=>x.map.size);}
}
