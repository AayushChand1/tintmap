'use strict';

/* ------------------------------------------------------------------ *
 * Palette extraction: bin -> merge similar -> drop anti-alias noise.
 * Returns the top colors with and without a flat background, so the
 * "ignore background" switch never has to re-read the image.
 * ------------------------------------------------------------------ */
function readColors(img,isSvg){
  const nw=img.naturalWidth||img.width||200,nh=img.naturalHeight||img.height||200,MAX=200;
  const sc=isSvg?MAX/Math.max(nw,nh):Math.min(1,MAX/Math.max(nw,nh));
  const w=Math.max(1,Math.round(nw*sc)),h=Math.max(1,Math.round(nh*sc));
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0,w,h);
  const d=cx.getImageData(0,0,w,h).data;
  const cnt=new Uint32Array(4096),sr=new Float64Array(4096),sg=new Float64Array(4096),sb=new Float64Array(4096),ring=new Uint32Array(4096);
  let opaque=0,transp=0,ringTot=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,a=d[i+3];if(a<128){transp++;continue}
    const r=d[i],g=d[i+1],b=d[i+2],k=(r>>4)<<8|(g>>4)<<4|(b>>4);
    cnt[k]++;sr[k]+=r;sg[k]+=g;sb[k]+=b;opaque++;
    if(x===0||y===0||x===w-1||y===h-1){ring[k]++;ringTot++}}
  if(!opaque)return{all:[],inner:null,bg:null};
  const bins=[];
  for(let k=0;k<4096;k++)if(cnt[k]){const n=cnt[k],rgb=[sr[k]/n,sg[k]/n,sb[k]/n];bins.push({k,n,rgb,lab:rgb2lab(rgb)})}
  bins.sort((a,b)=>b.n-a.n);
  const THR=.08,cl=[];
  for(const b of bins){let best=null,bd=9;for(const c of cl){const dd=labDist(b.lab,c.lab);if(dd<bd){bd=dd;best=c}}
    if(best&&bd<THR){best.n+=b.n;best.ring+=ring[b.k]}else cl.push({n:b.n,rgb:b.rgb,lab:b.lab,ring:ring[b.k]})}
  cl.sort((a,b)=>b.n-a.n);
  // one flat color all the way around the edge is a background (typical JPG logo)
  let bg=null;
  if(transp/(transp+opaque)<.02&&ringTot){const t=cl.reduce((a,c)=>c.ring>a.ring?c:a,cl[0]);if(t.ring/ringTot>=.88)bg=t}
  const top=(pool,out)=>{
    let total=pool.reduce((s,c)=>s+c.n,0);const keep=[];
    // drop anti-aliasing blends: small clusters lying between two bigger ones (or a big one and the background)
    pool.forEach((c,i)=>{
      const share=c.n/total,an=[...out,...pool.slice(0,i)];let blend=false;
      if(share<.1)for(let a=0;a<an.length&&!blend;a++)for(let b=a+1;b<an.length&&!blend;b++){
        // anti-aliased edges mix in sRGB, so test against the straight sRGB segment
        const A=an[a].rgb,B=an[b].rgb,ab=B.map((v,j)=>v-A[j]),ap=c.rgb.map((v,j)=>v-A[j]);
        const dd=ab[0]*ab[0]+ab[1]*ab[1]+ab[2]*ab[2];if(!dd)continue;
        const t=clamp((ap[0]*ab[0]+ap[1]*ab[1]+ap[2]*ab[2])/dd,0,1),q=A.map((v,j)=>v+ab[j]*t);
        if(t>.08&&t<.92&&Math.hypot(c.rgb[0]-q[0],c.rgb[1]-q[1],c.rgb[2]-q[2])<26)blend=true}
      if(!blend&&(share>=.008||!keep.length))keep.push(c)});
    total=keep.reduce((s,c)=>s+c.n,0);
    return keep.slice(0,3).map(c=>({hex:rgb2hex(...c.rgb),share:c.n/total}))};
  const rest=bg?cl.filter(c=>c!==bg):[];
  const useful=rest.reduce((s,c)=>s+c.n,0)>opaque*.004;
  return{all:top(cl,[]),inner:useful?top(rest,[bg]):null,bg:useful?rgb2hex(...bg.rgb):null}}

function completePalette(ranked){
  const cols=ranked.map(c=>c.hex),derived=[false,false,false];setCtx(cols);
  if(cols.length===1){const L=oklch(cols[0]).L;let l1,l2;
    if(L<=.3){l1=L+.25;l2=L+.5}else if(L>=.85){l1=L-.22;l2=L-.45}else{l1=L-.25;l2=Math.min(.95,L+.25)}
    cols[1]=tone(cols[0],l1,1);cols[2]=tone(cols[0],l2,.85);derived[1]=derived[2]=true}
  else if(cols.length===2){const o=cols.map(oklch),b=o[0].C>=o[1].C?0:1,L=o[b].L;
    cols[2]=tone(cols[b],clamp(L>.55?L-.3:L+.3,.1,.96),.9);derived[2]=true}
  return{palette:cols,derived}}
