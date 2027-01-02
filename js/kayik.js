// Hirfanlı kayığı: 9,10 m, iki ucu sivri, üstü açık ağ kayığı. Dışı beyaz, içi mavi, bölmeli
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {lerp,clamp,sm,TAU} from './util.js';
let KE=null;export const KSX=1.2,KSY=1.1;
const S=t=>{const u=t*2-1,a=Math.abs(u);return{b:.86*Math.pow(Math.max(0,1-Math.pow(a,2.5)),.78)+.012,Y:.54+(u>0?.52:.3)*Math.pow(a,2.6),k:-.3+.42*Math.pow(a,7),z:u*3.66}};
export const en=z=>S(clamp((z/3.66+1)/2));
export function kayik({bx,cy,sp,rodG,skin,ni,paint}){if(KE)return KE;const W0=[],T0=[],N=28,BZ='#f1f2ee',LC='#21407a',KR='#c0262a',MV='#3d9bd3',MK='#2a7fb8',CR='#c9cfd2',FY=.1;
  const pt=(s,t,y)=>{const u=clamp((y-s.k)/(s.Y-s.k)),q=t*2-1;return[s.b*Math.pow(Math.sin(Math.PI/2*Math.pow(u,.62)),.9)*(.9+.1*u),y,s.z+Math.sign(q)*Math.pow(Math.abs(q),6)*(y+.3)*.28]};
  // dış: beyaz, küpeşte altında dalgalı lacivert ve kırmızı çizgi
  const st=[],inn=[],cap=[],dk=[];for(let i=0;i<=N;i++){const t=i/N,s=S(t),h=s.Y-s.k,d=Math.sin(t*19)*.022,y=[0,.16,.34,.52].map(k=>s.k+h*k).concat([s.Y-.25+d,s.Y-.25+d,s.Y-.17+d*.6,s.Y-.17+d*.6,s.Y-.135+d*.4,s.Y-.135+d*.4,s.Y]);for(let j=1;j<y.length;j++)y[j]=Math.max(y[j],y[j-1]);st.push(y.map(v=>pt(s,t,v)));
    const top=pt(s,t,s.Y),f=Math.max(FY,s.k+.05),q=pt(s,t,Math.min(s.Y-.02,f)),c=p=>[Math.max(0,p[0]-.045),p[1],p[2]];inn.push([c(q),c(pt(s,t,lerp(q[1],s.Y,.5))),c(top)]);dk.push([[0,q[1],q[2]],c(q)]);cap.push([[Math.max(0,top[0]-.085),top[1]-.02,top[2]],[Math.max(0,top[0]-.085),top[1]+.025,top[2]],[top[0]+.03,top[1]+.025,top[2]],[top[0]+.03,top[1]-.03,top[2]],[Math.max(0,top[0]-.005),top[1]-.04,top[2]]])}
  W0.push(skin(st,[BZ,BZ,BZ,BZ,null,LC,null,KR,null,BZ],{cr:1}),skin(inn,[MV,MV],{in:1,cr:1}),skin(cap,[MK,MK,MK,MK],{cr:.35}));
  const duz=g=>{const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g};T0.push(duz(skin(dk,[MK])));
  const ic=(z,y)=>{const s=en(z),t=clamp((z/3.66+1)/2);return Math.max(.02,pt(s,t,y)[0]-.05)};
  // kaburgalar
  for(let i=0;i<13;i++){const z=-2.9+i*.48;for(const s of[-1,1]){let o=null;for(const k of[.14,.3,.5,.72,.96]){const Y=en(z).Y,y=lerp(FY,Y,k)-.02,p=[s*(ic(z,y)-.005),y,z];if(o)T0.push(rodG(o,p,.017,MK));o=p}}}
  // bölmeler: kasalar, balık ambarı, oturak, konsol, ağ
  const bol=(z,h)=>{const n=8,P=[];for(let i=0;i<n;i++){const y0=lerp(FY,h,i/n),y1=lerp(FY,h,(i+1)/n),a=ic(z,y0)+.02,b=ic(z,y1)+.02;for(const[q,e]of[[z+.018,0],[z-.018,1]]){const v=[[-a,y0,q],[a,y0,q],[b,y1,q],[-b,y1,q]];P.push(...(e?[v[0],v[2],v[1],v[0],v[3],v[2]]:[v[0],v[1],v[2],v[0],v[2],v[3]]).flat())}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();W0.push(ni(paint(g,MV)),bx(ic(z,h)*2+.03,.035,.06,0,h+.01,z,MK))};
  bol(-1.82,.4);bol(-.9,.44);bol(.92,.5);
  for(const[z,w]of[[-2.74,.32],[.6,.28]])if(w)W0.push(bx(ic(z,.48)*2+.02,.045,w,0,.485,z,MV),bx(.5,.38,.24,0,.28,z,MK));
  // ön ve arka küçük güverte, baş ve kıç dikmesi
  for(const q of[1,-1]){const f=[];for(let i=0;i<=6;i++){const t=q>0?lerp(.9,.995,i/6):lerp(.005,.07,i/6),s=S(t),p=pt(s,t,s.Y-.015);f.push([[0,p[1]+.03,p[2]],[Math.max(0,p[0]-.03),p[1],p[2]]])}T0.push(duz(skin(f,[MV])))}
  T0.push(rodG([0,.98,3.86],[0,1.3,4.14],.038,'#a8703c'),rodG([-.13,1.1,3.72],[.13,1.1,3.72],.022,'#a8703c'),rodG([0,.84,-3.7],[0,1.0,-3.86],.034,'#a8703c'));
  // içten takma turuncu dizel: tek silindir, hava soğutmalı, depo üstte; vites kutusu, şaft, kıçta pervane
  const TR='#e8611a',TK='#b9480f',DM='#3b3e41',AL='#9da2a5',mz=-1.34,Y=FY,R=(a,b,r,c)=>T0.push(rodG(a,b,r,c)),B=(w,h,d,x,y,z,c,r)=>T0.push(bx(w,h,d,x,Y+y,mz+z,c,r)),C=(r0,r1,l,x,y,z,c,r,n=20)=>T0.push(cy(r0,r1,l,x,Y+y,mz+z,c,r,n)),Zx=[Math.PI/2,0,0],Xx=[0,0,Math.PI/2],MS=.64,m0=T0.length;
  for(const q of[-1,1]){B(.06,.08,.84,q*.17,.05,-.02,'#6b7075');for(const z of[-.2,.16])C(.016,.016,.05,q*.17,.11,z,AL)}
  B(.34,.2,.34,0,.19,0,TR);B(.28,.06,.3,0,.315,0,TR);C(.15,.15,.05,0,.21,-.19,TR,Zx,26);C(.1,.1,.03,-.18,.2,0,TK,Xx);for(let i=0;i<6;i++){const a=i*TAU/6;C(.01,.01,.06,Math.cos(a)*.128,.21+Math.sin(a)*.128,-.2,AL,Zx,8)}
  C(.1,.1,.26,0,.46,0,DM);for(let i=0;i<9;i++)B(.27-(i%2)*.006,.011,.27,0,.35+i*.027,0,i%2?'#4a4d50':'#55585b');B(.26,.07,.25,0,.62,0,TR);for(let i=0;i<4;i++)B(.265,.01,.255,0,.595+i*.017,0,TK);B(.16,.06,.18,.02,.68,-.01,AL);for(const z of[-.06,.05])C(.012,.012,.02,.02,.72,z,DM);
  // volan, fan muhafazası, üfleme kanalı
  C(.205,.205,.12,0,.26,.24,TR,Zx,32);C(.17,.205,.03,0,.26,.315,TK,Zx,32);B(.27,.34,.1,0,.45,.2,TR);B(.3,.3,.03,0,.47,.145,TK);
  // depo ve kapağı, yakıt hortumu, hava filtresi, susturucu, egzoz
  {const g=new T.CapsuleGeometry(.09,.17,8,20).rotateZ(Math.PI/2).scale(1,.78,1.08);T0.push(ni(paint(g.translate(0,Y+.81,mz+.05),TR)))}for(const q of[-1,1])B(.02,.08,.17,q*.1,.755,.05,DM);C(.026,.03,.025,.06,.887,.05,'#17181a');C(.01,.01,.015,.06,.905,.05,AL);R([-.14,Y+.78,mz+.02],[-.2,Y+.5,mz-.02],.008,'#1a1b1d');R([-.2,Y+.5,mz-.02],[-.13,Y+.32,mz-.1],.008,'#1a1b1d');
  C(.058,.058,.12,.235,.6,-.03,'#1d1f22');C(.064,.064,.016,.235,.665,-.03,TR);C(.064,.064,.016,.235,.535,-.03,TR);C(.013,.013,.03,.235,.685,-.03,AL);R([.12,Y+.62,mz-.03],[.2,Y+.62,mz-.03],.03,AL);
  R([-.12,Y+.62,mz-.04],[-.27,Y+.62,mz-.04],.026,'#7a4a34');C(.058,.058,.26,-.29,.66,-.04,'#6d5346');R([-.29,Y+.79,mz-.04],[-.29,Y+1.16,mz-.04],.02,'#8a6a58');R([-.29,Y+1.16,mz-.04],[-.38,Y+1.24,mz-.06],.02,'#8a6a58');
  // enjektör borusu, gaz kolu, yağ çubuğu
  R([.17,Y+.27,mz+.08],[.19,Y+.5,mz+.1],.007,AL);R([.19,Y+.5,mz+.1],[.08,Y+.68,mz+.06],.007,AL);R([.17,Y+.24,mz-.1],[.26,Y+.34,mz-.16],.008,AL);T0.push(sp(.02,.26,Y+.35,mz-.16,'#d8b21c'));
  // vites kutusu, kolu; şaft ve yatağı
  B(.22,.22,.2,0,.2,-.32,'#5f6f66');C(.085,.1,.05,0,.2,-.235,'#5f6f66',Zx);C(.05,.05,.05,0,.15,-.45,AL,Zx);R([.11,Y+.24,mz-.32],[.19,Y+.62,mz-.42],.011,AL);T0.push(sp(.03,.19,Y+.64,mz-.425,'#17181a'));for(let i=m0;i<T0.length;i++)T0[i].translate(0,-Y,-mz).scale(MS,MS,MS).translate(0,Y,mz);R([0,Y+.11,mz-.33],[0,-.02,-2.5],.017,AL);R([0,-.02,-2.5],[0,-.21,-3.66],.017,AL);R([0,-.06,-2.75],[0,-.19,-3.5],.036,MK);
  // dümen boğazı
  for(const y of[.28,.62])T0.push(bx(.07,.045,.16,0,y,-3.93,'#3a3d40'));
  // balık kasaları (mavi ve siyah delikli plastik)
  const kas=(x,y,z,c,r)=>{const w=.5,d=.36,h=.2,q=[bx(w,.02,d,0,.01,0,c)];for(const s of[-1,1]){q.push(bx(w,.045,.016,0,h-.02,s*d/2,c),bx(.016,.045,d,s*w/2,h-.02,0,c),bx(w,.03,.014,0,.1,s*d/2,c),bx(.014,.03,d,s*w/2,.1,0,c));for(let i=0;i<9;i++)q.push(bx(.018,h-.02,.012,-w/2+i*w/8,h/2,s*d/2,c));for(let i=0;i<7;i++)q.push(bx(.012,h-.02,.018,s*w/2,h/2,-d/2+i*d/6,c))}const g=mergeGeometries(q);g.rotateY(r);g.translate(x,y,z);T0.push(g)};
  kas(-.3,FY+.01,-.66,'#2f6fb4',.03);kas(-.3,FY+.215,-.66,'#2f6fb4',-.03);kas(-.29,FY+.42,-.66,'#23272b',.05);
  // kırmızı kürekler küpeştede
  const kur=(s,z,y)=>{T0.push(rodG([s*(ic(-1.3,.5)+.03),y,-1.5+z],[s*(ic(1.1,.55)+.03),y+.05,1.5+z],.021,KR));const e=bx(.05,.16,.62,s*(ic(1.6,.55)-.02),y+.07,1.72+z,KR,[0,-s*.2,0]);T0.push(e)};kur(1,.1,.66);kur(-1,0,.66);
  // ağ yığını: bordo-haki topak, beyaz mantarlar, halat kıvrımları
  const nt=new T.SphereGeometry(1,34,18,0,TAU,0,Math.PI/2);{const p=nt.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+Math.sin(x*9+z*4)*.07+Math.sin(z*13-x*6)*.06;p.setXYZ(i,x*.56*k*(1-.42*clamp(z)),y*.56*(1+Math.sin(x*11+z*3)*.1+Math.sin(z*9)*.1),z*.9*k)}nt.translate(0,FY+.03,2.06);nt.computeVertexNormals()}
  const F0=[];let sd=5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,yz=(a,r)=>{const x=Math.cos(a)*r,z=Math.sin(a)*r,y=Math.sqrt(Math.max(0,1-r*r));return[x*.55*(1-.42*clamp(z)),FY+.06+y*.57,2.06+z*.9]};for(let i=0;i<34;i++){const[x,y,z]=yz(rn()*TAU,Math.sqrt(rn())*.82);F0.push(sp(.032,x,y+.005,z,rn()<.8?'#efeee6':'#d9762a',[1,.8,1.3]))}
  for(let i=0;i<7;i++){const a0=rn()*TAU,r0=.2+rn()*.4,c=['#d8c98a','#8c2436','#cfcabb'][i%3];let o=null;for(let j=0;j<=9;j++){const a=a0+j*.42,[x,y,z]=yz(a,clamp(r0+Math.sin(j*1.3+i)*.16,.05,.9));const q=[x,y+.02,z];if(o)F0.push(rodG(o,q,.009,c));o=q}}
  // bayrak direği, çapa, kova
  T0.push(rodG([0,.95,3.5],[0,1.86,3.5],.014,CR),cy(.1,.08,.2,.46,FY+.11,-2.2,'#2f7fc0'),rodG([.2,.97,3.28],[.08,.99,3.72],.016,'#6a6e72'),rodG([.12,.97,3.3],[.3,.98,3.36],.014,'#6a6e72'));
  // dönen parçalar: volan kasnağı, pervane; yeke ve dümen palası
  const vl=mergeGeometries([cy(.15,.15,.02,0,0,0,'#2b2e31',Zx,26),cy(.075,.075,.045,0,0,.03,'#c9cfd2',Zx),...[0,1,2,3,4,5].map(i=>bx(.022,.12,.01,Math.sin(i*TAU/6)*.1,Math.cos(i*TAU/6)*.1,.014,TR,[0,0,-i*TAU/6]))]);
  const pv=mergeGeometries([cy(.032,.026,.1,0,0,0,'#c8973a',Zx),...[0,1,2].map(i=>{const g=new T.SphereGeometry(1,12,8).scale(.055,.085,.008);g.rotateY(.55).translate(0,.1,0).rotateZ(i*TAU/3);return ni(paint(g,'#d2a247'))})]);
  const dm=mergeGeometries([cy(.022,.022,1.35,0,.4,0,'#4a4d50'),bx(.035,.62,.3,0,-.16,-.15,'#a8703c'),bx(.04,.04,.31,0,.15,-.15,'#4a4d50'),bx(.06,.09,.12,0,1.03,.02,'#4a4d50'),rodG([0,1.04,0],[0,1.02,.7],.023,'#a8703c'),sp(.023,0,1.02,.7,'#a8703c'),rodG([0,1.02,.7],[.13,.84,1.56],.02,'#a8703c'),rodG([.107,.872,1.41],[.136,.832,1.6],.025,'#1d1f22')]);
  const bu=g=>g.scale(KSX,KSY,KSX),W=bu(mergeGeometries(W0)),TT=bu(mergeGeometries(T0));bu(nt);const nf=bu(mergeGeometries(F0));bu(dm);const q=(x,y,z)=>[x*KSX,y*KSY,z*KSX];
  return KE={wood:W,trim:TT,net:nt,nf,vl,pv,dm,ms:MS*1.15,vy:q(0,Y+.26*MS,mz+.335*MS),py:q(0,-.215,-3.7),dy:q(0,0,-4.0),eg:q(-.38*MS,Y+1.26*MS,mz-.06*MS)}}
