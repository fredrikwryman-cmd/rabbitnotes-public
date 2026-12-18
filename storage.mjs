import {randomBytes} from 'node:crypto';
import {hash} from './open.mjs';
const ttlSeconds=Object.freeze({'1h':3600,'24h':86400,'7d':604800,'30d':2592000});
export const INSERT=`INSERT INTO notes(id,read_hash,revoke_hash,format_version,iv,ciphertext,expires_at) VALUES($1,$2,$3,1,$4,$5,clock_timestamp()+$6*interval '1 second') ON CONFLICT(id) DO NOTHING RETURNING expires_at::text AS expires_at`;
export const REVOKE=`DELETE FROM notes WHERE id=$1 AND revoke_hash=$2 AND expires_at>clock_timestamp()`;
export const PURGE=`DELETE FROM notes WHERE id IN (SELECT id FROM notes WHERE expires_at<=clock_timestamp() ORDER BY expires_at LIMIT 1000 FOR UPDATE SKIP LOCKED)`;
const temporary=()=>({status:503,body:{error:'temporary'}});
async function transaction(db,work){let c,committing=false,clean=false;try{c=await db.connect();await c.query('BEGIN ISOLATION LEVEL READ COMMITTED');await c.query("SET LOCAL lock_timeout = '2s'");await c.query("SET LOCAL statement_timeout = '5s'");await c.query("SET LOCAL synchronous_commit = 'on'");const out=await work(c);committing=true;const r=await c.query('COMMIT');if(r.command!=='COMMIT')throw Error('unconfirmed commit');clean=true;return out;}catch(e){if(c&&!committing){try{await c.query('ROLLBACK')}catch{}}throw e}finally{c?.release(!clean)}}
export function storage(db,{random=randomBytes,maxNotes}={}){return {
 async create(data){try{return await transaction(db,async c=>{if(maxNotes!==undefined){await c.query('SELECT pg_advisory_xact_lock(1380860993, 2)');const n=await c.query('SELECT count(*)::int AS n FROM notes');if(n.rows[0].n>=maxNotes)return temporary();}for(let i=0;i<5;i++){const id=random(16);const r=await c.query(INSERT,[id,...['vh','rh','iv','ct'].map(k=>Buffer.from(data[k],'base64url')),ttlSeconds[data.ttl]]);if(r.rows.length===1)return {status:201,body:{id:id.toString('base64url'),expires_at:new Date(r.rows[0].expires_at).toISOString()}};}throw Error('id collision limit')})}catch{return temporary()}},
 async revoke(data){try{return await transaction(db,async c=>{await c.query(REVOKE,[Buffer.from(data.id,'base64url'),hash(Buffer.from(data.r,'base64url'))]);return {status:202,body:{}}})}catch{return temporary()}},
 async purge(){return transaction(db,async c=>(await c.query(PURGE)).rowCount)}
}}
