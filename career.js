'use strict';
// 一份经营存档。工位的 bank 是访问器，始终指向经营资金，落盘只写一次。
const Career=((W,B)=>{
 const cost=24;
 function attach(s,data={},floor=false){
  const p=B.profile(data);
  const c=s.career={bench:p,floor:!!floor,pieces:[1,2,3].includes(data.pieces)?data.pieces:0,handBoxes:Number.isSafeInteger(data.handBoxes)?data.handBoxes:0,
   handCash:Number.isSafeInteger(data.handCash)?data.handCash:0};
  Object.defineProperties(p,{
   bank:{configurable:true,enumerable:false,get:()=>s.money,set:v=>{s.money=v}},
   muted:{configurable:true,enumerable:false,get:()=>s.muted,set:v=>{s.muted=v}},
   has:{value:id=>s.discoveries?.includes(id)===true},
   base:{get:()=>{const v=W.stats(s);return v.unit*v.qty}},
   settle:{value:shift=>{
    const {qty}=W.stats(s);
    c.handBoxes+=shift.good;c.handCash+=shift.cash;s.profit+=shift.cash;s.count+=shift.good*qty;
   }}
  });
  if(c.floor)s.auto=true;
  return s
 }
 function restore(data,legacyBench){
  if(data&&!W.valid(data))throw Error('无效经营存档');
  const s=data||W.fresh(),c=s.career;
  if(c){
   if(!c.bench||!Array.isArray(c.bench.levels)||typeof c.floor!=='boolean')throw Error('无效工位存档');
   return attach(s,{...c.bench,pieces:c.pieces,handBoxes:c.handBoxes,handCash:c.handCash},c.floor)
  }
  const b=B.profile(legacyBench);
  const open=!!(s.i||s.profit||s.batches||s.lot||s.count||s.money||s.auto||s.levels.some(Boolean));
  s.money+=b.bank;s.profit+=b.bank;s.muted=s.muted||b.muted;
  return attach(s,b,open)
 }
 const equipped=s=>s.career.bench.levels.some(Boolean);
 function build(s){
  if(s.career.floor||s.finished||s.money<cost||!equipped(s))return false;
  s.money-=cost;s.career.floor=true;s.auto=true;
  W.mode(s,false);return true
 }
 function robot(s,dt){
  if(!s.career.floor||s.finished||!(dt>0))return;
  if(W.hand(s))W.mode(s,false);
  return W.step(s,dt)
 }
 return {restore,attach,cost,build,equipped,robot}
})(typeof module!=='undefined'?require('./engine'):Works,typeof module!=='undefined'?require('./bench-logic'):BenchSim);
if(typeof module!=='undefined'&&module.exports)module.exports=Career;
