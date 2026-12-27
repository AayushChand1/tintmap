'use strict';

/* ---------------- source image ---------------- */
function normalizeSvg(text){
  const doc=new DOMParser().parseFromString(text,'image/svg+xml'),e=doc.documentElement;
  if(!e||e.nodeName.toLowerCase()!=='svg'||doc.querySelector('parsererror'))throw new Error('not svg');
  const vb=(e.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
  const num=a=>{const v=e.getAttribute(a);return v&&!/%/.test(v)?parseFloat(v):NaN};
  let w=num('width'),h=num('height');
  if(!(w>0&&h>0)){if(vb.length===4&&vb[2]>0&&vb[3]>0){w=vb[2];h=vb[3]}else{w=512;h=512}}
  if(vb.length!==4||!(vb[2]>0))e.setAttribute('viewBox',`0 0 ${w} ${h}`);
  e.setAttribute('width',w);e.setAttribute('height',h);
  if(!e.getAttribute('xmlns'))e.setAttribute('xmlns','http://www.w3.org/2000/svg');
  return new XMLSerializer().serializeToString(e)}
function loadImg(url){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('decode'));i.src=url})}
const pickSeq=[0,0],dropPicks=()=>{pickSeq[0]++;pickSeq[1]++}; // for each home, only the most recent pick may win
async function useFile(file){
  const home=S.side,seq=++pickSeq[home];let blobUrl=null;
  try{
    const isSvg=file.type==='image/svg+xml'||/\.svg$/i.test(file.name||'');
    let img;
    if(isSvg)img=await loadImg(dataUri(normalizeSvg(await file.text())));
    else{blobUrl=URL.createObjectURL(file);img=await loadImg(blobUrl)}
    if(seq!==pickSeq[home])return;
    const c=readColors(img,isSvg);
    // keep a small copy: enough for the thumbnail, small enough to save with the design
    const nw=img.naturalWidth||512,nh=img.naturalHeight||512,k=Math.min(isSvg?9:1,256/Math.max(nw,nh)),t=el('canvas',{width:Math.max(1,nw*k),height:Math.max(1,nh*k)});
    t.getContext('2d').drawImage(img,0,0,t.width,t.height);
    const white=c.bg&&oklch(c.bg).L>=.92&&oklch(c.bg).C<.05;
    setSource({id:'up-'+Date.now(),name:(file.name||'Pasted image').replace(/\.[a-z0-9]+$/i,''),url:t.toDataURL('image/png'),...c},!!white,home);
  }catch(e){if(seq===pickSeq[home])say('That file can’t be read as an image. Try a PNG, JPG, WebP or SVG.',{err:true})}
  finally{if(blobUrl)URL.revokeObjectURL(blobUrl)}}
async function useTemplate(t,{quiet=false,after=null,home=S.side}={}){
  const seq=++pickSeq[home];
  if(!SRC.has(t.key)){
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),25000),slow=setTimeout(()=>{if(seq===pickSeq[home]&&!quiet)say(`Loading the ${t.name} flag…`)},400);
    try{
      let text=t.svg;
      if(!text){const r=await fetch(FLAG_CDN+t.key+'.svg',{signal:ctl.signal});if(!r.ok)throw new Error('http');text=await r.text()}
      const url=dataUri(normalizeSvg(text));SRC.set(t.key,{id:t.key,name:t.name,url,...readColors(await loadImg(url),true)});
    }catch(e){if(seq===pickSeq[home])say(`The ${t.name} flag didn’t load. Check your connection, or upload the flag as an image.`,{err:true});return}
    finally{clearTimeout(timer);clearTimeout(slow)}}
  if(seq!==pickSeq[home])return;
  if(!t.svg&&!quiet)say('');
  if(commitT)commit();
  setSource(SRC.get(t.key),false,home);
  // a flag that follows a place belongs to the same undo step as the place
  if(after&&after===hist[at]){clearTimeout(commitT);commitT=0;hist[at]=snap();paintHistory();save()}}
function setSource(src,ignoreBg,home){
  if(!src.all.length){say('That image is fully transparent, so it has no colors to use.',{err:true});return}
  SRC.set(src.id,src);inHome(home,()=>{S.src=src.id;S.ignoreBg=ignoreBg&&!!src.inner;loadPalette()});update()}
function loadPalette(){
  const src=SRC.get(S.src),ranked=S.ignoreBg&&src.inner?src.inner:src.all,c=completePalette(ranked);
  Object.assign(S,{palette:c.palette,derived:c.derived,shares:[0,1,2].map(i=>ranked[i]?ranked[i].share:null),custom:[false,false,false],moved:false})}
function reorder(order){for(const k of['palette','derived','shares','custom'])S[k]=order.map(i=>S[k][i]);S.moved=true;update()}
