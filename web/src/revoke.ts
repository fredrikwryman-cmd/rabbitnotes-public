import './ticket.css';
import {h,render} from 'preact';
import {parseLink} from '../../protocol.mjs';
import {revokeNote} from '../../client.mjs';
import {element,send,onLeave} from './common';
import {mountMobile1812} from './mobile-1812';
let fragment=location.hash.slice(1);history.replaceState(null,'',location.pathname);
render(h('div',{class:'ticket'},h('section',{class:'work revoke'},h('small',{class:'eyebrow'},'ANTECKNING'),h('div',{class:'summary'},h('small',null,'ÅTERKALLELSE'),h('h1',{id:'revoke-title'},'Återkalla anteckning?'),h('p',{id:'revoke-intro'},'Om anteckningen ännu kan öppnas gör återkallelsen länken obrukbar.'),h('button',{id:'revoke',class:'primary',type:'button',disabled:true},'Ja, återkalla',h('span',{'aria-hidden':'true'},'→')),h('p',{id:'status',role:'status'}),h('a',{id:'revoke-next',class:'secondary',href:'/'},'Avbryt'))),h('aside',{class:'stub','aria-hidden':'true'})),element('app'));
const button=element<HTMLButtonElement>('revoke'),status=element('status');let controller:AbortController|null=null,generation=0;const work=document.querySelector<HTMLElement>('.revoke')!;function state(s:string){work.dataset.state=s;const terminal=['confirmed','invalid_revoke_link','unsupported_crypto'].includes(s);element('revoke-title').textContent=s==='confirmed'?'Återkallelse bekräftad':s==='invalid_revoke_link'?'Länken är inte tillgänglig.':s==='unsupported_crypto'?'Webbläsaren stöds inte':'Återkalla anteckning?';element('revoke-intro').hidden=terminal;button.hidden=terminal;
 // RN-REVOKE-9: nar atgarden ar gjord heter lanken inte langre Avbryt, utan leder vidare.
 const next=element<HTMLAnchorElement>('revoke-next'),en=document.documentElement.lang==='en';
 if(s==='confirmed'){next.href='/create';next.textContent=en?'Create new note':'Skapa ny anteckning';}
 else{next.href='/';next.textContent='Avbryt';}
button.firstChild!.textContent=s==='pending'?'Återkallar…':'Ja, återkalla';work.setAttribute('aria-busy',String(s==='pending'));}
try{const p=parseLink(fragment,2);p.id.fill(0);p.key.fill(0);button.disabled=false;state('ready');status.textContent='Redo';if(!globalThis.isSecureContext||!globalThis.crypto?.subtle){fragment='';button.disabled=true;state('unsupported_crypto');status.textContent='Webbläsaren stöder inte nödvändig kryptering.';}}catch{fragment='';state('invalid_revoke_link');status.textContent='Ofullständig länk';}
function clear(){generation++;controller?.abort();controller=null;fragment='';button.disabled=true;state('invalid_revoke_link');status.textContent='Otillgänglig';}onLeave(clear);
button.addEventListener('click',async()=>{if(!fragment||controller)return;const epoch=generation,abort=new AbortController();controller=abort;button.disabled=true;state('pending');status.textContent='Återkallar';const outcome=await revokeNote(fragment,(path:string,body:unknown)=>send(path,body,abort.signal));if(epoch!==generation)return;controller=null;if(outcome==='conditional-confirmed'){fragment='';state('confirmed');document.dispatchEvent(new Event('rn-confirmed-action'));status.textContent='Om länken är giltig och anteckningen fortfarande är tillgänglig kan den inte längre öppnas.';}else{button.disabled=false;state('unconfirmed');status.textContent='Begäran kunde inte bekräftas. Du kan försöka igen.';}});
// RN-MOBIL-1812: skärmarna M11 och M13 (Claude Design, leverans 2026-12-18). Återkallelsen körs av knappen ovan.
mountMobile1812('revoke');
