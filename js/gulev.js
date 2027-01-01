// Gülhüyük'teki ev, ahırı, asma kemerli kapısı ve karşıdaki petrol (fotoğraflara bakılarak elle çizildi)
import * as T from 'three';
export function gulevKur({B,at,mul,cyl,rod,hip,solar,solid,tree,doors,pumps,parking,lamps,sb,suv,G,flag,binada,onRoad}){
  const V=(x,y,z)=>new T.Vector3(x,y,z),BY=0xf4f3ef,GR=0x5a6067,TB=0x858b91,BO=0x7a1f22,W=10,D=14,H=5.1,ro=-.05,cx=166.1,cz=705.6,M=at(cx,cz,ro);
  const loc=(x,z)=>{const p=V(x,0,z).applyMatrix4(M);return[p.x,p.z]},kat=(x,z,hw,hd,h,o)=>{const p=loc(x,z);solid(p[0],p[1],hw,hd,ro,h,o)};
  // duvar, gri taban, köşe taşları, ikişer gri şerit, bordo oluk
  B.box('plain',M,0,H/2,0,W,H,D,BY,{ao:1});B.box('plain',M,0,.65,0,W+.08,1.3,D+.08,TB);for(const y of[2.72,3.5])B.box('plain',M,0,y,0,W+.03,.07,D+.03,GR);
  for(const a of[-1,1])for(const b of[-1,1])for(let i=0;i<13;i++){const u=i%2?.42:.34,v=i%2?.34:.42;sb(3);B.box('plain',M,a*(W/2-u/2+.06),.2+i*.385,b*(D/2-v/2+.06),u,.34,v,0x4b5056)}
  hip(M,W,D,H+.12,2,.8,0xffffff);for(const s of[-1,1]){B.box('metal',M,0,H+.1,s*(D/2+.84),W+1.75,.16,.12,BO);B.box('metal',M,s*(W/2+.84),H+.1,0,.12,.16,D+1.7,BO);cyl('plain',M,s*(W/2+.12),H/2,D/2-.55,.055,H,0xf2f2f0)}
  B.box('plaster',M,1.6,H+2.1,-1.2,.6,1.5,.6,0xd8cdb8);solar(M,-1.2,H+.75,3.2);kat(0,0,W/2,D/2,H+1.4);
  const pen=(F,x,y,w,h)=>{for(const s of[-1,1]){B.box('plain',F,x+s*(w/2+.08),y,.05,.16,h+.32,.12,GR,{skip:'Z'});B.box('plain',F,x,y+s*(h/2+.08),.05,w,.16,.12,GR,{skip:'Z'})}B.box('conc',F,x,y-h/2-.18,.12,w+.42,.07,.26,0xffffff);const q=(a,b,z,c)=>B.quad('glass',mul(F,x,y,z),[[a,-h/2,0],[b,-h/2,0],[b,h/2,0],[a,h/2,0]],c);q(-w/2,w/2,.02,0x56646e);for(const s of[-1,1])q(s<0?-w/2:w/2*.36,s<0?-w/2*.36:w/2,.025,0xd8d8d4);for(const a of[-w/2+.04,-w/6,w/6,w/2-.04])B.box('plain',F,x+a,y,.04,.07,h,.05,0xffffff,{skip:'Z'});for(const s of[-1,1])B.box('plain',F,x,y+s*(h/2-.03),.04,w,.07,.05,0xffffff,{skip:'Z'})};
  const gun=mul(M,0,0,D/2),kuz=mul(M,0,0,-D/2,Math.PI),dog=mul(M,W/2,0,0,Math.PI/2),bat=mul(M,-W/2,0,0,-Math.PI/2);
  pen(gun,-2.5,3.1,1.7,1.45);pen(gun,2.5,3.1,1.7,1.45);pen(kuz,0,3.1,1.5,1.4);for(const x of[-4,0,4])pen(dog,x,3.1,1.6,1.4);
  // yola bakan cephede iki pencerenin tam ortasında duvara asılı bayrak
  {const p=V(0,4.12,.07).applyMatrix4(gun);flag(p.x,p.y,p.z,1.35,ro);rod('metal',V(-.74,4.6,.09).applyMatrix4(gun),V(.74,4.6,.09).applyMatrix4(gun),.014,0xc9ccce)}
  // giriş cephesi (batı): bodrum demirli pencereleri, sahanlık, taş kaplı merdiven, kapı. F'de +x güneye bakar
  pen(bat,4.6,3.1,1.7,1.45);pen(bat,1.4,3.1,1.7,1.45);pen(bat,-5,3.1,1.3,1.3);for(const x of[4.6,1.6]){B.box('plain',bat,x,.78,.05,1.25,.95,.12,GR,{skip:'Z'});B.quad('glass',mul(bat,x,.78,.12),[[-.5,-.35,0],[.5,-.35,0],[.5,.35,0],[-.5,.35,0]],0x2c343a);for(let k=0;k<6;k++){sb(1);B.box('metal',bat,x-.42+k*.168,.78,.15,.025,.72,.025,0x22262a)}}
  {const S=mul(bat,-2.6,0,0),Y=1.55;B.box('stone',S,0,Y/2,.75,2,Y,1.5,0xa8765c);B.box('conc',S,0,Y+.03,.75,2.1,.08,1.6,0xe6e0d4);for(let i=0;i<7;i++){const h=Y-(i+1)*.194;B.box('stone',S,1+.15+i*.3,h/2,.75,.3,h,1.5,0xa8765c);B.box('conc',S,1+.15+i*.3,h+.01,.75,.33,.04,1.54,0xe6e0d4)}
    B.box('plain',S,0,Y+1.1,.06,1.25,2.2,.12,0xf8f8f6,{skip:'Z'});B.quad('glass',mul(S,0,Y+1.35,.13),[[-.42,-.7,0],[.42,-.7,0],[.42,.7,0],[-.42,.7,0]],0x7d8c95);B.box('metal',S,.46,Y+1.05,.16,.04,.3,.05,0xb8b8b8);for(const s of[-1,1])B.box('plain',S,s*.72,Y+1.15,.05,.16,2.3,.12,GR,{skip:'Z'});
    const P=(x,y,z)=>V(x,y,z).applyMatrix4(S);for(const z of[1.46]){rod('metal',P(-1,Y+.9,z),P(1,Y+.9,z),.03,0xe8e8e6);rod('metal',P(1,Y+.9,z),P(3.1,.95,z),.03,0xe8e8e6);for(let i=0;i<5;i++)rod('metal',P(-1+i*.5,Y,z),P(-1+i*.5,Y+.9,z),.018,0xe8e8e6);for(let i=1;i<7;i++){const h=Y-i*.194;rod('metal',P(1+i*.3,h,z),P(1+i*.3,h+.9,z),.018,0xe8e8e6)}}rod('metal',P(-1,Y+.9,0),P(-1,Y+.9,1.46),.03,0xe8e8e6);
    const k=V(1,0,.75).applyMatrix4(S);solid(k.x,k.z,.8,2.05,ro,Y);const d=V(3.75,0,.75).applyMatrix4(S);doors.push({x:d.x,z:d.z,a:-Math.PI/2+ro,k:'can',n:'Can\'ın evi',s:0});lamps.push(V(d.x,3.1,d.z));B.box('bulb',S,0,Y+2.55,.14,.2,.22,.16,0xffffff)}
  // ===== EVİN İÇ MEKÂNI (Ev_Planı_Gülhüyük.pdf fotoğraflarına birebir uygun) =====
  {
    const FY=1.55,CH=3.15,duv=0xf2f0eb,lam=0xc8a478,ser=0xd8c6a8,krm=0x6e1f2e;
    const IN=mul(M,0,FY,0);
    B.box('plain',IN,0,.04,0,W-.3,.08,D-.3,lam);
    B.box('plain',IN,0,CH+.05,0,W-.3,.1,D-.3,0xf7f7f5);
    const iw=(x,z,w,d,h=CH)=>{B.box('plain',IN,x,h/2,z,w,h,d,duv,{ao:1});kat(x,z,w/2,d/2,FY+h)};
    iw(-1.2,-2.6,.12,4.2);
    iw(-3.1,-.5,3.8,.12);
    iw(0,1.6,.12,3.4);
    iw(-2.6,1.6,2.8,.12);
    iw(1.2,-2.8,.12,7.6);
    iw(3.0,-1.0,3.6,.12);
    {
      const K0=mul(IN,2.4,0,4.2);
      B.box('plain',K0,1.9,.45,0,.65,.9,4.2,0xf0eee8);
      B.box('conc',K0,1.9,.92,0,.7,.05,4.25,0xcfcac0);
      B.box('plain',K0,.2,.45,1.8,3.2,.9,.65,0xf0eee8);
      B.box('conc',K0,.2,.92,1.8,3.25,.05,.7,0xcfcac0);
      B.box('plain',K0,2.05,1.95,0,.38,.78,4.0,0xeeeae2);
      B.box('glass',K0,1.85,1.95,-.6,.05,.62,1.2,0x4a4540);
      B.box('plain',K0,.6,.43,1.8,.6,.85,.62,0xffffff);
      B.box('plain',K0,-1.6,.95,-1.5,.75,1.9,.75,0xf7f7f5);
      B.box('sign',mul(K0,-1.6,1.35,-1.11),0,0,0,.55,.2,.02,0xffffff,{uv:suv('MUTFAK'),skip:'xXyYZ'});
      B.quad('plain',mul(K0,.2,.09,.1),[[-.9,0,1.5],[.9,0,1.5],[.9,0,-1.5],[-.9,0,-1.5]],krm);
      lamps.push(V(.2,CH-.3,0).applyMatrix4(K0));B.box('bulb',K0,.2,CH-.2,0,.14,.18,.14,0xffffff);
    }
    {
      const O0=mul(IN,-2.4,0,4.2);
      B.quad('stone',mul(O0,0,.09,0),[[-2.2,0,2.4],[2.2,0,2.4],[2.2,0,-2.4],[-2.2,0,-2.4]],ser);
      B.quad('plain',mul(O0,-.1,.1,0),[[-.55,0,2.0],[.55,0,2.0],[.55,0,-2.0],[-.55,0,-2.0]],0x2f3b4c);
      B.box('metal',O0,1.65,.38,-.4,.6,.7,.75,0x22201e);
      cyl('metal',O0,1.65,1.65,-.4,.07,2.0,0x282624);
      rod('metal',V(1.65,2.6,-.4).applyMatrix4(O0),V(2.2,2.6,-.4).applyMatrix4(O0),.07,0x282624);
      B.box('plain',O0,-1.85,1.9,-1.8,.42,.75,.32,0xf6f6f4);
      B.box('glass',O0,-1.3,1.6,-2.28,1.35,.78,.06,0x1a2845);
      B.box('plain',O0,1.1,.45,2.32,1.6,.6,.09,0xf4f4f2);
      B.box('plain',O0,-.4,2.45,-2.32,.35,.35,.04,0xc8231c);
      B.box('plain',O0,-1.55,.35,.2,.85,.45,2.4,0xb89668);
      B.box('plain',O0,-1.95,.68,.2,.18,.55,2.4,0x8a3022);
      B.box('plain',O0,.2,.35,1.85,2.2,.45,.85,0x9e3a2a);
      B.box('plain',O0,2.26,1.05,1.05,.08,2.1,.9,0xf4f4f0);
      lamps.push(V(0,CH-.3,0).applyMatrix4(O0));B.box('bulb',O0,0,CH-.2,0,.16,.18,.16,0xffffff);
    }
    {
      const A0=mul(IN,-2.95,0,-2.6);
      B.quad('plain',mul(A0,.9,.09,0),[[-.8,0,2.0],[.8,0,2.0],[.8,0,-2.0],[-.8,0,-2.0]],0x222224);
      for(let i=0;i<5;i++)B.quad('plain',mul(A0,.9,.095,-1.5+i*.75),[[-.32,0,.32],[.32,0,.32],[.32,0,-.32],[-.32,0,-.32]],0xf0f0ee);
      B.box('wood',A0,1.45,1.05,-1.1,.42,2.1,1.65,0x7a4224);
      B.box('plain',A0,1.23,1.05,-1.5,.04,1.9,.55,0xeeeae2);
    }
    {
      const Y0=mul(IN,3.0,0,-3.9);
      B.box('plain',Y0,0,.32,-1.1,1.6,.5,2.0,0xf0eee8);
      B.box('plain',Y0,0,.78,-2.1,1.65,.55,.08,0xf6f6f4);
      B.box('wood',Y0,1.35,1.05,.6,.6,2.1,1.6,0x6e4e36);
      B.box('plain',Y0,-1.15,.28,-1.85,.45,.5,.4,0x1f1d1b);
      B.box('plain',Y0,-1.15,.42,.8,.5,.78,1.0,0xf6f6f4);
      B.quad('plain',mul(Y0,-.2,.09,.4),[[-.5,0,1.1],[.5,0,1.1],[.5,0,-1.1],[-.5,0,-1.1]],0x6e2432);
      lamps.push(V(0,CH-.3,0).applyMatrix4(Y0));B.box('bulb',Y0,0,CH-.2,0,.14,.18,.14,0xffffff);
    }
    {
      const R0=mul(IN,3.0,0,.3);
      B.box('plain',R0,.9,.3,-.4,1.3,.45,1.8,0xd9c2a8);
      B.box('plain',R0,-.9,.35,.3,1.2,.45,1.6,0xc8a898);
      cyl('plain',R0,.9,.62,.6,.35,.65,0xe0d0a0);
      lamps.push(V(0,CH-.3,0).applyMatrix4(R0));B.box('bulb',R0,0,CH-.2,0,.14,.18,.14,0xffffff);
    }
  }

  // avlu: kilit taş yol, kırmızı desen, saksılar, bahçe toprağı
  const I=at(0,0),yz=(m,x,z,w,d,y,c,a=0,s=.5)=>B.quad(m,at(x,z,a,y),[[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2]],c,s);
  yz('walk',158.9,705.6,4.6,14.4,.035,0xe6e2da,ro);yz('walk',158.6,708.4,1.9,1.9,.05,0xc4664e,ro+Math.PI/4);yz('walk',158.6,703.2,1.6,1.6,.05,0xc4664e,ro+Math.PI/4);yz('plain',152,702,8.4,8,.03,0x6b4f36);
  for(let i=0;i<7;i++)B.box('plain',at(152,698.8+i*1.05),0,.06,0,7.8,.13,.5,0x5c4229);
  for(let i=0;i<7;i++){const x=156.3,z=700.4+i*1.1,Q=at(x,z);cyl('stone',Q,0,.16,0,.19,.32,0xb5603c);cyl('leafy',Q,0,.46,0,.24,.36,i%2?0x4f8a3a:0x3f7a34,'sph');if(i%2)for(let k=0;k<4;k++){sb(1);cyl('plain',Q,Math.cos(k*1.7)*.16,.58,Math.sin(k*1.7)*.16,.05,.09,[0xd8432f,0xf2efe8,0xe9a0b8][i%3],'sph')}}
  // paslı çardak, üstünde asma
  for(const x of[156.8,160.2])for(const z of[704.8,709.2])cyl('metal',I,x,1.25,z,.04,2.5,0x5e3528);for(const z of[704.8,707,709.2])rod('metal',V(156.8,2.5,z),V(160.2,2.5,z),.035,0x5e3528);for(const x of[156.8,158.5,160.2])rod('metal',V(x,2.5,704.8),V(x,2.5,709.2),.035,0x5e3528);
  for(let i=0;i<11;i++)B.geo('leafy',G.sp,at(157+(i*.618%1)*3,705+(i*.38%1)*4,i,2.62).multiply(new T.Matrix4().makeScale(.55,.2,.55)),0x5a8a3c);
  // bahçe duvarı, beyaz kalpli kapı: sağ kanat aralık durur ki içeri girilsin
  const Z=713.1,KW=(x0,x1,h,c)=>{B.box('plaster',at((x0+x1)/2,Z),0,h/2,0,x1-x0,h,.28,c,{ao:1});B.box('conc',at((x0+x1)/2,Z),0,h+.04,0,x1-x0+.04,.08,.36,0xc9c2b4);solid((x0+x1)/2,Z,(x1-x0)/2,.15,0,h)};KW(147,155.6,1.75,0xe2d9c8);B.box('plain',at(160.65,Z),0,.95,0,.5,1.9,.4,BY);B.box('plain',at(160.65,Z),0,.55,0,.54,1.1,.44,TB);solid(160.65,Z,.26,.2,0,1.9);
  B.box('plaster',at(147.1,702),0,.7,0,.24,1.4,9.4,0xe2d9c8);solid(147.1,702,.14,4.7,0,1.4);B.box('plaster',at(154,697.4),0,.7,0,14,1.4,.24,0xe2d9c8);solid(154,697.4,7,.14,0,1.4);
  const pir=new T.ConeGeometry(.7071,1,4).rotateY(Math.PI/4).toNonIndexed();pir.computeVertexNormals();const BZ=0xf6f6f4,kanat=(K,w)=>{B.box('metal',K,w/2,.72,0,w,1.12,.05,BZ);for(const y of[.14,1.3,1.62,1.98])B.box('plain',K,w/2,y,0,w,.05,.06,BZ);for(const x of[0,w])B.box('plain',K,x,1.05,0,.07,1.95,.07,BZ);const n=Math.round(w/.24);for(let i=0;i<n;i++)for(let j=0;j<5;j++)for(const s of[1])B.geo('plain',pir,mul(K,w/n*(i+.5),.27+j*.22,.025).multiply(new T.Matrix4().makeRotationX(Math.PI/2)).multiply(new T.Matrix4().makeScale(w/n*.92,.045,.2)),BZ);
    const m=Math.max(1,Math.round(w/.62));for(let i=0;i<m;i++){const X=w/m*(i+.5);let p=null;for(let k=0;k<=12;k++){const t=k/12*Math.PI*2,a=V(X+.0085*16*Math.sin(t)**3,1.47+.0085*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)),0).applyMatrix4(K);if(p)rod('plain',p,a,.012,BZ);p=a}}for(let i=1;i<Math.round(w/.3);i++)B.box('plain',K,w/Math.round(w/.3)*i,1.8,0,.025,.36,.025,BZ)};
  kanat(at(155.7,Z),3.05);solid(157.22,Z,1.52,.08,0,2);kanat(at(160.35,Z,Math.PI-1.75),1.5);
  // asma kemeri: siyah boru, burma gövde, dallar
  {const cxx=158,N=22,yay=t=>V(cxx-Math.cos(t*Math.PI)*2.55,1.5+Math.sin(t*Math.PI)*2.1,Z);rod('metal',V(cxx-2.55,0,Z),yay(0),.04,0x1d1f22);rod('metal',V(cxx+2.55,0,Z),yay(1),.04,0x1d1f22);let p=yay(0),g=V(cxx-2.5,0,Z+.15);for(let i=1;i<=N;i++){const q=yay(i/N);rod('metal',p,q,.035,0x1d1f22);p=q;const h=i<4?V(cxx-2.55+Math.sin(i)*.08,i*.45,Z+.12):yay((i-3)/N).add(V(0,.05+Math.sin(i*2.1)*.07,Math.cos(i*1.7)*.09));rod('wood',g,h,.095-i*.0028,0x7a5c40);g=h;
      if(i>3)for(let k=0;k<3;k++){const a=i*2.4+k*2.1,e=h.clone().add(V(Math.cos(a)*.8,.55+.35*Math.sin(a*1.7),Math.sin(a)*.7));rod('wood',h,e,.016,0x9a7550);if(k<2){const f=e.clone().add(V(Math.cos(a)*.35,.45,Math.sin(a*2)*.3));rod('wood',e,f,.009,0xb08a60)}}if(i>3&&i%2)B.geo('leafy',G.sp,at(h.x,h.z,i,h.y+.35).multiply(new T.Matrix4().makeScale(.52,.36,.5)),0x5f9040)}}
  // evin çevresini kapatan duvar: kuzey, doğu ve yol tarafı; evin arkasından dolaşılır
  {const dv=(x0,z0,x1,z1,h)=>{const L=Math.hypot(x1-x0,z1-z0),X=Math.abs(x1-x0)>Math.abs(z1-z0),m=at((x0+x1)/2,(z0+z1)/2),w=X?L+.24:.24,d=X?.24:L+.24;B.box('plaster',m,0,h/2,0,w,h,d,0xe2d9c8,{ao:1});B.box('plain',m,0,.22,0,w+.04,.44,d+.04,TB);B.box('conc',m,0,h+.04,0,w+.1,.08,d+.1,0xc9c2b4);solid((x0+x1)/2,(z0+z1)/2,w/2,d/2,0,h)};
    dv(161,697.4,172.5,697.4,1.4);dv(172.5,697.4,172.5,714.3,1.4);dv(172.5,714.3,161,714.3,1.15);dv(161,714.3,161,713.3,1.15)}
  // saç çatılı sundurma
  for(const x of[147.6,154.6])cyl('wood',I,x,1.05,709.6,.06,2.1,0x7a5c40);B.quad('metal',I,[[147.2,2.0,713],[155.2,2.0,713],[155.2,2.35,709.3],[147.2,2.35,709.3]],0xb9c4cc);B.quad('metal',I,[[155.2,1.98,713],[147.2,1.98,713],[147.2,2.33,709.3],[155.2,2.33,709.3]],0x8a949c);for(let k=0;k<4;k++)B.box('wood',at(149+k*.5,711.6),0,.2+(k%2)*.3,0,.4,.35,1.4,0x9a7550);
  // ahır: iri serpme sıva, bordo saç kapı, bordo oluk, beyaz iniş borusu
  {const A=at(143.7,710.05,-.03),w=6.4,d=6.2,h=3.1;B.box('plaster',A,0,h/2,0,w,h,d,0xf0e4cc,{ao:1});B.box('plaster',A,0,h-.45,0,w+.03,.9,d+.03,0xcfc8ba);hip(A,w,d,h+.12,1.2,.4,0xe8c8b8);B.box('metal',A,0,h+.08,d/2+.42,w+.9,.15,.13,BO);const F=mul(A,-w/2,0,0,-Math.PI/2);B.box('metal',F,0,1.25,.04,2.6,2.5,.08,0x8c2430,{skip:'Z'});for(let i=0;i<13;i++)B.box('metal',F,-1.2+i*.2,1.25,.09,.05,2.5,.04,0xa03040,{skip:'Z'});cyl('plain',A,-w/2+.25,h/2,d/2+.1,.055,h-.1,0xf2f2f0);solid(143.7,710.05,w/2,d/2,-.03,h+1)}
  // karşı taraf: briket duvar, gri saç kapı, demir direk, ladinler
  for(const[a,b]of[[139,146.4],[150.6,157.6]]){B.box('stone',at((a+b)/2,722.6),0,.85,0,b-a,1.7,.22,0xd0997a);solid((a+b)/2,722.6,(b-a)/2,.13,0,1.7)}B.box('metal',at(148.5,722.6),0,.95,0,4.2,1.9,.07,0x9aa0a4);for(let i=0;i<14;i++)B.box('metal',at(146.55+i*.3,722.56),0,.95,0,.05,1.85,.05,0xb4babd);solid(148.5,722.6,2.1,.08,0,1.9);
  for(const[x,z,s]of[[144.5,728,1.15],[150.5,729,1.25],[177.5,692.9,.8]])tree('ladin',x,z,s);
  {const x=159.2,z=721.6,Hh=8.8;for(const a of[-1,1])for(const b of[-1,1])rod('metal',V(x+a*.17,0,z+b*.17),V(x+a*.1,Hh,z+b*.1),.025,0x8b9599);for(let i=0;i<14;i++)for(const b of[-1,1]){const s=i%2?1:-1,k=.17-.07*i/14;rod('metal',V(x+s*k,i*.62,z+b*k),V(x-s*k,(i+1)*.62,z+b*k),.013,0x8b9599)}for(const y of[7.2,7.9,8.6]){B.box('metal',at(x,z),0,y,0,1.3,.07,.07,0x7b8589);for(const s of[-.55,.55])cyl('plain',at(x,z),s,y+.1,0,.045,.14,0x7a4a38)}rod('metal',V(x,6.9,z),V(x,7.05,z-1),.03,0x9aa2a6);B.box('bulb',at(x,z-1.15),0,7,0,.22,.1,.5,0xffffff);lamps.push(V(x,6.8,z-1.2));solid(x,z,.2,.2,0,9,{thin:1});let p=V(x,7.9,z);const e=V(166,5.6,713);for(let i=1;i<=8;i++){const q=p.clone();q.lerpVectors(V(x,7.9,z),e,i/8);q.y-=Math.sin(i/8*Math.PI)*.35;rod('metal',p,q,.012,0x2a2a2a);p=q}}
  parking.push({k:'toros',x:150.4,z:714.7,a:-Math.PI/2+.02});parking.push({k:'uno',x:168.2,z:715.75,a:-Math.PI/2});
  // ahırın yanında makine sundurması: altında mavi kabinli traktör ve römorku, yanında biçerdöver
  yz('roadc',145.2,694.6,13.6,21.5,.03,0xf2ece0,0,.12);for(const x of[140.1,145.3])for(const z of[692.6,697.4,702.4]){cyl('wood',I,x,1.75,z,.08,3.5,0x7a5c40);solid(x,z,.12,.12,0,3.4,{thin:1})}for(const z of[692.6,697.4,702.4])rod('wood',V(139.9,3.72,z),V(145.5,3.4,z),.06,0x8a6a45);for(const x of[140.1,142.7,145.3])rod('wood',V(x,3.71-(x-140.1)*.056,692),V(x,3.71-(x-140.1)*.056,703),.05,0x8a6a45);
  B.quad('metal',I,[[139.6,3.84,703.2],[145.8,3.48,703.2],[145.8,3.48,691.8],[139.6,3.84,691.8]],0xb9c4cc);B.quad('metal',I,[[145.8,3.46,703.2],[139.6,3.82,703.2],[139.6,3.82,691.8],[145.8,3.46,691.8]],0x8a949c);for(let i=0;i<20;i++){sb(3);rod('metal',V(139.6,3.86,692+i*.58),V(145.8,3.5,692+i*.58),.022,0xa4b0b8)}lamps.push(V(142.7,3.2,697));
  parking.push({k:'traktorK',x:142.6,z:695.4,a:Math.PI},{k:'bicer',x:150.6,z:689.2,a:-Math.PI/2});
  // karşıdaki küçük köy petrolü: alçak beyaz saçak, iki pompa, mavi bantlı beyaz bina
  yz('walk',220,698,25,24,.032,0xf0e6d6,0,.3);const Q=at(216.5,700.5,.12);for(const s of[-3.4,3.4])for(const t of[-1.7,1.7]){cyl('metal',Q,s,1.6,t,.06,3.2,0xe4ddcc)}B.box('plain',Q,0,3.4,0,8.6,.55,5,0xe9ecee);B.box('plain',Q,0,3.1,0,8.2,.05,4.6,0xf6f6f2);B.box('conc',Q,0,.12,0,5.6,.24,1.5,0x6f9ec4);lamps.push(V(216.5,3,700.5));
  for(const s of[-1.5,1.5]){B.box('plain',Q,s,1.2,0,.75,1.95,.9,0xeceae4);B.box('glass',Q,s,1.75,0,.78,.45,.66,0x101820);B.box('plain',Q,s,1.15,0,.78,.35,.92,0x24282c);B.box('metal',Q,s*2.1,.75,0,.06,1.1,1.6,0x3f78a8);const p=V(s,0,0).applyMatrix4(Q);solid(p.x,p.z,.55,.7,-.12,2.2);pumps.push({x:p.x,z:p.z,t:s<0?'benzin':'mazot'});B.box('bulb',Q,s,3.05,0,1.2,.05,.4,0xffffff);rod('metal',V(s+.4,1.6,.3).applyMatrix4(Q),V(s+.55,.6,.4).applyMatrix4(Q),.025,0x16181a)}
  const K=at(229,697.5,-Math.PI/2);B.box('plain',K,0,1.65,0,11,3.3,5.4,0xf1efe9,{ao:1});B.box('conc',K,0,3.36,0,11.3,.14,5.7,0xcfc9bc);solid(229,697.5,2.7,5.5,0,4);const F=mul(K,0,0,2.7);B.box('plain',F,.6,2.85,.05,8.4,.95,.14,0x3a78ad);B.box('sign',F,.2,2.85,.14,4.6,.6,.05,0xffffff,{uv:suv('BOZKIR MARKET'),skip:'xXyYZ'});
  B.box('metal',F,-3,1.1,.05,1.1,2.2,.1,0xe8e8e6);B.quad('glass',mul(F,-3,1.4,.11),[[-.42,-.6,0],[.42,-.6,0],[.42,.6,0],[-.42,.6,0]],0x45545e);for(const x of[-.6,2.2]){B.quad('lit',mul(F,x,1.45,.05),[[-1.1,-.65,0],[1.1,-.65,0],[1.1,.65,0],[-1.1,.65,0]],0xffffff,1,[.01,.01,.24,.24]);for(let k=0;k<8;k++){sb(1);B.box('metal',F,x-1+k*.286,1.45,.1,.025,1.3,.025,0x3a3f44)}}
  B.quad('plain',F,[[-2.2,1.95,1.5],[3.6,1.95,1.5],[3.6,2.35,.12],[-2.2,2.35,.12]],0xf0ead8);B.quad('plain',F,[[-2.2,1.72,1.5],[3.6,1.72,1.5],[3.6,1.95,1.5],[-2.2,1.95,1.5]],0xe2dac4);doors.push({x:225.5,z:694.5,a:-Math.PI/2,k:'market',n:'Köy petrolü marketi',s:1});lamps.push(V(225,2.6,697));
  for(const z of[704.2,705.5]){B.box('plain',at(227.4,z),0,.62,0,1.1,1.05,1.1,0xeef0ee);B.box('metal',at(227.4,z),0,.06,0,1.2,.12,1.2,0x4a4f54);for(const y of[.3,.62,.94])B.box('metal',at(227.4,z),0,y,0,1.15,.03,1.15,0x9aa2a6)}for(const[x,z]of[[224.6,702.2],[212.4,703.4],[220.6,697.6]]){cyl('plain',at(x,z),0,.03,0,.2,.05,0xd8542a);B.geo('plain',G.cone,at(x,z,0,.33).multiply(new T.Matrix4().makeScale(.14,.6,.14)),0xe0602c);cyl('plain',at(x,z),0,.36,0,.085,.12,0xf4f2ec)}for(let i=0;i<4;i++){const y=[.4,.32,.4,.32][i];cyl('plain',at(225.3,699.4+i*.42),0,y,0,.13,y*2,[0xc8231c,0xc8231c,0x2f7a4a,0x7a4a32][i])}
  // petrolden eve dönen köşe: gri duvar, siyah kapı, ulu ladin, çöp kutusu
  {const x0=175.1,z0=714.7,dx=.643,dz=-.766,nx=.766,nz=.643,N=(t,o)=>[x0+dx*t+nx*o,z0+dz*t+nz*o],a=Math.atan2(-dz,dx),dv=(t0,t1)=>{const[x,z]=N((t0+t1)/2,4.3),M2=at(x,z,a),l=t1-t0;B.box('plaster',M2,0,.75,0,l,1.5,.28,0xe0d6c4,{ao:1});B.box('conc',M2,0,1.54,0,l+.04,.1,.4,0xd0c8b8);solid(x,z,l/2,.16,a,1.5)};dv(2.5,6);dv(10.2,24);
    const[gx,gz]=N(8.1,4.3),K2=at(gx,gz,a);B.box('metal',K2,0,.7,0,4.1,1.1,.05,0x2e3134);for(const y of[.14,1.28,1.72])B.box('metal',K2,0,y,0,4.1,.06,.07,0x26292c);for(const x of[-2.05,.5,2.05])B.box('metal',K2,x,.9,0,.08,1.75,.08,0x26292c);for(let i=0;i<18;i++)B.box('metal',K2,-1.95+i*.23,1.5,0,.025,.42,.025,0x26292c);solid(gx,gz,2.05,.08,a,1.8);
    const[tx,tz]=N(13.5,7);if(!binada(tx,tz,.6))tree('ladin',tx,tz,1.5);const[cx2,cz2]=N(12,3.5),C=at(cx2,cz2,a);B.box('metal',C,0,.7,0,1,.95,.75,0x5c6670,{taper:-.14});B.box('metal',C,0,1.2,0,1.2,.06,.92,0x4c555e);for(const s of[-.4,.4])cyl('plain',C,s,.12,.3,.1,.08,0x1a1a1a);solid(cx2,cz2,.55,.42,a,1.2)}
  // ===== Koçhisar'dan mahalle girişi: ortası çimli çift yol, iki yanda ladinler, bayraklı tak =====
  {const ax=260,az=420,bx=143,bz=462.9,L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,yN=(t,o)=>[ax+dx*t-dz*o,az+dz*t+dx*o],a=Math.atan2(dx,dz);
    const t0=30,t1=L-12,[mx,mz]=yN((t0+t1)/2,0),O=at(mx,mz,a),l=t1-t0;B.box('conc',O,0,.07,0,1.7,.14,l,0xd8d2c4);B.quad('leafy',mul(O,0,.15,0),[[-.72,0,l/2],[.72,0,l/2],[.72,0,-l/2],[-.72,0,-l/2]],0x6f9040);for(const s of[-1,1]){const E2=mul(O,0,0,s*(l/2-.35));cyl('metal',E2,0,.7,0,.03,1.4,0xaaaaaa);for(let k=0;k<4;k++)B.box('plain',E2,0,.75+k*.18,.04*s,.42,.17,.04,k%2?0xf4f4f0:0x1d1f22)}
    for(let t=26;t<L-6;t+=7.6)for(const s of[-1,1]){const[x,z]=yN(t,s*(9.6+Math.sin(t*3+s)*.7));if(!onRoad(x,z)&&!binada(x,z,1.5))tree('ladin',x,z,.92+.28*Math.abs(Math.sin(t*1.7+s)))}
    const tak=(tx,tz,a,gw)=>{const K3=at(tx,tz,a);for(const s of[-1,1]){const X=s*gw,P=(x,y,z)=>V(X+x,y,z).applyMatrix4(K3);for(const u of[-1,1])for(const v of[-1,1])rod('metal',P(u*.24,0,v*.24),P(u*.2,8,v*.2),.035,0xf2f2ee);for(let i=0;i<11;i++)for(const v of[-1,1]){rod('metal',P(-.24,i*.72,v*.23),P(.24,(i+1)*.72,v*.23),.018,0xf2f2ee);rod('metal',P(v*.23,i*.72,.24),P(v*.23,(i+1)*.72,-.24),.018,0xf2f2ee)}cyl('metal',K3,X,9.2,0,.04,2.4,0xf2f2ee);const p=P(0,0,0);solid(p.x,p.z,.35,.35,a,8);flag(p.x,9.6,p.z,.75)}
    B.box('metal',K3,0,7.95,0,gw*2,.08,.08,0xe8e8e4);B.box('metal',K3,0,6.35,0,gw*2,.06,.06,0xe8e8e4);for(const s of[0,Math.PI])B.box('sign',mul(K3,0,0,0,s),0,7.15,.05,Math.min(12.6,gw*1.8),Math.min(1.45,gw*.21),.06,0xffffff,{uv:suv('GÜLHÜYÜK\'E HOŞ GELDİNİZ'),skip:'xXyYZ'})};tak(...yN(50,0),a,8.2);tak(54.9,432.2,Math.atan2(15.6,15),6.4);
    // kavşak köşesinde kartal heykeli ve servi çalıları
    const kx=147,kz=481,Y=at(kx,kz,Math.atan2(204-kx,440-kz));cyl('conc',Y,0,.1,0,3,.2,0xd8d2c4);B.quad('leafy',mul(Y,0,.21,0),[[-2,0,2],[2,0,2],[2,0,-2],[-2,0,-2]],0x6f9040);B.box('stone',Y,0,.45,0,1.3,.5,1.3,0xf0e8d8);B.box('plain',Y,0,1.9,0,.95,2.5,.95,0xf4efe4);B.box('stone',Y,0,3.2,0,1.25,.2,1.25,0xf0e8d8);B.geo('stone',G.sph,mul(Y,0,3.45,0).multiply(new T.Matrix4().makeScale(.5,.3,.45)),0xb8b0a0);solid(kx,kz,.8,.8,0,4);
    const KR=0xe6e2d8,kr=(x,y,z,p,q,s,rx=0,rz=0)=>B.geo('plain',G.sph,mul(Y,x,y,z).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz))).multiply(new T.Matrix4().makeScale(p,q,s)),KR);kr(0,4.05,0,.27,.52,.28,.25);kr(0,4.62,.17,.16,.17,.2);B.geo('plain',G.cone,mul(Y,0,4.58,.42).multiply(new T.Matrix4().makeRotationX(Math.PI*.62)).multiply(new T.Matrix4().makeScale(.06,.2,.06)),0xc9a040);B.quad('plain',Y,[[-.2,3.6,-.25],[.2,3.6,-.25],[.32,3.3,-.7],[-.32,3.3,-.7]],KR);for(const s of[-1,1]){for(let i=0;i<6;i++){const u=i/5,x=.22+u*1.25,y=4.35+u*.95;const g=[[s*x,y,-.05],[s*(x+.27),y+.18,-.05],[s*(x+.3),y-.62+u*.25,-.16],[s*x,y-.75+u*.3,-.14]];B.quad('plain',Y,s>0?g:g.slice().reverse(),KR);B.quad('plain',Y,(s>0?g.slice().reverse():g).map(v=>[v[0],v[1],v[2]-.05]),KR)}rod('plain',V(s*.2,4.35,-.04).applyMatrix4(Y),V(s*1.75,5.5,-.04).applyMatrix4(Y),.055,KR)}
    for(const[u,v]of[[-1.9,-1.2],[1.9,-1.2]])for(let i=0;i<3;i++)B.geo('leafy',G.sp,mul(Y,u,.7+i*.75,v).multiply(new T.Matrix4().makeScale(.85-i*.2,.8,.85-i*.2)),0x5f8a3c)}
  // ana cadde boyunca üç telli demir direkler, karşı yanda ladinler (ks/ls: hangi yan)
  const hat=(yol,ks,zs,po=7.8,lo=8.6)=>{let kal=16,on2=null,lt=8;for(let i=0;i+1<yol.length;i++){const[a,b]=[yol[i],yol[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    for(;kal<L;kal+=44){const x=a[0]+dx*kal+dz*po*ks,z=a[1]+dz*kal-dx*po*ks;if(binada(x,z,1)||onRoad(x,z))continue;const D=at(x,z,Math.atan2(dx,dz)+(ks<0?Math.PI:0)),P=(u,v,w)=>V(u,v,w).applyMatrix4(D),h=8.6;for(const u of[-.2,.2])for(const v of[-.2,.2])rod('metal',P(u,0,v),P(u*.7,h,v*.7),.028,0x8b9599);for(let k=0;k<12;k++)for(const v of[-.19,.19])rod('metal',P(k%2?.19:-.19,k*.71,v),P(k%2?-.19:.19,(k+1)*.71,v),.014,0x8b9599);rod('metal',P(0,h,0),P(-2.3,h,0),.05,0x7b8589);rod('metal',P(-1.5,h,0),P(-1.5,6.4,0),.035,0x7b8589);for(const y of[6.4,7,7.6])rod('metal',P(0,y,0),P(-1.6,y,0),.03,0x7b8589);rod('metal',P(0,5.2,0),P(-1.5,6.4,0),.03,0x7b8589);const uc=[-.7,-1.5,-2.25].map(u=>{cyl('plain',D,u,h+.2,0,.07,.32,0x3a2a26);return P(u,h+.36,0)});solid(x,z,.25,.25,0,9,{thin:1});
      rod('metal',P(0,5.6,0),P(-1.7,5.9,0),.03,0x9aa2a6);B.box('bulb',D,-1.8,5.86,0,.5,.1,.22,0xffffff);const lp=P(-1.8,5.6,0);lamps.push(lp);if(on2)for(let j=0;j<3;j++){let p=on2[j];for(let k=1;k<=5;k++){const q=new T.Vector3().lerpVectors(on2[j],uc[j],k/5);q.y-=Math.sin(k/5*Math.PI)*.8;rod('metal',p,q,.012,0x2a2a2a);p=q}}on2=uc}kal-=L;
    for(;lt<L;lt+=11){const x=a[0]+dx*lt-dz*lo*ks,z=a[1]+dz*lt+dx*lo*ks;if(!binada(x,z,1.8)&&!onRoad(x,z)&&zs(z)&&!doors.some(d=>Math.hypot(d.x-x,d.z-z)<3))tree('ladin',x,z,.7+.4*Math.abs(Math.sin(lt+i)))}lt-=L}};
  hat([[136.2,494.2],[154,526.3],[167.5,559.2],[176.5,592.5],[187.7,639.9],[197.4,678.8],[212.7,713.3]],1,z=>z<690);hat([[-141.8,514.4],[-143.5,571.2],[-149.6,607.9],[-150.8,614.7],[-155.4,684.6],[-161.7,714.2]],1,()=>false,5.4);hat([[-141.8,514.4],[-143.5,571.2],[-149.6,607.9]],-1,()=>true,900,8.4);
}
