'use strict';
(()=>{
 const $=id=>document.getElementById(id),canvas=document.querySelector('#desk canvas'),menu=$('menu');
 const S=BenchSim,A=BenchArt,J=Stations,preview=previewFactory;
 let active=false,profile,tour=false,assistEnabled=true;
 const busy=()=>!active||menu.open||$('tree').open;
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
  J.up(session);
  held=keyHold=false;pid=null;v.target=null;moveFirst=null;stopDrive()
 }
 function home(){
  v.tool.x=aim.x=L.w*.57;v.tool.y=aim.y=L.cy+L.bw*.175;
  pt=null;focus=null;v.visible=true
 }
 // 移动端非阻塞样式到达前，溢出的导航可能把 innerWidth 临时撑大。
 // 以根视口为准，在样式生效后按两条工具栏的实际高度复测。
 let lastWidth,lastHeight;
 function size(){
  if(!active)return;
  const root=document.documentElement;
  const width=root.clientWidth||innerWidth;
  const height=Math.max(1,(root.clientHeight||innerHeight)-$('rail').offsetHeight-$('parallel').offsetHeight);
  if(session&&width===lastWidth&&height===lastHeight)return;
  lastWidth=width;lastHeight=height;
  release();L=A.resize(canvas,width,height,s.i);home();
  if(session?.job){v.effects=[];A.draw(session,v);return}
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
 function refreshAssist(){
  const b=$('assistBtn');
  b.hidden=!session.job||tour||profile.levels[1]<3;
  session.guided=assistEnabled;
  b.textContent=assistEnabled?'联动开':'联动关';
  b.setAttribute('aria-pressed',String(assistEnabled));
  b.title=assistEnabled?'关闭辅助，亲手完成每一步':'开启辅助，按住连续操作'
 }
 $('assistBtn').onclick=()=>{
  release();assistEnabled=!assistEnabled;refreshAssist();
  canvas.focus({preventScroll:true})
 };
 function rail(){
  refreshAssist();
  put('balance',short(profile.bank)+' 币');
  $('stop').disabled=session.phase!=='run';
  $('brand').textContent=tour?'自动演示 ×4':(preview?'试玩　':'')+'01　'+eras[s.i].year+' '+J.specs[s.i].name;
  $('stationPick').value=String(s.i)
 }
 function start(){
  release();session=S.create(profile,L.gap);session.botCash=0;session.botLots=0;session.era=s.i;session.qty=stats(s).qty;J.reset(session);last=performance.now();home();
  v.volts=0;v.notice='';v.noticeLeft=0;v.effects=[];v.lastGood=-5;v.idle=0;
  v.tour=tour;v.arm=null;rail();
  const task=J.specs[s.i];
  $('pauseBrand').textContent='百年电池厂　/　'+task.name;
  canvas.setAttribute('aria-label',task.name+'。'+task.hint+'。按住空格辅助操作，P 暂停。');
  $('status').textContent=s.i?task.hint:profile.levels[4]?'按住传送带连续接线':'按住接线柱拧紧，首盒不计时';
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
 function respond(ev){
  const j=session.job;
  if(ev==='pick')blip(390,580,.09,.04,'triangle');
  if(ev==='lock'||ev==='weld'){
   const a=j.i===4?j.path[j.hits-1]:J.tip(session),f=J.frame(L);
   burst(f.x+a.x*f.k,f.y+a.y*f.k,false);
   blip([0,560,1100,380,720,470][j.i]+j.hits*95,ev==='weld'?1260:210,.095,.049,'triangle');
   $('status').textContent=ev==='lock'?J.specs[j.i].success:'焊位 '+j.hits+' / 4';
  }
  if(j.warn)$('status').textContent=j.error
 }
 function move(e){
  if(busy()||tour||e.isPrimary===false||(pid!==null&&pid!==e.pointerId)||keyHold)return;
  pt=pos(e);focus=null;v.visible=true;
  if(session.job){
   if(held)respond(J.move(session,J.local(L,pt)));
   canvas.style.cursor=held?'grabbing':s.i===4?'crosshair':s.i===1?'pointer':'grab';
   return
  }
  if(!held&&Math.abs(pt.y-L.cy)>L.bh*.65){home();return}
  if(moveFirst&&Math.hypot(moveFirst.x-pt.x,moveFirst.y-pt.y)>L.bw*.12)moveFirst=null;
  if(v.target){
   const a=v.target,q=A.point(a.b,a.k);
   const moving=Math.hypot(pt.x-a.ax,pt.y-a.ay);
   if(moving>Math.max(23,L.bw*.1)&&Math.hypot(q.x-pt.x,q.y-pt.y)>L.bw*.205+profile.levels[1]*7){
    v.target=null;stopDrive()
   }
  }
  if(held&&!v.target&&!moveFirst&&!profile.levels[4])attach(nearest());
  aim.x=pt.x;aim.y=pt.y;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(busy()||tour||session.phase==='done'||e.button!==0||!e.isPrimary||pid!==null||keyHold)return;
  e.preventDefault();soundReady();canvas.focus({preventScroll:true});pid=e.pointerId;held=true;moveFirst=null;
  try{canvas.setPointerCapture(pid)}catch{}
  if(session.job){
   pt=pos(e);canvas.style.cursor='grabbing';
   const action=J.down(session,J.local(L,pt));
   if(profile.levels[4]&&session.guided)session.job.warn=0;
   respond(action);
   return
  }
  move(e);
  if(!v.target&&!profile.levels[4]&&session.phase==='ready')$('status').textContent='先拧中间这盒的两个接线柱'
 });
 canvas.addEventListener('pointermove',move);
 for(const evt of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(evt,e=>{
  if(pid!==e.pointerId)return;
  if(session.job){
   if(evt==='pointerup')respond(J.move(session,J.local(L,pos(e))));
   release();canvas.style.cursor='';return
  }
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
  if(e.key==='Escape'){e.preventDefault();window.leaveWork();return}
  if(e.key.toLowerCase()==='p'){e.preventDefault();pause();return}
  if(tour||pid!==null||['BUTTON','SELECT'].includes(e.target.tagName))return;
  if(session.job){
   if(e.code==='Space'||e.key==='Enter'){e.preventDefault();soundReady();keyHold=true}
   return
  }
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();release();choose(e.key==='ArrowRight'?1:-1)
  }
  if(e.code==='Space'||e.key==='Enter'){
   e.preventDefault();soundReady();choose();keyHold=true;if(!profile.levels[4])attach(focus)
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
  const x=S.clamp(b.x*L.w,L.side+90,L.w-L.side-90);
  v.effects.push({x,y:L.cy-L.bw*.19,dx:0,dy:-125,label:(b.qty===3?'×3　':'')+'+'+short(b.value)+' 币',life:profile.levels[4]?.72:1.02});
  if(session.good===b.qty)rail();
  if(session.job){say(J.specs[s.i].success+' · 已交 '+session.good+' 批');return}
  say(session.good===1?'开工！跟上下一盒':session.streak%4===0&&session.streak<=12?'连交 '+session.streak+' 盒，工钱上涨！':'合格 · 已交 '+session.good+' 盒',1.4)
 }
 function robot(dt){
  if(!s.career.floor||s.finished)return;
  const ev=Career.robot(s,dt);
  if(ev){
   session.botCash+=ev.amount;session.botLots++;
   if(session.phase==='run'){
    session.streak++;session.peak=Math.max(session.peak,session.streak)
   }
   $('lineCash').animate?.([{transform:'scale(1.16)',color:'#fff'},{transform:'none'}],{duration:370});
   blip(390,620,.12,.04,'triangle')
  }
 }
 function syncRobot(){
  if(!s.career.floor)return;
  put('balance',short(s.money)+' 币');
  put('lineCash','+'+short(session.botCash)+' 币');
  put('lineOutput','已交 '+session.botLots+' 批');
  const part=s.lot?(s.work<.28?'上料':s.work<.68?'压装':'装箱'):'等订单';
  put('machineState',part+'　'+(s.lot?Math.floor(s.work*100)+'%':''));
  const u=Math.min(1,s.work);
  $('parallel').style.setProperty('--cart',(u<.35?u/.35*.43:u<.62?.43:.43+(u-.62)/.38*.57)*86+'%');
  $('parallel').style.setProperty('--press',u>.35&&u<.62?Math.sin((u-.35)*11.63)*6+'px':'0px');
  $('parallel').classList.toggle('waiting',!s.lot)
 }
 function assist(dt){
  if(!tour&&!profile.levels[4])return;
  if(profile.levels[4]){
   const b=session.units.find(S.active),feed=session.feed;
   if(feed===null||!b||Math.abs(feed-b.x)>.009){v.arm=null;v.target=null;stopDrive();return}
   const q=A.point(b,0);
   v.arm={...q,turning:b.progress[0]<1};
   if(b.progress[0]<1){
    const step=S.turn(session,b,0,dt,true);
    if(step==='paid')paid(b)
   }
   if(b.progress[1]<1&&!v.target)attach({b,k:1});
   return
  }
  const a=points()[0];
  if(!a)return;
  aim.x=a.x;aim.y=a.y;v.spin+=dt*34;
  const step=S.turn(session,a.b,a.k,dt);
  if(step)burst(a.x,a.y,step==='paid');
  if(step==='paid')paid(a.b)
 }
 function tick(dt){
  v.t+=dt;v.idle+=dt;
  if((v.noticeLeft-=dt)<=0)v.notice='';
  robot(session.phase==='run'?Math.min(session.seconds,dt):dt);
  if(session.job){
   if(S.step(session,dt,L.gap,L.exit)==='end'){settle();return}
   const result=J.tick(session,dt,held||keyHold,tour||keyHold);
   if(result==='paid'){
    const b=session.units[0];paid(b);
    if(!profile.levels[4]||!session.guided)keyHold=false;
    burst(L.w/2,L.cy,true)
   }else if(result)respond(result);
   effects(dt);return
  }
  if(profile.levels[4]){
   const x=held&&pt?pt.x:L.w*.60;
   session.feed=(held||tour||keyHold)?S.clamp((x-L.bw*.275)/L.w,(L.side+L.bw*.32)/L.w,L.exit-.02):null;
  }
  if(profile.levels[4]){
   const item=session.units.find(S.active);
   const y=held&&pt?S.clamp(pt.y-L.cy,-L.bw*.095,L.bw*.095):0;
   for(const b of session.units){
    const current=b.lift||0;
    b.lift=current+((b===item?y:0)-current)*(1-Math.exp(-24*dt))
   }
  }
  const event=S.step(session,dt,L.gap,L.exit);
  if(event==='end'){settle();return}
  if(event==='miss'){
   say('漏过一盒，连击中断',1.2);blip(189,95,.12,.04,'triangle');
   v.effects.push({x:L.w-L.side-80,y:L.cy,dy:-80,dx:0,label:'漏件',life:.95,bad:true})
  }
  if(focus&&(!S.active(focus.b)||focus.b.progress[focus.k]>=1))focus=null;
  if(v.target&&!S.active(v.target.b))release();
  if(!profile.levels[4]&&!v.target&&held&&!moveFirst)attach(nearest());
  assist(dt);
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
     if(!profile.levels[4]&&profile.levels[1]===3&&(held||keyHold))attach({b:a.b,k:1-a.k})
    }
   }
  }else if(focus){
   const p=A.point(focus.b,focus.k);aim.x=p.x;aim.y=p.y
  }
  v.visible=true;
  const fraction=v.target||reduced?1:1-Math.exp(-40*dt);
  v.tool.x+=(aim.x-v.tool.x)*fraction;v.tool.y+=(aim.y-v.tool.y)*fraction;
  v.volts+=((v.t-v.lastGood<1.23?(s.i?2:1.5):0)-v.volts)*(1-Math.exp(-10*dt));
  effects(dt)
 }
 function effects(dt){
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
  syncRobot();A.draw(session,v);kick()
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
  $('pauseHeading').textContent='工位已暂停';
  $('note').textContent=preview?'快速试玩，不会覆盖正式进度。':!blocked?'返回厂区会自动结算。机器人交货即时入账。':'此浏览器限制存储，进度仅在本页有效。';
  $('resume').textContent='继续操作';
  $('content').innerHTML='<p>按住螺丝约 <b>'+Number(S.duration(profile).toFixed(3))+' 秒</b>，看到绿勾就移到另一颗。两端都拧好，每盒赚 <b>'+short(S.pay(profile))+' 币</b>。每连交 4 盒加 '+S.combo(4,profile)+' 币，最多加 '+S.combo(12,profile)+' 币。</p>'+
   '<p>'+(profile.levels[4]?'长按传送带或空格连续送件，松开停止送件。':'首盒不计时。')+'每班 '+session.period+' 秒，可以提前收工。工钱能用来升级工具、延长工时。</p>'+
   '<p>用方向键选螺丝，按住空格拧紧，按 P 暂停。</p>'+
   '<small>'+eras[s.i].year+' 年 · '+eras[s.i].cell+'。接线和检测为游戏示意。机器人每交一批也会帮你加一次连击。</small>';
  if(session.job){
   const task=J.specs[s.i],e=eras[s.i];
   $('content').innerHTML='<p><b>'+e.year+' · '+task.product+'</b></p><p>'+task.hint+'。'+task.why+'</p><p>'+
    (profile.levels[4]?'按住空白处可连续生产。关闭联动可以亲自操作。':'按住空格可辅助完成一批。')+'首批完成后开始计时，每班 '+session.period+' 秒。每批 '+stats(s).qty+' '+e.unit+'，基础工钱 '+short(S.pay(profile))+' 币。每连交 4 批多赚 '+S.combo(4,profile)+' 币，最多加 '+S.combo(12,profile)+' 币。</p><small>虚拟工位示意，请勿拆装现实电池。按 P 继续。</small>'
  }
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
 function away(){if(!active)return;if(session.phase==='run'||v.target)pause();release()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else{last=performance.now();kick()}});
 window.addEventListener('blur',away);
 window.addEventListener('resize',size);
 window.addEventListener('load',size);
 for(const sheet of [$('benchCSS'),$('treeCSS')])sheet.addEventListener('load',size);
 if(window.ResizeObserver){
  const bounds=new ResizeObserver(size);
  for(const el of [document.documentElement,$('rail'),$('parallel')])bounds.observe(el)
 }
 const pick=$('stationPick');
 if(preview){
  $('tryStations').onclick=()=>{
   $('tree').close();S.finish(session);tour=false;assistEnabled=true;previewStage(0,4);
   for(const b of document.querySelectorAll('[data-stage]'))b.setAttribute('aria-pressed',String(b.dataset.stage==='0'));
   connect();canvas.focus({preventScroll:true})
  };
  pick.hidden=false;
  eras.forEach((e,i)=>pick.add(new Option(e.year+' · '+J.specs[i].name,i)));
  pick.onchange=()=>{
   const i=Number(pick.value);
   if(!active||!eras[i]||i===s.i)return;
   release();S.finish(session);tour=false;loadPreview(i);connect();
   canvas.focus({preventScroll:true})
  }
 }
 function connect(){
  canvas.style.cursor='';
  profile=s.career.bench;
  if(s.career.floor&&Works.hand(s))Works.mode(s,false);
  $('parallel').hidden=!s.career.floor;session=null;syncAudio();size();start();syncRobot()
 }
 function enter(showTree,quickStart){
  active=true;tour=false;connect();
  if(quickStart)BenchTree.preset(1);
  else if(showTree)BenchTree.open();
  else canvas.focus({preventScroll:true})
 }
 function leave(){
  if(!active)return;
  active=false;release();tour=false;
  if(raf)cancelAnimationFrame(raf);raf=0;
  if(menu.open)menu.close();if($('tree').open)$('tree').close();
  S.finish(session);save()
 }
 window.Bay={enter,leave};
 window.addEventListener('pagehide',()=>{if(active){S.finish(session);save()}});
 window.addEventListener('pageshow',e=>{if(e.persisted&&active&&session.phase==='done'){if(menu.open)menu.close();BenchTree.open()}});
 $('exitBay').onclick=$('pauseExit').onclick=$('factory').onclick=()=>window.leaveWork();
 $('buildNow').onclick=()=>{if(session.phase!=='run'&&buildLine())window.leaveWork()};
 BenchTree.init({
  preview,getState:()=>({p:profile,s:session,owner:s}),saved:()=>!blocked,
  purchased(){
   if(session.phase==='ready')session.seconds=session.period=S.period(profile);
   save();rail();soundReady();blip(580,1080,.16)
  },
  close(demo){
   $('tree').close();
   if(demo||session.phase==='done'){tour=preview&&demo;start()}
   else{last=performance.now();kick()}
   canvas.focus({preventScroll:true})
  },
  preset(i){
   const era=s.i;
   tour=false;assistEnabled=true;previewStage(i,era);connect()
  }
 });
})();
