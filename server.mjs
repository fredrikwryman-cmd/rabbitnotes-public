import http from 'node:http';import {headers} from './headers.mjs';import {nyckelOk} from './stats-store.mjs';import {schemas,limit,contentType,validate} from './validator.mjs';import {dispatch,temporary} from './dispatch.mjs';import {requestLog,eventLog} from './logger.mjs';import {proxySource} from './proxy-source.mjs';import {RELAY_MAX_BYTES,parseSend,authorizeFetch} from './relay.mjs';
// Direct mode is for local laboratory only; proxy mode authenticates the sole source header.
export function makeServer(deps,{origin='https://rabbitnotes.test',write=()=>{},proxyToken=null,proxyPeer='127.0.0.1',openSource=null,maxActive=20,tls=false}={}){
 if(!Number.isSafeInteger(maxActive)||maxActive<1)throw Error('maxActive');
 let active=0;const idle=new Set();
 const s=http.createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:5000},(req,res)=>{
 const start=performance.now();const path=req.url??'';const route=path.match(/^\/api\/v1\/(notes|open|revoke|event)$/)?.[1];
 // Rabbit Relay: called by the native iOS app, which sends no Origin header. Never logged beyond the generic route line.
 const relay=deps.relay?{'/api/relay/send':'send','/api/relay/fetch':'fetch'}[path]:undefined;const max=relay?RELAY_MAX_BYTES:route?limit(route):0;
 const reply=(status,body,extra={})=>{if(res.destroyed||res.writableEnded)return;const b=JSON.stringify(body);res.writeHead(status,{...headers('/api/',tls),...extra,'Content-Type':'application/json','Content-Length':Buffer.byteLength(b),'Connection':'close'});res.end(b);};
 res.once('finish',()=>requestLog(req.method,path,res.statusCode,performance.now()-start,write));
 const reject=(status,error='bad_request')=>{req.resume();reply(status,{error});};
 let ip=proxyToken===null?req.socket.remoteAddress:(req.socket.remoteAddress===proxyPeer?proxySource(req,proxyToken):null);if(!ip)return reject(403);
 // RN-STATS-8A: read-only statistics for the page built in 8B. Without RN_STATS_KEY, and
 // with any other key, the answer is 404, so the endpoint never admits that it exists.
 if(path==='/api/v1/stats'){
  if(req.method!=='GET'&&req.method!=='HEAD')return reject(404,'unavailable');
  if(!deps.statsRead||!nyckelOk(req.headers.authorization,process.env.RN_STATS_KEY))return reject(404,'unavailable');
  req.resume();
  return deps.statsRead().then(x=>reply(200,x)).catch(()=>{eventLog('dependency_error',write);reply(503,{error:'temporary'})});
 }
 if(!relay&&(!route||!Object.hasOwn(schemas,route)))return reject(404,'unavailable');if(req.method!=='POST')return reject(405);if(Number(req.headers['content-length'])>max)return reject(413);if(!contentType(req.headers['content-type'])||req.headers['content-encoding'])return reject(415);if(!relay&&(Array.isArray(origin)?!origin.includes(req.headers.origin):req.headers.origin!==origin))return reject(403);
 // RN-CLIENT-IP: Render's ingress sets CF-Connecting-IP. If it is missing or invalid, fall back to the socket peer
 // (shared by many visitors) instead of refusing, so opening a note never fails because of the header.
 if(route==='open'&&openSource)ip=openSource(req)??ip;
 if(active>=maxActive)return reply(503,{error:'temporary'});active++;let ended=false,dispatched=false;const release=()=>{if(!ended){ended=true;active--;if(active===0){for(const resolve of idle)resolve();idle.clear()}}};res.once('close',()=>{if(!dispatched)release()});res.once('finish',()=>{if(!dispatched)release()});
 let size=0,chunks=[],failed=false;const timer=setTimeout(()=>{failed=true;chunks=[];reply(408,{error:'bad_request'});},relay?10000:5000);timer.unref();
 req.on('data',chunk=>{if(failed)return;size+=chunk.length;if(size>max){failed=true;chunks=[];clearTimeout(timer);reply(413,{error:'bad_request'});}else chunks.push(chunk);});
 req.on('aborted',()=>{failed=true;chunks=[];clearTimeout(timer)});req.on('error',()=>{failed=true;chunks=[];clearTimeout(timer);reply(400,{error:'bad_request'})});
 req.on('end',async()=>{clearTimeout(timer);if(failed||res.destroyed)return;const raw=Buffer.concat(chunks,size);chunks=[];if(!relay&&!validate(route,raw)){raw.fill(0);return reply(400,{error:'bad_request'})}let result;dispatched=true;try{result=relay?await relayDispatch(deps,relay,raw):await dispatch(deps,route,JSON.parse(raw),ip,req.headers['user-agent'])}catch{eventLog('dependency_error',write);result=temporary()}finally{raw.fill(0);release()}reply(result.status,result.body,result.headers);});
 });s.waitForIdle=()=>active===0?Promise.resolve():new Promise(resolve=>idle.add(resolve));s.maxConnections=maxActive*4;s.maxRequestsPerSocket=1;s.on('clientError',(_,socket)=>{eventLog('parser_error',write);if(socket.writable){const h={...headers('/api/',tls),'Connection':'close','Content-Length':'0'};socket.end('HTTP/1.1 400 Bad Request\r\n'+Object.entries(h).map(([k,v])=>`${k}: ${v}\r\n`).join('')+'\r\n')}});return s;
}
// Rabbit Relay. A malformed or unauthorized fetch gets the same 401, so the answer reveals nothing.
async function relayDispatch(deps,kind,raw){
 if(!deps.gate())return temporary();
 if(kind==='send'){const e=parseSend(raw);if(!e)return {status:400,body:{error:'bad_request'}};return deps.relay.send(e);}
 const id=authorizeFetch(raw);if(!id)return {status:401,body:{error:'unauthorized'}};return deps.relay.fetch(id);
}
