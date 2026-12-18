// RN-STATS-8A: fire-and-forget counter ping. No identifier, no link, no key, no cookie.
// The body is a fixed name from a list the server also enforces; anything else gives 400.
const NAMES=['share','copy_link','copy_again','lang_switch','theme_switch','note_password_on','note_password_error'] as const;
export type EventName=typeof NAMES[number];
export function rnEvent(name:EventName):void{
  if(!NAMES.includes(name))return;
  try{
    void fetch('/api/v1/event',{method:'POST',keepalive:true,cache:'no-store',credentials:'omit',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({v:1,e:name})}).catch(()=>{});
  }catch{/* statistics must never disturb the app */}
}
