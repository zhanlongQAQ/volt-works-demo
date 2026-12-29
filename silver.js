(()=>{
const lab=document.getElementById('lab');if(!lab||lab.dataset.agz)return;lab.dataset.agz=1;
const T=window.THREE,M=Math,PI=M.PI;
const st=document.createElement('style');
st.textContent=`
.agz{position:relative;width:100%;height:calc(100vh - 54px);height:calc(100dvh - 54px);min-height:580px;overflow:hidden;background:radial-gradient(120% 90% at 30% 20%,#3a2f7a,#120e2e 60%,#07061a);font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif;color:#f4f1ff;user-select:none;-webkit-user-select:none}
.agz *{box-sizing:border-box}.agz canvas{display:block;width:100%;height:100%;touch-action:none;outline:none}
.agz .hd{position:absolute;left:18px;top:14px;pointer-events:none}
.agz .hd small{display:block;font-size:12px;letter-spacing:.2em;color:#ffcfe6}
.agz .hd b{font-size:22px;font-weight:800;text-shadow:0 2px 18px #7d6cff}
.agz button{font:inherit;color:inherit;cursor:pointer;border:1px solid #ffffff40;background:#ffffff1a;border-radius:999px;padding:7px 14px;backdrop-filter:blur(8px);transition:.2s}
.agz button:hover,.agz button:focus-visible{background:#ffffff33;outline:2px solid #ffd27a;outline-offset:2px}
.agz .fac{position:absolute;right:16px;top:14px;background:linear-gradient(135deg,#ffb86b,#ff6fa8);border:0;color:#2a1030;font-weight:800;box-shadow:0 6px 24px #ff6fa866;z-index:3}
.agz .steps{position:absolute;left:18px;top:68px;display:flex;gap:6px;flex-wrap:wrap}
.agz .steps i{font-style:normal;font-size:12px;padding:4px 10px;border-radius:999px;background:#ffffff14;border:1px solid #ffffff26;color:#cfc8ff}
.agz .steps i.ok{background:#7cf0c855;color:#eafff6;border-color:#7cf0c8}
.agz .steps i.now{background:#ffd27a33;border-color:#ffd27a;color:#fff3d6;animation:agzp 1.4s infinite}
@keyframes agzp{50%{box-shadow:0 0 0 5px #ffd27a22}}
.agz .card{position:absolute;left:18px;bottom:18px;width:min(430px,calc(100% - 36px));padding:14px 16px;border-radius:18px;background:linear-gradient(160deg,#2b2366cc,#140f36e0);border:1px solid #ffffff2a;box-shadow:0 16px 50px #0008;backdrop-filter:blur(12px)}
.agz .msg{font-size:15px;line-height:1.65;min-height:3.3em;margin:0 0 10px}
.agz .msg em{font-style:normal;color:#ffd27a;font-weight:700}
.agz .meter{display:flex;gap:10px;margin-bottom:10px;font-variant-numeric:tabular-nums}
.agz .meter span{flex:1;padding:6px 10px;border-radius:10px;background:#0006;font-size:12px;color:#b9b2e6}
.agz .meter b{display:block;font-size:18px;color:#fff}
.agz .row{display:flex;flex-wrap:wrap;gap:6px}.agz .chips{display:contents}
.agz .chip{font-size:13px;padding:6px 11px}.agz .chip.sel{background:#ffd27a;color:#2a1030}
.agz .kb{font-size:11px;color:#a59ed6;margin-top:8px;line-height:1.5}
.agz .deep{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#07061acc;padding:16px;z-index:4}
.agz .deep.on{display:flex}
.agz .deep>div{max-width:560px;max-height:100%;overflow:auto;padding:20px 22px;border-radius:20px;background:linear-gradient(160deg,#2f2670,#15103a);border:1px solid #ffffff33;line-height:1.7;font-size:14px}
.agz .deep h3{margin:0 0 8px;font-size:19px}
.agz .eq{font-family:ui-monospace,Consolas,monospace;background:#0007;border-radius:10px;padding:8px 12px;margin:6px 0}
.agz .eq u{text-decoration:none;color:#7cf0c8}
.agz .toast{position:absolute;left:50%;top:72px;transform:translate(-50%,-10px);opacity:0;padding:8px 16px;border-radius:12px;background:#ff6f91ee;color:#fff;font-size:14px;transition:.3s;pointer-events:none;max-width:86%;text-align:center;z-index:5}
.agz .toast.on{opacity:1;transform:translate(-50%,0)}
.agz .nogl{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;font-size:16px;line-height:1.8}
@media(max-width:640px){.agz .hd b{font-size:16px}.agz .hd{left:12px;top:10px}.agz .steps{top:54px;left:12px}.agz .card{left:8px;bottom:8px;width:calc(100% - 16px);padding:10px 12px}.agz .msg{font-size:13.5px;min-height:4.9em;margin-bottom:8px}.agz .kb{display:none}.agz .fac{right:10px;top:10px;padding:6px 12px}.agz .meter b{font-size:15px}}`;
document.head.appendChild(st);
const root=document.createElement('div');root.className='agz';
root.innerHTML=`<div class="hd"><small>1975  /  锌与氧化银</small><b>让腕表重新走起来</b></div><button class="fac">去工厂 →</button><div class="steps"><i>① 氧化银</i><i>② 隔膜</i><i>③ 锌</i><i>④ 通电</i></div><div class="card"><p class="msg" aria-live="polite"></p><div class="meter"><span>电压 · 标称值<b class="v">—</b></span><span>持续电流<b class="a">0</b></span></div><div class="row"><span class="chips"></span><button class="chip switch" hidden>接通开关</button><button class="chip dp">为什么会发电？</button><button class="chip un">↶ 撤回</button><button class="chip rs">复位</button></div><div class="kb">拖空白处旋转 · 滚轮缩放 · 空格开关 · R 复位</div></div><div class="deep"><div><h3>手表里的电从哪里来？</h3><p>本课是 Zn/Ag₂O 一次性纽扣电池，单枚标称约 <b>1.55 V</b>（理想示意，实际会随电量、温度变化）。</p><p>锌失去两个电子，氧化银里的两个银离子各得到一个。电子在导线里流经手表，手表就能用这部分能量计时。</p><div class="eq">负极　Zn + 2OH⁻ → ZnO + H₂O + <u>2e⁻</u></div><div class="eq">正极　Ag₂O + H₂O + <u>2e⁻</u> → 2Ag + 2OH⁻</div><div class="eq">总反应　Zn + Ag₂O → ZnO + 2Ag</div><p><b>为什么电子会从锌出发？</b>在这种碱性电解液里，锌比银更容易失去电子，氧化银里的银离子更容易得到电子。两边配对后，总反应能释放能量。反应前后的能量差，决定了每单位电荷通过电路时能做多少功。</p><p><b>为什么要经过手表？</b>浸有电解液的隔膜把两极分开。电子要从锌负极走外部电路，到氧化银正极。手表电路利用这部分能量计时，驱动指针。电池内，氢氧根离子 OH⁻ 由正极向负极净迁移，帮助维持电荷平衡。</p><p><b>断开开关</b>，电压仍然存在，但外部没有通路，因而没有持续电流。</p><p style="color:#ffb3c8">⚠ 只在游戏里拆装！真实纽扣电池请勿拆开、加热或放进嘴里。</p><button class="chip cl">知道啦</button></div></div><div class="toast"></div>`;
lab.appendChild(root);
const $=s=>root.querySelector(s),msg=$('.msg'),chips=$('.chips'),deep=$('.deep'),steps=[...root.querySelectorAll('.steps i')];
$('.fac').onclick=()=>window.dispatchEvent(new Event('factory'));
let tt;const toast=s=>{const e=$('.toast');e.textContent=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2400)};
const say=h=>msg.innerHTML=h;
$('.dp').onclick=()=>deep.classList.add('on');$('.cl').onclick=()=>deep.classList.remove('on');deep.onclick=e=>{if(e.target===deep)deep.classList.remove('on')};
let R=null;try{const c=document.createElement('canvas');if(T&&(c.getContext('webgl2')||c.getContext('webgl')))R=new T.WebGLRenderer({antialias:true})}catch(e){R=null}
if(!R){$('.card').style.display=$('.steps').style.display='none';const d=document.createElement('div');d.className='nogl';d.innerHTML='你的浏览器暂时无法开启 3D（WebGL）。<br>试试更新浏览器或打开硬件加速。<br>右上角“去工厂”仍然可以使用。';root.insertBefore(d,$('.fac'));return}
R.setPixelRatio(M.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
const cv=R.domElement;cv.tabIndex=0;cv.setAttribute('aria-label','3D 电池实验台');root.insertBefore(cv,root.firstChild);
const S=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,200),V=(x,y,z)=>new T.Vector3(x,y,z),cl=(v,a,b)=>M.max(a,M.min(b,v));
const sky=k=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{k:{value:k}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float k;void main(){float h=p.y*.5+.5;vec3 c=mix(vec3(.04,.03,.13),vec3(.22,.15,.45),smoothstep(.25,.9,h));c+=vec3(1.,.55,.65)*pow(1.-abs(p.y),8.)*.4;c+=vec3(.3,.7,1.)*pow(max(0.,dot(p,normalize(vec3(-.4,.35,-.8)))),10.)*.8;gl_FragColor=vec4(c*k,1.);}'});
S.add(new T.Mesh(new T.SphereGeometry(90,32,16),sky(1)));
const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(10,32,16),sky(2.2)));
[[0,6,0,8,.2,8,0xfff6e8,3],[-6,2,3,.2,4,6,0x9fd8ff,2],[6,2,-2,.2,4,6,0xffb0d8,2]].forEach(([x,y,z,w,h,d,c,i])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);es.add(m)});
S.environment=new T.PMREMGenerator(R).fromScene(es,.04).texture;
S.add(new T.HemisphereLight(0xbcd7ff,0x2a1840,.6));
const dl=new T.DirectionalLight(0xfff1dc,1.6);dl.position.set(4,8,5);S.add(dl);
const pl1=new T.PointLight(0x66ccff,6,9);pl1.position.set(-2.5,2.6,2.2);S.add(pl1);
const pl2=new T.PointLight(0xff88cc,6,12);pl2.position.set(3,3.5,-3);S.add(pl2);
const ctex=(f,s=256)=>{const c=document.createElement('canvas');c.width=c.height=s;f(c.getContext('2d'),s);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const rad=(g,s,a,b)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,0,s,s)};
const floor=new T.Mesh(new T.CircleGeometry(11,64),new T.MeshStandardMaterial({map:ctex((g,s)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,'#3d3486');r.addColorStop(.6,'#231c57');r.addColorStop(1,'rgba(20,14,50,0)');g.fillStyle=r;g.fillRect(0,0,s,s);g.strokeStyle='rgba(180,200,255,.13)';for(let i=1;i<9;i++){g.beginPath();g.arc(s/2,s/2,i*s/18,0,7);g.stroke()}},512),transparent:true,roughness:.6,metalness:.2}));
floor.rotation.x=-PI/2;S.add(floor);
const shT=ctex((g,s)=>rad(g,s,'rgba(8,4,28,.8)','rgba(8,4,28,0)'),128);
const blob=(w,d,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,.012,z);S.add(m);return m};
const dot=ctex((g,s)=>rad(g,s,'#fff','rgba(255,255,255,0)'),64);
const pts=(n,f,size,col)=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(f(),i*3);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({map:dot,size,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));S.add(p);return p};
const stars=pts(420,()=>{const v=new T.Vector3().randomDirection().multiplyScalar(40+M.random()*30);return[v.x,M.abs(v.y)+2,v.z]},.7,0xcfd8ff);
const motes=pts(150,()=>[(M.random()-.5)*16,M.random()*6,(M.random()-.5)*12],.13,0xffd2f0);
const rings=[[7,0xa58bff],[8.4,0x7fe0ff]].map(([r,c],i)=>{const m=new T.Mesh(new T.TorusGeometry(r,.015,6,160),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.35}));m.rotation.set(PI/2-.25+i*.1,0,i*.4);m.position.set(0,1.5,-1);S.add(m);return m});
const std=(c,m,r,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,metalness:m,roughness:r},o));
const mSteel=std(0xdfe4ee,1,.18),mGold=std(0xf3c77d,1,.28),mBrass=std(0xd9a44a,1,.3),inv=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
const mk=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);(p||S).add(o);return o};
const Cyl=(a,b,h,s=48,o=false,ts=0,tl=PI*2)=>new T.CylinderGeometry(a,b,h,s,1,o,ts,tl);
const D=new T.Object3D();
const sprinkle=(g,n,r,y,geo,mat)=>{const im=new T.InstancedMesh(geo,mat,n);for(let i=0;i<n;i++){const a=M.random()*PI*2,d=M.sqrt(M.random())*r;D.position.set(M.cos(a)*d,y,M.sin(a)*d);D.rotation.set(M.random()*3,M.random()*3,0);D.scale.setScalar(.6+M.random()*.8);D.updateMatrix();im.setMatrixAt(i,D.matrix)}g.add(im)};
function label(txt,col,h=.38){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#181331da';g.beginPath();g.roundRect(14,15,484,96,45);g.fill();g.font='700 62px "PingFang SC","Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=24;g.fillStyle='#fff';g.fillText(txt,256,64);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));s.renderOrder=20;s.scale.set(h*4.7,h*(innerWidth<720?1.7:1.18),1);S.add(s);return s}
// ---- 放大的银锌纽扣电池（剖面钢壳）
const BX=-2.1,BZ=0,bat=new T.Group();bat.position.set(BX,0,BZ);S.add(bat);
mk(Cyl(1.22,1.22,1,72,true,1.1,PI*1.5),std(0xdfe4ee,1,.18,{side:T.DoubleSide}),bat,0,.5,0);
mk(Cyl(1.22,1.22,.06,72),mSteel,bat,0,.03,0);
[1.1,1.1+PI*1.5].forEach(a=>{mk(new T.BoxGeometry(.06,1,.06),mGold,bat,M.sin(a)*1.2,.5,M.cos(a)*1.2).rotation.y=a});
const lg=new T.Group();lg.rotation.y=1.1-PI/2;bat.add(lg);[1,.04].forEach(y=>mk(new T.TorusGeometry(1.22,.04,8,72,PI*1.5),mSteel,lg,0,y,0).rotation.x=-PI/2);
const shellLabel=label('+ 正极钢壳','#ff6b8a',.36);shellLabel.position.set(BX-.8,1.43,BZ-.68);
const slotR=[.21,.385,.55].map(y=>{const m=mk(new T.TorusGeometry(1.13,.02,8,96),new T.MeshBasicMaterial({color:0x8ff7ff,transparent:true,opacity:0}),bat,0,y,0);m.rotation.x=PI/2;return m});
const batHit=mk(Cyl(1.45,1.45,1.7,24),inv,bat,0,.85,0);batHit.userData.k='bat';
const cap=new T.Group();bat.add(cap);cap.position.y=4;
mk(Cyl(1.12,1.12,.1,72),mSteel,cap);mk(Cyl(.8,.86,.12,72),std(0xeef1f6,1,.1),cap,0,.11,0);mk(new T.TorusGeometry(1.15,.06,10,72),std(0x3b2b5a,0,.5),cap,0,-.02,0).rotation.x=PI/2;
cap.add(label('− 负极盖','#7fb3ff',.3));cap.children[3].position.set(-.65,.66,-.3);
blob(3.6,3.6,BX,BZ);
// ---- 三个零件
const P={},pieces=[];
function addPiece(id,name,y,hx,hz,col,build){const g=new T.Group();build(g);S.add(g);const p={id,name,g,y,home:V(hx,.45,hz),tgt:V(hx,.45,hz),placed:false,shake:0,sc:.72};g.userData.k=p;g.position.copy(p.home);g.scale.setScalar(.72);
mk(Cyl(.85,.95,.12,48),std(0x2a2260,.3,.4,{emissive:0x4c3aa8,emissiveIntensity:.35}),S,hx,.06,hz);mk(new T.TorusGeometry(.9,.02,8,64),new T.MeshBasicMaterial({color:col}),S,hx,.125,hz).rotation.x=PI/2;blob(2.3,2.3,hx,hz);
p.sh=blob(1.8,1.8,hx,hz);p.lb=label(innerWidth<720?name.split(' ')[0]:name,'#'+col.toString(16).padStart(6,'0'),.34);p.lb.position.set(hx,1.05,hz+.08);pieces.push(p);P[id]=p}
addPiece('zn','锌负极 Zn',.55,-3.9,2.5,0x7fb3ff,g=>{mk(Cyl(1,1,.28,64),std(0x7d8ca3,.5,.55),g);sprinkle(g,130,.95,.14,new T.IcosahedronGeometry(.05,0),std(0xc4cfdd,1,.3))});
addPiece('sep','隔膜',.385,-2.3,2.9,0x8ff7ff,g=>{mk(Cyl(1.1,1.1,.05,64),std(0xbfeaff,0,.35,{transparent:true,opacity:.6,emissive:0x2b6a8a,emissiveIntensity:.5}),g);mk(new T.TorusGeometry(1.1,.015,6,96),new T.MeshBasicMaterial({color:0xcffcff}),g).rotation.x=PI/2});
addPiece('ag','氧化银正极 Ag₂O',.21,-.7,2.5,0xff8ab0,g=>{mk(Cyl(1.04,1.04,.3,64),std(0x2c2933,.25,.8),g);sprinkle(g,60,.95,.15,new T.IcosahedronGeometry(.03,0),std(0xe6e9f0,1,.2))});
// ---- 实体刀闸开关
const SX=.86,SZ=2.64,sw=new T.Group();sw.position.set(SX,0,SZ);S.add(sw);
mk(new T.BoxGeometry(1.3,.16,.62),std(0xf1e8d8,0,.45),sw,0,.08,0);
[-.45,.45].forEach(x=>mk(Cyl(.08,.09,.3,16),mBrass,sw,x,.31,0));
[-.06,.06].forEach(z=>mk(new T.BoxGeometry(.05,.22,.03),mBrass,sw,.45,.5,z));
const blade=new T.Group();blade.position.set(-.45,.45,0);sw.add(blade);
mk(new T.BoxGeometry(.95,.04,.08),std(0xe9b66a,1,.25),blade,.47,0,0);mk(Cyl(.07,.07,.32,20),std(0xd1344b,0,.35),blade,.9,.16,0);
const swHit=mk(new T.BoxGeometry(1.7,1.4,1.1),inv,sw,0,.6,0);swHit.userData.k='sw';
const spk=new T.PointLight(0xaef6ff,0,3);spk.position.set(.45,.6,0);sw.add(spk);blob(2.2,1.4,SX,SZ);
// ---- 停摆的石英表
const WX=2.7,WY=1.2,WZ=-.4,Rs=1.16,wg=new T.Group();wg.position.set(WX,WY,WZ);S.add(wg);
mk(new T.BoxGeometry(2,.24,2.8),std(0x3a2418,.1,.55),S,WX,.12,WZ);blob(3.2,4,WX,WZ);
mk(Cyl(1.06,1.06,1.3,48),std(0x47307e,0,.95),wg).rotation.z=PI/2;
const sM=[std(0x7a4630,0,.6),std(0x5f3524,0,.7)];
for(let i=0,n=30;i<n;i++){const a=.5+i/(n-1)*(PI*2-1);mk(new T.BoxGeometry(.78,(PI*2-1)/n*Rs*1.03,.07),sM[i%2],wg,0,M.sin(a)*Rs,M.cos(a)*Rs).rotation.x=-a}
const bk=mk(new T.TorusGeometry(.45,.04,8,4),mGold,wg,0,0,-Rs-.05);bk.rotation.z=PI/4;
const hd=new T.Group();hd.position.z=Rs+.16;wg.add(hd);
mk(Cyl(.98,.98,.3,72),mSteel,hd).rotation.x=PI/2;mk(new T.TorusGeometry(.93,.07,16,72),mGold,hd,0,0,.15);
[[-.3,.95],[.3,.95],[-.3,-.95],[.3,-.95]].forEach(([x,y])=>mk(new T.BoxGeometry(.14,.3,.16),mSteel,hd,x,y,-.02));
mk(Cyl(.1,.1,.16,20),mGold,hd,1.04,0,0).rotation.z=PI/2;
const dialT=ctex((g,s)=>{const c=s/2,r=g.createRadialGradient(c,c*.8,10,c,c,c);r.addColorStop(0,'#fffaf0');r.addColorStop(.8,'#efe3cc');r.addColorStop(1,'#cdb98f');g.fillStyle=r;g.fillRect(0,0,s,s);g.translate(c,c);
for(let i=0;i<60;i++){const b=i%5==0;g.save();g.rotate(i*PI/30);g.fillStyle=b?'#2b2340':'#7a6a55';g.fillRect(b?-5:-1.5,-c*.95,b?10:3,b?34:14);g.restore()}
g.fillStyle='#2b2340';g.font='600 36px Georgia,serif';g.textAlign='center';g.textBaseline='middle';[[12,0],[3,1],[9,3]].forEach(([n,i])=>g.fillText(n,M.sin(i*PI/2)*c*.7,-M.cos(i*PI/2)*c*.7));
g.font='700 24px sans-serif';g.fillText('QUARTZ',0,-c*.36);g.font='17px sans-serif';g.fillStyle='#8a6d3b';g.fillText('Ag₂O · 1975',0,-c*.23);
g.fillStyle='#1a1530';g.beginPath();g.arc(0,c*.517,c*.255,0,7);g.fill()},512);
mk(new T.CircleGeometry(.87,72),new T.MeshStandardMaterial({map:dialT,roughness:.45,metalness:.1}),hd,0,0,.152);
function gear(r,n){const s=new T.Shape();for(let i=0;i<=n*4;i++){const a=i/(n*4)*PI*2,rr=i%4<2?r:r*.82;i?s.lineTo(M.cos(a)*rr,M.sin(a)*rr):s.moveTo(rr,0)}const h=new T.Path();h.absarc(0,0,r*.28,0,PI*2,true);s.holes.push(h);return new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false})}
const g1=mk(gear(.16,14),mGold,hd,.05,-.47,.153),g2=mk(gear(.085,9),mBrass,hd,-.14,-.38,.156);
const forkM=std(0xdde8ff,1,.2,{emissive:0x66ddff,emissiveIntensity:0});[-.02,.02].forEach(x=>mk(new T.BoxGeometry(.012,.12,.01),forkM,hd,.12+x,-.56,.17));
mk(new T.TorusGeometry(.22,.018,8,48),mGold,hd,0,-.45,.16);
const hand=(w,l,m,z,tl=.1)=>{const p=new T.Group();p.position.z=z;hd.add(p);mk(new T.BoxGeometry(w,l+tl,.012),m,p,0,(l-tl)/2,0);return p};
const dark=std(0x2b2340,.6,.3),hH=hand(.06,.45,dark,.17),hM=hand(.04,.7,dark,.18),hS=hand(.014,.78,std(0xe0344f,.3,.4),.19,.2);
mk(Cyl(.05,.05,.04,20),mGold,hd,0,0,.2).rotation.x=PI/2;
mk(new T.SphereGeometry(2,48,12,0,PI*2,0,.467),std(0xffffff,.9,0,{transparent:true,opacity:.12}),hd,0,0,-1.64).rotation.x=PI/2;
[.35,-.35].forEach(y=>mk(Cyl(.06,.06,.12,12),mBrass,hd,-1.02,y,-.05).rotation.z=PI/2);
const wl=new T.PointLight(0x9ff7ff,0,4);wl.position.z=.9;hd.add(wl);
const pulse=mk(new T.TorusGeometry(1,.03,8,64),new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:0}),hd,0,0,.3);
// ---- 导线与粒子
const hz=WZ+Rs+.11,wT1=V(WX-1.08,WY+.35,hz),wT2=V(WX-1.08,WY-.35,hz);
const curves=[[V(BX,1.03,BZ),V(BX+.4,1.75,BZ+.4),V(SX-1.2,.9,SZ-.2),V(SX-.45,.45,SZ)],[V(SX+.45,.45,SZ),V(SX+1.1,.85,SZ-.2),V(WX-1.7,WY+.6,hz+.2),wT1],[wT2,V(WX-1.6,.35,WZ+Rs),V(BX+2,.12,BZ+.6),V(BX+1.25,.45,BZ+.2)]].map(a=>new T.CatmullRomCurve3(a));
curves.forEach((c,i)=>{mk(new T.TubeGeometry(c,90,.045,10),std(i<2?0x2f6bff:0xff4d6d,.1,.35));[0,1].forEach(u=>mk(new T.SphereGeometry(.06,12,8),std(0xd9773b,1,.3),S).position.copy(c.getPointAt(u)))});
const NE=23,us=Array.from({length:NE},(_,i)=>i/NE*3),add=c=>new T.MeshBasicMaterial({color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
const eM=new T.InstancedMesh(new T.SphereGeometry(.075,10,8),add(0x8ff8ff),NE);S.add(eM);
const NO=18,oM=new T.InstancedMesh(new T.SphereGeometry(.06,10,8),add(0xff71cb),NO);bat.add(oM);
const eL=label('e⁻','#5ff',.32),oL=label('OH⁻','#f7c',.3);
const arrow=mk(new T.ConeGeometry(.15,.34,20),new T.MeshBasicMaterial({color:0xffd27a}));arrow.rotation.x=PI;
// ---- 状态与逻辑
const order=['ag','sep','zn'];let n=0,on=false,was=false,found=false,simT=0,sel=null,near=false,pT=-1;
const STEP=['表停了！把黑灰色的<em>氧化银正极</em>拖进钢壳。装好三层，再用开关试试。','很好！氧化银里的银离子 Ag⁺ 正等着接收电子。接着放<em>隔膜</em>：它让 OH⁻ 通过，却不让两极碰到一起。','最后放<em>锌负极</em>（锌粉凝胶）。锌容易失去电子，它要贴近顶部的负极盖 <em>−</em>。'];
const WR={'ag-zn':'锌不能放在底层：钢壳底是正极(+)，要贴着氧化银；锌得靠近顶部的负极盖(−)。','ag-sep':'隔膜是夹心层，下面要先有氧化银正极，它才有东西可以隔开。','sep-zn':'等等！锌直接压在氧化银上会<em>内部短路</em>：电子在电池里抄近路，手表就无法正常工作。先放隔膜。'};
const save=()=>{if(previewFactory)return;try{localStorage.setItem('volt-works-agzn-1975',n)}catch(e){}};
function chipsUI(){chips.innerHTML='';pieces.filter(p=>!p.placed).forEach((p,i)=>{const b=document.createElement('button');b.className='chip'+(sel===p?' sel':'');b.textContent=(i+1)+' · '+(sel===p?'放入 ':'')+p.name;b.onclick=()=>sel===p?tryPlace(p):select(p);chips.appendChild(b)})}
function ui(){$('.switch').hidden=n!==3;$('.switch').textContent=on?'断开开关':'接通开关';steps.forEach((s,i)=>s.className=(i<n||(i==3&&on&&n==3))?'ok':(i==n||(i==3&&n==3))?'now':'');
$('.v').textContent=n==3?'1.55 V':'—';$('.a').textContent=n==3&&on?'有电流':'0';
say(n<3?STEP[n]:on?'滴答！电子 <em>e⁻</em> 从锌（−）经手表流向氧化银（+）。电池里，粉色的氢氧根离子 <em>OH⁻</em> 从正极穿过隔膜移向负极。再断开试试。':was?'开关断开了，电压仍在，但电流变成 0，秒针停了。再合上开关，看蓝色导线里的电子从哪里出发。':'电池装好了！两极之间有约 <em>1.55 V</em> 电压，但开关断开，电子无路可走，<em>没有持续电流</em>，表还停着。拨动<em>红色开关</em>，观察电子走哪条路。');chipsUI()}
const goHome=p=>{p.tgt.copy(p.home);p.sc=.72};
function select(p){if(sel&&sel!==p&&!sel.placed)goHome(sel);sel=p;if(p){p.tgt.copy(p.home);p.tgt.y+=.35;say(`已选中「${p.name}」：点一下电池（或再点按钮 / 按 Enter）放进去。`)}chipsUI()}
function tryPlace(p){if(p.placed||n>=3)return;const w=order[n];sel=null;if(p.id===w){p.placed=true;p.tgt.set(BX,p.y,BZ);p.sc=1;n++;save();toast(n<3?'咔哒，吸附到位！':'盖上负极盖，电池组装完成！');ui()}else{goHome(p);p.shake=.6;toast('放错啦，看看原因再试');say(WR[w+'-'+p.id]);chipsUI()}}
function undo(){if(!n)return;n--;const p=P[order[n]];p.placed=false;goHome(p);on=was=false;sel=null;save();ui()}
function reset(){clearTimeout(tt);$('.toast').classList.remove('on');while(n)undo();for(const p of pieces)goHome(p);sel=null;simT=0;dTh=.18;dPh=1.02;dDist=baseD;ui()}
function toggle(){if(n<3){toast('先把三层装进电池，盖上负极盖');return}on=!on;was=true;spk.intensity=6;if(on&&!found){found=true;pT=0;window.dispatchEvent(new CustomEvent('discovery',{detail:'silver'}))}ui()}
$('.switch').onclick=toggle;$('.un').onclick=undo;$('.rs').onclick=reset;
// ---- 视角与输入
const tgt=V(.2,.8,.5);let th=.18,ph=1.02,dist=12,dTh=th,dPh=ph,dDist=dist,baseD=12;
function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);const a=w/h;cam.aspect=a;cam.fov=a<.8?50:40;cam.updateProjectionMatrix();const tn=M.tan(cam.fov*PI/360);baseD=M.max(4.85/(tn*a)+1.7,3.48/tn+1.95);dDist=baseD;tgt.set(-.6,a<.9?.35:.32,.75)}
const rc=new T.Raycaster(),ndc=new T.Vector2(),tmp=V(0,0,0),tmp2=V(0,0,0),plane=new T.Plane(V(0,1,0),-.75),pick=[...pieces.map(p=>p.g),swHit,batHit],ptrs=new Map();
let drag=null,orb=null,pinch=0,down=null;
const ray=e=>{const b=cv.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(ndc,cam)};
const hit=()=>{for(const x of rc.intersectObjects(pick,true)){let o=x.object;while(o&&!o.userData.k)o=o.parent;if(o&&!o.userData.k.placed)return o.userData.k}return null};
const pd=()=>{const [a,b]=[...ptrs.values()];return M.hypot(a[0]-b[0],a[1]-b[1])||1};
cv.addEventListener('pointerdown',e=>{cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size==2){if(drag){drag.drag=false;goHome(drag)}drag=orb=null;pinch=pd();return}ray(e);const k=hit();down=[e.clientX,e.clientY];if(k&&k.g){drag=k;k.drag=true}else orb={k}});
cv.addEventListener('pointermove',e=>{const pv=ptrs.get(e.pointerId);if(!pv)return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size==2){const d=pd();dDist=cl(dDist*pinch/d,baseD*.55,baseD*1.5);pinch=d;return}
if(drag){ray(e);if(rc.ray.intersectPlane(plane,tmp)){drag.tgt.copy(tmp);drag.tgt.y=.98;near=M.hypot(tmp.x-BX,tmp.z-BZ)<1.65||rc.intersectObject(batHit).length>0}}else if(orb){dTh=cl(dTh-(e.clientX-pv[0])*.006,-1.2,1.2);dPh=cl(dPh-(e.clientY-pv[1])*.005,.55,1.47)}});
const up=e=>{if(!ptrs.delete(e.pointerId))return;const mv=down&&M.hypot(e.clientX-down[0],e.clientY-down[1])>8;
if(drag){const p=drag;drag=null;p.drag=false;if(!mv)select(sel===p?null:p);else if(near)tryPlace(p);else{goHome(p);say(`把「${p.name}」拖到左边钢壳上方再松手哦。`)}near=false}
else if(orb&&!mv){if(orb.k==='sw')toggle();else if(orb.k==='bat'){if(sel)tryPlace(sel);else if(n==3)deep.classList.add('on')}}orb=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);if(drag){drag.drag=false;goHome(drag)}drag=orb=null;near=false});
cv.addEventListener('wheel',e=>{e.preventDefault();dDist=cl(dDist*(1+e.deltaY*.001),baseD*.55,baseD*1.5)},{passive:false});
addEventListener('keydown',e=>{if(!active()||document.querySelector('dialog[open]')||deep.classList.contains('on')&&e.key!=='Escape')return;const k=e.key,b=e.target.tagName==='BUTTON',fr=pieces.filter(p=>!p.placed);
if(k>='1'&&k<='3'){fr[k-1]&&select(fr[k-1])}else if(k==='Enter'&&sel&&!b)tryPlace(sel);else if(k===' '&&!b){e.preventDefault();toggle()}else if(k==='r'||k==='R')reset();else if(k==='Escape'){deep.classList.remove('on');select(null)}});
// ---- 恢复进度
if(!previewFactory)try{const m=+localStorage.getItem('volt-works-agzn-1975')||0;for(let i=0;i<m&&i<3;i++){const p=P[order[i]];p.placed=true;p.tgt.set(BX,p.y,BZ);p.g.position.copy(p.tgt);p.sc=1;p.g.scale.setScalar(1);n++}}catch(e){}
ui();
// ---- 动画循环（隐藏时停止）
window.addEventListener('labReset',()=>{reset();found=false});let vis=true,raf=0;const clk=new T.Clock();let t=0;
const active=()=>vis&&!document.hidden&&root.getClientRects().length>0;
const kick=()=>{if(!raf&&active()){clk.getDelta();raf=requestAnimationFrame(loop)}};
new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;kick()}).observe(root);
new ResizeObserver(()=>{resize();kick()}).observe(root);document.addEventListener('visibilitychange',kick);
function loop(){raf=0;if(!active())return;const dt=M.min(clk.getDelta(),.05),k=1-M.exp(-dt*8),run=n==3&&on;t+=dt;
th+=(dTh-th)*k;ph+=(dPh-ph)*k;dist+=(dDist-dist)*k;cam.position.set(tgt.x+dist*M.sin(ph)*M.sin(th),tgt.y+dist*M.cos(ph),tgt.z+dist*M.sin(ph)*M.cos(th));cam.lookAt(tgt);
pieces.forEach((p,i)=>{tmp2.copy(p.tgt);if(!p.placed&&!p.drag)tmp2.y+=M.sin(t*2+i)*.05;tmp2.x+=M.sin(t*60)*p.shake*.15;p.shake=M.max(0,p.shake-dt);
p.g.position.lerp(tmp2,1-M.exp(-dt*(p.drag?18:9)));p.g.scale.setScalar(p.g.scale.x+((p.drag?.9:p.sc)-p.g.scale.x)*k);
if(!p.placed)p.g.rotation.y+=dt*.3;p.lb.visible=!p.placed&&!p.drag;p.sh.visible=!p.placed;p.sh.position.set(p.g.position.x,.013,p.g.position.z);p.sh.material.opacity=cl(1.3-p.g.position.y*.45,.15,1)});
slotR.forEach((r,i)=>r.material.opacity=i==n?.25+.2*M.sin(t*4)+(near?.45:0):0);
shellLabel.visible=n<3;cap.position.y+=((n==3?.86:4)-cap.position.y)*k;cap.visible=cap.position.y<3.9;
blade.rotation.z+=((on?0:1)-blade.rotation.z)*k;spk.intensity*=.9;
if(run)simT+=dt;const sc=36570+simT,s=M.floor(sc)+M.min(1,(sc%1)*6);
hS.rotation.z=-s/60*PI*2;hM.rotation.z=-sc/3600*PI*2;hH.rotation.z=-sc/43200*PI*2;
if(run){g1.rotation.z-=dt*.8;g2.rotation.z+=dt*1.5}forkM.emissiveIntensity=run?.7+.5*M.sin(t*60):0;wl.intensity+=((run?1.8:0)-wl.intensity)*k;
for(let i=0;i<NE;i++){if(run)us[i]=(us[i]+dt*.32)%3;const g=M.floor(us[i]);curves[g].getPointAt(us[i]-g,tmp);if(!run)tmp.y+=M.sin(t*6+i)*.012;D.position.copy(tmp);D.rotation.set(0,0,0);D.scale.setScalar(n<3?.001:run?1:.7);D.updateMatrix();eM.setMatrixAt(i,D.matrix);if(!i)eL.position.copy(tmp).y+=.3}
eM.instanceMatrix.needsUpdate=true;eM.material.opacity=run?1:.45;
for(let i=0;i<NO;i++){const f=(t*.35+i/NO)%1,a=-.35+(i*.618%1)*1.3;D.position.set(M.sin(a)*1.13,.24+f*.34,M.cos(a)*1.13);D.scale.setScalar(run?M.sin(f*PI)+.001:.001);D.updateMatrix();oM.setMatrixAt(i,D.matrix);if(!i)oL.position.set(BX+M.sin(a)*1.5,.4+f*.34,BZ+M.cos(a)*1.5)}
oM.instanceMatrix.needsUpdate=true;eL.visible=oL.visible=run;
let aT=null;if(n<3){const p=P[order[n]];aT=drag?tmp.set(BX,2,BZ):tmp.copy(p.g.position).setY(p.g.position.y+1.15)}else if(!on)aT=tmp.set(SX+.45,1.35,SZ);
arrow.visible=!!aT;if(aT){aT.y+=M.sin(t*4)*.1;arrow.position.lerp(aT,Math.min(1,k*1.5))}
if(pT>=0){pT+=dt;pulse.scale.setScalar(1+pT*2.5);pulse.material.opacity=M.max(0,1-pT);if(pT>1.2)pT=-1}
motes.rotation.y+=dt*.02;stars.rotation.y+=dt*.004;rings.forEach((r,i)=>r.rotation.z+=dt*(i?-.02:.03));
R.render(S,cam);raf=requestAnimationFrame(loop)}
resize();kick();
})();
