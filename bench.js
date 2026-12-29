'use strict';
(()=>{
 const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),menu=$('menu');
 const S=BenchSim,A=BenchArt,key='volt-works.bench.1';
 const preview=new URLSearchParams(location.search).get('preview')==='1';
 const busy=()=>menu.open||$('tree').open;
 let saved=true,profile=S.profile(),tour=false;
 if(!preview)try{profile=S.profile(JSON.parse(localStorage.getItem(key)))}catch{saved=false;profile=S.profile()}
 function save(){
  if(preview)return;
  try{localStorage.setItem(key,JSON.stringify(profile));saved=true}catch{saved=false}
 }
 function syncAudio(){
  $('audio').classList.toggle('mute',profile.muted);
  $('audio').title=profile.muted?'开启音效':'关闭音效';
  $('audio').setAttribute('aria-label',$('audio').title);
 }
 // 旋转声的音高随进度上升，松开立即刹停。
 let ac,motor;
 function soundReady(){
  if(profile.muted)return;
  try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
 }
 function blip(start,stop,t=.1,level=.04,wave='sine',delay=0){
  if(!ac||profile.muted)return;
  const osc=ac.createOscillator(),vol=ac.createGain(),a=ac.currentTime+delay;
  osc.type=wave;osc.frequency.setValueAtTime(start,a);osc.frequency.exponentialRampToValueAtTime(stop,a+t);
  vol.gain.setValueAtTime(level,a);vol.gain.exponentialRampToValueAtTime(.0001,a+t);
  osc.connect(vol).connect(ac.destination);osc.start(a);osc.stop(a+t+.01)
 }
 function drive(p){
  if(!ac||profile.muted)return;
  if(!motor){
   const osc=ac.createOscillator(),vol=ac.createGain(),filter=ac.createBiquadFilter();
   filter.type='lowpass';filter.frequency.value=880;osc.type='sawtooth';
   vol.gain.value=.026;osc.connect(filter).connect(vol).connect(ac.destination);osc.start();motor={osc,vol}
  }
  motor.osc.frequency.setTargetAtTime(108+86*p+Math.sin(v.t*96)*7,ac.currentTime,.013)
 }
 function stopDrive(){
  if(!motor)return;
  motor.vol.gain.setTargetAtTime(.0001,ac.currentTime,.009);
  motor.osc.stop(ac.currentTime+.05);motor=null
 }
 $('audio').onclick=()=>{
  profile.muted=!profile.muted;syncAudio();stopDrive();soundReady();blip(770,970);save()
 };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let L,session,pid=null,pt=null,held=false,keyHold=false,focus=null,last=0,raf=0;
 const v={t:0,idle:0,target:null,spin:0,volts:0,visible:true,tool:{x:0,y:0},effects:[],notice:'',noticeLeft:0,lastGood:-5};
 const aim={x:0,y:0};
 let moveFirst=null;
 function say(t,seconds=1.45){
  v.notice=t;v.noticeLeft=seconds;$('status').textContent=t
 }
 function release(){
  held=keyHold=false;pid=null;v.target=null;moveFirst=null;stopDrive()
 }
 function home(){
  v.tool.x=aim.x=L.w*.57;v.tool.y=aim.y=L.cy+L.bw*.175;
  pt=null;focus=null;v.visible=true
 }
 function size(){
  release();L=A.resize(canvas,innerWidth,Math.max(1,innerHeight-$('rail').offsetHeight));home();
  if(session){
   v.arm=null;
   // 调整可见间隔时锚定当前最靠右的未交付件，已经进站的货物不能重叠。
   let pivot=session.units.findIndex(b=>S.active(b)&&b.x>.08);
   if(pivot<0)pivot=0;
   const list=session.units;
   if(session.phase==='ready')list[pivot].x=.505;
   for(let i=0;i<list.length;i++)list[i].x=list[pivot].x+(pivot-i)*L.gap;
   v.effects=[];A.draw(session,v)
  }
 }
 function rail(){
  $('balance').textContent=profile.bank.toLocaleString('zh-CN')+' 币';
  $('stop').disabled=session.phase!=='run';
  $('brand').textContent=tour?'演示 ×4':preview?'快速试玩':'百年电池厂'
 }
 function start(){
  release();session=S.create(profile,L.gap);last=performance.now();home();
  v.volts=0;v.notice='';v.noticeLeft=0;v.effects=[];v.lastGood=-5;v.idle=0;
  v.tour=tour;v.arm=null;rail();
  $('status').textContent=profile.levels[6]?'自动装配中':'按住接线柱拧紧，首盒不计时';
  kick()
 }
 function points(){
  const list=[];
  for(const b of session.units){
   if(!S.active(b))continue;
   if(session.phase==='ready'&&b.x*L.w-L.bw*.31<L.side&&b.n!==0)continue;
   for(let k=0;k<2;k++){
    if(b.progress[k]>=1)continue;
    const p=A.point(b,k);
    if(p.x>L.side-2&&p.x<L.w-L.side+2)list.push({b,k,...p})
   }
  }
  return list
 }
 function nearest(){
  if(!pt)return null;
  const reach=Math.max(L.bw*.143,pt.touch?24/L.scale:0)+[0,16,28,33][profile.levels[1]];
  const r=Math.min(reach,L.bw*.262);
  let min=r,hit=null;
  for(const a of points()){
   const d=Math.hypot(a.x-pt.x,a.y-pt.y);
   if(d<min){min=d;hit=a}
  }
  return hit
 }
 function attach(a){
  if(!a)return;
  v.target={...a,ax:pt?.x||0,ay:pt?.y||0};
  v.idle=0
 }
 function pos(e){
  const b=canvas.getBoundingClientRect();
  return {x:(e.clientX-b.left)*L.w/b.width,y:(e.clientY-b.top)*L.h/b.height,touch:e.pointerType!=='mouse'}
 }
 function move(e){
  if(busy()||tour||e.isPrimary===false||(pid!==null&&pid!==e.pointerId)||keyHold)return;
  pt=pos(e);focus=null;v.visible=true;
  if(!held&&Math.abs(pt.y-L.cy)>L.bh*.65){home();return}
  if(moveFirst&&Math.hypot(moveFirst.x-pt.x,moveFirst.y-pt.y)>L.bw*.12)moveFirst=null;
  if(v.target){
   const a=v.target,q=A.point(a.b,a.k);
   const moving=Math.hypot(pt.x-a.ax,pt.y-a.ay);
   if(moving>Math.max(23,L.bw*.1)&&Math.hypot(q.x-pt.x,q.y-pt.y)>L.bw*.205+profile.levels[1]*7){
    v.target=null;stopDrive()
   }
  }
  if(held&&!v.target&&!moveFirst)attach(nearest());
  aim.x=pt.x;aim.y=pt.y;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(busy()||tour||session.phase==='done'||e.button!==0||!e.isPrimary||pid!==null||keyHold)return;
  e.preventDefault();soundReady();canvas.focus({preventScroll:true});pid=e.pointerId;held=true;moveFirst=null;
  try{canvas.setPointerCapture(pid)}catch{}
  move(e);
  if(!v.target&&session.phase==='ready')$('status').textContent='先拧中间这盒的两个接线柱'
 });
 canvas.addEventListener('pointermove',move);
 for(const evt of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(evt,e=>{
  if(pid!==e.pointerId)return;
  const a=v.target;
  if(a&&a.b.progress[a.k]<.99&&session.phase==='ready')$('status').textContent='继续按住，等绿色对勾出现';
  release()
 });
 canvas.addEventListener('pointerleave',()=>{if(!held&&!keyHold)home()});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 function choose(dir=0){
  const list=points().sort((a,b)=>a.x-b.x);
  if(!list.length){focus=null;return}
  const i=list.findIndex(a=>a.b===focus?.b&&a.k===focus.k);
  focus=i===-1?list[Math.max(0,list.length-2)]:list[(i+dir+list.length)%list.length];
 }
 document.addEventListener('keydown',e=>{
  if(busy()||e.repeat)return;
  if(e.key==='Escape'||e.key.toLowerCase()==='p'){e.preventDefault();pause();return}
  if(tour||pid!==null||e.target.tagName==='BUTTON')return;
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();release();choose(e.key==='ArrowRight'?1:-1)
  }
  if(e.code==='Space'||e.key==='Enter'){
   e.preventDefault();soundReady();choose();keyHold=true;attach(focus)
  }
 });
 document.addEventListener('keyup',e=>{if((e.code==='Space'||e.key==='Enter')&&keyHold)release()});
 function burst(x,y,paid){
  for(let i=0;i<(reduced?0:paid?15:8);i++){
   const a=i*2.4,b=80+Math.random()*190;
   v.effects.push({x,y,dx:Math.cos(a)*b,dy:Math.sin(a)*b-70,life:.18+Math.random()*.18,size:2+Math.random()*3,col:i%3?'#ffde78':'#edfff6'})
  }
 }
 function paid(b){
  v.lastGood=v.t;blip(1220,1690,.14,.055,'sine',.04);
  const x=S.clamp(b.x*L.w,L.side+70,L.w-L.side-70);
  v.effects.push({x,y:L.cy-L.bw*.19,dx:0,dy:-84,label:'+'+b.value+' 币',life:1.02});
  if(session.good===1)rail();
  say(session.good===1?'开工！跟上下一盒':session.streak%4===0&&session.streak<=12?'连交 '+session.streak+' 盒，工钱上涨！':'合格 · 已交 '+session.good+' 盒',1.4)
 }
 function assist(dt){
  if(!tour&&!(profile.levels[4]&&session.phase==='run'))return;
  const a=points().find(q=>(tour||profile.levels[6]||!q.k)&&!(v.target?.b===q.b&&v.target.k===q.k));
  const robotic=profile.levels[6]||!tour;
  if(robotic){
   const x=a?a.x:L.side+L.bw*.4,y=a?a.y:L.cy-L.bh*.34;
   v.arm??={x,y};
   const fraction=reduced?1:1-Math.exp(-28*dt);
   v.arm.x+=(x-v.arm.x)*fraction;v.arm.y+=(y-v.arm.y)*fraction;
   v.arm.turning=!!a&&Math.hypot(v.arm.x-x,v.arm.y-y)<L.bw*.04;
   if(!v.arm.turning)return
  }else if(a){aim.x=a.x;aim.y=a.y;v.spin+=dt*34}
  if(!a)return;
  const step=S.turn(session,a.b,a.k,dt,robotic);
  if(step)burst(a.x,a.y,step==='paid');
  if(step==='paid')paid(a.b)
 }
 function tick(dt){
  v.t+=dt;v.idle+=dt;
  if((v.noticeLeft-=dt)<=0)v.notice='';
  const event=S.step(session,dt,L.gap,L.exit);
  if(event==='end'){settle();return}
  if(event==='miss'){
   say('漏过一盒，连击中断',1.2);blip(189,95,.12,.04,'triangle');
   v.effects.push({x:L.w-L.side-80,y:L.cy,dy:-80,dx:0,label:'漏件',life:.95,bad:true})
  }
  if(focus&&(!S.active(focus.b)||focus.b.progress[focus.k]>=1))focus=null;
  if(v.target&&!S.active(v.target.b))release();
  if(!v.target&&held&&!moveFirst)attach(nearest());
  if(v.target){
   const a=v.target,p=A.point(a.b,a.k);
   aim.x=p.x;aim.y=p.y;
   v.spin+=dt*34;v.idle=0;drive(a.b.progress[a.k]);
   const step=S.turn(session,a.b,a.k,dt);
   if(step){
    burst(p.x,p.y,step==='paid');blip(670,177,.068,.065,'triangle');
    stopDrive();v.target=null;moveFirst=pt;
    if(step==='paid')paid(a.b);
    else{
     $('status').textContent='已拧紧一颗，移到另一颗';
     if(profile.levels[1]===3&&(held||keyHold))attach({b:a.b,k:1-a.k})
    }
   }
  }else if(focus){
   const p=A.point(focus.b,focus.k);aim.x=p.x;aim.y=p.y
  }
  assist(dt);
  v.visible=!profile.levels[6]||!!v.target||!!pt||!!focus;
  const fraction=v.target||reduced?1:1-Math.exp(-40*dt);
  v.tool.x+=(aim.x-v.tool.x)*fraction;v.tool.y+=(aim.y-v.tool.y)*fraction;
  v.volts+=((v.t-v.lastGood<1.23?1.5:0)-v.volts)*(1-Math.exp(-10*dt));
  for(const fx of v.effects){fx.life-=dt;fx.x+=fx.dx*dt;fx.y+=fx.dy*dt;if(!fx.label)fx.dy+=410*dt}
  v.effects=v.effects.filter(a=>a.life>0)
 }
 function loop(now){
  raf=0;
  if(document.hidden||busy()||session.phase==='done')return;
  const dt=Math.max(0,(now-last)/1000);
  if(dt<.012||(!held&&!keyHold&&session.phase==='ready'&&dt<.028)){kick();return}
  last=now;
  if(dt>1.3&&session.phase==='run'){pause();return}
  for(let i=0;i<(tour?4:1)&&!busy();i++)tick(Math.min(dt,.35));
  A.draw(session,v);kick()
 }
 function kick(){if(!raf&&!document.hidden&&!busy()&&session.phase!=='done')raf=requestAnimationFrame(loop)}
 function settle(){
  release();tour=false;v.tour=false;v.arm=null;save();rail();
  blip(500,240,.3);A.draw(session,v);BenchTree.open()
 }
 $('stop').onclick=()=>{if(!busy()&&S.finish(session))settle()};
 $('treeBtn').onclick=()=>{release();BenchTree.open()};
 function openMenu(){
  $('day').textContent='第 '+profile.day+' 班';
  $('heading').textContent='工位已暂停';
  $('note').textContent=preview?'快速试玩，不会覆盖正式进度。':saved?'工位单独存档，工钱在收工时保存。':'此浏览器限制存储，进度仅在本页有效。';
  $('resume').textContent='继续操作';
  $('content').innerHTML='<p>按住螺丝约 <b>'+S.duration(profile)+' 秒</b>，看到绿勾就移到另一颗。两端都拧好，每盒赚 <b>'+S.pay(profile)+' 币</b>。每连交 4 盒加 1 币，最多加 3 币。</p>'+
   '<p>'+(profile.levels[6]?'机械臂自动开工，抢先拧好最后一颗额外赚 5 币。':'首盒不计时。')+'每班 '+session.period+' 秒，可以提前收工。工钱能用来升级工具、延长工时。</p>'+
   '<p>用方向键选螺丝，按住空格拧紧，按 P 暂停。</p>'+
   '<small>订单来自 1896 年的电话局。1.5 V 是这款碳锌干电池的标称电压，表针只演示合格信号。</small>';
  menu.showModal();$('resume').focus({preventScroll:true})
 }
 function pause(){
  if(busy()||session.phase==='done')return;
  release();openMenu()
 }
 function resume(){
  menu.close();canvas.focus({preventScroll:true});last=performance.now();
  if(session.phase==='done')start();else kick()
 }
 $('resume').onclick=resume;$('pause').onclick=pause;
 menu.oncancel=e=>{e.preventDefault();if(session.phase!=='done')resume()};
 menu.onkeydown=e=>{if(!e.repeat&&e.key.toLowerCase()==='p'){e.stopPropagation();resume()}};
 $('full').hidden=!document.fullscreenEnabled;
 $('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('full').textContent='当前窗口不支持全屏';$('full').disabled=true}
 };
 document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'退出全屏':'全屏操作'});
 function away(){if(session.phase==='run'||v.target)pause();release()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else{last=performance.now();kick()}});
 window.addEventListener('blur',away);
 window.addEventListener('resize',size);
 window.addEventListener('pagehide',away);
 syncAudio();size();start();
 BenchTree.init({
  preview,getState:()=>({p:profile,s:session}),saved:()=>saved,
  purchased(){
   if(session.phase==='ready')session.seconds=session.period=S.period(profile);
   save();rail();soundReady();blip(580,1080,.16)
  },
  close(demo){
   $('tree').close();
   if(demo||session.phase==='done'||(session.phase==='ready'&&profile.levels[6])){
    tour=preview&&demo;start()
   }else{last=performance.now();kick()}
   canvas.focus({preventScroll:true})
  },
  preset(i){
   tour=false;
   profile=S.profile({bank:5000,day:[1,4,9][i],levels:[[],[2,2,2,2],S.max][i],muted:profile.muted});
   start();session.phase='ready';rail()
  }
 });
 if(preview){
  $('tryBtn').href='./index.html?preview=1';$('tryBtn').textContent='六代工厂';
  document.querySelector('#menu .bottom a').href=$('tryBtn').href;
  BenchTree.preset(1)
 }
})();
