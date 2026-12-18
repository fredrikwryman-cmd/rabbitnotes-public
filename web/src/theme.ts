import {rnEvent} from './track';
import './header';
// RN-ARK-APP: startsidans ark på /create och /n, bara i ljust läge och i datorvyn (sidor med .rn-gutter).
const rnSheetMq=matchMedia('(min-width:701px)');
function rnSheet(){if(document.querySelector('.rn-gutter'))document.body.classList.toggle('rn-sheet',rnSheetMq.matches&&document.documentElement.classList.contains('light'));}
rnSheetMq.addEventListener('change',rnSheet);
const light=document.getElementById('light')!,dark=document.getElementById('dark')!;
function theme(isLight:boolean){try{localStorage.setItem('rn-theme',isLight?'light':'dark');}catch{}document.documentElement.classList.toggle('light',isLight);rnSheet();light.setAttribute('aria-pressed',String(isLight));dark.setAttribute('aria-pressed',String(!isLight));}
light.addEventListener('click',()=>{theme(true);rnEvent('theme_switch');});dark.addEventListener('click',()=>{theme(false);rnEvent('theme_switch');});
let initial=true;try{initial=localStorage.getItem('rn-theme')!=='dark';}catch{}theme(initial);export {};

// RN-PWA: statusradens färg följer temat, och service workern registreras (bara sidans skal sparas).
const rnThemeMeta=document.querySelector('meta[name="theme-color"]');
function rnThemeSync(){if(!rnThemeMeta)return;const c=getComputedStyle(document.body).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)')rnThemeMeta.setAttribute('content',c);}
rnThemeSync();new MutationObserver(rnThemeSync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
// CSP:n kräver Trusted Types för skriptadresser. En egen policy släpper bara igenom /sw.js.
if('serviceWorker' in navigator)addEventListener('load',()=>{let url:string='/sw.js';try{const tt=(window as unknown as {trustedTypes?:{createPolicy:(n:string,r:{createScriptURL:(u:string)=>string})=>{createScriptURL:(u:string)=>string}}}).trustedTypes;if(tt)url=tt.createPolicy('rn-sw-app',{createScriptURL:u=>u==='/sw.js'?u:''}).createScriptURL('/sw.js');}catch{}navigator.serviceWorker.register(url).catch(()=>{});});
