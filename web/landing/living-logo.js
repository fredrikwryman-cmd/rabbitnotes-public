
(()=>{'use strict';
const canvas=document.querySelector('#rn-living-logo'); if(!canvas)return; const ctx=canvas.getContext('2d',{alpha:true}); if(!ctx)return;
const img=new Image();img.src='/landing/assets/startsida-01/logo.webp';
const duration=13.5, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, lerp=(a,b,t)=>a+(b-a)*t;
const keyframes=[[0,0,0],[3.3,0,0],[4.15,1,.85],[4.65,1,.85],[5.55,-1,-.85],[6.05,-1,-.85],[6.95,1,.9],[7.45,1,.9],[8.35,-1,-.85],[8.85,-1,-.85],[9.65,0,0],[13.5,0,0]];
function pose(t){let g=0,e=0;for(let i=1;i<keyframes.length;i++){const a=keyframes[i-1],b=keyframes[i];if(t<=b[0]){const k=smooth((t-a[0])/(b[0]-a[0]));g=lerp(a[1],b[1],k);e=lerp(a[2],b[2],k);break}}const wink=t>=10.05&&t<10.19?smooth((t-10.05)/.14):t>=10.19&&t<10.40?1:t>=10.40&&t<10.64?1-smooth((t-10.40)/.24):0;return [g,e,wink];}
const letters=[[578, 298, 161, 214, 0], [715, 345, 134, 166, 200], [835, 293, 145, 218, 400], [965, 293, 144, 217, 600], [1092, 296, 65, 212, 800], [1142, 312, 114, 198, 1000], [1396, 300, 175, 212, 1200], [1558, 345, 145, 166, 1400], [1679, 312, 115, 198, 1600], [1770, 345, 140, 165, 1800], [1895, 345, 132, 168, 2000]], atlas=new Image();atlas.src='/landing/assets/startsida-01/atlas.webp';
let lastWave='';
function drawLetters(t){
 const weights=letters.map((_,i)=>{const u=(t-(4.8+i*.32))/1.18;return u<=0||u>=1?0:Math.pow(Math.sin(Math.PI*u),1.5)});
 const key=weights.join(',');if(key===lastWave)return;lastWave=key;
 ctx.clearRect(576,250,1475,310);ctx.drawImage(img,576,250,1475,310,576,250,1475,310);
 for(let i=0;i<letters.length;i++){if(weights[i]<.001)continue;const [x,y,w,h,sx]=letters[i];ctx.drawImage(atlas,sx,0,w,h,x,y,w,h)}
 for(let i=0;i<letters.length;i++){const q=weights[i];if(q<.001)continue;const [x,y,w,h,sx]=letters[i];const sc=1+.075*q,dx=x-(w*sc-w)/2,dy=y-(h*sc-h)/2-8*q;ctx.drawImage(atlas,sx,240,w,h,dx,dy,w*sc,h*sc);ctx.save();ctx.globalAlpha=smooth(q);ctx.drawImage(atlas,sx,480,w,h,dx,dy,w*sc,h*sc);ctx.restore()}
}
// All geometry is sampled from one original transparent PNG. The text, laptop,
// paper and shadow outside the rabbit's local deformation area stay pixel-identical.
const x0=116,y0=0,pw=460,ph=450,S=2;let original,patch,dest,ready=false;
const head=new Float32Array(pw*ph),ear=new Float32Array(pw*ph),face=new Float32Array(pw*ph);
const sx0=new Float32Array(pw),sy0=new Float32Array(ph);
function prepare(){ctx.drawImage(img,0,0);original=ctx.getImageData(x0,y0,pw,ph);patch=ctx.createImageData(pw,ph);dest=patch.data;
for(let x=0;x<pw;x++)sx0[x]=(x+x0)/S;for(let y=0;y<ph;y++)sy0[y]=(y+y0)/S;
for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){const X=sx0[x],Y=sy0[y],j=y*pw+x;const window=smooth((X-58)/27)*smooth((288-X)/27)*smooth((213-Y)/32);head[j]=window;ear[j]=window*smooth((153-Y)/100)*(1+.12*Math.sin((X-180)/31));face[j]=window*smooth((Y-135)/22)*smooth((207-Y)/16)*smooth((X-128)/14)*smooth((242-X)/14);}}
function eyeWarp(X,Y,cx,cy,amount){const w=(1-smooth((Math.abs(X-cx)-10)/7))*amount;if(w<.001)return Y;const d=Y-cy,ad=Math.abs(d),r=11,outer=20,small=r*(1-.89*w);if(ad>=outer)return Y;const z=ad<=small?ad*r/Math.max(.5,small):r+(ad-small)*(outer-r)/(outer-small);return cy+Math.sign(d)*z;}
let last=[NaN,NaN,NaN];
function drawHead(t){if(!ready)return;const [g,e,b]=pose(t);if(g===last[0]&&e===last[1]&&b===last[2])return;last=[g,e,b];if(g===0&&e===0&&b===0){ctx.putImageData(original,x0,y0);return;}
const src=original.data;
for(let y=0;y<ph;y++){const Y=sy0[y];for(let x=0;x<pw;x++){const X=sx0[x],i=y*pw+x,k=i*4;const h=head[i],f=face[i],a=ear[i];let Xs=X-g*(5.3*h+5.9*f)-e*10.0*a;let Ys=Y+e*(X-180)*.068*h+g*(X-186)*.025*f;
if(b>0&&Y>157&&Y<207){Ys=eyeWarp(Xs,Ys,215.5,184.5,b);}
if(Math.abs(Xs-X)+Math.abs(Ys-Y)<.00001){dest[k]=src[k];dest[k+1]=src[k+1];dest[k+2]=src[k+2];dest[k+3]=src[k+3];continue;}
const xx=clamp(Xs*S-x0,0,pw-1.001),yy=clamp(Ys*S-y0,0,ph-1.001),ix=xx|0,iy=yy|0,fx=xx-ix,fy=yy-iy,aa=(iy*pw+ix)*4,bb=aa+4,cc=aa+pw*4,dd=cc+4;const w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy;const a0=src[aa+3]*w0,a1=src[bb+3]*w1,a2=src[cc+3]*w2,a3=src[dd+3]*w3,alpha=a0+a1+a2+a3;dest[k+3]=alpha;if(alpha>.01){for(let c=0;c<3;c++)dest[k+c]=(src[aa+c]*a0+src[bb+c]*a1+src[cc+c]*a2+src[dd+c]*a3)/alpha;}else{dest[k]=dest[k+1]=dest[k+2]=0;}
}}ctx.putImageData(patch,x0,y0);}
// The homepage owns the lifecycle: no animation underneath splash, offscreen or in hidden tabs.
const motion=matchMedia('(prefers-reduced-motion: reduce)'); let t=0,lastTime=null,visible=true,raf=0;
function allowed(){return ready&&visible&&!document.hidden&&!motion.matches&&!document.documentElement.classList.contains('rn-logo-wait');}
function display(){drawHead(t);drawLetters(t);}
function frame(now){raf=0;if(!allowed()){lastTime=null;return;}if(lastTime!==null)t=(t+Math.min((now-lastTime)/1000,.1))%duration;lastTime=now;display();raf=requestAnimationFrame(frame);}
function sync(){if(allowed()){if(!raf)raf=requestAnimationFrame(frame);}else{cancelAnimationFrame(raf);raf=0;lastTime=null;if(ready&&motion.matches){t=0;display();}}}
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(canvas);
Promise.all([img.decode(),atlas.decode()]).then(()=>{prepare();ready=true;display();canvas.classList.add('rn-logo-ready');sync();}).catch(()=>{});
})();
