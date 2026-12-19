import pg from 'pg';
import {fileURLToPath} from 'node:url';
import {loadWeb} from './web-static.mjs';
import {renderServer} from './render-server.mjs';
import {databaseUrl,initializeDemoDb} from './render-db.mjs';
import {eventLog} from './logger.mjs';
// Explicitly separate hosted public demo from the local disposable lab.
if(process.env.RN_PUBLIC_DEMO!=='yes')throw Error('RN_PUBLIC_DEMO=yes is required');
const origins=['https://rabbitnotes.se','https://www.rabbitnotes.se'];
const renderUrl=process.env.RENDER_EXTERNAL_URL;
if(renderUrl){const u=new URL(renderUrl);if(u.protocol!=='https:'||!u.hostname.endsWith('.onrender.com')||u.origin!==renderUrl.replace(/\/$/,''))throw Error('invalid Render service URL');origins.push(u.origin);}
const port=Number(process.env.PORT??10000);if(!Number.isInteger(port)||port<1||port>65535)throw Error('invalid PORT');
pg.types.setTypeParser(1184,x=>x);
const db=new pg.Pool({connectionString:databaseUrl(process.env.DATABASE_URL),ssl:{rejectUnauthorized:true},enableChannelBinding:true,max:8,connectionTimeoutMillis:15000,idleTimeoutMillis:10000});
db.on('error',()=>eventLog('dependency_error'));
let ready=false,closing=false,sweeping=false,timer,server,limiter,store,collector,statsDb,relay;
try{
  const files=loadWeb(fileURLToPath(new URL('./web/dist/',import.meta.url)));
  await initializeDemoDb(db);
  ({server,limiter,store,collector,statsDb,relay}=renderServer({db,files,gate:()=>ready&&!closing,origins,write:console.log,useRenderClientIp:process.env.RENDER==='true'}));
  // Bounded expiry sweep. A provider restore is not authorized by this demo.
  async function sweep(){if(sweeping||closing||!ready)return;sweeping=true;try{
    let utgangna=0;for(let i=0;i<10&&!closing;i++){const n=await store.purge();utgangna+=n;if(n<1000)break;}
    // RN-STATS-8A: the only moment statistics touch the database, so the free tier is left asleep between sweeps.
    collector.anteckningarUtgangna(utgangna);await statsDb.flush();
    // Rabbit Relay: envelopes older than 24 h are deleted here; fetch never hands them out either.
    await relay.purge();
  }catch{eventLog('dependency_error')}finally{sweeping=false}}
  ready=true;
  await new Promise((ok,no)=>{server.once('error',no);server.listen(port,'0.0.0.0',ok)});
  eventLog('start');console.log('Rabbit Notes listening.');
  // Hourly, not every five minutes: the free database tier is allowed to sleep
  // between sweeps. Expiry itself is enforced per request, not by this timer.
  timer=setInterval(sweep,3600000);timer.unref();void sweep();
}catch{ready=false;eventLog('dependency_error');console.error('Demo startup failed: check DATABASE_URL, empty dedicated database, TLS, synchronous commit settings and web build. No credentials printed.');limiter?.close();await db.end().catch(()=>{});process.exit(1);}
async function stop(){if(closing)return;closing=true;ready=false;clearInterval(timer);server.close(async()=>{await server.waitForIdle();while(sweeping)await new Promise(r=>setTimeout(r,25));await statsDb.flush().catch(()=>eventLog('dependency_error'));limiter.close();await db.end();eventLog('stop')});server.closeIdleConnections?.()}
process.on('SIGTERM',stop);process.on('SIGINT',stop);
