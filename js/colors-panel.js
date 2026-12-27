'use strict';
/* The Colors tab: palette rows, shades, flags and sample logos. */

function buildColors(){
  const ROLE=[['Base','Ground and text'],['Water','Water, streets'],['Accent','Highways, parks']];
  const parse=v=>{const m=v.trim().replace(/^#/,'');return/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(m)?rgb2hex(...hex2rgb(m)):null};
  ROLE.forEach(([name,what],i)=>{
    const r=el('div',{className:'color'},`<div class="well"><input type="color" aria-label="${name} color">${icon('pen')}</div><div><b>${name}</b><small>${what}</small><small class="note2"></small></div>
      <input class="field hex" type="text" maxlength="7" spellcheck="false" autocomplete="off" aria-label="${name} color code">
      <div class="move"><button type="button" aria-label="Move ${name} color up" title="Move up">${icon('up')}</button><button type="button" aria-label="Move ${name} color down" title="Move down">${icon('chev')}</button></div>`);
    const well=$('.well',r),pick=$('.well input',r),hex=$('.hex',r),[up,down]=r.querySelectorAll('.move button');
    const set=h=>{S.palette[i]=h;S.derived[i]=false;S.custom[i]=true;update()};
    pick.oninput=()=>set(pick.value);
    hex.oninput=()=>{const h=hex.value.replace('#','').length===6&&parse(hex.value);hex.setAttribute('aria-invalid',String(!/^#?[0-9a-f]{0,6}$/i.test(hex.value.trim())));if(h)set(h)};
    hex.onchange=()=>{const h=parse(hex.value);hex.setAttribute('aria-invalid','false');if(!h)say('Use a color code like #DC143C.',{err:true});else if(h!==S.palette[i])set(h);hex.value=S.palette[i].toUpperCase()};
    hex.onkeydown=e=>{if(e.key==='Enter')hex.blur()};
    const swap=j=>{const o=[0,1,2];o[i]=j;o[j]=i;reorder(o)};up.disabled=i===0;down.disabled=i===2;up.onclick=()=>swap(i-1);down.onclick=()=>swap(i+1);
    $('#colors').append(r);
    syncs.push(()=>{const h=S.palette[i];well.style.background=h;$('svg',well).style.color=bestOn(h,'#ffffff','#111111');pick.value=h;
      if(document.activeElement!==hex)hex.value=h.toUpperCase();
      $('.note2',r).textContent=S.custom[i]?'Your color':S.shares[i]!=null?(S.shares[i]<.01?'Under 1':Math.round(S.shares[i]*100))+'% of the image':'Shade made to match'})});
  // alternating these two swaps walks through all six orders before repeating
  let flip=false;$('#shuffle').onclick=()=>{flip=!flip;reorder(flip?[1,0,2]:[0,2,1])};
  $('#resetPal').onclick=()=>{loadPalette();update()};
  $('#copyPal').onclick=()=>{const P=getP();copyText(`Base ${P.A}\nWater ${P.B}\nAccent ${P.C}\nOff-white ${P.offW}\nOff-black ${P.offB}`.toUpperCase(),'Palette copied')};
  let key='';
  syncs.push(()=>{
    const src=SRC.get(S.src);if(src){if($('#srcImg').getAttribute('src')!==src.url)$('#srcImg').src=src.url;$('#srcName').textContent=src.name;$('#bgRow').hidden=!src.inner;$('#bgChip').style.background=src.bg||''}
    $('#ignoreBg').checked=S.ignoreBg;$('#resetPal').disabled=!S.moved&&!S.custom.some(Boolean);
    const k=S.palette.join();if(k===key)return;key=k;
    const known=S.shares.some(v=>v!=null);$('#shareBar').innerHTML='';S.palette.forEach((h,i)=>{const e=el('i');e.style.cssText=`background:${h};flex:${known?S.shares[i]||.0001:1}`;$('#shareBar').append(e)});
    document.querySelectorAll('#mark path').forEach((p,i)=>{if(i<3)p.setAttribute('fill',S.palette[i])});
    const P=getP(),sh=$('#shades');sh.innerHTML='';
    const row=(n,list)=>{const d=el('div');d.append(el('span',{textContent:n}));list.forEach(c=>{const b=el('button',{title:c.toUpperCase()});b.setAttribute('aria-label',`Copy ${n} shade ${c}`);b.style.background=c;b.onclick=()=>copyText(c.toUpperCase(),c.toUpperCase()+' copied');d.append(b)});sh.append(d)};
    [['Base',P.A],['Water',P.B],['Accent',P.C]].forEach(([n,c])=>row(n,[.25,.4,.55,.7,.85].map(L=>tone(c,L))));row('Neutrals',[P.offW,P.offB])});
  $('#useFlag').onclick=()=>useTemplate(flagOf(S.place));
  syncs.push(()=>{const f=flagOf(S.place);$('#useFlag').hidden=!f||S.src===f.key;if(f)$('#useFlag').textContent=`Use the ${f.name} flag`});
  $('#ignoreBg').onchange=e=>{S.ignoreBg=e.target.checked;loadPalette();update()}}

let tplTab='flags',showAll=false;
function buildTemplates(){
  const seg=$('#segTpl');[['Flags','flags'],['Sample logos','logos']].forEach(([l,v])=>{const b=el('button',{textContent:l});b.dataset.v=v;b.onclick=()=>{tplTab=v;paint()};seg.append(b)});
  const mark=()=>document.querySelectorAll('#tpl .tile').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===S.src)));
  const paint=()=>{
    const flags=tplTab==='flags',q=fold($('#flagQ').value.trim()),grid=$('#tpl');
    [...seg.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===tplTab)));
    $('#flagQ').hidden=!flags;$('#flagAll').hidden=!flags||!!q;$('#flagAll').textContent=showAll?'Show fewer':`Show all ${ALL.length} flags`;
    grid.innerHTML='';grid.classList.toggle('long',flags&&(showAll||!!q));
    let list=flags?POPULAR:LOGOS;
    if(flags&&q){const words=c=>fold(c.name)+' '+(ALIASES[c.key]||''),rank=c=>fold(c.name).startsWith(q)?0:words(c).split(/[\s-]+/).some(w=>w.startsWith(q))?1:2;
      list=ALL.filter(c=>words(c).includes(q)||c.key===q).sort((a,b)=>rank(a)-rank(b))}
    else if(flags&&showAll)list=ALL;
    list.forEach(t=>{const b=el('button',{className:'tile pick',title:t.name});b.dataset.key=t.key;const im=el('img',{alt:'',loading:'lazy',decoding:'async'});im.src=t.svg?dataUri(normalizeSvg(t.svg)):FLAG_CDN+t.key+'.svg';b.append(im,el('span',{textContent:t.name}));b.onclick=()=>useTemplate(t);grid.append(b)});
    if(!list.length)grid.append(el('p',{className:'none',textContent:'No flag matches that name. You can upload one instead.'}));mark()};
  $('#flagQ').oninput=paint;$('#flagAll').onclick=()=>{showAll=!showAll;paint()};paint();syncs.push(mark)}

function thumb(R){
  return`<svg class="art" viewBox="0 0 64 76" aria-hidden="true"><rect width="64" height="76" fill="${R.bg}"/><path d="M0 54C14 46 24 60 40 52S58 46 64 50V76H0Z" fill="${R.water}"/><rect x="38" y="8" width="20" height="17" rx="3" fill="${R.park}"/><rect x="6" y="26" width="14" height="10" fill="${R.building}" stroke="${R.buildingLine}" stroke-width=".6"/><g fill="none" stroke-linecap="round"><path d="M0 18H64M30 0V76" stroke="${R.road.minor}" stroke-width="1"/><path d="M0 40L64 30" stroke="${R.road.secondary}" stroke-width="1.8"/><path d="M-4 70L68 6" stroke="${R.road.primary}" stroke-width="2.4"/><path d="M12 0C20 30 18 50 26 76" stroke="${R.road.motorway}" stroke-width="3"/></g></svg>`}
