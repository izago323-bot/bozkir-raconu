// Sinematik araç efektleri: lastik dumanı, dört teker izi, egzoz patlaması, suya giriş, hız titreşimi, anlık ışık
import * as T from 'three';import {U,clamp,sm,damp} from './util.js';import {height,LAKE} from './world.js';import {ripple} from './boats.js';import {cik,hs,tn} from './silah.js';
const R=Math.random;
// ---------- anlık ışık: sokak lambalarından biri kısa süre ödünç alınır, yeni ışık eklenmez ----------
const F={t:0,T:1,g:0,x:0,y:0,z:0,c:new T.Color()};let odunc=null;
export function parla(x,y,z,g=40,sure=.07,c='#ffb060'){if(F.t>0&&F.g*F.t/F.T>g)return;Object.assign(F,{t:sure,T:sure,g,x,y,z});F.c.set(c)}
export function parlaTik(dt,L){if(F.t<=0&&!odunc)return;if(!odunc){const l=L[L.length-2]||L[0];if(!l)return;odunc={l,c:l.color.clone(),p:l.position.clone(),i:l.intensity}}const{l}=odunc;F.t-=dt;if(F.t<=0){l.color.copy(odunc.c);l.position.copy(odunc.p);l.intensity=odunc.i;odunc=null;return}l.position.set(F.x,F.y,F.z);l.color.copy(F.c);l.intensity=F.g*(F.t/F.T)**1.5}
// ---------- egzoz patlaması ----------
function pat(G,c){const s=Math.sin(c.a),q=Math.cos(c.a),n=c.s.L*.5,y=c.y+(c.s.wr||.32)*.9,d=c.s.moto?0:(c.s.W||1.6)*.27,x=c.x-s*n+q*d,z=c.z-q*n-s*d,f=G.fx;
  for(let i=0;i<7;i++){const v=3+R()*5;f.add(x,y,z,c.vx*.9-s*v,(R()-.4)*.8,c.vz*.9-q*v,.07+R()*.09,.34-i*.03,.06,i%3?[4.6,1.5,.28]:[1.4,1.9,4.4],.8)}for(let i=0;i<5;i++)f.add(x,y,z,c.vx*.7-s*4+(R()-.5)*3,R()*2,c.vz*.7-q*4+(R()-.5)*3,.35,.03,.01,[8,4,1.4],1,8);f.add(x,y,z,c.vx*.5-s,.4,c.vz*.5-q,.9,.3,1.3,[.34,.33,.32],.3,-.3);parla(x-s*.5,y+.3,z-q*.5,14,.09,'#ff9a40');
  const k=cik(3,900);if(k){hs(k[0],k[1],900,.09,1.5,.7,'bandpass');hs(k[0],k[1],240,.14,1.5,.7,'lowpass');tn(k[0],k[1],170,55,.1,.6)}}
// ---------- sürülen aracın her kare işi ----------
export function surus(G,c,dt,hb,wet){c.kf=(c.kf||0)+1;const f=G.fx,P=G.P,s=c.s,v=c.speed,sin=Math.sin(c.a),cos=Math.cos(c.a),kar=U.uKar.value>.3;
  const kilit=c.brk&&v>9&&(c.acc||0)<-7.5,kay=c.slip>2.4||hb&&v>5,pati=c.thr>.85&&!c.brk&&v>.4&&v<5.5&&s.acc*(c.tune||1)>5.6,iz=(kilit||kay||pati)&&!(c.ya&&c.lift>1);
  if(iz&&c.road&&!c.salt&&!kar){f.skid(c,kilit,pati&&!kay);const g=(kay?clamp(c.slip*.14+.25):kilit?.5:.35)*(1-wet*.75);c.dumT=(c.dumT||0)-dt*(f.bol?34:17)*g;while(c.dumT<0){c.dumT+=1;for(const i of kilit&&!kay?[1,-1,2,-2]:[1,-1]){const w=Math.abs(i)>1?s.wb[0]:s.wb[1],q=Math.sign(i)*(s.moto?0:s.W/2-.14);f.duman(c.x+sin*w+cos*q,c.y+.12,c.z+cos*w-sin*q,c.vx,c.vz,g);if(s.moto)break}}}
  // gaz kesilince ya da vites büyürken egzozdan alev
  if(!s.el&&!s.boat&&!s.tractor&&c.hp>0){const a=c.thr;if((c.tgz||0)>.75&&a<.3&&v>15&&G.time>(c.patT||0)&&R()<(c.tn||c.tune>1?.85:.4)){c.patT=G.time+2.6;c.patN=1+(R()*3|0);c.patD=.05}c.tgz=damp(c.tgz||0,a,a>(c.tgz||0)?6:22,dt);if(c.patN>0&&(c.patD-=dt)<0){c.patN--;c.patD=.07+R()*.13;pat(G,c)}}
  // sığ suda sürüş
  const su=c.x<2000?LAKE.y-height(c.x,c.z):-1,ic=su>.02&&Math.hypot(c.x-LAKE.x,c.z-LAKE.z)<LAKE.r+60&&c.y<LAKE.y+.4;
  if(ic){if(!c.suda&&v>2)suGir(G,c,clamp(v/12,.35,1.6));if(v>1.5){c.suT=(c.suT||0)-dt*Math.min(f.bol?110:46,v*(f.bol?9:4.5));while(c.suT<0){c.suT+=1;const q=R()<.5?1:-1,w=R()<.6?s.wb[0]:s.wb[1],x=c.x+sin*w+cos*q*s.W*.5,z=c.z+cos*w-sin*q*s.W*.5,k=Math.min(1.5,v*.1);f.add(x,LAKE.y+.08,z,c.vx*.35+cos*q*(1+R()*3)*k,1.2+R()*3.2*k,c.vz*.35-sin*q*(1+R()*3)*k,.65+R()*.4,.3,1.3,[.92,.96,.97],.8,8);if(R()<.3)ripple(x,z,1.3+k,.9,1.5)}}}c.suda=ic}
export function suGir(G,c,k){const f=G.fx,Y=LAKE.y+.1;for(let i=0;i<34*k;i++){const a=R()*6.28,u=(1.5+R()*4.5)*k,x=c.x+Math.cos(a)*c.s.W*.5,z=c.z+Math.sin(a)*c.s.W*.6;f.add(x,Y,z,c.vx*.3+Math.cos(a)*u,2+R()*5*k,c.vz*.3+Math.sin(a)*u,.8+R()*.6,.14,i%3?.5:1.5,[.86,.91,.92],.5,8.5)}for(let i=0;i<6;i++)ripple(c.x+(R()-.5)*1.5,c.z+(R()-.5)*1.5,2.4+i*1.1*k,1,1.3+i*.45)}
// ---------- hızda kamera titreşimi ----------
export function titre(G,V,cam,dt){const v=V.speed,t=U.uTime.value,k=(sm(20,48,v)*.011+(!V.road||V.salt?sm(3,16,v)*.013:0)+(V.nosOn?.012:0)+(V.slip>3&&V.road?.005:0))*(G.titK??1);if(k<.0004)return;cam.position.y+=(Math.sin(t*41)+Math.sin(t*67.3+1)*.7)*k;cam.position.x+=Math.sin(t*53.1+2)*k*.7;cam.position.z+=Math.sin(t*47.7)*k*.7;cam.rotateZ(Math.sin(t*31.3)*k*.18)}
