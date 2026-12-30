'use strict';
// 用同一套仪表、操作和奖励逻辑承载各年代的示意模型。
const Science=(()=>{
 const root=$('science'),screen=$('expDisplay'),panel=$('controls');
 const amber='#ffd476',mint='#79efcc',ice='#a4ceff',red='#ff9869',fog='#aec8c5',ink='#102e32';
 let key='',m={},steps=0,hold=0,settle=0;
 const text=(x,y,t,fill='#fff4cd',size=19)=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-weight="740" font-size="'+size+'" text-anchor="middle" dominant-baseline="central">'+t+'</text>';
 const rect=(x,y,w,h,fill,r=8,edge='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="2"/>';
 const dot=(x,y,r,fill,edge=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="2"/>';
 const path=(d,col=fog,w=4,fill='none')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const particle=(line,col,n=5,reverse=false)=>Array.from({length:n},(_,j)=>'<circle class="flow" r="5" fill="'+col+'"><animateMotion dur="2.4s" begin="-'+(2.4*j/n)+'s" repeatCount="indefinite" path="'+line+'" '+(reverse?'keyPoints="1;0" keyTimes="0;1" calcMode="linear"':'')+'/></circle>').join('');
 function board(content,label){
  screen.innerHTML='<svg viewBox="0 0 600 340" role="img" aria-label="'+label+'"><defs>'+
   '<linearGradient id="copperEdge" x2=".3" y2="1"><stop stop-color="#ffe7aa"/><stop offset=".55" stop-color="#f9b74b"/><stop offset="1" stop-color="#b56023"/></linearGradient>'+
   '<linearGradient id="metalEdge"><stop stop-color="#739693"/><stop offset=".43" stop-color="#e2eee3"/><stop offset="1" stop-color="#508381"/></linearGradient></defs>'+
   [[18,18],[582,18],[18,322],[582,322]].map(([x,y])=>dot(x,y,6,'#4c7471')+path('M'+(x-3)+' '+y+'h6',ink,2)).join('')+content+'</svg>';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)screen.firstChild.pauseAnimations()
 }
 const btn=(op,t)=>'<button type="button" data-op="'+op+'">'+t+'</button>';
 const control=(id,t,min,max,val,step)=>'<label>'+t+'<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+val+'" step="'+step+'"></label>';
 function measurements(...values){
  $('readouts').innerHTML=values.map(([name,val])=>'<div>'+name+'<strong>'+val+'</strong></div>').join('')
 }
 function explain(stage,task,note,fact){
  const row=Works.lesson(key);
  if(stage===steps&&!m.won){
   m.won=true;
   window.dispatchEvent(new CustomEvent('discovery',{detail:key}));
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('reward').animate?.([{transform:'translateY(4px)',boxShadow:'0 0 0 3px #abffda'},{transform:'none',boxShadow:'0 0 0 12px #abffda00'}],{duration:640})
  }
  const got=s.discoveries.includes(key);
  put('expProgress',m.won?'✓ 本次实验完成':'任务　'+(stage+1)+' / '+steps);
  put('expTask',m.won?'再调一次，看看变化':task);
  put('expNote',note);put('expFact',fact);
  $('reward').classList.toggle('won',got);
  put('bonusState',got?'✓ 已启用 · 可重复实验':'完成实验，自动启用');
  put('bonusName',row.tech);put('bonusEffect',row.bonus);
  $('nextExp').hidden=!m.won&&!got;
  if(key==='cell'){
   put('bonusState',got?'✓ 电话局已验收 · 合同生效':'电话局试单 · 验证通断后签约');
   put('bonusName',Contracts.terms(s,'cell'));
   put('bonusEffect',got?'回路接通，铃能响了。电话局为合格品加价。':'确认接通能响、断开能停，再接通一次。')
  }
  put('nextExp',key==='cell'?'1954 试单 · 让收音机响起来 →':row.i===5?'返回厂区 →':'下一个实验 · '+Works.lessons[row.i+1]?.device+' →')
 }
 function cell(){
  const on=m.gate&&m.closed;
  if(on&&!m.ringing){wake();sound(880)}m.ringing=on;
  if(on&&m.stage===0)m.stage=1;
  if(!m.closed&&m.gate&&m.stage===1)m.stage=2;
  if(on&&m.stage===2)m.stage=3;
  const circuit='M103 156V65H497V156';
  let svg=path('M103 156V65H161M216 65H497V156','#527a79',12)+path('M103 156V65H161M216 65H497V156',on?mint:fog,4);
  svg+=path(m.closed?'M161 65H216':'M161 65L208 34',amber,7)+dot(161,65,8,amber)+dot(216,65,8,amber);
  svg+=text(186,93,m.closed?'已合闸':'开关断开',amber,17)+text(468,37,'电子 e⁻ →',on?mint:fog,17);
  if(on)svg+=particle(circuit,mint,8);
  svg+=rect(302,26,101,77,'#163538',14,'#59807c')+path('M323 79Q331 69 331 51Q352 26 374 51Q374 69 382 79Z',ink,3,'url(#copperEdge)')+dot(352,84,7,amber);
  if(on)svg+=dot(352,63,50,'#ffd4661c','none')+path('M312 46Q301 61 313 73M392 46Q403 61 391 73',amber,4)+text(352,121,'铃响了',mint,17);
  svg+=rect(53,155,494,137,'#152e31',21,'#537f7b')+rect(67,167,466,112,m.gate?'#265c63':'#1d3b3b',15);
  svg+=rect(82,137,43,131,'url(#metalEdge)',7)+rect(453,150,86,120,'#795343',13,'#a77e56')+rect(483,137,27,126,'#142323',4,'#829698');
  svg+=text(140,120,'− 锌',ice)+text(468,120,'碳棒 +',red)+text(107,309,'锌失去电子',ice,18)+text(461,309,'二氧化锰得到电子',red,18);
  for(let i=0;i<10;i++)svg+=dot(154+i*30,193+(i%2)*48,7,i%2?ice:red);
  svg+=text(292,217,m.gate?'电解质 · 离子可移动':'离子通道已阻断',m.gate?mint:fog,19);
  if(on)svg+=particle('M165 183H421',red,4)+particle('M420 256H160',ice,4);
  if(!m.closed)svg+=path('M230 26v23m-7-7l7 7 7-7',mint,3);
  board(svg,'锌负极通过导线连接电话铃与正极。电池内部是电解质。');
  measurements(['外电路',m.closed?'闭合':'断开'],['理想端电压',m.gate?'1.5 V':'—'],['电话铃',on?'振铃中':'静音']);
  put('gateButton',m.gate?'阻断离子通道':'打开离子通道');put('switchButton',m.closed?'断开外电路':'合上开关');
  explain(m.stage,['让电话铃响起来','断开外电路','再让铃响一次'][m.stage],
   !m.gate?'即使外面的线接好了，里面的离子不能移动，反应也无法持续。先打开离子通道。':
   !m.closed?'两极之间仍有电压，但导线断开，电子无法持续流过铃。把上面的开关向下拖，或按「合上开关」。':
   '绿色亮点沿导线从锌负极流向正极。电池内的离子也在移动，避免电荷越积越多。',
   '锌容易失去电子，正极中的二氧化锰能得到电子。两极的化学反应释放能量，让电子经过外面的铃。碳棒负责导电。')
 }
 function lithium(){
  const charge=m.dir===1,run=m.dir!==0;
  const wire='M100 143V58H500V143';
  let a=path(wire,'#577673',11)+path(wire,run?mint:'#385756',4)+text(164,30,'电子 e⁻',mint,17);
  if(run)a+=particle(wire,mint,7,charge);
  a+=rect(236,22,128,74,'#102c30',12,'#639790')+text(300,45,charge?'外部电源':'摄像机',charge?amber:ice,17);
  if(charge)a+=path('M292 56H305L299 65H310L290 83L296 70H288Z',amber,2,amber);
  else a+=rect(274,59,38,24,red,5)+path('M314 66L326 60V82L314 77Z',red,2,red)+dot(283,67,3,'#fff');
  a+=rect(42,126,516,151,'#23464b',17,'#719490')+rect(59,141,151,120,'#162d34')+rect(390,141,151,120,'#513f36')+rect(290,133,20,136,'#6d8988',5);
  for(let j=0;j<5;j++){
   a+=rect(76,151+j*22,117,8,'#62858d',3)+rect(405,151+j*22,117,8,'#a77654',3);
   a+=rect(289,150+j*23,22,6,'#23464b',2)
  }
  for(let j=0;j<10;j++){
   const left=j<m.power/10;
   a+=dot((left?96:424)+(j%2)*72,165+Math.floor(j/2)*21,8,amber)
  }
  if(run)a+=particle('M192 200H410',amber,4,charge);
  a+=text(300,114,run?(charge?'← 充电':'放电 →'):'待机',run?mint:fog,17)+text(300,175,'锂离子 Li⁺',amber,18)+text(300,302,'隔膜',fog,18)+text(133,302,'负极 · 石墨',ice)+text(462,302,'正极 · 金属氧化物',red,18);
  a+=rect(419,15,122,24,'#102d33',5,'#86a49b')+rect(541,21,6,12,'#86a49b',2);
  for(let j=0;j<10;j++)a+=rect(425+j*11,20,8,14,j<m.power/10?(m.power<30?red:mint):'#345654',1);
  for(let j=0;j<3;j++)a+=rect(36+j*21,73,16,12,j<m.frames?amber:'#386363',2);
  a+=text(65,99,'已拍摄',fog,14);
  board(a,'锂离子在两极间穿过隔膜，电子通过外部电路流动。');
  clearTimeout(settle);
  if(run)settle=setTimeout(()=>{screen.querySelectorAll('.flow').forEach(el=>el.remove())},470);
  measurements(['电量',m.power+'%'],['记录画面',m.frames+' / 3'],['上次电子方向',run?(charge?'正极 → 负极':'负极 → 正极'):'无净流动']);
  explain(m.frames===3?2:m.charged?1:0,m.charged?'按住拍摄，录下三帧':'长按充电，充到 80%',
   !m.charged&&m.power<=10?'电量不足，外部电源要先把锂离子推回石墨一侧。':
   !run?'试着按住充电键。黄色的锂离子和绿色的电子会沿不同的路回到负极。':
   charge?'充电时，外部电源做功。锂离子穿过电解质回到石墨，电子沿导线回去。试试拍摄，观察方向。':
   '拍摄时，锂离子从负极移向正极，电子绕道摄像机。两条路径的方向都与充电时相反。',
   '充电使两极回到能量较高的状态。放电时，负极释放电子，正极接收电子，释放的能量供摄像机工作。亮点表示刚才一次操作的移动方向。')
 }
 function pack(){
  const count=2**m.mode,rows=4/count,v=count*3.2,cap=rows*2;
  const match=m.stage===0?count===2:count===4;
  let a=path('M58 262V48H542V262','#7aaba5',7);
  for(let j=0;j<rows;j++){
   const y=185+(j-(rows-1)/2)*51;
   a+=path('M58 '+y+'H542',ice,5);
   for(let i=0;i<count;i++){
    const x=300+(i-(count-1)/2)*118;
    a+=rect(x-49,y-19,98,38,'#2b6960',7,'#78d6b8')+rect(x+48,y-10,7,20,amber,2)+text(x-37,y,'−',ice)+text(x+35,y,'+',amber)+text(x,y,'3.2 V','#f4ffdf',16)
   }
  }
  a+=dot(58,48,12,ice)+dot(542,48,12,red)+text(58,48,'−',ink)+text(542,48,'+',ink);
  a+=rect(228,12,144,70,'#132e33',14,'#70908c');
  a+=path('M253 54V41L272 37L285 23H320L336 37L348 41V54Z',ink,3,m.spinning?mint:amber);
  a+=path('M287 27H316L325 37H279Z',ink,2,'#54818a');
  for(const x of [273,329]){
   a+=dot(x,56,12,'#15262e','#63857c')+dot(x,56,6,fog);
   if(m.spinning)a+=path('M'+(x-19)+' 50h-12M'+(x-19)+' 57h-19',mint,3)
  }
  a+=text(300,309,count+' 串 × '+rows+' 并　·　四枚相同电芯',mint,20);
  board(a,'四枚相同电芯组成 '+count+' 串 '+rows+' 并的电池包');
  measurements(['总电压',v.toFixed(1)+' V'],['安时容量',cap+' Ah'],['标称能量',(v*cap).toFixed(1)+' Wh']);
  const msg=m.spinning?(m.stage===1?'第一辆车启动了！下一辆需要更高电压。把更多电芯排进同一串。':'两个电机都通过测试了。比较三种排法，能量都是 25.6 Wh。'):
    m.failed?'这辆车的输入规格和电池包不匹配，保护开关保持断开。再调一次滑块。':
    match?'电压和容量都符合。按「试车」验证。':'滑动调整每一串的电芯数，观察电压、安时数和总能量。';
  explain(m.stage,m.stage===0?'小车 A · 6.4 V，4 Ah':'小车 B · 12.8 V，2 Ah',msg,
   '每枚电芯的化学反应提供 3.2 V、2 Ah。串联时电压相加，并联时安时数相加。电芯数相同，理想总能量不变。这里按精确匹配判定，实际续航还取决于负载和损耗。')
 }
 function space(){
  const delta=m.cold,output=delta*.02,lit=m.connected&&output>=3;
  const spread=14+delta*.44;
  let a='';
  for(let i=0;i<41;i++)a+=dot(20+i*97%556,15+i*113%310,1+(i%3)*.43,'#e5f6ec','none');
  a+=path('M161 167V65H444V166','#546f72',9)+path('M161 167V65H444V166',lit?mint:fog,3);
  if(lit)a+=particle('M161 167V65H444V166',mint,5);
  a+=rect(247,37,107,57,'#1b383d',13,'#809996')+text(300,65,lit?'信号发出':'信标',lit?mint:fog,18);
  if(lit)a+='<circle class="beaconRing" cx="300" cy="65" r="40" fill="none" stroke="#7fffd8" stroke-width="2"/>';
  if(lit)for(const d of [0,10,20])a+=path('M'+(366+d)+' '+(45-d*.4)+'q'+(16+d*.3)+' '+(20+d*.4)+' 0 '+(40+d*.8),mint,3);
  a+=rect(61,129,127,112,'#864837',18,red)+text(124,172,'衰变热','#ffe3ba',21)+text(124,207,'160 °C','#fff2c9',21);
  a+=rect(188,148,33,78,red)+rect(379,148,33,78,ice);
  for(let j=0;j<5;j++)a+=rect(229+j*30,150,21,74,j%2?'#70b4aa':'#ab92e0',3);
  if(delta)a+=path('M210 187H389M375 176L390 187L375 198',amber,2+delta/45);
  a+=rect(415,128,50,114,'#244456',9,ice);
  for(let j=0;j<6;j++){
   const y=134+j*19;
   a+=rect(447,y,spread,9,'#568eae',4,ice)
  }
  a+=text(492,111,(160-delta)+' °C',ice,20)+text(122,266,'热端',red)+text(300,250,'温差发电片',amber)+text(479,266,'散热翼',ice);
  a+=text(300,306,'教学模型　每相差 1 °C 产生 0.02 V',fog,17);
  board(a,'热源、温差发电片、散热翼和信标组成的探测器。');
  measurements(['两端温差',delta+' °C'],['理想电压',output.toFixed(1)+' V'],['信标',lit?'已点亮':m.connected?'低压保护':'未接通']);
  if(m.connected&&!delta)m.seenZero=true;
  if(lit&&m.seenZero)m.sent=true;
  explain(m.sent?2:m.seenZero?1:0,m.seenZero?'展开散热翼，让信标达到 3 V':'先收拢散热翼，接通信标',
   !m.seenZero?'先让两端都处于 160 °C。只要热端够热，信标就能亮吗？':
   !delta?'两端一样热，输出仍是零。向右拖动滑块，让冷端把热量散出去。':
   lit?'信标已点亮。试着收起一点散热翼，观察电压怎样改变。':!m.connected?'还需要接通信标。':'温差越大，电压越高。继续展开散热翼。',
   '探测器把放射性衰变释放的热量转成电能。不同材料的两端存在温差时能产生电压，这叫塞贝克效应。这里用假设的温度和系数模拟，2088 年为科幻场景。')
 }
 function silver(){
  const labels=['氧化银正极','隔膜','锌负极'];
  let a=rect(152,258,296,43,'url(#metalEdge)',15);
  for(let i=0;i<3;i++){
   const y=221-i*56;
   a+=rect(170,y,260,39,i<m.n?['#797492','#ece4bd','#95c6d4'][i]:'#23434a',13,'#89ada9');
   a+=text(300,y+20,i<m.n?labels[i]:'第 '+(i+1)+' 层',i<m.n?'#0c242b':fog)
  }
  a+=path('M152 277H75V50H260M340 50H520V129H430',m.on?mint:fog,5);
  a+=dot(300,50,39,m.on?mint:fog)+text(300,50,m.on?'走时':'停止',ink,16);
  if(m.on)a+=particle('M430 129H520V50H75V277H152',mint,8);
  board(a,'腕表电池剖面和外部电路');
  measurements(['已装入',m.n+' / 3'],['标称电压',m.n===3?'1.55 V':'—'],['开关',m.on?'合闸':'断开']);
  explain(m.on?4:m.n,m.n===3?'合上开关，观察腕表':'下一层放入'+labels[m.n],
   m.error?'顺序不对。正负极之间需要隔膜。':m.n===3?'两极都有了。断开开关仍有电压，但外面没有持续电流。':'按照下面的提示把材料装进电池，隔膜能让离子通过。',
   '放电时锌失去电子，氧化银中的银离子得到电子。电子在外电路经过腕表，内部离子移动，维持反应。')
 }
 const renderers={cell,lithium,pack,space,silver};
 function render(){
  renderers[key]();
  for(const b of panel.querySelectorAll('button')){
   const id=b.dataset.op;
   if(id==='gate'||id==='switch'||id==='beacon'){
    b.setAttribute('aria-pressed',String(id==='gate'?m.gate:id==='switch'?m.closed:m.connected))
   }
  }
 }
 function act(op){
  if(!key)return;
  if(key==='cell'){
   if(op==='gate')m.gate=!m.gate;
   if(op==='switch')m.closed=!m.closed
  }
  if(key==='lithium'){
   m.dir=op==='charge'?1:-1;
   const next=Math.max(0,Math.min(100,m.power+m.dir*10));
   if(next===m.power)return;
   if(m.charged&&next<m.power)m.frames=Math.min(3,m.frames+1);
   m.power=next;
   if(next>=80)m.charged=true
  }
  if(key==='pack'&&op==='test'){
   m.spinning=m.stage===0?m.mode===1:m.mode===2;
   m.failed=!m.spinning;
   if(m.spinning)m.stage=Math.min(2,m.stage+1)
  }
  if(key==='space'&&op==='beacon'){
   m.connected=!m.connected;put('beaconButton',m.connected?'断开信标':'接通信标')
  }
  if(key==='silver'){
   m.error=false;
   if(op==='power'&&m.n===3)m.on=!m.on;
   else if(+op===m.n){m.n++;window.savePieces(m.n)}
   else m.error=true
  }
  render()
 }
 let drag=null;
 function position(e){
  const svg=screen.firstElementChild;
  if(!svg)return null;
  const matrix=svg.getScreenCTM();
  return matrix&&new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
 }
 screen.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  const p=position(e);if(!p)return;
  if(key==='cell'&&p.x>134&&p.x<253&&p.y<110)drag={id:e.pointerId,y:p.y,op:'switch'};
  else if(key==='cell'&&p.x>132&&p.x<445&&p.y>164&&p.y<277)drag={id:e.pointerId,y:p.y,op:'gate'};
  else if(key==='space'&&p.x>411&&p.y>100&&p.y<260)drag={id:e.pointerId,op:'wings',x:p.x,base:m.cold};
  else return;
  screen.setPointerCapture(e.pointerId)
 });
 screen.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||drag.op!=='wings')return;
  const p=position(e);if(!p)return;
  const next=Math.max(0,Math.min(200,Math.round((drag.base+(p.x-drag.x)*2.25)/10)*10));
  if(next!==m.cold){m.cold=next;$('wings').value=next;render()}
 });
 screen.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const p=position(e),d=drag;drag=null;
  if(!p||d.op==='wings')return;
  if(d.op==='switch'&&Math.abs(p.y-d.y)>8){m.closed=p.y>d.y;render()}
  else act(d.op)
 });
 screen.addEventListener('lostpointercapture',()=>{drag=null});
 function stop(){clearInterval(hold);hold=0}
 function start(reset=false){
  stop();
  const row=Works.lesson(key);
  put('expEra',row.year+'　/　'+row.device+'实验　·　'+row.theme);put('expName',row.title);
  m={won:false,stage:0};
  if(key==='cell'){
   steps=3;m.closed=false;m.gate=false;
   panel.innerHTML='<button id="gateButton" data-op="gate"></button><button id="switchButton" data-op="switch"></button>'
  }else if(key==='lithium'){
   steps=2;Object.assign(m,{power:20,dir:0,frames:0,charged:false});
   panel.innerHTML=btn('charge','长按充电')+btn('film','长按拍摄')
  }else if(key==='pack'){
   steps=2;m.mode=0;
   panel.innerHTML=control('wiring','串联节数　1 / 2 / 4',0,2,0,1)+btn('test','试车')
  }else if(key==='space'){
   steps=2;Object.assign(m,{cold:0,connected:false});
   panel.innerHTML=control('wings','收拢　↔　展开散热翼',0,200,0,10)+'<button id="beaconButton" data-op="beacon">接通信标</button>'
  }else if(key==='silver'){
   steps=4;m.n=reset?0:s.career.pieces;if(reset)window.savePieces(0);
   panel.innerHTML=btn('2','锌')+btn('0','氧化银')+btn('1','隔膜')+btn('power','开关')
  }
  render()
 }
 panel.addEventListener('input',e=>{
  if(e.target.id==='wiring'){m.mode=+e.target.value;m.spinning=false;m.failed=false}
  else if(e.target.id==='wings')m.cold=+e.target.value;
  else return;
  render()
 });
 panel.addEventListener('pointerdown',e=>{
  if(key!=='lithium'||!e.target.dataset.op||e.button!==0||!e.isPrimary)return;
  const b=e.target;b.setPointerCapture(e.pointerId);
  stop();act(b.dataset.op);
  hold=setInterval(()=>{
   if(document.hidden||$('book').open||key!=='lithium'||(m.dir>0?m.power>=100:m.power<=0)){stop();return}
   act(b.dataset.op)
  },340)
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(type,stop);
 window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
 panel.addEventListener('click',e=>{if(e.target.dataset.op&&(key!=='lithium'||e.detail===0))act(e.target.dataset.op)});
 $('restartExp').onclick=()=>start(true);
 $('nextExp').onclick=()=>window.openRoom(Works.lessons[Works.lesson(key).i+1]?.id||'factory');
 function switchTo(name){
  stop();clearTimeout(settle);key=renderers[name]&&(name!=='silver'||$('lab').dataset.flat)?name:'';
  root.hidden=!key;
  if(key)start();else screen.replaceChildren()
 }
 return {switchTo}
})();
