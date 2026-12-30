'use strict';
const $=id=>document.getElementById(id),put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
const {eras,fresh,stats,step,act,buy,advance,valid}=Works;
const key='volt-works.career.2', modal=$('dialog'), fmt=n=>Math.floor(n).toLocaleString('zh-CN');
const short=n=>{const k=n>=1e12?1e12:n>=1e8?1e8:n>=1e4?1e4:1;return k===1?fmt(n):Number((Math.floor(n/k*100)/100).toFixed(2))+({1e12:'万亿',1e8:'亿',1e4:'万'})[k]};
const sec=n=>Number(n.toFixed(2))+' 秒',time=n=>Math.floor(n/60)+' 分 '+Math.floor(n%60)+' 秒';
const rateText=n=>n<100?Number(n.toFixed(2)).toString():short(n);
const stationParam=new URLSearchParams(location.search).get('station');
const previewFactory=new URLSearchParams(location.search).get('preview')==='1';
let s=Career.restore(),audio,blocked=false,written=null;
if(!previewFactory)try{
 written=localStorage.getItem(key);
 if(written)s=Career.restore(JSON.parse(written));
 else{
  const legacy=JSON.parse(localStorage.getItem('volt-works-1896.v1'));
  const bench=JSON.parse(localStorage.getItem('volt-works.bench.1'));
  s=Career.restore(legacy,bench);
  const pieces=+localStorage.getItem('volt-works-agzn-1975');
  if([1,2,3].includes(pieces))s.career.pieces=pieces
 }
}catch{blocked=true;put('saveText','无法读取存档，原数据已保留，本页暂不保存')}
function save(force=false){
 if(previewFactory||blocked)return;
 try{
  if(!force&&localStorage.getItem(key)!==written){
   blocked=true;put('saveText','另一窗口已更新进度，请刷新本页');return
  }
  const next=JSON.stringify(s);
  localStorage.setItem(key,next);written=next
 }catch{blocked=true;put('saveText','存储受限，进度仅在本页有效')}
}
window.savePieces=n=>{s.career.pieces=n;save()};
function wake(){
 if(s.muted)return;
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function sound(freq=480){
 if(!audio||s.muted||audio.state!=='running')return;
 const o=audio.createOscillator(),n=audio.createGain(),t=audio.currentTime;
 o.frequency.value=freq;n.gain.setValueAtTime(.045,t);n.gain.exponentialRampToValueAtTime(.0001,t+.22);
 o.connect(n).connect(audio.destination);o.start(t);o.stop(t+.25)
}
const names=['电话','收音机','腕表','摄像机','电动汽车','深空'],icons=[
 '<path d="M3 10h5l11-5v15L8 15H3zM8 10v5l2 6H7l-2-6M22 11v3"/>',
 '<path d="M13 7a6 6 0 0 1 8-5l-4 4 2 3 4-4a6 6 0 0 1-8 8L7 21a3 3 0 0 1-4-4l9-8Z"/>',
 '<path d="M2 21V10l7 4v-4l7 4 1-11h4l1 18ZM6 18h1m4 0h1m4 0h1"/>',
 '<circle cx="12" cy="8" r="5"/><path d="M3 22v-3c0-6 18-6 18 0v3M6 7h12M9 15l3 4 3-4"/>'
];
function buildLine(){
 if(!Career.build(s))return false;
 init();save();wake();sound(780);return true
}
$('build').onclick=()=>{if(buildLine())$('floor').scrollIntoView({block:'start'})};
function dispatch(){
 const {bench:p,floor,handBoxes}=s.career,v=stats(s);
 const l=Works.lessons[s.i],won=s.discoveries?.includes(l.id);
 put('currentExp',l.year+' 实验　'+l.title);put('currentGift',(won?'✓ 已启用　':'解锁　')+l.tech+' · '+l.bonus);
 $('research').classList.toggle('learned',!!won);
 $('construction').hidden=floor;$('floor').hidden=!floor;
 put('crumb','／　'+v.e.year+' 年　·　'+(floor?v.e.place:'接线作坊'));
 const job=Stations.specs[s.i];
 $('productArt').hidden=!s.i;
 if(s.i&&typeof BenchArt!=='undefined'&&$('productArt').dataset.era!==String(s.i))BenchArt.sample($('productArt'),s.i);
 put('benchCaption','01　'+(p.levels[4]?'长按连装':s.i?'手动生产':'手动接线')+'　·　第 '+p.day+' 班');
 put('jobLabel',s.i?job.name:floor?v.e.device+'接线台':handBoxes?'街角接线台':'第一份订单 · 电话局');
 put('jobValue',s.i?v.e.device+'　·　每批 '+short(v.qty)+v.e.unit+'　+'+short(BenchSim.pay(p))+' 币':!handBoxes&&!floor?'按住两颗螺丝，首盒之后计时 '+BenchSim.period(p)+' 秒。每盒赚 '+BenchSim.pay(p)+' 币。':
  '每班 '+BenchSim.period(p)+' 秒　·　每盒 '+short(BenchSim.pay(p))+' 币　·　累计 '+short(handBoxes)+' 盒');
 put('benchLink',s.finished?'查看结算 →':p.levels[4]?'长按开工 →':s.i?'进入工位 →':handBoxes?'继续接线 →':'开始接线 →');
 if(!floor){
  const need=Math.max(0,9-Math.floor(s.money)),built=Career.equipped(s);
  put('jobLabel',built?(s.money>=Career.cost?'建造机器人线':'再赚 '+Math.ceil(Career.cost-s.money)+' 币建机器人线'):
   need?'接好 '+Math.ceil(need/BenchSim.pay(p))+' 盒，攒够 9 币':'升级排班，下一班做 15 秒');
  if(!built&&!need)put('jobValue','已攒够 9 币。打开升级树，选「弹性排班」。');
  if(!built&&need)put('jobValue','按住两颗螺丝，首盒之后计时 '+BenchSim.period(p)+' 秒。每盒赚 '+BenchSim.pay(p)+' 币。');
 }
 put('upLink','升级树　'+p.levels.reduce((a,b)=>a+b,0)+'/16');
 $('upLink').disabled=s.finished;
 put('floorCaption',Works.hand(s)?'手动操作中 · 进入手动工位后机器人接手':'与手动工位同时生产 · 交货自动到账');
 if(floor)return;
 const eq=Career.equipped(s),enough=s.money>=Career.cost;
 put('goalTool',(eq?'✓ ':'① ')+'装配任意一项工位升级');
 put('goalCash',(enough?'✓ ':'② ')+'留出建造费　'+Math.min(Career.cost,Math.floor(s.money))+' / '+Career.cost+' 币');
 bar('cashbar',s.money/Career.cost);
 $('build').disabled=!eq||!enough;
 put('build',!eq?'先升级工位':!enough?'还差 '+Math.ceil(Career.cost-s.money)+' 币':'建造机器人线 · 24 币')
}
let receipt=null;
function init(){
 receipt=null;
 if(!s.line)s.line=s.auto?'auto':'hand';
 if(!s.career.floor)s.line='hand';
 window.dispatchEvent(new Event('factoryready'));
 $('timeline').replaceChildren();
 eras.forEach((e,i)=>{
  const b=document.createElement('button');b.innerHTML='<b>'+e.year+'</b><span>'+names[i]+'</span>';
  b.className=i===s.i?'current':i<s.i?'owned':'';b.onclick=()=>previewFactory?loadPreview(i):historyCard(i);b.title=e.device+' · '+e.cell;
  if(i===s.i)b.setAttribute('aria-current','step');
  $('timeline').append(b);
 });
 $('image').innerHTML=scene(s.i);$('image').parentElement.classList.remove('pop');
 $('upgrades').replaceChildren();
 [0,1,2].forEach(k=>{
  const b=document.createElement('button');b.className='upgrade';b.id='buy'+k;
  b.innerHTML='<span class="symbol"><svg viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg></span><span><strong id="name'+k+'"></strong><small id="effect'+k+'"></small></span><span class="price" id="price'+k+'"></span>';
  b.insertAdjacentHTML('beforeend','<span class="outlook"><span id="predict'+k+'"></span><b id="change'+k+'"></b></span>');
  b.onclick=()=>purchase(k,b);
  $('upgrades').append(b);
 });
 draw()
}
function percent(n){return (n>0?'+':'')+Number(n.toFixed(1))+'%'}
const quietShop=matchMedia('(prefers-reduced-motion: reduce)');
function stopPulse(){
 for(const el of [$('income'),...document.querySelectorAll('.upgrade')]){
  for(const a of el.getAnimations?.()||[])if(a.id==='upgradePulse')a.cancel()
 }
}
quietShop.addEventListener?.('change',stopPulse);
function purchase(k,b){
 const prev=stats(s),next=Works.forecast(s,prev).after[k];
 if(!next||!buy(s,k))return;
 const keyboard=document.activeElement===b&&b.matches(':focus-visible');
 const label=prev.e.shop[k]+' '+s.levels[k]+' 级';
 receipt={until:performance.now()+3200,message:'✓ '+label+'　'+rateText(prev.rate)+' → '+rateText(next.rate)+' 币/秒'};
 wake();sound(next.gain?835:540);draw();save();
 if(keyboard&&b.disabled){
  const target=[1,2].map(d=>$('buy'+((k+d)%3))).find(t=>!t.disabled);
  (target||$('limitName')).focus({preventScroll:true})
 }
 stopPulse();
 if(!quietShop.matches){
  b.animate?.([{transform:'scale(.98)'},{transform:'scale(1.012)',offset:.42},{transform:'none'}],{duration:260,id:'upgradePulse'});
  $('income').animate?.([{background:'#ffd880'},{background:'transparent'}],{duration:780,id:'upgradePulse'})
 }
}
function showRates(v,manual){
 const {limit,after}=Works.forecast(s,v),orders=limit==='orders',even=limit==='equal';
 const max=Math.max(v.interval,v.cycle),full=after.every(n=>!n);
 put('income',s.finished?'已完成':(manual?'自动参考 ':'常规自动 ')+rateText(v.rate)+' 币/秒');
 put('limitName',s.finished?'本期已结束':(manual?'自动预演 · ':'')+(even?'两端平衡':orders?'瓶颈在来单':'瓶颈在装配'));
 for(const [id,value] of [['ordersPace',v.interval],['machinePace',v.cycle]]){
  const row=$(id),width=(value/max*100).toFixed(2)+'%';
  if(row.dataset.span!==width){row.dataset.span=width;row.querySelector('em').style.width=width}
  row.classList.toggle('slower',!even&&value===max);
  const label=row.querySelector('strong');if(label.textContent!==sec(value))label.textContent=sec(value)
 }
 put('whySlow',s.finished?'已完成全部交付。':even?'只加快一端，另一端仍会限制产量。':orders?'设备要等订单，单独加快装配不会增产。':'订单在等设备，单独加快来单不会增产。');
 const recent=receipt&&performance.now()<receipt.until;
 const goal=s.finished?'查看账本，回顾百年经营。':s.count>=v.e.goal?manual&&s.lot?'先装完手上这批，再结算本期。':'交付已达标，可以结算本期。':
  full?'全部满级，继续交货。':manual?'当前为手动，装配速度由你控制。':after[orders?0:1]&&!even?'先试试「'+v.e.shop[orders?0:1]+'」，缩短等待。':after[2]?'增加每批数量，提升交付量。':'继续完成本期订单。';
 $('hint').classList.toggle('purchased',!!recent);
 put('hint',recent?receipt.message:goal);
 put('scope',(manual?'手动按实际操作结算。':'')+'预测仅算本线常规自动收益，不含老厂、手动协助和三倍单。'+(s.lot&&!s.finished?'批量升级从下批生效。':''));
 return after
}
function bar(id,p){$(id).style.width=Math.min(100,p*100)+'%'}
function draw(){
 dispatch();
 const v=stats(s),{e,qty,unit,interval,cycle,costs,prior}=v,ready=s.count>=e.goal;
 const busy=s.lot>0, manual=Works.hand(s)&&!s.finished, station=Works.station(s);
 const payout=short((s.lot||qty)*unit*((s.batches+1)%8?1:3));
 const label={feed:'上料',press:'下压',pack:'装箱'}[station];
 put('money',short(s.money));$('money').title=fmt(s.money)+' 币';
 put('ticket',e.year+'  /  '+e.place);
 $('image').classList.toggle('running',busy&&!s.finished&&!modal.open);
 put('buyer',e.buyer+'　·　'+(busy?'本批 ':'每批 ')+short(s.lot||qty)+' '+e.unit);
 put('product',e.cell+' → '+e.device);
 put('sell','单价 '+short(e.sell));put('cost','成本 '+short(e.cost));put('unit','每'+e.unit+'赚 '+short(unit)+' 币');
 put('arrival','待接 '+s.queue+'/5　·　'+(s.queue===5?'订单已满':sec((1-s.arrival)*interval)+'后来单'));
 put('assembly',s.finished?'已完成':manual&&label?'待'+label+'　·　本批 +'+payout+' 币':busy?'本批 +'+payout+'　·　剩 '+sec((1-s.work)*cycle):s.queue?'等待开工':'等待新订单');
 bar('orderBar',s.queue===5?1:s.arrival);bar('workBar',s.work);
 $('action').hidden=!!(label&&window.Factory3D?.active);
 put('action',label?'辅助操作　'+label:s.finished?'查看百年经营报告':busy?'搭把手　装配快 0.72 秒':s.queue?'开始装配　+'+short(qty*unit*((s.batches+1)%8?1:3))+' 币':'出去揽客　来单快 1 秒');
 put('last',s.batches?'上批到账 +'+short(s.last)+' 币':'装箱后收款');
 put('combo',s.batches%8===7?'下一批利润 ×3':'再交 '+(8-s.batches%8)+' 批获三倍利润');
 put('goalName',s.finished?'全部交付':'本期交付');put('target',short(s.count)+' / '+short(e.goal)+' '+e.unit);
 bar('goalBar',s.count/e.goal);
 $('next').disabled=!ready||(manual&&busy);
 put('next',manual&&busy&&ready?'交完手上这批就能换代':s.finished?'查看结算':(ready?'完成交付，':'还差 '+short(e.goal-s.count)+' '+e.unit+'　')+(s.i===5?'完成远航':'进入 '+eras[s.i+1].year+' · '+names[s.i+1])+(ready?' →':''));
 const after=showRates(v,manual);
 const levels=s.levels;
 const effect=['来单 '+sec(interval)+' → '+sec(after[0]?.interval??interval),'自动装配 '+sec(cycle)+' → '+sec(after[1]?.cycle??cycle),'每批 '+fmt(qty)+' → '+fmt(after[2]?.qty??qty)+' '+e.unit];
 for(let i=0;i<3;i++){
  const cost=costs[i],full=cost===undefined;
  const b=$('buy'+i);
  b.disabled=full||s.money<cost||s.finished;
  const a=after[i];
  b.classList.toggle('flat',!!a&&!a.gain);
  b.classList.toggle('capped',!a);
  put('predict'+i,a?'升级后 '+rateText(a.rate)+' 币/秒':'');
  put('change'+i,a?percent(a.gain):'');
  b.title=full?'已完成':s.money<cost?'还差 '+fmt(Math.ceil(cost-s.money))+' 币':'花费 '+fmt(cost)+' 币';
  put('name'+i,e.shop[i]+' · '+levels[i]+' 级');
  put('effect'+i,!full?effect[i]:[sec(interval)+' 来一单',sec(cycle)+' 装一批','每批 '+fmt(qty)+' '+e.unit][i]);
  put('price'+i,full?'满级':short(cost)+' 币')
 }
 put('past',s.i?'老厂 +'+rateText(prior)+' 币/秒':'已完成 '+s.batches+' 批订单');
 window.Factory3D?.sync?.()
}
function flash(event){
 if(!event)return;
 const view=$('image').parentElement;
 put('float',(event.bonus?'大单 ×3　':'')+'+'+short(event.amount));
 view.classList.remove('pop');void view.offsetWidth;view.classList.add('pop');
 sound(event.bonus?1046:780);save()
}
function dialog(title,body,buttons=[]){
 put('heading',title);$('body').innerHTML=body;$('options').replaceChildren();
 buttons.forEach(([label,fn,danger])=>{
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;if(danger)b.className='danger';$('options').append(b)
 });
 if(!modal.open)modal.showModal();draw()
}
function historyCard(i){
 const e=eras[i];
 dialog(e.year+' · '+e.place,'<p><b>'+e.cell+' → '+e.device+'</b></p><p>'+e.story+'</p><p>'+e.fact+'</p><small>'+e.note+'</small><p>游戏定价每'+e.unit+' '+fmt(e.sell)+' 币，扣除成本赚 '+fmt(e.sell-e.cost)+' 币。每批从 '+fmt(e.lots[0])+' 增至 '+fmt(e.lots[3])+' '+e.unit+'。</p><small>订单、价格、利润和产量为虚构数值。年份代表应用节点。</small>',[['去做'+Works.lessons[i].device+'实验',()=>window.openRoom(Works.lessons[i].id)],['知道了',()=>modal.close()]])
}
const row=(name,value)=>'<div class="line ledger-line"><span>'+name+'</span><b>'+value+'</b></div>';
function ledger(){
 const v=stats(s);
 dialog(s.finished?'远航成功 · 经营报告':'厂史簿 · 经营账本',
 '<p>从街角的第一节电池，到'+v.e.place+'。</p>'+row('手动线累计',fmt(s.career.handBoxes)+' 批 · '+fmt(s.career.handCash)+' 币')+row('累计经营收益',fmt(s.profit)+' 币')+row('可用资金',fmt(s.money)+' 币')+row('本厂已交付',fmt(s.count)+' '+v.e.unit)+row('经营时长',time(s.time))+
 s.plants.map((p,i)=>row(eras[i].year+' '+eras[i].old+' · '+short(p.units)+eras[i].unit,'+'+rateText(p.rate)+' /秒')).join('')+
 '<p>换代后，老厂保留换代时一半的常规产能作为固定收益，每家还给新厂增加 5% 装配速度。新厂需要重新升级设备和渠道。</p><small>常规产能按来单和装配中较慢的一项估计，不含三倍单、手动加速及老厂。合约切换时，未交付的订单交由老厂处理。</small>',
 [['了解本年代',()=>historyCard(s.i)],...(s.finished?[['继续经营轨道港',()=>{s.finished=false;modal.close();save();draw()}]]:[])])
}
function settings(){
 dialog('工厂设置','<p>把料盘拖到发亮的送料位，向下扳红色压杆，再向右推绿色推杆装箱。拖动空白处旋转视角，用滚轮或双指缩放。也可以点亮起的部件，或聚焦产线后按空格完成当前一步。建成第二条线后，进手动工位时机器人会接手另一条产线。自动装配升级只缩短机器用时。</p><p>资金按售价扣除成本后结算，每第 8 批利润翻三倍。升级批量从下一批生效。</p><p>'+(previewFactory?'点年份可以直接跳到对应工厂，切换时车间进度重置。':'点年份查看电池故事。')+'查看弹窗或切到后台时，经营暂停。</p><small>'+$('saveText').textContent+'</small>',
 [[s.muted?'开启音效':'关闭音效',()=>{s.muted=!s.muted;wake();sound();save();settings()}],['查看厂史簿',ledger],['重新开始',()=>dialog('重新开始？','<p>本局资金、手动工位升级、工厂、实验和交付记录都会清空。</p>',[['保留当前进度',()=>modal.close()],['确认重开',()=>{const muted=s.muted;s=Career.restore();s.muted=muted;window.dispatchEvent(new Event('labReset'));blocked=false;modal.close();if(previewFactory)loadPreview(0);else{put('saveText','进度自动保存在此浏览器');save(true);init()}},true]]),true]])
}
$('close').onclick=()=>modal.close();
$('log').onclick=$('ledger').onclick=ledger;
$('history').onclick=()=>historyCard(s.i);
$('settings').onclick=settings;
$('next').onclick=()=>{
 if(s.finished)return ledger();
 if($('next').disabled||s.count<eras[s.i].goal)return;
 if(s.i===5){advance(s);save();draw();ledger();return}
 const next=eras[s.i+1];
 dialog('进入 '+next.year+' 年？','<p>'+next.story+'</p><p>本厂转为托管，每秒贡献 '+rateText(stats(s).rate*.5)+' 币。'+(previewFactory?'试玩补足启动资金，下一代交一批就能继续。':'资金保留，新厂自动开工，渠道及设备重新起步。')+'</p>',
 [['开设'+next.place,()=>{if(advance(s)){if(previewFactory)primePreview();modal.close();init();save();sound(980);window.scrollTo(0,0)}}],['继续经营这里',()=>modal.close(),true]])
};
$('action').onclick=()=>{if(s.finished)return ledger();if(Works.hand(s)&&Works.station(s)!=='wait'){wake();const ev=Works.operate(s,Works.station(s));if(ev?.qty)flash(ev);else sound(450);draw();save();return}
 wake();flash(act(s));draw();save()};
let last=performance.now();
function sync(){last=performance.now();draw()}
modal.addEventListener('close',sync);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)save();
 else sync()
});
window.addEventListener('pagehide',()=>save());
setInterval(()=>{
 const now=performance.now(),dt=Math.min(2,(now-last)/1000);last=now;
 // 接线时由工位的前台时钟推进另一条线，暂停和收工弹窗不会重复计时。
 if(!document.hidden&&!modal.open&&!$('book').open&&!s.finished&&s.career.floor&&document.body.dataset.room!=='bench'){
  const event=step(s,dt);
  if(!$('plant').hidden){flash(event);draw()}
 }
},80);
setInterval(()=>{if(!document.hidden&&!modal.open)save()},5000);
function previewStage(i,era=0){
 if(!previewFactory)return;
 const muted=s.muted;
 s=Career.attach(fresh(),{day:[1,5,9][i],levels:[[],[3,3,2,2,1,0,0],BenchSim.max][i]},i!==0||era>0);
 for(let j=0;j<era;j++){s.count=eras[j].goal;advance(s)}
 s.muted=muted;s.money=5000;s.line=i?'auto':'hand';
 if(i===2)s.levels=[4,4,2];
 if(era){s.count=eras[era].goal-stats(s).qty;s.lot=0;s.work=0;s.auto=true}
 if(i||era){s.queue=4;Works.mode(s,false)}
 window.dispatchEvent(new Event('labReset'));
 last=performance.now();init()
}
function loadPreview(i){
 if(!previewFactory||!eras[i])return;
 const {discoveries,muted,career}=s;
 const old=career.bench;
 s=Career.attach(Object.assign(fresh(),{discoveries,muted}),{day:old.day,levels:old.levels,pieces:career.pieces,handBoxes:career.handBoxes,handCash:career.handCash},true);
 for(let j=0;j<i;j++){s.count=eras[j].goal;advance(s)}
 primePreview();last=performance.now();init()
}
function primePreview(){
 const {e,qty,base}=stats(s);
 Object.assign(s,{money:Math.max(s.money,5000,base*500),count:e.goal-qty,queue:4,auto:true,line:'hand',lot:0,work:0})
}
if(previewFactory){
 put('previewLink','正式存档 →');$('previewLink').href='./index.html';
 $('previewText').hidden=false;put('previewText','快速试玩 · 不存档　／　开通机器人线后，点年份即可切换车间');
 put('saveText','快速试玩 · 切换年份会重置车间，保留工位等级');
 $('timeline').setAttribute('aria-label','快速切换年代');
 if(/^[0-5]$/.test(stationParam)){previewStage(0,+stationParam)}
 else{
  previewStage(1);
  const params=new URLSearchParams(location.search);
  if(params.get('rates')==='1'){
   window.addEventListener('load',()=>requestAnimationFrame(()=>{
    if(document.body.dataset.room==='factory')document.querySelector('.shop').scrollIntoView({block:'start'})
   }),{once:true})
  }else if(!params.has('work'))loadPreview(0)
 }
}else{init();save()}
