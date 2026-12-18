/* GPT-013A: five fixed mobile landing sections with real navigation and prototype motion. */
/* 2026-12-18: the provisional screens are replaced by the delivered M02, M03, M04, M06 and
   M05 scenes. Every scene has its own size and its own vertical cuts, so each position that
   the approved motion logic expresses in 853 x 1844 is mapped through KARTA before it is
   painted. The motion logic itself (mobile-1218-motion.js) is unchanged. */
(() => {
  'use strict';
  const page = document.querySelector('.rn-s01-page');
  if (!page || location.pathname !== '/' || document.documentElement.lang !== 'sv' || !window.RNMobileMotion) return;
  const mode = matchMedia('(max-width: 800px) and (orientation: portrait)');
  if (!mode.matches) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const base = '/landing/assets/mobile-1218/';
  const img = n => base + n + '.webp';
  const el = (tag, cls, txt) => {const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};

  // Coordinate map from the delivery (KOORDINATKARTA.json). W/H is the scene, L/R/dx the
  // horizontal rule, rem the bands of empty paper that were cut out of the height.
  const KEYS = ['M02','M03','M04','M06','M05'];
  const KARTA = {
    // 2026-12-18: alla fem skarmar ar de levererade scenerna i 853 x 1447. Identitetskarta
    // over hela raden: L=R=W ger mapX(x)=x och tom rem ger mapY(y)=y, sa varje traffyta,
    // lager och animation hamnar exakt dar leveransen ritade den. hd ar forgrundsarket med
    // rubriken: egen hojd och eget y-lage per skarm, enligt respektive mall.js.
    M02:{W:853,H:1447,L:853,R:853,dx:0,rem:[],bas:'m02-bas7'},
    M03:{W:853,H:1447,L:853,R:853,dx:0,rem:[],bas:'g-m03-bas4',hd:{f:'hd-m03b',w:853,h:1754,y:0,clip:''}},
    M04:{W:853,H:1447,L:853,R:853,dx:0,rem:[],bas:'g-m04-bas7',hd:{f:'hd-m04c',w:853,h:1766,y:0,clip:'clip-path:inset(0 0 1400px 0);'}},
    M06:{W:853,H:1447,L:853,R:853,dx:0,rem:[],bas:'g-m06-bas9',hd:{f:'hd-m06',w:853,h:1844,y:-51,clip:''}},
    M05:{W:853,H:1447,L:853,R:853,dx:0,rem:[],bas:'g-m05-bas12'}
  };
  const mapY = (k,y) => {const m=KARTA[k];let off=0;for(const [a,b] of m.rem){if(y>=b)off+=b-a;else if(y>a)return a-off;else break;}return y-off;};
  const mapX = (k,x) => {const m=KARTA[k];if(x<m.L)return x;if(x>=m.R)return x+(m.W-853);return x+m.dx;};
  const num = (st,key) => {const r=new RegExp('(?:^|;)\\s*'+key+'\\s*:\\s*(-?[\\d.]+)px').exec(st);return r?parseFloat(r[1]):null;};
  const full = st => (num(st,'width')||0)>=850 && (num(st,'height')||0)>=1800;
  const round = n => Math.round(n*100)/100;
  // Shift a box by how far the map moves its centre, exactly as the delivered prototype does.
  function mapBox(k,x,y,w,h){const cx=x+w/2,cy=y+h/2;return [round(x+(mapX(k,cx)-cx)),round(y+(mapY(k,cy)-cy)),w,h];}
  function mapStyle(k,st){
    if(typeof st!=='string'||!st||full(st))return st;
    const l=num(st,'left'),t=num(st,'top');if(l===null&&t===null)return st;
    const w=num(st,'width')||0,h=num(st,'height')||0;let out=st;
    if(l!==null){const cx=l+w/2,nl=round(l+(mapX(k,cx)-cx));out=out.replace(/((?:^|;)\s*left\s*:\s*)(-?[\d.]+)px/,(a,p)=>p+nl+'px');}
    if(t!==null){const cy=t+h/2,nt=round(t+(mapY(k,cy)-cy));out=out.replace(/((?:^|;)\s*top\s*:\s*)(-?[\d.]+)px/,(a,p)=>p+nt+'px');}
    return out;
  }
  // A full-bleed overlay keeps its own new artwork; only its clip-path has to follow the cuts.
  function mapClip(k,clip){
    const m=KARTA[k],p=clip.trim().split(/\s+/).map(parseFloat);while(p.length<4)p.push(p[p.length===3?1:0]);
    return `inset(${mapY(k,p[0])}px ${p[1]}px ${m.H-mapY(k,1844-p[2])}px ${p[3]}px)`;
  }

  const titles=['En anteckning. En öppning.','Så fungerar det','Skriv → Dela → Öppna','Krypterat och anonymt.','Läs om säkerheten'];
  const root=el('main');root.id='rn-m1218';root.setAttribute('aria-label','Rabbit/Notes – startsidan');
  const panels=KEYS.map((k,i)=>{
    const m=KARTA[k];
    const section=el('section','rn-m-screen');section.setAttribute('aria-labelledby','rn-m-title-'+i);
    const art=el('div','rn-m-art');art.style.width=m.W+'px';art.style.height=m.H+'px';
    const pic=el('img','rn-m-image');pic.alt='';pic.draggable=false;pic.src=img(m.bas);pic.decoding='async';pic.width=m.W;pic.height=m.H;
    const title=el(i===0?'h1':'h2','rn-m-sr',titles[i]);title.id='rn-m-title-'+i;
    const visuals=el('div','rn-m-visual');visuals.setAttribute('aria-hidden','true');
    const controls=el('div','rn-m-controls');
    art.append(pic,title,visuals,controls);section.append(art);root.append(section);
    return {k,section,art,pic,visuals,controls};
  });
  document.body.append(root);
  // Match Safari's status-bar tint to the visible paper in mobile light mode.
  const themeMeta=document.querySelector('meta[name="theme-color"]');
  const originalTheme=themeMeta?.getAttribute('content');
  const paperColor='#ecdecb';
  const enforcePaperTint=()=>{if(!document.documentElement.classList.contains('rn-m1218-on'))return;for(const m of document.querySelectorAll('meta[name="theme-color"]'))if(m.getAttribute('content')!==paperColor)m.setAttribute('content',paperColor);};
  new MutationObserver(enforcePaperTint).observe(document.head,{subtree:true,childList:true,attributes:true,attributeFilter:['content','media']});
  function paperTint(on){
    if(on){if(themeMeta)themeMeta.setAttribute('content','#ecdecb');else{const m=document.createElement('meta');m.name='theme-color';m.content='#ecdecb';m.id='rn-m-paper-tint';document.head.append(m);}document.documentElement.style.setProperty('--rn-m-paper-tint','#ecdecb');}
    else{if(themeMeta){if(originalTheme===null)themeMeta.removeAttribute('content');else themeMeta.setAttribute('content',originalTheme);}document.getElementById('rn-m-paper-tint')?.remove();document.documentElement.style.removeProperty('--rn-m-paper-tint');}
  }
  let motion=new window.RNMobileMotion(rm.matches),active=0,enabled=false,ready=false,transitioning=false,anim=0,lastPaint=0,lastWheel=0,blockClick=0,gesture=null;
  const url='/create';
  function rect(e,x,y,w,h){Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});return e;}
  // k is the screen whose map applies; pass null for a box that already sits inside a mapped parent.
  function control(parent,k,name,x,y,w,h,fn,href){
    if(k)[x,y,w,h]=mapBox(k,x,y,w,h);
    const e=rect(el(href?'a':'button','rn-m-control'),x,y,w,h);e.setAttribute('aria-label',name);
    if(href)e.href=href;else e.type='button';
    e.append(el('span','rn-m-sr',name));
    if(fn)e.addEventListener('click',ev=>{ev.preventDefault();fn(e,ev);});
    parent.append(e);return e;
  }
  function press(id){motion.setState({pressed:id});setTimeout(()=>{if(motion.state.pressed===id)motion.setState({pressed:''});paint(true);},130);}
  function staticImage(p,k,name,x=0,y=0,w=853,h=1844,extra=''){
    if(k)[x,y,w,h]=mapBox(k,x,y,w,h);
    const e=el('img');e.src=img(name);e.alt='';e.draggable=false;e.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;pointer-events:none;'+extra;p.append(e);return e;
  }
  // The full-bleed heading overlays come as their own adapted artwork, at the scene size.
  function headingImage(p,k,extra=''){
    const h=KARTA[k].hd,e=el('img');e.src=img(h.f);e.alt='';e.draggable=false;
    e.style.cssText='position:absolute;left:0;top:'+h.y+'px;width:'+h.w+'px;height:'+h.h+'px;pointer-events:none;'+h.clip+extra;p.append(e);return e;
  }
  const shadow='filter:drop-shadow(0 2px 0 #17191659) drop-shadow(0 6px 6px #17191659)';
  const staticLayers=panels.map(p=>{const e=el('div');e.style.cssText='position:absolute;inset:0;pointer-events:none';p.art.insertBefore(e,p.visuals);e.setAttribute('aria-hidden','true');return e;});
  staticImage(staticLayers[1],'M03','num-2av5',650,1244,155,52);
  headingImage(staticLayers[1],'M03',shadow);
  staticImage(staticLayers[2],'M04','num-3av5',650,1244,155,52);
  headingImage(staticLayers[2],'M04',shadow);
  staticImage(staticLayers[3],'M06','num-4av5',650,1244,155,52);
  headingImage(staticLayers[3],'M06',shadow);
  staticImage(staticLayers[4],'M05','num-5av5',650,1244,155,52);
  const c0=panels[0].controls;
  control(c0,'M02','Rabbit/Notes – Hem',38,245,440,140,()=>go(0),'/');
  control(c0,'M02','Ny anteckning',486,252,145,148,null,url);
  const menuToggle=control(c0,'M02','Meny',631,252,187,148,()=>toggleMenu(true));
  menuToggle.setAttribute('aria-expanded','false');
  control(c0,'M02','Skapa engångsanteckning',30,579,804,162,null,url);
  control(c0,'M02','Så fungerar det',115,883,625,87,()=>go(1));
  control(c0,'M02','Demonstrera en krypterad anteckning',35,983,790,283,()=>go(1));
  const menu=el('nav','rn-m-menu');menu.hidden=true;menu.id='rn-m1218-nav';menu.setAttribute('aria-label','Huvudnavigation');menuToggle.setAttribute('aria-controls',menu.id);
  const menuArt=el('div','rn-m-menu-art');
  {const [mx,my,mw,mh]=mapBox('M02',0,392,853,901);rect(menuArt,mx,my,mw,mh);}
  menu.append(menuArt);panels[0].art.append(menu);
  const links=[['Så fungerar det',null],['Integritet','/integritet'],['Säkerhet','/sakerhet'],['Frågor','/fragor'],['Hem',null]];
  links.forEach(([label,href],i)=>control(menuArt,null,label,65,58+99*i,650,88,href?null:()=>{toggleMenu(false);go(i===0?1:0);},href));
  control(menuArt,null,'Ljust',383,598,190,85,()=>toggleMenu(false));
  control(menuArt,null,'Mörkt',590,598,180,85,()=>{toggleMenu(false);page.querySelector('[data-set-theme="dark"]')?.click();});
  control(menuArt,null,'Svenska',485,706,151,82,()=>toggleMenu(false));
  control(menuArt,null,'English',644,706,154,82,null,'/en/');
  menu.addEventListener('click',e=>{if(e.target===menu)toggleMenu(false)});
  function toggleMenu(open){const wasOpen=!menu.hidden;menu.hidden=!open;menuToggle.setAttribute('aria-expanded',String(open));if(!open&&wasOpen&&enabled&&active===0)menuToggle.focus({preventScroll:true});}
  const demo=control(panels[1].controls,'M03','Öppna krypterad demonstrationsanteckning',45,863,535,275,()=>{
    motion.m3t=performance.now()-(rm.matches?10000:0);press('m3');paint(true);
    demo.setAttribute('aria-pressed','true');
  });demo.setAttribute('aria-pressed','false');
  const descriptions=['Skriv din anteckning och välj giltighetstid.','Länken kopieras automatiskt när du skapar den. Copy/Paste.','En öppning. Därefter är länken förbrukad.'];
  const info=['Krypteras på din enhet innan den skickas.','Efter en öppning kan länken inte användas igen.','Gör en ännu inte öppnad anteckning otillgänglig.','Mottagaren öppnar länken utan konto.'];
  function card(i,k,label,desc,box){
    const p=panels[i],copy=el('span','rn-m-sr',desc);copy.id='rn-m-desc-'+i+'-'+k;copy.hidden=true;p.art.append(copy);
    const btn=control(p.controls,p.k,label,...box,()=>{
      const key=i===2?'m4':'m6';motion[key]=motion[key]||[0,0,0,0];if(!motion[key][k])motion[key][k]=performance.now()-(rm.matches?10000:0);press(key+k);copy.hidden=false;btn.setAttribute('aria-expanded','true');paint(true);
    });
    btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls',copy.id);
  }
  [[38,387,772,228],[38,660,772,228],[38,938,772,225]].forEach((box,k)=>card(2,k,['Skriv','Dela','Öppna'][k],descriptions[k],box));
  [[44,363,770,180],[44,581,770,188],[44,807,770,183],[44,1028,770,187]].forEach((box,k)=>card(3,k,['Kryptering i din webbläsare','En öppning','Återkallelselänk','Inget konto'][k],info[k],box));
  control(panels[4].controls,'M05','Läs om säkerheten',142,314,578,74,null,'/sakerhet');
  control(panels[4].controls,'M05','Skapa engångsanteckning',72,760,713,163,null,url);
  control(panels[4].controls,'M05','Rabbit/Notes – Hem',250,1088,355,65,()=>go(0),'/');

  // Paint only the visible page. The controls remain stable, focusable DOM nodes.
  // The expressions and timings below come from the approved original prototype.
  function layer(parent,s,txt){const n=el('div',null,txt);n.style.cssText=s||'';parent.append(n);return n;}
  function drawText(parent,k,blocks){
    for(const block of blocks){const e=layer(parent,mapStyle(k,block.style));
      for(const word of block.words){const w=el('span');w.style.whiteSpace='nowrap';e.append(w);for(const ch of word.chars){const c=el('span',null,ch.c);c.style.cssText=ch.s;const r=el('span',null,ch.r);r.style.cssText=ch.rs;c.append(r);w.append(c);}}
    }
  }
  function paint(force=false,index=active){
    if(!enabled)return;
    const now=performance.now();if(!force&&(now-lastPaint<50||document.hidden||rm.matches))return;lastPaint=now;
    const v=motion.renderVals(), k=KEYS[index], target=panels[index].visuals, f=document.createDocumentFragment();
    const ml=(p,s,txt)=>layer(p,mapStyle(k,s),txt);
    if(index===0){
      for(const l of v.layers){const n=ml(f,l.style);if(l.shine&&!rm.matches){const box=layer(n,l.shineBox);layer(box,l.shineBand);}}
      v.carets.forEach(s=>ml(f,s));v.logoChars.forEach(l=>ml(f,l.s,l.ch));
    }else if(index===1){
      if(v.m3torn){const group=layer(f,'position:absolute;inset:0;pointer-events:none');staticImage(group,k,'m03-glipa4',566,350,100,843);const a=staticImage(group,null,'g-m03-vanster4');a.style.cssText=mapStyle(k,v.m3leftImg);const b=staticImage(group,null,'m03-stub4');b.style.cssText=mapStyle(k,v.m3stub);}
      v.m3arrows.forEach(s=>ml(f,s));const left=layer(f,v.m3left);v.m3layers.forEach(s=>layer(left,mapStyle(k,s)));
      for(const r of v.m3rows){const line=ml(f,r.style);for(const ch of r.chars){const span=el('span',null,ch.c);span.style.cssText=ch.style;line.append(span);}}
      const button=ml(f,v.m3btn);if(!rm.matches)layer(layer(button,'position:absolute;left:11px;top:11px;width:477px;height:221px;border-radius:14px;overflow:hidden'),v.m3shine);
    }else if(index===2){v.m4layers.forEach(s=>ml(f,s));drawText(f,k,v.m4text);}
    else if(index===3){v.m6layers.forEach(s=>ml(f,s));drawText(f,k,v.m6text);}
    else v.m5layers.forEach(s=>ml(f,s));
    target.replaceChildren(f);
  }
  // Fit each scene inside the viewport without cropping, so the torn edges and the side
  // margins stay whole; the paper tint fills whatever is left above and below.
  function resize(){if(!enabled)return;const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;
    for(const p of panels){const m=KARTA[p.k];p.art.style.setProperty('--rn-m-fit',Math.min(w/m.W,h/m.H));}
    root.scrollTop=active*h;}
  function go(index){
    if(!enabled||transitioning)return;index=Math.max(0,Math.min(panels.length-1,index));if(index===active)return;
    toggleMenu(false);transitioning=true;
    const start=root.scrollTop,target=index*root.clientHeight,from=active;active=index;paint(true,index);root.style.scrollSnapType='none';
    const t0=performance.now(),duration=rm.matches?0:400;
    function frame(t){if(!enabled){transitioning=false;return;}const p=duration?Math.min(1,(t-t0)/duration):1;const eased=1-Math.pow(1-p,3);root.scrollTop=start+(target-start)*eased;
      if(p<1)requestAnimationFrame(frame);else{root.scrollTop=active*root.clientHeight;root.style.scrollSnapType='';transitioning=false;panels[from].visuals.replaceChildren();paint(true);}
    }requestAnimationFrame(frame);
  }
  root.addEventListener('wheel',e=>{e.preventDefault();if(!menu.hidden||Math.abs(e.deltaY)<5)return;const now=performance.now();if(now-lastWheel>650){lastWheel=now;go(active+Math.sign(e.deltaY));}}, {passive:false});
  root.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&menu.hidden&&e.isPrimary)gesture={x:e.clientX,y:e.clientY,id:e.pointerId};});
  root.addEventListener('pointercancel',()=>gesture=null);
  root.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dy=e.clientY-gesture.y,dx=e.clientX-gesture.x;gesture=null;if(Math.abs(dy)>36&&Math.abs(dy)>Math.abs(dx)*1.2){blockClick=performance.now()+400;go(active-Math.sign(dy));}});
  root.addEventListener('click',e=>{if(performance.now()<blockClick){e.preventDefault();e.stopImmediatePropagation();}},true);
  document.addEventListener('keydown',e=>{if(!enabled)return;if(e.key==='Escape'&&!menu.hidden){e.preventDefault();toggleMenu(false);return;}if(!menu.hidden||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
    const direction=['ArrowDown','PageDown'].includes(e.key)?1:['ArrowUp','PageUp'].includes(e.key)?-1:0;
    if(direction){e.preventDefault();go(active+direction);}
  });
  // Native keyboard focus may scroll the internal container; snap the active state to its focused panel.
  root.addEventListener('focusin',e=>{const k=panels.findIndex(p=>p.section.contains(e.target));if(k>=0&&k!==active&&!transitioning){active=k;resize();paint(true);}});
  function sync(){
    const want=ready&&mode.matches&&document.documentElement.dataset.theme!=='dark'&&document.documentElement.lang==='sv';
    if(want===enabled)return;
    enabled=want;document.documentElement.classList.toggle('rn-m1218-on',want);paperTint(want);enforcePaperTint();
    if(want){active=0;motion=new window.RNMobileMotion(rm.matches);page.inert=true;resize();paint(true);let tick=()=>{if(!enabled)return;paint();anim=requestAnimationFrame(tick)};anim=requestAnimationFrame(tick);}
    else{page.inert=false;cancelAnimationFrame(anim);menu.hidden=true;transitioning=false;}
  }
  mode.addEventListener('change',sync);rm.addEventListener('change',()=>{motion.reduced=rm.matches;paint(true);});
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','lang']});
  window.addEventListener('resize',resize);
  // Do not hide the existing, working page if any required artwork fails to load.
  if(mode.matches){Promise.all(panels.map(p=>p.pic.decode())).then(()=>{ready=true;sync();}).catch(()=>{});}
  else mode.addEventListener('change',()=>{if(mode.matches&&!ready)Promise.all(panels.map(p=>p.pic.decode())).then(()=>{ready=true;sync();}).catch(()=>{});});
})();
