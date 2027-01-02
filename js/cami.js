// Cami: cübbeli, sarıklı imam; saf tutmuş cemaat; cemaatle namaz
import * as T from 'three';import {patch,clamp,canvasTex} from './util.js';import {EKLE} from './rooms.js';import {EVX} from './life.js';import {addPose} from './people.js';import {speak} from './npc.js';import {onluk,sapka,boya,olcu} from './sokak.js';
const {w,need}=EVX,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);let G,C,H;
// ---------- namaz duruşları (yönler dünyaya göre verilir, kalça eğimi geri alınır) ----------
const poz=(k,h,o)=>{const c=Math.cos(h),s=Math.sin(h),q={hy:o.hy,hip:[h,0,0],sp:o.sp,hd:o.hd};for(const e of['LA','LF','LU','LL'])if(o[e]){const[x,y,z]=o[e],a=V(x,y*c+z*s,-y*s+z*c).normalize();q[e]=a;q['R'+e[1]]=V(-a.x,a.y,a.z)}if(o.LT)q.LT=q.RT=o.LT;addPose(k,q)};
poz('nTekbir',0,{hy:1,hd:[.1,0,0],LA:[.62,-.62,.22],LF:[-.05,1,.12],LU:[.1,-1,0],LL:[.03,-1,-.03]});
poz('nKiyam',0,{hy:1,hd:[.32,0,0],LA:[.26,-.95,.06],LF:[-.78,.06,.62],LU:[.1,-1,0],LL:[.03,-1,-.03]});
poz('nRuku',.8,{hy:.97,sp:[.62,0,0],hd:[-.05,0,0],LA:[.2,-1,.2],LF:[-.05,-1,-.12],LU:[.1,-1,-.08],LL:[.02,-1,.04],LT:[0,0,0]});
poz('nSecde',1.7,{hy:.5,sp:[.42,0,0],hd:[.05,0,0],LA:[.5,-.5,.35],LF:[-.18,-.35,.9],LU:[.12,-.95,.25],LL:[.0,-.1,-1],LT:[1.5,0,0]});
poz('nKade',.02,{hy:.27,sp:[.1,0,0],hd:[.3,0,0],LA:[.2,-1,.1],LF:[-.1,-.78,.62],LU:[.2,-.1,1],LL:[-.04,-.1,-1],LT:[1.5,0,0]});
// ---------- cübbe: omuzdan topuğa, gövde ve bacak kemiklerine bağlı kumaş ----------
let CM;const cubM=()=>CM??=patch(new T.MeshStandardMaterial({roughness:.88,side:T.DoubleSide,map:canvasTex(1024,512,g=>{g.fillStyle='#191a1f';g.fillRect(0,0,1024,512);for(let i=0;i<40;i++){g.fillStyle=i%2?'rgba(255,255,255,.028)':'rgba(0,0,0,.16)';g.fillRect(i*25.6,150,11,362)}
  g.fillStyle='#efe9da';g.beginPath();g.moveTo(470,0);g.lineTo(554,0);g.lineTo(518,130);g.lineTo(506,130);g.fill();g.strokeStyle='#c9a24a';g.lineWidth=9;g.beginPath();g.moveTo(462,0);g.lineTo(505,136);g.lineTo(505,512);g.moveTo(562,0);g.lineTo(519,136);g.lineTo(519,512);g.stroke();g.fillRect(0,500,1024,5)})}));
export function giyImam(p,o){const rt=p.rig.root;onluk(p,o?.ic||'#1b1c21');const po=p.rig.pose;rt.updateMatrixWorld(true);const Y=n=>rt.worldToLocal(p.rig.bone(n,V())).y,Z=n=>rt.worldToLocal(p.rig.bone(n,V())).z,X=n=>Math.abs(rt.worldToLocal(p.rig.bone(n,V())).x);
  const yN=Y('Neck'),yS=Y('LeftArm'),yH=Y('Hips'),yK=Y('LeftLeg'),sx=X('LeftArm'),zh=Z('Hips'),zs=Z('LeftArm');
  // [y, yarı en, yarı derinlik, z]
  const L=[[yN+.01,.075,.075,zs+.012],[yS+.045,sx*.72,.1,zs+.01],[yS-.03,sx+.015,.145,zs+.012],[yS-.14,sx+.012,.165,zs+.014],[(yS+yH)/2,sx,.165,(zs+zh)/2+.01],[yH+.04,sx+.02,.17,zh+.01],[yH-.12,sx+.045,.19,zh+.01],[(yH+yK)/2,sx+.07,.21,zh],[yK,sx+.09,.225,zh],[yK*.55,sx+.115,.245,zh],[.07,sx+.14,.265,zh]];
  const N=40,P=[],U=[],SI=[],SW=[],I=[],ad=['Hips','Spine1','Spine2','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','Neck'];
  L.forEach(([y,a,b,z],j)=>{for(let i=0;i<=N;i++){const t=i/N*2*PI-PI,k=j>5?1+.045*Math.sin(t*12)*(j-5)/5:1,x=Math.sin(t)*a*k;P.push(x,y,z+Math.cos(t)*b*k);U.push(i/N,1-(L[0][0]-y)/(L[0][0]-.07));
    const e={};if(y>yS-.05)e[y>yN-.02?7:2]=1;else if(y>yH+.06){const u=clamp((y-yH)/(yS-yH));e[0]=clamp(1-u*2.2);e[1]=clamp(1-Math.abs(u-.5)*2);e[2]=clamp(u*2-1)}else{const l=clamp(x/.16+.5),h=clamp((yH+.02-y)/.2),d=clamp((yK+.08-y)/.16);e[0]=1-h;e[3]=h*l*(1-d);e[4]=h*(1-l)*(1-d);e[5]=h*l*d;e[6]=h*(1-l)*d}
    const s=Object.entries(e).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4),T0=s.reduce((a,q)=>a+q[1],0);for(let q=0;q<4;q++){SI.push(s[q]?+s[q][0]:0);SW.push(s[q]?s[q][1]/T0:0)}}});
  for(let j=0;j<L.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));g.setIndex(I);g.computeVertexNormals();
  const B={};rt.traverse(o=>{if(o.isBone){const n=o.name.replace(/_\d+$/,'').replace(/^mixamorig:?/,'');B[n]??=o}});if(ad.some(n=>!B[n])){console.warn('cübbe kemik yok',ad.filter(n=>!B[n]));return}
  const m=new T.SkinnedMesh(g,o?.m||cubM());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.name='sk_cubbe';rt.add(m);m.updateMatrixWorld(true);m.bind(new T.Skeleton(ad.map(n=>B[n])),m.matrixWorld);if(!o)sapka(p,'sarik','#f7f4ec')}
// başörtüsü: yüzü açıkta bırakıp omza inen kumaş
let BO;export function basortusu(rig,renk,on=0){const o=olcu({rig}),rx=o.x,rz=(o.z1-o.z0)/2,zc=(o.z0+o.z1)/2,e=o.e;
  const L=[[o.t+.014,.06,0],[o.t+.004,.5,0],[o.t-.03,.84,0],[e+.062,1.02,.12],[e+.03,1.05,.72],[e-.03,1.05,.86],[e-.08,1.02,.8],[e-.118,.95,.5],[e-.14,.9,.02],[e-.175,.88,0],[e-.215,1.06,0],[e-.27,1.5,0]],N=36,P=[],I=[];if(on)L.splice(0,5,[o.t+.012,.05,0],[o.t+.002,.42,0],[o.t-.02,.7,0],[e+.064,.9,.1],[e+.03,1,.7]);
  L.forEach(([y,k,g],j)=>{for(let i=0;i<=N;i++){const a=g+(2*PI-2*g)*i/N,d=1+(j>8?.05*Math.sin(a*7+j):0),bk=Math.cos(a)<0&&j>8?1.05:1;P.push(Math.sin(a)*(rx+.012)*k*d,y-(j==11?.05*Math.cos(a)*Math.cos(a):0),zc-(j>7?.012:0)+Math.cos(a)*(rz+.014)*Math.min(k,1.18)*d*bk+(on&&j>7?Math.max(0,Math.cos(a))*on*(j-7)/4:0))}});
  for(let j=0;j<L.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,BO??=patch(new T.MeshStandardMaterial({color:'#d9c4a8',roughness:.9,side:T.DoubleSide})));m.castShadow=true;rig.root.add(m);rig.root.updateMatrixWorld(true);rig.b[5].attach(m);if(renk){const U=[],n=g.attributes.position.count;for(let i=0;i<n;i++)U.push(i%(N+1)/N*3,(i/(N+1)|0)/11*2.2);g.setAttribute('uv',new T.Float32BufferAttribute(U,2));m.material=renk}return m}
// ---------- cemaat ----------
const SAF=[[-2.6,-6,'ciftci','#4a4038'],[-1.3,-6,'sivil','#39424c'],[1.3,-6,'sivil','#54483a'],[2.6,-6,'esnaf','#2f3640'],[-2.6,-4.2,'sivil','#6a5a46'],[1.3,-4.2,'ciftci','#3b4a40'],[2.6,-4.2,'esnaf','#5a4a4a']];
const CL=[['Allah kabul etsin.'],['Cumaları burası dolup taşar.'],['Hoş geldin, safa geç.'],['Halıları geçen yaz yeniledik.']];
let IM,CE=[];const de=(n,t)=>speak(IM,t,1)||1.6;
EKLE.cami=R=>{{const M=R.at(3.2,0,9.35,PI);R.bx(M,'wood',0,.5,0,2.4,.05,.4,0x8a5a34);R.bx(M,'wood',0,.95,0,2.4,.05,.4,0x8a5a34);R.bx(M,'wood',0,.08,0,2.4,.05,.4,0x8a5a34);for(const q of[-1.2,0,1.2])R.bx(M,'wood',q,.5,0,.05,1,.4,0x7a4c2a);[0x1c1a1a,0x4a3020,0x2a2a30,0x6a4a30,0x8a8a88,0x24304a,0x3a2a20].forEach((c,i)=>{const x=-.95+i%4*.55+(i>3?.2:0),y=i>3?.59:.17;for(const t of[-.07,.07]){R.rb(M,'leather',x+t,y-.02,.02,.1,.06,.28,c,.03);R.rb(M,'leather',x+t,y+.03,-.06,.09,.09,.12,c,.03)}});R.sol(3.2,9.35,1.2,.25,0,1)}R.man('esnaf',-1.75,-7.6,.35,{name:'İmam efendi',spk:'m5',sessiz:1,ustu:p=>{IM=p;giyImam(p)},chat:['Hoş geldin evladım. Kapımız herkese açık.','Bir derdin olursa çekinme, otur konuşalım.','Safa geç istersen, birazdan namaza duracağız.']});CE=[];
  SAF.forEach(([x,z,k,c],i)=>R.man(k,x,z,PI,{pose:i%3==1?'dua':'nKade',name:'Cemaatten',spk:['m2','m4','m6'][i%3],sessiz:1,chat:CL[i%4],ustu:p=>{boya(p,c);if(i%2==0)sapka(p,'takke',i%4?'#e9e2cf':'#f4f2ea');CE.push([p,i%3==1?'dua':'nKade'])}}));
  R.spot(0,-6,1.6,'Cemaatle namaz kıl','',{fn:namaz})};
function* namaz(){const P=G.P,can=P.id=='can',X=can?0:-.6,Z=can?-6:-1.2,im=[IM.x,IM.z,IM.a],hep=[IM.rig,P.rig,...CE.map(c=>c[0].rig)],dur=(k,g=.05)=>{hep.forEach((r,i)=>{if(!i)r.setPose(k)});return g};let baslik=null;const sac=[];
  const kon=(x,z,a)=>{IM.x=IM.hx=x;IM.z=IM.hz=z;IM.a=a;IM.ha=a;IM.rig.root.position.set(x,IM.y||0,z);IM.rig.root.rotation.y=a};
  const hepsi=function*(k,t){dur(k);yield*w(.22);for(const r of hep.slice(1))r.setPose(k);yield*w(t)};
  try{C.fade(1);yield*w(.45);const[ox,oz]=[IM.x-im[0],0];const o=G.room.R;P.x=o.ox+X;P.z=(o.oz||0)+Z;P.a=PI;P.v=0;kon(o.ox,(o.oz||0)-7.75,PI);
    if(!can&&!ort&&P.rig.kind!='h:nine'){baslik=basortusu(P.rig);P.rig.root.traverse(m=>{if(/_hair$/.test(m.name)&&m.visible){m.visible=false;sac.push(m)}})}
    let t=0;G.sCam=(dt,cam)=>{t+=dt;const e=t<11?0:t<21?1:2,x=o.ox,z=o.oz||0;if(e==0)cam(x+3.9-t*.05,2.3,z-1.6,x-.3,.95,z-6.6,46,3,dt);else if(e==1)cam(x-4.9,1.75,z-6.9+(t-11)*.05,x+.4,.45,z-6.3,44,9,dt);else cam(x+.2,2.7,z+1.6-(t-21)*.05,x,1.0,z-6.6,44,9,dt)};
    for(const r of hep)r.setPose(null);C.fade(0);yield*w(de('İmam efendi','Safları sıklaştıralım cemaat.')+.5);
    de('İmam efendi','Allahu ekber.');yield*hepsi('nTekbir',.8);yield*hepsi('nKiyam',3.4);
    de('İmam efendi','Allahu ekber.');yield*hepsi('nRuku',2.2);yield*hepsi(null,1);
    for(let i=0;i<2;i++){de('İmam efendi','Allahu ekber.');yield*hepsi('nKade',.35);yield*hepsi('nSecde',2.1);yield*hepsi('nKade',1)}
    yield*w(2);for(const s of[-1,1]){for(const r of hep){r.look=s*.9;r.selam=s}yield*w(1.5)}
    for(const r of hep){r.look=0;r.selam=0}yield*hepsi('dua',2.4);need({hp:20,uyku:.05,nese:.1});if(can&&G.bayram?.namazSonu())yield*G.bayram.namazBitti();else H.toast('Allah kabul etsin. İçin huzurla doldu')}
  finally{G.sCam=null;for(const r of hep)r.setPose(null);for(const[p,k]of CE)p.rig.setPose(k);kon(...im);if(baslik)baslik.removeFromParent();for(const m of sac)m.visible=true}}
// kapıda: ayakkabı çıkar, kadınlar başını örter; çıkışta eskisi gibi
let ort=null,icP=null;export function camiTick(){const P=G.P,ic=G.room?.k=='cami';if(ic&&icP!==P){icP=P;if(P.id=='can'){G.corap=1;C.dress('can')}else{const sac=[];P.rig.root.traverse(m=>{if(/_hair$/.test(m.name)&&m.visible){m.visible=false;sac.push(m)}else if(/_shoes/.test(m.name)&&m.material){sac.push([m,m.material]);m.material=m.material.clone();patch(m.material);m.material.map=null;m.material.color.set('#3a3430')}});P.rig.look=P.rig.lookP=0;P.rig.setPose(null);for(let i=0;i<8;i++){P.rig.look=P.rig.lookP=0;P.rig.update(.12,0)}const b=basortusu(P.rig,null,.075);b.material=b.material.clone();patch(b.material);b.material.color.set('#4d7480');ort=[b,sac]}H.toast(P.id=='can'?'Ayakkabılarını kapıda çıkardın':'Ayakkabılarını çıkardın, başını örttün',2600)}
  else if(!ic&&icP){if(icP.id=='can'){G.corap=0;C.dress('can')}if(ort){ort[0].removeFromParent();for(const m of ort[1])Array.isArray(m)?m[0].material=m[1]:m.visible=true;ort=null}icP=null}}
export function initCami(g,c){G=g;C=c;H=c.H}
