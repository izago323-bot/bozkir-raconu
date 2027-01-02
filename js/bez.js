// Düşme fiziği: vurulan, çarpılan ya da savrulan kişi 15 noktalı hafif bir iskelete döner; duvara, basamağa, arabaya ve yokuşa göre her seferinde başka düşer. Sonra kayıtlı hareketle ayağa kalkar.
import * as T from 'three';import {clamp,adiff} from './util.js';import {collide} from './world.js';import {cars} from './cars.js';import {MC} from './people.js';
let C,G,KV;export const initBez=(g,c,k)=>{G=g;C=c;KV=k};
const COCUK=/umay|ogrenci|cocuk|eymen|ogul|cinar|bebek/,V=()=>new T.Vector3,Q=()=>new T.Quaternion,R=Math.random;
// nokta: 0 kalça 1 boyun 2 baş 3/4 omuz 5/6 dirsek 7/8 el 9/10 kalça eklemi 11/12 diz 13/14 ayak
const KM=[0,4,5,7,11,8,12,9,13,14,18,15,19,16,20],RAD=[.12,.1,.1,.09,.09,.05,.05,.04,.04,.1,.1,.065,.065,.06,.06],KUT=[2.2,2,1.1,1.4,1.4,.7,.7,.5,.5,1.6,1.6,1,1,.7,.7],IM=KUT.map(m=>1/m);
const CB=[[0,1],[1,2],[3,4],[1,3],[1,4],[0,9],[0,10],[9,10],[3,9],[4,10],[3,10],[4,9],[1,9],[1,10],[2,3],[2,4],[3,5],[5,7],[4,6],[6,8],[9,11],[11,13],[10,12],[12,14]];
const S=[];const v1=V(),v2=V(),v3=V(),L=V(),U=V(),F=V(),L2=V(),F2=V(),q1=Q(),q2=Q(),yw=Q(),mm=new T.Matrix4,KX=V();const Y=new T.Vector3(0,1,0);
const oku=(r,P)=>{r.root.updateWorldMatrix(true,false);r.b[0].parent.updateWorldMatrix(true,false);r.b[0].updateWorldMatrix(false,true);KM.forEach((k,i)=>v1.setFromMatrixPosition(r.b[k].matrixWorld).toArray(P,i*3));for(let k=0;k<3;k++)P[6+k]+=(P[6+k]-P[3+k])*.9};
export const olur=p=>!!p?.rig&&p.rig.b.length>20&&!COCUK.test(p.k||'')&&!COCUK.test(p.rig.kind||'')&&!p.dokunma&&!p.sit&&!p.car;
const say=()=>{let n=0;for(let i=S.length;i--;){const p=S[i];if(p.gone||!p.bz||p.bz.uy){S.splice(i,1);continue}n++}return n};
// v: savrulma hızı; alt: alt gövdeye fazla (araba çarpması), ust: üst gövdeye fazla (mermi, yumruk)
export function basla(p,vx,vy,vz,o={}){if(!olur(p)||p!==G.P&&(p.dist>50||!p.rig.root.visible))return false;const r=p.rig,N=15;
  if(p.bz){const b=p.bz;b.uy=0;b.dur=0;b.t=Math.min(b.t,2);for(let i=0;i<N;i++){const k=(.7+R()*.6)/60;b.p[i*3]-=vx*k;b.p[i*3+1]-=vy*k;b.p[i*3+2]-=vz*k}if(!S.includes(p))S.push(p);return true}
  if(p!==G.P&&say()>=4)return false;const x=new Float32Array(45),P=new Float32Array(45);oku(r,x);const al=(o.alt||0)*(.45+R()*.75),od=o.onceki,k0=1/60,tw=(R()-.5)*(o.don??1.6),sp=Math.hypot(vx,vz);
  for(let i=0;i<N;i++){const h=clamp((x[i*3+1]-p.y)/1.6);let k=1;if(o.alt)k=1+al*(.55-h);if(o.ust)k=1+o.ust*(h-.5);const dx=x[i*3]-x[0],dz=x[i*3+2]-x[2],uz=i>4&&i<9||i>10?1:0,sv=uz*Math.min(2.6,.5+sp*.38);let ax=vx*k+(R()-.5)*sv+dz*tw*Math.min(3,sp),ay=vy*(o.alt?.75+.5*(1-h):1)+(R()-.5)*(.25+sv),az=vz*k+(R()-.5)*sv-dx*tw*Math.min(3,sp);if(od){ax+=od.v[i*3];ay+=od.v[i*3+1];az+=od.v[i*3+2]}P[i*3]=x[i*3]-ax*k0;P[i*3+1]=x[i*3+1]-ay*k0;P[i*3+2]=x[i*3+2]-az*k0}
  const ln=(a,b)=>Math.hypot(x[a*3]-x[b*3],x[a*3+1]-x[b*3+1],x[a*3+2]-x[b*3+2]),cb=CB.map(([a,b])=>[a,b,ln(a,b)]);const len=Object.fromEntries([[9,11],[11,13],[10,12],[12,14],[3,5],[5,7],[4,6],[6,8]].map(([a,b])=>[a+'_'+b,ln(a,b)]));
  // en yakın/uzak sınırlar: eklemler ters dönmesin, uzuvlar gövdeye gömülmesin
  const bc=(len['9_11']+len['11_13']),kl=(len['3_5']+len['5_7']),mn=[[9,13,bc*.42],[10,14,bc*.42],[3,7,kl*.35],[4,8,kl*.35],[11,12,.13],[13,14,.13],[7,0,.17],[8,0,.17],[5,1,.2],[6,1,.2],[5,0,.24],[6,0,.24],[7,1,.2],[8,1,.2],[11,1,.46],[12,1,.46],[13,1,.82],[14,1,.82],[13,2,.95],[14,2,.95],[2,0,ln(0,1)*1.02]];
  const D=r.D.slice(),B=p.bz={x,p:P,cb,mn,t:0,dur:0,ak:0,g:new Float32Array(15).fill(-1e9),gn:0,D,uy:0,car:[],y0:p.y0};
  r.b[0].parent.updateWorldMatrix(true,false);KX.copy(r.hp);r.b[0].parent.localToWorld(KX);r.root.worldToLocal(KX);B.H=Math.max(.5,KX.y);
  B.rest=[7,8,11,12,14,15,18,19].map(k=>r.b[k+1].position.clone().applyQuaternion(r.rw[k]).normalize());
  taban(B,0,L,U,F,q1);q2.set(D[0],D[1],D[2],D[3]);yw.setFromAxisAngle(Y,p.a);B.o0=q1.clone().invert().multiply(yw.clone().multiply(q2));taban(B,1,L,U,F,q1);q2.set(D[12],D[13],D[14],D[15]);B.o1=q1.clone().invert().multiply(yw.clone().multiply(q2));
  B.rel=[[9,8],[13,12],[16,15],[17,16],[20,19],[21,20],[5,3],[4,3],[6,3],[10,3]].map(([c,a])=>[c,a,Qk(D,a).invert().multiply(Qk(D,c))]);B.Hl=V().fromArray(x,6).sub(v1.fromArray(x,3)).normalize().applyQuaternion(q1.clone().multiply(B.o1).invert());
  p.fly=null;p.kx=p.kz=0;p.bzD=null;r.kl=null;r.act=null;r.im=null;r.ik[0]=r.ik[1]=null;r.look=r.lookP=0;r.rag={D,hy:r.sonHy??1};r.ragW=0;S.push(p);return true}
const Qk=(D,k)=>new T.Quaternion(D[k*4],D[k*4+1],D[k*4+2],D[k*4+3]);
const ayir=(x,a,b,o)=>o.set(x[a*3]-x[b*3],x[a*3+1]-x[b*3+1],x[a*3+2]-x[b*3+2]);
// gövde eksenleri (dünya): sol, yukarı, ön
function taban(B,ust,l,u,f,q){const x=B.x;ayir(x,1,0,u).normalize();if(ust)ayir(x,3,4,l);else ayir(x,9,10,l);l.addScaledVector(u,-l.dot(u));if(l.lengthSq()<1e-6)l.set(1,0,0);l.normalize();f.crossVectors(l,u);if(q)q.setFromRotationMatrix(mm.makeBasis(l,u,f))}
function adim(p,B,h){const x=B.x,P=B.p;for(let i=0;i<45;i++){const v=(x[i]-P[i])*.996;P[i]=x[i];x[i]+=v+(i%3==1?-12.5*h*h:0)}
  for(let it=0;it<7;it++){for(const[a,b,l]of B.cb)bagla(x,a,b,l,1);for(const[a,b,l]of B.mn)bagla(x,a,b,l,0);
    if(it%2==0){taban(B,0,L,U,F);taban(B,1,L2,U,F2);for(let s=0;s<2;s++){// diz geriye, dirsek öne kırılmaz; kalça arkaya fazla açılmaz
      let k=11+s,a=9+s,c=13+s,d=(x[k*3]-(x[a*3]+x[c*3])/2)*F.x+(x[k*3+1]-(x[a*3+1]+x[c*3+1])/2)*F.y+(x[k*3+2]-(x[a*3+2]+x[c*3+2])/2)*F.z;if(d<.015)it_(x,k,a,c,F,(.015-d)*.5);
      d=(x[k*3]-x[a*3])*F.x+(x[k*3+1]-x[a*3+1])*F.y+(x[k*3+2]-x[a*3+2])*F.z;if(d<-.12){const e=(-.12-d)*.4;x[k*3]+=F.x*e;x[k*3+1]+=F.y*e;x[k*3+2]+=F.z*e;for(const j of[0,9,10]){x[j*3]-=F.x*e*.2;x[j*3+1]-=F.y*e*.2;x[j*3+2]-=F.z*e*.2}}
      d=(x[k*3]-x[a*3])*L.x+(x[k*3+1]-x[a*3+1])*L.y+(x[k*3+2]-x[a*3+2])*L.z;const y=s?-1:1;if(d*y<-.06||d*y>.26){const e=(d*y<-.06?-.06-d*y:.26-d*y)*y*.35;x[k*3]+=L.x*e;x[k*3+1]+=L.y*e;x[k*3+2]+=L.z*e}
      k=5+s;a=3+s;c=7+s;d=(x[k*3]-(x[a*3]+x[c*3])/2)*F2.x+(x[k*3+1]-(x[a*3+1]+x[c*3+1])/2)*F2.y+(x[k*3+2]-(x[a*3+2]+x[c*3+2])/2)*F2.z;if(d>-.01)it_(x,k,a,c,F2,(-.01-d)*.5)}}
    if(it==3||it==6)temas(p,B,it==6)}}
function bagla(x,a,b,l,tam){const i=a*3,j=b*3,dx=x[j]-x[i],dy=x[j+1]-x[i+1],dz=x[j+2]-x[i+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-5;if(!tam&&d>=l)return;const k=(d-l)/d/(IM[a]+IM[b])*(tam?1:.5),p=k*IM[a],q=k*IM[b];x[i]+=dx*p;x[i+1]+=dy*p;x[i+2]+=dz*p;x[j]-=dx*q;x[j+1]-=dy*q;x[j+2]-=dz*q}
function it_(x,k,a,c,f,e){x[k*3]+=f.x*e;x[k*3+1]+=f.y*e;x[k*3+2]+=f.z*e;e*=-.5;for(const j of[a,c]){x[j*3]+=f.x*e;x[j*3+1]+=f.y*e;x[j*3+2]+=f.z*e}}
function temas(p,B,son){const x=B.x,P=B.p,yn=(B.gn=(B.gn+1)%4)==0;let yer=0;for(let i=0;i<15;i++){const j=i*3,r=RAD[i];
    if(yn||B.g[i]<-1e8){const g=B.y0??C.ground(x[j],x[j+2],x[j+1]+.25);if(B.g[i]<-1e8||g<x[j+1]+.55)B.g[i]=g;else{x[j]=P[j];x[j+2]=P[j+2]}}
    const g=B.g[i]+r;if(x[j+1]<g){const v=P[j+1]-x[j+1];if(i<2&&v>.05&&son&&!B.vur){B.vur=1;KV.yere?.(p,v*60)}x[j+1]=g;P[j+1]=g+(x[j+1]-g)*.1;const f=i==7||i==8||i==2?.25:.16;P[j]+=(x[j]-P[j])*f;P[j+2]+=(x[j+2]-P[j+2])*f;yer++}
    if(son){const h=collide(x[j],x[j+2],r,x[j+1]);if(h.hit){const sx=h.x-x[j],sz=h.z-x[j+2];if(i<2&&!B.dv){const v=Math.hypot(x[j]-P[j],x[j+2]-P[j+2])*60;if(v>2.6){B.dv=1;p.dist??=0;KV.duvar?.(p,v)}}x[j]=h.x;x[j+2]=h.z;P[j]+=(x[j]-P[j])*.3+sx*.6;P[j+2]+=(x[j+2]-P[j+2])*.3+sz*.6;P[j+1]+=(x[j+1]-P[j+1])*.08}
      for(const c of B.car)araba(c,x,P,j,r)}}B.yer=yer}
// araba: kaputa çıkar, tavandan yuvarlanır ya da yandan itilir
function araba(c,x,P,j,r){const dx=x[j]-c.x,dz=x[j+2]-c.z,sa=Math.sin(c.a),ca=Math.cos(c.a),lz=dx*sa+dz*ca,lx=dx*ca-dz*sa,s=c.s,hw=s.W/2+r,hl=s.L/2+r;if(Math.abs(lx)>hw||Math.abs(lz)>hl)return;const kb=s.cab,ic=kb&&lz<kb[0][0]+.1&&lz>kb[kb.length-1][0]-.1,top=c.y+(ic?Math.max(...kb.map(q=>q[1]))*(lz>kb[0][0]-.45?.82:1):s.belt||1)+r,y=x[j+1];if(y>top||y<c.y+.12)return;const up=top-y,sx=hw-Math.abs(lx),sz=hl-Math.abs(lz),vx=c.vx/60,vz=c.vz/60;
  if(up<Math.min(sx,sz)*1.5+.14){x[j+1]+=up*.6;P[j]+=(x[j]-vx-P[j])*.1;P[j+2]+=(x[j+2]-vz-P[j+2])*.1}else{let px,pz;if(sx<sz){const k=Math.sign(lx)||1;px=ca*k*sx;pz=-sa*k*sx}else{const k=Math.sign(lz)||1;px=sa*k*sz;pz=ca*k*sz}x[j]+=px;x[j+2]+=pz;P[j]+=px*.7;P[j+2]+=pz*.7;const k=.35;P[j]+=(x[j]-vx-P[j])*k;P[j+2]+=(x[j+2]-vz-P[j+2])*k}}
// her karede: fizik varsa çalıştır, yoksa false
export function tik(p,dt){const r=p.rig;if(p.bzD){const d=p.bzD,K=r.kl;kok(p);if(!K||K.c!==d.c||K.t>=K.son*K.c.dur-1e-3){p.bzD=null;if(d.a){const v=new Float32Array(45),b=new Float32Array(45);oku(r,b);const k=1/Math.max(.008,d.dt);for(let i=0;i<45;i++)v[i]=clamp((b[i]-d.a[i])*k,-4,4)*.9;if(basla(p,0,0,0,{onceki:{v},don:0}))return tik(p,dt)}return false}d.a??=new Float32Array(45);oku(r,d.a);d.dt=dt;return true}
  const B=p.bz;if(!B)return false;if(B.uy)return true;B.t+=dt;B.ak=Math.min(.05,B.ak+dt);if(!((B.cT=(B.cT||0)-1)>0)){B.cT=8;B.car=cars.filter(c=>!c.s.boat&&Math.hypot(c.x-p.x,c.z-p.z)<c.s.L/2+3&&Math.abs(c.y-p.y)<3)}
  while(B.ak>=1/60){B.ak-=1/60;adim(p,B,1/60)}
  const x=B.x,P=B.p;let hz=0;for(let i=0;i<45;i++)hz=Math.max(hz,Math.abs(x[i]-P[i]));B.hz=hz*60;B.dur=hz*60<.22&&B.yer>3?B.dur+dt:0;if(B.dur>.3||B.t>7)B.uy=1;
  p.x=x[0];p.z=x[2];p.y=B.y0??Math.min(C.ground(x[0],x[2],x[1]+.25),x[1]);
  // noktalardan iskelete
  const D=B.D;yw.setFromAxisAngle(Y,-p.a);const e=Math.exp(-2*dt),ID=q2.identity();B.o0.slerp(ID,1-e);B.o1.slerp(ID,1-e);taban(B,0,L,U,F,q1);const a=q1.clone().multiply(B.o0).premultiply(yw);taban(B,1,L,U,F,q1);const c=q1.clone().multiply(B.o1).premultiply(yw);yaz(D,0,a);yaz(D,1,a.clone().slerp(c,.33));yaz(D,2,a.clone().slerp(c,.66));yaz(D,3,c);
  // baş
  ayir(x,2,1,v1).normalize().applyQuaternion(yw);v2.copy(B.Hl).applyQuaternion(c);q1.setFromUnitVectors(v2,v1);const hq=q1.clone().multiply(c);for(const[k,,q]of B.rel)if(k==4||k==5)yaz(D,k,(k==5?hq:c.clone().slerp(hq,.5)).clone().multiply(q));
  [[7,3,5,3],[8,5,7,7],[11,4,6,3],[12,6,8,11],[14,9,11,0],[15,11,13,14],[18,10,12,0],[19,12,14,18]].forEach(([k,i,j,ana],n)=>{ayir(x,j,i,v1).normalize().applyQuaternion(yw);const t=Qk(D,k);v2.copy(B.rest[n]);const an=ana==3?c:ana==0?a:Qk(D,ana);v3.copy(v2).applyQuaternion(an);const h=q2.setFromUnitVectors(v3,v1).multiply(an);v3.copy(v2).applyQuaternion(t);q1.setFromUnitVectors(v3,v1).multiply(t).slerp(h,1-Math.exp(-(k==15||k==19||k==8||k==12?9:4)*dt));yaz(D,k,q1)});
  for(const g of B.rel){const[k,ak,q]=g;if(k==4||k==5)continue;q.slerp(q2.identity(),1-Math.exp(-3*dt));yaz(D,k,Qk(D,ak).multiply(q))}
  r.rag.hy=Math.max(.02,(x[1]-p.y)/B.H);return true}
const yaz=(D,k,q)=>{q.normalize();D[k*4]=q.x;D[k*4+1]=q.y;D[k*4+2]=q.z;D[k*4+3]=q.w};
// önce kayıtlı sendeleme, yıkılırken fizik devralır
export function yikil(p,n,o){const c=MC[n];if(!c||!olur(p)||p.bz||p.bzD||p!==G.P&&(p.dist>50||say()>=4))return false;p.rig.act=null;p.rig.klip(n,{yer:1,kal:1,gec:.1,...o});p.bzD={c};p.kx*=.5;p.kz*=.5;return true}
export const bosta=p=>!p.bz&&!p.bzD;
// yerden kalkış: yattığı yöne göre doğru kayıt; kalkma süresini verir
export function kalk(p,hiz=1.55){const r=p.rig,B=p.bz;p.bzD=null;if(!B)return 0;taban(B,1,L,U,F);const x=B.x,sirt=F.y>.05,n=sirt?'kalkSirt':R()<.5?'kalkYuz':'kalkYan',c=MC[n];p.bz=null;if(!c){r.rag=null;r.play([['diz',.6],[null,.5]]);return 0}
  const yon=Math.atan2(x[6]-x[0],x[8]-x[2]),na=yon-(sirt?Math.PI:c.bas[0]);q1.setFromAxisAngle(Y,p.a-na);for(let k=0;k<22;k++)yaz(B.D,k,q1.clone().multiply(Qk(B.D,k)));p.a=na;r.ragC=1;return r.klip(n,{hiz:hiz*(.9+R()*.2),yer:1,gec:sirt?.75:.5,gecC:.35,son:.93})}
// kaydın kök hareketi kişiyi yürütür, duvar durdurur
export function kok(p,k=1){const q=p.rig.kok;if(!q||!q.x&&!q.z)return;const s=Math.sin(p.a),c=Math.cos(p.a),X=(q.x*c+q.z*s)*k,Z=(-q.x*s+q.z*c)*k;q.x=q.z=0;const h=collide(p.x+X,p.z+Z,.3,p.y+.1);p.x=h.x;p.z=h.z}
