'use strict';
(()=>{
 const book=$('book'),toast=$('museumNotice');
 const topics=['silver','radio'];
 let timer;
 function update(){
  const list=s.discoveries||[];
  put('fieldbook','研发室　'+list.length+'/2');
  for(const b of document.querySelectorAll('button[data-room]'))b.classList.toggle('found',list.includes(b.dataset.room));
 }
 function show(name,tree=false,quickStart=false){
  if(book.open)book.close();
  if(modal.open)modal.close();
  if(document.body.dataset.room==='bench')Bay.leave();
  const work=name==='bench',home=name==='factory';
  $('plantCSS').media=home?'all':'not all';
  $('benchCSS').media=$('treeCSS').media=work?'all':'not all';
  document.body.dataset.room=name;
  $('bay').hidden=!work;$('plant').hidden=!home;
  $('lab').hidden=name!=='silver';$('radioLab').hidden=name!=='radio';
  put('homeBtn',home?'厂区总览':'← 返回厂区');
  put('crumb',home?'厂区总览':name==='silver'?'／　研发室　／　腕表':'／　研发室　／　收音机');
  $('previewLink').hidden=!home;
  if(home)draw();
  if(work)Bay.enter(tree,quickStart);
  last=performance.now();toast.hidden=true;
  window.scrollTo(0,0);
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))
 }
 function openRoom(name,tree=false){
  if(name==='bench'&&s.finished)return ledger();
  if(name==='factory'&&history.state?.child){
   show('factory');history.back();return
  }
  if(document.body.dataset.room==='factory'&&name!=='factory'){
   try{history.pushState({room:name,child:true},'','#'+name)}catch{}
  }else{
   try{history.replaceState({room:name,child:name!=='factory'},'',name==='factory'?'#home':'#'+name)}catch{}
  }
  show(name,tree)
 }
 window.leaveWork=()=>openRoom('factory');
 window.openRoom=openRoom;
 $('benchLink').onclick=()=>openRoom('bench');
 $('upLink').onclick=()=>openRoom('bench',true);
 window.addEventListener('popstate',e=>{
  const room=e.state?.room;
  show(['bench','silver','radio'].includes(room)?room:'factory')
 });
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
  toast.textContent=e.detail==='silver'?'发现电极反应　·　机器人装配速度 +15%':'发现串联规律　·　工厂来单速度 +20%';
  toast.hidden=false;
  clearTimeout(timer);
  timer=setTimeout(()=>toast.hidden=true,4400);
 });
 update();
 const params=new URLSearchParams(location.search);
 const direct=params.has('work')&&location.hash!=='#home';
 const name=location.hash.slice(1);
 const first=['silver','radio','bench'].includes(name)?name:direct?'bench':'factory';
 if(history.state?.room!==first)try{
  history.replaceState({room:'factory'},'','#home');
  if(first!=='factory')history.pushState({room:first,child:true},'','#'+first)
 }catch{}
 if(first==='bench'&&!s.finished)show('bench',false,direct&&previewFactory);
 else show(first==='bench'?'factory':first);
})();
