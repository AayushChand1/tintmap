'use strict';

/* ------------------------------------------------------------------ *
 * Poster geometry + everything drawn over the map (frame, fade, text).
 * One code path draws both the live preview and the exported PNG.
 * The short side is always 1000 units.
 * ------------------------------------------------------------------ */
const FONTS=[
 {id:'bebas',name:'Bebas Neue',css:'"Bebas Neue",Impact,sans-serif',w:400,track:.14,scale:1.2},
 {id:'cormorant',name:'Cormorant',css:'"Cormorant Garamond",Georgia,serif',w:600,track:.16,scale:1.02},
 {id:'playfair',name:'Playfair',css:'"Playfair Display",Georgia,serif',w:800,track:.08,scale:.86},
 {id:'syne',name:'Syne',css:'Syne,"Hanken Grotesk",sans-serif',w:800,track:.07,scale:.8},
 {id:'archivo',name:'Archivo Black',css:'"Archivo Black",Impact,sans-serif',w:400,track:.05,scale:.88},
 {id:'dmserif',name:'DM Serif',css:'"DM Serif Display",Georgia,serif',w:400,track:.1,scale:.92}
];
const SUBF='"Hanken Grotesk",system-ui,sans-serif',MONO='"IBM Plex Mono",ui-monospace,monospace';
const RATIOS=[
 {id:'2:3',v:1.5,note:'Fits 12 × 18, 16 × 24 and 24 × 36 in frames'},
 {id:'3:4',v:4/3,note:'Fits 12 × 16, 18 × 24 in and 30 × 40 cm frames'},
 {id:'4:5',v:1.25,note:'Fits 8 × 10, 16 × 20 in and 40 × 50 cm frames'},
 {id:'A4',v:Math.SQRT2,note:'Fits A4, A3, A2 and every other A size'},
 {id:'1:1',v:1,note:'Square, for posts and square frames'}];
const MEAS=document.createElement('canvas').getContext('2d');
const fontOf=S=>FONTS.find(x=>x.id===S.font)||FONTS[0];
const cased=(S,t)=>S.caps?t.trim().toUpperCase():t.trim();

/* scripts whose letters join, stack or combine must be drawn as whole words, never spaced letter by letter */
const JOINED=/[\u0300-\u036f\u0590-\u08ff\u0900-\u109f\u1780-\u18af\ufb1d-\ufeff\u200d]|[\ud800-\udfff]/;
/* the arrow between two places is drawn, because most of the title fonts don't have one */
const units=t=>t.split(/(→)/).filter(Boolean).flatMap(s=>s!=='→'&&JOINED.test(t)?[s]:Array.from(s));
const unitWidth=(ctx,u,size)=>u==='→'?size*.8:ctx.measureText(u).width;
function trackedWidth(ctx,text,gap,size){const a=units(text);return a.reduce((w,u)=>w+unitWidth(ctx,u,size),gap*Math.max(0,a.length-1))}
function drawTracked(ctx,text,cx,y,gap,size){
  let x=cx-trackedWidth(ctx,text,gap,size)/2;ctx.textAlign='left';
  for(const u of units(text)){const w=unitWidth(ctx,u,size);
    if(u!=='→')ctx.fillText(u,x,y);
    else{const m=y-size*.35,h=size*.17,r=x+w-size*.03;ctx.save();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=size*.065;ctx.lineJoin='miter';ctx.lineCap='butt';
      ctx.beginPath();ctx.moveTo(x+size*.03,m);ctx.lineTo(r-size*.04,m);ctx.moveTo(r-h,m-h);ctx.lineTo(r,m);ctx.lineTo(r-h,m+h);ctx.stroke();ctx.restore()}
    x+=w+gap}}

function geo(S){
  const r=(RATIOS.find(x=>x.id===S.ratio)||RATIOS[1]).v,wide=S.orient==='landscape'&&r!==1;
  const W=wide?1000*r:1000,H=wide?1000:1000*r;
  const title=!!S.title.trim(),sub=!!S.subtitle.trim(),rule=title||sub||S.coords||S.dots;
  // height the text needs; the map takes whatever is left
  const text=(S.coords?50:0)+(sub?58:0)+(rule?44:0)+(title?112:0);
  let map,textBottom=H-96,minTop=null,pad=0;
  if(S.layout==='fade'){map={x:0,y:0,w:W,h:H,shape:'rect'};textBottom=H-92;pad=text?Math.round(text+100):0}
  else if(S.layout==='frame'){map={x:64,y:64,w:W-128,h:H-64-(text?96+text:64),shape:'rect'};minTop=map.y+map.h+36}
  else{const free=H-(text?90+text:0),d=Math.round(Math.min(W-220,free-(text?150:200)));
    const y=text?Math.round((free-d)/2)+(H>1100?8:0):Math.round((H-d)/2);map={x:Math.round((W-d)/2),y,w:d,h:d,shape:'circle'};minTop=map.y+map.h+44}
  return{W,H,layout:S.layout,map,textBottom,minTop,rule,pad}}
function textPlan(g,S,f){
  let y=g.textBottom;const p={};
  if(S.coords){p.coords=y;y-=50}
  if(S.subtitle.trim()){p.sub=y;y-=58}
  if(g.rule){p.rule=y;y-=44}
  p.title=y;p.text=cased(S,S.title);
  if(!p.text){p.T=0;p.top=y+20;return p}
  MEAS.font=`${f.w} 100px ${f.css}`;
  let T=Math.min(150*f.scale,(g.W-160)/Math.max(1,trackedWidth(MEAS,p.text,f.track*100,100))*100);
  if(g.minTop!=null)T=Math.min(T,(p.title-g.minTop)/.74);
  if(JOINED.test(p.text))T*=.8; // signs above and below the letters need room
  p.T=Math.max(T*S.tsize/100,14);p.top=p.title-p.T*.74;return p}
function coordText(c){const f=(v,p,n)=>Math.abs(v).toFixed(4)+'° '+(v>=0?p:n);return f(c.lat,'N','S')+'   /   '+f(c.lng,'E','W')}

/* Two homes on one poster. The fade runs across the middle of the visible map, `size` units
   wide from `from`. Everything that changes from one home's colors to the other's follows it. */
const ease=t=>t*t*(3-2*t),EASED=Array.from({length:25},(_,i)=>[i/24,ease(i/24)]);
function fadeBand(g,S){
  if(!S.two)return null;const m=g.map,down=S.blend==='down',seen=down?m.h-g.pad:m.w,size=Math.round(seen*.4);
  return{down,seen,size,from:(down?m.y:m.x)+Math.round((seen-size)/2)}}
/* the part of the map area each home's map fills, in reading order; pad puts the place in the middle of its own half */
function halves(g,S){
  const m=g.map,f=fadeBand(g,S);
  if(!f)return[{x:0,y:0,w:m.w,h:m.h,pad:{top:0,left:0,right:0,bottom:g.pad}}];
  const a=f.from-(f.down?m.y:m.x),mid=f.seen/2,at=mid*(m.shape==='circle'?.6:.5),len=f.down?m.h:m.w;
  const part=(from,size,focus)=>{const s=Math.max(0,2*focus-size),e=Math.max(0,size-2*focus);
    return f.down?{x:0,y:from,w:m.w,h:size,pad:{top:s,bottom:e,left:0,right:0}}:{x:from,y:0,w:size,h:m.h,pad:{left:s,right:e,top:0,bottom:g.pad}}};
  return[part(0,a+f.size,at),part(a,len-a,f.seen-at-a)]}
/* a color role going from the first home to the second. Text stays readable all the way: where a
   mix would sink into the paper, the better of the two colors is used instead. */
function blendStops([p,q],key,alpha=1){
  const need=key==='paper'?0:Math.min(4.5,contrast(p.R[key],p.R.paper),contrast(q.R[key],q.R.paper));
  return EASED.map(([t,e])=>{let c=mix(p.R[key],q.R[key],e);
    if(need){const bg=mix(p.R.paper,q.R.paper,e);if(contrast(c,bg)<need)c=bestOn(bg,p.R[key],q.R[key])}
    return[t,rgba(c,alpha)]})}

/* L is one look per home, in reading order: {R: color roles, P: palette, view} */
function drawChrome(ctx,k,L,S,g){
  const{W,H}=g,f=fontOf(S),p=textPlan(g,S,f),R=L[0].R,band=fadeBand(g,S);
  const ink=(key,alpha=1)=>{
    if(!band)return rgba(R[key],alpha);
    const a=band.from,b=a+band.size,gr=band.down?ctx.createLinearGradient(0,a,0,b):ctx.createLinearGradient(a,0,b,0);
    blendStops(L,key,alpha).forEach(([t,c])=>gr.addColorStop(t,c));return gr};
  // paper laid over the map, its strength changing from top to bottom
  const veil=(y0,y1,h,steps)=>{
    if(!band){const gr=ctx.createLinearGradient(0,y0,0,y1);steps.forEach(([t,a])=>gr.addColorStop(t,rgba(R.paper,a)));ctx.fillStyle=gr;ctx.fillRect(0,y0,W,h);return}
    const top=Math.floor(y0*k),c=el('canvas',{width:Math.ceil(W*k),height:Math.ceil((y0+h)*k)-top}),v=c.getContext('2d');v.setTransform(k,0,0,k,0,-top);
    v.fillStyle=ink('paper');v.fillRect(0,y0-1,W+1,h+2);v.globalCompositeOperation='destination-in';
    const gr=v.createLinearGradient(0,y0,0,y1);steps.forEach(([t,a])=>gr.addColorStop(t,`rgba(0,0,0,${a})`));v.fillStyle=gr;v.fillRect(0,y0-1,W+1,h+2);
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,0,top);ctx.restore();c.width=c.height=0};
  ctx.save();ctx.scale(k,k);ctx.lineJoin='miter';
  if(g.layout==='fade'){
    if(g.rule){const y1=p.top-16;const rise=band&&band.down?230:440;veil(y1-rise,y1,H-y1+rise,[[0,0],[.55,.8],[1,1]])}
    else veil(H-130,H,130,[[0,0],[.6,.85],[1,.95]]);
    veil(0,140,140,[[0,.4],[1,0]])}
  const line=ink('title',.8);
  if(S.border){ctx.strokeStyle=line;ctx.lineWidth=2;const i=g.layout==='frame'?26:28;ctx.strokeRect(i,i,W-2*i,H-2*i)}
  if(g.layout==='frame'){ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.strokeRect(g.map.x,g.map.y,g.map.w,g.map.h)}
  if(g.layout==='circle'){const m=g.map;ctx.strokeStyle=line;ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.x+m.w/2,m.y+m.h/2,m.w/2+16,0,Math.PI*2);ctx.stroke()}
  ctx.textBaseline='alphabetic';
  if(p.text){ctx.font=`${f.w} ${p.T}px ${f.css}`;ctx.fillStyle=ink('title');drawTracked(ctx,p.text,W/2,p.title,p.T*f.track,p.T)}
  // rule with palette dots or a diamond
  if(g.rule){const ry=p.rule,half=S.dots?band?122:58:16;ctx.strokeStyle=ink('accent',.9);ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(W/2-half-170,ry);ctx.lineTo(W/2-half,ry);ctx.moveTo(W/2+half,ry);ctx.lineTo(W/2+half+170,ry);ctx.stroke();
    if(S.dots)L.forEach(({P},n)=>[P.A,P.B,P.C].forEach((c,i)=>{ctx.beginPath();ctx.arc(W/2+(band?n*128-64:0)+(i-1)*34,ry,10,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=ink('title',.45);ctx.stroke()}));
    else{ctx.save();ctx.translate(W/2,ry);ctx.rotate(Math.PI/4);ctx.fillStyle=band?mix(L[0].R.accent,L[1].R.accent,.5):R.accent;ctx.fillRect(-6,-6,12,12);ctx.restore()}}
  if(p.sub!=null){let sz=30;const t=cased(S,S.subtitle);ctx.font=`600 ${sz}px ${SUBF}`;
    const w=trackedWidth(ctx,t,.46*sz,sz);if(w>W-200){sz*=(W-200)/w;ctx.font=`600 ${sz}px ${SUBF}`}
    ctx.fillStyle=ink('sub');drawTracked(ctx,t,W/2,p.sub,.46*sz,sz)}
  if(p.coords!=null){let sz=21;const t=L.map(l=>coordText(l.view)).join('     →     ').replace(/ {3}\/ {3}/g,band?' / ':'   /   ');ctx.font=`500 ${sz}px ${MONO}`;
    if(band){const w=trackedWidth(ctx,t,sz*.08,sz);if(w>W-150){sz*=(W-150)/w;ctx.font=`500 ${sz}px ${MONO}`}}
    ctx.fillStyle=ink('sub',.9);drawTracked(ctx,t,W/2,p.coords,sz*.08,sz)}
  ctx.font=`500 11px ${SUBF}`;ctx.fillStyle=ink('sub',.85);drawTracked(ctx,'© OpenStreetMap contributors · OpenFreeMap · OpenMapTiles',W/2,H-(g.layout==='fade'?44:42),.66,11);
  ctx.restore();return p}
