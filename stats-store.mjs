import {createHash,timingSafeEqual} from 'node:crypto';
// RN-STATS-8A: the only place statistics touch the database. Values are deltas, so a
// write adds to what is already there and two processes can never lose each other's counts.
export const UPSERT=`INSERT INTO stats_daily(day,key,value) VALUES($1::date,$2,$3)
 ON CONFLICT (day,key) DO UPDATE SET value = stats_daily.value + EXCLUDED.value`;
export const READ='SELECT day::text AS day, key, value::text AS value FROM stats_daily ORDER BY day DESC, key';

export function statsStore(db,collector){
  return {
    // Called by the hourly sweep and at shutdown. On failure the counters are put back,
    // so a sleeping database costs a delay and never a lost figure.
    async flush(){
      const poster=collector.tomPost();
      if(!poster.length)return 0;
      let c,clean=false;
      try{
        c=await db.connect();
        await c.query('BEGIN');await c.query("SET LOCAL statement_timeout = '10s'");await c.query("SET LOCAL lock_timeout = '5s'");
        for(const [dag,nyckel,varde] of poster)await c.query(UPSERT,[dag,nyckel,varde]);
        if((await c.query('COMMIT')).command!=='COMMIT')throw Error('stats commit not confirmed');
        clean=true;return poster.length;
      }catch(e){
        collector.aterlagg(poster);
        if(c&&!clean){try{await c.query('ROLLBACK')}catch{}}
        throw e;
      }finally{c?.release(!clean)}
    },
    async read(){
      const {rows}=await db.query(READ);
      const dagar={},totaler={};
      for(const r of rows){
        const v=Number(r.value);
        (dagar[r.day]??={})[r.key]=v;
        totaler[r.key]=(totaler[r.key]??0)+v;
      }
      return {generated:new Date().toISOString(),days:dagar,totals:totaler};
    }
  };
}
// 404 both when the key is missing and when it is wrong, so the endpoint never admits it exists.
export function nyckelOk(header,forvantad){
  if(typeof forvantad!=='string'||forvantad.length<16)return false;
  if(typeof header!=='string')return false;
  const m=/^Bearer (.+)$/.exec(header);
  if(!m)return false;
  const a=createHash('sha256').update(m[1]).digest();
  const b=createHash('sha256').update(forvantad).digest();
  return timingSafeEqual(a,b);
}
