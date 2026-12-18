import {openSync,closeSync,fsyncSync,writeFileSync,readFileSync,unlinkSync,fstatSync,ftruncateSync,writeSync,renameSync,lstatSync} from 'node:fs';
import {dirname} from 'node:path';
import {randomBytes} from 'node:crypto';
// Dedicated, access-controlled local marker outside any restored volume.
// A missing, malformed, symlinked or unreadable marker denies access.
export function isReady(path){try{const st=lstatSync(path);return st.isFile()&&st.nlink===1&&readFileSync(path,'utf8')==='ready\n'}catch{return false}}
export function setState(path,state){
 if(!['ready','maintenance'].includes(state))throw Error('state');
 const b=Buffer.from(state+'\n');
 if(process.platform!=='win32'){
  // Retain original POSIX atomic replacement + directory fsync semantics.
  const tmp=path+'.next-'+randomBytes(12).toString('hex');const fd=openSync(tmp,'wx',0o600);
  try{try{writeFileSync(fd,b);fsyncSync(fd)}finally{closeSync(fd)}renameSync(tmp,path);const d=openSync(dirname(path),'r');try{fsyncSync(d)}finally{closeSync(d)}}finally{try{unlinkSync(tmp)}catch(e){if(e.code!=='ENOENT')throw e}}
 }else{
  // Windows: keep a stable file entry across transitions, flush the file itself.
  // Maintenance must be acknowledged before restore can start. Readiness is
  // written only after verified durable purge. Torn/absent contents deny access.
  // Initial creation and actual power-loss durability still require local testing.
  let fd;try{const st=lstatSync(path);if(!st.isFile()||st.nlink!==1)throw Error('marker not file');fd=openSync(path,'r+')}catch(e){if(e.code!=='ENOENT')throw e;fd=openSync(path,'wx',0o600)}
  try{const st=fstatSync(fd);if(!st.isFile()||st.nlink!==1)throw Error('marker not file');if(writeSync(fd,b,0,b.length,0)!==b.length)throw Error('short write');ftruncateSync(fd,b.length);fsyncSync(fd)}finally{closeSync(fd)}
 }
 if(readFileSync(path,'utf8')!==state+'\n')throw Error('marker verification failed');
}
// All cooperating API processes and recovery must take the same exclusive lock.
// Crash leaves a stale lock: operator must establish isolation before removing it.
export function acquireGate(path){const lock=path+'.lock';const fd=openSync(lock,'wx',0o600);let released=false;try{writeFileSync(fd,String(process.pid)+'\n');fsyncSync(fd)}catch(e){closeSync(fd);throw e}return ()=>{if(released)return;released=true;closeSync(fd);unlinkSync(lock)}}
// Operator must isolate database from all non-cooperating writers and restore only
// database data, never this marker or its lock. Callbacks must check durable commit.
export async function recover(path,{restore,purge,verify}){const release=acquireGate(path);try{setState(path,'maintenance');await restore();await purge();if(await verify()!==true)throw Error('verification failed');setState(path,'ready')}finally{release()}}
