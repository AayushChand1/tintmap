'use strict';

/* ---------------- map and poster surface ----------------
   Each home has its own live map. With two homes, each map covers its half plus a shared
   band in the middle, and the second one fades in across that band. */
let styleT=0,chromeRaf=0,fitRaf=0,geoKey='',chromeK=1,mapFailed=false,busyT=0;
const M=[null,null]; // {map,ready,busy,mute,styleKey,ratio}, by home
const styleOpts=()=>({labels:S.labels,buildings:S.buildings,road:S.road,detail:S.detail});
const wrap180=b=>((b+540)%360+360)%360-180;
const shown=()=>S.two?[0,1]:[0],mapBox=i=>$(i?'#map2':'#map');

function update(record=true){
  syncUI();
  const gk=JSON.stringify([S.layout,S.ratio,S.orient,!!S.title.trim(),!!S.subtitle.trim(),S.coords,S.dots,S.two,S.flip,S.blend]);
  if(gk!==geoKey){geoKey=gk;placeMap()}
  const g=geo(S),L=look(),f=fadeBand(g,S);
  $('#poster').style.background=f?`linear-gradient(to ${f.down?'bottom':'right'},${blendStops(L,'paper').map(([t,c])=>`${c} ${(f.from+t*f.size).toFixed(1)}px`)})`:L[0].R.paper;
  clearTimeout(styleT);styleT=setTimeout(applyStyle,40);
  scheduleChrome();if(record)commitSoon()}
function applyStyle(){
  for(const i of shown()){const m=M[i];if(!m||!m.ready)continue; // the style.load handler applies whatever is current
    const st=buildStyle(getR(getHome(i)).R,styleOpts()),k=JSON.stringify(st);if(k===m.styleKey)continue;m.styleKey=k;
    m.map.setStyle(st,{diff:true})}}
function scheduleChrome(){cancelAnimationFrame(chromeRaf);chromeRaf=requestAnimationFrame(paintChrome)}
function paintChrome(){
  const g=geo(S),c=$('#chrome'),k=chromeK,w=Math.round(g.W*k),h=Math.round(g.H*k);
  if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;c.style.width=g.W+'px';c.style.height=g.H+'px';
  c.setAttribute('aria-label',`Map poster: ${[S.title,S.subtitle].filter(Boolean).join(', ')||'no title'}`);
  const ctx=c.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);const p=drawChrome(ctx,k,look(),S,g);
  const e=$('#editText').style,top=p.top-14,bw=Math.min(860,g.W-120);
  $('#editText').hidden=!g.rule;Object.assign(e,{left:(g.W-bw)/2+'px',width:bw+'px',top:top+'px',height:g.textBottom+16-top+'px'})}
const px=r=>({left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
function placeMap(){
  const g=geo(S),m=g.map,parts=halves(g,S);
  Object.assign($('#mapwrap').style,px(m),{borderRadius:m.shape==='circle'?'50%':'0'});
  Object.assign($('#poster').style,{width:g.W+'px',height:g.H+'px'});
  $('#map2').hidden=!S.two;
  order().forEach((i,n)=>{Object.assign(mapBox(i).style,px(parts[n]));
    if(!i)return;
    const f=fadeBand(g,S),own=f.from-(f.down?m.y+parts[n].y:m.x+parts[n].x),mask=`linear-gradient(to ${f.down?'bottom':'right'},${EASED.map(([t,e])=>`rgba(0,0,0,${(n?e:1-e).toFixed(3)}) ${(own+t*f.size).toFixed(1)}px`)})`;
    mapBox(i).style.webkitMaskImage=mask;mapBox(i).style.maskImage=mask;seatHit()});
  fit();shown().forEach(seat);settle();
  if(S.two&&M[0]&&!M[1])makeMap(1);
  scheduleChrome()}
/* inside the fade both maps overlap, so the upper one only takes the pointer on its own side of the middle */
function seatHit(){
  const h=$('#map2 .hit');if(!h||!S.two)return;const g=geo(S),n=order().indexOf(1),r=halves(g,S)[n],f=fadeBand(g,S),mid=f.from+f.size/2-(f.down?g.map.y+r.y:g.map.x+r.x);
  Object.assign(h.style,px(f.down?{x:0,y:n?mid:0,w:r.w,h:n?r.h-mid:mid}:{x:n?mid:0,y:0,w:n?r.w-mid:mid,h:r.h}))}
const camera=v=>({center:[v.lng,v.lat],zoom:v.zoom,bearing:v.bearing});
function seat(i){
  const m=M[i];if(!m)return;const v=getHome(i).view;
  m.mute=true;m.map.resize();m.mute=false; // resizing reports a move; the saved view is the one to keep
  m.map.jumpTo({...camera(v),padding:halves(geo(S),S)[order().indexOf(i)].pad})}
function fit(){
  const g=geo(S),v=$('#view'),cs=getComputedStyle(v);
  const aw=Math.max(60,v.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)),ah=Math.max(60,v.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom));
  const s=Math.min(aw/g.W,ah/g.H),bx=$('#posterbox').style;bx.width=g.W*s+'px';bx.height=g.H*s+'px';
  $('#stage').style.setProperty('--half',g.W*s/2+'px'); // the map controls sit beside the poster
  $('#poster').style.transform=`scale(${s})`;
  const k=Math.min(3,Math.max(1,s*(devicePixelRatio||1)));
  if(Math.abs(k-chromeK)>.01){chromeK=k;scheduleChrome()}
  for(const i of shown()){const m=M[i];if(m&&Math.abs(k-m.ratio)>.01){m.ratio=k;m.mute=true;m.map.setPixelRatio(k);m.mute=false}}}
const fitSoon=()=>{cancelAnimationFrame(fitRaf);fitRaf=requestAnimationFrame(fit)};

function busy(on){clearTimeout(busyT);if(on)busyT=setTimeout(()=>$('#loading').classList.add('on'),180);else $('#loading').classList.remove('on')}
const settle=()=>{if(M[0]&&shown().every(i=>M[i]&&!M[i].busy))busy(false)};
function failed(on){mapFailed=on;$('#oops').hidden=!on;if(on)busy(false)}
/* moves the map of the home being edited */
function moveMap(v,ease){
  S.view={...S.view,...v};const m=M[S.side];
  if(m)m.map[ease?'easeTo':'jumpTo']({...camera(S.view),...(ease?{duration:220}:{})});
  else{syncUI();scheduleChrome()}}
const nudge=(dz,db)=>{hideHint();const v=S.view;moveMap({zoom:clamp((Math.round(v.zoom*20)/20)+dz,1.5,18),bearing:wrap180(v.bearing+db)},true);commitSoon()};

function loadLib(){
  if(window.maplibregl)return Promise.resolve();
  const get=u=>new Promise((res,rej)=>{const s=el('script',{src:u});s.onload=()=>window.maplibregl?res():rej(new Error('lib'));s.onerror=()=>{s.remove();rej(new Error('lib'))};document.head.append(s)});
  return get('https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js').catch(()=>get('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js'))}
async function startMap(){
  busy(true);
  try{await loadLib()}catch(e){failed(true);return}
  if(M[0]||!makeMap(0))return;
  placeMap();
  const seen=()=>{try{return localStorage.getItem(KEY+'-hint')}catch(e){return 1}};
  if(!seen()){$('#hint').textContent=matchMedia('(pointer:coarse)').matches?'Drag to move, pinch to zoom':'Drag to move, scroll to zoom';$('#hint').hidden=false;M[0].map.once('idle',()=>setTimeout(()=>{$('#hint').hidden=true},9000))}}
function makeMap(i){
  const h=getHome(i),st=buildStyle(getR(h).R,styleOpts()),m={map:null,ready:false,busy:true,mute:false,styleKey:JSON.stringify(st),ratio:chromeK};
  try{
    m.map=new maplibregl.Map({container:mapBox(i),style:st,...camera(h.view),pitch:0,minZoom:1.5,maxZoom:18,
      attributionControl:false,fadeDuration:0,maxPitch:0,pitchWithRotate:false,touchPitch:false,pixelRatio:chromeK});
  }catch(e){
    if(i){setTimeout(()=>{setTwo(false);say('This device can’t draw two maps at once.',{err:true})});return null}
    busy(false);$('#oops').querySelector('b').textContent='This browser can’t draw the map';$('#oops').querySelector('p').textContent='The map needs WebGL. Turn on hardware acceleration, or open this page in another browser.';$('#oops').hidden=false;return null}
  M[i]=m;const map=m.map;busy(true);
  map.getCanvas().setAttribute('aria-label',(i?'Map of the second home':'Map')+'. Drag or use the arrow keys to move it.');
  let raf=0;
  const live=()=>!m.mute&&shown().includes(i);
  const read=()=>{raf=0;if(!live())return;const c=map.getCenter(),r=(v,n)=>+v.toFixed(n);getHome(i).view={lat:r(c.lat,7),lng:r(c.lng,7),zoom:r(map.getZoom(),4),bearing:r(wrap180(map.getBearing()),3)};if(i===S.side)syncView();scheduleChrome()};
  map.on('move',()=>{if(!raf&&live())raf=requestAnimationFrame(read)});
  // rounding above keeps a restored view identical to its undo step, so this only records real changes
  map.on('moveend',()=>{cancelAnimationFrame(raf);raf=0;if(live()){read();commitSoon()}});
  map.on('dragstart',hideHint);map.on('wheel',hideHint);
  map.on('style.load',()=>{m.ready=true;applyStyle()});
  map.on('dataloading',()=>{m.busy=true;if(!mapFailed&&shown().includes(i))busy(true)});
  map.on('idle',()=>{m.busy=false;settle()});
  map.on('sourcedata',e=>{if(mapFailed&&(e.tile&&e.tile.state==='loaded'))failed(false)});
  map.on('error',e=>{const t=String(e&&e.error&&e.error.message||'');if(shown().includes(i)&&/fetch|network|load|AJAX|NetworkError/i.test(t))failed(true)});
  // touching a half chooses it, so the zoom buttons, colors and search follow
  for(const t of['pointerdown','wheel','focusin'])mapBox(i).addEventListener(t,()=>activate(i),{capture:true,passive:true});
  // the library misses a mouse button released off its own map, so pass that on; then leave the arrow keys on this map
  let held=false;const pad=map.getCanvasContainer();
  mapBox(i).addEventListener('mousedown',()=>{held=true},true);
  document.addEventListener('mouseup',e=>{if(!held)return;held=false;
    if(!pad.contains(e.target))pad.dispatchEvent(new MouseEvent('mouseup',{button:e.button,buttons:e.buttons,clientX:e.clientX,clientY:e.clientY,ctrlKey:e.ctrlKey}));
    if(i)map.getCanvas().focus({preventScroll:true})});
  if(i){const hit=el('div',{className:'hit'});map.getCanvasContainer().append(hit);seatHit();seat(1)}
  return m}
function hideHint(){if($('#hint').hidden)return;$('#hint').hidden=true;try{localStorage.setItem(KEY+'-hint','1')}catch(e){}}
function retry(){failed(false);if(!M[0]){startMap();return}busy(true);M.forEach((m,i)=>{if(m&&getHome(i)){m.ready=false;m.busy=true;m.map.setStyle(buildStyle(getR(getHome(i)).R,styleOpts()),{diff:false})}})}
