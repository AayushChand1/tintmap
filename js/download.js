'use strict';

/* ---------------- download ---------------- */
let gpuMax=0;
function gpuLimit(){if(gpuMax)return gpuMax;
  try{const gl=document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl');gpuMax=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE),16384);const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){gpuMax=4096}
  return gpuMax}
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
/* w is the short side in pixels; ok says whether this device can draw it */
function sizeInfo(w){
  const g=geo(S),k=w/1000,W=Math.round(g.W*k),H=Math.round(g.H*k),inch=v=>{return+(v/300).toFixed(1)};
  const a=S.ratio==='A4'?{2400:'A4',3600:'A3',5400:'A2'}[w]:null;
  return{k,W,H,ok:Math.max(g.map.w,g.map.h)*k<=gpuLimit()&&W*H<=(IOS?16.7e6:140e6),print:a||`${inch(W)} × ${inch(H)} in`}}
const slug=s=>(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'map';

/* write the print resolution into the PNG, so it opens at its real size in print software */
async function withDpi(blob,dpi){
  const b=new Uint8Array(await blob.arrayBuffer());if(b[1]!==80||b[12]!==73)return blob;
  const c=new Uint8Array(21),v=new DataView(c.buffer),ppm=Math.round(dpi/.0254);v.setUint32(0,9);c.set([112,72,89,115],4);v.setUint32(8,ppm);v.setUint32(12,ppm);c[16]=1;
  let crc=~0;for(let i=4;i<17;i++){crc^=c[i];for(let j=0;j<8;j++)crc=crc>>>1^(crc&1?0xedb88320:0)}v.setUint32(17,~crc>>>0);
  return new Blob([b.subarray(0,33),c,b.subarray(33)],{type:'image/png'})}
/* draw one map at full size off screen, hand its canvas over, then free it before the next one starts */
async function drawMap(rect,L,k,use){
  let host=null,m2=null;
  try{
    host=el('div');host.setAttribute('aria-hidden','true');host.style.cssText=`position:fixed;left:-99999px;top:0;width:${rect.w}px;height:${rect.h}px`;document.body.append(host);
    m2=new maplibregl.Map({container:host,style:buildStyle(L.R,L.opts),...camera(L.view),pitch:0,maxZoom:18,interactive:false,attributionControl:false,fadeDuration:0,preserveDrawingBuffer:true,pixelRatio:k,maxCanvasSize:[16384,16384]});
    m2.jumpTo({...camera(L.view),padding:rect.pad});
    await new Promise((res,rej)=>{
      // browsers stop drawing in background tabs, so only count the seconds this tab is visible
      let left=90;const t=setInterval(()=>{if(!document.hidden&&--left<=0){clearInterval(t);rej(new Error('timeout'))}},1000);
      m2.on('error',()=>{clearInterval(t);rej(new Error('tiles'))});m2.once('idle',()=>{clearInterval(t);res()})});
    const cv=m2.getCanvas(),gl=cv.getContext('webgl2')||cv.getContext('webgl');
    if(gl.drawingBufferWidth<Math.floor(rect.w*k)-2||gl.drawingBufferHeight<Math.floor(rect.h*k)-2)throw new Error('memory');
    use(cv)
  }finally{try{if(m2)m2.remove()}catch(e){}if(host)host.remove()}}
async function renderPoster(w){
  // copied first, so edits made while it draws can't end up in the file
  const state=JSON.parse(JSON.stringify(S)),opts=styleOpts(),L=look().map(l=>({...l,opts})),g=geo(state),{k,W,H}=sizeInfo(w),m=g.map,band=fadeBand(g,state);
  const f=fontOf(state),t=cased(state,state.title)+' '+cased(state,state.subtitle);
  await Promise.all([document.fonts.load(`${f.w} 40px ${f.css}`,t),document.fonts.load(`600 20px ${SUBF}`,t),document.fonts.load(`500 20px ${SUBF}`),document.fonts.load(`500 20px ${MONO}`)].map(p=>p.catch(()=>0)));
  const out=el('canvas',{width:W,height:H}),ctx=out.getContext('2d');if(!ctx)throw new Error('memory');
  const across=(c,from,stops)=>{const a=from*k,b=(from+band.size)*k,gr=band.down?c.createLinearGradient(0,a,0,b):c.createLinearGradient(a,0,b,0);stops.forEach(([t,v])=>gr.addColorStop(t,v));return gr};
  ctx.fillStyle=band?across(ctx,band.from,blendStops(L,'paper')):L[0].R.paper;ctx.fillRect(0,0,W,H);ctx.save();ctx.beginPath();
  if(m.shape==='circle')ctx.arc((m.x+m.w/2)*k,(m.y+m.h/2)*k,m.w/2*k,0,Math.PI*2);else ctx.rect(m.x*k,m.y*k,m.w*k,m.h*k);
  ctx.clip();
  const rects=halves(g,state);
  for(let n=0;n<rects.length;n++){const r=rects[n];
    await drawMap(r,L[n],k,cv=>{let pic=cv;
      if(n){pic=el('canvas',{width:cv.width,height:cv.height});const c=pic.getContext('2d');if(!c)throw new Error('memory');c.drawImage(cv,0,0);c.globalCompositeOperation='destination-in';
        c.fillStyle=across(c,band.from-(band.down?m.y+r.y:m.x+r.x),EASED.map(([t,e])=>[t,`rgba(0,0,0,${e})`]));c.fillRect(0,0,pic.width,pic.height)}
      ctx.drawImage(pic,(m.x+r.x)*k,(m.y+r.y)*k,r.w*k,r.h*k);if(n)pic.width=pic.height=0})}
  ctx.restore();
  drawChrome(ctx,k,L,state,g);
  const blob=await new Promise(r=>out.toBlob(r,'image/png'));if(!blob)throw new Error('memory');
  return{blob:await withDpi(blob,300),W,H,name:`${slug(state.title)}-map-poster-${W}x${H}.png`}}
let rendering=false;
async function download(){
  if(rendering)return;if(shown().some(i=>!M[i])||mapFailed){say('The map hasn’t loaded yet. Check your connection and try again.',{err:true});return}
  const b=$('#dl');rendering=true;b.setAttribute('aria-busy','true');$('#dlText').textContent='Drawing…';say('Drawing your poster at full size…');clearTimeout(toastT);
  try{const r=await renderPoster(S.exportW),a=el('a',{href:URL.createObjectURL(r.blob),download:r.name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
    say(`Downloaded ${r.W} × ${r.H} px PNG`)}
  catch(e){say({timeout:'Drawing took too long, so nothing was saved. Try again, or choose a smaller size.',tiles:'Part of the map didn’t load, so nothing was saved. Check your connection and try again.'}[e.message]||'This device ran out of memory at that size. Choose a smaller size.',{err:true})}
  finally{rendering=false;b.removeAttribute('aria-busy');$('#dlText').textContent='Download'}}
