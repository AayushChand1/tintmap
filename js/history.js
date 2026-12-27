'use strict';
/* Undo, redo, autosave and loading the saved design. */

/* undo history */
let hist=[],at=-1,commitT=0;
function snap(){const{side,other,exportW,...r}=S,me=homeOf(S);HOME.forEach(k=>delete r[k]);return JSON.stringify({...r,homes:side?[other,me]:[me,other]})}
function unsnap(s){const{homes,...r}=JSON.parse(s),side=r.two?S.side:0;Object.assign(S,r,homes[side],{side,other:homes[1-side]})}
function commit(){
  clearTimeout(commitT);commitT=0;const s=snap();
  if(s!==hist[at]){hist=hist.slice(0,at+1);hist.push(s);if(hist.length>120)hist.shift();at=hist.length-1}
  paintHistory();save()}
const commitSoon=()=>{clearTimeout(commitT);commitT=setTimeout(commit,350)};
function step(n){
  if(commitT)commit();
  if(!hist[at+n])return;at+=n;dropPicks(); // a flag still loading must not land on top of this
  unsnap(hist[at]);
  shown().forEach(i=>{if(M[i])M[i].map.jumpTo(camera(getHome(i).view))});update(false);paintHistory();save()}
function paintHistory(){$('#undo').disabled=at<=0;$('#redo').disabled=at>=hist.length-1}
function save(){try{localStorage.setItem(KEY,JSON.stringify({v:3,S,src:SRC.get(S.src),src2:S.other?SRC.get(S.other.src):undefined}))}catch(e){/* private mode or full storage: the app still works */}}
function restore(){
  try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(!d||!d.src||!Array.isArray(d.S.palette)||!PRESETS[d.S.preset])return false;
    const base=defaults();for(const k in base)if(d.S[k]!==undefined&&typeof d.S[k]===typeof base[k])S[k]=d.S[k];
    const okView=v=>v&&[v.lat,v.lng,v.zoom,v.bearing].every(Number.isFinite);
    if(!okView(S.view)){S=defaults();return false}
    const o=S.other;if(o&&okView(o.view)&&Array.isArray(o.palette)&&o.place&&d.src2&&d.src2.id===o.src){S.other=homeOf(o);SRC.set(o.src,d.src2)}else Object.assign(S,{two:false,side:0,other:null});
    // a design saved before Pop became the default, and never edited, moves to the new default
    if(!d.v&&S.preset==='noir'&&d.src.id==='np'&&!S.moved&&!S.custom.some(Boolean)&&['labels','detail','road','buildings','layout','ratio','orient','border','title','subtitle','font','tsize','caps','coords','dots'].every(k=>S[k]===base[k]))S.preset=base.preset;
    SRC.set(d.src.id,d.src);S.src=d.src.id;return true}catch(e){S=defaults();return false}}
