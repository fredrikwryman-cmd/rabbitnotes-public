export const CSP="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'";
export const NOINDEX='noindex, nofollow, noarchive';
// RN-LAUNCH-12: sidorna som aldrig far indexeras, med sina sprakvarianter.
const APPSIDOR=new Set(['/create','/n','/r','/sv/n','/en/n','/sv/r','/en/r']);
export function headers(path, tls=false){
 const h={'Content-Security-Policy':CSP,'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Resource-Policy':'same-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()','Cache-Control':'no-store'};
 if(tls)h['Strict-Transport-Security']='max-age=63072000; includeSubDomains';
 // RN-LAUNCH-12: informationssidorna indexeras fran lanseringen. Appsidorna, API:et och
 // den interna statistiksidan behaller noindex: de ska aldrig hamna i ett sokindex.
 // RN-LAUNCH-13: halsokontrollen /healthz far samma noindex. Svaret i ovrigt oforandrat: UptimeRobot laser det.
 if(APPSIDOR.has(path)||path==='/healthz'||path.startsWith('/api/'))h['X-Robots-Tag']=NOINDEX;
 return h;
}
