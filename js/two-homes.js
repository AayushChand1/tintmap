'use strict';
/* Two homes: choosing a half, switching the mode, and the cards for each home. */

/* ---------------- two homes ---------------- */
function activate(i){
  if(!S.two||i===S.side)return;
  const a=document.activeElement;if(a&&a.matches('#panel input,#q'))a.blur(); // a half-typed value belongs to the home it was typed for
  swapSide();syncUI();save()}
function setTwo(on){
  if(on===S.two)return;if(commitT)commit();
  const fresh=on&&!S.other;
  if(fresh){const c=CITIES.find(c=>c.name===(S.place.cc==='us'?'Kathmandu':'New York'));S.other=JSON.parse(JSON.stringify({...homeOf(S),place:c,view:{lat:c.lat,lng:c.lng,zoom:c.zoom,bearing:0}}))}
  if(on){S.two=true;swapSide()}else{if(S.side)swapSide();S.two=false;++pickSeq[1]}
  if(S.autoText)placeText();
  update();commit();
  if(fresh)useTemplate(flagOf(S.place),{quiet:true,after:hist[at]});
  if(on)say(fresh?'Now pick your second home.':'Your second home is back.')}
function flipHomes(){S.flip=!S.flip;if(S.autoText)placeText();update()}

/* the two homes: a card for each in the Place panel */
function buildHomes(){
  const where=n=>S.blend==='down'?['Top','Bottom'][n]:['Left','Right'][n];
  const box=$('#homesP');
    const bs=[0,1].map(n=>{const b=el('button',{className:'pick'},'<img alt=""><span></span>');b.onclick=()=>activate(order()[n]);box.append(b);return b});
    const s=el('button',{className:'icon swap',title:'Swap sides'},icon('flip'));s.setAttribute('aria-label','Swap sides');s.onclick=flipHomes;bs[0].after(s);
    syncs.push(()=>{box.hidden=!S.two;if(!S.two)return;
      order().forEach((i,n)=>{const h=getHome(i),b=bs[n],src=SRC.get(h.src),img=$('img',b),t=$('span',b);b.setAttribute('aria-pressed',String(i===S.side));
        if(src&&img.getAttribute('src')!==src.url)img.src=src.url;
        b.title=`Edit ${h.place.name}`;t.innerHTML='';t.append(el('b',{textContent:h.place.name}),el('small',{textContent:where(n)+' half'}))})});
  syncs.push(()=>{const n=order().indexOf(S.side);
    $('#blendRow').hidden=!S.two;$('#where').classList.toggle('two',S.two);
    $('#colorsNote').textContent=S.two?`Flag or logo for ${cut(S.place.name,16)}`:'Flag or logo';
    $('#placeNote').textContent=S.two?`This changes the ${where(n).toLowerCase()} half and its colors.`:'Colors switch to the flag of the country you pick. You can also search by coordinates.';
    $('#q').placeholder=S.two?`Place for the ${where(n).toLowerCase()} half`:'City or address';if(innerWidth<=820)$('#q').placeholder='Find a place'})}
