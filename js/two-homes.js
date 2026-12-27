'use strict';
/* Two homes: choosing a half, switching the mode, and the cards for each home. */

/* ---------------- two homes ---------------- */
function activate(i){
  if(!S.two||i===S.side)return;
  const a=document.activeElement;if(a&&a.matches('#panel input'))a.blur(); // a half-typed value belongs to the home it was typed for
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

/* the two homes: cards in the panel, small buttons beside the zoom controls */
function buildHomes(){
  const where=n=>S.blend==='down'?['Top','Bottom'][n]:['Left','Right'][n];
  const make=(sel,cls,swap)=>{const box=$(sel);
    const bs=[0,1].map(n=>{const b=el('button',{className:cls},'<img alt=""><span></span>');b.onclick=()=>activate(order()[n]);box.append(b);return b});
    if(swap){const s=el('button',{className:'icon swap',title:'Swap sides'},icon('flip'));s.setAttribute('aria-label','Swap sides');s.onclick=flipHomes;box.append(s)}
    syncs.push(()=>{box.hidden=!S.two;if(!S.two)return;
      order().forEach((i,n)=>{const h=getHome(i),b=bs[n],src=SRC.get(h.src),img=$('img',b),t=$('span',b);b.setAttribute('aria-pressed',String(i===S.side));
        if(src&&img.getAttribute('src')!==src.url)img.src=src.url;
        if(cls){t.innerHTML='';t.append(el('b',{textContent:h.place.name}),el('small',{textContent:[where(n),h.place.country].filter(Boolean).join(', ')}))}
        else{t.textContent=b.title=h.place.name;b.setAttribute('aria-label',`Edit ${h.place.name}`)}})})};
  make('#homesC','pick');make('#homesP','pick',true);make('#sides','');
  syncs.push(()=>{const n=order().indexOf(S.side);
    $('#sidesLine').hidden=$('#blendRow').hidden=!S.two;
    $('#colorsNote').textContent=S.two?'Each half has its own image and colors.':'Your poster uses the three main colors in this image.';
    $('#placeNote').textContent=S.two?'Choose a half, then pick its place and zoom.':'Colors switch to the flag of the country you pick.';
    $('#q').placeholder=S.two?`Place for the ${where(n).toLowerCase()} half`:'City, address or coordinates'})}
