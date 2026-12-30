'use strict';
(()=>{
 const book=$('book'),toast=$('museumNotice');
 const topics=Works.lessons.map(l=>l.id);
 for(const l of Works.lessons){
  const b=document.createElement('button');
  b.className='mission';b.dataset.room=l.id;
  b.innerHTML='<div class="yearTag">'+l.year+'</div><div><b>'+l.device+'　·　'+l.theme+'</b><span>'+l.tech+'　'+l.bonus+'</span></div><i></i>';
  $('experiments').append(b)
 }
 let timer;
 function update(){
  const list=s.discoveries||[];
  const progress=list.length+'/'+topics.length;
  put('fieldbook','研发室　'+progress);
  put('bookSummary',(previewFactory?'试玩 · 不存档　':'')+'已启用 '+progress+' 项升级。可以任选年代，完成后自动生效。');
  for(const b of $('experiments').children){
   const current=b.dataset.room===topics[s.i];
   b.classList.toggle('recommended',current);
   b.querySelector('i').textContent=list.includes(b.dataset.room)?'✓ 已启用':current?'本年代 →':'去实验 →'
  }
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
  $('lab').hidden=name!=='silver'||!!$('lab').dataset.flat;$('radioLab').hidden=name!=='radio';
  Science.switchTo(name);
  if(name==='radio')Contracts.radioReceipt(s);
  put('homeBtn',home?'厂区总览':'← 返回厂区');
  put('crumb',home?'厂区总览':'／　研发室　／　'+(Works.lesson(name)?.device||'接线'));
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
 $('followOrder').onclick=()=>openRoom('radio');
 $('research').onclick=()=>openRoom(topics[s.i]);
 $('benchLink').onclick=()=>openRoom('bench');
 $('upLink').onclick=()=>openRoom('bench',true);
 window.addEventListener('popstate',e=>{
  const room=e.state?.room;
  show(['bench',...topics].includes(room)?room:'factory')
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
  const l=Works.lesson(e.detail);
  if(e.detail==='radio')Contracts.radioReceipt(s);
  toast.textContent=e.detail==='cell'?'✓ 电话局验收通过 · '+Contracts.terms(s,'cell'):
   e.detail==='radio'?'✓ 收音机验收通过 · '+Contracts.terms(s,'radio'):'✓ 已启用'+l.tech+'　·　'+l.bonus;
  toast.hidden=false;
  clearTimeout(timer);
  timer=setTimeout(()=>toast.hidden=true,4400);
 });
 update();
 const params=new URLSearchParams(location.search);
 const direct=params.has('work')&&location.hash!=='#home';
 const name=location.hash.slice(1);
 const first=['bench',...topics].includes(name)?name:direct?'bench':'factory';
 if(history.state?.room!==first)try{
  history.replaceState({room:'factory'},'','#home');
  if(first!=='factory')history.pushState({room:first,child:true},'','#'+first)
 }catch{}
 if(first==='bench'&&!s.finished)show('bench',false,direct&&previewFactory);
 else show(first==='bench'?'factory':first);
 if(name==='research')$('fieldbook').click();
})();
