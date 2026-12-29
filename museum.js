'use strict';
(()=>{
 const book=$('book'),toast=$('museumNotice');
 const topics=['silver','radio'];
 let timer;
 function update(){
  const list=s.discoveries||[];
  put('fieldbook','发现 '+list.length+'/2');
  for(const b of document.querySelectorAll('button[data-room]'))b.classList.toggle('found',list.includes(b.dataset.room));
 }
 function openRoom(name){
  if(book.open)book.close();
  if(modal.open)modal.close();
  $('plantCSS').media=name==='factory'?'all':'not all';
  document.body.dataset.room=name;
  $('plant').hidden=name!=='factory';
  $('lab').hidden=name!=='silver';
  $('radioLab').hidden=name!=='radio';
  for(const b of document.querySelectorAll('#museumNav [data-room]'))b.setAttribute('aria-pressed',String(b.dataset.room===name));
  if(name==='factory')draw();
  toast.hidden=true;
  window.scrollTo(0,0);
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 }
 window.voltMute=()=>s.muted;
 for(const b of document.querySelectorAll('button[data-room]'))b.addEventListener('click',()=>openRoom(b.dataset.room));
 $('fieldbook').onclick=()=>{update();book.showModal()};
 $('bookClose').onclick=()=>book.close();
 book.addEventListener('close',()=>{last=performance.now()});
 window.addEventListener('factoryready',update);
 window.addEventListener('factory',()=>openRoom('factory'));
 window.addEventListener('discovery',e=>{
  if(!topics.includes(e.detail)||!Works.discover(s,e.detail))return;
  update();save();
  toast.textContent=e.detail==='silver'?'发现电极反应　·　解锁自动生产，装配速度 +15%':'发现串联规律　·　工厂来单速度 +20%';
  toast.hidden=false;
  clearTimeout(timer);
  timer=setTimeout(()=>toast.hidden=true,4400);
 });
 update();openRoom('factory');
})();
