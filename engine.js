'use strict';
// 时间为前台秒数。每批按开工时的件数结算，换代后旧厂转为托管。
const Works = (()=>{
const eras=[
 {year:1896,place:'街角作坊',buyer:'东街电话局',device:'壁挂电话',cell:'碳锌干电池',unit:'节',sell:5,cost:2,
 lots:[1,2,4,8],goal:56,m:5,a:4.2,
 shop:['登报揽客','添置手压机','增设工位'],old:'制壳工坊',story:'远在城外的新用户，也想听见电话那头的声音。先给电话局送一节干电池。',
 fact:'1896 年，碳锌干电池开始大规模商业生产。单节标称 1.5 V，早期电话设备是它的重要市场。想给需要更高电压的设备供电？到收音机实验里试试串联。',note:'美国化学会 · 干电池史料'},
 {year:1954,place:'无线电车间',buyer:'海港无线电行',device:'晶体管收音机',cell:'22.5 V 叠层电池',unit:'块',sell:35,cost:20,
 lots:[5,10,20,40],goal:320,m:4.8,a:3.4,
 shop:['签约电器行','升级压接机','铺设输送带'],old:'压接车间',story:'无线电行要把音乐装进口袋。第一张批发单就要五块电池。',
 fact:'1954 年问世的一款便携式晶体管收音机用一块 22.5 V 电池供电。假如用 15 个 1.5 V 的小单元模拟它，反过来一节，为什么会少掉 3 V？',note:'史密森学会 · IEEE Spectrum · 串联为等效模型'},
 {year:1975,place:'精密电池厂',buyer:'白桦钟表社',device:'石英腕表',cell:'氧化银纽扣电池',unit:'枚',sell:16,cost:10,
 lots:[40,80,160,320],goal:3200,m:3.4,a:4.5,
 shop:['接入钟表商','光学分拣','多模冲压'],old:'精密质检站',story:'表厂按盘收货，小小一枚的利润降了。好在一盘就能装几十枚。',
 fact:'1975 年的车间接到一批石英腕表订单。这种锌和氧化银配对的一次性纽扣电池，单枚标称 1.55 V，放电时电压比较稳定。手表里的电子是从哪一极出发的？',note:'手表用氧化银电池技术手册'},
 {year:1992,place:'锂电产业园',buyer:'南湾影像公司',device:'便携摄像机',cell:'锂离子电池包',unit:'包',sell:600,cost:360,
 lots:[100,200,400,800],goal:8800,m:4.4,a:4.1,
 shop:['拓展海外渠道','并行检测','增开装配线'],old:'电源测试站',story:'摄像机要走出摄影棚。可反复充电的电池包成了影像公司的大宗采购。',
 fact:'1992 年，市面上已有内置锂离子电池的便携摄像机。摄像师能重复给电池充电，出门拍摄时可以少带几组备用电池。',note:'电子行业年报 · 1993 年'},
 {year:2026,place:'机器人超级工厂',buyer:'整车厂联合采购',device:'电动轿车',cell:'快充动力电池包',unit:'套',sell:98000,cost:78000,
 lots:[500,2000,10000,30000],goal:240000,m:3.8,a:5,
 shop:['车企框架协议','更新机械臂','复制机器人产线'],old:'智能制造中心',story:'车企要的是整套动力电池。机器人投产后，一批能交三万套，每套赚两万。',
 fact:'假设这套电池包能存 60 千瓦时的电，从 20% 充到 70%，需要补进多少电？电量增加了容量的一半，也就是 30 千瓦时。充电速度还会随电量和温度变化。',note:'快充示例 · 容量为游戏设定，忽略充电损耗'},
 {year:2088,place:'轨道能源港',buyer:'远航星际勘探局',device:'星际探测器',cell:'长寿命核能电源',unit:'组',sell:28000000,cost:18000000,
 lots:[50,200,1000,5000],goal:50000,m:4.1,a:5.3,
 shop:['签订星际合约','加速可靠性测试','扩建轨道船坞'],old:'轨道能源港',story:'无人舰队将驶向阳光微弱的深空。最后一张大单，需要五万组能工作数十年的电源。',
 fact:'本章的年份、产量和舰队属于科幻设定。现实中，1977 年发射的旅行者 1 号已使用放射性同位素热电发电机（RTG）。',note:'科幻篇 · 航天史料见 NASA'}
];
// 每个年代有一道发现。奖励按主题读取，重复实验不会叠加。
const lessons=[
 ['cell','电话铃','电话铃怎么还不响？','低阻接点','手动每批多赚 1 币','电极与闭合回路'],
 ['radio','收音机','翻一节，为什么差了 3 伏？','远程接单','订单到达速度 +20%','串联与极性'],
 ['silver','腕表','有电压，秒针怎么不走？','精密装配','机器人装配速度 +15%','锌与氧化银'],
 ['lithium','摄像机','用完的电，怎么充回来？','续航电源','每班延长 3 秒','锂离子往返'],
 ['pack','模型车','同样四枚电芯，电压能变吗？','并联驱动','工位工具速度 +25%','电压、容量与能量'],
 ['space','探测器','没有阳光，能发电吗？','余热回收','手动连击加薪翻倍','温差发电']
].map(([id,device,title,tech,bonus,theme],i)=>({id,device,title,tech,bonus,theme,i,year:eras[i].year}));
const lesson=id=>lessons.find(l=>l.id===id);
const baseProfit=e=>e.sell-e.cost;
const fresh=()=>({i:0,money:0,profit:0,auto:false,plants:[],levels:[0,0,0],queue:1,arrival:0,work:0,lot:0,
 count:0,batches:0,time:0,last:0,finished:false,muted:false,discoveries:[]});
function discover(s,topic){
 if(!lesson(topic))return false;
 if(!s.discoveries)s.discoveries=[];
 if(s.discoveries.includes(topic))return false;
 s.discoveries.push(topic);
 if(topic==='silver'&&!s.career){unlockAuto(s)}
 return true;
}
const stats=s=>{
 const e=eras[s.i], [m,a,b]=s.levels, unit=baseProfit(e), base=unit*e.lots[0],qty=e.lots[b];
 const interval=e.m*.70**m/(s.discoveries?.includes('radio')?1.2:1);
 const cycle=e.a*.70**a/(1+.05*s.i)/(s.discoveries?.includes('silver')?1.15:1), prior=s.plants.reduce((x,p)=>x+p.rate,0);
 const costs=[...[m,a].map(l=>[2,4,9,21,48,110].map(k=>k*base)[l]),[4,14,46][b]*base];
 if(b>=3)costs[2]=undefined;
 const rate=unit*qty/Math.max(interval,cycle);
 return {e,interval,cycle,prior,qty,unit,costs,rate,base};
};
// 稳态预测只计算当前车间的普通自动订单，复用实际生产参数，不动在制品和存档。
function forecast(s,v=stats(s)){
 const limit=v.interval===v.cycle?'equal':v.interval>v.cycle?'orders':'machine';
 const after=v.costs.map((cost,k)=>{
  if(cost===undefined||s.finished)return null;
  const levels=s.levels.slice();levels[k]++;
  const next=stats({...s,levels});
  return {rate:next.rate,gain:(next.rate/v.rate-1)*100,qty:next.qty,interval:next.interval,cycle:next.cycle}
 });
 return {limit,after}
}
// In hand mode the clock can fill the order queue, but only the workbench may finish an order.
function hand(s){return s.line==='hand'}
function unlockAuto(s){
 if(s.auto)return;
 s.auto=true;
 // Keep an unfinished manual batch in the player's hands.
 if(!hand(s)||!s.lot)mode(s,false);
}
function mode(s,manual){
 if(s.finished||(!manual&&!s.auto))return false;
 s.line=manual?'hand':'auto';
 if(!manual)start(s);
 return true;
}
function station(s){
 if(s.finished||!hand(s))return 'off';
 return s.lot?(s.work>=.5?'pack':'press'):s.queue?'feed':'wait';
}
function operate(s,op){
 if(!['feed','press','pack'].includes(op)||station(s)!==op)return false;
 if(op==='feed'){start(s);s.work=.3;return true}
 if(op==='press'){s.work=.7;return true}
 return deliver(s);
}
function start(s){if(!s.lot && s.queue>0 && !s.finished){s.queue--;s.lot=stats(s).qty;s.work=0}}
function earn(s,n){s.money+=n;s.profit+=n}
function deliver(s){
 const v=stats(s),qty=s.lot;
 if(!qty)return;
 s.batches++;
 const bonus=s.batches%8===0;
 s.last=qty*v.unit*(bonus?3:1);
 earn(s,s.last);
 s.count+=qty;s.lot=0;s.work=0;
 if(s.auto&&!hand(s))start(s);
 return {qty,amount:s.last,bonus};
}
function step(s,dt){
 if(s.finished||dt<=0)return;
 const v=stats(s);
 s.time+=dt;earn(s,v.prior*dt);
 let event;
 // 同一段时间内按实际到单及完工时刻推进，避免刚来的订单享受之前的空闲时间。
 while(dt>1e-8){
  if(s.auto&&!hand(s))start(s);
  const ta=s.queue<5?(1-s.arrival)*v.interval:Infinity;
  const tw=s.lot&&!hand(s)?(1-s.work)*v.cycle:Infinity;
  const d=Math.min(dt,ta,tw);
  if(s.queue<5)s.arrival+=d/v.interval;
  if(s.lot&&!hand(s))s.work+=d/v.cycle;
  dt-=d;
  // 订单把一段装配时间拆开时，浮点舍入不应把已完成的一批推迟到下一帧。
  if(ta<=d+1e-9){s.arrival=0;s.queue++}
  if(tw<=d+1e-9)event=deliver(s);
  if(s.auto&&!hand(s))start(s);
 }
 return event;
}
function act(s){
 if(hand(s)&&station(s)!=='wait')return;
 if(s.finished)return;
 if(s.lot){s.work+=.72/stats(s).cycle;if(s.work>=1)return deliver(s)}
 else if(s.queue)start(s);
 else {s.arrival+=1/stats(s).interval;if(s.arrival>=1){s.arrival=0;s.queue++;if(s.auto&&!hand(s))start(s)}}
}
function buy(s,k){
 if(s.finished)return false;
 const c=k===3?12:stats(s).costs[k];
 if(k<0||k>3||!Number.isFinite(c)||s.money<c||(k===3&&s.auto))return false;
 s.money-=c;
 if(k===3){unlockAuto(s)}else s.levels[k]++;
 return true;
}
function advance(s){
 const v=stats(s);
 if(s.finished||s.count<v.e.goal||(hand(s)&&s.lot))return false;
 if(s.i===eras.length-1){s.finished=true;return true}
 s.line="auto";
 s.plants.push({units:s.count,rate:v.rate*.5});
 Object.assign(s,{i:s.i+1,levels:[0,0,0],count:0,batches:0,queue:1,lot:0,work:0,arrival:0,last:0,auto:true});
 start(s);return true;
}
function valid(s){
 const i=s?.i;
 if(s?.line!==undefined&&s.line!=='hand'&&!(s.line==='auto'&&s.auto))return false;
 if(s?.discoveries!=null&&(!Array.isArray(s.discoveries)||s.discoveries.some(k=>!lesson(k))||new Set(s.discoveries).size!==s.discoveries.length))return false;
 if(!Number.isInteger(i)||!eras[i]||!Array.isArray(s.plants)||s.plants.length!==i||!s.plants.every(p=>p&&Number.isFinite(p.rate)&&p.rate>0&&Number.isInteger(p.units)&&p.units>0))return false;
 if(!Array.isArray(s.levels)||s.levels.length!==3||!s.levels.every((v,k)=>Number.isInteger(v)&&v>=0&&v<=[6,6,3][k]))return false;
 return ['money','profit','arrival','work','queue','count','batches','last','time','lot'].every(k=>Number.isFinite(s[k])&&s[k]>=0)
 &&s.arrival<1&&s.work<1&&s.queue<=5&&Number.isInteger(s.queue)&&(!s.lot||eras[i].lots.includes(s.lot))
 &&['finished','muted','auto'].every(k=>typeof s[k]==='boolean')&&(!s.finished||i===eras.length-1);
}
return {eras,lessons,lesson,hand,mode,station,operate,fresh,stats,forecast,step,act,buy,advance,valid,discover};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Works;
