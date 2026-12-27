'use strict';

/* ---------------- place search ----------------
   Suggestions come from Photon, which is built for type-ahead. Nominatim's rules
   forbid type-ahead, so it is only asked when you press Enter and Photon is down. */
let hits=[],active=-1,searchT=0,searchCtl=null;
const box=()=>$('#results');
function closeSearch(){clearTimeout(searchT);if(searchCtl)searchCtl.abort();box().hidden=true;hits=[];active=-1;$('#q').setAttribute('aria-expanded','false');$('#q').removeAttribute('aria-activedescendant')}
function showNote(t){box().innerHTML='';box().append(el('p',{textContent:t}));box().hidden=false;hits=[];active=-1;$('#q').setAttribute('aria-expanded','true');$('#q').removeAttribute('aria-activedescendant')}
function showHits(list){
  $('#q').dataset.for=$('#q').value.trim();
  hits=list;box().innerHTML='';box().hidden=false;$('#q').setAttribute('aria-expanded','true');
  list.forEach((h,i)=>{const o=el('div',{id:'hit-'+i});o.setAttribute('role','option');o.append(el('b',{textContent:h.name}),el('span',{textContent:h.detail}));
    o.onpointermove=()=>mark(i);o.onclick=()=>choose(h);box().append(o)});mark(0)}
function mark(i){active=i;[...box().children].forEach((o,j)=>o.setAttribute('aria-selected',String(j===i)));$('#q').setAttribute('aria-activedescendant','hit-'+i);const o=box().children[i];if(o)o.scrollIntoView({block:'nearest'})}
function parseCoords(t){const m=t.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*°?\s*([NS])?\s*[,;/\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])?\s*$/i);if(!m)return null;
  const lat=+m[1]*(/s/i.test(m[2]||'')?-1:1),lng=+m[3]*(/w/i.test(m[4]||'')?-1:1);return Math.abs(lat)<=85&&Math.abs(lng)<=180?{lat,lng}:null}
function fromPhoton(f){const p=f.properties,[lng,lat]=f.geometry.coordinates,street=[p.housenumber,p.street].filter(Boolean).join(' ');
  const name=p.name||street||p.city||p.country||'Place',detail=[...new Set([p.name&&street,p.district,p.city,p.county,p.state,p.country])].filter(v=>v&&v!==name);
  const e=p.extent;return{name,country:p.country&&p.country!==name?p.country:'',detail:detail.join(', ')||(p.osm_value||'').replace(/_/g,' '),lat,lng,cc:(p.countrycode||'').toLowerCase(),type:p.osm_key==='place'&&/^(city|town)$/.test(p.osm_value)?'city':p.type,bounds:e&&[[e[0],e[3]],[e[2],e[1]]]}}
const SHORT={us:'United States',usa:'United States',uk:'United Kingdom',uae:'United Arab Emirates',nyc:'New York City',la:'Los Angeles',sf:'San Francisco'};
// countries whose far-off islands stretch their bounds across the globe: zoom to the mainland instead
const MAINLAND={FR:5.2,US:3.6,RU:2.6,CA:3,NL:7,NZ:5,NO:4.3,CL:3.9,AU:3.8,PT:6.6,ES:5.6,EC:6.2,ZA:5};
async function search(typed,enter){
  const text=SHORT[typed.toLowerCase()]||typed;
  $('#q').dataset.for='';
  clearTimeout(searchT);if(searchCtl)searchCtl.abort();
  const xy=parseCoords(text);if(xy){showHits([{...xy,name:`${xy.lat}, ${xy.lng}`,detail:'Go to these coordinates',type:'xy'}]);return}
  const ctl=searchCtl=new AbortController(),timer=setTimeout(()=>ctl.abort('slow'),20000),slow=setTimeout(()=>{if(ctl===searchCtl&&!hits.length&&!box().hidden)showNote('Still searching. Your connection seems slow.')},4000);
  if(!hits.length)showNote('Searching…');
  const none=()=>showNote(`No places match “${text}”. Check the spelling, or add the country.`);
  try{
    const r=await fetch('https://photon.komoot.io/api/?limit=7&lang=en&q='+encodeURIComponent(text),{signal:ctl.signal});if(!r.ok)throw new Error('http');
    const seen=new Set(),list=(await r.json()).features.map(fromPhoton).filter(h=>{const k=h.name+'|'+h.detail;return!seen.has(k)&&seen.add(k)});
    if(ctl!==searchCtl)return;list.length?showHits(list):none();
  }catch(e){
    if(ctl!==searchCtl||(ctl.signal.aborted&&ctl.signal.reason!=='slow'))return;
    if(!enter){showNote('Suggestions aren’t available right now. Press Enter to search.');return}
    try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=7&addressdetails=1&accept-language=en&q='+encodeURIComponent(text));if(!r.ok)throw new Error('http');const j=await r.json();
      if(ctl!==searchCtl)return;
      j.length?showHits(j.map(x=>{const b=(x.boundingbox||[]).map(Number),name=x.name||x.display_name.split(',')[0],rank=+x.place_rank,c=(x.address||{}).country||'';
        return{name,country:c===name?'':c,cc:(x.address||{}).country_code||'',detail:x.display_name.split(',').slice(1).join(',').trim(),lat:+x.lat,lng:+x.lon,type:rank<=4?'country':rank<=9?'state':rank<=12?'county':rank<=16?'city':rank<26?'district':'house',bounds:b.length===4?[[b[2],b[0]],[b[3],b[1]]]:null}})):none();
    }catch(_){if(ctl===searchCtl)showNote('Search can’t be reached. Check your connection, or clear the box to pick a popular place.')}
  }finally{clearTimeout(timer);clearTimeout(slow)}}
async function choose(h){
  closeSearch();$('#q').value='';popular(false);$('#q').blur();
  let zoom=13;
  const home=S.side,live=M[home];
  if(h.bounds&&live){try{const c=live.map.cameraForBounds(h.bounds,{padding:50});if(c)zoom=c.zoom}catch(e){}}
  const lim={country:[2.4,9],state:[4,11],county:[7,12],city:[10.6,13.5],district:[11.5,15],locality:[12,15.5],street:[14,16],house:[12.5,16.2]}[h.type]||[12.5,15.5];
  if(!h.bounds)zoom=h.type==='city'?12.2:h.type==='xy'?13:lim[1]-.5;
  zoom=Math.round(clamp(zoom,...lim)*20)/20;
  if(h.type==='country'&&MAINLAND[h.cc.toUpperCase()])zoom=MAINLAND[h.cc.toUpperCase()];
  const{lat,lng}=h;
  const place={name:h.name.slice(0,60),country:h.country||'',cc:h.cc||'',lat,lng,zoom};
  if(h.type==='xy'){place.name='My place';goTo(place,false);const mine=S.place;let known=mine;const now=()=>(getHome(home)||{}).place;
    try{const r=await fetch(`https://photon.komoot.io/reverse?lang=en&lat=${lat}&lon=${lng}`,{signal:AbortSignal.timeout?AbortSignal.timeout(5000):undefined}),p=((await r.json()).features[0]||{}).properties;
      if(p&&now()===mine){known=getHome(home).place={...mine,name:p.city||p.district||p.county||p.name||'My place',country:p.country||'',cc:(p.countrycode||'').toLowerCase()};if(S.autoText)placeText();update();commit()}}catch(e){/* the title can be typed by hand */}
    if(now()===known)followPlace(home);return}
  goTo(place)}
const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
const autoTitle=()=>S.two?order().map(i=>cut(getHome(i).place.name,28)).join(' → '):S.place.name;
const autoSub=()=>S.two?[...new Set(order().map(i=>getHome(i).place.country||countryOf(getHome(i).place)).filter(Boolean))].join(' & '):S.place.country;
const countryOf=p=>p.cc?countryName(p.cc):'';
const isAuto=()=>S.title===autoTitle()&&S.subtitle===autoSub();
function placeText(){S.title=autoTitle();S.subtitle=autoSub();S.autoText=true}
function goTo(p,follow=true){
  S.place={...p};moveMap({lat:p.lat,lng:p.lng,zoom:p.zoom,bearing:0});
  if(S.autoText)placeText();
  update();commit();if(follow)followPlace()}
const flagOf=p=>p.cc&&ALL.find(f=>f.key===p.cc)||null;
/* colors follow the place's country, but an image or title the user made is only replaced if they say so */
function followPlace(home=S.side){
  ++pickSeq[home];const h=getHome(home),f=flagOf(h.place),logo=h.src.startsWith('up-'),text=!S.autoText,offer=f&&logo;
  if(f&&!logo&&h.src!==f.key)useTemplate(f,{quiet:text,after:hist[at],home});
  if(!text&&!offer)return;
  const short=cut(autoTitle(),S.two?34:22);
  say(text&&offer?'Your title and image were kept.':text?'Your own title was kept.':'Your image’s colors were kept.',
    {action:[text&&offer?'Use title and flag':text?`Use “${short}”`:`Use the ${f.name} flag`,()=>{if(text)placeText();if(offer)useTemplate(f,{home});update()}]})}
