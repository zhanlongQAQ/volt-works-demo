'use strict';
// 接线工位原创画面。固定部分先绘入离屏图层，螺丝、夹具、批头和传送带各自运动。
const BenchArt=(()=>{
 const TAU=Math.PI*2,pi=Math.PI, clamp=BenchSim.clamp;
 let c,L,seed=113,era=0;
 const label=()=>['1.5 V','22.5 V','1.55 V','Li-ion','EV','RTG'][era];
 const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const ink='#151b19',brass=['#ffe8a0','#d19340','#f9d17b','#98602b'],silver=['#96a3a2','#f2f4e3','#a5b0a9','#697d7e','#3a5053'];
 const enamel=['#526968','#314848','#253e40','#193032'];
 const font='"Microsoft YaHei","PingFang SC",system-ui,sans-serif';
 function at(x,y,r=0,k=1){c.save();c.translate(x,y);if(r)c.rotate(r);if(k!==1)c.scale(k,k)}
 function end(){c.restore()}
 function paint(fill,edge,lw=2){
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
 }
 function grad(x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g;
 }
 const vert=(y,h,colors)=>grad(0,y,0,y+h,colors),hor=(x,w,colors)=>grad(x,0,x+w,0,colors);
 function rect(x,y,w,h,r,f,s,l=2){
  c.beginPath();
  if(!r)c.rect(x,y,w,h);
  else if(c.roundRect)c.roundRect(x,y,w,h,r);
  else{r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
  paint(f,s,l)
 }
 function circ(x,y,r,f,s,l){c.beginPath();c.arc(x,y,r,0,TAU);paint(f,s,l)}
 function line(x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,col,w)}
 function poly(a,f,s,w){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();paint(f,s,w)}
 function text(str,x,y,size,color,align='center',weight=800,face=font,max=9999){
  c.fillStyle=color;c.font=weight+' '+size+'px '+face;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y,max)
 }
 function arc(x,y,r,a,b,col,w){c.beginPath();c.arc(x,y,r,a,b);paint(null,col,w)}
 function shadow(blur=14,y=7,x=2,col='#130b07a8'){c.shadowColor=col;c.shadowBlur=blur*L.d;c.shadowOffsetY=y*L.d;c.shadowOffsetX=x*L.d}
 function clean(){c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0}
 function bolt(x,y,r=5,rot=.42){
  at(x,y,rot);circ(0,0,r+1.7,'#0f1516');circ(0,-.7,r,vert(-r,2*r,['#c6c6a6','#7e8981','#4d6163']));
  line(-r*.64,.9,r*.64,.9,'#ffffff8a',r*.24);line(-r*.64,0,r*.64,0,'#1b2625',r*.32);end()
 }
 function corners(x,y,w,h,d=12,r=4.5){for(let i of [x+d,x+w-d])for(let j of [y+d,y+h-d])bolt(i,j,r,(i+j)*.3)}
 function panel(x,y,w,h,r,colors=enamel,stroke='#111b1b'){
  rect(x,y+5,w,h,r,stroke,stroke,2);rect(x,y,w,h,r,vert(y,h,colors),stroke,2.5);
  rect(x+2,y+2,w-4,h-6,r-2,null,'#fff9c634',2)
 }
 function lightning(x,y,k,col){
  at(x,y,0,k);poly([0,-23,-14,3,-2,3,-7,23,15,-6,3,-6,10,-23],col);end()
 }
 function wood(){
  const {w,h,cy,bh}=L;
  rect(0,0,w,h,0,'#3d201b');
  const tones=[['#aa5932','#af5e30','#8e4624'],['#ac5d37','#b86c39','#9c4f28'],['#904323','#ac5931','#974627'],['#be6d39','#ac532b','#863d23']];
  for(let j=0,y=-38;y<h;j++){
   const ph=90+Math.round(rng()*53);
   at(0,y);rect(0,0,w,ph-3,0,vert(0,ph,tones[j%4]));
   line(0,1,w,1,'#f6ac665e',3);line(0,ph-4,w,ph-4,'#41281999',2);
   rect(0,0,w,ph-3,0);c.clip();
   const knots=[rng()*w,rng()*w],ky=rng()*ph;
   for(let i=0;i<84;i++){
    const x=rng()*w*1.3-w*.3,len=rng()*w*.8+40,base=rng()*ph,f=rng()*10,a=rng()*4;
    c.beginPath();for(let u=x;u<x+len;u+=12){
     const k=Math.exp(-(((u-knots[0])/80)**2)-(((base-ky)/25)**2));
     c.lineTo(u,base+a*Math.sin(f+u*.013)+Math.sin(f*.4+u*.033)*.8+k*(base>ky?13:-13))
    } paint(null,i%4?'#45190b30':'#ffbc7540',rng()*1.6+.3)
   }
   for(let r=2;r<14;r+=3){
    c.beginPath();c.ellipse(knots[0],ky,r*2.8,r*.72,.08,0,TAU);paint(r===2?'#542215':null,'#4a1c0f77',1.1)
   }
   if(j%2===0){const x=knots[1];line(x,0,x,ph,'#361d1399',2);line(x+2,0,x+2,ph,'#ffba7844',2);
    for(const a of [-13,13])for(const b of [19,ph-18])circ(x+a,b,3,'#49251a','#b87645',1)}
   end();y+=ph
  }
  for(let j=0;j<w*h/70;j++){rect(rng()*w,rng()*h,rng()*4+.5,rng()*1+.3,0,rng()>.48?'#ffdb9126':'#220d0c32')}
  const shade=c.createRadialGradient(w*.46,cy,w*.14,w*.5,cy,Math.hypot(w,h)*.57);
  shade.addColorStop(0,'#ffcd771e');shade.addColorStop(.63,'#652a1617');shade.addColorStop(1,'#170d0abf');
  rect(0,0,w,h,0,shade);
  rect(0,cy-bh/2-29,w,22,0,vert(cy-bh/2-29,22,['#12090500','#12090580']));
  rect(0,cy+bh/2,w,40,0,vert(cy+bh/2,40,['#170b09b5','#120a0500']))
 }
 function tray(x,y,k){
  at(x,y,.08,k);
  shadow(8,7);panel(-90,-39,183,78,15,['#7c8984','#536765','#344746']);clean();
  rect(-82,-31,167,61,10,vert(-31,61,['#192728','#354646']),'#90a19a',2);
  for(const [a,b,t] of [[-57,2,.7],[-8,-6,1.9],[27,10,-.7],[55,-6,1.2],[-23,13,2.6],[-33,-9,1.5],[2,3,.34]]){
   at(a,b,t);rect(-4,-15,8,28,2,hor(-4,8,silver),ink,1.4);
   for(let n=-11;n<=6;n+=4)line(-4,n,4,n+3,'#172424',1.3);
   rect(-9,7,18,8,2,hor(-9,18,silver),ink,1.8);end()
  }
  end()
 }
 function namePlate(x,y,k){
  at(x,y,-.028,k);shadow(9,6);
  panel(-151,-44,302,88,11,['#315e56','#224942','#183632']);clean();
  rect(-144,-37,288,74,7,null,'#d2a661',1.4);
  circ(-99,0,26,'#f6be5b','#1a2b28',3);lightning(-99,0,.82,'#293d38');
  text('百年电池厂',28,-11,30,'#ffe7b0','center',900);
  text('VOLT  WORKS   •   '+eras[era].year,28,19,13,'#e2b36c','center',700,'Consolas,monospace');
  bolt(-132,0,5);bolt(132,0,5);end()
 }
 function phone(x,y){
  at(x,y);const a='#4c4435';
  rect(-23,-46,46,92,3,null,a,2);rect(-20,-42,40,73,1,null,a,1.5);
  for(let i of [-9,9]){circ(i,-29,7,null,a,1.5);circ(i,-29,2,a)}
  circ(0,0,11,null,a,2);circ(0,0,7,null,a,2);circ(0,0,4,a);
  line(-21,24,21,24,a,3);line(-21,20,21,20,a,1.5);
  line(-33,-19,-22,-19,a,2);rect(-36,-25,7,28,3,a);poly([-37,-1,-41,9,-25,9,-30,-1],a);
  c.beginPath();c.moveTo(-33,8);c.bezierCurveTo(-55,54,-4,67,-3,46);paint(null,a,2);
  line(23,0,33,0,a,2.5);line(33,0,33,12,a,2);line(33,12,38,12,a,3);end()
 }
 function ticket(x,y,k){
  at(x,y,-.056,k);shadow(11,7);
  rect(-188,-79,376,159,3,vert(-79,159,['#f2dda8','#ffebbd','#edd6a6']),'#684827',1.3);clean();
  for(let i=0;i<220;i++){circ(rng()*360-180,rng()*145-72,rng()*1.4,'#8453231c')}
  rect(-178,-69,356,139,1,null,'#8254369a',1.4);
  line(-89,-60,-89,59,'#74563aaa',1.6);if(!era)phone(-133,-4);else{text(String(eras[era].year),-133,-5,20,'#5a4330')}
  text(eras[era].buyer,-70,-41,23,'#392f25','left',900,font,152);
  text('订  单',153,-41,16,'#a34229','right');
  c.setLineDash([5,4]);line(-70,-20,156,-20,'#856243',1.5);c.setLineDash([]);
  text(eras[era].device,-70,4,22,'#533c29','left',700,font,143);
  text(label(),156,4,22,'#533c29','right',800,'Consolas,monospace');
  text(stats(s).qty>1?'每盒交付 '+short(stats(s).qty)+' '+eras[era].unit:'两端固定后交货',-70,41,18,'#8f482b','left');
  rect(-71,-89,109,25,1,'#e8cc8ed1');for(let i=-70;i<36;i+=4)line(i,-88,i+8,-65,'#fff3b652',.75);
  end()
 }
 function meter(x,y,k,reading){
  at(x,y,.043,k);
  if(reading===null){
   shadow(12,7);panel(-131,-82,262,162,17,['#495e57','#29433e','#182f2c']);clean();
   corners(-131,-82,262,162,15,5);rect(-108,-66,216,105,15,'#112123','#779087',2);
   rect(-101,-58,202,90,11,vert(-58,90,['#ccad78','#ffedb7','#e0d09d']),'#0f1515',3);
   const start=-2.31,step=1.48/16;
   for(let i=0;i<=16;i++){
    const a=start+i*step;at(0,72,a);line(106,0,i%4===0?92:99,0,i>13?'#bd4226':'#463b2b',i%4===0?3:1.6);end()
   }
   for(let i=0;i<=4;i++){
    const a=start+i*step*4;text(String(era?i*25:i*.5),Math.cos(a)*81,72+Math.sin(a)*81,13,'#392c21')
   }
   text(era?'%':'V',0,13,19,'#3a3429','center',900,'Georgia,serif');
   text(era?'检 测 进 度':'出 厂 检 测',17,59,15,'#e4cf9f');circ(-51,58,8,ink)
  }else{
   rect(-99,-56,198,86,10);c.clip();
   const a=-2.31+1.48*reading/2;
   at(0,72,a);poly([0,-3,105,-1,109,0,105,1,0,3],'#a72c1d');end()
  }
  end();
  if(reading!==null){at(x,y,.043,k);led(-51,58,6,reading>1.34,'#7effab');end()}
 }
 function led(x,y,r,on,col='#68efcb'){
  circ(x,y,r+2,ink);if(on)shadow(12,0,0,col);circ(x,y,r,on?col:'#334343');clean();circ(x-r*.28,y-r*.36,r*.32,on?'#ffffed':'#657874')
 }
 function housing(){
  const {w,cy,bh,side}=L;
  for(const sign of [1,-1]){
   at(sign===1?0:w,cy);c.scale(sign,1);
   const h=bh+84;
   shadow(21,6,sign*5);panel(-25,-h/2,side+20,h,16,['#617579','#3a5455','#20383c']);clean();
   const sz=clamp(side*.17,12,21);
   at(0,0);rect(side-sz-7,-h*.5+10,sz,h-18,3,'#f4b641','#182426',2);c.clip();
   for(let y=-h*.5-16;y<h*.5;y+=35)poly([side-sz-9,y,side,y+sz,side,y+sz+18,side-sz-9,y+18],'#24292b');
   end();
   const d=side-sz-19;
   for(let y of [-h*.5+21,h*.5-21])bolt(d-4,y,6,1.6+y);
   rect(-14,-bh*.5+14,d+11,bh-28,9,'#182a2c','#71827d',1);
   for(let i=-3;i<=3;i++){rect(-7,i*19-4,d-6,9,4,'#0b181b','#455652',1.4);line(0,i*19-2,d-18,i*19-2,'#030709',2)}
   led(d*.45,-bh*.5+31,6,true,'#63f1c6');end()
  }
 }
 function track(){
  const {w,cy,bh}=L;
  for(let n of [-1,1]){
   const y=cy+n*bh/2;
   rect(0,y-17,w,34,0,vert(y-17,34,['#1c3032','#94a29a','#405254','#202d31','#0d1519']),ink,2.5);
   for(let x=28;x<w;x+=102){bolt(x,y-2,4.6,x);line(x+12,y,x+88,y,'#85918a',1)}
   line(0,y+8*n,w,y+8*n,'#101e20',3)
  }
  rect(0,cy-bh/2+9,w,bh-18,0,'#151c20')
 }
 function tread(off){
  const {cy,w,bh}=L,H=bh-39,t=cy-H/2,pitch=56;
  rect(0,t,w,H,0,vert(t,H,['#23292b','#3e4343','#4a4b47','#353b3d','#242a2a']));
  for(let x=(off%pitch)-pitch,i=0;x<w;x+=pitch,i++){
   rect(x+1,t,pitch-2,H,2,hor(x,pitch,['#d0c7a916','#ffffff00','#00000013']));
   line(x,t,x,t+H,'#171e22',2);line(x+2,t,x+2,t+H,'#757c7170',1.5);
   for(let j=0;j<4;j++)line(x+10+j*12,t+20,x+10+j*12,t+H-20,'#11161933',2);
   for(let y of [t+8,t+H-8]){circ(x+27,y,3.3,'#161f22','#737b73',1)}
  }
  for(let x=(off%(pitch*4))-pitch*4;x<w;x+=pitch*4){
   for(let j of [0,24]){at(x+j,cy);poly([-10,-31,2,-31,20,0,2,31,-10,31,8,0],'#dbcf9d31');end()}
  }
  rect(0,t,w,H,0,vert(t,H,['#050b1099','#00000000','#00000000','#14110d00','#0c111488']));
 }
// 横向滑轨带着伸缩电批从输送带上方进给。
function gantry(a,t){
  const {w,bw,bh,side,cy}=L;
  const y=cy-bh*.5-5,k=bw/320;
  const teal=['#bfffee','#63c6b5','#1f887f','#0b4547'];
  rect(side-12,y-9,w-2*side+24,18,6,vert(y-9,18,silver),ink,3);
  line(side,y+2,w-side,y+2,'#314645',4);
  at(a.x,y,0,k);
  const extension=(a.y-y)/k;
  shadow(8,5);
  rect(-13,5,26,extension-16,5,hor(-13,26,silver),ink,3);clean();
  panel(-47,-17,94,40,8,teal);
  for(const dx of [-34,34])bolt(dx,2,6);
  rect(-20,-9,40,21,5,'#102525',ink,2);
  for(const dx of [-12,0,12])circ(dx,1,3.7,a.turning?'#92ffd0':'#efb84a');
  rect(-7,extension-29,14,30,3,hor(-7,14,silver),ink,2);
  shadow(9,6);rect(-21,extension-66,42,46,9,hor(-21,42,teal),ink,3);clean();
  for(let i=0;i<3;i++)rect(-23,extension-35-i*8,46,4,2,'#15383a');
  circ(0,extension,10,'#303833',a.turning?'#c2ff87':ink,3);
  bolt(0,extension,6,a.turning?t*28:0);
  end()
 }
function driver(x,y,r,scale,spin,on,cord){
  const {w,h,cy,bh}=L,ex=x+Math.cos(r)*274*scale,ey=y+Math.sin(r)*274*scale;
  const anchorX=L.small?w*.58:w*.68,anchorY=h+35;
  const cable=(dx,dy,t,color)=>{
   c.beginPath();c.moveTo(ex+dx,ey+dy);
   c.bezierCurveTo(ex+100*scale*Math.cos(r)+dx,ey+125*scale+dy,anchorX-94*scale+dx,anchorY-110*scale+dy,anchorX+dx,anchorY+dy);paint(null,color,t*scale)
  }
  if(cord){cable(3,6,17,'#21131388');cable(0,0,16,'#101718');cable(-1,-2,11,'#2e3939');cable(-2,-4,3,'#65706a');return}
  at(x,y,r,scale);
  shadow(11,10,5,'#130805b0');rect(70,-32,191,69,29,'#111b1d',ink,3);rect(5,-6,92,13,4,'#101918');clean();
  const steel=['#3c4949','#c3d3d0','#fffce3','#8a9b9d','#38474b','#273331'];
  const orange=['#ffb938','#ffe695','#ffab2c','#f88115','#d6570c','#852e11'];
  const rubber=['#10191a','#4e5959','#324348','#182325','#0d161b'];
  const sleeve=(x,w,rad,col,b=5)=>rect(x,-rad,w,rad*2,b,vert(-rad,rad*2,col),'#111a1b',2.6);
  sleeve(249,39,17,rubber,8);
  for(let i=0;i<4;i++)sleeve(257+i*7,5,17-i,rubber,2);
  sleeve(2,57,6,steel,1);
  poly([-2,-1,6,-6,16,-6,16,6,6,6,-2,1],vert(-6,12,steel),ink,1.2);
  sleeve(45,30,13,steel);sleeve(62,25,19,rubber);sleeve(83,30,25,steel);
  for(let j=0;j<7;j++){
   const a=j*TAU/7+spin;if(Math.cos(a)<0)continue;
   const yy=17*Math.sin(a);line(66,yy,78,yy,'#111d20',2.5);line(92,yy,105,yy,'#283636',2)
  }
  sleeve(97,36,35,rubber,10);sleeve(103,9,35,orange,3);
  sleeve(116,128,39,orange,19);
  sleeve(231,24,33,rubber,7);sleeve(238,8,34,orange,2);
  rect(135,-24,86,48,14,vert(-24,48,rubber),'#1a201b',3);
  for(let j=0;j<7;j++)line(175+j*6,-15,169+j*6,15,'#0b1617',3.5);
  circ(155,0,16,'#192626','#89938b',1.4);lightning(155,0,.53,'#ffbd42');
  line(137,-31,216,-31,'#ffe994',3);line(135,32,215,32,'#9b411e',2);
  bolt(127,0,4,1.5);bolt(230,0,4,-.4);led(113,-3,4.4,on);
  if(on){shadow(14,0,0,'#68f4d1');circ(1,0,6,'#e4fff5');clean()}
  end()
 }
 function contact(x,y,k,p,a,heat){
  const color=k?'#ba4826':'#183439';
  at(x,y);
  circ(0,2,45,'#1c2728','#121a18',2);circ(0,-1,43,vert(-44,86,k?['#ff9766','#cb351e','#862318']:['#607078','#253843','#122426']),ink,2);
  circ(0,-1,36,'#503924','#492a17',1.7);
  circ(0,-3,34,vert(-34,68,brass),'#f8c660',1);
  circ(0,-2,27,'#6b401f',ink,1.8);
  if(p===1){
   circ(0,-1,25,vert(-27,52,['#b0f4b5','#58bd8e','#247056']),ink,2);
   line(-10,-1,-3,7,'#f7ffe9',5.5);line(-3,7,11,-10,'#f7ffe9',5.5);
  }else{
   const yy=-1-7*(1-p);
   circ(0,yy,26,vert(yy-26,52,['#fffcdb','#e2e6d6','#b3bfb6','#818d8b']),'#262d2b',2.4);
   arc(0,yy,23,3.4,5.5,'#ffffea',2.2);
   at(0,yy,a+TAU*1.65*p);for(let j=0;j<2;j++){
    rect(-4,-18,8,36,1,'#1e2a2c');rect(-3,-17,2,33,0,'#081516');c.rotate(pi/2)
   }end()
  }
  if(p>0&&p<1){arc(0,0,49,-pi/2,p*TAU-pi/2,'#102425',10);arc(0,0,49,-pi/2,p*TAU-pi/2,'#69ffbf',6)}
  if(heat){shadow(12,0,0,'#ffdc67');arc(0,0,47,0,TAU,'#fff6b7',3);clean()}
  end()
 }
 function battery(b,highlight){
  const {w,cy,bw}=L,k=bw/320;
  const tones=[['#81c5b4','#479988','#257365','#10534d'],['#efce82','#e3a743','#cd8031','#8b4c24'],['#a4c6dc','#668eaa','#476e88','#233e53']];
  const color=tones[b.n%3];
  at(w*b.x,cy+(b.lift||0),b.tilt,k);
  if(b.miss)c.globalAlpha=.68;
  shadow(14,12,5);rect(-160,-89,320,184,22,'#162526','#101816',3);clean();
  rect(-158,-82,316,171,18,vert(-85,175,[color[2],color[3]]),ink,3);
  for(let a=-135;a<=135;a+=18)line(a,68,a,86,'#1b282859',6);
  rect(-157,-94,314,173,18,vert(-94,173,color),ink,3.5);
  rect(-152,-89,304,162,14,null,'#ffe9bf73',2);
  rect(-147,-83,294,148,12,null,'#22292177',2);
  for(let a of [-139,139])for(let y of [-76,58])bolt(a,y,4.5,a+y);
  for(let a of [-58,58]){line(a,-78,a,-61,'#142c26a3',4);line(a,49,a,62,'#142c26a3',4)}
  rect(-136,-55,272,105,16,vert(-55,105,['#162322','#355254','#172727']),'#0c201e',2.5);
  rect(-133,-52,266,99,13,null,'#b2cabe88',1.6);
  const yy=-3;
  for(const i of [0,1]){
   const x=i?88:-88;
   contact(x,yy,i,b.progress[i],.1+b.n*1.3+i*.45,highlight===i);
   rect(x-20,-82,40,25,6,i?'#ab331c':'#1b3033',ink,1.5);
   line(x-8,-69,x+8,-69,'#fff6db',3.8);
   if(i)line(x,-77,x,-61,'#fff6db',3.6)
  }
  rect(-34,-40,68,75,5,'#f4e0a9','#1a2826',2);
  rect(-30,-36,60,67,2,null,'#b09c72',1);lightning(0,-15,.61,'#8f5128');
  text(label(),0,14,18,'#33291c','center',900,'Consolas,monospace');
  for(let x of [-39,-27,-15,15,27,39])line(x,59,x+3,53,'#172c2ab0',3.8);
  if(b.sealed){at(0,-3,-.1,1+Math.max(0,b.stamp-.8)*2);rect(-50,-22,100,44,8,'#dcfbd7','#0b5341',4);text('合  格',0,0,23,'#155d4d');end()}
  end()
 }
 function hud(state){
  const {w,top,small,button,g}=L,rem=state.seconds;
  const height=top-15,avail=w-g*2-button*2.45,b1=avail*.38,b2=avail*.32,b3=avail-b1-b2;
  const sc=Math.min(1,avail/960),sy=height/2;
  function zone(x,width){
   rect(x+5,12,width-12,height-24,12,'#101d1e','#718078',1.8);
   rect(x+9,15,width-20,height-31,9,vert(16,height-31,['#0a1214','#182b2c','#182421']),'#0b1314',1.3)
  }
  zone(g,b1);zone(g+b1,b2);zone(g+b1+b2,b3);
  if(small||L.scale<.67){
   const timeColor=rem>Math.min(8,state.period*.28)?'#88f1d4':'#ff9b6f',mx=Math.min((height-24)*.53,b1*.216);
   text(rem.toFixed(1)+' s',g+b1/2,sy-6,mx,timeColor,'center',900,'Consolas,monospace',b1*.85);
   const bar=(b1-46)/12;
   for(let j=0;j<12;j++)rect(g+21+j*bar,sy+23,bar*.8,6,1,j<Math.ceil(rem/state.period*12)?timeColor:'#485758');
   text(short(state.cash)+' 币',g+b1+b2/2,sy,mx*.91,'#ffd275','center',850,font,b2*.76);
   text('合格 '+state.good,g+b1+b2+b3/2,sy-14,mx*.72,'#fff1cc','center',800,font,b3*.8);
   text(state.streak+' 连击',g+b1+b2+b3/2,sy+17,mx*.58,'#eec771','center',650,font,b3*.75);
   return
  }
  at(g+b1*.5,sy,0,Math.min(sc,b1/285));
  let timeColor=rem>Math.min(8,state.period*.28)?'#91f2da':'#ff9770';
  circ(-99,-8,19,null,timeColor,3);line(-99,-31,-99,-34,timeColor,4);line(-105,-35,-93,-35,timeColor,4);
  line(-99,-8,-99+12*Math.sin(-rem/state.period*TAU),-8-12*Math.cos(-rem/state.period*TAU),timeColor,3);
  text(rem.toFixed(1),-5,-7,46,timeColor,'center',800,'Consolas,monospace');text('秒',78,-4,22,'#bfcbc0');
  for(let i=0;i<16;i++)rect(-118+i*14.7,22,11.2,8,1,i<Math.ceil(16*rem/state.period)?timeColor:'#334b48');
  end();
  at(g+b1+b2*.5,sy,0,Math.min(sc,b2/242));
  circ(-77,0,23,'#95602c','#0c1615',2);circ(-77,-3,22,vert(-25,44,brass),'#eeb753',2);circ(-77,-3,17,null,'#aa6824',2);lightning(-77,-3,.56,'#875223');
  text('本班工钱',-37,-16,17,'#e5cea3','left');text(short(state.cash)+' 币',-39,13,31,'#ffcd69','left',900,font,135);

  end();
  at(g+b1+b2+b3*.5,sy,0,Math.min(sc,b3/234));
  text('合格',-85,0,21,'#d4ddcc');
  const str=String(state.good).padStart(2,'0'),slot=78/str.length;
  for(let j=0;j<str.length;j++){
   const x=-49+j*slot;rect(x,-25,slot-3,50,4,vert(-25,50,['#937858','#fff0c7','#d6c49d']),'#020805',2);
   text(str[j],x+(slot-3)/2,2,Math.min(slot+3,38),'#2c312d','center',900,'Consolas,monospace');
   line(x,0,x+slot-3,0,'#5a492a9c',1.4)
  }
  text(state.streak+' 连',73,0,20,state.streak?'#ffcb64':'#9db1a6','center',750,font,64);
  end()
 }
 const stations=StationIllustrator({at,end,circ,rect,vert,hor,poly,text,line,arc,panel,shadow,clean,lightning,ctx:()=>c});
 function sample(canvas,i){
  const oldC=c,oldL=L;
  canvas.width=680;canvas.height=352;canvas.dataset.era=String(i);
  c=canvas.getContext('2d');L={d:1};c.translate(340,176);c.lineCap=c.lineJoin='round';
  stations.sample(i);c=oldC;L=oldL
 }
 function base(){
  const {w,h,top,cy,bh,bw,side,low,small,m,button}=L;
  if(era)stations.background(L,era);
  else{
  wood();
  const space=cy-bh/2-20-top;
  const factor=Math.min(space/126,(w*.33)/302,1.17);
  const py=top+space*(L.tall?.284:.48);
  if(L.tall){namePlate(w*.292,py,1.09);tray(w*.79,py,1.12)}
  else{namePlate(w*.152,py,factor*.78);tray(w*.853,py,factor*.94)}
  track();
  }

  shadow(16,6);rect(-12,-10,w+24,top+1,6,'#131d1f');clean();
  rect(-1,-4,w+2,top-8,0,vert(0,top,['#4f6261','#304647','#273839','#1a2d30']),'#0a1414',3);
  line(0,2,w,2,'#b9bba277',2);line(0,top-11,w,top-11,'#65797a',2);
  rect(0,top-8,w,5,0,'#ac7135');
  for(const x of [12,w-12])for(const y of [13,top-22])bolt(x,y,4,x/22);
  if(!era&&low>295){
   const z=Math.min(w*.002,1);
   at(w*.5,h-44,0,z);
   for(let i of [-1,1]){line(i*113,0,i*168,0,'#f3c39375',2)}
   text('V O L T    W O R K S',0,2,17,'#f3c39390','center',700,'Consolas,monospace');end()
  }
 }
function layout(ww,hh){
  const w=clamp(Math.round(ww/hh*816),720,1940),h=clamp(Math.round(w*hh/ww),714,1680);
  const small=w<=925,tall=h>990&&w<=940,top=small?122:113,cy=Math.round(h*.515+4);
  const bw=clamp(w*.28,271,344),bh=bw*.62+82,side=clamp(.067*w,45,116);
  const low=h-cy-bh*.5-25;
  const mult=small?Math.min(w/795,1.08):Math.min(w/1240,1.06,(low-12)/176);
  const ty=cy+bh/2+25+Math.min(low*.51,176);
  const g=small?22:32;
  const button=small?66:clamp(w*.044,49,69);
  const meterSize=small?mult*.94:mult;
  const gap=clamp(bw/w+.082,.29,.50);
  const exit=1-(side+.33*bw)/w;
  return {w,h,cy,bh,top,bw,low,small,tall,g,button,side,gap,exit,
   ticket:[w*.195+(small?51:0),ty,mult],meter:[w*.844-(small?33:0),ty+(tall&&low>395?35:0),meterSize],
   scale:Math.min(ww/w,hh/h)}
 }
 function point(b,i){
  const q=L.bw/320,x=(i?88:-88)*q,y=-3*q;
  return {x:b.x*L.w+x*Math.cos(b.tilt)-y*Math.sin(b.tilt),y:L.cy+(b.lift||0)+x*Math.sin(b.tilt)+y*Math.cos(b.tilt)}
 }
 function hint(state,v){
  const {w,h,small,bh,cy,top,side}=L;
  const ready=state.phase==='ready',t=v.t;
  const first=state.units.find(u=>BenchSim.active(u)&&u.x*w>L.side&&u.x<L.exit);
  if(first&&(ready||state.good<3||v.idle>3)){
   const x=first.progress[0]>=1?1:0;
   const pt=point(first,x);
   if(pt.x>side&&pt.x<w-side&&(!v.target||v.target.b!==first)){
    at(pt.x,pt.y,t*.45,L.bw/320);c.setLineDash([12,7]);arc(0,0,50+Math.sin(t*5)*2,0,TAU,'#ffed87',4);end();
    const d=pt.y-93*L.bw/320+3*Math.sin(t*5);
    poly([pt.x-11,d-12,pt.x+11,d-12,pt.x,d+1],'#ffdc55','#42281c',2.5)
   }
  }
  const live=state.phase==='run',midY=top+(cy-bh/2-20-top)*(L.tall?.721:.5);
  const z=L.tall?1.19:small?Math.min(1,w/817):Math.min(1.04,w/1120);
  const bw=small&&!L.tall?318:384;
  at(w/2,midY,0,z);
  shadow(6,5);rect(-bw/2,-42,bw,84,9,'#202d29','#101c1a',3);clean();
  rect(-bw/2+5,-37,bw-10,74,6,null,'#b9985f',1.4);
  for(let x of [-bw/2+16,bw/2-16])bolt(x,0,4.4,x);
  const fee=BenchSim.pay(state.profile)+BenchSim.combo(state.streak+(state.profile.levels[6]?3:1),state.profile);
  const one=state.units.some(b=>b.progress.some(t=>t===1));
  const main=v.tour?'自动演示 ×4':state.profile.levels[4]?(state.feed===null?'长按传送带，自动送到手边':state.profile.levels[6]?'三头并联 · 每次交 3 盒':'持续按住 · 连续装配'):live?(v.notice|| (state.seconds<state.period*.27?'最后几秒，盯紧这盒！':state.streak>=4?'连续交货 · 奖励生效':'传送带开动了')):one?'再拧紧另一颗':'按住螺丝，拧紧两端';
  text(main,0,-13,small?25:26,'#ffdfa0','center',850,font,bw-53);
  const target=!era&&!state.profile.levels[3]&&state.profile.bank<9;
  const sub=live?(target?(state.profile.bank+state.cash>=9?'收工可升到 '+BenchSim.period(state.profile,1)+' 秒  ·  继续赚':'再赚 '+Math.ceil(9-state.profile.bank-state.cash)+' 币  ·  解锁 '+BenchSim.period(state.profile,1)+' 秒'):'每盒 +'+short(fee)+' 币   ·   漏件 '+state.missed+' 盒'):'首盒不计时  ·  每盒 +'+short(fee)+' 币';
  text(sub,0,17,small?20:18,'#c8e5ce','center',650,font,bw-44);
  end();
  if(small&&L.low>338){
   const y=h-140;
   at(w/2,y);
   panel(-258,-34,516,68,12,['#475752','#35403b','#282f28']);
   bolt(-238,0,6);bolt(238,0,6);
   text(state.profile.levels[4]?'按住任意位置送件，左右滑动调整落点':ready?'指尖按住黄圈，亮绿灯后换下一颗':'连交 4 盒加薪，漏件会中断连击',0,0,23,'#ffedca','center',800,font,445);end()
  }
 }
 function layer(fn){
  const prev=c,cv=document.createElement('canvas');
  cv.width=Math.round(L.w*L.d);cv.height=Math.round(L.h*L.d);
  c=cv.getContext('2d');c.scale(L.d,L.d);c.lineJoin=c.lineCap='round';fn();c=prev;return cv
 }
 let back,front;
 function resize(canvas,ww,hh,i=0){
  era=i;
  L=layout(ww,hh);seed=113;
  L.d=clamp(L.scale*Math.min(devicePixelRatio,2),.85,1.7);
  const scale=L.scale;
  const root=canvas.parentElement;
  root.style.width=L.w*scale+'px';root.style.height=L.h*scale+'px';
  root.style.setProperty('--top',(L.top-15)*.5*scale+'px');
  root.style.setProperty('--g',L.g*scale+'px');
  root.style.setProperty('--u',L.button*scale+'px');
  canvas.width=Math.round(L.w*L.d);canvas.height=Math.round(L.h*L.d);
  c=canvas.getContext('2d',{alpha:false});c.lineJoin=c.lineCap='round';c.scale(L.d,L.d);
  back=layer(base);
  if(era){front=null;return L}
  front=layer(()=>{
   const {w,h,cy,side,bh}=L;
   for(let i of [-1,1]){
    at(i===1?0:w,cy);c.scale(i,1);
    rect(0,-bh/2,side+54,bh,0,hor(0,side+54,['#040805','#000000ec','#01080400']));end()
   }
   housing();ticket(...L.ticket);meter(...L.meter,null)
  });
  return L
 }
 function draw(state,v){
  const {w,h,cy,bw,bh,side}=L;
  c.drawImage(back,0,0,w,h);
  if(state.job)stations.draw(L,state,v);
  else{
  tread(state.dist*w);
  at(0,0);rect(side-10,cy-bh/2,w-2*side+20,bh,0);c.clip();
  for(const b of state.units){
   if(b.x*w+bw/2<side-15||b.x*w-bw/2>w-side+15)continue;
   battery(b,v.target?.b===b?v.target.k:-1)
  }
  end();
  const handle=[v.tool.x,v.tool.y,.96+clamp((v.tool.x/w-.56)*4.5,0,1)*1.28,Math.min(bw/336,L.small?.81:1),v.spin,!!v.target];
  if(v.visible)driver(...handle,true);
  c.drawImage(front,0,0,w,h);
  meter(...L.meter,v.volts);
  hint(state,v);
  if(v.arm)gantry(v.arm,v.t);
  if(v.visible)driver(...handle,false);
  }
  for(const p of v.effects){
   at(p.x,p.y);c.globalAlpha=clamp(p.life*2.3,0,1);
   if(p.label){
    shadow(5,4);const tw=Math.min(p.label.length*20+36,L.w*.4);
    rect(-tw/2,-21,tw,42,14,p.bad?'#972e1d':'#145748',ink,2);clean();
    text(p.label,0,0,25,p.bad?'#ffe3ac':'#ffec93','center',850,font,tw-17)
   }else{
    line(0,0,-p.dx*.04,-p.dy*.04,p.col,p.size)
   }
   end()
  }
  hud(state)
 }
 return {resize,draw,point,layout,sample}
})();
