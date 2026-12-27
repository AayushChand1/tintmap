'use strict';
/* Small helpers used everywhere, and the pop-up messages. */

const $=(s,r=document)=>r.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

const icon=(id,style='')=>`<svg class="i" style="${style}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const el=(tag,props={},html)=>{const e=Object.assign(document.createElement(tag),props);if(tag==='button')e.type='button';if(html!=null)e.innerHTML=html;return e};

/* messages */
let toastT=0;
function say(msg,{err=false,action=null}={}){
  const box=$('#toasts');clearTimeout(toastT);box.innerHTML='';if(!msg)return;
  const t=el('div',{className:'toast'+(err?' err':'')});t.append(el('span',{textContent:msg}));
  if(action){const b=el('button',{textContent:action[0]});b.onclick=()=>{box.innerHTML='';action[1]()};t.append(b)}
  box.append(t);toastT=setTimeout(()=>{box.innerHTML=''},err||action?7000:3200)}
async function copyText(t,done){
  try{await navigator.clipboard.writeText(t);say(done)}
  catch(e){const ta=el('textarea',{value:t});ta.style.cssText='position:fixed;opacity:0';document.body.append(ta);ta.select();
    let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();say(ok?done:'Copying is blocked in this browser.',{err:!ok})}}
