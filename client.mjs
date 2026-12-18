import {random,seal,b64,hash,link,unb64,parseLink} from './protocol.mjs';
export async function createNote({text,flag,pw,ttl,send}){
 const key=random(32),r=random(32);try{const s=await seal(text,key,flag,pw);const res=await send('/api/v1/notes',{v:1,iv:b64(s.iv),ct:b64(s.ct),vh:b64(s.vh),rh:b64(await hash(r)),ttl});if(res.status!==201)throw Error('creation unconfirmed');const data=await res.json();const id=unb64(data.id,16);if(typeof data.expires_at!=='string'||!Number.isFinite(Date.parse(data.expires_at)))throw Error('creation unconfirmed');return {read:'/n#'+link(1,flag,id,key),revoke:'/r#'+link(2,0,id,r),expires_at:data.expires_at};}finally{key.fill(0);r.fill(0)}
}
export async function revokeNote(fragment,send){let p;try{p=parseLink(fragment,2);const res=await send('/api/v1/revoke',{v:1,id:b64(p.id),r:b64(p.key)});return res.status===202?'conditional-confirmed':'unconfirmed';}catch{return 'unconfirmed'}finally{p?.key.fill(0);p?.id.fill(0)}}
