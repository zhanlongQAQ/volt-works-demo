'use strict';
const $=id=>document.getElementById(id),put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
const {eras,fresh,stats,step,act,buy,advance,valid}=Works;
const key='volt-works-1896.v1', modal=$('dialog'), fmt=n=>Math.floor(n).toLocaleString('zh-CN');
const short=n=>{const k=n>=1e12?1e12:n>=1e8?1e8:n>=1e4?1e4:1;return k===1?fmt(n):Number((Math.floor(n/k*100)/100).toFixed(2))+({1e12:'万亿',1e8:'亿',1e4:'万'})[k]};
const sec=n=>Number(n.toFixed(2))+' 秒',time=n=>Math.floor(n/60)+' 分 '+Math.floor(n%60)+' 秒';
const rateText=n=>n<100?Number(n.toFixed(2)).toString():short(n);
const previewFactory=new URLSearchParams(location.search).get('preview')==='1';
let s=fresh(),audio,blocked=false;
if(!previewFactory)try{
 const data=localStorage.getItem(key);
 if(data){const item=JSON.parse(data);if(valid(item))s=item;else throw Error()}
}catch{blocked=true;put('saveText','存档不可用，进度暂存于本页')}
function save(){
 if(previewFactory||blocked)return;
 try{localStorage.setItem(key,JSON.stringify(s))}
 catch{blocked=true;put('saveText','浏览器存储受限，进度仅在本页有效')}
}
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
function init(){
 if(!s.line)s.line=s.auto?'auto':'hand';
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
 [3,0,1,2].forEach(k=>{
  const b=document.createElement('button');b.className='upgrade';b.id='buy'+k;
  b.innerHTML='<span class="symbol"><svg viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg></span><span><strong id="name'+k+'"></strong><small id="effect'+k+'"></small></span><span class="price" id="price'+k+'"></span>';
  b.onclick=()=>{if(buy(s,k)){wake();sound(665);draw();save()}};
  $('upgrades').append(b);
 });
 draw()
}
function bar(id,p){$(id).style.width=Math.min(100,p*100)+'%'}
function draw(){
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
 put('income',s.finished?'已完成':manual?'手动生产':s.auto?'常规产能 '+rateText(v.rate)+' 币/秒':'手动开工');
 const orderSlow=interval>cycle;
 let hint=previewFactory&&!ready?'快速试玩不存档，交一批就能换代。点年份会重置车间。':ready?'已达目标！进入下一年代会保留资金。':!s.auto?'攒 12 币请学徒，就能自动接单和开工。':orderSlow?'装配快，订单慢。先多找些客户。':'订单来得快，优先缩短装配时间。';
 if(!s.auto&&!ready&&s.money>=12)hint='资金够了！聘请学徒后就能自动开工。';
 if(s.levels[orderSlow?0:1]===6&&!ready)hint='速度已经很快了，提高每批的交付量。';
 if(s.levels.join('')==='663'&&!ready)hint='产线满级！下一批继续自动交付。';
 if(s.i===5&&ready)hint=s.finished?'远航舰队已经出发。':'五万组电源已送达，舰队准备起航。';
 if(manual&&s.auto&&!ready)hint='已解锁自动生产。随时切换，当前这批会接着做。';
 if(manual&&busy&&ready)hint='这批已经上料，装箱后就可以结算本期。';
 put('hint',hint);
 const levels=s.levels;
 const effect=['来单 '+sec(interval)+' → '+sec(interval*.7),'自动装配 '+sec(cycle)+' → '+sec(cycle*.7),'每批 '+fmt(qty)+' → '+fmt(e.lots[levels[2]+1]||qty)+' '+e.unit];
 for(let i=0;i<4;i++){
  const auto=i===3,cost=auto?12:costs[i],full=auto?s.auto:cost===undefined;
  const b=$('buy'+i);
  b.disabled=full||s.money<cost||s.finished;
  b.title=full?'已完成':s.money<cost?'还差 '+fmt(Math.ceil(cost-s.money))+' 币':'花费 '+fmt(cost)+' 币';
  put('name'+i,auto?(s.auto?manual?'学徒待命':s.i===0?'学徒值班':'自动生产':'聘请学徒'):e.shop[i]+' · '+levels[i]+' 级');
  put('effect'+i,auto?(s.auto?manual?'在产线上切到自动':'持续接单，可手动加速':'解锁自动上料、装配、交货'):!full?effect[i]:[sec(interval)+' 来一单',sec(cycle)+' 装一批','每批 '+fmt(qty)+' '+e.unit][i]);
  put('price'+i,full?(auto?'已解锁':'满级'):short(cost)+' 币')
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
 dialog(e.year+' · '+e.place,'<p><b>'+e.cell+' → '+e.device+'</b></p><p>'+e.story+'</p><p>'+e.fact+'</p><small>'+e.note+'</small><p>游戏定价每'+e.unit+' '+fmt(e.sell)+' 币，扣除成本赚 '+fmt(e.sell-e.cost)+' 币。每批从 '+fmt(e.lots[0])+' 增至 '+fmt(e.lots[3])+' '+e.unit+'。</p><small>订单、价格、利润和产量为虚构数值。年份代表应用节点。</small>',[...(i<3?[[i===2?'去腕表实验':'去收音机实验',()=>document.querySelector(i===2?'#museumNav [data-room=silver]':'#museumNav [data-room=radio]').click()]]:[]),['知道了',()=>modal.close()]])
}
const row=(name,value)=>'<div class="line ledger-line"><span>'+name+'</span><b>'+value+'</b></div>';
function ledger(){
 const v=stats(s);
 dialog(s.finished?'远航成功 · 经营报告':'厂史簿 · 经营账本',
 '<p>从街角的第一节电池，到'+v.e.place+'。</p>'+row('累计经营收益',fmt(s.profit)+' 币')+row('可用资金',fmt(s.money)+' 币')+row('本厂已交付',fmt(s.count)+' '+v.e.unit)+row('经营时长',time(s.time))+
 s.plants.map((p,i)=>row(eras[i].year+' '+eras[i].old+' · '+short(p.units)+eras[i].unit,'+'+rateText(p.rate)+' /秒')).join('')+
 '<p>换代后，老厂保留换代时一半的常规产能作为固定收益，每家还给新厂增加 5% 装配速度。新厂需要重新升级设备和渠道。</p><small>常规产能按来单和装配中较慢的一项估计，不含三倍单、手动加速及老厂。合约切换时，未交付的订单交由老厂处理。</small>',
 [['了解本年代',()=>historyCard(s.i)],...(s.finished?[['继续经营轨道港',()=>{s.finished=false;modal.close();save();draw()}]]:[])])
}
function settings(){
 dialog('工厂设置','<p>把料盘拖到发亮的送料位，向下扳红色压杆，再向右推绿色推杆装箱。拖动空白处旋转视角，用滚轮或双指缩放。也可以点亮起的部件，或聚焦产线后按空格完成当前一步。雇学徒或完成腕表实验就能切到自动。自动装配升级只缩短机器用时。</p><p>资金按售价扣除成本后结算，每第 8 批利润翻三倍。升级批量从下一批生效。</p><p>'+(previewFactory?'点年份可以直接跳到对应工厂，切换时车间进度重置。':'点年份查看电池故事。')+'查看弹窗或切到后台时，经营暂停。</p><small>'+$('saveText').textContent+'</small>',
 [[s.muted?'开启音效':'关闭音效',()=>{s.muted=!s.muted;wake();sound();save();settings()}],['查看厂史簿',ledger],['重新开始',()=>dialog('重新开始？','<p>本局资金、工厂、实验发现和交付记录都会清空。</p>',[['保留当前进度',()=>modal.close()],['确认重开',()=>{const muted=s.muted;s=fresh();s.muted=muted;window.dispatchEvent(new Event('labReset'));blocked=false;modal.close();if(previewFactory)loadPreview(0);else{put('saveText','进度自动保存在此浏览器');save();init()}},true]]),true]])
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
 else if(!previewFactory&&!blocked){
  try{const item=JSON.parse(localStorage.getItem(key));if(valid(item)){s=item;init()}}catch{}
 }
 sync()
});
window.addEventListener('pagehide',()=>{if(!document.hidden)save()});
setInterval(()=>{
 const now=performance.now(),dt=Math.min(2,(now-last)/1000);last=now;
 if(!document.hidden&&!modal.open&&!$('book').open&&!s.finished){
  const event=step(s,dt);
  if(!$('plant').hidden){flash(event);draw()}
 }
},80);
setInterval(()=>{if(!document.hidden&&!modal.open)save()},5000);
function loadPreview(i){
 if(!previewFactory||!eras[i])return;
 const {discoveries,muted}=s;
 s=Object.assign(fresh(),{discoveries,muted});
 for(let j=0;j<i;j++){s.count=eras[j].goal;advance(s)}
 primePreview();last=performance.now();init()
}
function primePreview(){
 const {e,qty,base}=stats(s);
 // 速览补给的资金不计入经营利润。交一批即可换代，仍可留下来继续经营。
 Object.assign(s,{money:Math.max(s.money,500,base*500),count:e.goal-qty,queue:4,auto:true,line:'hand',lot:0,work:0})
}
if(previewFactory){
 put('benchLink','返回速览');$('benchLink').href='./quick.html';$('benchLink').title='返回试玩升级树';
 put('previewText','速览 · 点年份换厂，交一批换代');
 put('previewLink','正式工厂 →');$('previewLink').href='./index.html';
 put('saveText','快速试玩 · 每代交一批即可换代，切换年份会重置车间');
 $('timeline').setAttribute('aria-label','快速切换车间，切换年份会重置车间');
 loadPreview(0)
}else init();
