import {createHash} from 'node:crypto';
export const hash = x => createHash('sha256').update(x).digest();
export const DELETE = 'DELETE FROM notes WHERE id = $1 AND read_hash = $2 AND expires_at > clock_timestamp() RETURNING format_version, iv, ciphertext, expires_at';
const unavailable=()=>({status:404,body:{error:'unavailable'}});
const temporary=()=>({status:503,body:{error:'temporary'}});
// Adapter must return a dedicated connection; discard on ambiguous commit or any error.
export async function open(db,id,t){
 let c; let committing=false; let committed=false; let clean=false;
 try {
 c=await db.connect();
 await c.query('BEGIN ISOLATION LEVEL READ COMMITTED');
 await c.query("SET LOCAL lock_timeout = '2s'");
 await c.query("SET LOCAL statement_timeout = '5s'");
 await c.query("SET LOCAL synchronous_commit = 'on'");
 const {rows}=await c.query(DELETE,[id,hash(t)]);
 if(rows.length!==1){await c.query('ROLLBACK');clean=true;return unavailable();}
 const row=rows[0];
 // Compare on server, avoiding JavaScript Date millisecond truncation. Adapter returns timestamp as text.
 const check=await c.query('SELECT $1::timestamptz > clock_timestamp() AS valid',[row.expires_at]);
 if(check.rows[0].valid!==true){await c.query('ROLLBACK');clean=true;return unavailable();}
 committing=true; const result=await c.query('COMMIT');
 if(result.command!=='COMMIT') throw Error('commit not confirmed');
 committed=true;
 return {status:200,body:{v:row.format_version,iv:row.iv.toString('base64url'),ct:row.ciphertext.toString('base64url')}};
 } catch {
 if(c&&!committing){try{await c.query('ROLLBACK')}catch{}}
 return temporary();
 } finally {if(c)c.release(!(committed||clean));}
}
