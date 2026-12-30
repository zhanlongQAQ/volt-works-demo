'use strict';
// 工位局部坐标统一以夹具中心为原点。每批仅在验收完毕后交给 BenchSim 结算。
const Stations=(()=>{
 const specs=[
  ['电话接线','拧紧电话电池盒的两个接线柱','碳锌干电池','接线柱固定外部导线，干电池本身提供电能。','接线完毕'],
  ['串联检验','点一下正极朝左的那一节','收音机 · 22.5 V','15 节同向串联。反装一节，贡献从 +1.5 V 变成 −1.5 V，整组少 3 V。','22.5 V · 收音机通电'],
  ['表芯装配','把左边的银色电池拖进圆槽','石英表 · 1.55 V','这款表芯的电池座让正面朝上。弹片压住电池，触点接通后指针开始走动。','接触良好 · 秒针启动'],
  ['滑轨装配','按住电池包，沿导轨向下推到底','摄像机 · 锂电池包','导轨对齐电池包，卡扣防止它滑脱。真正传递电流的是金属触点。','锁扣到位 · 取景器亮起'],
  ['汇流排焊接','从亮圈起笔，沿虚线划过四个焊位','动力电池包 · 模组互连','汇流排连接相邻电芯的端子。手指规划路径，机械臂只在橙色连接片上进行激光焊接。','四处焊接完成 · 导通'],
  ['热控标定','转动右侧旋钮，让指针停在绿区','深空电源 · 温差发电','散热翼帮助排出余热。热电器件靠两端温差发电，旋钮和目标区间是科幻设定。','温差稳定 · 探测器上线']
 ].map(([name,hint,product,why,success])=>({name,hint,product,why,success}));
 function frame(l){
  const w=l.w,h=l.h-l.top,k=Math.min((w-18)/680,(h-168)/352,1.56);
  return {x:w/2,y:l.top+h*.49,k,margin:(h-352*k)/2}
 }
 function local(l,p){
  const {x,y,k}=frame(l);
  return {x:(p.x-x)/k,y:(p.y-y)/k,touch:p.touch}
 }
 const clip=n=>Math.max(0,Math.min(1,n));
 const cell=i=>({x:-241+i%5*86,y:(Math.floor(i/5)-1)*94});
 const weld=i=>({x:-165+i*110,y:i%2?69:-69});
 const dial=u=>({x:166+102*Math.sin((u-.5)*4.6),y:8-102*Math.cos((u-.5)*4.6)});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const hit=(a,b,p)=>{
  const x=b.x-a.x,y=b.y-a.y,t=clip(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1));
  return Math.hypot(a.x+x*t-p.x,a.y+y*t-p.y)
 };
 function reset(s,n=0){
  const i=s.era;
  if(!i)return;
  const reverse=n%2===1;
  s.job={i,n,bad:(7+n*7)%15,aim:[.73,.38,.86,.52][n%4],path:(reverse?[3,2,1,0]:[0,1,2,3]).map(weld),
   x:-205,y:52,u:0,hits:0,auto:0,sinceMove:0,flash:0,grab:null,check:0,done:0,age:0,error:'',warn:0};
  s.units=[BenchSim.unit(n,.5)]
 }
 const size=s=>[0,10,19,25][s.profile.levels[1]];
 function tip(s){
  const j=s.job;
  return j.i===1?cell(j.bad):j.i===2?{x:j.x,y:j.y}:j.i===3?{x:173,y:-90+174*j.u}:j.i===4?j.path[Math.min(3,j.hits)]:dial(j.u)
 }
 function say(j,msg){j.error=msg;j.warn=1.35}
 function lock(j){
  j.check=.00001;j.grab=null;j.warn=0;j.auto=0;
  return 'lock'
 }
 function down(s,p){
  const j=s.job;
  if(j.check||j.done)return;
  j.warn=0;
  const t=tip(s),r=distance(p,t),bonus=size(s)+(p.touch?8:0);
  switch(j.i){
   case 1:{
    const index=Math.round((p.x+241)/86),row=Math.round(p.y/94)+1;
    if(index>=0&&index<5&&row>=0&&row<3&&row*5+index===j.bad)return lock(j);
    if(r<43+bonus&&s.profile.levels[1])return lock(j);
    say(j,'找红色正极在左边的那节');return
   }
   case 2:if(r>68+bonus)return say(j,'从左侧的银色电池开始拖');break;
   case 3:if(Math.abs(p.x-t.x)>94+bonus||Math.abs(p.y-t.y)>73+bonus)return say(j,'抓住深色电池包，顺着箭头推');break;
   case 4:if(r>47+bonus)return say(j,'从闪动的黄圈继续划');break;
   case 5:if(Math.hypot(p.x-166,p.y-8)>150+bonus)return say(j,'按住右边的旋钮，沿圆弧转动');break;
  }
  j.sinceMove=0;j.grab={dx:p.x-t.x,dy:p.y-t.y,prev:p};
  if(j.i===4){j.flash=.17;j.hits++;return j.hits===4?lock(j):'weld'}
  return 'pick'
 }
 function move(s,p){
  const j=s.job,g=j.grab;
  if(!g||j.check||j.done)return;
  const r=size(s);
  if(distance(g.prev,p)>2){j.sinceMove=0;if(j.i!==4)g.prev=p}
  if(j.i===2){
   j.x=Math.min(263,Math.max(-268,p.x-g.dx));j.y=Math.min(126,Math.max(-126,p.y-g.dy));
   if(Math.hypot(j.x-155,j.y-30)<49+r||distance(p,{x:155,y:30})<42+r){j.x=155;j.y=30;return lock(j)}
  }else if(j.i===3){
   j.u=clip((p.y-g.dy+90)/174);
   if(j.u>=(.91-r/174)){j.u=1;return lock(j)}
  }else if(j.i===4){
   const d=hit(g.prev,p,tip(s));g.prev=p;
   if(d<43+r){
    j.flash=.17;j.hits++;j.warn=0;
    return j.hits===4?lock(j):'weld'
   }
  }else if(j.i===5){
   if(Math.hypot(p.x-166,p.y-8)<27)return;
   j.u=clip(.5+Math.atan2(p.x-166,8-p.y)/4.6);
   if(Math.abs(j.u-j.aim)<.06+r*.0016){j.u=j.aim;return lock(j)}
  }
 }
 function up(s){
  const j=s?.job;
  if(!j||!j.grab)return;
  j.grab=null;j.auto=0;
  if(j.i===2){j.x=-205;j.y=52;say(j,'松得早了，拖到亮圈里再松手')}
  if(j.i===3)say(j,'继续往下推，等卡扣合上');
  if(j.i===4)say(j,'焊位已保留，从下一个亮圈继续')
 }
 // 送件臂可按住连续加工。键盘辅助每次空格只完成一批，需松手再按。
 function assist(j,dt,delay){
  j.auto=clip(j.auto+dt/(delay*(j.i===4?2.25:1.45)));
  const a=j.auto*j.auto*(3-2*j.auto);
  if(j.i===2){j.x+=a*(155-j.x)*clip(dt*14);j.y+=a*(30-j.y)*clip(dt*14)}
  if(j.i===3)j.u=Math.max(j.u,a);
  if(j.i===4&&j.hits<Math.min(4,Math.floor(a*4)+1)){j.flash=.17;j.hits++;if(j.hits<4)return 'weld'}
  if(j.i===5)j.u+=(j.aim-j.u)*a;
  if(j.auto>=1){
   if(j.i===2){j.x=155;j.y=30}
   if(j.i===3)j.u=1;
   if(j.i===4)j.hits=4;
   if(j.i===5)j.u=j.aim;
   return lock(j)
  }
 }
 function tick(s,dt,hold,auto){
  const j=s.job,p=s.profile,delay=BenchSim.duration(p);
  j.flash=Math.max(0,j.flash-dt);j.sinceMove+=dt;
  j.age+=dt;j.warn=Math.max(0,j.warn-dt);
  if(j.done){
   j.done+=dt;
   if(j.done>=(p.levels[5]?.20:.30))reset(s,j.n+1);
   return
  }
  if(j.check){
   j.check=clip(j.check+dt/delay);
   if(j.check===1){
    j.done=.00001;
    return BenchSim.accept(s,s.units[0])
   }
  }else if(auto||(s.guided&&hold&&(!j.grab||j.sinceMove>.28)&&(p.levels[4]||j.grab&&p.levels[1]===3))){
   return assist(j,dt,delay)
  }
 }
 return {specs,frame,local,reset,tip,down,move,up,tick,cell,weld,dial}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Stations;
