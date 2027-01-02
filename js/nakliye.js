// Nakliye: yolda çalışan dört tır, tuz yükleme bandı, ilçe sınırındaki demir kapılar ve tüneller
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {U,patch,canvasTex,clamp,damp,adiff} from './util.js';import {height,solid,lamps,nodes,edges,HW,AYOL,AKX,AKZ} from './world.js';import {Car,cars,Traffic} from './cars.js';import {teker} from './agir.js';import {Kit} from './yasam.js';import {govde} from './tir.js';
const PI=Math.PI,R0=Math.random,PIM=6.2,TEK=-1.95,B0=-2.75,B1=6.95,KZ=640,TZ=712;
let G,H,W=[],KP=[],terk=[],BN=null,bT=0;export const sayac={giren:0,cikan:0};
const M=(o={})=>patch(new T.MeshStandardMaterial({roughness:.7,...o}));
// ---------- yol uçları ----------
const bul=(x,z)=>nodes.findIndex(n=>n.x==x&&n.z==z),dug=(x,z,w)=>nodes.push({x,z,w,e:[]})-1;
const kenar=(a,b,w,o={})=>{const A=nodes[a],B=nodes[b],l=Math.hypot(B.x-A.x,B.z-A.z);return{a,b,w,l,dx:(B.x-A.x)/l,dz:(B.z-A.z)/l,...o}};
const OZ=new Map(),anh=(a,b)=>a<b?a+'_'+b:b+'_'+a,ken=(a,b)=>OZ.get(anh(a,b))||nodes[a].e.find(e=>e.a==b||e.b==b);
function sinirKur(sc,yon,ad,alt,X=HW,Z0=yon*KZ,son=[HW,yon*660]){const g=new T.Group(),d='#23282c',y=height(X,Z0);g.position.set(X,y,Z0);g.rotation.y=yon<0?0:PI;sc.add(g);
  // demir çit
  const k=new Kit();for(const q of[-1,1]){for(let x=9.4;x<42;x+=.34)k.b(.045,2.3,.045,d,q*x,1.45,0).k(0,.05,.16,'#c9a23a',q*x,2.68,0);for(const h of[.42,1.5,2.42])k.b(32.6,.07,.07,d,q*25.7,h,0);for(let x=9.2;x<43;x+=4.1)k.b(.46,2.9,.46,'#b9ad98',q*x,1.45,0).b(.6,.14,.6,'#8c8272',q*x,2.95,0);k.b(33.4,.36,.3,'#a59a86',q*25.7,.18,0);
    k.b(.42,8.9,.42,'#4a5258',q*9.9,4.45,.7).b(1.1,.5,1.1,'#8c8272',q*9.9,.25,.7)}
  for(const h of[6.15,8.75])k.b(20.2,.24,.3,'#4a5258',0,h,.7);for(let i=0;i<9;i++)k.b(.12,2.6,.16,'#4a5258',-8.8+i*2.2,7.45,.62);k.b(18.4,.05,.24,'#5d6266',0,.07,-.32);
  // yol devamı ve çizgiler
  const L=TZ+16-KZ-19;k.b(16,.05,L,'#625d58',0,.03,-19-L/2);for(const x of[-7.6,-.16,.16,7.6])k.b(.14,.02,L,'#e9e4d6',x,.066,-19-L/2);for(const x of[-3.9,3.9])for(let z=22;z<L+16;z+=7)k.b(.14,.02,3,'#e9e4d6',x,.066,-z);
  for(const q of[-1,1]){k.b(.08,.3,L-14,'#aeb4b8',q*8.6,.68,-12-L/2);for(let z=20;z<L+2;z+=4)k.b(.1,.7,.1,'#8a9094',q*8.6,.35,-z)}g.add(k.mesh({roughness:.6,metalness:.2}));
  const tx=canvasTex(1536,230,c=>{c.fillStyle='#1c5fae';c.fillRect(0,0,1536,230);c.strokeStyle='#fff';c.lineWidth=10;c.strokeRect(12,12,1512,206);c.fillStyle='#fff';c.textAlign='center';c.font='800 104px "Barlow Condensed",Arial';c.fillText(ad,768,112);c.fillStyle='#ffd23a';c.font='800 74px "Barlow Condensed",Arial';c.fillText('YAKINDA GELECEK · '+alt,768,192)}),tm=M({map:tx,emissive:'#fff',emissiveMap:tx,emissiveIntensity:.05}),t=new T.Mesh(new T.PlaneGeometry(16.4,2.46),tm);t.position.set(0,7.45,.88);g.add(t);
  // sürgülü kapı
  const kap=[-1,1].map(q=>{const a=new Kit();for(let x=.2;x<8.7;x+=.34)a.b(.05,2.1,.05,'#1d2226',q*x,1.35,0);for(const h of[.3,1.3,2.42])a.b(8.7,.1,.09,'#1d2226',q*4.4,h,0);for(const x of[.1,4.4,8.7])a.b(.11,2.2,.11,'#1d2226',q*x,1.35,0);for(let i=0;i<6;i++)a.b(1.42,.24,.03,i%2?'#f4f0e6':'#c5281c',q*(.85+i*1.44),1.72,.07);const m=a.mesh({metalness:.4,roughness:.5});m.position.z=-.32;g.add(m);return m});
  // tünel: iki gözlü taş portal, üstü toprak tepe, içi karanlık
  const te=x=>Math.max(0,9.6*(1-T.MathUtils.smoothstep(Math.abs(x),13,34))),s=new T.Shape();s.moveTo(-34,-1);for(let x=-34;x<=34;x+=2)s.lineTo(x,te(x)+.7);s.lineTo(34,-1);for(const q of[-1,1]){const h=new T.Path();h.moveTo(q*4.6-4,-.9);h.lineTo(q*4.6-4,2.7);h.absarc(q*4.6,2.7,4,PI,0,true);h.lineTo(q*4.6+4,-.9);h.closePath();s.holes.push(h)}
  const Z=-(TZ-KZ),p=new T.Mesh(new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:18}),M({color:'#a89a84',roughness:.92,map:canvasTex(256,256,c=>{c.fillStyle='#fff';c.fillRect(0,0,256,256);c.strokeStyle='rgba(60,45,30,.5)';c.lineWidth=3;for(let j=0;j<8;j++)for(let i=-1;i<4;i++){c.fillStyle='rgba(90,70,50,'+(((i*7+j*5)%9+9)%9)/45+')';c.fillRect(i*64+(j%2)*32,j*32,64,32);c.strokeRect(i*64+(j%2)*32,j*32,64,32)}})}));p.material.map.wrapS=p.material.map.wrapT=T.RepeatWrapping;p.material.map.repeat.set(.18,.18);p.position.z=Z-1;p.castShadow=p.receiveShadow=true;g.add(p);
  const kk=new Kit();for(const q of[-1,1])for(let i=0;i<=12;i++){const a=i/12*PI;kk.b(.5,.86,.35,i==6?'#d8ccb4':'#8a7d68',q*4.6+Math.cos(a)*4.3,2.7+Math.sin(a)*4.3,Z+.1,0,0,a-PI/2)}for(const q of[-1,1])kk.b(.24,.24,.1,'#ffd23a',q*8.95,3.2,Z+.1);g.add(kk.mesh());
  const tg=new T.PlaneGeometry(68,60,34,20).rotateX(-PI/2),tp=tg.attributes.position,tc=new Float32Array(tp.count*3);for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i)-30,h=te(x)*(1-T.MathUtils.smoothstep(-z,22,58));tp.setY(i,h+(h>.5&&z<-1?.5*Math.sin(x*.9+z*.4)*Math.sin(z*.7):0)-(h<.1?.6:0));tp.setZ(i,z);const u=.86+.14*Math.sin(x*2.1+z*1.3)*Math.sin(z*1.9);tc.set([.52*u,.4*u,.2*u],i*3)}tg.setAttribute('color',new T.BufferAttribute(tc,3));tg.computeVertexNormals();const tm2=new T.Mesh(tg,M({vertexColors:true,roughness:1}));tm2.position.z=Z-.9;tm2.receiveShadow=true;g.add(tm2);
  const kr=new T.MeshBasicMaterial({color:'#050608',fog:false}),ks=new T.MeshBasicMaterial({color:'#050608',transparent:true,opacity:.3,depthWrite:false,fog:false}),pn=new T.PlaneGeometry(18,8.2);for(let i=0;i<4;i++){const m=new T.Mesh(pn,ks);m.position.set(0,3.4,Z-1.3-i*1.6);g.add(m)}const ar=new T.Mesh(pn,kr);ar.position.set(0,3.4,Z-8.4);g.add(ar);
  for(const q of[-1,1])lamps.push(new T.Vector3(X+q*8,y+6,Z0-yon*3));lamps.push(new T.Vector3(X,y+7,Z0+yon*68));
  solid(X,Z0,43,.5,0,y+4);solid(X,Z0+yon*101,34,29,0,y+9);
  const u=bul(...son),n=dug(X,Z0+yon*108,16),e=kenar(u,n,16,{son:1});nodes[n].son=1;nodes[u].e.push(e);nodes[n].e.push(e);edges.push(e);Traffic.uc.push(n);KP.push({x:X,z:Z0,kap,a:0,tm,ad:ad=='ANKARA YOLU'?'Ankara yolu':ad=='KULU YOLU'?'Kulu yolu':'Aksaray yolu'});return n}
// ---------- tuz tarafı: dönüş halkası, bant ----------
let YK;
function tuzKur(sc){const p=[[-326,-2],[-336,-24],[-336,-92],[-328,-118],[-310,-118],[-300,-96]].map(([x,z])=>dug(x,z,4)),n=bul(-300,0),o=[n,...p,n];for(let i=1;i<o.length;i++)OZ.set(anh(o[i-1],o[i]),kenar(o[i-1],o[i],5));YK=p[2];
  const k=new Kit(),y=height(-345,-84),X=-336,Z=-81;const g=new T.PlaneGeometry(15,14,18,18).rotateX(-PI/2),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),r=Math.min(1,Math.hypot(x/7.4,z/6.9));q.setY(i,3.6*(1-r)**.85*(1+.1*Math.sin(x*3+z*2))-.04)}g.computeVertexNormals();const h=new T.Mesh(g,M({color:'#f6f3ef',roughness:.85}));h.position.set(-355,y,Z);h.castShadow=h.receiveShadow=true;sc.add(h);solid(-355,Z,4.6,4.2,0,y+2);
  // bant: eğik taşıyıcı, bacaklar, huni
  const x0=-351,x1=X-.3,L=Math.hypot(x1-x0,4),a=Math.atan2(4,x1-x0),mx=(x0+x1)/2;k.b(L,.2,1,'#e8a81c',mx,y+2.9,Z,0,0,a).b(L,.06,.8,'#1d1d1f',mx,y+3.03,Z,0,0,a);for(const s of[-1,1]){k.b(L,.26,.07,'#c88a14',mx,y+3.1,Z+s*.5,0,0,a);for(const[x,hh]of[[-347,2],[-342.6,3.1]])k.b(.12,hh,.12,'#4a4e52',x,y+hh/2,Z+s*.55)}k.k(.55,.2,.7,'#c88a14',x1+.1,y+4.6,Z).k(1.1,.5,1,'#e8a81c',x0,y+1.4,Z).b(1.4,1.5,1.4,'#5d6266',-343,y+.75,Z+2.4).b(.5,.4,.05,'#1ee06a',-343,y+1,Z+3.12);
  k.b(4.4,1,.1,'#17365c',-343,y+3.6,Z+5).c(.06,3.4,'#4a4e52',-344.8,y+1.7,Z+4.95).c(.06,3.4,'#4a4e52',-341.2,y+1.7,Z+4.95);sc.add(k.mesh());const t=new T.Mesh(new T.PlaneGeometry(4.2,.86),M({map:canvasTex(512,104,c=>{c.fillStyle='#17365c';c.fillRect(0,0,512,104);c.fillStyle='#f2c24a';c.textAlign='center';c.font='800 58px "Barlow Condensed",Arial';c.fillText('BANTLA TUZ DOLUM',256,72)})}));t.position.set(-343,y+3.6,Z+5.06);sc.add(t);solid(-344,Z,7,.7,0,y+2.4);solid(-343,Z+2.4,.7,.7,0,y+1.6);lamps.push(new T.Vector3(-341,y+6,Z+3));BN={x:x1+.1,y:y+4.2,z:Z}}
// ---------- römorklar ----------
let tkG,tkM,lbM;
function romork(tip,renk){const g=new T.Group(),k=new Kit(),d='#1d1f22',C=(B0+B1)/2,L=B1-B0;for(const q of[-1,1]){k.b(.11,.3,9.4,d,q*.45,.98,2).b(.1,.62,.1,'#6a7075',q*.8,.72,4.6).b(.06,.34,3.2,'#c8322a',q*1.2,.72,2.6).b(.42,.44,.03,'#101112',q*.98,.42,-2.15).b(.4,.1,4.2,d,q*1.02,1.1,0);for(let i=0;i<4;i++)k.b(.05,.06,.1,'#ff9a2a',q*1.24,1.1,-1.6+i*2.3)}for(const z of[-1.32,0,1.32])k.b(1.9,.16,.16,d,0,.5,z);k.b(2.3,.14,.1,'#d9d5ca',0,.62,B0+.03).k(.46,.46,.07,'#3a3d40',0,1.12,PIM);for(let i=0;i<8;i++)k.b(.145,.142,.104,i%2?'#c8322a':'#f2f0ea',-1+i*.287,.62,B0+.028);
  let yuk=null;if(tip=='tuz'){for(const q of[-1,1]){k.b(.07,1.5,L,renk,q*1.23,2.12,C).b(.13,.12,L,'#e8eaec',q*1.24,2.88,C);for(let i=0;i<11;i++)k.b(.07,1.5,.09,'#7f888e',q*1.29,2.1,B0+.2+i*.93)}k.b(2.46,.08,L,renk,0,1.36,C).b(2.46,1.5,.07,renk,0,2.12,B0+.03).b(2.46,1.8,.07,renk,0,2.26,B1);const y=new T.PlaneGeometry(2.36,L-.14,8,20).rotateX(-PI/2),p=y.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/1.18,z=p.getZ(i)/L*2;p.setY(i,.42*(1-x*x)*(1-z**6)*(.85+.15*Math.cos(z*9)))}y.computeVertexNormals();yuk=new T.Mesh(y,M({color:'#f6f3ef',roughness:.85}));yuk.position.set(0,2.7,C);g.add(yuk)}
  else if(tip=='tanker'){k.ek(new T.CylinderGeometry(1.16,1.16,L-1,28).rotateX(PI/2),renk,0,2.36,C);for(const e of[-1,1])k.ek(new T.SphereGeometry(1.16,28,10,0,PI*2,0,PI/2).scale(1,.4,1).rotateX(e*PI/2),renk,0,2.36,C+e*(L-1)/2);for(let i=0;i<5;i++)k.ek(new T.TorusGeometry(1.17,.035,6,30),'#8a9094',0,2.36,B0+1+i*1.93);for(let i=0;i<3;i++)k.k(.26,.26,.16,'#8a9094',0,3.58,.2+i*2);k.b(.5,.04,L-1.4,'#3a3d40',0,3.55,C);for(const q of[-1,1])k.b(.04,.04,L-1.6,'#c9ced2',q*.5,3.86,C).b(.12,.16,L-1,'#c8322a',q*1.13,1.75,C);for(let i=0;i<8;i++)k.b(.44,.035,.035,'#c9ced2',0,1.3+i*.28,B0+.1)}
  else{k.b(2.46,2.62,L-.1,renk,0,2.5,C).b(2.52,.12,L,'#e8eaec',0,3.86,C).b(2.52,.2,L,'#d9d5ca',0,1.26,C);for(const q of[-1,1])for(let i=0;i<12;i++)k.b(.03,2.44,.05,'#17243a',q*1.24,2.52,B0+.4+i*.8);k.b(2.4,2.5,.06,'#dfe2e4',0,2.5,B0+.02).b(.04,2.5,.08,'#3a3d40',0,2.5,B0-.02);for(const q of[-.5,.5])k.c(.025,2.4,'#6a7075',q,2.5,B0-.05)}
  g.add(k.mesh({roughness:tip=='tanker'?.28:.55,metalness:tip=='tanker'?.55:.15}));
  const ya={tuz:'BOZKIR TUZ NAKLİYAT',branda:'KOÇHİSAR LOJİSTİK',tanker:'YANICI MADDE'}[tip],ym=M({transparent:true,polygonOffset:true,polygonOffsetFactor:-3,map:canvasTex(1024,128,c=>{c.clearRect(0,0,1024,128);c.textAlign='center';c.fillStyle=tip=='branda'?'#f4efe2':tip=='tanker'?'#a3141a':'#17365c';c.font='800 92px "Barlow Condensed",Arial';c.fillText(ya,512,96)})});
  const yg=mergeGeometries([-1,1].map(q=>new T.PlaneGeometry(tip=='branda'?7:5,tip=='branda'?.88:.62).rotateY(q*PI/2).translate(q*(tip=='tuz'?1.335:tip=='branda'?1.265:1.2),tip=='tanker'?2.36:tip=='branda'?2.7:2.2,C)));g.add(new T.Mesh(yg,ym));
  lbM??=M({color:'#8c0f12',emissive:'#ff1408',emissiveIntensity:.4});const lk=new Kit();for(const q of[-1,1])lk.b(.34,.13,.04,'#fff',q*.88,.86,B0-.03);g.add(new T.Mesh(lk.mesh().geometry,lbM));
  tkG??=mergeGeometries([-1,1].map(q=>teker(.5,.38,'kamyon').clone().translate(q*1.02,0,0)));tkM??=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.2}));const w=[-1.32,0,1.32].map(z=>{const m=new T.Mesh(tkG,tkM);m.position.set(0,.5,z);m.castShadow=true;g.add(m);return m});g.visible=false;G.scene.add(g);return{g,w,yuk,x:0,z:0,a:0,v:0,ang:0}}
const dizgi=(q,c)=>{q.a=c.a;const x=c.x+Math.sin(c.a)*TEK,z=c.z+Math.cos(c.a)*TEK;q.x=x-Math.sin(q.a)*PIM;q.z=z-Math.cos(q.a)*PIM};
function koy(q,y1){const y=height(q.x,q.z)+.04;q.g.position.set(q.x,y,q.z);q.g.rotation.set(-Math.atan2(y1-y,PIM),q.a,0,'YXZ');for(const w of q.w)w.rotation.x+=q.v/.5}
function izle(q,c){const x=c.x+Math.sin(c.a)*TEK,z=c.z+Math.cos(c.a)*TEK,a=c.a+clamp(adiff(c.a,Math.atan2(x-q.x,z-q.z)),-1.4,1.4),ox=q.x,oz=q.z;q.a=a;q.x=x-Math.sin(a)*PIM;q.z=z-Math.cos(a)*PIM;q.v=((q.x-ox)*Math.sin(a)+(q.z-oz)*Math.cos(a));koy(q,c.y)}
// ---------- tırlar ----------
class Tir{constructor(rota,q,o){Object.assign(this,{R:rota,q,i:0,m:0,bek:0,car:null,yuk:0,...o});this.yer()}
  get e(){return ken(this.R[this.i],this.R[this.i+1])}
  oz(e){return OZ.has(anh(e.a,e.b))}serit(e){return e.w>12?5.7:this.oz(e)?0:e.w*.25}hiz(e){return e.w>12?15.5:this.oz(e)?5.5:8.2}
  yer(){const e=this.e,A=nodes[this.R[this.i]],s=e.a==this.R[this.i]?1:-1,l=this.serit(e);this.dx=e.dx*s;this.dz=e.dz*s;this.x=A.x+this.dx*this.m-this.dz*l;this.z=A.z+this.dz*this.m+this.dx*l}
  // bir sonraki bacak; false: tünele girdi, bir süre sonra aynı tünelden döner
  sonra(){this.i++;this.m=0;if(this.i>=this.R.length-1){sayac.giren++;this.R=this.R.slice().reverse();if(this.tuz)this.R=this.ters(this.R);this.i=0;this.yuk=0;this.bek=8+R0()*18;return false}return true}
  // tuz halkası hep aynı yönde dönülür
  ters(R){const a=R.indexOf(this.tuz[0]),b=R.lastIndexOf(this.tuz[0]);return[...R.slice(0,a),...this.tuz,...R.slice(b+1)]}
  ileri(c){if(!this.sonra()){this.kapat();c.remove();return}const e=this.e;c.pe=c.e;c.e=e;c.to=this.R[this.i+1];c.lane=this.serit(e);c.tv=this.hiz(e);this.yer()}
  kapat(){this.car=null;this.q.g.visible=false}
  ac(){const e=this.e,c=new Car(G.scene,'tir',this.x,this.z,Math.atan2(this.dx,this.dz),{mode:'traffic',color:this.renk});Object.assign(c,{e,to:this.R[this.i+1],lane:this.serit(e),tv:this.hiz(e),v:this.hiz(e)*.8,rota:this});c.setDriver(this.kim);this.car=c;dizgi(this.q,c);izle(this.q,c);this.q.g.visible=true;if(this.i==0&&this.m<10)sayac.cikan++}
  tick(dt,P,ic){const q=this.q;if(q.yuk){q.yuk.visible=this.yuk>.02;q.yuk.position.y=1.5+1.2*this.yuk}
    const dol=this.R[this.i+1]===YK&&this.yuk<1;
    if(this.car){const c=this.car;if(!cars.includes(c)){this.kapat();this.yer();return}
      if(c.mode!='traffic'){// çalındı: römork olduğu yerde kalır, şirket bir süre sonra yeni tır çıkarır
        const g=q.g.clone();G.scene.add(g);terk.push({g,x:q.x,z:q.z,a:q.a,ang:0});this.kapat();this.i=0;this.m=0;this.yuk=0;this.bek=90;c.rota=null;this.yer();return}
      const A=nodes[this.R[this.i]];this.m=clamp((c.x-A.x)*this.dx+(c.z-A.z)*this.dz,0,this.e.l);this.x=c.x;this.z=c.z;c.dur=0;
      if(dol&&this.e.l-this.m<4.6){c.dur=1;if(c.v<.2&&!ic){this.yuk=Math.min(1,this.yuk+dt/16);if(Math.hypot(P.x-BN.x,P.z-BN.z)<90)for(let i=0;i<3;i++)G.fx.add(BN.x+(R0()-.5)*.3,BN.y,BN.z+(R0()-.5)*.4,0,-1.5,0,.55,.24,1,[.95,.94,.92],.6,5)}}
      if(ic)return;izle(q,c);if(Math.hypot(P.x-q.x,P.z-q.z)<60)govde(q,c);const S=Math.sin(q.a),C=Math.cos(q.a);for(const t of[-1.5,1.5,4.5])Traffic.ek.push([q.x+S*t,q.z+C*t]);return}
    if(this.bek>0){this.bek-=dt;return}const e=this.e;
    if(dol&&e.l-this.m<5)this.yuk=Math.min(1,this.yuk+dt/16);else{this.m+=this.hiz(e)*.85*dt;if(this.m>=e.l-nodes[this.R[this.i+1]].w/2&&!this.sonra())return}this.yer();
    if(ic)return;const d=Math.hypot(this.x-P.x,this.z-P.z),sh=Math.abs(P.x)<215&&Math.abs(P.z)<215,tun=this.i==0&&this.m<10;if(d>(sh?165:tun?262:245)||!tun&&(d<(sh?70:110)||this.m<17||this.e.l-this.m<14))return;if(cars.some(c=>Math.hypot(c.x-this.x,c.z-this.z)<14||Math.hypot(c.x-this.x+this.dx*9,c.z-this.z+this.dz*9)<6))return;this.ac()}}
export const tirlar=()=>W;
export function initNakliye(g,ctx){G=g;H=ctx.H;const sc=ctx.scene,A=sinirKur(sc,-1,'ANKARA YOLU','148 km',AKX,AKZ,AYOL[AYOL.length-1]),K=sinirKur(sc,1,'AKSARAY YOLU','76 km');tuzKur(sc);sinirKur(sc,-1,'KULU YOLU','58 km');
  // yol devamında ot bitmesin
  {const t=g.world?.cim,d=t?.image;if(d){for(const s of[-1,1])for(let z=656;z<=745;z+=1.5)for(let x=HW-10;x<=HW+10;x+=1.5)d.data[(((s*z+900)/1800*d.height|0)*d.width+((x+900)/1800*d.width|0))*4]=0;for(let z=748;z<=838;z+=1.5)for(let x=AKX-10;x<=AKX+10;x+=1.5)d.data[(((900-z)/1800*d.height|0)*d.width+((x+900)/1800*d.width|0))*4]=0;t.needsUpdate=true}}
  const n=(...p)=>p.map(([x,z])=>bul(x,z)),ku=n(...AYOL.slice().reverse(),[HW,-160]),gu=n([HW,160],[HW,300],[HW,420],[HW,660]),or=n([HW,0]),se=n([160,0],[148,0],[80,0],[39,0],[0,0],[-80,0],[-160,0]),h0=bul(-300,0),hl=[h0];for(let i=0;i<6;i++)hl.push(YK-2+i);hl.push(h0);
  const oto=[A,...ku,...or,...gu,K],tz=[A,...ku,...or,...se,...hl,...se.slice().reverse(),...or,...gu,K];
  W=[new Tir(tz,romork('tuz','#a8b0b6'),{tuz:hl,renk:'#1f4f8a',kim:'esnaf'}),new Tir(tz,romork('tuz','#8c9aa4'),{tuz:hl,renk:'#e8e4da',kim:'ciftci'}),new Tir(oto,romork('branda','#1f3f6e'),{renk:'#c9281e',kim:'sivil'}),new Tir([...oto].reverse(),romork('tanker','#c9ced2'),{renk:'#f0eee8',kim:'esnaf'})];
  // başlangıçta yola dağıt
  [150,95,20,60].forEach((s,i)=>{for(let k=0;k<s;k++)W[i].tick(1,{x:9e4,z:9e4},1)})}
export function nakliyeTick(dt){if(!G||!W.length)return;const P=G.P;for(const t of W)t.tick(dt,P,!!G.room);const n=U.uNight.value;lbM.emissiveIntensity=.15+n*2;
  if(G.room)return;for(const k of KP){if(Math.abs(P.z-k.z)>420||Math.abs(P.x-k.x)>420)continue;const a=cars.some(c=>c.mode=='traffic'&&Math.abs(c.x-k.x)<9&&Math.abs(c.z-k.z)<(c.rota?34:30));k.a=damp(k.a,a?1:0,a?2.6:1.4,dt);k.kap[0].position.x=-k.a*8.6;k.kap[1].position.x=k.a*8.6;k.tm.emissiveIntensity=.04+n*.75;
    if(Math.abs(P.z-k.z)<15&&Math.abs(P.x-k.x)<44&&!(bT>G.time)){bT=G.time+25;H.toast(k.ad+' yakında açılacak. Şimdilik yalnız nakliyeciler geçiyor',4200)}}
  for(const t of[...terk]){Traffic.ek.push([t.x,t.z]);govde(t,null);if(Math.hypot(t.x-P.x,t.z-P.z)>210){t.g.removeFromParent();terk.splice(terk.indexOf(t),1)}}}
