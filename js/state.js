'use strict';

/* ------------------------------------------------------------------ *
 * State. S is plain data: undo, autosave and "start over" all work by
 * copying it. After any change call update(); it redraws what changed.
 * With two homes, the fields in HOME describe the home being edited and
 * S.other holds the same fields for the other one. S.side says which is
 * which (0 or 1); it is a selection, so it is not part of undo.
 * ------------------------------------------------------------------ */
const CITIES=[
 ['Kathmandu','Nepal',27.7172,85.324,11.7],['Pokhara','Nepal',28.2096,83.9856,12.2],['Paris','France',48.8566,2.3522,11.9],['Tokyo','Japan',35.6762,139.7503,11],
 ['New York','United States',40.7128,-74.006,11.4],['London','United Kingdom',51.5072,-.1276,11.5],['Istanbul','Türkiye',41.0282,28.9984,11.4],['Venice','Italy',45.4378,12.3355,13.2],
 ['Singapore','Singapore',1.3121,103.8398,11.4],['Sydney','Australia',-33.8588,151.2093,11.8],['San Francisco','United States',37.7749,-122.4394,11.9],['Amsterdam','Netherlands',52.3706,4.8951,12.6]
].map(([name,country,lat,lng,zoom],i)=>({name,country:name===country?'':country,cc:['np','np','fr','jp','us','gb','tr','it','sg','au','us','nl'][i],lat,lng,zoom}));
const STYLES=['pop','bold','noir','atlas','ink','blueprint']; // order shown; the first is the default
const SIZES=[[1500,'Screen','sharing and social posts'],[2400,'Small print',''],[3600,'Medium print',''],[5400,'Large print','']];
const SRC=new Map(); // images by id, kept out of S so undo steps stay small
const defaults=()=>({
  src:'',ignoreBg:false,palette:['#888888','#555555','#bbbbbb'],derived:[false,false,false],shares:[null,null,null],custom:[false,false,false],moved:false,
  preset:STYLES[0],labels:'places',detail:2,road:1.15,buildings:true,
  layout:'fade',ratio:'3:4',orient:'portrait',border:true,
  title:'Kathmandu',subtitle:'Nepal',autoText:true,font:'bebas',tsize:100,caps:true,coords:true,dots:true,
  place:{...CITIES[0]},view:{lat:27.7172,lng:85.324,zoom:11.7,bearing:0},exportW:3600,
  two:false,side:0,other:null,flip:false,blend:'side'});
let S=defaults();
const HOME=['src','ignoreBg','palette','derived','shares','custom','moved','place','view'];
const homeOf=h=>Object.fromEntries(HOME.map(k=>[k,h[k]]));
const getHome=i=>i===S.side?S:S.other;
const order=()=>!S.two?[0]:S.flip?[1,0]:[0,1]; // homes in reading order
function swapSide(){const h=homeOf(S);Object.assign(S,S.other);S.other=h;S.side=1-S.side}
/* run a change on one home, whichever is being edited */
function inHome(i,fn){if(i===S.side)return fn();if(!S.other)return;swapSide();try{fn()}finally{swapSide()}}
const KEY='map-poster-studio-v2';

const getP=(h=S)=>{const[A,B,C]=h.palette;setCtx([A,B,C]);return{A,B,C,offW:fromOklch(.968,CTX.c,CTX.hue),offB:fromOklch(.17,CTX.c*1.4,CTX.hue)}};
const getR=(h=S)=>{const P=getP(h);return{R:PRESETS[S.preset].fn(P),P}};
const look=()=>order().map(i=>({...getR(getHome(i)),view:getHome(i).view}));
