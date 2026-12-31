// Alev gece mayosu: kalça ve basen ölçülü dolgunlaşır. Mayo çıkınca eski ölçek döner.
const HIP=1.11,THIGH=1.045;
const ad=b=>(b?.name||'').replace(/_\d+$/,'');
function rigOf(p){return p?.rig?.b?p.rig:p?.b?p:null}
function kemik(rig,isim){return rig.b?.find(b=>ad(b)===isim)||null}
function yaz(b,x,z,kayit){
  if(!b)return;
  kayit.push([b,b.scale.x,b.scale.y,b.scale.z]);
  b.scale.x*=x;b.scale.z*=z;
}
export function apply(p){
  const rig=rigOf(p);if(!rig||rig._kalca||!rig.mayo)return false;
  const hips=kemik(rig,'Hips'),spine=kemik(rig,'Spine'),lu=kemik(rig,'LeftUpLeg'),ru=kemik(rig,'RightUpLeg');
  if(!hips)return false;
  const kayit=[];
  // Hips X/Z baseni genişletir; Spine ters ölçek göğsü ve omzu yerinde tutar.
  yaz(hips,HIP,HIP,kayit);
  yaz(spine,1/HIP,1/HIP,kayit);
  // Üst bacak Hips ölçeğini miras alır; dünya ölçeği hafif dolgun kalsın.
  const u=THIGH/HIP;
  yaz(lu,u,u,kayit);yaz(ru,u,u,kayit);
  rig._kalca=kayit;return true;
}
export function reset(p){
  const rig=rigOf(p);if(!rig?._kalca)return false;
  for(const [b,x,y,z] of rig._kalca)if(b)b.scale.set(x,y,z);
  rig._kalca=null;return true;
}
