'use strict';
// 所有场景和产品都由本地矢量图形绘制。
function scene(i){
const each=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
const ink='#203537',brass='#f4b255',cream='#ffefc7',rust='#b54728',light='#98decf';
const [wall,sky,wood,metal,glow]=[
 ['#bc7444','#ffc965','#9a502c','#437a70','#fff2ac'],
 ['#63978a','#ffcd7b','#884c36','#267069','#ffdd91'],
 ['#ab8a56','#fedda5','#835238','#38535c','#fff1b2'],
 ['#587780','#f9ac89','#465762','#dae2cd','#adffe1'],
 ['#41616d','#8ec6ca','#485364','#f29a45','#a3ffde'],
 ['#152d49','#101e3b','#293952','#e9e7c9','#69f2ff']][i];
const r=(x,y,w,h,c,rx=2,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'" '+extra+'/>';
const c=(x,y,rad,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+fill+'"/>';
const g=(x,y,s,content,add='')=>'<g transform="translate('+x+' '+y+') scale('+s+')" '+add+'>'+content+'</g>';
const path=(d,fill='none',sw=3)=>'<path d="'+d+'" fill="'+fill+'" stroke-width="'+sw+'"/>';
const gold='url(#brass)',steel='url(#steel)',ebony='url(#ebony)';
const bolt=(x,y)=>c(x,y,3,brass)+path('M'+(x-2)+' '+(y+1)+'l4 -2','none',1.2);
const battery=()=>r(-4,-34,8,7,gold)+r(-11,-30,22,32,steel,4)+r(-11,-23,22,18,i<2?rust:metal)+path('M-3 -15h6m-3 -3v6','none',2);
const ear=c(0,0,18,gold)+c(0,0,12,ebony)+c(0,0,4,brass);
const phone=r(-60,-173,117,169,'#75371f',7)+r(-52,-166,101,153,'#c67a3b',5)+r(-46,-160,89,139,'#a85a2b',3)+
 path('M-39 -130v96m6 -77v35m66 -68v76m-7 -44v52','#fbc168',1)+
 g(-23,-138,1,ear)+g(21,-138,1,ear)+c(-1,-137,5,brass)+
 r(-81,-116,31,8,gold)+path('M-70 -112Q-111 -101 -93 -40Q-86 -12 -72 -20T-61 -45','none',5)+
 path('M-78 -119h15l3 21v20l9 8v12h-40v-12l10-8v-20Z',ebony)+r(-88,-70,34,6,gold)+
 path('M-10 -112h18l5 30H-14Z',gold)+c(-1,-85,27,gold)+c(-1,-85,21,ebony)+c(-1,-85,8,'#152324')+
 r(-49,-48,96,25,'#63351f')+r(-39,-43,76,14,cream)+path('M-30 -36H29M57 -92h16v24h14','none',4)+r(80,-74,15,11,ebony)+r(-69,-15,135,14,'#9f532b')+
 bolt(-51,-164)+bolt(48,-164)+path('M-85 -166l-12 -9m17 0l-6 -12M83 -166l12 -9m-17 0l6 -12','none',4);
const radio=r(-87,-128,172,127,'#883e30',14)+r(-92,-132,166,124,'#df6442',13)+r(-86,-126,154,110,'#fac47a',10)+
 r(-78,-75,138,51,cream,6)+each(6,y=>each(16,x=>c(x*8-68,y*7-67,1.8,ink)))+r(-77,-115,78,31,ebony,4)+
 each(11,k=>r(-70+k*6,-110,2,k%2?6:11,brass,0,'stroke="none"'))+r(-22,-114,3,27,'#f35f34',1,'stroke="none"')+
 c(36,-100,23,gold)+c(36,-100,16,steel)+path('M36 -100l9 -10M-74 -132l-21 -46','none',4)+c(-95,-178,4,steel)+
 path('M95 -111q20 17 0 35m13-48q33 28 0 61','none',5);
const watch=r(-37,-183,74,181,steel,13)+each(12,k=>r(-31,-179+k*15,62,11,gold,2))+
 r(59,-102,16,20,gold)+c(0,-92,66,steel)+c(0,-92,60,gold)+c(0,-92,53,cream)+
 each(12,k=>'<g transform="rotate('+k*30+' 0 -92)">'+r(-1.5,-140,3,8,ink,1)+'</g>')+
 path('M-26 -108L0 -92L27 -120','none',6)+'<path d="M0 -92l7 42" stroke="#be3322"/>'+c(0,-92,5,gold)+c(-80,-18,17,steel)+path('M-86 -18h12m-6 -6v12');
const cam=path('M-68 -110v-30h92l34 16v18',ebony)+r(-98,-110,168,108,'#576972',14)+r(-97,-95,114,79,ebony,8)+r(-88,-86,97,60,'#799a96',4)+
 r(30,-110,61,95,steel,7)+r(67,-103,41,82,ebony,8)+each(5,k=>path('M'+(73+k*6)+' -98v70'))+r(-119,-137,48,30,ebony)+
 r(-128,-144,16,45,steel,6)+c(-73,-72,5,'#ff5951')+path('M-74 -53l16 12 35 -30','none',4)+r(70,-87,38,3,light);
const wheel=c(0,0,24,ebony)+c(0,0,16,steel)+c(0,0,6,ink)+each(5,k=>'<g transform="rotate('+k*72+')">'+path('M0 -5V-14')+'</g>');
const car=path('M-137 -54L-116 -67L-65 -78L-26 -109Q11 -117 49 -110L114 -76L146 -66L153 -41L140 -25H-141L-150 -38Z','#c4e0d6')+
 path('M-47 -79L-17 -103Q12 -108 46 -102L89 -79Z',ebony)+path('M12 -106V-76M-116 -66L117 -73M5 -72V-38M-42 -62h12m66 0h12')+
 path('M-133 -55L-101 -51l-8 9h-31Z',glow)+path('M146 -58l-24 -4 5 10h22Z',rust)+r(-47,-34,94,8,metal)+g(-86,-26,1,wheel)+g(90,-26,1,wheel)+
 g(-47,-161,1,r(0,0,93,23,ebony,5)+r(93,7,4,9,brass)+each(10,k=>r(6+8.2*k,5,6,13,k<7?glow:'#446268',1,'stroke="none"')));
const probe=path('M0 -150v132M-129 -90h258','none',7)+each(2,k=>r(k?43:-142,-118,99,57,'#4764a0')+each(5,j=>r((k?47:-138)+18*j,-114,15,49,'#284979')))+
 path('M-42 -130h84v80l-16 20h-52l-16-20Z',gold)+r(-33,-115,66,46,steel)+c(0,-92,15,ebony)+c(0,-92,8,glow)+
 path('M-59 -174Q-37 -108 27 -143Z',cream)+path('M-19 -151l14 -34')+c(-5,-185,5,glow)+path('M-17 -31l-9 19h52l-9-19Z',ebony);
const skyline=i===5?each(54,k=>c((k*113)%610,10+k*17%151,k%3*.55+.55,cream))+c(411,92,69,'#416493')+path('M342 84q73-27 134 26m-122-53q71-15 111 23','none',6):
 c(226,58,35,'#fff3bf')+path('M27 77h79q0-14-18-12q-18-38-41-2q-15-2-20 14M370 45h70q-9-15-23-10q-15-30-30-2q-12-2-17 12',cream)+
 each(15,k=>{const y=79+k*31%56;return r(23+42*k,y,40,172-y,k%2?'#5f7771':'#768881',0)+each(3,j=>r(28+k*42+11*j,y+8,6,8,cream,0))})+
 each(3,k=>g(114+k*172,0,1,r(-6,48,12,103,'#8b6352')+r(-8,42,16,9,'#603b32')))+
 path('M0 18Q125 110 260 23Q352 88 533 29Q600 59 650 33','none',2);
const press=r(-50,-8,96,15,ebony,3)+r(-47,-102,19,98,metal,3)+r(-49,-119,79,29,metal,6)+c(-35,-105,7,gold)+r(-9,-95,18,26,steel)+
 '<g class="stamp">'+r(-12,-78,24,14,gold)+r(-20,-66,40,12,ebony)+'</g>'+g(0,-12,1,battery())+r(-28,-14,56,10,metal)+path('M22 -110l30 -26','none',6)+c(55,-138,9,rust);
const robot=r(-53,-12,66,20,metal)+path('M-36 -6L-59 -93L-39 -100L-9 -10Z',metal)+
 '<g class="arm">'+path('M-55 -104L24 -133L31 -107L-47 -80Z',metal)+c(-50,-93,20,steel)+c(-50,-93,10,ink)+
 path('M26 -117L60 -68L46 -61L11 -103Z',metal)+c(20,-118,14,ebony)+r(37,-72,30,21,steel)+path('M44 -52l-6 10 6 8m16-18 6 10-6 8','none',5)+'</g>';
return '<svg class="illustration" role="img" aria-label="'+Works.eras[i].place+'中的'+Works.eras[i].device+'" viewBox="0 0 660 254" xmlns="http://www.w3.org/2000/svg" stroke="'+ink+'" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+
 '<defs>'+[['brass','#aa5d29','#ffe7a1','#e79c3b'],['steel','#76898c','#f3f4da','#93a8a7'],['ebony','#15282d','#364849','#172831']].map(([id,a,b,d])=>'<linearGradient id="'+id+'"><stop stop-color="'+a+'"/><stop offset=".4" stop-color="'+b+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient>').join('')+
 '<pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle fill="#382315" stroke="none" opacity=".22" cx="1" cy="1" r=".65"/></pattern></defs>'+
 r(-2,-3,665,263,wall)+each(18,j=>r(40*j,0,2,194,ink,0,'opacity=".12"'))+
 r(14,9,632,156,wood,5)+r(22,16,616,141,sky,1)+'<g stroke-width="0" opacity=".88">'+skyline+'</g>'+
 each(4,k=>r(145+120*k,14,8,144,wood,0))+r(21,69,618,7,wood,0)+r(10,157,640,13,wood)+
 path('M0 194H660V254H0Z',wood)+each(5,k=>path('M0 '+(199+k*12)+'H660','none',.7))+
 r(-4,242,668,14,ebony,0)+r(0,0,660,254,'url(#dots)',0,'stroke="none"')+
 path('M255 -3V28','none',5)+r(244,25,22,17,ink)+path('M234 36h42l17 21h-76Z',metal)+r(216,54,78,6,brass)+path('M242 60q11 25 26 0',glow)+
 '<path d="M220 60H289L339 201H152Z" fill="'+glow+'" stroke="none" opacity=".16"/>'+
 r(7,207,316,30,ebony,12)+each(13,j=>c(20+j*24,222,7,steel))+
 g(95,199,1,i<3?press:robot)+
 '<g class="freight">'+each(3,k=>g(192+k*47,205,1,i===2?r(-14,-9,28,9,steel,4):i>2?r(-17,-21,34,22,metal,4)+r(-12,-17,18,5,glow):battery()))+'</g>'+
 '<ellipse cx="476" cy="217" rx="150" ry="12" fill="#1f2124" opacity=".35" stroke="none"/>'+
 g(475,215,i===4?1.06:1,[phone,radio,watch,cam,car,probe][i],'class="product"')+
 '<g class="flash" stroke="'+glow+'" stroke-width="4">'+path('M584 54l11-20m0 33 19-6m-36-20 1-13','none',5)+'</g></svg>';
}
