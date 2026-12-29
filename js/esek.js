// Eşeğe binme: Boncuk yürür, tırıs gider, suya girmez; inince olduğu yerde otlar
import {damp,adiff,clamp} from './util.js';import {collide,height,LAKE} from './world.js';import {addPose} from './people.js';import * as T from 'three';import * as AU from './audio.js';
const L=(x,y,z)=>new T.Vector3(x,y,z).normalize(),R=Math.random;let G,C,H,E=null;
addPose('esekte',{hy:.98,sp:[.05,0,0],hd:[-.04,0,0],LA:L(.2,-.72,.62),LF:L(-.2,-.2,1),RA:L(-.2,-.72,.62),RF:L(.2,-.2,1),LU:L(.62,-.62,.5),LL:L(.1,-1,-.12),RU:L(-.62,-.62,.5),RL:L(-.1,-1,-.12)});
const BOY=.07;
export const ustunde=()=>!!E;
export function yakin(P){const h=G.esek;return h&&!E&&!G.room&&!P.car&&!P.sw?.on&&!(G.wanted>0)&&h.v<1.5&&Math.hypot(h.x-P.x,h.z-P.z)<2?h:null}
function* bin(h){const w=G.LF.EVX.w,P=G.P;h.tut=1;h.v=0;h.m='dur';C.fade(1);yield*w(.4);P.cr=false;E={h,t:0,ses:14+R()*20};P.x=h.x;P.z=h.z;P.a=h.a;P.v=0;P.y=h.y;P.rig.setPose('esekte');yer(P);G.cam.yaw=h.a;C.fade(0);yield*w(.3);AU.fx.esek?.(.5)}
export const binEylem=h=>['Eşeğe bin',()=>{C.silahsiz?.();G.LF.act(bin(h),{noskip:1})}];
export function in_(ani){if(!E)return;const P=G.P,h=E.h;E=null;h.tut=0;h.v=0;h.m='otla';h.t=6;h.hx=h.x;h.hz=h.z;const a=h.a;for(const s of[1,-1,2,-2]){const q=s>0?1:-1,d=Math.abs(s)>1?1.5:.95,x=h.x+Math.cos(a)*q*d,z=h.z-Math.sin(a)*q*d;if(!collide(x,z,.32,h.y+.2).hit&&height(x,z)>LAKE.y+.1){P.x=x;P.z=z;break}}P.v=0;P.ry=0;P.y=C.ground(P.x,P.z);P.rig.setPose(null);P.rig.ik=[null,null];if(!ani)AU.fx.step?.('soft')}
function yer(P){const h=E.h,b=Math.abs(Math.sin(h.ph))*.025*h.am;P.ry=BOY;P.rig.root.position.set(h.x-Math.sin(h.a)*.06,h.y+BOY+b,h.z-Math.cos(h.a)*.06);P.rig.root.rotation.y=h.a}
// oyuncu tiki: true dönerse yaya hareketi atlanır
export function tik(P,dt,I,tap){if(!E)return false;const h=E.h;if(h.gone||P.hp<=0){in_(1);return false}
  let ix=(I.down.rt?1:0)-(I.down.lf?1:0)+I.x,iz=(I.down.up?1:0)-(I.down.dn?1:0)+I.y,l=Math.min(1,Math.hypot(ix,iz));const y=G.cam.yaw,wx=Math.sin(y)*iz-Math.cos(y)*ix,wz=Math.cos(y)*iz+Math.sin(y)*ix,kos=I.down.run||I.run||I.touch&&I.runLock;
  let hd=l<.12?0:kos?4.8:1.75;if(hd){const da=adiff(h.a,Math.atan2(wx,wz));h.a+=clamp(da,-1,1)*Math.min(1,dt*(h.v>3?2.6:3.6));if(Math.abs(da)>1.2)hd*=.35}h.v=damp(h.v,hd,2.6,dt);if(h.v<.03)h.v=0;
  const ox=h.x,oz=h.z;h.x+=Math.sin(h.a)*h.v*dt;h.z+=Math.cos(h.a)*h.v*dt;const c=collide(h.x,h.z,.5,h.y+.3);if(c.hit){h.x=c.x;h.z=c.z;h.v*=.9}
  if(height(h.x,h.z)<LAKE.y+.12&&Math.hypot(h.x-LAKE.x,h.z-LAKE.z)<420){h.x=ox;h.z=oz;if(h.v>.4&&!(E.inat>G.time)){E.inat=G.time+6;AU.fx.esek?.(.7);h.bk=.5;H.toast('Boncuk suya girmem diyor')}h.v=0}
  h.m='dur';h.ty();P.x=h.x;P.z=h.z;P.y=h.y;P.a=h.a;P.v=h.v;P.st=Math.min(1,P.st+dt*.1);
  if((E.ses-=dt)<0){E.ses=22+R()*30;AU.fx.esek?.(.45)}if(h.v>.4&&(E.t+=h.v*dt)>(h.v>3?1.1:.7)){E.t=0;AU.fx.step?.('hard')}
  if(tap('jump')||tap('horn')){AU.fx.esek?.(.8);h.bk=.8}for(const k of['hit','kick','gun','wheel','crouch','aim','wave'])tap(k);
  if(tap('veh')){in_();return true}
  P.rig.grip=[1,1];P.rig.setPose('esekte');yer(P);P.rig.update(dt,0);yer(P);return true}
export const eylem=()=>E?['Eşekten in',()=>in_()]:null;
export function dur(P,dt){if(E){E.h.v=damp(E.h.v,0,6,dt);yer(P)}}
export function initEsek(g,c){G=g;C=c;H=c.H}
