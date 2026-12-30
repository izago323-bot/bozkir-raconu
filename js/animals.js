// Hayvanlar: kangal, koyun, inek, kedi, tavuk, kuşlar. Tek çizim çağrısı/tür; eklemler gölgelendiricide döner
import * as T from 'three';import {clamp,lerp,damp,adiff,TAU,U,rng} from './util.js';import {height,collide,ISL,PL,shoreX} from './world.js';import * as AU from './audio.js';import {deckY} from './boats.js';
const R=Math.random,pick=a=>a[R()*a.length|0],CAP={koyun:34,inek:9,kedi:7,tavuk:14,kangal:3,kus:46,esek:3},VIS={koyun:170,inek:220,kedi:60,tavuk:70,kangal:120,kus:200,esek:200};
let G,S,D=null;const IM={};export const herd=[];export let dog=null;
const VP=`uniform vec3 pN,pH,pJ,pT;uniform vec2 lH[4],lK[4],lW[4];uniform float lN;attribute vec4 aA,aL,iA,iB,iC,fc;varying vec4 vC;varying vec3 vO;varying vec4 vI;
void rx(inout vec3 p,inout vec3 n,vec2 c,float a){float s=sin(a),k=cos(a);vec2 d=p.yz-c;p.yz=c+vec2(d.x*k-d.y*s,d.x*s+d.y*k);n.yz=vec2(n.y*k-n.z*s,n.y*s+n.z*k);}
void ry(inout vec3 p,inout vec3 n,vec2 c,float a){float s=sin(a),k=cos(a);vec2 d=p.xz-c;p.xz=c+vec2(d.x*k+d.y*s,-d.x*s+d.y*k);n.xz=vec2(n.x*k+n.z*s,-n.x*s+n.z*k);}
void an(inout vec3 p,inout vec3 n){float ph=iA.x,am=iA.y,st=max(iB.w,0.),li=max(-iB.w,0.);int id=int(aL.x*255.+.5);
 #ifdef KUS
 if(id==6||id==7){float s=id==6?1.:-1.,fo=st;float u=aL.y;float f=(sin(ph-u*1.1)*(.55+u*.35))*am*(1.-fo)-fo*.15;vec2 d=vec2((p.x*s-.03),p.y-.018);d.x*=1.-fo*.93;p.z-=u*.17*fo;p.y-=u*.03*fo;d=vec2(d.x*cos(f)-d.y*sin(f),d.x*sin(f)+d.y*cos(f));p.x=s*(.03+d.x);p.y=.018+d.y;}
 else if(aA.z>.5)p.z-=(1.-st)*.05,p.y+=(1.-st)*.05;rx(p,n,pH.yz,iB.x*aA.y);
 #else
 if(id>0&&id<5){int i=id-1;bool fr=lN<3.||i<2;float o=i==0?0.:i==1?3.14159:i==2?3.5:.36;if(lN<3.&&i==1)o=3.14159;float sw=sin(ph+o),up=max(0.,cos(ph+o))*am;float h=-sw*am*.5,k=0.,w=0.;
  if(lN<3.){k=up*.5;w=-up*.7;}else if(fr){k=-up*.55;w=up*1.35;h+=-up*.1;h+=st*.52;w+=-st*.02;h+=-li*.35;k+=-li*.75;w+=li*2.55;}else{h+=-up*.25;k=up*.75;w=-up*.7;h+=-st*.75-li*.7;k+=st*1.62+li*1.3;w+=-st*1.05-li*1.45;}
  rx(p,n,lW[i],w*aL.w);rx(p,n,lK[i],k*aL.z);rx(p,n,lH[i],h*aL.y);}
 #ifdef TAV
 float hr=aA.z;if(iC.w<.5)p=mix(p,p.z<-.02?vec3(0.,.26,-.1):vec3(0.,.352,.118),hr);ry(p,n,vec2(0.,pT.z),0.);p.x+=sign(p.x)*aA.w*iB.z*.05;
 #else
 rx(p,n,pJ.yz,iB.y*aA.z*.55);ry(p,n,pT.xz,iB.z*aA.w);if(iB.z>0.)rx(p,n,pT.yz,-iC.w*0.);
 #endif
 rx(p,n,pH.yz,iB.x*aA.y);ry(p,n,pH.xz,iA.w*aA.y);rx(p,n,pN.yz,iA.z*aA.x);ry(p,n,pN.xz,iA.w*.5*aA.x);
 #ifdef TAV
 p.z+=sin(ph*2.)*.02*am*aA.x;
 #endif
 if(st>0.)rx(p,n,vec2(lH[2].x,lH[2].y),-.55*st);p.y-=st*lH[2].x*.42+li*lH[0].x*.62;
 #endif
}`;
// durağan hayvan (kafes, muayene masası): türün gövdesi, düz renkli tek ağ
const DU={};export function duran(k,ton=[1,1,1],s=1){const q=IM[k]?.im.geometry;if(!q)return null;const id=k+ton;const g=DU[id]??=(()=>{const e=new T.BufferGeometry;e.setIndex(q.index);e.setAttribute('position',q.attributes.position);e.setAttribute('normal',q.attributes.normal);const f=q.attributes.fc,c=new Float32Array(f.count*3);for(let i=0;i<f.count;i++){const t=f.getW(i)>.02;for(let j=0;j<3;j++)c[i*3+j]=f.getComponent(i,j)**2*(t?ton[j]:1)}e.setAttribute('color',new T.BufferAttribute(c,3));return e})();const m=new T.Mesh(g,DU.m??=new T.MeshStandardMaterial({vertexColors:true,roughness:.92}));m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;return m}
function load(M){if(D)return;D=M;}
function mk(k){const m=D[k],s=atob(m.b),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);const v=m.v,q=m.q;let o=0;const P=new Float32Array(v*3),d=new DataView(b.buffer);for(let i=0;i<v*3;i++,o+=2)P[i]=d.getInt16(o,true)*q/32767;const N=new Int8Array(b.buffer.slice(o,o+v*3));o+=v*3;const C=b.slice(o,o+v*4);o+=v*4;const A=b.slice(o,o+v*4);o+=v*4;const L=b.slice(o,o+v*4);o+=v*4;const X=new Uint16Array(m.t*3);for(let i=0;i<X.length;i++,o+=2)X[i]=d.getUint16(o,true);
  const g=new T.InstancedBufferGeometry,n=CAP[k];g.setIndex(new T.BufferAttribute(X,1));g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3,true));g.setAttribute('fc',new T.BufferAttribute(C,4,true));g.setAttribute('aA',new T.BufferAttribute(A,4,true));g.setAttribute('aL',new T.BufferAttribute(L,4,true));const I=['iA','iB','iC'].map(a=>{const t=new T.InstancedBufferAttribute(new Float32Array(n*4),4);t.setUsage(T.DynamicDrawUsage);g.setAttribute(a,t);return t});
  const l=m.legs,z2=i=>{const a=l.map(q=>new T.Vector2(...q[i]));while(a.length<4)a.push(new T.Vector2);return a},v3=a=>new T.Vector3(...a),u={pN:{value:v3(m.neck)},pH:{value:v3(m.head)},pJ:{value:v3(m.jaw)},pT:{value:v3(m.tail)},lH:{value:z2(1)},lK:{value:z2(2)},lW:{value:z2(3)},lN:{value:l.length}};
  const df=(k=='kus'?'#define KUS\n':k=='tavuk'?'#define TAV\n':'')+(k=='inek'?'#define INEK\n':k=='kedi'?'#define KEDI\n':'');
  const mt=new T.MeshStandardMaterial({roughness:.92,side:k=='kus'?T.DoubleSide:T.FrontSide});mt.onBeforeCompile=s=>{Object.assign(s.uniforms,U,u);s.vertexShader=df+VP+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 aP=position,objectNormal=normal;an(aP,objectNormal);vC=fc;vO=position;vI=iC;').replace('#include <begin_vertex>','vec3 transformed=aP;');
    s.fragmentShader=df+`varying vec4 vC;varying vec3 vO;varying vec4 vI;uniform vec3 uSun,uGlow;uniform float uNight;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`vec3 bc=vC.rgb;bc*=bc;float fu=vC.a;
 #ifdef INEK
 float pt=n3(vO*vec3(2.6,2.6,2.2)+vI.w*7.);bc=mix(bc,vI.rgb*(.7+.5*n3(vO*30.)),smoothstep(.47,.52,pt)*step(.08,fu));
 #else
 bc*=mix(vec3(1.),vI.rgb,step(.02,fu));
 #endif
 #ifdef KEDI
 bc*=mix(1.,.45+.55*smoothstep(.35,.6,abs(sin(vO.z*48.+n3(vO*20.)*3.))),step(.5,vI.w)*step(.02,fu));
 #endif
 bc*=1.+fu*(n3(vO*vec3(70.,34.,46.))*.55-.3);diffuseColor.rgb=bc;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.45,1.,step(.02,vC.a));').replace('#include <fog_fragment>',`{float fd=vFogDepth*fogDensity;float ff=1.-exp(-fd*fd);vec3 vd=normalize(-vViewPosition);float sa=pow(max(dot(vd,normalize((viewMatrix*vec4(uSun,0.)).xyz)),0.),5.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uGlow,sa*.75),ff);}`)};mt.customProgramCacheKey=()=>'hv'+df;
  const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dm.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=df+VP+'\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 aP=position,aN=normal;an(aP,aN);vec3 transformed=aP;')};dm.customProgramCacheKey=()=>'hvd'+df;
  const im=new T.InstancedMesh(g,mt,n);im.customDepthMaterial=dm;im.castShadow=k!='kus';im.receiveShadow=true;im.frustumCulled=false;im.count=0;im.name=k;S.add(im);IM[k]={im,I}}
const TINT={koyun:[[1,1,1],[.95,.9,.82],[.32,.25,.2]],inek:[[.03,.025,.022],[.22,.09,.035],[.36,.22,.11]],kedi:[[.95,.5,.18],[.32,.31,.32],[.08,.08,.085],[1,.97,.92]],tavuk:[[.5,.17,.05],[1,.97,.9],[.12,.09,.08],[.65,.38,.14]],kangal:[[1,1,1]],esek:[[1,1,1]],kus:[[.95,.96,1],[.33,.36,.42],[.05,.05,.06]]};
const SP={koyun:[.9,3.4,7],inek:[.7,2.4,3.4],kedi:[.8,5.2,15],tavuk:[.5,2.8,24],kangal:[1.5,6.4,7.5],esek:[.95,3,4.6]};
export class Hayvan{constructor(k,x,z,o={}){Object.assign(this,{k,x,z,hx:x,hz:z,r:6,a:R()*TAU,v:0,ph:R()*9,am:0,nk:0,hd:0,hy:0,jw:0,tl:0,st:0,stT:0,s:.92+R()*.16,t:R()*5,m:'dur',tint:pick(TINT[k]),pt:R()>.5?1:0,y:0},o);herd.push(this);this.ty()}
  ty(){this.y=height(this.x,this.z)+(Math.abs(this.x)<160&&Math.abs(this.z)<160?.16:0);const d=deckY(this.x,this.z);if(d!=null&&d>this.y)this.y=d}
  remove(){const i=herd.indexOf(this);if(i>=0)herd.splice(i,1);this.gone=true}
  git(dt,x,z,sp){const dx=x-this.x,dz=z-this.z,d=Math.hypot(dx,dz);if(d<.12)return d;this.a+=adiff(this.a,Math.atan2(dx,dz))*Math.min(1,dt*(sp>2?7:3));this.v=damp(this.v,Math.min(sp,d*3+.2),4,dt);return d}
  // eklem değerleri: yürüyüş, otlama, kuyruk
  place(dt){const k=this.k,q=SP[k];if(this.herd)this.ty();this.ph+=this.v*dt*q[2]/this.s;this.am=damp(this.am,this.v>.08?Math.min(1.15,.35+this.v*(k=='tavuk'?1.2:k=='kedi'?.28:.3)):0,8,dt);const e=this.m;let n=0,h=0,s=0,j=0;const t=G.time+this.t*7;
    if(e=='otla'){n=k=='inek'?1.25:k=='esek'?1.2:1.32;h=k=='inek'?.05:-.12;j=Math.max(0,Math.sin(t*5))*.35}if(e=='ye'){n=1.35+Math.max(0,Math.sin(t*6))*.35;h=.5}if(e=='yat'){s=-1;j=Math.max(0,Math.sin(t*3.2))*.3}if(e=='otur')s=1;if(this.bk>0){this.bk-=dt;n=-.12;j=Math.max(0,Math.sin(this.bk*22));h=-.15}
    const f=1-Math.exp(-dt*4);this.nk+=(n-this.nk)*f;this.hd+=(h-this.hd)*f;this.jw+=(j-this.jw)*(1-Math.exp(-dt*18));this.st+=(s-this.st)*(1-Math.exp(-dt*3.2));this.hy=damp(this.hy,clamp(this.ly??Math.sin(t*.31)*Math.sin(t*.17)*.7,-.9,.9)*(e=='otla'||e=='ye'?.25:1),3,dt);
    this.tl=k=='kangal'?Math.sin(t*(this.mut>0?13:4))*(this.mut>0?.6:.18):k=='tavuk'?this.kn||0:k=='kedi'?Math.sin(t*1.3)*.5:Math.sin(t*2.1)*.35*Math.max(0,Math.sin(t*.4));if(this.mut>0)this.mut-=dt;if(this.kn>0)this.kn-=dt*1.5}
  tick(dt,P,D){const k=this.k,q=SP[k];this.t-=dt;this.ly=null;const car=P.car,cx=car?car.x:P.x,cz=car?car.z:P.z,sp=car?Math.abs(car.vf||0):P.v,ds=Math.hypot(cx-this.x,cz-this.z);
    if(k!='kangal'&&this.m!='kac'&&(ds<(car?4+sp*.5:k=='kedi'?1.6+sp*.35:1.1+sp*.45)&&sp>(k=='inek'||k=='esek'?2.5:1.9)||this.urk>0)){this.m='kac';this.t=1.3+R()*1.4;this.ka=Math.atan2(this.x-cx,this.z-cz)+(R()-.5)*.9;this.urk=0;if(k=='tavuk'){AU.fx.tavuk?.(clamp(1-D/20)*2);this.kn=1}if(k=='koyun'&&R()<.4)AU.fx.sheep?.(clamp(1.1-D/25));if(k=='kedi')AU.fx.miyav?.(.6)}
    if(this.m=='kac'){this.git(dt,this.x+Math.sin(this.ka)*4,this.z+Math.cos(this.ka)*4,q[1]);if(this.t<0){this.m='dur';this.t=2+R()*3}}
    else if(this.m=='git'){if(this.git(dt,this.gx,this.gz,q[0])<.5||this.t<0){this.m='dur';this.t=1+R()*2}}
    else{this.v=damp(this.v,0,5,dt);if(ds<4&&!car&&k!='tavuk')this.ly=adiff(this.a,Math.atan2(P.x-this.x,P.z-this.z));if(this.t<0){const r=R();if(r<.4){const a=R()*TAU,d=this.r*Math.sqrt(R());this.gx=this.hx+Math.cos(a)*d*(this.rx||1);this.gz=this.hz+Math.sin(a)*d;this.m='git';this.t=9}else{this.m=k=='kedi'?(r<.8?'otur':'dur'):k=='tavuk'?'ye':r<.85?'otla':r<.94||k=='koyun'?'dur':'yat';this.t=4+R()*8;if(D<26&&R()<.3)k=='koyun'?AU.fx.sheep?.(clamp(1.1-D/26)):k=='inek'?AU.fx.inek?.(clamp(1.1-D/30)):k=='esek'?AU.fx.esek?.(clamp(1.1-D/34)):k=='tavuk'?AU.fx.tavuk?.(clamp(1-D/18)*.6):k=='kedi'&&AU.fx.miyav?.(clamp(1-D/14)*.6)}}}
    if(this.v>.02){this.x+=Math.sin(this.a)*this.v*dt;this.z+=Math.cos(this.a)*this.v*dt;const h=collide(this.x,this.z,k=='inek'?.6:k=='esek'?.45:.3,this.y+.3);if(h.hit){this.x=h.x;this.z=h.z;if(this.m=='kac')this.ka+=dt*3}if(height(this.x,this.z)<-1.9&&deckY(this.x,this.z)==null){this.ka=Math.atan2(this.hx-this.x,this.hz-this.z);this.gx=this.hx;this.gz=this.hz;this.x+=Math.sin(this.ka)*dt*3;this.z+=Math.cos(this.ka)*dt*3}this.ty()}}}
// ---------- Karabaş: takip eden kangal ----------
class Kopek extends Hayvan{constructor(x,z){super('kangal',x,z,{s:1.06,m:'otur'});this.ad='Karabaş';this.dost=0;this.kal=0;this.kk=0}
  tick(dt,P,D){this.t-=dt;this.kk-=dt;this.ly=null;const b=()=>{this.bk=.55;AU.fx.kopek?.(clamp(1.3-D/30))};const E=G.peds;let foe=null;
    if(this.dost){let bd=11;for(const p of E)if((p.enemy&&p.agro||p.foe===P)&&p.hp>0){const d=Math.hypot(p.x-this.x,p.z-this.z);if(d<bd){bd=d;foe=p}}}
    if(foe&&!P.car){this.m='git';const d=this.git(dt,foe.x,foe.z,6.4);if(d<1.5){this.v=damp(this.v,0,9,dt);if(this.kk<0){this.kk=1.5+R();b();AU.fx.hirla?.();foe.hurt(9,this.x,this.z,'n')}}else if(this.kk<0&&R()<dt*2)b()}
    else if(this.dost&&!this.kal&&!P.car&&!G.room){if(D>46){const a=G.cam.yaw+Math.PI;this.x=P.x+Math.sin(a)*13;this.z=P.z+Math.cos(a)*13;const h=collide(this.x,this.z,.5,P.y);this.x=h.x;this.z=h.z;this.v=5}
      const s=P.a+2.3,tx=P.x+Math.sin(s)*1.7,tz=P.z+Math.cos(s)*1.7,d=Math.hypot(tx-this.x,tz-this.z);if(D>3.1||P.v>1&&d>1){this.m='git';this.git(dt,tx,tz,D>6?6.6:Math.max(1.4,P.v*1.05));this.t=2.5}else{this.v=damp(this.v,0,7,dt);this.ly=adiff(this.a,Math.atan2(P.x-this.x,P.z-this.z));if(this.t<0)this.m=this.t<-14?'yat':'otur';else if(this.m!='otur'&&this.m!='yat')this.m='dur'}}
    else{this.v=damp(this.v,0,6,dt);if(D<9)this.ly=adiff(this.a,Math.atan2(P.x-this.x,P.z-this.z));if(this.t<0){this.t=8+R()*8;this.m=R()<.6?'otur':'yat'}if(!this.dost&&D<14&&P.v>3.5&&!P.car&&this.kk<0){this.kk=6;b()}if(P.car&&D<16&&Math.abs(P.car.vf)>9&&this.kk<0){this.kk=5;b()}}
    if(this.v>.02){this.x+=Math.sin(this.a)*this.v*dt;this.z+=Math.cos(this.a)*this.v*dt;const h=collide(this.x,this.z,.32,this.y+.3);if(h.hit){this.x=h.x;this.z=h.z}this.ty();if(height(this.x,this.z)<-2&&deckY(this.x,this.z)==null){this.y=-2.75;this.m='git'}}}}
// ---------- kuşlar ----------
class Kus extends Hayvan{constructor(x,z,o){super('kus',x,z,o);this.s=(o.mr?1.25:.72)*(.9+R()*.2);this.tint=TINT.kus[o.mr?0:R()<.8?1:2];this.h=0;this.uc=o.mr?1:0;this.cr=o.mr?14+R()*22:0;this.w=(R()<.5?-1:1)*(.16+R()*.14);this.th=R()*TAU;if(!this.uc)this.ty();else this.h=7+R()*14;this.am=1}
  tick(dt,P,D){this.t-=dt;if(this.mr){this.th+=this.w*dt;const x=this.hx+Math.cos(this.th)*this.cr,z=this.hz+Math.sin(this.th)*this.cr*.7,y=height(this.hx,this.hz)*0-2+this.h+Math.sin(this.th*2.3)*2;this.a=Math.atan2(x-this.x,z-this.z);this.x=x;this.z=z;this.y=y;const g=Math.sin(G.time*.5+this.t)>.1;this.ph+=dt*(g?3:9);this.am=damp(this.am,g?.16:.8,3,dt);this.st=0;this.hd=0;return}
    const c=P.car||P;if(this.uc<=0){if(Math.hypot(c.x-this.x,c.z-this.z)<(P.car?11:4.2+P.v*.6)||G.kusUrk>0){this.uc=1;this.t=2.6+R()*2;this.ka=Math.atan2(this.x-c.x,this.z-c.z)+(R()-.5);this.vy=3+R()*1.6;if(R()<.25)AU.fx.kanat?.();return}this.st=1;this.am=0;this.hd=Math.max(0,Math.sin(G.time*5+this.pt*3+this.cr))*(Math.sin(G.time*.7+this.hx)>0?1.1:.1);if(this.t<0){this.t=.4+R()*2;this.a+=(R()-.5)*1.6;this.x+=Math.sin(this.a)*.14;this.z+=Math.cos(this.a)*.14}return}
    this.st=damp(this.st,0,12,dt);this.am=1;this.ph+=dt*26;const back=this.t<0;if(back){const d=Math.hypot(this.hx-this.x,this.hz-this.z);if(Math.hypot(c.x-this.hx,c.z-this.hz)<9&&d<30){this.hx+=(R()-.5)*18;this.hz+=(R()-.5)*18}this.ka+=adiff(this.ka,Math.atan2(this.hx-this.x,this.hz-this.z))*dt*3;const g=height(this.hx,this.hz)+.17;this.vy=d<16?(g-this.y)*.9:0;if(d<1.2&&this.y-g<.35){this.uc=0;this.ty();this.t=1;return}}else this.vy=damp(this.vy,.4,1,dt);this.a=this.ka;const v=back?Math.min(8,Math.hypot(this.hx-this.x,this.hz-this.z)*.9+1.2):8;this.x+=Math.sin(this.a)*v*dt;this.z+=Math.cos(this.a)*v*dt;this.y=Math.max(this.y+this.vy*dt,height(this.x,this.z)+.1)}
  place(){}}
export async function initAnimals(scene,g){G=g;S=scene;load((await import('./hayvan_veri.js')).default);for(const k in CAP)mk(k);const r=rng(12),M=ISL[1];
  for(let i=0;i<13;i++)new Hayvan('koyun',M.x+4+(r()-.5)*30,M.z+8+(r()-.5)*20,{r:9,hx:M.x+4,hz:M.z+8,rx:1.4,tint:TINT.koyun[r()<.85?i%2:2]});for(let i=0;i<4;i++)new Hayvan('inek',M.x-18+i*5,M.z+26+r()*6,{r:9,pt:r()*3});
  G.esek=new Hayvan('esek',M.x-9,M.z-15,{r:3.2,s:1});
  for(let i=0;i<6;i++)new Hayvan('koyun',PL.muhtar.x-34+r()*14,PL.muhtar.z+44+r()*14,{r:8});for(let i=0;i<3;i++)new Hayvan('inek',PL.tarla.x-34+i*6,PL.tarla.z-40+r()*8,{r:10,pt:r()*3});
  for(let i=0;i<9;i++)new Hayvan('tavuk',PL.ev.x+9+r()*6,PL.ev.z-6+r()*8,{r:4,pt:i?0:1,tint:i?TINT.tavuk[i%4]:TINT.tavuk[0],s:i?.95:1.12});
  for(let i=0;i<6;i++)new Hayvan('tavuk',ISL[2].x-14.5+r()*4,ISL[2].z-13.5+r()*4,{r:3.4,pt:i?0:1,tint:TINT.tavuk[i%4]});
  for(const[x,z]of[[PL.kahve.x+7,PL.kahve.z-3],[PL.cafe.x-6,PL.cafe.z+7],[PL.firin.x+6,PL.firin.z-5],[PL.pazar.x+9,PL.pazar.z+4],[PL.iskele.x-12,PL.iskele.z+3]])new Hayvan('kedi',x,z,{r:5});
  for(let i=0;i<14;i++)new Kus(PL.meydan.x+(r()-.5)*20,PL.meydan.z+(r()-.5)*16,{});for(let i=0;i<8;i++)new Kus(PL.cami.x+18+(r()-.5)*12,PL.cami.z+20+(r()-.5)*10,{});for(let i=0;i<12;i++){const z=-540+i*19;new Kus(shoreX(z)+8+r()*18,z,{mr:1})}
  dog=G.dog=new Kopek(PL.ev.x+6,PL.ev.z+3);G.animal=(k,x,z)=>new Hayvan(k,x,z,{herd:1})}
// en yakın sevilecek hayvan
export function nearAnimal(P,r=1.7){let b=null,bd=r;for(const h of herd){if(h.k=='kus'||h.k=='tavuk'||h.herd||h.ag||h.v>1.2)continue;const d=Math.hypot(h.x-P.x,h.z-P.z)-(h.k=='inek'?.7:h.k=='esek'?.5:0);if(d<bd){bd=d;b=h}}return b}
export const AD={koyun:'Koyunu sev',inek:'İneği sev',esek:'Eşeği sev',kedi:'Kediyi sev',kangal:'Karabaş\'ı sev'};
export function call(){if(!dog)return null;const P=G.P;if(!dog.dost)return 'Önce Karabaş\'la tanış. Can\'ın evinin önünde bekliyor';AU.fx.islik?.();if(dog.kal||Math.hypot(dog.x-P.x,dog.z-P.z)>12){dog.kal=0;return 'Karabaş geliyor'}dog.kal=1;dog.m='otur';dog.t=9;return 'Karabaş burada bekliyor'}
export function startle(x,z,r=26){for(const h of herd)if(h.k!='kangal'&&Math.hypot(h.x-x,h.z-z)<r){if(h.k=='kus')h.uk=1;else h.urk=1}G.kusUrk=.3}
const m4=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler(0,0,0,'YXZ'),v1=new T.Vector3,v2=new T.Vector3;
// kışın koyun, inek ve tavuk ağılda durur; değişim uzaktayken olur
const AGIL=/^(koyun|inek|tavuk)$/;
export function updateAnimals(dt){if(!D)return;const P=G.P;if(G.kusUrk>0)G.kusUrk-=dt;for(const k in IM)IM[k].im.count=0;if(G.room){for(const k in IM)IM[k].im.visible=false;return}const c=U.uCam.value;
  for(const h of herd){const d=Math.hypot(h.x-P.x,h.z-P.z);if(!h.herd&&!h.tut&&AGIL.test(h.k)){const k=G.karK>.35;if(k!=!!h.ag&&(d>75||h.D===undefined))h.ag=k;if(h.ag){h.D=d;continue}}const dc=Math.hypot(h.x-c.x,h.z-c.z);h.D=d;if(Math.min(d,dc)>VIS[h.k]&&h!==dog)continue;if(!h.herd&&!h.tut)h.tick(dt,P,d);if(!h.herd)h.place(dt);if(dc>VIS[h.k])continue;const o=IM[h.k],i=o.im.count;if(i>=CAP[h.k])continue;o.im.count++;const[A,B,C]=o.I,k=i*4;
    let px=0;if(h.k!='kus'&&h.k!='tavuk'&&d<70){const s=.4;px=Math.atan2(height(h.x-Math.sin(h.a)*s,h.z-Math.cos(h.a)*s)-height(h.x+Math.sin(h.a)*s,h.z+Math.cos(h.a)*s),s*2)*(1-Math.abs(h.st))}E.set(px,h.a,h.k=='kus'&&h.mr?h.w*1.6:0);Q.setFromEuler(E);m4.compose(v1.set(h.x,h.y+(h.k=='kus'?.105*h.s*h.st:0),h.z),Q,v2.setScalar(h.s));o.im.setMatrixAt(i,m4);A.array[k]=h.ph%TAU;A.array[k+1]=h.am;A.array[k+2]=h.nk;A.array[k+3]=h.hy;B.array[k]=h.hd;B.array[k+1]=h.jw;B.array[k+2]=h.tl;B.array[k+3]=h.st;C.array.set(h.tint,k);C.array[k+3]=h.pt}
  for(const k in IM){const o=IM[k];o.im.visible=o.im.count>0;if(o.im.count){o.im.instanceMatrix.needsUpdate=true;for(const a of o.I)a.needsUpdate=true}}}
