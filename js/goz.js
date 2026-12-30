// Birinci şahıs: oyunu karakterin gözünden göster. Kafa gizlenir, gövde, kollar ve ayaklar gerçek modelden görünür.
import*as T from'three';
import{clamp,damp,lerp,sm,adiff}from'./util.js';
const h=new T.Vector3,S={x:0,y:1.6,z:.1,ok:0,w:0,yat:0,n:0,g:0};const EL=[new T.Vector3,new T.Vector3];
export const acik=G=>!!G.cam.fp&&!G.P.car&&G.mode!='scene'&&!G.P.sw?.on;
// yürüyüş yönüne göre kalça hafif döner (yan yan giderken ayaklar kaymaz)
export function kalca(P,dx,dz,dt){let d=P.v>.4?adiff(P.a,Math.atan2(dx,dz)):0;if(Math.abs(d)>1.75)d-=Math.sign(d)*Math.PI;S.yat=damp(S.yat,clamp(d,-1,1)*.55,8,dt);return S.yat}
// Boş eller: yürürken sallanır, koşarken yumruk olup görüşe girer
export function eller(G,dt){const P=G.P,r=P.rig,bos=acik(G)&&G.mode=='play'&&!P.armed&&!r.pose&&!r.act&&!r.ik[0]&&!r.ik[1]&&!P.fishing&&!P.air&&P.v>.5;S.w=damp(S.w,bos?1:0,bos?6:12,dt);
  if(S.w<.02||r.ik[0]||r.ik[1])return;const k=sm(2.4,4.8,P.v),a=r.ph*Math.PI*2,g=r.fem?.94:1;
  for(let i=0;i<2;i++){const s=Math.sin(a+(i?0:Math.PI)),u=s*.5+.5,yx=i?-1:1;
    EL[i].set(yx*lerp(.25,lerp(.27,.2,u),k),lerp((.9+.12*u*u)*g,S.y-.38+.19*u,k),lerp(.08+.29*u,S.z+.16+.36*u,k));r.roll[i]=lerp(.15,.35,k);r.reach(i,EL[i],S.w*lerp(.55,1,k));r.roll[i]=0;}
  if(k>.3)r.grip=[.95,.95]}
export function kam(G,cam,cl,dt,setNear,setFov,port){const P=G.P,c=G.cam,r=P.rig;r.bone('Head',h);
  // kafa kemiği kök uzayında; adım sarsıntısı yumuşatılır
  const ry=r.root.rotation.y,ox=h.x-P.x,oz=h.z-P.z,sn=Math.sin(ry),cs=Math.cos(ry),fz=clamp(ox*sn+oz*cs,-.35,.5),fx=clamp(ox*cs-oz*sn,-.3,.3),fy=h.y-P.y;
  if(!S.ok||dt>.2){S.x=fx;S.y=fy;S.z=fz;S.ok=1}S.x=damp(S.x,fx*.45,9,dt);S.y=damp(S.y,fy,11,dt);S.z=damp(S.z,fz,9,dt);
  S.g=damp(S.g,P.rig.pose=='guard'?1:0,10,dt);S.n=damp(S.n,P.aim?1:0,10,dt);
  const p=c.pitch-.1,e=clamp(p>0?p*1.3:p*1.35,-.95,1.36),d=Math.max(0,Math.sin(e)),sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),f=S.z+.115+d*.13-S.n*.07-S.g*.13;
  cam.position.set(P.x+sy*f+Math.cos(ry)*S.x,P.y+S.y+.085-d*.035+S.n*.022,P.z+cy*f-Math.sin(ry)*S.x);
  const ce=Math.cos(e)*4;cl.set(cam.position.x+sy*ce,cam.position.y-Math.sin(e)*4,cam.position.z+cy*ce);cam.lookAt(cl);
  c.d=.1;setNear(.05);setFov(P.aim?54:port?82:P.v>4?78:73,dt)}
export const kapat=()=>{S.ok=0};
