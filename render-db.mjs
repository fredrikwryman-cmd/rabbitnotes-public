import {readFileSync} from 'node:fs';
import {RELAY_DDL} from './relay.mjs';
// Only a dedicated Neon database. Require direct TLS, no existing unrelated tables.
export function databaseUrl(raw){
  if(typeof raw!=='string'||!raw)throw Error('DATABASE_URL missing');
  let u;try{u=new URL(raw)}catch{throw Error('invalid DATABASE_URL')}
  if(!['postgresql:','postgres:'].includes(u.protocol)||!u.hostname.endsWith('.neon.tech')||u.hostname.includes('-pooler.')||!u.username||!u.password||!['/rabbitnotes','/neondb'].includes(u.pathname)||u.hash||(u.port&&u.port!=='5432'))throw Error('dedicated direct Neon connection required');
  u.search='';u.searchParams.set('sslmode','verify-full');return u.href;
}
export async function initializeDemoDb(db){
  const c=await db.connect();let clean=false;try{
    await c.query('BEGIN');await c.query('SET LOCAL search_path TO public, pg_catalog');await c.query("SET LOCAL statement_timeout = '10s'");await c.query("SET LOCAL lock_timeout = '5s'");await c.query("SET LOCAL synchronous_commit = 'on'");
    await c.query('SELECT pg_advisory_xact_lock(1380860993, 1)');
    const tables=(await c.query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = 'public' ORDER BY tablename")).rows.map(x=>x.tablename);
    if(tables.length===0){
      await c.query(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
      await c.query('CREATE TABLE public.rn_demo_meta (version integer PRIMARY KEY CHECK (version=1))');
      await c.query('INSERT INTO public.rn_demo_meta(version) VALUES(1)');
    }else{
      // Rabbit Relay adds relay_envelopes; any other table still means this is not our database.
      const kanda=['notes','rn_demo_meta','relay_envelopes','stats_daily'];
      if(!tables.includes('notes')||!tables.includes('rn_demo_meta')||tables.some(t=>!kanda.includes(t)))throw Error('database is not a dedicated Rabbit Notes demo');
      // RN-STATS-8A: add the counter table to a database created before statistics existed.
      if(!tables.includes('stats_daily'))await c.query("CREATE TABLE public.stats_daily (day date NOT NULL, key text NOT NULL CHECK (length(key) BETWEEN 1 AND 80), value bigint NOT NULL, PRIMARY KEY (day, key))");
      const marker=await c.query('SELECT version FROM public.rn_demo_meta');
      if(marker.rows.length!==1||marker.rows[0].version!==1)throw Error('invalid demo marker');
    }
    // Rabbit Relay: created on first start after the relay was added, in new and existing databases alike.
    if(!tables.includes('relay_envelopes'))await c.query(RELAY_DDL);
    await c.query('SELECT id,read_hash,revoke_hash,format_version,iv,ciphertext,expires_at FROM public.notes LIMIT 0');
    await c.query('SELECT seq,recipient_id,body,bytes,expires_at FROM public.relay_envelopes LIMIT 0');
    await c.query('SELECT day,key,value FROM public.stats_daily LIMIT 0');
    // Neon uses a remote WAL quorum and may disable full_page_writes. Do not assert local-disk settings.
    const settings=await c.query("SELECT current_setting('synchronous_commit') AS synchronous_commit");
    if(settings.rows[0]?.synchronous_commit!=='on')throw Error('synchronous commit not acknowledged');
    if((await c.query('COMMIT')).command!=='COMMIT')throw Error('database init not confirmed');clean=true;
  }catch(e){try{await c.query('ROLLBACK')}catch{}throw e;}finally{c.release(!clean)}
}
