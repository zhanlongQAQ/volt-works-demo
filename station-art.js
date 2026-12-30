'use strict';
// 机械插画和输入共用 Stations 的夹具坐标。厂区缩略图也直接取自这里。
function StationIllustrator({at,end,circ,rect,vert,hor,poly,text,line,arc,panel,shadow,clean,lightning,ctx}){
 const S=Stations,pi=Math.PI,T=2*pi,ink='#081c21',cream='#ffefcb',hot='#ffd064',green='#79ffd4',red='#ff794c';
 const steel=['#ebfbf6','#a5c1c4','#607984','#415861'],dark=['#58727b','#344750','#1a2a30','#102026'];
 const brass=['#fff4af','#e6b563','#b6793c','#805529'],copper=['#ffe0a0','#ffaf5c','#da5c27','#8b3e25'];
 const mono='Consolas,monospace';
 let c,t,mini;
 const number=(v,x,y,r,col)=>text(v,x,y,r,col,'center',800,mono);
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');circ(x,y,r,g)
 }
 function halo(x,y,r,col=hot){
  if(mini)return;
  at(x,y);const d=Math.sin(t*5);
  c.globalAlpha=.73+d*.23;circ(0,0,r+5+d*3,null,col,2);
  for(let i=0;i<4;i++){arc(0,0,r,.13,1.4,col,4.5);c.rotate(pi/2)}
  end()
 }
 function arrow(x,y,r,color,k=1){
  at(x,y,r,k);poly([-13,-13,0,-13,13,0,0,13,-13,13,0,0],color,ink,1);end()
 }
 function dash(a,b,co='#ffdd8b',w=4){
  at(0,0);c.setLineDash([8,10]);c.lineDashOffset=-t*28;line(a.x,a.y,b.x,b.y,co,w);end()
 }
 function lamp(x,y,on,color=green,r=6){
  circ(x,y+1,r+2,'#09191f','#9da5a1',1);
  circ(x,y,r,on?color:'#525955');if(on){glow(x,y,r*3,color+'');circ(x-1,y-1,r*.42,cream)}
 }
 function grip(x,y,w,n,color){
  for(let i=0;i<n;i++){
   line(x,y+i*10+2,x+w,y+i*10+2,'#ffffff33',4);line(x,y+i*10,x+w,y+i*10,color,5)
  }
 }
 function radio(j){
  shadow(16,10);panel(-320,-154,640,303,31,['#e88853','#bd5234','#863629','#602c26']);clean();
  rect(-310,-144,620,282,23,null,'#ffce8a',2);
  panel(-298,-132,456,258,16,['#50322d','#392522','#301f1b']);
  for(let i=0;i<15;i++){
   const a=S.cell(i),bad=i===j.bad,flip=bad?1-Math.min(j.check*2,1):0;
   at(a.x,a.y,pi*flip);
   panel(-37,-28,69,53,8,['#fffabf','#f9db99','#d69d64']);
   rect(10,-27,22,51,4,vert(-27,51,['#ff9e70','#e14c36','#9f2a21']),ink,1.6);
   rect(32,-13,6,23,2,vert(-13,23,steel),ink,1);
   line(-29,-2,-16,-2,ink,3.7);
   line(14,-2,27,-2,'#fffceb',3.5);line(20.5,-9,20.5,5,'#fffceb',3.5);
   for(let k=-10;k<=4;k+=5)line(k,-23,k,20,'#995c3838',1.5);
   end();
   if(bad&&!j.check&&(j.n===0||j.age>2||j.warn))halo(a.x,a.y,39)
  }
  panel(172,-131,122,259,13,['#ffe8a5','#ddab65','#d09c5e']);
  rect(181,-120,104,63,9,'#312826',ink,2);
  number(j.check?'22.5':'19.5',233,-98,31,j.check?green:hot);
  number('V',233,-71,17,cream);
  for(let i=-4;i<5;i++){
   const len=45-Math.abs(i)*4,y=-1+i*9;
   line(233-len,y+2,233+len,y+2,'#ffe6ac',5);line(233-len,y,233+len,y,'#583726',5)
  }
  circ(232,85,31,'#5e352b',ink,2);circ(232,81,27,vert(54,54,brass),cream,2);
  at(232,81,j.check?.88:-.54);line(0,-10,0,-25,ink,5);end();
  lamp(273,98,j.check);
  if(j.check)for(let i=0;i<3;i++)arc(284,0,22+i*12,-.68,.68,green,3.2)
 }
 function cog(x,y,r,n,phase){
  at(x,y,phase);
  for(let i=0;i<n;i++){rect(-r*.1,-r*1.09,r*.2,r*.23,1,'#eeb754','#824c2f',1);c.rotate(T/n)}
  circ(0,0,r*.91,vert(-r,2*r,brass),'#73402b',2);
  circ(0,0,r*.71,'#735140','#ffe994',1.5);
  for(let i=0;i<6;i++){line(0,0,0,r*.7,'#eac278',r*.13);c.rotate(T/6)}
  circ(0,0,r*.23,'#bc5541','#ffedb2',2);end()
 }
 function watch(j){
  // 机芯在右边，左边的小表盘同步显示验收结果。
  at(123,0);
  for(let sign of [-1,1]){
   at(0,sign*139);panel(-76,-28,152,54,9,['#a07c54','#674637','#412b26']);
   for(const x of [-65,65])for(let y=-18;y<22;y+=10)line(x,y,x,y+4,'#e9ba8a',2);end()
  }
  rect(133,-25,35,46,7,vert(-25,46,brass),ink,3);
  for(let k=142;k<168;k+=6)line(k,-21,k,17,'#644731',2);
  shadow(16,11);circ(0,0,150,hor(-150,300,['#896537','#ffe9b1','#c37e39','#fff3b0','#966233']),ink,4);clean();
  circ(0,0,143,null,cream,2);circ(0,0,134,vert(-134,268,steel),ink,4);
  for(let i=0;i<60;i++){line(0,-138,0,-142,'#644027',1.4);c.rotate(T/60)}
  circ(0,0,121,'#123d39','#ffecbc',3);
  for(let i=0;i<14;i++){arc(0,0,39+5.4*i,2.2,4.6,'#f6bf6360',1.5)}
  const phase=j.check*1.1+j.done;
  cog(-70,-8,43,19,phase);cog(-24,-72,32,15,-phase*1.32);cog(-70,62,25,13,-phase*1.56);
  at(51,-69,.49);panel(-41,-22,84,45,9,steel);
  for(let k=-25;k<27;k+=4)line(k,-20,k,20,'#b6512b',3.1);end();
  circ(32,30,74,vert(-50,157,steel),ink,3);circ(32,30,66,'#112d32',ink,3);
  rect(19,-20,26,98,6,hor(19,26,brass));
  circ(32,30,19,'#e1c085','#754323',2);text('+',32,29,25,ink);
  end();
  if(!j.check)halo(155,30,71,green);
  at(-197,-90);
  circ(0,0,68,vert(-68,136,brass),ink,3);circ(0,0,59,'#fff2cb','#6d4c30',3);
  for(let i=0;i<12;i++){line(0,-52,0,-46,ink,3);c.rotate(pi/6)}
  line(0,0,-25,-14,ink,5);line(0,0,24,-30,ink,4);
  at(0,0,phase*2.7);line(0,6,0,-46,'#e45d3c',3);end();circ(0,0,5,ink);end();
  if(!j.check&&!j.grab&&!mini){
   dash({x:-128,y:46},{x:73,y:34});arrow(-58,43,0,hot)
  }
  at(j.x,j.y);
  const lift=j.grab?1.09:1;c.scale(lift,lift);
  shadow(j.grab?20:9,j.grab?17:6);circ(0,5,61,vert(-60,126,steel),ink,2);clean();
  circ(0,0,61,hor(-61,122,['#85949a','#f1fff9','#96aaae','#effff9','#a5b0b6']),ink,2);
  circ(0,0,54,null,'#5b7278',2);circ(0,0,51,null,'#edf9eb',1);
  text('+',0,-23,29,'#344e57');number('1.55 V',0,3,21,'#344e57');number('Ag₂O',0,26,14,'#52676d');
  end();
  if(!j.grab&&!j.check)halo(j.x,j.y,67);
  at(240,59,j.check?-.22:-1.07);panel(-53,-9,68,18,6,steel);end()
 }
 function camera(j){
  shadow(16,11);panel(-285,-137,566,278,24,dark);clean();
  panel(-321,-84,77,175,14,dark);
  for(let x=-308;x<-254;x+=9)rect(x,-80,5,169,2,vert(-80,169,steel),ink,2);
  panel(-260,-119,309,235,18,steel);
  panel(-245,-105,279,204,14,dark);
  rect(-230,-90,249,176,10,'#0c2328',ink,3);
  at(-230,-90);c.clip();
  if(j.check){
   rect(0,0,249,176,0,vert(0,176,['#3a99a8','#ffc183','#dd7437']));
   circ(174,71,32,'#fff4aa');
   poly([0,106,62,43,142,117,185,92,249,108,249,176,0,176],'#47767b');
   poly([0,116,62,95,109,132,202,87,249,130,249,176,0,176],'#194453');
   for(let i=0;i<176;i+=4)line(0,i,249,i,'#06293232');
   circ(28,28,7,'#ff3b31');number('REC',63,28,20,'white');
   number('00:00:01',175,149,19,cream)
  }else{
   rect(88,66,66,39,6,null,'#719294',4);rect(156,77,7,16,2,'#719294');
   line(98,85,143,85,'#678586',3);number('STANDBY',124,128,16,'#88a2a5')
  }
  end();lamp(-247,128,j.check,red);
  number('VIDEO   /   Li-ion',-102,127,15,'#c4d4cb');
  panel(61,-124,209,254,13,['#22373f','#1f3139','#14202a']);
  for(const x of [75,250]){rect(x,-106,12,216,4,hor(x,12,steel),ink,2)}
  for(let x=117;x<235;x+=24)rect(x,67,13,45,3,vert(67,45,brass),ink,2);
  if(!j.check){for(let k=0;k<3;k++)arrow(173,5+k*27,pi/2,hot,.87)}
  at(173,-90+174*j.u);
  shadow(10,9);panel(-88,-68,176,136,15,dark);clean();
  rect(-77,-59,154,117,10,null,j.check?green:'#829897',2);
  grip(-61,-46,122,3,ink);number('Li-ion',0,0,23,cream);arrow(0,34,pi/2,j.check?green:hot,1.2);
  if(!j.check&&!mini)rect(-92,-72,184,144,18,null,hot,3);
  end();
  panel(121,137,104,18,6,j.check?[green,'#1d9477']:steel);
  if(j.check)lamp(100,143,true)
 }
 function pack(j){
  const teal=['#8aeddf','#379f9a','#267277','#125260'];
  shadow(12,10);panel(-316,-137,632,274,28,steel);clean();
  panel(-303,-123,606,244,19,dark);
  for(let i=0;i<5;i++){
   const x=i*110-220;
   panel(x-52,-106,104,208,12,teal);
   rect(x-47,-100,94,196,9,null,'#d2fff647',2);
   for(let dy=-26;dy<=26;dy+=8)line(x-37,dy,x+37,dy,'#164e58',4);
   if(i===0||i===4||j.check){rect(x-26,-15,52,31,6,'#123c47','#81d3cd',1.5);number('0'+(i+1),x,0,20,'#b8f7df')}
   for(const sign of [-1,1]){
    const plus=(sign>0)===(i%2===1),y=sign*69;
    rect(x-40,y-24,80,48,9,plus?'#923e27':'#19333f',ink,2);
    line(x-8,y,x+8,y,cream,3);
    if(plus)line(x,y-8,x,y+8,cream,3)
   }
  }
  for(const sign of [-1,1]){
   rect(276*sign-14,-52,28,104,6,'#182b35',ink,2);
   for(let i=-4;i<5;i++)line(276*sign-6,i*10,276*sign+6,i*10,'#779190',2)
  }
  for(let i=0;i<4;i++){
   const a=j.path[i],done=i<j.hits;
   at(a.x,a.y);panel(-37,-19,74,38,6,copper);
   for(const dx of [-24,24]){
    circ(dx,0,9,done?'#efefa5':'#913f22','#ffdf95',2);
    if(done)circ(dx,0,6,null,'#80652d',2)
   }
   if(done){
    rect(-40,-21,80,45,8,null,green,3);line(-7,0,-2,6,ink,3);line(-2,6,8,-6,ink,3)
   }
   end()
  }
  const target=j.path[Math.min(3,j.hits)];
  for(let i=1;i<4;i++){
   const a=j.path[i-1],b=j.path[i],m=(a.x+b.x)/2;
   if(i<j.hits)continue;
   dash(a,b,'#101e26b8',8);dash(a,b,cream,3);
   arrow(m,0,Math.atan2(b.y-a.y,b.x-a.x),i===Math.max(1,j.hits)?hot:cream,.86)
  }
  // 数控横梁随焊位移动，跨过电芯外壳时关束。
  panel(-307,-164,614,23,5,steel);line(-300,-151,300,-151,ink,5);
  for(let x=-291;x<300;x+=14)line(x,-161,x,-156,'#294450',1);
  if(!j.check)halo(target.x,target.y,40);
  const atPad=j.path[Math.max(0,j.hits-1)];
  const head=j.hits?atPad:target;
  at(head.x,-151);
  const d=j.hits?head.y+151:21;
  if(j.hits&&j.flash>0){
   rect(-9,0,18,d-15,4,hor(-9,18,steel),ink,2);
   rect(-18,d-55,36,33,8,hor(-18,36,copper),ink,2);
   poly([-13,d-23,13,d-23,6,d-11,-6,d-11],vert(d-23,13,steel),ink,2);
   line(0,d-10,0,d,'#bdffff',3);glow(0,d,30,'#7ceeff');circ(0,d,6,'white');
   for(let z=0;z<9;z++){
    const a=z*T/9,r=9+(z*331+t*147)%20;
    line(r*Math.sin(a),d+r*Math.cos(a),(r+9)*Math.sin(a),d+(r+9)*Math.cos(a),cream,2)
   }
  }
  panel(-42,-15,84,30,7,dark);lamp(-27,-1,j.hits>0,green,5);
  number(j.hits+' / 4',8,0,17,cream);end();
  for(const sign of [-1,1]){
   at(191*sign,140);panel(-77,-8,154,19,4,dark);
   for(let x=-64;x<=62;x+=17)line(x,-4,x-8,6,hot,5);end()
  }
  for(let k=0;k<4;k++)lamp(k*24-36,141,k<j.hits)
 }
 function orbit(j){
  at(-145,0);
  const progress=Math.min(1,j.u/j.aim);
  for(let i=0;i<8;i++){
   at(0,0,i*pi/4);
   rect(-29,-154,58,97,6,hor(-29,58,['#405879','#adc4df','#536485']),ink,3);
   for(let x=-20;x<=20;x+=10){
    rect(x-3,-149,6,70,2,vert(-149,70,['#b2eaff','#4191bd','#253652']),ink,1.2)
   }
   for(let r=0;r<4;r++){
    const y=-84-r*17;
    line(-25,y,25,y,'#132740',4);line(-25,y,25,y-12*progress,green,1.8)
   }
   end()
  }
  circ(0,0,93,vert(-93,186,steel),ink,3);
  circ(0,0,83,vert(-83,166,dark),ink,3);
  for(let i=0;i<28;i++){arc(0,0,71,i*T/28,(i+.65)*T/28,i<progress*28?green:'#597481',7)}
  glow(0,0,85,'#ff7e4a');circ(0,0,51,vert(-51,102,copper),ink,3);
  circ(0,0,41,'#5e2e2e','#ffd68a',2);lightning(0,0,1.24,hot);end();
  at(166,8);
  shadow(10,8);panel(-152,-149,304,292,26,['#3e536c','#233951','#1b243d']);clean();
  circ(0,0,133,'#0b1628','#5b819b',3);
  for(let i=0;i<=40;i++){
   const a=(i/40-.5)*4.6;
   at(0,0,a);line(0,-121,0,i%5?-116:-106,i%5?'#759bb7':cream,i%5?1.8:3.6);end()
  }
  const start=-pi/2-2.3,angle=start+4.6*j.aim;
  arc(0,0,99,start,start+4.6,'#273c50',10);
  if(j.u)arc(0,0,99,start,start+j.u*4.6,hot,7);
  arc(0,0,103,angle-.28,angle+.28,green,18);
  at(0,0,(j.u-.5)*4.6);
  circ(0,0,81,vert(-81,162,steel),ink,3);
  for(let i=0;i<32;i++){line(0,-79,0,-66,ink,3);c.rotate(T/32)}
  circ(0,0,64,vert(-64,128,dark),ink,3);
  poly([-12,-51,0,-102,12,-51],j.check?green:hot,ink,2);
  end();
  number(Math.round(j.u*100)+'%',0,-2,29,j.check?green:cream);
  text('散热开度',0,92,21,'#c6dcec');end();
  if(!j.check){
   const p=S.dial(j.u);halo(p.x,p.y,23)
  }
 }
 const products=[null,radio,watch,camera,pack,orbit];
 const palette=[null,['#552e28','#8b5036','#432526','#ffc178'],['#172f35','#25524b','#0e2027','#f4d69d'],['#272839','#414e5d','#191d2c','#9dded6'],['#193940','#245259','#0b212c','#79efdb'],['#0d1629','#1a2845','#070f20','#9fc3ff']];
 function background(l,i){
  c=ctx();const {w,h,top}=l,f=S.frame(l),[a,b,d,accent]=palette[i];
  rect(0,top-2,w,h-top+2,0,vert(top,h-top,[d,a,b,a,d]));
  if(i===5){
   for(let k=1;k<=380;k++)circ((k*147.51)%w,top+(k*46.1+k*k*.27)%(h-top),k%3*.66+.45,k%2?'#94bfff88':'#ffe5b485')
  }else{
   for(let x=w/2%42;x<w;x+=42)line(x,top,x,h,'#f1ffff0e');
   for(let y=top;y<h;y+=42)line(0,y,w,y,'#f1ffff0e')
  }
  const half=337*f.k;
  for(const side of [-1,1]){
   at(f.x,f.y);c.scale(side,1);
   const length=w/2-half;
   if(length>25){
    for(const y of [-89,89]){
     rect(half-35,y-10,length+40,20,2,vert(y-10,20,dark),ink,2);
     line(half,y,half+length,y,'#000f19',4)
    }
    panel(half-10,-136,Math.min(length,62),272,8,dark);
    for(let k=-5;k<=5;k++)line(half,k*13,half+Math.min(length,62)-23,k*13,ink,5);
    if(length>143)for(let k=80;k<=length-25;k+=34){
     line(half+k,-7,half+k+8,0,accent+'67',3);line(half+k,7,half+k+8,0,accent+'67',3)
    }
   }
   end()
  }
  const width=Math.min(w-12,680*f.k);
  rect(f.x-width/2,f.y-173*f.k,width,346*f.k,24,ink+'43',accent+'58',2)
 }
 function draw(l,s,v){
  c=ctx();t=v.t;mini=false;
  const j=s.job,i=j.i,o=S.specs[i],p=s.profile,{w,h,top}=l,f=S.frame(l),accent=palette[i][3];
  const xl=f.x,upper=f.y-174*f.k,lower=f.y+174*f.k;
  const big=f.margin>180,head=top+(upper-top)*.52;
  const on=s.guided&&p.levels[4],running=s.phase==='run',batch=p.levels[6]?3:1;
  const title=(v.tour?'自动演示 ×4　·　':'')+Works.eras[i].year+'　/　'+o.product;
  const how=j.warn?j.error:j.done?o.success:j.check?'正在检测…':on&&j.auto?'机械臂连续生产中':o.hint;
  const fee=(BenchSim.pay(p)+BenchSim.combo(s.streak+batch,p))*batch;
  const info=(running?(batch===3?'三批并联':'本批工钱'):'首批不计时')+'　·　+'+short(fee)+' 币';
  const sz=big?34:l.small?30:28;
  text(title,xl,head-(big?40:20),big?25:20,accent,'center',780,undefined,w-44);
  text(how,xl,head+(big?21:13),sz,j.warn?'#ffaf81':j.done?green:cream,'center',850,undefined,w-38);
  if(j.check&&!j.done)rect(xl-115,upper-9,230*j.check,4,2,green);
  at(f.x,f.y,0,f.k);
  products[i](j);end();
  const foot=lower+Math.min((h-lower)*.48,100);
  const wide=w>1000&&!big,space=wide?Math.min(980,w-82):Math.min(685,w-30);
  const fact=on?'长按空白处连装 · 可关闭联动':s.guided&&p.levels[1]===3&&i>1?'按住起点可自动完成本批':[null,'反装一节，整组少 3 V','弹片压紧触点，表芯通电','导轨定位，金属触点通电','汇流排连接相邻电芯','散热翼排出余热，维持温差'][i];
  if(wide){
   line(xl-space/2,foot-32,xl+space/2,foot-32,accent+'50',2);
   text(fact,xl-space/2,foot,22,'#d2e5de','left');
   text(info,xl+space/2,foot,24,hot,'right')
  }else{
   text(info,xl,foot-(big?24:14),big?30:24,hot);
   text(fact,xl,foot+(big?25:16),big?24:21,'#c4dace')
  }
  if(big&&h-foot>190){
   const y=foot+(h-foot)*.55;
   rect(xl-288,y-39,576,78,12,'#071e2c99',accent+'55',2);
   text(o.name+'　／　'+(p.levels[6]?'三批并联':on?'机械臂协作':'手动')+'　／　每批 '+short(s.qty)+' '+Works.eras[i].unit,xl,y,24,accent,'center',800,undefined,530)
  }
 }
 function sample(i){
  c=ctx();mini=true;t=0;const s={era:i};S.reset(s);products[i](s.job)
 }
 return {draw,background,sample}
}
