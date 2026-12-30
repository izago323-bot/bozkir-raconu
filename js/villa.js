// Can'ın villası, dış görünüş: beyaz çerçeve üst kat, traverten ve ahşap cephe, boydan boya cam, teras katı, havuz, bahçe, ışıklar
import * as T from 'three';import {patch,canvasTex,tx,lerp} from './util.js';import {height,solid,lamps,doors} from './world.js';
const PI=Math.PI,BEY=0xfaf8f3,SIY=0x1d2024,TRV=0xe2d5bf,AHS=0xa8703f;
// camın ardındaki ev: üst sıra salon ve mutfak, alt sıra yatak odaları
const icTex=()=>canvasTex(1024,1024,g=>{const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},isik=(x,y,r,c='rgba(255,214,150,.75)')=>{const l=g.createRadialGradient(x,y,2,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'rgba(255,200,130,0)');g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r)};
  for(const o of[0,512]){const l=g.createLinearGradient(0,o,0,o+512);l.addColorStop(0,'#c99a5e');l.addColorStop(.5,'#a9743c');l.addColorStop(.78,'#7a4f28');l.addColorStop(.8,'#4a2f1a');l.addColorStop(1,'#6a452a');g.fillStyle=l;g.fillRect(0,o,1024,512);R('#e9d3a8',0,o,1024,34);for(let i=0;i<13;i++){isik(40+i*80,o+34,64);R('#fff6dc',34+i*80,o+26,14,7)}}
  // salon
  R('#5d4a3a',60,120,250,290);R('#1a1512',95,170,180,105);isik(185,340,90,'rgba(255,140,50,.9)');R('#ffb45a',130,345,110,16);R('#d9cdb8',330,330,230,56);R('#cbbda5',330,290,230,46);for(const x of[345,420,495])R('#c98a3a',x,300,44,36);R('#3a2a20',370,400,150,14);R('#7f9a7a',600,250,60,150);isik(630,240,60,'rgba(150,170,110,.8)');
  for(const x of[720,780,840]){R('#2a2018',x-1,34,3,120);isik(x,165,58);R('#ffe9b8',x-13,150,26,18)}R('#3a2c22',680,320,210,95);R('#efe6d4',672,308,226,14);R('#8a6238',900,110,110,300);for(let i=0;i<4;i++){R('#e8c88e',908,130+i*68,94,6);for(let k=0;k<6;k++)R(['#b3452e','#3f6b72','#e8dcc0','#c9973f'][(i+k)%4],912+k*15,104+i*68+(k%3)*4,10,26-(k%3)*4)}
  // üst kat
  R('#d8c3a0',90,512+220,260,150);R('#f3ead8',80,512+300,280,90);R('#4a6a72',80,512+345,280,60);isik(66,512+250,70);isik(376,512+250,70);R('#fff0c8',52,512+236,26,26);R('#fff0c8',364,512+236,26,26);R('#efe2ca',520,512+90,130,330);R('#c9b08a',582,512+90,5,330);R('#b98a92',720,512+300,200,100);R('#e6c4c8',720,512+280,200,36);isik(820,512+130,90,'rgba(255,190,190,.8)');R('#6a8ab0',950,512+230,50,170);
  // tüller
  for(const o of[0,512])for(const x of[0,316,664,1000]){for(let i=0;i<9;i++){g.fillStyle='rgba(255,246,228,'+(.42+(i%3)*.16)+')';g.fillRect(x-24+i*6,o+36,6,470)}}});
let Q;
const malz=m=>{if(m.vcam)return;const std=o=>patch(new T.MeshStandardMaterial({vertexColors:true,...o})),mk=(n,g=1)=>({map:tx(n,1),normalMap:tx(n+'_n',1,false),normalScale:new T.Vector2(g,g)}),ic=icTex();
  m.vtrv=std({...mk('mermer',.6),roughness:.5});m.vahs=std({...mk('parke',.8),roughness:.55});m.vtas=std({...mk('duvar',1),roughness:.8});m.vkar=std({...mk('beton',.5),roughness:.75});m.vbey=std({normalMap:tx('siva_n',1,false),normalScale:new T.Vector2(.25,.25),roughness:.72});
  m.vcam=patch(new T.MeshStandardMaterial({vertexColors:true,map:ic,color:'#6b747c',roughness:.06,metalness:.35,envMapIntensity:1.7,emissive:'#fff',emissiveMap:ic}),{key:'vcam',f:{'#include <emissivemap_fragment>':'#include <emissivemap_fragment>\n totalEmissiveRadiance*=.05+1.05*uNight;'}})};
export function villaDis(kit,mats,VX,VZ,VY,PADS){malz(mats);const B=kit.B,y=VY,a=PI/2,M=kit.at(VX,VZ,a,y),b=(m,...q)=>B.box(m,M,...q),dn=(x,z)=>[VX+z,VZ-x];
  const led=(x,Y,z,w,d=.05)=>b('bulb',x,Y,z,w,.035,d,0xffffff);
  // cam: iç görünüşün bir parçası, ince siyah doğrama; s 0 salon 1 üst kat
  const cam=(x,Y,z,W,H,r=0,s=0,u0=0)=>{const F=kit.mul(M,x,Y,z,r),u=Math.min(1,W/9.5),e=Math.min(u0,1-u);B.quad('vcam',F,[[-W/2,-H/2,.02],[W/2,-H/2,.02],[W/2,H/2,.02],[-W/2,H/2,.02]],0xffffff,1,s?[e,.01,e+u,.49]:[e,.51,e+u,.99]);const n=Math.max(1,Math.round(W/1.9));for(let i=0;i<=n;i++)B.box('metal',F,-W/2+i*W/n,0,.05,.055,H+.05,.09,SIY);for(const q of[-1,1])B.box('metal',F,0,q*H/2,.05,W+.055,.055,.09,SIY)};
  const ahsap=(x0,x1,Y,H,z,yon=1,ar=.17)=>{const n=Math.round((x1-x0)/ar);b('plain',(x0+x1)/2,Y,z,x1-x0,H,.06,0x4a2f1c);for(let i=0;i<n;i++)b('vahs',x0+(i+.5)*(x1-x0)/n,Y,z+yon*.07,.1,H,.09,[AHS,0xb27a48,0x9c6638][i%3],{s:.6})};
  // ---- zemin ----
  for(const p of PADS.slice(0,2)){const X=(p[0]+p[2])/2,Z=(p[1]+p[3])/2;B.box('vkar',kit.at(X,Z,0,y),0,-.78,0,p[2]-p[0],1.56,p[3]-p[1],0xe9e2d4,{s:.35})}
  B.box('leafy',kit.at(321.6,-310.6,0,y),0,.02,0,14.6,.05,34.4,0x7f9a4f);B.box('leafy',kit.at(304.3,-323.5,0,y),0,.02,0,20,.05,8.4,0x7f9a4f);
  // giriş yolu: açık renk iri plakalar, arasında koyu derz
  {const h=(p,q)=>height(p,q)+.05,pl=(m,x0,z0,x1,z1,c,o,s)=>B.quad(m,kit.at(0,0),[[x0,h(x0,z1)+o,z1],[x1,h(x1,z1)+o,z1],[x1,h(x1,z0)+o,z0],[x0,h(x0,z0)+o,z0]],c,s);for(let x=268;x<294;x+=2)for(let z=-314;z<-296.2;z+=1.8){pl('conc',x,z,x+2,z+1.8,0x55564f,0,.3);const e=.06;pl('vkar',x+e,z+e,x+2-e,z+1.8-e,[0xd8d2c6,0xcfc8ba,0xe0dace][(x*3+z*5|0)%3&3]??0xd8d2c6,.022,.4)}pl('vkar',294,-301.9,301.2,-297,0xd0cabd,.03,.4)}
  for(let i=0;i<3;i++){B.box('vtrv',kit.at(293.2-i*.5,-303.5,0,0),0,(y-i*.18)/2+.02,0,.52,y-i*.18+.02,3.6,TRV,{s:.5});B.box('bulb',kit.at(292.93-i*.5,-303.5,0,0),0,y-i*.18-.06,0,.02,.025,3.5,0xffffff)}
  // ---- gövde ----
  b('vtrv',0,1.65,0,16,3.3,11,TRV,{s:.45});b('vbey',0,4.9,0,16,3,11,BEY,{s:.3});solid(VX,VZ,8,5.5,a,9);
  for(let i=1;i<4;i++)b('plain',2,i*.82,-5.505,12.1,.014,.02,0xb8a88e);
  // üst kat beyaz çerçeve: yolda 1.5 m, gölde 2.5 m öne taşar
  for(const Y of[3.36,6.5])b('vbey',0,Y,.5,17.2,.32,15,BEY,{s:.3});for(const s of[-1,1])b('vbey',s*8.42,4.93,.5,.36,3.1,15,BEY,{s:.3});
  b('vahs',0,3.19,-6.25,16.4,.03,1.35,AHS,{s:.5});b('vahs',0,3.19,6.75,16.4,.03,2.3,AHS,{s:.5});b('vahs',0,6.33,-6.25,16.4,.03,1.35,AHS,{s:.5});b('vahs',0,6.33,6.75,16.4,.03,2.3,AHS,{s:.5});
  led(0,3.18,-6.96,16.6);led(0,6.32,-6.96,16.4);led(0,3.18,7.94,16.6);led(0,6.32,7.94,16.4);
  for(let i=0;i<9;i++){for(const Y of[3.165,6.305]){kit.cyl('bulb',M,-7.4+i*1.85,Y,6.6,.07,.02,0xffffff);if(i%2==0)kit.cyl('bulb',M,-7.4+i*1.85,Y,-6.2,.06,.02,0xffffff)}}
  // ---- yol cephesi ----
  // taş kule: kapının yanından çatının üstüne
  b('vtas',-4.25,3.95,-4.4,1.15,7.9,5.4,0x8f877b,{s:.42});b('vbey',-4.25,7.96,-4.4,1.35,.12,5.6,BEY);for(const s of[-.6,.6])b('bulb',-4.25+s,3.3,-7.06,.03,6.4,.03,0xffffff);
  // giriş: iki buçuk metrelik ahşap kapı, yanında cam, üstünde ince saçak
  b('plain',-6.4,1.6,-5.53,3.1,3.1,.06,0x2a2521);for(let i=0;i<7;i++)b('vahs',-7.02+i*.2+.05,1.42,-5.6,.19,2.72,.08,[0x7a4a26,0x84522c][i%2],{s:.7});b('metal',-5.72,1.4,-5.7,.05,1.7,.06,0xd8b878);cam(-5.25,1.42,-5.55,.62,2.7,PI,0,.33);cam(-7.55,1.42,-5.55,.6,2.7,PI,0,.6);b('bulb',-6.4,2.86,-5.62,2.6,.03,.03,0xffffff);
  for(const x of[-7.95,-3.35]){b('vtas',x,.36,-6.5,.62,.72,.62,0x5a5650,{s:.6});for(let i=0;i<4;i++)B.geo('leafy',kit.G.sph,kit.mul(M,x,.98+i*.34,-6.5).multiply(new T.Matrix4().makeScale(.34-i*.07,.26,.34-i*.07)),0x4f7a38)}
  // alt kat: yatay bant cam ve ahşap; önünde bitki kasası
  cam(1.1,1.9,-5.52,6.2,1.7,PI,0,.62);ahsap(4.6,7.9,1.62,3.1,-5.56,-1);cam(6.2,1.75,-5.7,1.3,2.2,PI,0,.05);
  // üst kat: uçtan uca cam, dışında açılı ahşap güneş kırıcı
  cam(-6.6,4.87,-5.52,3.1,2.7,PI,1,.02);cam(2.2,4.87,-5.52,11.2,2.7,PI,1,0);for(let i=0;i<26;i++)if(i<9||i>15)B.box('vahs',kit.mul(M,-3.2+i*.44,4.9,-6.5,.5),0,0,0,.07,2.85,.26,[AHS,0xb27a48][i%2],{s:.6});
  b('vbey',2.3,3.72,-6.75,11.6,.42,.42,BEY);for(let i=0;i<20;i++)B.geo('leafy',kit.G.sph,kit.mul(M,-3.2+i*.58,3.98,-6.75).multiply(new T.Matrix4().makeScale(.32,.2+(i%3)*.05,.24)),[0x5f8a3f,0x6f9a4a,0x4f7a38][i%3]);
  // ---- göl cephesi: iki kat boydan boya cam ----
  cam(-4.05,1.6,5.52,7.4,2.95,0,0,0);cam(3.95,1.6,5.52,7.9,2.95,0,0,.17);cam(-4.05,4.87,5.52,7.4,2.75,0,1,0);cam(3.95,4.87,5.52,7.9,2.75,0,1,.17);b('vtas',-.15,1.6,5.6,.42,3.2,.3,0x8f877b,{s:.5});
  for(const x of[-8.1,-2.8,2.6,8.1])kit.cyl('metal',M,x,1.6,7.6,.09,3.2,0x33373b);
  b('vkar',0,3.545,6.7,16.5,.03,2.4,0xb9a88c,{s:.5});b('glass',0,4.05,7.86,16.5,1,.03,0xbfdfe6);b('metal',0,4.57,7.86,16.5,.05,.06,0xc9ced1);
  koltuk(kit,M,-3.4,3.56,6.7,0,0xe8e2d6);koltuk(kit,M,-2.3,3.56,6.7,0,0xe8e2d6);saksi(kit,M,7.4,3.56,6.6,1);saksi(kit,M,-7.4,3.56,6.6,1.1);
  // ---- yan cepheler ----
  ahsapY(-1);cam(8.02,1.65,2.4,4.6,2.7,PI/2,0,.3);cam(8.02,1.8,-3.2,2.2,1.6,PI/2,0,.7);cam(-8.02,1.7,2.6,3.6,2.6,-PI/2,0,.1);function ahsapY(){for(const s of[-1,1]){b('plain',s*8.62,4.93,.2,.04,2.5,8.4,0x3a2618);for(let i=0;i<40;i++)b('vahs',s*8.68,4.93,-3.9+i*.21,.08,2.5,.11,[AHS,0xb27a48,0x9c6638][i%3],{s:.6})}}
  // ---- teras katı: cam oda, saçak, ahşap pergola, cam korkuluk ----
  {const u=6.66;b('vkar',0,u+.02,.5,16.6,.05,14.4,0xcfc4b0,{s:.4});b('vbey',3.4,u+1.35,-.6,6.6,2.7,5.2,BEY);cam(3.4,u+1.32,2.02,6.3,2.5,0,1,.35);cam(6.72,u+1.32,-.6,4.8,2.5,PI/2,1,.5);cam(3.4,u+1.5,-3.22,6,1.8,PI,1,.3);b('vbey',3.2,u+2.8,.1,8.6,.2,7.6,BEY);b('vahs',3.2,u+2.68,.1,8.3,.03,7.3,AHS,{s:.5});led(3.2,u+2.68,3.88,8.4);
    for(const x of[-6.6,-1.4])for(const z of[-.8,4.6])b('vahs',x,u+1.25,z,.16,2.5,.16,0x8a5a34);for(const z of[-.8,4.6])b('vahs',-4,u+2.55,z,5.8,.2,.14,0x8a5a34);for(let i=0;i<14;i++)b('vahs',-6.8+i*.43,u+2.7,1.9,.07,.14,6.2,AHS);b('bulb',-4,u+2.46,1.9,.03,.03,5,0xffffff);
    b('glass',0,u+.55,7.66,16.4,1,.03,0xbfdfe6);b('metal',0,u+1.07,7.66,16.4,.045,.055,0xc9ced1);for(const s of[-1,1]){b('glass',s*8.2,u+.55,1.4,.03,1,12.5,0xbfdfe6);b('metal',s*8.2,u+1.07,1.4,.055,.045,12.5,0xc9ced1)}
    B.box('fabric2',M,-4,u+.32,.1,3.4,.36,.9,0xf0eadd);B.box('fabric2',M,-4,u+.68,-.28,3.4,.44,.2,0xf0eadd);B.box('fabric2',M,-5.4,u+.32,1.6,.9,.36,2.1,0xf0eadd);b('vtrv',-3.7,u+.25,1.8,1.2,.4,.8,0x6a6258);for(const[x,z]of[[-7.6,6.9],[7.5,6.9],[-.6,3.2],[-7.6,-5]])saksi(kit,M,x,u,z,1.15);for(let i=0;i<4;i++)B.box('glass',kit.mul(M,.2+i*1.9,u+3,-1.2).multiply(new T.Matrix4().makeRotationX(-.2)),0,0,0,1.8,.05,1.5,0x14233c)}
  // ---- veranda ve havuz ----
  b('vahs',0,.05,7.7,16.6,.08,4.3,0xb88a58,{s:.35});led(0,.03,9.88,16.6);
  // köşe koltuk, yemek takımı
  for(const[x,z,w,d]of[[-5.4,7,3.2,.95],[-6.6,8.2,.95,1.6]]){B.box('fabric2',M,x,.33,z,w,.34,d,0xf2ede2);b('vahs',x,.13,z,w+.06,.1,d+.06,0x7a5232)}B.box('fabric2',M,-5.4,.68,6.6,3.2,.42,.2,0xf2ede2);for(const[x,c]of[[-6.4,0xc9973f],[-5,0x3f6b72],[-4.2,0xc9973f]])B.box('fabric2',kit.mul(M,x,.66,6.84).multiply(new T.Matrix4().makeRotationX(-.3)),0,0,0,.44,.4,.14,c);b('vtrv',-4.7,.3,8.4,1.3,.36,.75,0x7a7064);
  b('vahs',4.6,.78,7.6,2.6,.06,1,0x8a5a34);for(const s of[-1,1])b('metal',4.6+s*1.05,.4,7.6,.08,.74,.8,SIY);for(const x of[3.7,4.6,5.5])for(const s of[-1,1]){const K=kit.mul(M,x,0,7.6+s*.86,s>0?PI:0);B.box('fabric2',K,0,.47,0,.48,.08,.46,0xe8e0d0);B.box('fabric2',K,0,.76,-.22,.48,.5,.07,0xe8e0d0);for(const p of[-.2,.2])for(const q of[-.2,.2])B.box('metal',K,p,.22,q,.03,.44,.03,SIY)}
  b('vtrv',1,.1,13.6,12.2,.2,7.2,0xeee4d2,{s:.4});b('pool',1,.19,13.6,10.2,.08,5.4,0x57cfe6);for(const s of[-1,1]){b('bulb',1,.215,13.6+s*2.72,10.2,.02,.05,0xbfefff);b('bulb',1+s*5.12,.215,13.6,.05,.02,5.4,0xbfefff)}{const[p,q]=dn(1,13.6);solid(p,q,5.1,2.7,a,y+.7,{thin:1})}
  // taş şelale duvarı
  b('vtas',6.75,.85,13.6,.5,1.7,4,0x8f877b,{s:.5});b('vtrv',6.75,1.73,13.6,.62,.08,4.12,0xeee4d2);b('pool',6.46,.95,13.6,.05,1.5,2.6,0xa8e6f2);b('bulb',6.47,1.67,13.6,.05,.03,2.6,0xffffff);{const[p,q]=dn(6.75,13.6);solid(p,q,.3,2,a,y+1.8)}
  for(const x of[-3.4,-1.6,.2,3]){const K=kit.mul(M,x,0,18.8,PI);B.box('vahs',K,0,.24,0,.8,.08,2,0x8a5a34);B.box('fabric2',K,0,.35,.1,.74,.14,1.8,0xfaf6ec);B.box('fabric2',kit.mul(K,0,.6,-.95).multiply(new T.Matrix4().makeRotationX(-.75)),0,0,0,.74,.14,.85,0xfaf6ec);B.geo('fabric2',kit.G.sph,kit.mul(K,0,.72,-.86).multiply(new T.Matrix4().makeScale(.24,.1,.12)),0x3f6b72);for(const s of[-.34,.34])for(const t of[-.85,.85])B.box('vahs',K,s,.1,t,.07,.2,.07,0x8a5a34)}
  for(const x of[-2.5,1.6]){kit.cyl('metal',M,x,1.35,19.3,.035,2.7,0xe8e4da);B.geo('fabric2',kit.G.cone,kit.mul(M,x,2.78,19.3).multiply(new T.Matrix4().makeScale(1.7,.5,1.7)),0xfaf6ec)}
  // tül perdeli gölgelik
  {const K=kit.mul(M,8.6,0,19.6);for(const p of[-1.5,1.5])for(const q of[-1.5,1.5]){B.box('vahs',K,p,1.3,q,.13,2.6,.13,0x8a5a34);B.box('fabric2',K,p*.93,1.3,q*.78,.09,2.4,.5,0xfffaf0)}for(const s of[-1.5,1.5]){B.box('vahs',K,0,2.62,s,3.2,.14,.13,0x8a5a34);B.box('vahs',K,s,2.62,0,.13,.14,3.2,0x8a5a34)}B.box('fabric2',K,0,2.72,0,3.1,.04,3.1,0xfffaf0);B.box('vahs',K,0,.16,0,2.3,.2,2.2,0x8a5a34);B.box('fabric2',K,0,.38,0,2.2,.26,2.1,0xf4eee0);for(const p of[-.7,0,.7])B.box('fabric2',K,p,.66,-.85,.6,.36,.2,p?0xc9973f:0x3f6b72);const[p,q]=dn(8.6,19.6);solid(p,q,1.2,1.15,a,y+.6,{thin:1})}
  // ateş çukuru ve yarım ay oturma
  {const K=kit.mul(M,-1.6,0,24.4);kit.cyl('vtas',K,0,.2,0,.72,.42,0x6f675c);kit.cyl('plain',K,0,.41,0,.58,.03,0x1a1614);for(let i=0;i<5;i++)B.geo('bulb',kit.G.cone,kit.mul(K,Math.cos(i*1.3)*.2,.58+(i%2)*.06,Math.sin(i*1.3)*.2).multiply(new T.Matrix4().makeScale(.1,.36+(i%3)*.08,.1)),0xffb070);for(let i=0;i<7;i++){const q=-1.35+i*.45,N=kit.mul(K,Math.sin(q)*2.2,0,Math.cos(q)*2.2,q+PI);B.box('vtrv',N,0,.2,0,1.02,.4,.6,0xd8ccb6);B.box('fabric2',N,0,.45,0,.98,.12,.56,[0xe8e0d0,0x3f6b72,0xe8e0d0,0xc9973f][i%4]);B.box('vtrv',N,0,.55,-.36,1.02,.7,.14,0xd8ccb6)}const[p,q]=dn(-1.6,24.4);solid(p,q,.7,.7,a,y+.5,{thin:1})}
  for(let i=0;i<4;i++)b('vtrv',-1.6,.05,20.4+i*.75,1.3,.06,.55,0xe8decb);
  // ---- garaj: aynı dilde beyaz saçak, taş ayak, ahşap tavan ----
  {const GM=kit.at(297.6,-299.5,a,height(297.6,-299.5)),W=(m,...q)=>B.box(m,GM,...q);for(const s of[-1,1]){W('vtas',s*2.35,1.45,0,.26,3,7.2,0x8f877b,{s:.5});solid(297.6,-299.5-s*2.35,3.6,.12,0,4)}W('vbey',0,1.45,3.5,4.7,3,.24,BEY);W('vbey',0,3.08,-.2,5.6,.3,8.4,BEY);W('vahs',0,2.92,-.2,5.3,.03,8.1,AHS,{s:.5});W('metal',0,2.72,-3.5,4.5,.4,.1,0x2b2f33);W('bulb',0,2.89,-4.3,5.2,.03,.05,0xffffff);W('bulb',0,2.89,0,1.4,.04,.1,0xffffff);W('vahs',1.7,.5,3.1,1,1,.5,0x7a5a3a);W('metal',-1.6,.9,3.2,1.2,1.8,.4,0x2b2f33);solid(301.1,-299.5,.12,2.4,0,4)}
  // ---- bahçe duvarı, kapı ayakları, yeşillik ----
  const dv=(x0,z0,x1,z1,h=1.7,ls)=>{const L=Math.hypot(x1-x0,z1-z0),an=Math.atan2(-(z1-z0),x1-x0),X=(x0+x1)/2,Z=(z0+z1)/2,K=kit.at(X,Z,an,0);B.box('vbey',K,0,h/2-.3,0,L,h+.8,.24,BEY);B.box('vtrv',K,0,h+.14,0,L+.1,.09,.38,TRV);for(const s of[-1,1])B.box('bulb',K,0,h+.07,s*.15,L-.3,.025,.02,0xffffff);if(ls){const n=Math.round(L/2.4);for(let i=0;i<n;i++)for(let k=0;k<5;k++)for(const s of[-1,1])B.box('vahs',K,-L/2+(i+.5)*L/n,h*.28+k*.2,s*.14,1.5,.12,.04,AHS)}solid(X,Z,L/2,.14,an,h+.3)};
  dv(284,-328,329,-328,2);dv(284,-292,329,-292,2);dv(284,-328,284,-315.4,1.8,1);dv(329,-328,329,-314.5,1.1);dv(329,-305.5,329,-292,1.1);
  for(const z of[-315,-295.6]){const h=height(284,z),K=kit.at(284,z,0,h);B.box('vtas',K,0,1.25,0,.9,2.6,.9,0x8f877b,{s:.5});B.box('vbey',K,0,2.6,0,1.1,.14,1.1,BEY);B.box('bulb',K,0,2.78,0,.34,.24,.34,0xffffff);B.box('metal',K,0,2.93,0,.46,.05,.46,SIY);solid(284,z,.45,.45,0,h+3)}dv(284,-295.2,284,-292,1.8);
  {const h=height(284.5,-319),K=kit.at(284.42,-319.2,PI/2,h);B.box('metal',K,0,.95,0,7.4,.08,.07,SIY);B.box('metal',K,0,1.75,0,7.4,.08,.07,SIY);B.box('metal',K,0,.15,0,7.4,.08,.07,SIY);for(let i=0;i<37;i++)B.box('metal',K,-3.6+i*.2,.95,0,.05,1.6,.04,SIY)}
  // ön bahçe: taş kasa, şimşir toplar, süs otları, serviler
  B.box('vtas',kit.at(292.7,-317,0,0),0,.4,0,1.5,1.1,21.4,0x8f877b,{s:.5});B.box('bulb',kit.at(291.93,-317,0,0),0,.9,0,.02,.03,21,0xffffff);solid(292.7,-317,.75,10.7,0,1.4,{thin:1});for(let i=0;i<14;i++){const z=-327+i*1.5,s=.36+(i%3)*.08;B.geo('leafy',kit.G.sph,kit.at(292.7,z,i,1.12).multiply(new T.Matrix4().makeScale(s,s*.95,s)),[0x4f7a38,0x5f8a3f,0x6f9a4a][i%3]);if(i%2)for(let k=0;k<9;k++){const q=k*.7;B.quad('leafy',kit.at(292.7,z+.75,q,.95),[[-.02,0,.05],[.02,0,.05],[.01,.75,.38],[-.01,.75,.38]],0xb8a85a)}}
  for(let i=0;i<5;i++){const z=-326+i*2.3,h=height(287.2,z);kit.cyl('wood',kit.at(287.2,z,0,h),0,.2,0,.07,.4,0x6a4a30);for(let k=0;k<7;k++)B.geo('leafy',kit.G.sph,kit.at(287.2,z,k,h+.7+k*.48).multiply(new T.Matrix4().makeScale(.42-k*.045,.42,.42-k*.045)),[0x3f6a34,0x4a763c][k%2])}
  for(let i=0;i<15;i++){const h=.9+(i*7%5)*.08;B.box('leafy',kit.at(303+i*1.75,-326.9,0,y),0,h/2,0,1.72,h,1,[0x5f7f3c,0x6d8c44][i%2]);B.box('leafy',kit.at(303+i*1.75,-293.1,0,y),0,h/2,0,1.72,h,1,[0x6d8c44,0x5f7f3c][i%2])}
  for(const[x,z,s]of[[324,-325,1.15],[325.5,-296,1],[309,-324.5,.95],[288,-294,1.1],[326,-317,1],[289.6,-326.2,1]])kit.palm(x,z,s);
  // alçak bahçe lambaları
  for(const[x,z]of[[286,-314.6],[290,-314.6],[286,-296.6],[290,-296.6],[306.5,-322.6],[306.5,-297],[320,-303],[320,-317.5],[313,-323]]){const h=x<293?height(x,z):y,K=kit.at(x,z,0,h);B.box('metal',K,0,.4,0,.13,.8,.13,SIY);B.box('bulb',K,0,.74,0,.14,.1,.14,0xffffff)}
  lamps.push(new T.Vector3(306.6,y+2.7,-306),new T.Vector3(306.6,y+2.7,-314),new T.Vector3(291.6,y+2.5,-303.5),new T.Vector3(286.4,1.6,-311),new T.Vector3(323.6,y+1.2,-308.4),new T.Vector3(296,2.6,-299.5));
  doors.push({x:293.2,z:-303.5,a:-PI/2,k:'ev4',n:'Lüks villa',s:0,y:VY},{x:306.2,z:-304,a:PI/2,k:'ev4',n:'Lüks villa (veranda)',s:0,y:VY,gi:'ver'})}
function koltuk(kit,M,x,y,z,a,c){const K=kit.mul(M,x,y,z,a),B=kit.B;B.box('vahs',K,0,.2,0,.78,.07,.74,0x8a5f38);B.box('fabric2',K,0,.34,.02,.68,.2,.64,c);B.box('fabric2',K,0,.66,-.3,.68,.5,.14,c);for(const s of[-1,1])B.box('vahs',K,s*.38,.42,0,.06,.4,.74,0x8a5f38)}
function saksi(kit,M,x,y,z,s){const B=kit.B;B.box('vbey',M,x,y+.28*s,z,.5*s,.56*s,.5*s,0x4a4844);for(let i=0;i<5;i++)B.geo('leafy',kit.G.sph,kit.mul(M,x+Math.cos(i*2.4)*.16*s,y+(.75+i*.13)*s,z+Math.sin(i*2.4)*.16*s).multiply(new T.Matrix4().makeScale(.3*s,.26*s,.3*s)),[0x5f8a3f,0x4f7a38][i%2])}
