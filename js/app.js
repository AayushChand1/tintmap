'use strict';
/* Connects every control on the page, then starts the app. Loaded last. */

const TABS=['colors','style','layout','text'];
function openTab(t,focus){TABS.forEach(x=>{const on=x===t,b=$('#tab-'+x);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$('#p-'+x).hidden=!on;if(on&&focus)b.focus()});$('#panel').scrollTop=0;closeSearch();popular(false);shades(false);foldDock(false);edges()}
/* the design bar folds down to its tabs, for a bigger poster */
function foldDock(on){$('#dock').classList.toggle('shut',on);$('#panel').hidden=on;$('#fold').setAttribute('aria-expanded',String(!on));$('#foldText').textContent=on?'Show':'Hide';if(on)shades(false)}
function shades(on){$('#shadesBox').hidden=!on;$('#shadesBtn').setAttribute('aria-expanded',String(on))}
/* rows that run past the edge fade out there, and the mouse wheel moves them sideways */
const strips=()=>[...document.querySelectorAll('.pane:not([hidden]),#tpl')];
function edges(){strips().forEach(s=>{const x=s.scrollLeft,max=s.scrollWidth-s.clientWidth;s.classList.toggle('more-l',x>4);s.classList.toggle('more-r',x<max-4)})}
/* popular places open under the search box while it is empty */
function popular(on){$('#popular').hidden=!on}

function wire(){
  TABS.forEach(t=>{$('#tab-'+t).onclick=()=>openTab(t)});
  $('#nav').onkeydown=e=>{const i=TABS.findIndex(t=>$('#tab-'+t)===document.activeElement),d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(i<0||!d)return;e.preventDefault();openTab(TABS[(i+d+TABS.length)%TABS.length],true)};
  openTab('colors');
  $('#fold').onclick=()=>foldDock(!$('#panel').hidden);$('#shadesBtn').onclick=()=>shades($('#shadesBox').hidden);
  document.querySelectorAll('.pane,#tpl').forEach(s=>{s.addEventListener('scroll',edges,{passive:true});
    s.addEventListener('wheel',e=>{const max=s.scrollWidth-s.clientWidth;if(max<2||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||getComputedStyle(s).overflowX!=='auto')return;const to=clamp(s.scrollLeft+e.deltaY,0,max);if(to===s.scrollLeft)return;e.preventDefault();e.stopPropagation();s.scrollLeft=to},{passive:false})});
  new ResizeObserver(edges).observe($('#panel'));syncs.push(()=>requestAnimationFrame(edges));

  /* image in: browse, drop anywhere, paste */
  const file=$('#file');file.onchange=()=>{if(file.files[0])useFile(file.files[0]);file.value=''};
  const hasFile=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');let depth=0;
  addEventListener('dragenter',e=>{if(hasFile(e)){depth++;$('#veil').hidden=false}});
  addEventListener('dragleave',e=>{if(hasFile(e)&&--depth<=0){depth=0;$('#veil').hidden=true}});
  addEventListener('dragover',e=>{if(hasFile(e))e.preventDefault()});
  addEventListener('drop',e=>{depth=0;$('#veil').hidden=true;if(!hasFile(e))return;e.preventDefault();if(e.dataTransfer.files[0]){openTab('colors');useFile(e.dataTransfer.files[0])}});
  document.addEventListener('paste',e=>{const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>i.type.startsWith('image/'));if(it){e.preventDefault();openTab('colors');useFile(it.getAsFile())}});
  buildColors();buildTemplates();buildHomes();
  $('#segTwo').append(...[['One place',false],['Two homes',true]].map(([t,on])=>{const b=el('button',{textContent:t});b.onclick=()=>setTwo(on);syncs.push(()=>b.setAttribute('aria-pressed',String(S.two===on)));return b}));

  /* place */
  const q=$('#q');
  // open the connection as soon as search looks likely, so the first suggestions arrive sooner
  let warmed=false;const warm=()=>{if(warmed)return;warmed=true;document.head.append(el('link',{rel:'preconnect',href:'https://photon.komoot.io',crossOrigin:'anonymous'}))};q.onfocus=()=>{warm();if(!q.value.trim())popular(true)};q.onclick=q.onfocus;
  q.oninput=()=>{clearTimeout(searchT);const v=q.value.trim();popular(!v);if(v.length<2){closeSearch();return}searchT=setTimeout(()=>search(v),300)};
  q.onkeydown=e=>{const n=hits.length;
    if(e.key==='ArrowDown'&&n){e.preventDefault();mark((active+1)%n)}else if(e.key==='ArrowUp'&&n){e.preventDefault();mark((active-1+n)%n)}
    else if(e.key==='Enter'){e.preventDefault();if(n&&!box().hidden&&q.dataset.for===q.value.trim())choose(hits[active]);else if(q.value.trim())search(q.value.trim(),true)}
    else if(e.key==='Escape'&&!box().hidden){e.preventDefault();closeSearch()}};
  $('#where').addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#popular').hidden){popular(false);q.focus();popular(false)}});
  $('#where').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.relatedTarget.closest('#search,#popular'))popular(false)});
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#search'))closeSearch();if(!e.target.closest('#search,#popular'))popular(false);if(!e.target.closest('#shadesBox,#shadesBtn'))shades(false);if(!e.target.closest('.sizer'))sizeMenu(false)});
  CITIES.forEach(c=>{const b=el('button',{className:'pick'});b.append(el('b',{textContent:c.name}),el('span',{textContent:c.country||'City state'}));b.onclick=()=>{popular(false);goTo(c)};$('#cities').append(b)});
  syncs.push(()=>[...$('#cities').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(S.place.name===CITIES[i].name&&S.place.lat===CITIES[i].lat))));
  $('#rot').oninput=e=>{moveMap({bearing:+e.target.value});commitSoon()};
  document.querySelectorAll('[data-zoom]').forEach(b=>{b.onclick=()=>nudge(+b.dataset.zoom,0)});
  $('#compass').onclick=()=>{moveMap({bearing:0},true);commitSoon()};
  $('#recenter').onclick=()=>{const p=S.place;moveMap({lat:p.lat,lng:p.lng,zoom:p.zoom},true);commitSoon()};
  syncs.push(syncView);

  /* style */
  choices('#presets',STYLES.map(id=>[PRESETS[id].name,id]),()=>S.preset,v=>{S.preset=v},(b,o)=>{b.className='pick';b.innerHTML=`<div style="width:100%"></div><span>${o[0]}</span>`});
  let pk='';syncs.push(()=>{const k=S.palette.join();if(k===pk)return;pk=k;STYLES.forEach((id,i)=>{$('#presets').children[i].firstChild.innerHTML=thumb(PRESETS[id].fn(getP()))})});
  choices('#segLabels',[['None','none'],['Places','places'],['Places + streets','full']],()=>S.labels,v=>{S.labels=v});
  choices('#segDetail',[['Main','1'],['Standard','2'],['Every path','3']],()=>String(S.detail),v=>{S.detail=+v});
  const road=$('#road');road.oninput=()=>{S.road=+road.value;update()};syncs.push(()=>{road.value=S.road;$('#roadOut').textContent=Math.round(S.road*100)+'%'});
  toggle('#tBuild','buildings');

  /* layout */
  const art={fade:'<rect x="1" y="1" width="42" height="54" rx="2"/><path d="M1 14L43 26M14 1L22 36M43 6L6 38" opacity=".6"/><path d="M11 45h22" stroke-width="3.500"/>',frame:'<rect x="1" y="1" width="42" height="54" rx="2"/><rect x="6" y="6" width="32" height="32"/><path d="M6 15L38 23M16 6L22 38M38 10L8 38" opacity=".6"/><path d="M11 47h22" stroke-width="3.500"/>',circle:'<rect x="1" y="1" width="42" height="54" rx="2"/><circle cx="22" cy="22" r="15"/><path d="M8 17L36 25M17 8L22 37M34 13L11 32" opacity=".6"/><path d="M11 47h22" stroke-width="3.500"/>'};
  choices('#layouts',[['Full page','fade'],['Framed','frame'],['Circle','circle']],()=>S.layout,v=>{S.layout=v},(b,o)=>{b.className='pick';b.innerHTML=`<svg class="art" viewBox="0 0 44 56" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" aria-hidden="true">${art[o[1]]}</svg><span>${o[0]}</span>`});
  choices('#segBlend',[['Side by side','side'],['Top and bottom','down']],()=>S.blend,v=>{S.blend=v});
  choices('#segRatio',RATIOS.map(r=>[r.id==='A4'?'A size':r.id,r.id]),()=>S.ratio,v=>{S.ratio=v});
  choices('#segOrient',[['Portrait','portrait'],['Landscape','landscape']],()=>S.orient,v=>{S.orient=v});
  syncs.push(()=>{$('#ratioNote').textContent=RATIOS.find(r=>r.id===S.ratio).note;$('#orientRow').hidden=S.ratio==='1:1';$('#wayRow').hidden=S.ratio==='1:1'&&!S.two});
  toggle('#tBorder','border');

  /* text */
  const typed=(id,key)=>{const i=$(id);i.oninput=()=>{S[key]=i.value;S.autoText=isAuto();update()};syncs.push(()=>{if(i.value!==S[key])i.value=S[key]})};
  typed('#title','title');typed('#subtitle','subtitle');
  $('#usePlace').onclick=()=>{placeText();update()};
  syncs.push(()=>{$('#usePlace').hidden=isAuto();$('#usePlace').textContent=`Use “${autoTitle()}”`});
  choices('#fonts',FONTS.map(f=>[f.name,f.id]),()=>S.font,v=>{S.font=v;const f=fontOf(S);document.fonts.load(`${f.w} 40px ${f.css}`,S.title||'A').then(scheduleChrome,()=>{})},(b,o)=>{const f=FONTS.find(x=>x.id===o[1]);b.className='pick';b.innerHTML=`<b style='font-family:${f.css};font-weight:${f.w}'></b><small>${f.name}</small>`});
  syncs.push(()=>[...$('#fonts').children].forEach(b=>{b.firstChild.textContent=cased(S,S.title.split(' → ')[0])||'Title'}));
  const ts=$('#tsize');ts.oninput=()=>{S.tsize=+ts.value;update()};syncs.push(()=>{ts.value=S.tsize;$('#tsizeOut').textContent=S.tsize+'%';ts.disabled=!S.title.trim()});
  toggle('#tCaps','caps');toggle('#tCoords','coords');toggle('#tDots','dots');
  $('#editText').onclick=()=>{openTab('text');$('#title').focus();$('#title').select()};

  /* header */
  $('#undo').onclick=()=>step(-1);$('#redo').onclick=()=>step(1);
  addEventListener('keydown',e=>{if(!(e.metaKey||e.ctrlKey)||e.altKey)return;const k=e.key.toLowerCase(),a=document.activeElement;if(a&&a.matches('input:not([type=range]):not([type=checkbox]):not([type=color])'))return;
    if(k==='z'){e.preventDefault();step(e.shiftKey?1:-1)}else if(k==='y'){e.preventDefault();step(1)}});
  $('#reset').onclick=async()=>{if(commitT)commit();const keep=S.exportW;dropPicks();S=defaults();S.exportW=keep;S.src='np';loadPalette();moveMap(S.view);update(false);commit();say('Started over.',{action:['Undo',()=>step(-1)]})};
  const menu=$('#sizeMenu');
  SIZES.forEach(([w,name])=>{const b=el('button',{},`${icon('tick').replace('class="i"','class="i tick"')}<b>${name}</b><span></span>`);b.setAttribute('role','menuitemradio');b.onclick=()=>{S.exportW=w;save();syncUI();sizeMenu(false);$('#sizeBtn').focus()};menu.append(b)});
  syncs.push(()=>{
    if(!sizeInfo(S.exportW).ok)S.exportW=(SIZES.filter(s=>sizeInfo(s[0]).ok).pop()||SIZES[0])[0];
    const cur=sizeInfo(S.exportW);const size=SIZES.find(s=>s[0]===S.exportW)[1];$('#sizeLabel').textContent=innerWidth<=820?size.split(' ')[0]:size;$('#sizeBtn').title=`${cur.W} × ${cur.H} px`;
    SIZES.forEach(([w,,use],i)=>{const n=sizeInfo(w),b=menu.children[i];b.disabled=!n.ok;b.setAttribute('aria-checked',String(w===S.exportW));$('span',b).textContent=`${n.W} × ${n.H} px, `+(n.ok?use?'for '+use:`prints at ${n.print}`:'too large for this device')})});
  $('#sizeBtn').onclick=()=>sizeMenu(menu.hidden);
  $('.sizer').onkeydown=e=>{if(menu.hidden)return;const items=[...menu.children].filter(b=>!b.disabled),i=items.indexOf(document.activeElement);
    if(e.key==='Escape'){sizeMenu(false);$('#sizeBtn').focus()}else if(e.key==='Tab')sizeMenu(false);else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()}};
  $('#dl').onclick=download;$('#retry').onclick=retry;addEventListener('online',()=>{if(mapFailed)retry()});

  new ResizeObserver(fitSoon).observe($('#view'));addEventListener('resize',()=>{fitSoon();syncUI()});
  addEventListener('pagehide',()=>{if(commitT)commit()});
  if(document.fonts){document.fonts.addEventListener('loadingdone',scheduleChrome);document.fonts.ready.then(scheduleChrome)}}
function sizeMenu(open){const m=$('#sizeMenu');if(m.hidden!==open)return;m.hidden=!open;$('#sizeBtn').setAttribute('aria-expanded',String(open));if(open){const c=$('[aria-checked=true]',m);if(c)c.focus()}}

/* ---------------- start ---------------- */
(async function boot(){
  // the starting flag is always at hand, so "start over" works offline
  const np=POPULAR[0],url=dataUri(normalizeSvg(np.svg));SRC.set('np',{id:'np',name:np.name,url,...readColors(await loadImg(url),true)});
  if(!restore()){S.src='np';loadPalette()}
  wire();update(false);commit();startMap()})();
