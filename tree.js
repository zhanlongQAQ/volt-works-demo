'use strict';
const BenchTree=(()=>{
 const S=BenchSim,$=id=>document.getElementById(id),win=$('tree');
 const svg=(body,box='0 0 32 32')=>'<svg viewBox="'+box+'" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
 const symbols={
  clock:'<circle cx="16" cy="18" r="11"/><path d="M16 11v7l5 3M12 3h8m-4 0v4M25 9l2-2"/>',
  bit:'<path d="M3 23 18 8l6 6L9 29H3ZM16 10l6 6M8 19l5 5M21 11l7-7m-2 1 3-2-2 4"/>',
  magnet:'<path d="M4 5v12a12 12 0 0 0 24 0V5h-7v12a5 5 0 0 1-10 0V5ZM4 11h7m10 0h7"/>',
  coin:'<circle cx="16" cy="16" r="13"/><path d="m11 9 5 6 5-6m-5 6v9m-5-9h10m-10 4h10"/>',
  grip:'<path d="M4 28h15l-2-4H6ZM10 23 5 12l5-3 6 14M12 9l9-4 3 5-10 6M24 10v6m-4 5v-4l4-2 4 2v4"/><circle cx="8" cy="10" r="4"/>',
  belt:'<rect x="2" y="17" width="28" height="10" rx="5"/><path d="M9 17V5h14v12m-7-12v5M7 22h1m7 0h2m7 0h1"/>',
  bot:'<rect x="5" y="9" width="22" height="18" rx="5"/><path d="M16 9V4M2 14v7m28-7v7M11 15v2m10-2v2m-9 5h8"/><circle cx="16" cy="3" r="1"/>'
 };
 const mark={owned:svg('<path d="M6 17l7 7L27 8"/>'),locked:svg('<rect x="7" y="14" width="18" height="14" rx="3"/><path d="M11 14V9a5 5 0 0 1 10 0v5M16 19v4"/>')};
 // 说明板采用同一套双色机械图标，外圈刻度标记当前分支等级。
 function drawing(n){
  let ring='';
  for(let i=0;i<60;i++)ring+='<path d="M0 -47v'+(i%5?3:7)+'" transform="rotate('+i*6+')" stroke-width="'+(i%5?1:2)+'"/>';
  return svg('<g transform="translate(109 54)" stroke="#244842"><path d="M-96 0h192M0-53V53" stroke-dasharray="3 4" opacity=".42" stroke-width="1"/><circle r="48" fill="#fffae8" stroke-width="2"/><circle r="40" stroke="#98a49a" stroke-width="1"/>'+ring+
  '<circle r="34" fill="'+n.color+'"/><g transform="translate(-25 -25) scale(1.56)" stroke-width="2.1">'+symbols[n.icon]+'</g>'+
  '<path d="m-32-31-13-12h-34m110 76 11 9h37" stroke-width="1.5"/><circle cx="-79" cy="-43" r="3" fill="#28524d"/><circle cx="79" cy="42" r="3" fill="#28524d"/></g>','0 0 218 108')
 }
 const pos=n=>n?{x:n.x,y:[5,20,37.5,55,72.5,90][n.row]}:{x:50,y:5};
 let selected='t1',getState,api,preview;
 const buttons=new Map();
 const parts={
  d1:['快检夹具'],d2:['高速检测'],d3:['伺服检测'],
  m1:['辅助定位','扩大容差','提高放置、推入和路径操作的容错范围。'],
  m2:['精准定位','自动吸附','更远就能对准电池座、滑轨或焊位。'],
  m3:['动作联动','抓住即跟随','按住起始部件即可自动完成后续动作，串联检验仍需找出反装的电芯。'],
  arm:['自动送件臂','长按连装','按住工作台任意位置，机械臂执行本工位的操作并连续送件。松开停止送料。'],
  rush:['密集发货','换件 +50%','验收后更快送入下一批，换件用时从 0.30 秒减至 0.20 秒。'],
  auto:['并联装配头','一次交三批','长按连续送件，每次验收三批。机器人线独立生产。'],
  t1:['弹性排班','15 秒','每班从 10 秒延长到 15 秒，多接几批订单。']
 };
 const modern=()=>!!getState().s.job;
 const title=n=>modern()&&parts[n.id]?parts[n.id][0]:n.title;
 function effect(p,n){
  switch(n.track){
   case 0:return Number(S.duration(p,n.level).toFixed(3))+' 秒';
   case 2:return (modern()?'每批 ':'每盒 ')+short(S.pay(p,n.level))+' 币';
   case 3:return S.period(p,n.level)+' 秒';
   default:return (modern()&&parts[n.id]?.[1])||n.brief
  }
 }
 function renderGraph(p){
  const links=[];
  for(const n of S.nodes){
   const state=S.offer(p,n),b=buttons.get(n.id),pt=pos(n);
   b.querySelector('b').textContent=title(n);
   b.querySelector('small').textContent=effect(p,n);
   b.className='tech '+state;b.setAttribute('aria-pressed',String(selected===n.id));
   b.title=title(n)+' · '+effect(p,n)+' · '+(state==='owned'?'已装配':n.price+' 币');
   b.setAttribute('aria-label',b.title);
   b.querySelector('.cost').innerHTML=(state==='locked'?mark.locked:'')+(state==='owned'?mark.owned+' 已装配':n.price+' 币');
   for(const pr of n.need.length?n.need:['']){
    const prev=S.lookup.get(pr),src=pos(prev);
    const bend=(pt.y+src.y)*.5;
    const d='M'+src.x+','+src.y+' V'+bend+' H'+pt.x+' V'+pt.y;
    const wired=!prev||S.owns(p,prev),hot=wired&&selected===n.id;
    const color=hot?'#fff5c4':wired?n.color:'#54716f';
    links.push('<path d="'+d+'" stroke="'+color+'" opacity="'+(wired?1:.68)+'" stroke-width="'+(hot?4:2.6)+'" vector-effect="non-scaling-stroke"/>')
   }
  }
  $('paths').innerHTML='<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke-linejoin="round">'+links.join('')+'</svg>';
 }
 function render(){
  const {p,s,owner}=getState(),n=S.lookup.get(selected),state=S.offer(p,n),run=s.phase==='run';
  const done=s.phase==='done',task=Stations.specs[s.era],job=!!s.job;
  $('treeRoot').textContent=job?task.name:'接线台';
  $('toolLabel').textContent=job?'验收用时':'单颗用时';
  $('payLabel').textContent=job?'每批工钱':'每盒工钱';
  $('treeSub').textContent=preview?'快速试玩　/　不存档':'厂区　/　'+task.name;
  $('funds').textContent=short(p.bank)+' 币';
  $('result').innerHTML=done?'<b>第 '+(p.day-1)+' 班　+'+short(s.cash+s.botCash)+' 币</b><span>手动 +'+short(s.cash)+'　机器人 +'+short(s.botCash)+'　最高 '+s.peak+' 连</span>':
   run?'<b>已暂停　剩 '+s.seconds.toFixed(1)+' 秒</b><span>本班待结算 '+short(s.cash)+' 币</span>':'<b>第 '+p.day+' 班</b><span>交货纪录 '+p.best+' 批</span>';
  $('treeTitle').textContent=done?(job?task.name+' '+s.good+' 批':'接线 '+s.good+' 盒'):'工位升级树';
  $('factory').textContent=run?'结算回厂区 ←':'← 返回厂区';
  const build=$('buildNow');
  build.hidden=owner.career.floor||run;
  build.disabled=!Career.equipped(owner)||p.bank<Career.cost;
  build.textContent=!Career.equipped(owner)?'先装一项升级':p.bank<Career.cost?'建线差 '+Math.ceil(Career.cost-p.bank)+' 币':'建机器人线 · 24 币';
  $('progress').textContent=p.levels.reduce((a,b)=>a+b,0)+' / '+S.nodes.length;
  $('length').textContent=S.period(p)+' 秒';$('bit').textContent=Number(S.duration(p).toFixed(3))+' 秒';$('rate').textContent=short(S.pay(p))+' 币';
  $('branch').textContent=(job&&n.track===1?'定位':n.name)+'  /  '+String(n.level).padStart(2,'0');
  $('diagram').innerHTML=drawing(n);$('choice').textContent=title(n);$('gain').textContent=effect(p,n);
  $('meaning').textContent=n.track===2?'提高工位单价。这项合同下，每批可赚 '+short(S.pay(p,n.level))+' 币，另算连击。':
   n.track===3&&p.has('lithium')?'本级工时 '+S.period(p,n.level)+' 秒，已计入续航电源的 3 秒加成。':
   job&&n.track===0?'本级单批验收时间 '+effect(p,n)+'。'+(p.has('pack')?'已计入并联驱动加成。':'')+'操作用时取决于你自己。':
   job&&parts[n.id]?.[2]?parts[n.id][2]:
   n.track===0&&p.has('pack')?'并联驱动已生效，装上这一级批头后单颗用时 '+effect(p,n)+'。':n.desc;
  const parents=n.need.map(id=>S.lookup.get(id));
  $('requires').replaceChildren();
  if(!parents.length)$('requires').textContent='基础分支，开局即可选购';
  else{
   $('requires').append('前置 ');
   for(const a of parents){
    const b=document.createElement('button');b.textContent=(S.owns(p,a)?'✓ ':'')+a.title;
    b.onclick=()=>select(a.id);$('requires').append(b)
   }
  }
  const buy=$('buy');
  buy.disabled=state!=='can'||run;
  buy.textContent=state==='owned'?'✓ 已装配':run?'收工后可升级':state==='locked'?'先完成前置升级':state==='short'?'还差 '+Math.ceil(n.price-p.bank)+' 币':'装配　−'+n.price+' 币';
  $('work').textContent=run?'继续本班 →':done?'开始下一班 →':p.levels[4]?'长按连装 →':'回到工位 →';
  $('tour').disabled=run;
  $('safety').textContent=preview?'切换阶段会重置试玩进度':!api.saved()?'当前无法保存进度':owner.career.floor?'两线共用资金 · 机器人每交一批也计连击':'买一项升级，再攒 24 币建机器人线';
  const split=done&&owner.career.floor;
  $('safety').classList.toggle('splitPay',split);
  if(split)$('safety').textContent='手动 +'+short(s.cash)+'　机器人 +'+short(s.botCash);
  if(!build.hidden&&!build.disabled)$('safety').textContent='现在可以建第二条线，操作时机器人也会交货。';
  renderGraph(p)
 }
 function select(id){selected=id;render()}
 function open(prefer){
  const {p}=getState();
  selected=prefer||S.nodes.find(n=>S.offer(p,n)==='can')?.id||S.nodes.find(n=>S.offer(p,n)==='short')?.id||'auto';
  render();if(!win.open)win.showModal();win.scrollTop=0;
  const build=$('buildNow');
  (!build.hidden&&!build.disabled?build:$('work')).focus({preventScroll:true})
 }
 function init(actions){
  api=actions;getState=api.getState;preview=api.preview;
  for(const n of S.nodes){
   const b=document.createElement('button'),pt=pos(n);
   b.type='button';b.dataset.node=n.id;b.style.cssText='--accent:'+n.color+';left:'+pt.x+'%;top:'+pt.y+'%';
   b.innerHTML='<span class="badge">'+svg(symbols[n.icon])+'</span><span class="techText"><b>'+n.title+'</b><small>'+n.brief+'</small></span><span class="cost"></span>';
   b.onclick=()=>select(n.id);
   $('tech').appendChild(b);buttons.set(n.id,b)
  }
  $('buy').onclick=()=>{
   const {p,s}=getState();if(s.phase==='run'||!S.upgrade(p,selected))return;
   api.purchased();render();
   if(typeof $('buy').animate==='function')$('buy').animate([{transform:'scale(.95)'},{transform:'scale(1)'}],{duration:230})
  };
  $('work').onclick=()=>api.close(false);
  win.oncancel=e=>{e.preventDefault();api.close(false)};
  if(preview){
   $('presets').hidden=false;
   $('tour').onclick=()=>api.close(true);
   for(const b of document.querySelectorAll('[data-stage]'))b.onclick=()=>preset(+b.dataset.stage)
  }
 }
 function preset(i){
  if(!preview)return;
  api.preset(i);
  for(const b of document.querySelectorAll('[data-stage]'))b.setAttribute('aria-pressed',String(+b.dataset.stage===i));
  open(['t1','arm','auto'][i])
 }
 return {open,init,preset}
})();
