'use strict';

/* ------------------------------------------------------------------ *
 * Color math (OKLab / OKLCH so shades keep their hue)
 * ------------------------------------------------------------------ */
const hex2rgb=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const lin=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)};
const delin=c=>{c=clamp(c,0,1);return(c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055)*255};
function rgb2lab([r,g,b]){r=lin(r);g=lin(g);b=lin(b);
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function lab2lin([L,a,b]){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
const lab2hex=v=>rgb2hex(...lab2lin(v).map(delin));
const hexLab=h=>rgb2lab(hex2rgb(h));
function oklch(h){const[L,a,b]=hexLab(h);return{L,C:Math.hypot(a,b),h:Math.atan2(b,a)}}
function fromOklch(L,C,h){
  L=clamp(L,0,1);const at=c=>lab2lin([L,c*Math.cos(h),c*Math.sin(h)]);
  const ok=v=>v.every(x=>x>=-.0006&&x<=1.0006);let v=at(C);
  if(!ok(v)){let lo=0,hi=C;for(let i=0;i<20;i++){const m=(lo+hi)/2;ok(at(m))?lo=m:hi=m}v=at(lo)}
  return rgb2hex(...v.map(delin))}
function mix(a,b,t){const x=hexLab(a),y=hexLab(b);return lab2hex(x.map((v,i)=>v+(y[i]-v)*t))}
const lum=h=>{const[r,g,b]=hex2rgb(h).map(lin);return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const bestOn=(bg,a,b)=>contrast(a,bg)>=contrast(b,bg)?a:b;
const rgba=(h,a)=>{const[r,g,b]=hex2rgb(h);return`rgba(${r},${g},${b},${a})`};
const labDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

/* neutral colors borrow the hue of the palette so greys don't look dead */
const CTX={hue:4.2,c:.012};
function setCtx(cols){let best=null;const base=oklch(cols[0]);if(base.C>.03)best=base;else for(const c of cols){const o=oklch(c);if(!best||o.C>best.C)best=o}
  CTX.hue=best&&best.C>.03?best.h:4.2;CTX.c=best&&best.C>.03?.012:.007}
function tone(hex,L,k=1){const o=oklch(hex);let C=o.C*k,h=o.h;if(o.C<.025){h=CTX.hue;C=CTX.c*(L>.5?.8:1.1)}return fromOklch(L,C,h)}
function fitOn(hex,bg,ratio=3){
  if(contrast(hex,bg)>=ratio)return hex;const o=oklch(hex),dir=lum(bg)>.35?-1:1;let L=o.L;
  for(let i=0;i<60;i++){L=clamp(L+dir*.015,0,1);const c=fromOklch(L,o.C,o.h);if(contrast(c,bg)>=ratio)return c}
  return dir<0?'#0e0e10':'#f7f6f2'}
