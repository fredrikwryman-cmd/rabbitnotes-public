const routes = new Set(['/','/n','/r','/api/v1/notes','/api/v1/open','/api/v1/revoke']);
const methods = new Set(['GET','POST','HEAD','OPTIONS']);
const events = new Set(['start','stop','request_error','parser_error','dependency_error']);
export function requestLog(method,path,status,ms,write=console.log){
  const entry={time:new Date().toISOString(),method:methods.has(method)?method:'OTHER',route:routes.has(path)?path:'OTHER',status:Number.isInteger(status)&&status>=100&&status<=599?status:500,duration:ms<10?'under_10ms':ms<100?'10_99ms':ms<1000?'100_999ms':'1000ms_plus'};
  write(JSON.stringify(entry));
}
export function eventLog(event,write=console.log){write(JSON.stringify({time:new Date().toISOString(),event:events.has(event)?event:'dependency_error'}));}
