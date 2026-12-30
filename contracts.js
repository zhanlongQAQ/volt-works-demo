'use strict';
// 试单只读取已获得的发现和本线参数。验收、存档仍由原有 discovery 事件负责。
const Contracts=(()=>{
 const frame=shape=>'<svg class="sample" aria-hidden="true" viewBox="0 0 88 72" stroke-linecap="round" stroke-linejoin="round">'+
  '<rect x="1" y="1" width="86" height="70" rx="13" fill="#133d3c" stroke="#092c2e" stroke-width="2"/>'+shape+'</svg>';
 const bell=frame('<path d="M21 58h46v6H21zM39 14h10v46H39z" fill="#d5a157" stroke="#071f20" stroke-width="2"/>'+
  '<g class="ringer"><circle cx="44" cy="14" r="5" fill="#ffca64"/><path d="M21 47q7-4 7-14a16 16 0 0 1 32 0q0 10 7 14v2H21z" fill="#ef9c45" stroke="#231f1a" stroke-width="2"/><path d="M33 33q0-9 9-10M25 45h38" fill="none" stroke="#ffe29c" stroke-width="3"/><circle cx="44" cy="51" r="5" fill="#ffcc74" stroke="#40281d" stroke-width="2"/></g>'+
  '<path class="live" d="M21 23q-5 8 0 14M15 18q-9 12 0 24M67 23q5 8 0 14M73 18q9 12 0 24" fill="none" stroke="#7dffd0" stroke-width="3"/>');
 const set=frame('<path d="M27 27 12 7" stroke="#d4eddf" stroke-width="3"/><rect x="11" y="20" width="66" height="43" rx="8" fill="#dd8945" stroke="#171e19" stroke-width="3"/>'+
  '<rect x="17" y="26" width="33" height="31" rx="5" fill="#673826"/><path d="M22 33h23m-23 6h23m-23 6h23m-23 6h23" stroke="#dfa95d" stroke-width="3"/>'+
  '<rect x="54" y="28" width="17" height="9" rx="2" fill="#293637"/><circle cx="62" cy="49" r="8" fill="#ffdaa0" stroke="#563f2b" stroke-width="2"/>'+
  '<path class="live" d="M57 33h11M36 13h5l3-6 5 10 4-6 3 2h9" fill="none" stroke="#8fffd6" stroke-width="3"/>');
 function terms(s,key){
  const phone=key==='cell',won=s.discoveries?.includes(key);
  if(phone){
   const fee=BenchSim.pay(s.career.bench)-(won?1:0);
   return fee>99999?'手动每批加 1 币':'手动每批 '+fmt(fee)+' → '+fmt(fee+1)+' 币'
  }
  const dt=Works.stats(s).interval*(won?1.2:1);
  return (s.career.floor?'本线':'建线后')+'来单 '+Number(dt.toFixed(2))+' → '+Number((dt/1.2).toFixed(2))+' 秒/单'
 }
 function card(s,button,key){
  const phone=key==='cell',won=s.discoveries?.includes(key),buyer=Works.eras[phone?0:1].buyer;
  if(button.dataset.trial!==key){
   button.querySelector('svg')?.remove();
   button.insertAdjacentHTML('afterbegin',phone?bell:set);
   button.dataset.trial=key
  }
  button.classList.toggle('learned',won);
  const setText=(tag,t)=>{const el=button.querySelector(tag);if(el.textContent!==t)el.textContent=t};
  setText('b',(won?'✓ 已验收':'试单')+' · '+buyer);
  setText('span',(phone?won?'回路接通，电话铃响':'接通回路，让电话铃响':won?'22.5 V，收音机启动':'串联供电，达到 22.5 V')+'\n'+(won?'':'通过后，')+terms(s,key));
  setText('i',won?'复验 →':'去试验 →')
 }
 function render(s,l,won){
  const main=$('research'),next=$('followOrder');
  next.hidden=!(s.i===0&&(won||s.discoveries?.includes('radio')));
  if(!next.hidden)card(s,next,'radio');
  if(s.i<2)card(s,main,l.id);
  else{
   if(main.dataset.trial){delete main.dataset.trial;main.querySelector('svg')?.remove()}
   put('currentExp',l.year+' 实验　'+l.title);put('currentGift',(won?'✓ 已启用　':'解锁　')+l.tech+' · '+l.bonus);
   put('expAction','去实验 →');main.classList.toggle('learned',won)
  }
 }
 function radioReceipt(s){
  const won=s.discoveries?.includes('radio');
  put('radioDeal',(won?'✓ 海港无线电行已验收 · 远程接单生效':'海港无线电行试单 · 达到 22.5 V 后签约')+'\n'+terms(s,'radio')+'。加速来自供货合同。');
  $('radioDeal').classList.toggle('signed',won)
 }
 return {render,terms,radioReceipt}
})();
