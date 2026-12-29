'use strict';
// 经营工厂 3D 产线：在立体微缩工厂里亲手上料、压装、装箱出货。
// 与 Works 账本共用同一份存档：手动只经 Works.operate 改变 lot、work，收款只走 deliver，一批只结一次。
(()=>{
const view=document.querySelector('#plant .view');
if(!view)return;
const T=window.THREE;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-(-2*k+2)**2/2;
const backOut=k=>{k=clamp(k)-1;return 1+2.7*k*k*k+1.7*k*k};

/* ---------- 叠加 UI（无 WebGL 时也保留模式切换与账目条） ---------- */
const ui=document.createElement('div');ui.className='f3ui';
ui.innerHTML='<div class="f3mode" role="group" aria-label="生产方式"><button type="button" data-m="1" title="亲手上料、压装、出货">✋ 手动</button><button type="button" data-m="0">⚙ <span>自动</span></button></div>'+
 '<div class="f3tip" hidden><b></b><span></span></div><div class="f3tag" hidden></div><div class="f3toast" role="status" hidden></div>'+
 '<div class="f3hud"><span class="h1"></span><span class="h2"></span></div>'+
 '<div class="f3cam"><button type="button" data-z="1" aria-label="放大" title="放大">＋</button><button type="button" data-z="-1" aria-label="缩小" title="缩小">－</button><button type="button" data-z="0" aria-label="复位视角" title="复位视角">⟲</button></div>';
view.append(ui);
const Q=c=>ui.querySelector(c),tipEl=Q('.f3tip'),tipB=tipEl.querySelector('b'),tipS=tipEl.querySelector('span'),tagEl=Q('.f3tag'),toastEl=Q('.f3toast'),h1=Q('.h1'),h2=Q('.h2');
const modeB=[...ui.querySelectorAll('.f3mode button')];
const txt=(el,t)=>{if(el.textContent!==t)el.textContent=t};
let toastUntil=0,cancel=()=>{};
function toast(t,ms=2000){txt(toastEl,t);toastEl.hidden=false;toastUntil=performance.now()+ms}
function setMode(m){
 if(s.finished){toast('全部交付已完成');return}
 wake();
 if(Works.hand(s)===m)return;
 if(!Works.mode(s,m)){toast('聘请学徒或完成腕表实验，解锁自动生产');return}
 cancel();save();draw();sound(m?620:480);
 toast(m?'手动生产　上料 → 压装 → 装箱':'已切换到自动生产，当前批次继续装配');
}
modeB.forEach(b=>b.onclick=()=>setMode(b.dataset.m==='1'));
function uiTick(){
 const v=stats(s),e=v.e,n=s.lot||v.qty,x3=(s.batches+1)%8===0,man=Works.hand(s);
 if(modeB[0].getAttribute('aria-pressed')!==String(man)){
  modeB[0].setAttribute('aria-pressed',String(man));modeB[1].setAttribute('aria-pressed',String(!man));
 }
 txt(modeB[1].querySelector('span'),s.auto?'自动':'自动未解锁');
 modeB[1].title=s.auto?'学徒和产线自动生产':'聘请学徒或完成腕表实验，解锁自动生产';
 txt(h1,'单价 '+short(e.sell)+' · 成本 '+short(e.cost)+' · 每'+e.unit+'赚 '+short(v.unit));
 txt(h2,(s.lot?'本批 ':'下批 ')+short(n)+' '+e.unit+' → +'+short(n*v.unit*(x3?3:1))+' 币'+(x3?'（×3）':'')+' · 交付 '+short(s.count)+'/'+short(e.goal));
 if(!toastEl.hidden&&performance.now()>toastUntil)toastEl.hidden=true;
}


let R=null;
try{const c=document.createElement('canvas');if(T&&(c.getContext('webgl2')||c.getContext('webgl')))R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(err){R=null}
if(!R){ui.classList.add('no3d');window.Factory3D={active:false,sync:uiTick};uiTick();return}

/* ---------- 渲染器与常驻场景 ---------- */
const mobile=Math.min(innerWidth,innerHeight)<700;
const gentle=matchMedia('(prefers-reduced-motion: reduce)');
R.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.75:2));
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.outputColorSpace=T.SRGBColorSpace;
const stage=document.createElement('div');stage.className='f3stage';
const cv=R.domElement;cv.tabIndex=0;
cv.setAttribute('aria-label','3D 生产线。拖动料盘上料，向下扳红色压杆压装，向右推绿色推杆装箱出货。空格键执行当前一步。');
stage.append(cv);view.prepend(stage);view.classList.add('has3d');

const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1.4,.1,140);
const hemi=new T.HemisphereLight(0xfff0d8,0x40302a,.55);
const sun=new T.DirectionalLight(0xffe2bd,2.3);
sun.position.set(-3.5,9,6.5);sun.target.position.set(.6,0,0);sun.castShadow=true;
const ss=mobile?768:1024;sun.shadow.mapSize.set(ss,ss);
Object.assign(sun.shadow.camera,{left:-7.5,right:7.5,top:5.5,bottom:-5.5,near:1,far:26});
sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;sun.shadow.radius=3;
scene.add(hemi,sun,sun.target);
(()=>{const pm=new T.PMREMGenerator(R),es=new T.Scene(),g=new T.BoxGeometry(1,1,1),mats=[];
 const room=new T.Mesh(g,new T.MeshBasicMaterial({color:0x2e2620,side:T.BackSide}));room.scale.set(18,10,18);es.add(room);mats.push(room.material);
 [[0,4.8,0,9,.2,9,0xfff2e0,2.6],[-8.8,2,0,.2,3,7,0xffc27a,2.2],[8.8,2.4,-2,.2,2.4,4,0xd6ecff,1.6],[0,2,-8.8,7,2,.2,0xffdcae,1.3],[2,.6,8.8,5,1,.2,0x7fd1c0,.8]].forEach(([x,y,z,w,h,d,c,k])=>{
  const m=new T.MeshLambertMaterial({color:0,emissive:c,emissiveIntensity:k});mats.push(m);const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);es.add(o)});
 scene.environment=pm.fromScene(es,.04).texture;pm.dispose();g.dispose();mats.forEach(m=>m.dispose())})();
const world=new T.Group();scene.add(world);

/* ---------- 布局常量（x 轴即产线方向） ---------- */
const Y=.86,HX=-4.15,HZ=.15,FX=-2.5,PX=-.55,EX=1.35,LE=2.22,CX=2.95,CY=.32,DX=4.55,BS=-3.15;
const P0=EX-.56,P1=CX-.56,LPX=PX+.6,LPY=Y+1.0,LPZ=.05,L0=-.78,L1=.62,LL=1.0,RAMREST=Y+.95;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const HOME=V(HX,Y,HZ),FEED=V(FX,Y,0),INSIDE=V(CX,CY+.04,0);
const pushX=q=>P0+q*(P1-P0);
const dropY=x=>{if(x<=LE-.05)return Y;const k=clamp((x-LE+.05)/(CX-LE+.05));return Y+(CY+.04-Y)*k*k};
const leverTip=p=>{const a=lerp(L0,L1,p);return V(LPX+.1,LPY-Math.sin(a)*LL,LPZ+Math.cos(a)*LL)};
const knobAt=q=>V(pushX(q),Y+.58,.55);

/* ---------- 每个年代的资源，换代时整体释放 ---------- */
let bin=[];const cache=new Map();
const reg=o=>(bin.push(o),o);
const memo=(k,f)=>{if(!cache.has(k))cache.set(k,reg(f()));return cache.get(k)};
const box=(w,h,d)=>memo('b'+w+','+h+','+d,()=>new T.BoxGeometry(w,h,d));
const cyl=(a,b,h,n=24)=>memo('c'+[a,b,h,n],()=>new T.CylinderGeometry(a,b,h,n));
const sph=(r,n=20)=>memo('s'+r+','+n,()=>new T.SphereGeometry(r,n,Math.ceil(n*.7)));
const tor=(r,t,arc=Math.PI*2,n=40)=>memo('t'+[r,t,arc,n],()=>new T.TorusGeometry(r,t,10,n,arc));
const plane=(w,h)=>memo('p'+w+','+h,()=>new T.PlaneGeometry(w,h));
function rrShape(w,d,r){const sh=new T.Shape(),x=w/2,y=d/2;sh.moveTo(-x+r,-y);sh.lineTo(x-r,-y);sh.quadraticCurveTo(x,-y,x,-y+r);sh.lineTo(x,y-r);sh.quadraticCurveTo(x,y,x-r,y);sh.lineTo(-x+r,y);sh.quadraticCurveTo(-x,y,-x,y-r);sh.lineTo(-x,-y+r);sh.quadraticCurveTo(-x,-y,-x+r,-y);return sh}
const rbox=(w,h,d,r=.03)=>memo('r'+[w,h,d,r],()=>{
 r=Math.min(r,w/2-.002,d/2-.002);const b=Math.min(r*.6,h/4);
 const g=new T.ExtrudeGeometry(rrShape(w-2*b,d-2*b,Math.max(r-b,.002)),{depth:Math.max(h-2*b,.001),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5});
 g.rotateX(-Math.PI/2);g.translate(0,b-h/2,0);return g});
const S=(c,r=.6,m=0,o)=>reg(new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o||{})));
function add(g,m,x=0,y=0,z=0,p=world,sh=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o}
let hitMat,hits=[];
function hit(g,x,y,z,p,kind){const o=add(g,hitMat,x,y,z,p,false);o.receiveShadow=false;o.userData.kind=kind;hits.push(o);return o}
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const shade=(hex,l)=>{const c=new T.Color(hex);c.offsetHSL(0,0,l);return '#'+c.getHexString()};
function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=reg(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t}
function speck(g,w,h,n,cols,a=.25,r=2){for(let i=0;i<n;i++){g.globalAlpha=a*rnd();g.fillStyle=cols[i%cols.length];g.beginPath();g.arc(rnd()*w,rnd()*h,.5+rnd()*r,0,7);g.fill()}g.globalAlpha=1}
const FONT='"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
function sign(text,w,h,bg,fg){
 const cw=512,ch=Math.max(64,Math.round(512*h/w));
 const t=tex(cw,ch,g=>{g.fillStyle=bg;g.beginPath();if(g.roundRect)g.roundRect(4,4,cw-8,ch-8,ch*.18);else g.rect(4,4,cw-8,ch-8);g.fill();
  g.strokeStyle=fg;g.globalAlpha=.55;g.lineWidth=5;g.beginPath();if(g.roundRect)g.roundRect(14,14,cw-28,ch-28,ch*.13);else g.rect(14,14,cw-28,ch-28);g.stroke();g.globalAlpha=1;
  let fs=Math.round(ch*.5);g.font='900 '+fs+'px '+FONT;const mw=g.measureText(text).width;if(mw>cw-70){fs=Math.floor(fs*(cw-70)/mw);g.font='900 '+fs+'px '+FONT}
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(text,cw/2,ch/2+2)});
 t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
 const m=new T.Mesh(reg(new T.PlaneGeometry(w,h)),S('#ffffff',.7,0,{map:t}));m.receiveShadow=true;return m}

/* ---------- 六个年代的风貌 ---------- */
const TH=[
 {bg:'#2a1c14',sky:'#ffe4bf',gnd:'#4a3020',sun:'#ffd9a8',floor:'plank',fa:'#a06c40',fb:'#87573a',wall:'brick',wa:'#a35a3c',wb:'#86452e',mach:'#39443f',trim:'#c07a3a',acc:'#1f9c84',lamp:'#ffb763',belt:'#4f3626',tray:'#8a5a33',table:'#7a4f30',box:'crate',boxC:'#b98a52',arms:[],press:'screw',exp:1.08},
 {bg:'#1d2622',sky:'#fff0d6',gnd:'#2c3a33',sun:'#ffe8c8',floor:'check',fa:'#3f6b5c',fb:'#e2d6b8',wall:'tile',wa:'#6f9c86',wb:'#c08a4a',mach:'#4f7d6b',trim:'#c58b4a',acc:'#18a58b',lamp:'#ffe7bd',belt:'#2f2b27',tray:'#3f6e5d',table:'#6e5038',box:'carton',boxC:'#c99a62',arms:[],press:'screw',exp:1.05},
 {bg:'#26292a',sky:'#fff6e6',gnd:'#3a3936',sun:'#fff0dc',floor:'terrazzo',fa:'#e3d9c4',fb:'#cfc4ad',wall:'panel',wa:'#f2e8d2',wb:'#e0d3b8',mach:'#ece2c9',trim:'#c4843f',acc:'#1d9d8c',lamp:'#fff3dc',belt:'#3a3e3d',tray:'#f0e8d6',table:'#d9ccb0',box:'carton',boxC:'#e9dcc4',arms:[],press:'hyd',exp:.98},
 {bg:'#1b2226',sky:'#eef4f6',gnd:'#2a3236',sun:'#f4f4ff',floor:'concrete',fa:'#8d9292',fb:'#7b8081',wall:'corr',wa:'#9aa4a6',wb:'#7c8688',mach:'#b4bcbe',trim:'#c9853c',acc:'#1d9c88',lamp:'#f6f2e8',belt:'#26292b',tray:'#2d5d8a',table:'#5b6266',box:'carton',boxC:'#c49a64',arms:['#2f74c0'],press:'hyd',exp:1.05},
 {bg:'#12171d',sky:'#e6f0ff',gnd:'#1b2128',sun:'#e8f0ff',floor:'epoxy',fa:'#4c535b',fb:'#3c4249',wall:'dark',wa:'#2e353d',wb:'#262c33',mach:'#e4e7ea',trim:'#d08a3c',acc:'#16b59b',lamp:'#e6f0ff',belt:'#1c2024',tray:'#2a2e33',table:'#3a4047',box:'tote',boxC:'#2f6fae',arms:['#f08a2c','#f08a2c'],press:'hyd',exp:1.12},
 {bg:'#05070e',sky:'#cfe9ff',gnd:'#0b0f18',sun:'#cfe0ff',floor:'hull',fa:'#3c4452',fb:'#313845',wall:'space',wa:'#1b2231',wb:'#151b28',mach:'#d6dee9',trim:'#d79b4a',acc:'#36e0c8',lamp:'#bfe6ff',belt:'#161a22',tray:'#9aa6b6',table:'#2a3140',box:'pod',boxC:'#cfd8e4',arms:['#eef2f7','#eef2f7'],press:'hyd',exp:1.18}
];
function floorTex(th){return tex(512,512,(g,w,h)=>{const a=th.fa,b=th.fb;g.fillStyle=a;g.fillRect(0,0,w,h);
 switch(th.floor){
 case 'plank':for(let y=0;y<h;y+=64){let x=-rnd()*220;while(x<w){const L=170+rnd()*190;g.fillStyle=shade(rnd()<.5?a:b,(rnd()-.5)*.07);g.fillRect(x,y,L,64);g.strokeStyle='rgba(50,25,10,.22)';g.lineWidth=1;
  for(let k=0;k<6;k++){const yy=y+5+rnd()*54;g.beginPath();g.moveTo(x,yy);g.bezierCurveTo(x+L*.33,yy+rnd()*8-4,x+L*.66,yy+rnd()*8-4,x+L,yy);g.stroke()}
  g.fillStyle='rgba(25,12,5,.55)';g.fillRect(x,y,3,64);g.fillStyle='rgba(20,12,6,.7)';g.fillRect(x+9,y+9,4,4);g.fillRect(x+9,y+51,4,4);x+=L}
  g.fillStyle='rgba(25,12,5,.6)';g.fillRect(0,y+62,w,2)}break;
 case 'check':for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?a:b;g.fillRect(i*64,j*64,64,64)}speck(g,w,h,900,['#000','#fff'],.12,1.5);
  g.strokeStyle='rgba(0,0,0,.18)';for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}break;
 case 'terrazzo':speck(g,w,h,2600,['#7a6a58','#b39b7a','#fff8ea','#5d8a80','#9a5a3a'],.7,2.4);g.strokeStyle='rgba(140,110,70,.5)';g.lineWidth=3;g.strokeRect(0,0,w,h);break;
 case 'concrete':speck(g,w,h,2200,['#555','#aaa','#6d6a66'],.25,4);g.strokeStyle='rgba(40,40,40,.35)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);break;
 case 'epoxy':{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,w,h);speck(g,w,h,800,['#fff','#000'],.08,1.5);
  g.strokeStyle='rgba(255,255,255,.07)';for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}}break;
 case 'hull':for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=shade(rnd()<.5?a:b,(rnd()-.5)*.05);g.fillRect(i*128+2,j*128+2,124,124);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(i*128+2,j*128+2,124,3);
  g.fillStyle='rgba(0,0,0,.4)';[[8,8],[116,8],[8,116],[116,116]].forEach(([x,y])=>{g.beginPath();g.arc(i*128+x,j*128+y,3,0,7);g.fill()})}break;
 }})}
function wallTex(th){return tex(512,512,(g,w,h)=>{const a=th.wa,b=th.wb;g.fillStyle=a;g.fillRect(0,0,w,h);
 switch(th.wall){
 case 'brick':{g.fillStyle='#5a3a2c';g.fillRect(0,0,w,h);for(let r=0;r<h/32;r++)for(let x=-(r%2)*48;x<w;x+=96){g.fillStyle=shade(rnd()<.5?a:b,(rnd()-.5)*.08);g.fillRect(x+2,r*32+2,92,28)}speck(g,w,h,700,['#000','#e8b090'],.18,2)}break;
 case 'tile':g.fillStyle='#d8d4c4';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=shade(j>=4?a:'#e8e2cf',(rnd()-.5)*.03);g.fillRect(i*64+2,j*64+2,60,60)}g.fillStyle=b;g.fillRect(0,250,w,12);break;
 case 'panel':for(let i=0;i<4;i++){const gr=g.createLinearGradient(i*128,0,i*128+128,0);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(i*128,0,128,h);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(i*128,0,2,h)}g.fillStyle=th.acc;g.fillRect(0,340,w,10);break;
 case 'corr':for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,b);gr.addColorStop(.5,shade(a,.08));gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(x,0,16,h)}speck(g,w,h,500,['#000'],.12,3);break;
 case 'dark':for(let i=0;i<4;i++)for(let j=0;j<2;j++){g.fillStyle=shade(rnd()<.5?a:b,(rnd()-.5)*.03);g.fillRect(i*128+3,j*256+3,122,250)}
  g.fillStyle='#ffb020';for(let x=-40;x<w;x+=40){g.beginPath();g.moveTo(x,470);g.lineTo(x+20,470);g.lineTo(x+40,512);g.lineTo(x+20,512);g.fill()}break;
 case 'space':for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=shade(rnd()<.5?a:b,(rnd()-.5)*.04);g.fillRect(i*128+3,j*128+3,122,122)}g.fillStyle=th.acc;g.globalAlpha=.6;g.fillRect(0,250,w,4);g.globalAlpha=1;break;
 }})}
function skyTex(i){return tex(256,256,(g,w,h)=>{
 if(i===5){g.fillStyle='#02040c';g.fillRect(0,0,w,h);speck(g,w,h,320,['#fff','#bfe8ff','#ffd9a0'],1,1.1);
  const gr=g.createRadialGradient(196,214,8,196,214,96);gr.addColorStop(0,'#8fd0ff');gr.addColorStop(.55,'#1d4a8a');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(196,214,96,0,7);g.fill();return}
 const top=['#f4b86c','#bfe0e0','#cfe6ef','#9fc4d8','#1b2a44'][i],bot=['#ffe8c0','#f6ead0','#fff6e2','#e8eef0','#3b2f5a'][i];
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.fillStyle=['rgba(120,70,40,.45)','rgba(80,110,100,.4)','rgba(110,130,140,.35)','rgba(90,110,120,.45)','rgba(20,30,60,.85)'][i];
 for(let x=0;x<w;x+=18+rnd()*20){const hh=40+rnd()*80;g.fillRect(x,h-hh,14+rnd()*16,hh)}
 if(i===4){g.fillStyle='#ffd27a';for(let k=0;k<70;k++)g.fillRect(rnd()*w,h-rnd()*110,2,2)}})}
const blobTex=()=>memo('blobT',()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,6,64,64,62);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(.55,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)});
function blob(x,z,w,d,op=.55,y=.006,p=world){const m=reg(new T.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false,opacity:op}));const o=new T.Mesh(plane(1,1),m);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);o.position.set(x,y,z);o.renderOrder=1;p.add(o);return o}
const hazard=()=>memo('hazT',()=>{const c=document.createElement('canvas');c.width=128;c.height=32;const g=c.getContext('2d');g.fillStyle='#f2b632';g.fillRect(0,0,128,32);g.fillStyle='#1c1c1c';for(let x=-32;x<160;x+=32){g.beginPath();g.moveTo(x,32);g.lineTo(x+16,32);g.lineTo(x+48,0);g.lineTo(x+32,0);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return t});

/* ---------- 电池与料盘（压装时盖上的部件 = cap） ---------- */
let SP;
function cellSpec(i,th){
 const brass=S('#c9963f',.32,.85),steel=S('#c8ccd0',.25,.9);
 let sp;
 if(i===0){
  const jacket=tex(256,128,g=>{g.fillStyle='#efe3c4';g.fillRect(0,0,256,128);g.fillStyle='#b5422a';g.fillRect(0,40,256,48);g.fillStyle='#1f8f7a';g.fillRect(0,33,256,5);g.fillRect(0,90,256,5);g.fillStyle='#f6ead0';g.font='bold 28px Georgia,serif';g.textAlign='center';g.fillText('VOLT 1.5V',64,74);g.fillText('VOLT 1.5V',192,74)});
  sp={cols:4,rows:2,layers:1,px:.24,pz:.3,ph:.42,
   body:[[cyl(.1,.1,.3,28),S('#ffffff',.7,0,{map:jacket}),0,.15,0],[cyl(.1,.1,.012,28),S('#6b6f72',.4,.7),0,.006,0]],
   cap:[[cyl(.095,.1,.035,28),brass,0,.318,0],[cyl(.022,.022,.07,12),S('#2a2a2a',.6,.2),0,.37,0],[cyl(.042,.042,.02,6),brass,0,.39,0]]};
 }else if(i===1){
  const lab=tex(128,256,g=>{g.fillStyle='#22406b';g.fillRect(0,0,128,256);g.fillStyle='#f3e7c8';g.fillRect(0,96,128,70);g.fillStyle='#b5422a';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('22½V',64,145);g.fillStyle='#e7b54a';g.fillRect(0,20,128,8)});
  sp={cols:5,rows:2,layers:2,px:.2,pz:.3,ph:.31,
   body:[[box(.17,.27,.1),S('#ffffff',.55,.05,{map:lab}),0,.135,0]],
   cap:[[box(.17,.01,.1),S('#162a48',.5,.1),0,.275,0],[cyl(.026,.026,.03,6),steel,-.045,.29,0],[cyl(.03,.03,.03,16),steel,.045,.29,0]]};
 }else if(i===2){
  sp={cols:4,rows:3,layers:3,px:.23,pz:.23,ph:.055,
   body:[[cyl(.09,.09,.036,32),S('#d4d8dc',.22,.95),0,.018,0]],
   cap:[[cyl(.089,.089,.008,32),S('#1d2124',.6,.1),0,.039,0],[cyl(.072,.072,.012,32),S('#eadfbd',.18,.95),0,.047,0]]};
 }else if(i===3){
  const lt=tex(256,160,g=>{g.fillStyle='#1f4f9a';g.fillRect(0,0,256,160);g.fillStyle='#f2c230';g.fillRect(0,104,256,22);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('Li-ion 7.2V',128,72)});
  sp={cols:3,rows:3,layers:2,px:.32,pz:.24,ph:.14,
   body:[[rbox(.3,.1,.21,.02),S('#2b2f35',.5,.2),0,.05,0]],
   cap:[[box(.27,.012,.18),S('#ffffff',.5,.1,{map:lt}),0,.106,0],[box(.06,.02,.012),brass,-.06,.06,.108],[box(.06,.02,.012),brass,.06,.06,.108]]};
 }else if(i===4){
  sp={cols:1,rows:4,layers:4,px:1,pz:.19,ph:.085,
   body:[[rbox(.92,.06,.16,.012),S('#8fa3b6',.35,.7),0,.03,0]],
   cap:[[box(.86,.012,.14),S('#e3e9ee',.22,.9),0,.066,0],[box(.05,.022,.09),S('#e07a2c',.4,.3),-.42,.07,0],[box(.05,.022,.09),S('#1f2329',.4,.3),.42,.07,0]]};
 }else{
  const fin=S('#5b6371',.35,.8);
  sp={cols:3,rows:2,layers:1,px:.32,pz:.36,ph:.5,
   body:[[cyl(.1,.1,.32,24),S('#3a3f48',.35,.8),0,.16,0],[box(.025,.26,.08),fin,.13,.15,0],[box(.025,.26,.08),fin,-.13,.15,0],[box(.025,.26,.08),fin,0,.15,.13,0,Math.PI/2],[box(.025,.26,.08),fin,0,.15,-.13,0,Math.PI/2]],
   cap:[[tor(.085,.016,Math.PI*2,32),S(th.acc,.3,.2,{emissive:th.acc,emissiveIntensity:2.2}),0,.33,0,Math.PI/2],[cyl(.06,.1,.05,24),S('#c9d3df',.25,.9),0,.345,0]]};
 }
 sp.trayG=rbox(1.04,.06,.82,.03);sp.trayM=S(th.tray,i===5?.3:.6,i===5?.8:i>=3?.2:0);
 return sp;
}
function part(p,x,y,z,g){const o=add(p[0],p[1],x+p[2],y+p[3],z+p[4],g);if(p[5])o.rotation.x=p[5];if(p[6])o.rotation.y=p[6];return o}
function makeBatch(n,pressed){
 const g=new T.Group(),sp=SP,per=sp.cols*sp.rows,vis=Math.min(n,per*sp.layers),caps=[];
 add(sp.trayG,sp.trayM,0,.03,0,g);add(box(.05,.05,.44),sp.trayM,-.53,.08,0,g);add(box(.05,.05,.44),sp.trayM,.53,.08,0,g);
 const cols=vis<sp.cols?Math.max(1,vis):sp.cols,rows=vis<per?Math.max(1,Math.ceil(vis/cols)):sp.rows;
 for(let k=0;k<vis;k++){
  const L=Math.floor(k/per),r=k%per,c=r%cols,w=Math.floor(r/cols);
  const x=(c-(cols-1)/2)*sp.px,z=(w-(rows-1)/2)*sp.pz,y=.06+L*sp.ph;
  for(const p of sp.body)part(p,x,y,z,g);
  for(const p of sp.cap){const o=part(p,x,y,z,g);o.visible=pressed;caps.push(o)}
 }
 g.userData={caps,n,pressed,pop:1,h:.06+Math.max(1,Math.ceil(vis/per))*sp.ph};
 return g;
}
function setPressed(g,b,pop){if(!g||g.userData.pressed===b)return;g.userData.pressed=b;for(const o of g.userData.caps)o.visible=b;if(b&&pop)g.userData.pop=0}

/* ---------- 场景状态 ---------- */
let era=-1,lastS=null,needSync=true,snap=true;
let ram,rod,fly,needle,lever,pusher,beltT,feederMat,feederBars,arrow,handleMat,zoneMat,knobMat,homeRing,trayHit,trayBlob,lbBlob;
let rollers=[],shipRollers=[],cartons=[],cur=0,pile=[],slips=[],arms=[],coins=[],sparks=[],lamps=[],anims=[];
let trayObj=null,trayN=-1,lb=null,ship=null,newLotFrom=null,seenB=0,seenC=0,pileShown=0,slipsShown=0;
let lev=0,push=0,beltVS=0,shipV=0,shake=0,flashL=0,lock=false,drag=null,near=false;
let tweens=[];
const lbPos=V(0,0,0),trayPos=HOME.clone(),tgt=V(.45,.7,.1),tmp=V(0,0,0);
let yaw=.62,pitch=.56,zoom=1;const YMIN=0,YMAX=1.25,PMIN=.28,PMAX=1.05,ZMIN=.7,ZMAX=2.3;
function tw(dur,fn,done){const o={t:0,dur,fn,done};tweens.push(o);return o}
function runTweens(dt){for(const o of tweens.slice()){o.t+=dt;const k=clamp(o.t/o.dur);o.fn(ease(k),k);if(k>=1){const i=tweens.indexOf(o);if(i>=0)tweens.splice(i,1);if(o.done)o.done()}}}
const pileTarget=()=>{const e=Works.eras[s.i];return s.count>0?Math.min(12,Math.max(1,Math.floor(s.count/e.goal*12+1e-9))):0};
const slotPos=k=>{const L=Math.floor(k/4),r=k%4;return V(5.07+(r%2)*.66,.12+L*.26,-1.33+Math.floor(r/2)*.56)};

/* ---------- 搭建场景 ---------- */
function clearWorld(){
 for(const c of world.children.slice())world.remove(c);
 for(const o of bin)if(o.dispose)o.dispose();
 bin=[];cache.clear();hits=[];rollers=[];shipRollers=[];cartons=[];pile=[];slips=[];arms=[];coins=[];sparks=[];lamps=[];anims=[];tweens=[];
 trayObj=null;lb=null;ship=null;
}
function room(th,i){
 const ft=floorTex(th),u={plank:2.6,check:3.2,terrazzo:3,concrete:4,epoxy:4,hull:3.2}[th.floor];ft.repeat.set(12.4/u,4.4/u);
 add(box(12.4,.3,4.4),S('#ffffff',th.floor==='epoxy'?.32:th.floor==='hull'?.45:.78,th.floor==='hull'?.5:0,{map:ft}),.3,-.15,.25,world,false);
 add(box(12.56,.08,4.56),S(th.trim,.32,.85),.3,-.32,.25,world,false);
 add(box(12.8,.45,4.8),S(shade(th.bg,.05),.85,.1),.3,-.58,.25,world,false);
 const gnd=add(plane(90,90),S(th.bg,.95,0),0,-.81,0,world,false);gnd.rotation.x=-Math.PI/2;
 const wt=wallTex(th);wt.repeat.set(12.4/3.2,1);
 const wm=S('#ffffff',i>=4?.55:.85,i>=4?.3:0,{map:wt});
 add(box(12.4,3.4,.2),wm,.3,1.7,-2.05);
 const wt2=wallTex(th);wt2.repeat.set(4.4/3.2,1);
 add(box(.2,3.4,4.4),S('#ffffff',i>=4?.55:.85,i>=4?.3:0,{map:wt2}),-5.8,1.7,.25);
 const sk=S(shade(th.wa,-.22),.6,.2);
 add(box(12.4,.16,.06),sk,.3,.08,-1.93);add(box(.06,.16,4.4),sk,-5.68,.08,.25);
 add(box(12.6,.14,.32),S(i<2?'#5a3a24':shade(th.mach,-.25),.6,.3),.3,3.42,-2.0);
 if(i>=2){const lm=S(i>=4?'#f2b632':th.acc,.5,0,{emissive:i>=4?'#000':th.acc,emissiveIntensity:i===5?.8:0});
  for(const z of [1.42,1.58]){const o=add(plane(11.6,.06),lm,.4,.003,z,world,false);o.rotation.x=-Math.PI/2}}
 if(i===4){const hz=hazard();const m=S('#ffffff',.6,0,{map:hz});const o=add(plane(11.8,.16),m,.4,.004,2.3,world,false);o.rotation.x=-Math.PI/2}
}
function win(x,y,w,h,i){
 const fm=S(i<2?'#5a3a24':shade(TH[i].mach,-.15),.5,.3);
 const pane=new T.Mesh(plane(w,h),reg(new T.MeshBasicMaterial({map:skyTex(i),toneMapped:false,fog:false})));pane.position.set(x,y,-1.94);world.add(pane);
 add(box(w+.12,.08,.1),fm,x,y+h/2,-1.92);add(box(w+.12,.1,.16),fm,x,y-h/2,-1.9);add(box(.08,h,.1),fm,x-w/2,y,-1.92);add(box(.08,h,.1),fm,x+w/2,y,-1.92);
 const n=Math.max(1,Math.round(w/.6));for(let k=1;k<n;k++)add(box(.035,h,.05),fm,x-w/2+k*w/n,y,-1.92,world,false);
 add(box(w,.035,.05),fm,x,y+h*.12,-1.92,world,false);
}
function table(th,i){
 const m=S(th.table,i<2?.7:.45,i<2?0:.4);
 add(rbox(1.45,.08,1.2,.03),m,HX,Y-.04,HZ);
 for(const[a,b]of[[-.62,-.5],[.62,-.5],[-.62,.5],[.62,.5]])add(box(.08,Y-.08,.08),m,HX+a,(Y-.08)/2,HZ+b);
 add(box(1.3,.04,1.05),m,HX,.24,HZ);
 const cm=S(th.boxC,.8,0);for(let k=0;k<3;k++)add(rbox(.38,.24,.42,.03),cm,HX-.4+k*.4,.38,HZ+(k%2?.1:-.1));
 blob(HX,HZ,1.9,1.6,.5);
 const sg=sign('料盘',.46,.14,'#1c3936','#ffd58a');sg.position.set(HX,Y-.05,HZ+.605);world.add(sg);
 homeRing=new T.Mesh(plane(1.5,1.25),reg(new T.MeshBasicMaterial({map:ringTex(th.acc),transparent:true,depthWrite:false,opacity:0,toneMapped:false})));
 homeRing.rotation.x=-Math.PI/2;homeRing.position.set(HX,Y+.004,HZ);world.add(homeRing);
}
function ringTex(c){return tex(128,128,g=>{g.strokeStyle=c;g.lineWidth=10;g.shadowColor=c;g.shadowBlur=12;g.beginPath();if(g.roundRect)g.roundRect(12,14,104,100,18);else g.rect(12,14,104,100);g.stroke()})}
function board(th,i){
 const g=new T.Group();g.position.set(HX+.05,2.05,-1.93);world.add(g);
 add(rbox(1.5,.05,.86,.05),S(i<2?'#6a4428':shade(th.mach,-.2),.6,.2),0,0,0,g).rotation.x=Math.PI/2;
 const cork=tex(128,64,(c,w,h)=>{c.fillStyle='#b98b5a';c.fillRect(0,0,w,h);speck(c,w,h,500,['#7a5530','#e0b888'],.5,1.4)});
 add(plane(1.36,.72),S('#ffffff',.9,0,{map:cork}),0,0,.03,g,false);
 const st=tex(64,96,(c)=>{c.fillStyle='#fbf3df';c.fillRect(0,0,64,96);c.fillStyle='#b5422a';c.fillRect(0,0,64,16);c.fillStyle='#9aa09a';for(let y=30;y<90;y+=12)c.fillRect(8,y,48-(y%24?12:0),3)});
 const sm=S('#ffffff',.8,0,{map:st}),pin=S('#c8402a',.4,.2);
 for(let k=0;k<5;k++){const o=new T.Group();o.position.set(-.52+k*.26,-.02,.04);g.add(o);add(plane(.22,.3),sm,0,0,0,o,false);add(sph(.022,10),pin,0,.12,.015,o,false);o.visible=false;o.userData.pop=1;slips.push(o)}
 const sg=sign('订单',.5,.17,'#b5422a','#fff6e0');sg.position.set(0,.55,.03);g.add(sg);
 hit(box(1.7,1.2,.6),0,0,.2,g,'board');
}
function conveyor(th,i){
 const len=LE-BS,cx=(LE+BS)/2,body=S(th.mach,.45,.35),cop=S(th.trim,.3,.9),chrome=S('#dfe3e6',.2,1),iron=S('#2b3030',.6,.5);
 beltT=tex(128,64,(g,w,h)=>{g.fillStyle=th.belt;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.07)';for(let x=0;x<w;x+=32)g.fillRect(x,0,10,h);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,0,3,h);speck(g,w,h,140,['#000','#fff'],.15,1)},len/.5,1);
 add(box(len,.05,.92),S('#ffffff',.85,0,{map:beltT}),cx,Y-.025,0);
 for(const z of[.5,-.5]){add(box(len+.14,.13,.06),body,cx,Y-.07,z);add(box(len+.14,.02,.075),cop,cx,Y-.0,z,world,false)}
 for(let x=BS+.06;x<=LE-.04;x+=.42){const big=x<BS+.1||x>LE-.45;const r=add(cyl(big?.075:.06,big?.075:.06,1.12,16),chrome,x,Y-.08,0);r.rotation.x=Math.PI/2;
  add(box(.1,.02,.025),cop,0,.565,0,r,false);add(box(.1,.02,.025),cop,0,-.565,0,r,false);rollers.push(r)}
 add(box(len,.05,.85),iron,cx,Y-.32,0);
 for(const x of[BS+.25,-1.9,.75,LE-.25])for(const z of[.42,-.42])add(box(.07,Y-.35,.07),body,x,(Y-.35)/2,z);
 const mo=add(cyl(.17,.17,.38,20),body,BS+.25,Y-.42,.64);mo.rotation.x=Math.PI/2;
 for(const d of[-.1,0,.1]){const o=add(cyl(.18,.18,.025,20),cop,BS+.25,Y-.42,.64+d,world,false);o.rotation.x=Math.PI/2}
 blob(cx,0,len+.6,1.5,.45);
 // 送料位：发光的落点框
 const fg=new T.Group();fg.position.set(FX,Y+.004,0);world.add(fg);
 feederMat=reg(new T.MeshBasicMaterial({color:th.acc,transparent:true,opacity:.15,depthWrite:false,toneMapped:false}));
 const fp=new T.Mesh(plane(1.1,.86),feederMat);fp.rotation.x=-Math.PI/2;fg.add(fp);
 feederBars=S(th.acc,.4,0,{emissive:th.acc,emissiveIntensity:.4});
 add(box(1.14,.02,.04),feederBars,0,.01,.43,fg,false);add(box(1.14,.02,.04),feederBars,0,.01,-.43,fg,false);add(box(.04,.02,.86),feederBars,.55,.01,0,fg,false);add(box(.04,.02,.86),feederBars,-.55,.01,0,fg,false);
 arrow=add(cyl(.0,.14,.28,16),S(th.acc,.4,0,{emissive:th.acc,emissiveIntensity:1.2}),FX,Y+.8,0);arrow.rotation.x=Math.PI;
 add(box(.05,Y+.6,.05),body,FX,(Y+.6)/2,-.62);
 const sg=sign('送料位',.62,.2,'#1c3936','#ffd58a');sg.position.set(FX,Y+.62,-.59);sg.rotation.y=.25;world.add(sg);
}
function buildPress(th,i){
 const g=new T.Group();g.position.x=PX;world.add(g);
 const body=S(th.mach,.42,i<2?.45:.25),iron=S(i<2?'#2c3330':'#3d444b',.6,.55),chrome=S('#e9ecef',.14,1),cop=S(th.trim,.3,.9),red=S('#c8342a',.35,.25);
 add(rbox(1.5,Y-.08,1.3,.04),iron,0,(Y-.08)/2,-.05,g);
 const hz=add(plane(1.4,.14),S('#ffffff',.6,0,{map:hazard()}),0,Y-.22,.605,g,false);hz.material.map.repeat&&(hz.material.map.repeat.x=3);
 add(rbox(.9,Y+1.9,.55,.05),body,0,(Y+1.9)/2,-.92,g);
 add(rbox(1.25,.5,1.36,.06),body,0,Y+1.62,-.33,g);
 add(box(1.27,.05,1.38),cop,0,Y+1.39,-.33,g);add(box(1.27,.04,1.38),cop,0,Y+1.86,-.33,g);
 for(const x of[-.5,.5])for(const z of[.25,-.9])add(cyl(.035,.035,.04,8),cop,x,Y+1.89,z,g,false);
 const sg=sign('压装机',.9,.26,i<2?'#2a2018':'#1c3936','#ffd58a');sg.position.set(0,Y+1.62,.355);g.add(sg);
 ram=new T.Group();g.add(ram);
 add(rbox(.96,.18,.78,.03),body,0,.11,0,ram);add(box(1.0,.04,.82),chrome,0,.02,0,ram);add(box(.98,.03,.8),cop,0,.205,0,ram,false);
 add(box(.14,.05,.08),iron,.55,.1,.21,ram);
 add(box(.05,.92,.07),iron,.6,.5,.21,ram);
 for(let k=0;k<9;k++)add(box(.05,.03,.03),iron,.6,.1+k*.1,.17,ram,false);
 rod=add(cyl(.09,.09,1,20),chrome,0,0,0,g);
 if(th.press==='screw'){
  add(cyl(.08,.08,.5,16),chrome,0,Y+2.05,0,g);
  fly=new T.Group();fly.position.set(0,Y+2.32,0);g.add(fly);
  add(tor(.55,.045,Math.PI*2,48),iron,0,0,0,fly).rotation.x=Math.PI/2;
  for(let k=0;k<4;k++)add(box(1.1,.04,.04),iron,0,0,0,fly).rotation.y=k*Math.PI/4;
  add(cyl(.11,.11,.14,20),cop,0,0,0,fly);
  add(box(1.7,.06,.06),iron,0,.13,0,fly);add(sph(.14,20),iron,.85,.13,0,fly);add(sph(.14,20),iron,-.85,.13,0,fly);
 }else{
  fly=null;
  add(cyl(.26,.26,.62,32),body,0,Y+2.17,-.1,g);
  for(const y of[Y+1.9,Y+2.45])add(cyl(.28,.28,.06,32),cop,0,y,-.1,g,false);
  const hose=add(tor(.36,.035,Math.PI,20),S('#1d2226',.6,.1),.3,Y+2.2,-.5,g);hose.rotation.y=Math.PI/2;
  if(i>=3){const lamp=add(cyl(.06,.06,.25,16),S(th.acc,.3,0,{emissive:th.acc,emissiveIntensity:1.4}),.5,Y+2.0,.2,g,false);lamps.push({flash:lamp})}
 }
 // 压力表：随压杆读数
 const gz=new T.Group();gz.position.set(.455,Y+1.12,-.85);gz.rotation.y=Math.PI/2;g.add(gz);
 add(cyl(.17,.17,.04,32),cop,0,0,0,gz).rotation.x=Math.PI/2;
 const gt=tex(128,128,c=>{c.fillStyle='#f6eedb';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.lineWidth=9;c.strokeStyle='#b8873f';c.beginPath();c.arc(64,64,46,-Math.PI*.85,-Math.PI*.29);c.stroke();c.strokeStyle=th.acc;c.beginPath();c.arc(64,64,46,-Math.PI*.29,-Math.PI*.15);c.stroke();c.fillStyle='#1c3936';for(let k=0;k<=10;k++){const a=-Math.PI*.85+k*Math.PI*.07;c.fillRect(64+Math.cos(a)*36-2,64+Math.sin(a)*36-2,4,4)}c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('MPa',64,98)});
 const face=new T.Mesh(reg(new T.CircleGeometry(.15,32)),S('#ffffff',.5,0,{map:gt}));face.position.z=.021;gz.add(face);
 needle=new T.Group();needle.position.z=.03;gz.add(needle);add(box(.014,.12,.01),red,0,.05,0,needle,false);
 blob(PX,-.2,2.2,2.1,.6);
 hit(box(1.4,1.3,1.5),0,Y+1.1,-.2,g,'press');
 // 红色实体压杆 + 齿轮齿条
 lever=new T.Group();lever.position.set(LPX,LPY,LPZ);world.add(lever);
 add(box(.08,.5,.16),iron,LPX-.06,LPY+.25,LPZ);
 add(cyl(.12,.12,.07,24),iron,0,0,0,lever).rotation.z=Math.PI/2;
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;const o=add(box(.07,.05,.04),iron,0,Math.cos(a)*.13,Math.sin(a)*.13,lever,false);o.rotation.x=-a}
 add(cyl(.06,.06,.22,16),cop,.06,0,0,lever).rotation.z=Math.PI/2;
 add(cyl(.034,.034,LL-.06,12),red,.1,0,LL/2-.02,lever).rotation.x=Math.PI/2;
 handleMat=S('#d93a2a',.28,.15,{emissive:'#ff5a3a',emissiveIntensity:0});
 add(sph(.1,24),handleMat,.1,0,LL,lever);add(cyl(.05,.05,.05,16),cop,.1,0,LL-.1,lever).rotation.x=Math.PI/2;
 hit(sph(.36,12),.1,0,LL,lever,'lever');hit(box(.35,.3,.7),.1,0,LL*.55,lever,'lever');
 // 刻度弧：绿色区 = 压到位
 const arc=new T.Group();arc.position.set(LPX+.02,LPY,LPZ);arc.rotation.y=-Math.PI/2;world.add(arc);
 const R1=1.14,f0=-L1,f1=-L0,fz=-lerp(L0,L1,.8);
 add(tor(R1,.022,f1-f0,40),cop,0,0,0,arc,false).rotation.z=f0;
 zoneMat=S(th.acc,.4,.1,{emissive:th.acc,emissiveIntensity:.3});
 add(tor(R1,.045,fz-f0,16),zoneMat,0,0,0,arc,false).rotation.z=f0;
 for(let k=0;k<=10;k++){const f=-lerp(L0,L1,k/10);const o=add(box(k%5?.09:.15,.022,.022),k>=8?zoneMat:cop,Math.cos(f)*R1,Math.sin(f)*R1,0,arc,false);o.rotation.z=f}
 for(const f of[f0,f1]){const o=add(box(R1,.02,.02),iron,Math.cos(f)*R1/2,Math.sin(f)*R1/2,0,arc,false);o.rotation.z=f}
}
function buildPusher(th){
 const body=S(th.mach,.45,.35),cop=S(th.trim,.3,.9),chrome=S('#dfe3e6',.2,1),acc=S(th.acc,.45,.1);
 add(cyl(.035,.035,2.4,12),chrome,1.6,Y+.18,-.68).rotation.z=Math.PI/2;
 for(const x of[.45,2.2])add(box(.06,Y+.2,.06),body,x,(Y+.2)/2,-.68);
 pusher=new T.Group();pusher.position.set(P0,Y,0);world.add(pusher);
 add(rbox(.26,.14,.2,.03),body,0,.18,-.68,pusher);
 add(box(.07,.05,.64),cop,0,.24,-.34,pusher);
 add(rbox(.07,.3,.84,.02),acc,0,.19,0,pusher);
 add(box(.05,.05,.16),cop,0,.3,.48,pusher);
 add(cyl(.025,.025,.26,12),chrome,0,.42,.55,pusher);
 knobMat=S('#2fb89c',.35,.1,{emissive:'#38e0bf',emissiveIntensity:0});
 add(sph(.11,24),knobMat,0,.58,.55,pusher).scale.y=.75;
 hit(sph(.38,12),0,.55,.55,pusher,'push');hit(box(.4,.55,1.2),0,.25,0,pusher,'push');
}
function crateTex(){return memo('crateT',()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#a8784a';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=32){g.fillStyle=shade('#b8885a',(rnd()-.5)*.08);g.fillRect(0,y+2,128,28)}g.fillStyle='rgba(40,20,10,.5)';for(let y=0;y<128;y+=32)g.fillRect(0,y,128,2);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})}
function boxMat(th){const k=th.box;return k==='crate'?S('#ffffff',.8,0,{map:crateTex()}):k==='carton'?S(th.boxC,.88,0):k==='tote'?S(th.boxC,.42,.05):S(th.boxC,.3,.85)}
function makeCarton(th,i){
 const g=new T.Group(),W=1.22,H=.5,D=.98,t=.035,k=th.box,m=boxMat(th),lids=[];
 add(box(W,t,D),m,0,t/2,0,g);
 add(box(W,H,t),m,0,H/2,D/2-t/2,g);add(box(W,H,t),m,0,H/2,-D/2+t/2,g);
 add(box(t,H,D-2*t),m,W/2-t/2,H/2,0,g);add(box(t,H,D-2*t),m,-W/2+t/2,H/2,0,g);
 let tape=null;
 if(k==='carton'){
  for(const sg of[1,-1]){const h=new T.Group();h.position.set(sg*W/2,H,0);g.add(h);add(box(W*.3,.01,D-.06),m,-sg*W*.15,0,0,h);h.userData={ax:'z',o:-sg*2.4,d:0};lids.push(h)}
  for(const sg of[1,-1]){const h=new T.Group();h.position.set(0,H+.014,sg*D/2);g.add(h);add(box(W-.02,.01,D/2),m,0,0,-sg*D/4,h);h.userData={ax:'x',o:sg*2.4,d:.35};lids.push(h)}
  tape=add(box(.14,.004,D+.02),S('#d9b46b',.4,0),0,H+.022,0,g,false);tape.visible=false;
 }else{
  const h=new T.Group();h.position.set(0,H,-D/2);g.add(h);
  const lm=k==='pod'?S(th.acc,.35,.3,{emissive:th.acc,emissiveIntensity:.5}):m;
  add(box(W+.04,.05,D+.02),lm,0,.025,D/2+.01,h);h.userData={ax:'x',o:-1.95,d:0};lids.push(h);
 }
 const lab=sign(['木箱 · 出货','纸箱 · 出货','纸箱 · 出货','纸箱 · 出货','周转箱 · 出货','运输舱 · 出货'][i],.66,.2,'#1c3936','#ffd58a');lab.position.set(0,H*.55,D/2+.003);g.add(lab);
 g.userData.close=c=>{for(const h of lids){const kk=ease(clamp((c-h.userData.d)/.65));h.rotation[h.userData.ax]=h.userData.o*(1-kk)}if(tape)tape.visible=c>=1};
 g.userData.close(0);g.userData.slide=1;
 world.add(g);return g;
}
function shipping(th,i){
 const sl=2.7,scx=3.6,body=S(th.mach,.45,.35),chrome=S('#dfe3e6',.2,1),cop=S(th.trim,.3,.9);
 for(const z of[.56,-.56])add(box(sl,.08,.05),body,scx,CY-.04,z);
 for(let x=2.3;x<=4.9;x+=.27){const r=add(cyl(.05,.05,1.08,12),chrome,x,CY-.05,0);r.rotation.x=Math.PI/2;add(box(.07,.02,.02),cop,0,.545,0,r,false);shipRollers.push(r)}
 for(const x of[2.35,4.85])for(const z of[.5,-.5])add(box(.06,CY-.08,.06),body,x,(CY-.08)/2,z);
 blob(scx,0,sl+.5,1.5,.45);
 cartons=[makeCarton(th,i),makeCarton(th,i)];cartons[0].position.set(CX,CY,0);cartons[1].visible=false;cur=0;
 hit(box(1.35,.8,1.15),CX,CY+.35,0,world,'carton');
 // 交付堆：随本期交付进度增长
 add(rbox(1.45,.12,1.15,.02),S(i<2?'#8a6038':'#3a4148',.7,.1),5.4,.06,-1.05);blob(5.4,-1.05,1.9,1.6,.5);
 const pm=boxMat(th),tm=S('#d9b46b',.4,0);
 for(let k=0;k<12;k++){const p=slotPos(k),o=new T.Group();o.position.copy(p);world.add(o);add(rbox(.6,.25,.48,.03),pm,0,.125,0,o);if(th.box==='carton')add(box(.08,.004,.49),tm,0,.252,0,o,false);o.visible=false;o.userData.pop=1;pile.push(o)}
 // 出货台标牌、卷帘门、护栏
 add(box(.07,1.5,.07),body,6.15,.75,.95);
 const sg=sign('出货台',.8,.26,'#b5422a','#fff6e0');sg.position.set(6.15,1.42,.99);sg.rotation.y=-.35;world.add(sg);
 const dg=new T.Group();dg.position.set(5.4,0,-1.93);world.add(dg);
 const dt=tex(128,128,c=>{c.fillStyle=i>=4?'#3a434d':'#8e8f86';c.fillRect(0,0,128,128);c.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<128;y+=10)c.fillRect(0,y,128,3)});
 add(plane(1.6,2.1),S('#ffffff',.6,.4,{map:dt}),0,1.05,.01,dg,false);
 const hm=S('#ffffff',.6,0,{map:hazard()});
 add(box(.12,2.2,.06),hm,-.86,1.1,.03,dg);add(box(.12,2.2,.06),hm,.86,1.1,.03,dg);add(box(1.84,.14,.06),S(th.trim,.3,.85),0,2.24,.03,dg);
 for(const x of[4.35,6.3]){add(cyl(.07,.07,.62,16),S('#f2b632',.45,.1),x,.31,1.2);add(cyl(.072,.072,.08,16),S('#1c1c1c',.5,0),x,.45,1.2,world,false)}
}
function lampAt(x,y,z,th,i){
 const cord=S('#1c1c1c',.7,0),shadeM=i===0?S(th.trim,.3,.85,{side:T.DoubleSide}):i===1?S('#2f6e5d',.45,.2,{side:T.DoubleSide}):i===2?S('#f3ead4',.5,.1,{side:T.DoubleSide}):S('#3a3f44',.4,.6,{side:T.DoubleSide});
 const bulb=S('#ffffff',.3,0,{emissive:th.lamp,emissiveIntensity:3});
 add(cyl(.012,.012,4.6-y,6),cord,x,(4.6+y)/2,z,world,false);
 if(i>=4){add(rbox(1.3,.06,.28,.03),S('#2a2f35',.4,.6),x,y,z,world,false);add(box(1.2,.02,.2),bulb,x,y-.035,z,world,false)}
 else if(i===0){add(sph(.13,16),S('#fff3d0',.1,0,{transparent:true,opacity:.55,emissive:th.lamp,emissiveIntensity:1.6}),x,y-.05,z,world,false);add(cyl(.09,.06,.08,12),shadeM,x,y+.1,z,world,false)}
 else{const o=add(new T.CylinderGeometry(.08,.34,.26,28,1,true),shadeM,x,y,z,world,false);bin.push(o.geometry);add(sph(.07,12),bulb,x,y-.08,z,world,false)}
 const L=new T.PointLight(th.lamp,i>=4?7:6.5,0,2);L.position.set(x,y-.2,z);world.add(L);
 lamps.push({light:L,base:L.intensity});
}
function robot(x,z,col,th){
 const c=S(col,.35,.25),d=S('#2a2e33',.5,.5),cp=S(th.trim,.3,.9);
 const base=new T.Group();base.position.set(x,0,z);world.add(base);
 add(cyl(.34,.4,.16,28),d,0,.08,0,base);blob(0,0,1.2,1.2,.55,.006,base);
 const tur=new T.Group();tur.position.y=.16;base.add(tur);
 add(cyl(.24,.28,.34,24),c,0,.17,0,tur);add(cyl(.25,.25,.03,24),cp,0,.33,0,tur,false);
 const sh=new T.Group();sh.position.y=.5;tur.add(sh);
 add(cyl(.16,.16,.34,24),d,0,0,0,sh).rotation.x=Math.PI/2;add(rbox(1.0,.18,.2,.07),c,.5,0,0,sh);
 const el=new T.Group();el.position.x=1.0;sh.add(el);
 add(cyl(.12,.12,.28,20),d,0,0,0,el).rotation.x=Math.PI/2;add(rbox(.9,.14,.16,.06),c,.45,0,0,el);
 if(TH[era].acc&&era===5)add(tor(.13,.015,Math.PI*2,24),S(th.acc,.3,0,{emissive:th.acc,emissiveIntensity:2}),0,0,.15,el,false);
 const wr=new T.Group();wr.position.x=.9;el.add(wr);
 add(cyl(.08,.08,.2,16),d,0,0,0,wr).rotation.x=Math.PI/2;add(rbox(.14,.12,.18,.03),cp,.1,0,0,wr);
 const f1=add(box(.16,.03,.03),d,.24,0,.06,wr),f2=add(box(.16,.03,.03),d,.24,0,-.06,wr);
 const a={base,tur,sh,el,wr,f1,f2,cur:V(x+.6,1.3,z+.5),grip:0};arms.push(a);return a;
}
function aim(a,p,dt){
 a.cur.lerp(p,1-Math.exp(-5*dt));const q=a.cur,b=a.base.position,dx=q.x-b.x,dz=q.z-b.z;
 a.tur.rotation.y=Math.atan2(-dz,dx);
 const d=Math.hypot(dx,dz),h=q.y+.32-.66,D=clamp(Math.hypot(d,h),.3,1.86);
 const E=Math.acos(clamp((D*D-1-.81)/1.8,-1,1)),A=Math.atan2(h,d)+Math.atan2(.9*Math.sin(E),1+.9*Math.cos(E));
 a.sh.rotation.z=A;a.el.rotation.z=-E;a.wr.rotation.z=-Math.PI/2-(A-E);
 const g=lerp(.045,.1,1-a.grip);a.f1.position.z=g;a.f2.position.z=-g;
}
function shelf(x,z,w,th,i){
 const m=i<2?S('#6a4428',.7,0):S(shade(th.mach,-.1),.45,.5),bm=boxMat(th),c2=S(th.acc,.5,.1),c3=S(th.trim,.4,.6);
 for(const dx of[-w/2,w/2])add(box(.05,1.9,.05),m,x+dx,.95,z+.2);for(const dx of[-w/2,w/2])add(box(.05,1.9,.05),m,x+dx,.95,z-.2);
 for(const y of[.35,1.0,1.65]){add(box(w+.05,.04,.45),m,x,y,z);
  let px=x-w/2+.12;while(px<x+w/2-.25){const bw=.22+rnd()*.25,bh=.18+rnd()*.3;add(rbox(bw,bh,.32,.02),[bm,bm,c2,c3][Math.floor(rnd()*4)],px+bw/2,y+.02+bh/2,z,world,true);px+=bw+.05+rnd()*.1}}
}
function poster(x,y,i){const t=['1896 · 电话局订货','1954 · 口袋收音机','1975 · 石英计时','1992 · 影像新纪元','2026 · 动力电池','2088 · 深空远航'][i];const p=sign(t,.72,.98,['#b5422a','#1f6f5c','#1d6f8c','#24477a','#2a2f35','#101a2e'][i],'#fff1d0');p.position.set(x,y,-1.94);world.add(p)}
function clock(x,y){const g=new T.Group();g.position.set(x,y,-1.93);world.add(g);add(cyl(.22,.22,.05,32),S('#c07a3a',.3,.85),0,0,0,g).rotation.x=Math.PI/2;add(cyl(.19,.19,.02,32),S('#f6eedb',.5,0),0,0,.03,g,false).rotation.x=Math.PI/2;
 const hh=new T.Group(),mh=new T.Group();hh.position.z=mh.position.z=.05;g.add(hh,mh);add(box(.02,.1,.01),S('#1c3936'),0,.045,0,hh,false);add(box(.014,.15,.01),S('#1c3936'),0,.07,0,mh,false);
 anims.push(t=>{mh.rotation.z=-t*.2;hh.rotation.z=-t*.2/12})}
function decor(i,th){
 if(i<5){win(-2.2,2.3,1.3,1.05,i);win(3.3,2.3,1.3,1.05,i)}else win(.85,2.15,5.4,1.75,i);
 shelf(1.35,-1.66,2.1,th,i);poster(4.32,2.35,i);if(i<4)clock(.2,2.75);
 const fg=S(th.boxC,.8,0),dk=S('#2a2e33',.5,.4),cop=S(th.trim,.3,.85),acc=S(th.acc,.45,.1);
 if(i===0){
  for(const[x,z]of[[-5.3,-1.45],[-4.95,-1.6]]){add(cyl(.27,.27,.7,20),S('#7a4f30',.7,0),x,.35,z);for(const y of[.14,.56])add(cyl(.285,.285,.05,20),S('#3a3a36',.5,.6),x,y,z,world,false)}
  add(rbox(.5,.4,.45,.02),S('#ffffff',.8,0,{map:crateTex()}),-5.3,.2,1.85);add(rbox(.42,.34,.4,.02),S('#ffffff',.8,0,{map:crateTex()}),-5.25,.57,1.85);
  for(const z of[-.8,1.2]){add(box(.06,.06,.25),cop,-5.66,2.2,z);add(sph(.09,12),S('#fff3d0',.1,0,{emissive:'#ffb763',emissiveIntensity:2}),-5.55,2.28,z,world,false)}
 }else if(i===1){
  add(rbox(1.0,.08,.6,.02),S('#6e5038',.7,0),-5.15,.82,-1.4);for(const x of[-5.55,-4.75])add(box(.06,.78,.5),S('#6e5038',.7,0),x,.39,-1.4);
  add(rbox(.42,.26,.2,.03),S('#b5422a',.45,.1),-5.2,1.0,-1.4);add(cyl(.07,.07,.02,20),S('#e7b54a',.3,.8),-5.08,1.02,-1.29).rotation.x=Math.PI/2;
  add(cyl(.32,.32,.36,24),S('#7a5134',.7,0),-5.2,.32,1.85).rotation.x=Math.PI/2;add(cyl(.18,.18,.38,16),S('#c58b4a',.4,.7),-5.2,.32,1.85).rotation.x=Math.PI/2;
 }else if(i===2){
  add(rbox(.6,1.6,.5,.03),S('#efe5cf',.5,.1),-5.35,.8,-1.4);add(box(.62,.03,.52),acc,-5.35,1.1,-1.4,world,false);
  add(cyl(.16,.12,.3,20),S('#b5422a',.6,0),-5.3,.15,1.85);add(sph(.28,16),S('#3f7d4f',.8,0),-5.3,.5,1.85);
 }else if(i===3){
  add(rbox(1.0,.06,.6,.02),S('#5b6266',.4,.4),-5.15,.8,-1.4);for(const x of[-5.55,-4.75])add(box(.06,.78,.5),dk,x,.39,-1.4);
  const sc=tex(128,96,c=>{c.fillStyle='#06281f';c.fillRect(0,0,128,96);c.strokeStyle='#3fe0a0';c.lineWidth=3;c.beginPath();for(let x=0;x<128;x+=4)c.lineTo(x,60-Math.sin(x/12)*20-x/8);c.stroke();c.fillStyle='#3fe0a0';c.font='bold 14px monospace';c.fillText('7.24V OK',8,20)});
  for(const dx of[-.22,.24]){add(box(.42,.3,.04),dk,-5.15+dx,1.05,-1.5);add(plane(.38,.26),reg(new T.MeshBasicMaterial({map:sc,toneMapped:false})),-5.15+dx,1.05,-1.477,world,false)}
  add(rbox(.55,1.9,.55,.02),dk,-5.4,.95,.9);for(let k=0;k<8;k++)add(box(.4,.02,.01),S('#3fe0a0',.3,0,{emissive:'#3fe0a0',emissiveIntensity:1.5}),-5.4,.4+k*.18,1.18,world,false);
 }else if(i===4){
  add(rbox(1.1,.12,.9,.02),S('#3a4148',.6,.2),-5.15,.06,-1.35);for(let k=0;k<6;k++)add(rbox(.5,.3,.4,.03),fg,-5.4+(k%2)*.52,.28+Math.floor(k/2)*.31,-1.35);
  const agv=new T.Group();world.add(agv);add(rbox(.8,.2,.55,.05),S('#e4e7ea',.4,.2),0,.14,0,agv);add(box(.82,.03,.04),S(th.acc,.3,0,{emissive:th.acc,emissiveIntensity:1.6}),0,.16,.28,agv,false);add(rbox(.6,.25,.45,.03),fg,0,.37,0,agv);
  anims.push(t=>{agv.position.set(-3.2+Math.sin(t*.35)*1.5,0,1.9)});
  add(box(11.5,.05,.04),S(th.acc,.3,0,{emissive:th.acc,emissiveIntensity:1.4}),.3,3.2,-1.93,world,false);
 }else{
  const ring=S(th.acc,.3,0,{emissive:th.acc,emissiveIntensity:2});
  for(let k=0;k<3;k++){add(rbox(.5,.06,.5,.02),dk,-5.25,.4+k*.55,-1.35);add(cyl(.1,.1,.32,16),S('#3a3f48',.35,.8),-5.25,.6+k*.55,-1.35);add(tor(.085,.016,Math.PI*2,24),ring,-5.25,.78+k*.55,-1.35,world,false).rotation.x=Math.PI/2}
  for(const z of[2.2,-1.85])add(box(11.8,.04,.04),ring,.4,.02,z,world,false);
  const dr=new T.Group();world.add(dr);add(sph(.16,16),S('#e9eef5',.3,.6),0,0,0,dr);add(tor(.24,.02,Math.PI*2,24),ring,0,0,0,dr,false).rotation.x=Math.PI/2;
  anims.push(t=>{dr.position.set(1.5+Math.sin(t*.4)*2.6,2.6+Math.sin(t*1.3)*.12,.6+Math.cos(t*.4)*.4)});
 }
}
function pools(th){
 const gm=S('#ffc43d',.3,1,{emissive:'#7a4a00',emissiveIntensity:.4}),sm=S('#ffd08a',.3,0,{emissive:'#ff9a3a',emissiveIntensity:3});
 for(let k=0;k<32;k++){const o=add(cyl(.075,.075,.022,16),gm,0,0,0,world,false);o.visible=false;o.userData={v:V(0,0,0),life:0};coins.push(o)}
 for(let k=0;k<22;k++){const o=add(box(.03,.03,.03),sm,0,0,0,world,false);o.visible=false;o.userData={v:V(0,0,0),life:0};sparks.push(o)}
}
function burst(list,x,y,z,n,sp,up,life){for(let k=0;k<n;k++){const o=list.find(c=>!c.visible);if(!o)return;o.visible=true;o.position.set(x+(Math.random()-.5)*.5,y,z+(Math.random()-.5)*.4);o.userData.v.set((Math.random()-.5)*sp,up*(.6+Math.random()*.6),(Math.random()-.5)*sp+.3);o.userData.life=life*(.7+Math.random()*.5)}}
function build(i){
 clearWorld();era=i;seed=11+i*7;const th=TH[i];
 hitMat=reg(new T.MeshBasicMaterial({visible:false}));
 scene.background=new T.Color(th.bg);scene.fog=new T.Fog(th.bg,24,46);
 hemi.color.set(th.sky);hemi.groundColor.set(th.gnd);sun.color.set(th.sun);R.toneMappingExposure=th.exp;
 SP=cellSpec(i,th);
 room(th,i);table(th,i);board(th,i);conveyor(th,i);buildPress(th,i);buildPusher(th);shipping(th,i);decor(i,th);pools(th);
 lampAt(HX+.2,2.95,HZ-.1,th,i);lampAt(PX+.35,3.15,.45,th,i);lampAt(CX+.5,2.95,.15,th,i);
 const bases=[[-3.2,-1.0],[4.1,-1.2]];th.arms.forEach((c,k)=>robot(bases[k][0],bases[k][1],c,th));
 trayHit=new T.Mesh(box(1.45,.75,1.2),hitMat);trayHit.position.y=.3;trayHit.userData.kind='tray';hits.push(trayHit);
 trayBlob=blob(HX,HZ,1.4,1.1,.0,Y+.003);lbBlob=blob(0,0,1.3,1.0,0,Y+.003);
 resetLocal();
}
function resetLocal(){
 if(lb){world.remove(lb);lb=null}
 if(ship)endShip();
 tweens=[];lock=false;drag=null;near=false;lev=0;push=0;trayN=-1;newLotFrom=null;snap=true;
 trayPos.copy(HOME);seenB=s.batches;seenC=s.count;pileShown=pileTarget();slipsShown=s.queue;
 for(const c of cartons){c.userData.close(0);c.scale.setScalar(1);c.userData.slide=1}
 if(cartons[0]){cartons[cur].visible=true;cartons[cur].position.set(CX,CY,0);cartons[cur^1].visible=false}
}

/* ---------- 生产动作 ---------- */
const stageOf=()=>s.finished?'done':!s.lot?(s.queue?'load':'wait'):s.work<.5?'press':'push';
function arrived(){if(!lb)return false;const st=stageOf();if(st==='press')return Math.abs(lbPos.x-PX)<.03&&Math.abs(lbPos.y-Y)<.05&&Math.abs(lbPos.z)<.05;if(st==='push')return lbPos.x>=EX-.03&&Math.abs(lbPos.z)<.05;return false}
function succeedLoad(){
 if(!Works.hand(s)||stageOf()!=='load'){lock=false;return}
 lock=true;const from=trayPos.clone();
 tw(.12,k=>trayPos.lerpVectors(from,FEED,k),()=>{
  lock=false;
  if(!Works.operate(s,'feed')){toast('暂时没有订单');return}
  newLotFrom=FEED.clone();trayPos.copy(HOME);trayN=-1;
  burst(sparks,FX,Y+.08,0,6,1.6,1.2,.35);sound(520);setTimeout(()=>sound(700),90);draw();save();
 });
}
function succeedPress(){
 if(!Works.hand(s)||stageOf()!=='press'||!arrived())return;
 if(drag&&drag.kind==='lever')drag=null;
 lev=1;if(!Works.operate(s,'press'))return;
 setPressed(lb,true,true);shake=.2;flashL=.6;
 burst(sparks,PX,Y+(lb?lb.userData.h:.3),.3,16,2.6,1.4,.5);
 sound(170);setTimeout(()=>sound(330),70);draw();save();
}
function succeedPush(){
 if(!Works.hand(s)||stageOf()!=='push'){lock=false;return}
 if(drag&&drag.kind==='push')drag=null;
 lock=true;const f=push;
 tw(.16,k=>push=lerp(f,1,k),()=>{lock=false;if(Works.hand(s)&&stageOf()==='push'){const ev=Works.operate(s,'pack');if(ev){flash(ev);draw()}}});
}
const tipFor=st=>({load:'先上料：把料盘拖到发光的送料位',wait:'等订单中：点墙上的订单板去揽客',press:'现在压装：往下扳红色压杆',push:'现在出货：向右推绿色推杆'})[st]||'';
function assist(){
 if($('plant').hidden||!Works.hand(s)||s.finished)return false;
 if(lock)return true;
 const st=stageOf();wake();
 if(st==='wait'){act(s);draw();save();sound(440);toast('出去揽客 · 新订单快 1 秒');return true}
 if(st==='load'){lock=true;drag=null;const from=trayPos.clone();tw(.4,k=>{trayPos.lerpVectors(from,FEED,k);trayPos.y+=Math.sin(k*Math.PI)*.5},()=>{lock=false;succeedLoad()});return true}
 if(!arrived()){toast(st==='press'?'稍等，电池正在送往压装机':'稍等，正在送往出口');return true}
 if(st==='press'){lock=true;const f=lev;tw(.38,k=>lev=lerp(f,1,k),()=>{lock=false;succeedPress()});return true}
 if(st==='push'){succeedPush();return true}
 return true;
}
cancel=()=>{pointers.clear();near=false;drag=null;lock=false;tweens=[];cv.style.cursor=''};
function startShip(n,bonus,v){
 if(ship)endShip();
 const c=cartons[cur];cur^=1;const c2=cartons[cur];
 const b=makeBatch(n,true);world.add(b);
 b.position.copy(lb?lb.position:INSIDE);const r0=lb?lb.rotation.z:0;
 if(lb){world.remove(lb);lb=null}
 ship={t:0,c,b,r0,from:b.position.clone(),dur:Works.hand(s)?1.4:clamp(v.cycle*.85,.6,1.5),slot:clamp(pileTarget()-1,0,11)};
 c2.visible=true;c2.userData.close(0);c2.scale.setScalar(1);c2.position.set(CX,CY,-1.35);c2.userData.slide=0;
 burst(coins,CX,CY+.7,0,bonus?30:14,2.2,3.6,1.3);flashL=bonus?2.2:1.2;shake=Math.max(shake,bonus?.14:.06);
}
function endShip(){
 if(!ship)return;ship.c.visible=false;world.remove(ship.b);ship=null;
 const n=pileTarget();if(n>pileShown&&pile[n-1])pile[n-1].userData.pop=0;pileShown=n;
}
function autoPose(w){
 const r={x:0,y:Y,z:0,p:0,q:0,pressed:w>=.41};
 if(w<.12){const k=w/.12;r.x=lerp(HX,FX,ease(k));r.z=lerp(HZ,0,ease(k));r.y=Y+Math.sin(Math.PI*k)*.55}
 else if(w<.3)r.x=lerp(FX,PX,ease((w-.12)/.18));
 else if(w<.5){r.x=PX;const k=(w-.3)/.2;r.p=k<.55?ease(k/.55):1-ease((k-.55)/.45)}
 else if(w<.7)r.x=lerp(PX,EX,ease((w-.5)/.2));
 else{const k=clamp((w-.7)/.2);r.q=w<.92?k:Math.max(0,1-(w-.92)/.06);r.x=w<.9?Math.max(EX,pushX(k)+.56):CX;r.y=dropY(r.x)}
 return r;
}

/* ---------- 指针：拖、扳、推、点、旋转、缩放 ---------- */
const ray=new T.Raycaster(),ndc=new T.Vector2(),floorP=new T.Plane(V(0,1,0),-Y),hitP=V(0,0,0),pointers=new Map();
function rel(e){const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height}}
function setRay(e){const p=rel(e);ndc.set(p.x/p.w*2-1,-(p.y/p.h)*2+1);ray.setFromCamera(ndc,cam)}
function pick(e){setRay(e);const h=ray.intersectObjects(hits,false)[0];return h?h.object.userData.kind:null}
function scr(v){tmp.copy(v).project(cam);return {x:(tmp.x*.5+.5)*cv.clientWidth,y:(-tmp.y*.5+.5)*cv.clientHeight}}
function seg(p,a3,b3){const a=scr(a3),b=scr(b3),dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy||1;return((p.x-a.x)*dx+(p.y-a.y)*dy)/L}
// The handles and the drag guide share the same perspective projection.
const guide=document.createElement('div');
guide.id='guide';guide.hidden=true;guide.setAttribute('aria-hidden','true');
guide.innerHTML='<i id="route"></i><i id="drop"></i><i id="grab"></i>';
stage.append(guide);
function markHandles(st,ready,man){
 const tray=st==='load',lever=st==='press';
 if(!man||lock||(!tray&&!ready)){guide.hidden=true;return}
 const a=scr(tray?trayPos.clone().setY(trayPos.y+.12):lever?leverTip(lev):knobAt(push));
 const b=scr(tray?FEED.clone().setY(Y+.12):lever?leverTip(1):knobAt(1));
 guide.hidden=false;guide.dataset.op=tray?'feed':lever?'press':'pack';
 const place2=(el,p)=>{el.style.left=p.x+'px';el.style.top=p.y+'px'};
 place2($('grab'),a);place2($('drop'),b);
 const path=$('route'),dx=b.x-a.x,dy=b.y-a.y;
 place2(path,a);path.style.width=Math.hypot(dx,dy)+'px';path.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
 guide.classList.toggle('enough',tray?near:lever?lev>=.78:push>=.55);
}
// A finger can cover a handle. Prefer the active control within its touch radius.
function nearHandle(e){
 if(guide.hidden)return null;
 const b=$('grab').getBoundingClientRect();
 if(Math.hypot(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)>Math.max(23,b.width*.57))return null;
 return {feed:'tray',press:'lever',pack:'push'}[guide.dataset.op];
}
function canDrag(kind){
 if(!Works.hand(s)||lock||s.finished)return false;const st=stageOf();
 if(kind==='tray')return st==='load';
 if(kind==='lever')return st==='press'&&arrived();
 if(kind==='push')return st==='push'&&arrived();
 return false;
}
cv.addEventListener('pointerdown',e=>{
 if(e.button!==0||modal.open||$('book').open)return;
 try{cv.setPointerCapture(e.pointerId)}catch(err){}
 wake();
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){const[a,b]=[...pointers.values()];drag={kind:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,z0:zoom};return}
 if(pointers.size>2)return;
 const kind=nearHandle(e)||pick(e),p=rel(e);setRay(e);
 drag={kind:'orbit',id:e.pointerId,sx:e.clientX,sy:e.clientY,t0:performance.now(),hit:kind,yaw0:yaw,pitch0:pitch,moved:0};
 if(kind&&canDrag(kind)){
  drag.kind=kind;cv.style.cursor='grabbing';
  if(kind==='tray'&&ray.ray.intersectPlane(floorP,hitP)){drag.ox=trayPos.x-hitP.x;drag.oz=trayPos.z-hitP.z}
  if(kind==='lever'){drag.p0=lev;drag.s0=seg(p,leverTip(0),leverTip(1))}
  if(kind==='push'){drag.p0=push;drag.s0=seg(p,knobAt(0),knobAt(1))}
 }
});
cv.addEventListener('pointermove',e=>{
 if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(!drag){if(e.pointerType==='mouse'){const k=pick(e);cv.style.cursor=k&&canDrag(k)?'grab':k?'pointer':''}return}
 if(drag.kind==='pinch'){if(pointers.size>=2){const[a,b]=[...pointers.values()];zoom=clamp(drag.z0*Math.hypot(a.x-b.x,a.y-b.y)/drag.d0,ZMIN,ZMAX)}return}
 if(e.pointerId!==drag.id)return;
 drag.moved=Math.max(drag.moved,Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy));
 const p=rel(e);
 if(drag.kind==='orbit'){if(drag.moved>5){yaw=clamp(drag.yaw0-(e.clientX-drag.sx)*.006,YMIN,YMAX);pitch=clamp(drag.pitch0+(e.clientY-drag.sy)*.005,PMIN,PMAX)}}
 else if(drag.kind==='tray'){setRay(e);if(ray.ray.intersectPlane(floorP,hitP)&&drag.moved>3){trayPos.set(clamp(hitP.x+(drag.ox||0),-5.4,6),Y+.28,clamp(hitP.z+(drag.oz||0),-1.3,1.8));near=Math.hypot(trayPos.x-FX,trayPos.z)<1.15}}
 else if(drag.kind==='lever'){lev=clamp(drag.p0+seg(p,leverTip(0),leverTip(1))-drag.s0);if(lev>=.985)succeedPress()}
 else if(drag.kind==='push'){push=clamp(drag.p0+seg(p,knobAt(0),knobAt(1))-drag.s0);if(push>=.97)succeedPush()}
});
function up(e){
 pointers.delete(e.pointerId);
 if(!drag)return;
 if(e.type==='pointercancel'){drag=null;near=false;cv.style.cursor='';return}
 if(drag.kind==='pinch'){if(pointers.size<2)drag=null;return}
 if(e.pointerId!==drag.id)return;
 const d=drag;drag=null;cv.style.cursor='';
 const tap=d.moved<5&&performance.now()-d.t0<550;
 if(d.kind==='tray'){if(tap)assist();else if(near){near=false;succeedLoad()}else{toast('差一点！放到发光的送料位上');sound(260)}near=false;return}
 if(d.kind==='lever'){if(tap)assist();else if(lev>=.78){lock=true;const f=lev;tw(.08,k=>lev=lerp(f,1,k),()=>{lock=false;succeedPress()})}else if(lev>.1){toast('再往下一点，扳到绿色刻度');sound(260)}return}
 if(d.kind==='push'){if(tap)assist();else if(push>=.55)succeedPush();else if(push>.06){toast('再推远一点，推过传送带尽头');sound(260)}return}
 if(d.kind==='orbit'&&tap&&d.hit)tapOn(d.hit);
}
function tapOn(kind){
 if(s.finished)return;
 if(!Works.hand(s)){toast('现在是自动产线 · 点右上「✋ 手动」亲手开工');return}
 const st=stageOf();
 const ok=(kind==='board'&&(st==='wait'||st==='load'))||(kind==='tray'&&(st==='load'||st==='wait'))||((kind==='press'||kind==='lever')&&st==='press')||((kind==='push'||kind==='carton')&&st==='push');
 if(ok){if(kind==='board'&&st==='load'){toast('已有订单 · 把料盘拖到送料位');return}assist()}else toast(tipFor(st));
}
window.addEventListener('blur',()=>{pointers.clear();near=false;drag=null;cv.style.cursor=''});
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('lostpointercapture',e=>{if(drag&&drag.id===e.pointerId&&drag.kind!=='pinch'){pointers.delete(e.pointerId);drag=null}});
cv.addEventListener('wheel',e=>{const z=clamp(zoom*Math.exp(-e.deltaY*.0015),ZMIN,ZMAX);if(z!==zoom){zoom=z;e.preventDefault()}},{passive:false});
cv.addEventListener('dblclick',()=>{yaw=.62;pitch=.56;zoom=1});
cv.addEventListener('contextmenu',e=>e.preventDefault());
ui.querySelectorAll('.f3cam button').forEach(b=>b.onclick=()=>{const z=+b.dataset.z;if(z)zoom=clamp(zoom*(z>0?1.25:.8),ZMIN,ZMAX);else{yaw=.62;pitch=.56;zoom=1}});
document.addEventListener('keydown',e=>{
 if(stage.hidden||$('plant').hidden||modal.open||$('book').open)return;
 const t=e.target;if(t!==document.body&&t!==cv&&t!==document.documentElement)return;
 if((e.key===' '||e.key==='Enter')&&Works.hand(s)&&!s.finished){e.preventDefault();if(!e.repeat)assist()}
 else if(e.key==='+'||e.key==='=')zoom=clamp(zoom*1.2,ZMIN,ZMAX);
 else if(e.key==='-')zoom=clamp(zoom/1.2,ZMIN,ZMAX);
});

/* ---------- 每帧 ---------- */
function focusX(st){
 if(drag&&drag.kind==='tray')return lerp(HX,FX,.5);
 if(st==='load'||st==='wait')return lerp(HX,FX,.45);
 if(st==='press')return lb?Math.min(lbPos.x,PX)+.25:PX;
 if(st==='push')return lerp(EX,CX,.55);
 return .45;
}
function place(el,v3,dy=0){
 tmp.copy(v3).project(cam);if(tmp.z>1||Math.abs(tmp.x)>1.3||Math.abs(tmp.y)>1.3){el.hidden=true;return}
 const W=cv.clientWidth,H=cv.clientHeight,hw=Math.min(el.offsetWidth/2||60,W/2-6);
 const x=clamp((tmp.x*.5+.5)*W,hw+6,W-hw-6),y=clamp((-tmp.y*.5+.5)*H+dy,70,H-6);
 el.hidden=false;el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-100%)';
}
function tipInfo(st,man,v){
 if(st==='done')return null;
 if(!man)return lb?['自动产线运转中','右上角「✋ 手动」可亲手开工',V(lbPos.x,lbPos.y+(lb.userData.h||.3)+.35,lbPos.z),1]:null;
 if(st==='wait')return['等新订单','点订单板去揽客',V(HX,2.55,-1.9)];
 if(st==='load')return['1 / 3　上料',drag&&drag.kind==='tray'?(near?'松手放下！':'拖到发光的送料位'):'把左侧料盘拖到发光的送料位',trayPos.clone().setY(trayPos.y+.75)];
 if(st==='press')return arrived()?['2 / 3　压装','按住红色压杆，往下扳到绿色刻度',leverTip(lev).setY(LPY+.95)]:['传送中…','送往压装机',V(lbPos.x,Y+.8,0)];
 if(st==='push')return arrived()?['3 / 3　装箱','把绿色推杆向右推到底　+'+short(s.lot*v.unit*((s.batches+1)%8?1:3))+' 币',knobAt(push).setY(Y+1.0)]:['压装完成','送往出口',V(lbPos.x,Y+.8,0)];
 return null;
}
const pulseT={v:0};
function frame(dt,t){
 if(s!==lastS||needSync||s.i!==era){needSync=false;if(s.i!==era)build(s.i);else resetLocal();lastS=s}
 const v=stats(s),st=stageOf(),man=Works.hand(s)&&!s.finished;
 runTweens(dt);
 if(s.batches!==seenB||s.count!==seenC){
  if(s.batches-seenB===1&&s.count>seenC)startShip(s.count-seenC,s.batches%8===0,v);else{if(ship)endShip();pileShown=pileTarget()}
  seenB=s.batches;seenC=s.count;
 }
 // 料盘：下一批的原料（无订单时空盘）
 const want=s.queue>0&&!s.finished?v.qty:0,dragTray=!!(drag&&drag.kind==='tray');
 if(want!==trayN&&!dragTray&&!lock){if(trayObj)world.remove(trayObj);trayObj=makeBatch(want,false);trayObj.add(trayHit);world.add(trayObj);trayN=want;trayObj.userData.pop=0}
 if(!dragTray&&!lock)trayPos.lerp(HOME,1-Math.exp(-12*dt));
 if(trayObj){trayObj.position.copy(trayPos);const pk=trayObj.userData.pop;if(pk<1){trayObj.userData.pop=Math.min(1,pk+dt*3);trayObj.scale.setScalar(Math.max(.01,backOut(trayObj.userData.pop)))}else trayObj.scale.setScalar(1);
  trayObj.rotation.x=dragTray?.05:0;trayObj.visible=!(lb&&!man&&s.work<.12&&lbPos.distanceTo(HOME)<.8)}
 const lifted=trayPos.y-Y;trayBlob.position.set(trayPos.x,(Math.abs(trayPos.x-HX)<.8||(trayPos.x>BS&&trayPos.x<LE&&Math.abs(trayPos.z)<.5))?Y+.003:.006,trayPos.z);
 trayBlob.material.opacity=lifted>.02?clamp(.55-lifted*.6,.15,.5):0;trayBlob.scale.set(1.3+lifted,1.0+lifted,1);
 // 产线上的这一批
 let beltV=0;
 if(s.lot>0&&!s.finished){
  if(!lb||lb.userData.n!==s.lot){
   const fresh=!lb;if(lb)world.remove(lb);
   lb=makeBatch(s.lot,s.work>=.5);world.add(lb);
   if(fresh){if(newLotFrom){lbPos.copy(newLotFrom);newLotFrom=null}
    else if(snap){const a=man?{x:s.work<.5?PX:EX,y:Y,z:0}:autoPose(s.work);lbPos.set(a.x,a.y,a.z)}
    else if(man)lbPos.copy(FEED);else lbPos.copy(HOME)}
  }
  const lastX=lbPos.x;
  if(man){
   if(s.work>=.5&&lbPos.x>=EX-.001){const px=pushX(push)+.56;lbPos.x=clamp(px,EX,CX)}
   else{const tx=s.work<.5?PX:EX,d=tx-lbPos.x;lbPos.x+=Math.sign(d)*Math.min(Math.abs(d),2.6*dt)}
   const k=1-Math.exp(-12*dt);lbPos.z+=-lbPos.z*k;const yt=dropY(lbPos.x);lbPos.y+=(yt-lbPos.y)*(lbPos.x>LE-.05?1:k);
   setPressed(lb,s.work>=.5,true);
  }else{
   const a=autoPose(s.work),k=snap?1:1-Math.exp(-14*dt);
   lbPos.x+=(a.x-lbPos.x)*k;lbPos.y+=(a.y-lbPos.y)*k;lbPos.z+=(a.z-lbPos.z)*k;
   setPressed(lb,a.pressed,true);
  }
  lb.position.copy(lbPos);
  const tk=clamp((lbPos.x-LE+.05)/(CX-LE+.05));lb.rotation.z=-Math.sin(tk*Math.PI)*.35;
  const pk=lb.userData.pop;if(pk<1){lb.userData.pop=Math.min(1,pk+dt*4);const sc=1+(1-backOut(lb.userData.pop))*.6;for(const c of lb.userData.caps)c.scale.setScalar(Math.max(.2,sc))}
  if(Math.abs(lbPos.y-Y)<.05&&lbPos.x<LE&&lbPos.x>BS)beltV=(lbPos.x-lastX)/Math.max(dt,1e-3);
  lbBlob.visible=lbPos.y>Y+.03&&lbPos.x<LE;lbBlob.position.set(lbPos.x,Y+.003,lbPos.z);lbBlob.material.opacity=lbBlob.visible?.35:0;
 }else{if(lb){world.remove(lb);lb=null}lbBlob.visible=false}
 snap=false;
 // 压杆与推杆：手动时跟手，自动时由进度带动，松手后弹回
 const dragging=k=>drag&&drag.kind===k;
 if(!man&&lb){const a=autoPose(s.work),k=1-Math.exp(-20*dt);lev+=(a.p-lev)*k;push+=(a.q-push)*k}
 else{if(!dragging('lever')&&!lock)lev=Math.max(0,lev-dt*2.4*(.35+lev));if(!dragging('push')&&!lock)push=Math.max(0,push-dt*1.8*(.4+push))}
 if(!man&&!lb){lev=Math.max(0,lev-dt*2);push=Math.max(0,push-dt*2)}
 lever.rotation.x=lerp(L0,L1,lev);
 const under=lb&&Math.abs(lbPos.x-PX)<.25,contact=Y+(under?lb.userData.h:.06)+.005,ramY=lerp(RAMREST,contact,lev);
 ram.position.y=ramY;const top=Y+1.37,bot=ramY+.2,L=Math.max(.02,top-bot);rod.scale.y=L;rod.position.y=bot+L/2;
 if(fly)fly.rotation.y=lev*5;
 needle.rotation.z=1.15-lev*2.1+(lev>.95?Math.sin(t*40)*.03:0);
 pusher.position.x=pushX(push);
 // 传送带与滚轮
 beltVS+=(beltV-beltVS)*Math.min(1,dt*10);
 beltT.offset.x-=beltVS*dt/.5;for(const r of rollers)r.rotation.y-=beltVS*dt/.07;
 // 出货动画
 shipV=0;
 if(ship){
  const S_=ship;S_.t+=dt/S_.dur;const k=Math.min(1,S_.t),c=S_.c,b=S_.b;
  const k1=ease(clamp(k/.22));b.position.lerpVectors(S_.from,INSIDE,k1);b.rotation.z=lerp(S_.r0,0,k1);b.visible=k<.42;
  c.userData.close(clamp((k-.12)/.28));
  const k2=ease(clamp((k-.42)/.28)),k3=ease(clamp((k-.72)/.28)),sp=slotPos(S_.slot);
  const px=c.position.x;
  c.position.set(lerp(lerp(CX,DX,k2),sp.x,k3),lerp(CY,sp.y,k3)+Math.sin(k3*Math.PI)*.55,lerp(0,sp.z,k3));c.scale.setScalar(lerp(1,.5,k3));
  if(k3===0)shipV=(c.position.x-px)/Math.max(dt,1e-3);
  if(S_.t>=1)endShip();
 }
 for(const c of cartons)if(c.userData.slide<1&&c.visible&&(!ship||ship.c!==c)){c.userData.slide=Math.min(1,c.userData.slide+dt*2.2);c.position.set(CX,CY,lerp(-1.35,0,ease(c.userData.slide)))}
 for(const r of shipRollers)r.rotation.y-=shipV*dt/.05;
 // 机械臂
 if(arms[0]){const A=arms[0];let p;
  if(!man&&lb&&s.work<.12){p=lbPos.clone();p.y+=.16;A.grip=1}
  else if(dragTray){p=trayPos.clone();p.y+=.6;A.grip=0}
  else if(lb&&st==='press'&&lbPos.x<PX-.1){p=V(lbPos.x,Y+.75,lbPos.z);A.grip=0}
  else{p=V(HX+.45+Math.sin(t*.7)*.15,Y+.8+Math.sin(t*1.1)*.06,HZ-.25);A.grip=0}
  aim(A,p,dt)}
 if(arms[1]){const A=arms[1];let p;
  if(ship&&ship.t<.42){p=V(CX,CY+.95,0);A.grip=.5}
  else if(lb&&(st==='push'||(!man&&s.work>.65))){p=V(Math.max(lbPos.x,EX)+.2,Y+.85,-.1);A.grip=0}
  else{p=V(CX+.4+Math.sin(t*.6)*.2,Y+1.0+Math.sin(t*1.3)*.05,-.4);A.grip=0}
  aim(A,p,dt)}
 // 粒子
 for(const list of[coins,sparks])for(const o of list){if(!o.visible)continue;const u=o.userData;u.life-=dt;u.v.y-=7.5*dt;o.position.addScaledVector(u.v,dt);o.rotation.x+=dt*9;o.rotation.z+=dt*5;if(u.life<=0||o.position.y<0)o.visible=false}
 // 提示高光
 const pulse=.5+.5*Math.sin(t*6),ready=man&&arrived();
 feederMat.opacity=man&&st==='load'?(dragTray?(near?.6:.32):.14+.22*pulse):.06;
 feederBars.emissiveIntensity=man&&st==='load'?(near?2.4:.6+1.2*pulse):.25;
 arrow.visible=man&&st==='load';arrow.position.y=Y+.85+Math.sin(t*4)*.08;arrow.rotation.y=t;
 handleMat.emissiveIntensity=ready&&st==='press'?.25+.7*pulse:0;
 zoneMat.emissiveIntensity=lev>=.78?2.4:ready&&st==='press'?.4+.8*pulse:.2;
 knobMat.emissiveIntensity=ready&&st==='push'?.3+.9*pulse:.05;
 homeRing.material.opacity=man&&st==='load'&&!dragTray?.25+.45*pulse:0;
 flashL=Math.max(0,flashL-dt*2.2);
 for(const l of lamps){if(l.light)l.light.intensity=l.base*(1+(era===0?.05*Math.sin(t*13)*Math.sin(t*7.3):0)+flashL*.5);if(l.flash)l.flash.material.emissiveIntensity=1+lev*3+flashL}
 // 交付堆与订单条
 const pn=ship?pileShown:pileTarget();if(!ship)pileShown=pn;
 pile.forEach((o,k)=>{o.visible=k<pn;if(o.visible&&o.userData.pop<1){o.userData.pop=Math.min(1,o.userData.pop+dt*3);o.scale.setScalar(Math.max(.01,backOut(o.userData.pop)))}});
 if(s.queue>slipsShown&&slips[s.queue-1])slips[s.queue-1].userData.pop=0;slipsShown=s.queue;
 slips.forEach((o,k)=>{o.visible=k<s.queue;if(o.userData.pop<1){o.userData.pop=Math.min(1,o.userData.pop+dt*3);o.scale.setScalar(Math.max(.01,backOut(o.userData.pop)))}else o.scale.setScalar(1)});
 for(const f of anims)f(t);
 // 镜头：小屏与放大时跟随当前动作
 const W=cv.clientWidth,H=cv.clientHeight,asp=W/Math.max(1,H);
 const halfW=asp<.9?3.3:asp<1.25?4.3:5.5,tv=Math.tan(cam.fov*Math.PI/360);
 const dist=(Math.max(2.5/tv,halfW/(tv*asp))+2.2)/zoom;
 const fw=clamp((asp<1.1?.7:.12)+(zoom-1)*.7);
 tgt.x+=(lerp(.45,focusX(st),fw)-tgt.x)*(1-Math.exp(-3*dt));
 cam.position.set(tgt.x+dist*Math.sin(yaw)*Math.cos(pitch),tgt.y+dist*Math.sin(pitch),tgt.z+dist*Math.cos(yaw)*Math.cos(pitch));
 if(shake>0&&!gentle.matches){cam.position.x+=(Math.random()-.5)*shake*.25;cam.position.y+=(Math.random()-.5)*shake*.25;shake=Math.max(0,shake-dt*.9)}
 cam.lookAt(tgt);scene.fog.near=dist+4;scene.fog.far=dist+24;
 R.render(scene,cam);
 // 叠加提示
 const info=tipInfo(st,man,v);
 markHandles(st,ready,man);
 if(info){txt(tipB,info[0]);txt(tipS,info[1]);tipEl.classList.toggle('soft',!!info[3]);place(tipEl,info[2])}else tipEl.hidden=true;
 if(lb&&man&&ready&&W>580&&st==='push'){txt(tagEl,'×'+short(s.lot)+' '+v.e.unit);place(tagEl,V(lbPos.x,lbPos.y+lb.userData.h+.12,lbPos.z))}else tagEl.hidden=true;
}

/* ---------- 尺寸、可见性与循环（隐藏时停绘） ---------- */
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const c=R.getSize(new T.Vector2());if(c.x!==w||c.y!==h)R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);
let raf=0,inView=true,clk=performance.now();
if(window.IntersectionObserver)new IntersectionObserver(es=>{inView=es[es.length-1].isIntersecting;kick()}).observe(stage);
function fallback(){cancel();ui.classList.add('no3d');view.classList.remove('has3d');stage.hidden=true;window.Factory3D={active:false,sync:uiTick};draw()}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
const active=()=>!stage.hidden&&!$('book').open&&inView&&!document.hidden&&!$('plant').hidden&&!modal.open&&stage.clientWidth>0;
function kick(){if(!raf&&active()){clk=performance.now();resize();raf=requestAnimationFrame(loop)}}
function loop(n){raf=0;if(!active())return;
 const waiting=!drag&&!lock&&!ship&&!tweens.length&&(!s.lot||Works.hand(s)&&arrived())&&!needSync;
 if(n-clk<(waiting?40:15)){raf=requestAnimationFrame(loop);return}
 const dt=Math.min(.1,Math.max(0,(n-clk)/1000));clk=n;try{frame(dt,n/1000)}catch(err){console.warn('切换到简化模式',err);fallback();return}raf=requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',kick);modal.addEventListener('close',kick);$('book').addEventListener('close',kick);
window.addEventListener('factoryready',()=>{needSync=true;kick()});
window.addEventListener('labReset',()=>{needSync=true});
setInterval(kick,400);
window.Factory3D={active:true,assist,sync:uiTick};
draw();
uiTick();kick();
})();
