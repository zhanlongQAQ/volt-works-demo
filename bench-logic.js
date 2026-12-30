'use strict';
// 接线工位从经营账户结算。前三条等级沿用 0.4 的批头、磁吸、合同顺序。
const BenchSim=(()=>{
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const times=[10,15,22,32,45],delays=[.45,.33,.23,.14],prices=[3,5,8,12];
 const branches=[
  {name:'工具',icon:'bit',color:'#ffad68'},
  {name:'磁吸',icon:'magnet',color:'#92bfff'},
  {name:'订单',icon:'coin',color:'#ffda68'},
  {name:'工时',icon:'clock',color:'#74e4bc'},
  {name:'协作',icon:'grip',color:'#bfa4ff'},
  {name:'物流',icon:'belt',color:'#ffd977'},
  {name:'自动化',icon:'bot',color:'#82f3d0'}
 ];
 const nodes=[];
 function node(id,title,track,price,x,row,brief,desc,need=[]){
  const level=1+nodes.filter(n=>n.track===track).length;
  nodes.push({id,title,track,level,price,x,row,brief,desc,need,...branches[track]})
 }
 node('t1','弹性排班',3,9,15,1,'15 秒','每班从 10 秒延长到 15 秒，多接几盒订单。');
 node('d1','快换批头',0,8,38.5,1,'0.33 秒','拧一颗螺丝从 0.45 秒缩短到 0.33 秒。');
 node('m1','磁吸套筒',1,7,61.5,1,'扩大吸附','靠近接线柱就能吸住，手机上更容易对准。');
 node('p1','街区供货',2,14,85,1,'每盒 5 币','每盒从 3 币涨到 5 币，连击奖励另算。');
 node('t2','轮值工位',3,23,12.8,2,'22 秒','新增 7 秒工时，每班延长到 22 秒。',['t1']);
 node('d2','高速电机',0,27,37.6,2,'0.23 秒','把每颗的装配时间从 0.33 秒缩短到 0.23 秒。',['d1']);
 node('m2','精密导轨',1,21,62.4,2,'跟手更稳','进一步扩大吸附范围，横向滑动时更不容易松脱。',['m1']);
 node('p2','全城订单',2,49,87.2,2,'每盒 8 币','提高交货单价，每盒从 5 币涨到 8 币。',['p1']);
 node('t3','增设班组',3,56,12.8,3,'32 秒','新增 10 秒工时，每班延长到 32 秒。',['t2']);
 node('d3','伺服扳手',0,69,37.6,3,'0.14 秒','每颗只要 0.14 秒，适合连续交货。',['d2']);
 node('m3','双头联动',1,60,62.4,3,'一按两颗','拧好一颗后保持按住，批头会自动移到同盒另一端。',['m2']);
 node('p3','总局直供',2,112,87.2,3,'每盒 12 币','签下总局订单，每盒从 8 币涨到 12 币。',['p2']);
 node('t4','长班许可',3,128,15,4,'45 秒','每班延长到 45 秒。随时可以提前收工，保留已赚工钱。',['t3']);
 node('arm','跟手送件臂',4,95,50,4,'长按连装','按住传送带的任意位置，机械臂把电池盒送到手边，帮你拧左端。松开就停。',['d3','m3']);
 node('rush','密集发货',5,190,85,4,'来货 +50%','相同工时内输送更多电池盒，传送带提速 50%。',['p3']);
 node('auto','并联装配头',6,460,50,5,'每次装三盒','长按连续送件，三个批头并排工作，一次交三盒。机器人线照常独立生产。',['t4','arm','rush']);
 const lookup=new Map(nodes.map(n=>[n.id,n]));
 const max=branches.map((_,i)=>nodes.filter(n=>n.track===i).length);
 const owns=(p,n)=>p.levels[n.track]>=n.level;
 const missing=(p,n)=>n.need.map(id=>lookup.get(id)).filter(d=>!owns(p,d));
 function profile(data={}){
  const int=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const p={day:Math.max(1,int(data?.day)),bank:int(data?.bank),best:int(data?.best),
   levels:max.map((m,i)=>Math.min(m,int(data?.levels?.[i]))),muted:data?.muted===true};
  for(const n of nodes)if(owns(p,n)&&missing(p,n).length)p.levels[n.track]=n.level-1;
  return p
 }
 function offer(p,n){
  if(owns(p,n))return 'owned';
  if(missing(p,n).length)return 'locked';
  return p.bank<n.price?'short':'can'
 }
 function upgrade(p,id){
  const n=lookup.get(id);
  if(!n||offer(p,n)!=='can')return false;
  p.bank-=n.price;p.levels[n.track]++;return true
 }
 const period=(p,lv=p.levels[3])=>times[lv]+(p.has?.('lithium')?3:0);
 const duration=(p,lv=p.levels[0])=>delays[lv]/(p.has?.('pack')?1.25:1);
 const pay=(p,lv=p.levels[2])=>Math.round((p.base||3)*prices[lv]/3)+(p.has?.('cell')?1:0);
 const combo=(n,p)=>Math.min(3,Math.floor(n/4))*(p?.has?.('space')?2:1);
 function unit(n,x){
  return {n,x,progress:[0,0],sealed:false,miss:false,stamp:0,value:0,tilt:[0,-.044,.035,-.021,.024][n%5]}
 }
 function create(p,gap=.31){
  return {profile:p,phase:'ready',period:period(p),seconds:period(p),good:0,feed:null,missed:0,streak:0,peak:0,cash:0,
   next:2,dist:0,units:[unit(0,.505),unit(1,.505-gap)]}
 }
 function active(b){return !b.sealed&&!b.miss}
 function turn(s,b,k,dt,mechanical=false){
  if(s.phase==='done'||!s.units.includes(b)||!active(b)||![0,1].includes(k)||b.progress[k]>=1||!(dt>0))return;
  b.progress[k]=Math.min(1,b.progress[k]+dt/(mechanical?.32:duration(s.profile)));
  if(b.progress[k]<1)return;
  if(b.progress[1-k]<1)return 'click';
  return accept(s,b)
 }
 function accept(s,b){
  if(s.phase==='done'||!s.units.includes(b)||!active(b))return;
  b.sealed=true;b.stamp=1;b.qty=s.profile.levels[6]?3:1;
  s.good+=b.qty;s.streak+=b.qty;s.peak=Math.max(s.peak,s.streak);
  b.value=(pay(s.profile)+combo(s.streak,s.profile))*b.qty;
  s.cash+=b.value;
  if(s.phase==='ready')s.phase='run';
  return 'paid'
 }
 function finish(s){
  if(s.phase!=='run')return false;
  s.phase='done';
  const p=s.profile;
  p.bank+=s.cash;p.best=Math.max(p.best,s.good);p.day++;p.settle?.(s);
  return true
 }
 function step(s,dt,gap,exit){
  if((s.phase!=='run'&&!(s.phase==='ready'&&s.feed!==null))||!(dt>0))return;
  const running=s.phase==='run';
  dt=Math.min(s.seconds,dt);
  if(s.job){
   s.seconds=Math.max(0,s.seconds-dt);
   if(s.seconds<=1e-7){s.seconds=0;finish(s);return 'end'}
   return
  }
  const p=s.profile,elapsed=s.period-s.seconds;
  const urgent=s.units.some(b=>active(b)&&b.x>exit-.13&&b.x<exit);
  const speed=gap*(p.levels[5]?1.5:1)/(2.85-.84*elapsed/s.period-Math.min(.48,(p.day-1)*.06));
  let dx=dt*speed*(urgent?.64:1);
  if(s.feed!==null){
   const next=s.units.find(active);
   // 送料模式把下一道夹具送到手指所在的导轨位置，再夹紧。
   const d=next?s.feed-next.x:gap;
   dx=clamp(d,-dt*gap*4,dt*gap*(p.levels[6]?7:4)*(p.levels[5]?1.5:1))
  }
  s.dist+=dx;
  let note;
  for(const b of s.units){
   b.x+=dx;b.stamp=Math.max(0,b.stamp-dt);
   if(active(b)&&b.x>=exit){b.miss=true;s.missed++;s.streak=0;note='miss'}
  }
  while(s.units.length>1&&s.units[0].x>1.33)s.units.shift();
  while(s.units[s.units.length-1].x>=gap-.18)s.units.push(unit(s.next++,s.units[s.units.length-1].x-gap));
  if(!running)return;
  s.seconds=Math.max(0,s.seconds-dt);
  if(s.seconds<=1e-7){s.seconds=0;finish(s);return 'end'}
  return note
 }
 return {clamp,profile,branches,nodes,lookup,max,missing,owns,offer,create,upgrade,period,duration,pay,combo,unit,accept,active,turn,step,finish};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BenchSim;
