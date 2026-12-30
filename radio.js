(()=>{
const R=document.getElementById('radioLab');if(!R)return;
const T=window.THREE,V=1.5,G=22.5,M=18,P=Math.PI;
let n,rev=Array(M).fill(false),sel,lock=0,won,last,ac,ren,scene,cam,cells=[],dialM,needle,waves=[],glow,vis=false,inited=false;
const reset=()=>{n=15;rev.fill(false);rev[6]=true;sel=6;won=false;lock=0;last='15 节为什么只有 19.5 V？拖动滑块，试着翻转台上的电池。'};reset();
R.innerHTML=`<style>
#radioLab .w{font:14px/1.45 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:#d8f5ef;background:radial-gradient(circle at 50% 0,#15474c,#061719 75%);border-radius:14px;padding:20px;display:grid;gap:16px;max-width:1180px;margin:auto;box-sizing:border-box;outline:none}
@media(min-width:820px){#radioLab .w{grid-template-columns:minmax(0,1.65fr) minmax(0,1fr)}#radioLab header,#radioLab .warn{grid-column:1/-1}}
#radioLab header{display:flex;justify-content:space-between;align-items:center;gap:8px}
#radioLab header b{font-size:17px;color:#7fffd4;letter-spacing:.05em}
#radioLab .warn{margin:0;background:#2a1c08;border-left:4px solid #ffb347;padding:6px 10px;border-radius:6px;font-size:12.5px;color:#ffe2b8}
#radioLab .st{position:relative;height:min(60vh,520px);min-height:210px;border-radius:10px;overflow:hidden;background:#0b2428;box-shadow:inset 0 0 0 1px #1f5a5a}
@media(max-width:819px){#radioLab .st{height:40vh}}
#radioLab canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:pointer}
#radioLab .ov{position:absolute;left:10px;top:8px;font:700 22px ui-monospace,monospace;color:#7fffd4;text-shadow:0 0 8px #000;pointer-events:none}
#radioLab .fb{position:absolute;inset:40px 10px auto;color:#9cc}
#radioLab .pn{display:flex;flex-direction:column;gap:8px}
#radioLab button{font:inherit;background:#11393d;border:1px solid #2c6b6a;color:#d8f5ef;border-radius:8px;padding:6px 12px;cursor:pointer}
#radioLab button:focus-visible,#radioLab input:focus-visible{outline:2px solid #7fffd4}
#radioLab .f{background:#ffb347;color:#2a1600;font-weight:700;border:0}
#radioLab input[type=range]{width:100%;accent-color:#5fe3c0;height:28px}
#radioLab .cells{display:flex;flex-wrap:wrap;gap:4px}
#radioLab .cells button{width:36px;height:42px;padding:0;line-height:1.1;font-size:12px}
#radioLab .cells .r{background:#5a2c0c;border-color:#ffb347;color:#ffcf8a}
#radioLab .cells .s{box-shadow:0 0 0 2px #7fffd4}
#radioLab .eq{font:12.5px ui-monospace,monospace;word-break:break-all;background:#06181a;padding:8px;border-radius:8px}
#radioLab .eq i{color:#ffb347;font-style:normal}
#radioLab .big{font-size:20px;color:#7fffd4}
#radioLab .win .big,#radioLab .win .ov{color:#ffb347}
#radioLab .rs{font-weight:700}#radioLab .hint{color:#a8d8cf;font-size:13px}
</style><div class="w" tabindex="0"><header><b>1954　/　收音机验收</b><button class="f">去工厂</button></header>
<p class="warn">1954 年，一款口袋收音机用一块 22.5 V 电池。我们用 1.5 V 单元模拟这块电池，忽略内阻。目标电压只用于游戏，请勿用真电池模仿。</p>
<div class="st"><div class="ov"></div></div><div class="pn">
<div id="radioDeal" role="status"></div><label>串联节数 <b class="nn"></b><input type="range" min="1" max="${M}" class="sl" aria-label="串联节数"></label>
<div class="cells" aria-label="电池朝向，点击翻转"></div><div class="eq"></div><div class="rs"></div><div class="hint"></div>
<small>键盘：←→ 选择 · 空格/回车 翻转 · ↑↓ 节数 · R 重玩</small><button class="re">↺ 重玩</button></div></div>`;
const q=s=>R.querySelector(s),W=q('.w'),st=q('.st'),sl=q('.sl'),cb=q('.cells');
const volt=()=>rev.slice(0,n).reduce((s,r)=>s+(r?-V:V),0);
function tune(){if(window.voltMute?.())return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();[523,659,784,659,880,784,1047].forEach((f,k)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+k*.18;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)})}catch(e){}}
function ui(){const L=rev.slice(0,n),b=L.filter(x=>x).length,a=n-b,v=volt(),ok=v===G;
sl.value=n;q('.nn').textContent=n+' 节';q('.ov').textContent=v.toFixed(1)+' V / 目标 22.5 V';
q('.eq').innerHTML=`同向 ${a} 节　<i>反向 ${b} 节</i><br>(${a} − ${b}) × 1.5 = <span class="big">${v.toFixed(1)} V</span>`;
q('.rs').textContent=ok?'收音机：🎵 播放中 —— 刻度亮起，音波扩散！（游戏目标达成）':v>G?`收音机：超出本关目标 ${(v-G).toFixed(1)} V，本关要恰好 22.5 V`:'收音机：静默（差 '+(G-v).toFixed(1)+' V）';
q('.hint').textContent=last+(ok?'':b?` 留意 ${b} 节橙色电池。它们的正极朝向哪边？`:v<G?` 线索：全部同向，还需 ${(G-v)/V} 节。`:'');
cb.innerHTML=L.map((r,i)=>`<button data-i="${i}" class="${r?'r':''}${i===sel?' s':''}" aria-label="第${i+1}节${r?'反向':'正向'}">${i+1}<br>${r?'▼−':'▲+'}</button>`).join('');
W.classList.toggle('win',ok);if(ok&&!won){won=true;tune();window.dispatchEvent(new CustomEvent('discovery',{detail:'radio'}))}if(!ok)won=false}
function flip(i){const t=performance.now();if(t<lock){last='慢一点，先看看电压怎么变。';return ui()}lock=t+450;sel=i;rev[i]=!rev[i];
last=`第${i+1}节 ${rev[i]?'正→反：+1.5 变 −1.5，总电压 −3.0 V。':'反→正：−1.5 变 +1.5，总电压 +3.0 V。'}`;ui()}
function setN(k){k=Math.max(1,Math.min(M,k));if(k===n)return;const o=volt(),on=n;n=k;sel=Math.min(sel,n-1);const d=volt()-o;last=`节数 ${on}→${n}，总电压 ${d>=0?'+':''}${d.toFixed(1)} V。`;ui()}
sl.oninput=()=>setN(+sl.value);cb.onclick=e=>{const b=e.target.closest('button');if(b)flip(+b.dataset.i)};
q('.re').onclick=()=>{reset();ui()};q('.f').onclick=()=>window.dispatchEvent(new Event('factory'));
R.addEventListener('keydown',e=>{if(e.target.type==='range')return;const k=e.key;
if(k==='ArrowRight')sel=(sel+1)%n;else if(k==='ArrowLeft')sel=(sel-1+n)%n;else if(k===' '||k==='Enter'){if(e.target.tagName==='BUTTON')return;flip(sel)}
else if(k==='ArrowUp')setN(n+1);else if(k==='ArrowDown')setN(n-1);else if(k==='r'||k==='R')reset();else return;e.preventDefault();ui()});
const mat=(c,m,r,e)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e||0});
function init3D(){try{const canvas=document.createElement('canvas');if(!T||!(canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl',{antialias:true})))throw 0;ren=new T.WebGLRenderer({canvas,antialias:true})}catch(e){ren=null;st.style.height='auto';st.style.minHeight='60px';st.insertAdjacentHTML('beforeend','<p class="fb">WebGL 不可用：可用下方按钮继续数值实验。</p>');return}
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.setPixelRatio(Math.min(devicePixelRatio,2));st.prepend(ren.domElement);
scene=new T.Scene();scene.background=new T.Color(0x0b2428);scene.fog=new T.Fog(0x0b2428,12,26);cam=new T.PerspectiveCamera(40,1,.1,60);
scene.add(new T.HemisphereLight(0xbffff0,0x627880,1.6));const dl=new T.DirectionalLight(0xfff4e0,2.3);dl.position.set(3,8,5);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);dl.shadow.radius=5;Object.assign(dl.shadow.camera,{left:-7,right:7,top:7,bottom:-7});scene.add(dl);
const rim=new T.DirectionalLight(0x5fe3c0,.6);rim.position.set(-4,3,-5);scene.add(rim);glow=new T.PointLight(0xffb347,0,6);glow.position.set(.9,1.2,-.6);scene.add(glow);
const tb=new T.Mesh(new T.BoxGeometry(12,.3,7.5),mat(0x123a3e,.2,.65));tb.position.y=-.15;tb.receiveShadow=true;scene.add(tb);
const tr=new T.Mesh(new T.BoxGeometry(12.05,.05,.06),mat(0xd9a441,.52,.3));tr.position.set(0,0,3.75);scene.add(tr);
const wall=new T.Mesh(new T.PlaneGeometry(40,14),mat(0x195d65,0,.9));wall.position.set(0,6,-4);scene.add(wall);
const gB=new T.CylinderGeometry(.2,.2,.9,32),gL=new T.CylinderGeometry(.206,.206,.46,32),gN=new T.CylinderGeometry(.07,.07,.09,20),gR=new T.TorusGeometry(.19,.016,8,32),gA=new T.ConeGeometry(.07,.16,3),mB=mat(0xc9d3d6,.53,.22),mN=mat(0xffc46b,.45,.2),mR=mat(0xeef3f4,1,.15),mA=mat(0x06302c,.2,.5);
for(let i=0;i<M;i++){const g=new T.Group(),band=new T.Mesh(gL,mat(0x5fe3c0,.35,.4)),nb=new T.Mesh(gN,mN),r1=new T.Mesh(gR,mR),r2=new T.Mesh(gR,mR),ar=new T.Mesh(gA,mA);
nb.position.y=.49;r1.rotation.x=r2.rotation.x=P/2;r1.position.y=.44;r2.position.y=-.44;ar.position.set(0,.05,.2);g.add(new T.Mesh(gB,mB),band,nb,r1,r2,ar);
g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.i=i}});scene.add(g);cells.push({g,band})}
const bus=new T.Mesh(new T.BoxGeometry(5.4,.03,.12),mat(0x1b4a48,.6,.4));bus.position.set(0,.015,.15);scene.add(bus);cells.bus=bus;
const rg=new T.Group();rg.position.set(0,0,-1.7);scene.add(rg);const add=(m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=true;rg.add(m);return m};
add(new T.Mesh(new T.BoxGeometry(3.4,2.1,.9),mat(0x8c2a22,.3,.4)),0,1.07,0);add(new T.Mesh(new T.BoxGeometry(3.2,1.9,.05),mat(0xe9dfc8,.2,.5)),0,1.07,.46);
[.04,2.13].forEach(y=>add(new T.Mesh(new T.BoxGeometry(3.5,.07,1),mat(0xd9a441,.52,.25)),0,y,0));
const dots=[];for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++)if(x*x+y*y<=36)dots.push([x*.11,y*.11]);
const im=new T.InstancedMesh(new T.CylinderGeometry(.035,.035,.04,10),mat(0x2b2622,.6,.5),dots.length),o3=new T.Object3D();
dots.forEach((d,k)=>{o3.position.set(-.75+d[0],1.07+d[1],.49);o3.rotation.x=P/2;o3.updateMatrix();im.setMatrixAt(k,o3.matrix)});rg.add(im);
add(new T.Mesh(new T.TorusGeometry(.74,.03,10,48),mat(0xd9a441,.52,.25)),-.75,1.07,.49);add(new T.Mesh(new T.TorusGeometry(.56,.04,10,48),mat(0xd9a441,.52,.25)),.9,1.07,.49);
dialM=mat(0x1a3332,.2,.4,0x5fe3c0);dialM.emissiveIntensity=.05;add(new T.Mesh(new T.CircleGeometry(.53,48),dialM),.9,1.07,.494);
for(let k=0;k<11;k++){const a=1.2-k*.24,t=add(new T.Mesh(new T.BoxGeometry(.025,.09,.02),mat(0xd9a441,.52,.3)),.9+Math.sin(-a)*.42,1.07+Math.cos(a)*.42,.5);t.rotation.z=a}
needle=new T.Group();needle.position.set(.9,1.07,.51);const nd=new T.Mesh(new T.BoxGeometry(.025,.42,.02),mat(0xff8a2a,.5,.3,0xff6a00));nd.position.y=.2;needle.add(nd);rg.add(needle);
const kb=add(new T.Mesh(new T.CylinderGeometry(.26,.26,.18,24),mat(0xd9a441,.52,.3)),1.78,1.4,0);kb.rotation.z=P/2;
const rimBox=(x,y,w,h,color)=>add(new T.Mesh(new T.BoxGeometry(w,h,.028),mat(color,.32,.4)),x,y,.5);
rimBox(.09,1.06,.016,1.76,0xbd8e5a);rimBox(.93,.34,1.16,.018,0xb47e44);
for(let i=0;i<6;i++)rimBox(.51+i*.163,.28,.108,.061,i===4?0xcb432a:0x8f7150);
for(const x of [-1.18,1.18])add(new T.Mesh(new T.BoxGeometry(.1,.25,.28),mat(0xbc924d,.55,.3)),x,2.25,0);
add(new T.Mesh(new T.BoxGeometry(2.46,.104,.26),mat(0x95472a,.26,.4)),0,2.38,0);
[-1.2,1.2].forEach(x=>add(new T.Mesh(new T.BoxGeometry(.4,.06,.6),mat(0x222,.5,.5)),x,.0,0));
for(let k=0;k<3;k++){const w=new T.Mesh(new T.TorusGeometry(.8,.025,8,48),new T.MeshBasicMaterial({color:0x7fffd4,transparent:true,opacity:0}));w.position.set(-.75,1.07,.6);rg.add(w);waves.push(w)}
ren.domElement.addEventListener('pointerdown',e=>{const r=ren.domElement.getBoundingClientRect(),p=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),ray=new T.Raycaster();ray.setFromCamera(p,cam);
const h=ray.intersectObjects(cells.slice(0,n).map(c=>c.g),true)[0];if(h)flip(h.object.userData.i)})}
function size(){if(!ren)return;const w=st.clientWidth,h=st.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;const d=Math.max(7.6,9/(w/h));cam.position.set(0,d*.6,d*.85);cam.lookAt(0,.7,-.2);cam.updateProjectionMatrix()}
let raf;function loop(){if(!vis||!ren)return;raf=requestAnimationFrame(loop);const t=performance.now()/1e3,v=volt(),ok=v===G,cols=Math.min(n,9),rows=Math.ceil(n/cols);
cells.forEach((c,i)=>{const g=c.g;g.visible=i<n;if(i>=n)return;const r=Math.floor(i/cols),x=(i%cols-(cols-1)/2)*.56,z=.6+(r-(rows-1)/2)*.68+.4;
g.position.x+=(x-g.position.x)*.2;g.position.z+=(z-g.position.z)*.2;g.position.y+=(.47+(i===sel?.14:0)-g.position.y)*.2;g.rotation.z+=((rev[i]?P:0)-g.rotation.z)*.16;
c.band.material.color.setHex(rev[i]?0xff9a3c:0x5fe3c0);c.band.material.emissive.setHex(rev[i]?0x5a2000:ok?0x1d6b5a:0)});
cells.bus.material.emissive.setHex(ok?0x5fe3c0:0);needle.rotation.z+=((1.2-Math.max(0,Math.min(v/G,1.1))*2.4)-needle.rotation.z)*.1;
dialM.emissiveIntensity+=((ok?1.3:.05)-dialM.emissiveIntensity)*.08;glow.intensity=ok?2+Math.sin(t*4)*.5:0;
waves.forEach((w,k)=>{const s=(t*.6+k/3)%1;w.scale.setScalar(.6+s*1.8);w.material.opacity=ok?(1-s)*.8:0});ren.render(scene,cam)}
function chk(){const v=R.getClientRects().length>0&&R.clientWidth>0&&!document.hidden;if(v&&!inited){inited=true;init3D()}if(v)size();if(v&&!vis){vis=true;loop()}else if(!v){vis=false;cancelAnimationFrame(raf)}}
if(window.ResizeObserver){const ro=new ResizeObserver(chk);ro.observe(R);ro.observe(st)}document.addEventListener('visibilitychange',chk);window.addEventListener('resize',chk);
window.addEventListener('labReset',()=>{reset();ui()});ui();chk()})();
