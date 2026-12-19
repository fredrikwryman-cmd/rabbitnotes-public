// Rabbit Relay: blind postbox for sealed E2EE envelopes from the iOS app.
// The server never reads ciphertext, never logs anything about senders or recipients,
// and hands each envelope out exactly once (burn-on-read). Details in RELAY.md.
import {createHash,createPublicKey,verify} from 'node:crypto';

export const RELAY_MAX_BYTES=1572864;          // 1.5 MiB per request and per stored envelope
export const RELAY_TOTAL_BYTES=150*1024*1024;  // hard cap for the whole relay
export const RELAY_PER_RECIPIENT=20;
export const RELAY_TTL_SECONDS=86400;
export const RELAY_CLOCK_WINDOW=120;

export const RELAY_DDL=`CREATE TABLE public.relay_envelopes (
  seq          bigserial   PRIMARY KEY,
  recipient_id text        NOT NULL CHECK (recipient_id ~ '^[a-f0-9]{16}$'),
  body         bytea       NOT NULL CHECK (octet_length(body) BETWEEN 2 AND ${RELAY_MAX_BYTES}),
  bytes        integer     NOT NULL CHECK (bytes = octet_length(body)),
  expires_at   timestamptz NOT NULL
);
CREATE INDEX relay_envelopes_recipient ON public.relay_envelopes (recipient_id, seq);
CREATE INDEX relay_envelopes_expires_at ON public.relay_envelopes (expires_at);`;

const RECIPIENT=/^[a-f0-9]{16}$/;
const SEND_FIELDS=['v','envelopeID','recipientID','kind','senderDHPub','senderSigPub','ephemeralPub','ciphertext','signature','createdAt'];
const FETCH_FIELDS=['recipientID','dhPub','sigPub','timestamp','signature'];
const plain=x=>x!==null&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const exactKeys=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const filled=s=>typeof s==='string'&&s.length>0;
function b64(s,len){
  if(typeof s!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))return null;
  const b=Buffer.from(s,'base64');return b.length===len&&b.toString('base64')===s?b:null;
}
function parse(raw){
  if(!Buffer.isBuffer(raw)||raw.length>RELAY_MAX_BYTES||raw.subarray(0,3).equals(Buffer.from([239,187,191])))return null;
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw))}catch{return null}
}

// Returns the envelope to store, or null. Ciphertext is checked only for being a non-empty string.
export function parseSend(raw){
  const x=parse(raw);if(!exactKeys(x,['envelope']))return null;
  const e=x.envelope;if(!exactKeys(e,SEND_FIELDS)||e.v!==1)return null;
  if(!['envelopeID','recipientID','kind','senderDHPub','senderSigPub','ephemeralPub','ciphertext','signature'].every(k=>filled(e[k])))return null;
  if(!RECIPIENT.test(e.recipientID)||!['text','voice'].includes(e.kind)||e.envelopeID.length>128)return null;
  if(typeof e.createdAt!=='number'||!Number.isFinite(e.createdAt))return null;
  const body=Buffer.from(JSON.stringify(Object.fromEntries(SEND_FIELDS.map(k=>[k,e[k]]))));
  return body.length<=RELAY_MAX_BYTES?{recipientID:e.recipientID,envelopeID:e.envelopeID,body}:null;
}

// Returns the recipientID if the caller proved it owns the mailbox, otherwise null.
// recipientID = first 8 bytes of SHA256(dhPub_raw || sigPub_raw), so the signing key is bound to the ID.
export function authorizeFetch(raw,now=Math.floor(Date.now()/1000)){
  const x=parse(raw);if(!exactKeys(x,FETCH_FIELDS)||!RECIPIENT.test(x.recipientID))return null;
  if(!Number.isSafeInteger(x.timestamp)||Math.abs(now-x.timestamp)>RELAY_CLOCK_WINDOW)return null;
  const dh=b64(x.dhPub,32),sig=b64(x.sigPub,32),signature=b64(x.signature,64);if(!dh||!sig||!signature)return null;
  if(createHash('sha256').update(Buffer.concat([dh,sig])).digest().subarray(0,8).toString('hex')!==x.recipientID)return null;
  try{
    const key=createPublicKey({key:{kty:'OKP',crv:'Ed25519',x:sig.toString('base64url')},format:'jwk'});
    const msg=Buffer.from('rabbit-fetch-v1|'+x.recipientID+'|'+x.dhPub+'|'+x.timestamp,'utf8');
    return verify(null,msg,key,signature)?x.recipientID:null;
  }catch{return null}
}

async function transaction(db,work){let c,committing=false,clean=false;try{c=await db.connect();await c.query('BEGIN ISOLATION LEVEL READ COMMITTED');await c.query("SET LOCAL lock_timeout = '2s'");await c.query("SET LOCAL statement_timeout = '10s'");await c.query("SET LOCAL synchronous_commit = 'on'");const out=await work(c);committing=true;const r=await c.query('COMMIT');if(r.command!=='COMMIT')throw Error('unconfirmed commit');clean=true;return out;}catch(e){if(c&&!committing){try{await c.query('ROLLBACK')}catch{}}throw e}finally{c?.release(!clean)}}
const LIVE='expires_at>clock_timestamp()';

export function relayStore(db){return {
  // One send at a time (advisory lock), so the caps cannot be raced past.
  async send({recipientID,envelopeID,body}){return transaction(db,async c=>{
    await c.query('SELECT pg_advisory_xact_lock(1380860993, 3)');
    const n=await c.query(`SELECT count(*)::int AS n FROM relay_envelopes WHERE recipient_id=$1 AND ${LIVE}`,[recipientID]);
    if(n.rows[0].n>=RELAY_PER_RECIPIENT)return {status:429,body:{error:'mailbox_full'}};
    const t=await c.query(`SELECT coalesce(sum(bytes),0)::bigint AS b FROM relay_envelopes WHERE ${LIVE}`);
    if(Number(t.rows[0].b)+body.length>RELAY_TOTAL_BYTES)return {status:503,body:{error:'relay_full'}};
    await c.query(`INSERT INTO relay_envelopes(recipient_id,body,bytes,expires_at) VALUES($1,$2,$3,clock_timestamp()+$4*interval '1 second')`,[recipientID,body,body.length,RELAY_TTL_SECONDS]);
    return {status:200,body:{ok:true,envelopeID}};
  })},
  // Atomic burn-on-read: one DELETE hands out and removes everything for the recipient.
  async fetch(recipientID){
    const r=await db.query(`DELETE FROM relay_envelopes WHERE recipient_id=$1 RETURNING seq,body,(${LIVE}) AS live`,[recipientID]);
    const envelopes=r.rows.filter(x=>x.live).sort((a,b)=>Number(a.seq)-Number(b.seq)).map(x=>JSON.parse(x.body.toString('utf8')));
    return {status:200,body:{ok:true,envelopes}};
  },
  async purge(){return (await db.query(`DELETE FROM relay_envelopes WHERE expires_at<=clock_timestamp()`)).rowCount},
}}
