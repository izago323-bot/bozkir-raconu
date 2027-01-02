// Süspansiyon: her köşede ayrı yay, amortisör, dayama takozu ve viraj demiri. Kasis ve çukurlar da burada.
import * as T from 'three';import {U,clamp,lerp,canvasTex} from './util.js';import {height,nearRoad} from './world.js';import * as AU from './audio.js';
// f yay frekansı (Hz), z amortisör sertliği, yol çökme payı (m), dem viraj demiri, yat/dal yatma ve dalma çarpanı
const Y=(f,z,yol,dem,yat,dal)=>({f,z,yol,dem,yat,dal});
const AY={_:Y(1.5,.3,.07,.25,1,1),uno:Y(1.55,.27,.07,.15,1.05,1.1),sahin:Y(1.4,.23,.075,.15,1.1,1.15),kartal:Y(1.4,.22,.075,.12,1.15,1.15),toros:Y(1.2,.19,.085,.05,1.4,1.35),dogan:Y(1.95,.36,.045,.4,.7,.75),polis:Y(1.6,.34,.07,.35,.9,1),dolmus:Y(1.35,.24,.08,.1,1.2,1),
  bavyera:Y(1.65,.46,.06,.5,.7,.75),makam:Y(1.1,.5,.085,.4,.9,.85),cip:Y(1.35,.36,.1,.3,1.15,1),togan:Y(1.45,.42,.075,.45,.8,.8),poyraz:Y(2.3,.55,.04,.7,.4,.5),kamyon:Y(1.75,.26,.07,.2,.85,.6),tir:Y(1.5,.34,.075,.25,.85,.65),eyuk:Y(1.8,.42,.06,.45,.75,.8),
  traktor:Y(2.5,.15,.04,0,.45,.45),bicer:Y(2.1,.17,.045,0,.35,.35),motor:Y(1.7,.3,.09,0,1,1.5),krosm:Y(1.45,.3,.12,0,1,1.7),sporm:Y(2.1,.42,.07,0,1,1.3),chopper:Y(1.5,.3,.08,0,1,1.2),atv:Y(1.6,.25,.1,.1,1,1)};
AY.taksi=AY.sahin;AY.traktorK=AY.traktor;AY.kurtarici=AY.itfaiye=AY.kamyon;AY.ambulans=AY.cevik=AY.dolmus;AY.emotor=AY.motor;
const ESKI={uno:1,sahin:1,kartal:1,toros:1,taksi:1,dolmus:1,kamyon:1,traktor:1,traktorK:1};
// q=[burun, yatma, yükseklik] gövdenin şaseye göre yeri; q[3..5] hızları
export function yay(c,dt,o){const s=c.s,q=c.ya??=[0,0,0,0,0,0];if(!dt||Math.abs(o.dy)>.6){q.fill(0);c.tut=1;c.yE=null;return q}
  const A=AY[c.k]||AY._,a=Math.max(.5,s.wb[0]),b=Math.max(.5,-s.wb[1]),tw=Math.max(.36,o.tw),yol=A.yol*(c.alc?.6:1),f=A.f*(c.alc?1.3:1),w2=(f*6.283)**2,dm=1.6*A.z*f*6.283*(c.hp<35?.6:1),ip=a*b,ir=tw*tw*.62,E=c.yE??=[0,0,0,0],u=o.u,hv=o.hava;
  const ac=c.acc||0,dz=x=>.1*Math.tanh(x/.1),T0=dz(-ac*(ac>0?.0074:.0058)*A.dal),T1=s.moto?clamp(o.lat*.0044,-.06,.06):dz(o.lat*.0094*A.yat),bin=c.mode=='player'||c.dk?1:0,bx=s.moto?0:-(s.seat[0]||0)*.014*bin*Math.min(1,1/s.mass),bz=-.007*bin*Math.min(1,1/s.mass);
  const D0=Math.min(dt,.05),n=Math.ceil(D0/.0125),D=D0/n,r=[o.dp/D0,o.dr/D0,o.dy/D0].map((v,i)=>clamp(v,i==2?-7:-2.5,i==2?7:2.5));if(c.ySt===undefined){c.ySt=1;q[5]=r[2]}let yuk=0,tok=0;
  // dışarıdan gelen itmeler (darbe) q hızına eklenir; hızlar yere göre mutlaktır
  for(let k=0;k<n;k++){let F=0,M=0,R=0,mx=0;yuk=0;const g=(k+1)/n;for(let i=0;i<4;i++){const x=i%2?-tw:tw,z=i<2?a:-b,ui=hv?0:lerp(E[i],u[i],g),du=hv?0:(u[i]-E[i])/D0,p=ui-(q[2]+x*q[1]-z*q[0]),v=clamp(du,-3,3)-((q[5]-r[2])+x*(q[4]-r[1])-z*(q[3]-r[0]));let e=w2*p+dm*(v>0?.75:1.3)*v;if(p>yol){e+=w2*7*(p-yol);if(v>tok)tok=v}else if(p<-yol)e+=w2*3*(p+yol);F+=e;M-=z*e;R+=x*e;if(p>mx)mx=p;yuk+=clamp(1+e/13,0,1.5)}
    const des=hv?-14*clamp(q[2]/.08):0;q[3]+=(M/(4*ip)+w2*T0)*D;q[4]+=(R/(4*ir)+w2*1.6*(T1-A.dem*q[1]+bx))*D;q[5]+=(F/4+w2*bz+(hv?des:0))*D;
    q[0]+=(q[3]-r[0])*D;q[1]+=(q[4]-r[1])*D;q[2]+=(q[5]-r[2])*D;if(mx>yol+.03){q[2]+=mx-yol-.03;if(q[5]<r[2])q[5]=lerp(r[2],q[5],.25)}}
  const gn=c.sav>0||c.stun>0?.17:.1;for(let i=0;i<2;i++)if(Math.abs(q[i])>gn){q[i]=clamp(q[i],-gn,gn);q[i+3]=r[i]}if(q[2]>.1){q[2]=.1;q[5]=Math.min(q[5],r[2])}if(q[2]<-.13){q[2]=-.13;q[5]=Math.max(q[5],r[2])}for(const v of q)if(!Number.isFinite(v)){q.fill(0);break}
  for(let i=0;i<4;i++)E[i]=u[i];c.tut=hv?.35:clamp(.5+.125*yuk,.72,1.06);
  // takoza vurma ve eski kasa gıcırtısı
  if(c.mode=='player'){c.tkT=(c.tkT||0)-dt;if(tok>.55&&c.tkT<0){c.tkT=.22;AU.fx.takoz?.(Math.min(1,tok/2.2),s.mass)}else if(ESKI[c.k]&&c.tkT<-.5&&Math.abs(q[4]-r[1])>.34){c.tkT=.5+Math.random()*.6;AU.fx.gicir?.()}}
  return q}
// ---------- kasis ve çukur ----------
const YER=[];let kur=0;export const kasisler=YER;
// yüzey farkı: yakında kasis ya da çukur yoksa asfaltın hafif dalgası
export function yuzey(x,z){let h=.005*Math.sin(x*.53+z*.37)+.0035*Math.sin(x*1.9-z*1.3);for(const k of YER){const ex=x-k.x;if(ex>7||ex<-7)continue;const ez=z-k.z;if(ez>7||ez<-7)continue;if(k.r){const d=Math.hypot(ex,ez)/k.r;if(d<1)h-=.065*(1-d*d)}else{const t=ex*k.dx+ez*k.dz;if(Math.abs(t)<.6&&Math.abs(ex*k.dz-ez*k.dx)<k.w)h+=.085*Math.cos(t*2.618)}}return h}
// trafikteki araç kasise yaklaşınca yavaşlar
export function kasisHiz(c,tv){const s=Math.sin(c.a),o=Math.cos(c.a);for(const k of YER){if(k.r)continue;const x=k.x-c.x,z=k.z-c.z;if(x>24||x<-24||z>24||z<-24)continue;const f=x*s+z*o;if(f>-3&&f<22&&Math.abs(x*o-z*s)<k.w+1)tv=Math.min(tv,3.6+Math.max(0,f-2)*.45)}return tv}
const KAS=[[-120,80],[-80,120],[60,0],[80,-40],[-40,160],[-54,490],[18,481],[149,562],[-64,563],[53,520],[76,752],[166,640]],CUK=[[-142,-28,1],[-110,-19,-1],[40,140,1],[120,-80,1],[-160,40,-1],[0,-120,1],[-151,650,1],[-143,545,-1],[23,690,1],[-12,724,-1],[93,565,1],[129,752,-1],[-97,680,1],[62,630,-1]];
export function yolKur(sc){if(kur)return;kur=1;const W=[];
  for(const[x,z]of KAS){const q=nearRoad(x,z);if(!q||q.d>9)continue;YER.push({x:q.x,z:q.z,dx:q.e.dx,dz:q.e.dz,w:q.e.w/2-.35});W.push(YER.at(-1))}
  for(const[x,z,s]of CUK){const q=nearRoad(x,z);if(!q||q.d>14)continue;const l=q.e.w*.25*s;YER.push({x:q.x-q.e.dz*l,z:q.z+q.e.dx*l,r:.5+Math.abs(Math.sin(x))*.2})}
  // kasis: sarı siyah kauçuk parçalar, yere oturan kavisli kesit
  const P=[],N=[],C=[],I=[],sa=[.86,.6,.05],si=[.025,.025,.028];for(const k of W){const n=Math.max(4,Math.round(k.w*2/.5)),g=k.w*2/n;for(let i=0;i<n;i++){const c=i%2?sa:si,b=P.length/3;for(let j=0;j<=8;j++){const t=-.42+j*.105,y=.075*Math.cos(t*2.618)*.98,m=Math.atan(.075*2.618*Math.sin(t*2.618));for(const e of[0,1]){const l=-k.w+(i+e)*g-(e?.012:0),x=k.x+k.dx*t+k.dz*l,z=k.z+k.dz*t-k.dx*l;P.push(x,height(x,z)+.045+Math.max(-.01,y-.024),z);N.push(k.dx*Math.sin(m),Math.cos(m),k.dz*Math.sin(m));C.push(...c)}if(j<8){const q=b+j*2;I.push(q,q+2,q+1,q+1,q+2,q+3)}}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));m.receiveShadow=true;m.frustumCulled=false;sc.add(m);
  const D=YER.filter(k=>k.r),t=canvasTex(128,128,c=>{c.clearRect(0,0,128,128);const s=(r,a,f)=>{c.beginPath();for(let i=0;i<22;i++){const u=i/22*6.283,R=r*(1+.06*Math.sin(i*1.14)+.035*Math.cos(i*2.57));c.lineTo(64+Math.cos(u)*R,64+Math.sin(u)*R)}c.closePath();c.globalAlpha=a;c.fillStyle=f;c.fill()};s(56,.3,'#8a8274');s(47,.9,'#6a6255');s(40,1,'#3d372f');c.translate(4,5);s(30,1,'#2b2621');c.globalAlpha=.5;c.fillStyle='#857c6e';for(let i=0;i<40;i++)c.fillRect(64+Math.cos(i*2.4)*(20+i%9*4),64+Math.sin(i*2.4)*(20+i%9*4),2,2)}),M=new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}),e=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),M,Math.max(1,D.length)),O=new T.Object3D;e.count=D.length;D.forEach((k,i)=>{O.position.set(k.x,height(k.x,k.z)+.055,k.z);O.rotation.y=i*1.7;O.scale.set(k.r*2.5,1,k.r*2.3);O.updateMatrix();e.setMatrixAt(i,O.matrix)});e.receiveShadow=true;e.frustumCulled=false;e.renderOrder=1;sc.add(e)}
