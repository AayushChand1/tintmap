'use strict';

/* ---------------- controls: built once, then kept in step with S ---------------- */
const syncs=[];const syncUI=()=>syncs.forEach(f=>f());
function choices(sel,opts,get,set,make){
  const box=$(sel);opts.forEach(o=>{const b=el('button');if(make)make(b,o);else b.textContent=o[0];b.onclick=()=>{set(o[1]);update()};box.append(b)});
  syncs.push(()=>[...box.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(opts[i][1]===get()))))}
function toggle(sel,key){const i=$(sel);i.onchange=()=>{S[key]=i.checked;update()};syncs.push(()=>{i.checked=S[key]})}
function syncView(){const v=S.view,b=Math.round(v.bearing)||0;
  $('#zoom').value=v.zoom;$('#zoomOut').textContent=$('#zoomOut2').textContent=v.zoom.toFixed(1);
  if(document.activeElement!==$('#rot')||Math.abs($('#rot').value-b)>1)$('#rot').value=b;$('#rotOut').textContent=b+'°';
  $('#needle').style.transform=`rotate(${-v.bearing}deg)`;$('#compass').disabled=Math.abs(v.bearing)<.5;
  const p=S.place;$('#recenter').disabled=Math.abs(v.lat-p.lat)<1e-4&&Math.abs(v.lng-p.lng)<1e-4&&Math.abs(v.zoom-p.zoom)<.03;
  document.querySelectorAll('[data-zoom]').forEach(z=>{z.disabled=+z.dataset.zoom>0?v.zoom>=17.99:v.zoom<=1.51});
  $('#buildNote').textContent=v.zoom<12.6?'Zoom in past 12.5 to see them':'Building outlines'}
