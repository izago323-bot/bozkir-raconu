// Yol arkadaşı: Gökçe ya da Umay Can'la birlikte yürür, arabaya biner, eve girer. Bir de masada kadeh ve oturma yardımcıları
import * as T from 'three';import {adiff,damp,lerp,sm} from './util.js';import {height,doors,collide,LAKE} from './world.js';import {Ped,speak} from './npc.js';import {bardak} from './sofra.js';import {EVX} from './life.js';import * as AU from './audio.js';import {bakePerson} from './people.js';
const R=Math.random,pick=a=>a[R()*a.length|0],V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{w,tw}=EVX;let G,C,H;const Y=[];
export const yaninda=k=>Y.find(y=>y.k==k);
const LAF={gokce:['Hava bugün güzel, iyi ki çıktık.','Nereye gidiyoruz Can?','Uno\'nun sesi değişmiş sanki.','Bir çay içeriz dönüşte.','Not alıyorum, bu haber olur.'],umay:['Baba, bana yarış yapalım mı?','Baba, dondurma alalım mı?','Baba bak, kuş!','Büyüyünce ben de Uno süreceğim.','Baba, elimi tut.','Bugün okulda sana resim yaptım.']};
let tkM=null;const tekneye=(k,c)=>{const e=new T.Mesh(bakePerson(k=='umay'?'umay':'gokce',c.k=='tekne'?'sit':'jet'),tkM??=new T.MeshStandardMaterial({vertexColors:true,roughness:.85})),j=c.k=='jetski';e.position.set(j?0:k=='umay'?.62:-.62,c.s.seatY+(j?.04:-.02),c.s.seat[1]-(j?k=='umay'?.42:yaninda('umay')?.86:.62:.75));e.castShadow=true;c.body.add(e);return e};
const arkaya=(k,c)=>{if(c.s.boat)return tekneye(k,c);const b=c.person?.(k=='umay'?'umay':'gokce',k=='umay'?.32:-c.s.seat[0]);if(!b)return null;if(k=='umay'&&c.s.L>3&&!c.s.bike){b.position.z-=.86}return b};
export function al(k,p,o={}){if(yaninda(k))return;p??=G.mkPed(k,G.P.x-.8,G.P.z-.8,G.P.a,{name:k=='umay'?'Umay':'Gökçe',spk:k=='umay'?'f1':'gokce',sohbet:LAF[k],story:true});const y={k,p,yan:k=='umay'?1:-1,lt:30,oda:G.room||null,...o};p.dokunma=1;p.fixed=0;p.esl=1;p.sit=0;p.pose=null;p.up=1;p.y0=undefined;p.wp=null;p.gone=false;p.rig.setPose(null);p.rig.ik=[null,null];p.cmd=dt=>izle(y,dt);if(!G.peds.includes(p))G.peds.push(p);C.scene.add(p.rig.root);p.rig.root.visible=true;Y.push(y);return y}
export function birak(k){const i=Y.findIndex(y=>y.k==k);if(i<0)return;const y=Y[i];Y.splice(i,1);y.b?.removeFromParent();y.arac=null;y.p.cmd=null;y.p.esl=0;return y.p}
const koy=y=>{const P=G.P,p=y.p;for(const[r,o]of[[1,.6],[.9,0],[.2,.9],[0,-.9],[0,0]]){const x=P.x-Math.sin(P.a)*r+Math.cos(P.a)*o*y.yan,z=P.z-Math.cos(P.a)*r-Math.sin(P.a)*o*y.yan;p.x=x;p.z=z;if(!collide(x,z,.28,P.y).hit)break}p.a=P.a;p.v=0;p.y0=undefined;p.so=0;p.place()};
// suya girmez: Can yüzerken kıyıda bekler, derinde kaldıysa son kuru yere döner
const derin=(x,z)=>x<2000&&height(x,z)<LAKE.y-.4&&Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+60;
function izle(y,dt){const P=G.P,p=y.p,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz);if(y.sahne)return y.sahne(dt);if(derin(p.x,p.z)){if(y.kuru){p.x=y.kuru[0];p.z=y.kuru[1];p.v=0;p.y0=undefined;p.place()}else if(!derin(P.x,P.z))koy(y)}else if(!G.room)y.kuru=[p.x,p.z];if(P.sw?.on||derin(P.x,P.z)||derin(p.x+dx/(d||1)*1.2,p.z+dz/(d||1)*1.2)&&d<17){p.v=damp(p.v,0,8,dt);p.a+=adiff(p.a,Math.atan2(dx,dz))*Math.min(1,dt*3);if((y.kiy=(y.kiy||3)-dt)<0){y.kiy=28+R()*20;H.sub(p.name,pick(y.k=='umay'?['Baba, çok açılma! Ben kıyıdayım.','Baba, balık gördün mü?','Ben burada seni bekliyorum baba!']:['Su soğuk mu Can?','Ben kıyıdayım, çok açılma.']),2.6)}return}if(d>17){koy(y);return}const hz=P.v>.4,tx=P.x-Math.sin(P.a)*.7+Math.cos(P.a)*.75*y.yan,tz=P.z-Math.cos(P.a)*.7-Math.sin(P.a)*.75*y.yan;
  if(d>1.9||hz&&d>.9)p.move(dt,tx,tz,Math.min(6.2,Math.max(1.2,P.v*.98+(d-1.6)*1.3)));else{p.v=damp(p.v,0,9,dt);p.a+=adiff(p.a,Math.atan2(dx,dz))*Math.min(1,dt*3)}}
export function yoldasTick(dt){const P=G.P;for(const y of[...Y]){const p=y.p,c=P.car||(G.heli?.bin?G.heli:null);
    if((G.room||null)!==y.oda){y.oda=G.room||null;if(!G.peds.includes(p))G.peds.push(p);p.rig.root.visible=true;koy(y)}
    if(c&&y.arac!==c){y.b?.removeFromParent();y.b=null;y.arac=c;const i=G.peds.indexOf(p);if(i>=0)G.peds.splice(i,1);p.rig.root.visible=false;y.bek=.35}
    if(c&&y.bek>0&&(y.bek-=dt)<=0)y.b=y.k=='gokce'&&(G.sofor==2||c.pas)?null:arkaya(y.k,c);
    if(c&&y.k=='gokce'&&G.sofor==2&&y.b){y.b.removeFromParent();y.b=null}
    if(!c&&y.arac?.s.boat&&(P.sw?.on||derin(P.x,P.z))){p.x=y.arac.x;p.z=y.arac.z;continue}if(!c&&y.arac){y.b?.removeFromParent();y.b=null;y.arac=null;if(!G.peds.includes(p))G.peds.push(p);p.rig.root.visible=true;koy(y)}
    if(c){p.x=P.x;p.z=P.z}
    if(!y.sahne&&G.mode=='play'&&(y.lt-=dt)<0){y.lt=80+R()*80;const t=pick(LAF[y.k].filter(t=>!c||!/kum|elimi|yarış yap|kuş/.test(t)));if(c){H.sub(p.name,t,2.6);AU.fx.tik?.()}else if(p.dist<6)speak(p,t,1)}}}
export function eylem(){const P=G.P;if(P.id!='can'||P.car||G.room||P.sw?.on)return null;const n=G.npc?.gokce;if(!n||n.evde||n.hp<=0)return null;const y=yaninda('gokce');if(y){if(n.dist<2.4&&P.v<.3)return['Gökçe beklesin',()=>{birak('gokce');n.fixed=0;speak(n,pick(['Tamam, ben meydana dönüyorum.','İşin bitince ara.']),1)}];return null}
  return n.dist<2.6&&!G.gerekli?.('gokce')?['Benimle gel',()=>{al('gokce',n);speak(n,pick(['Olur, not defterimi alayım.','Geliyorum. Ama ben kullanırım arabayı.','Hadi, macera var mı bugün?']),1)}]:null}
export function initYoldas(g,c){G=g;C=c;H=c.H;G.yoldas={al,birak,yaninda}}
// ---------- elde bardak: dinlenme, yudum, tokuşturma ----------
export class Kadeh{constructor(rig,tur='cay',i=1){this.r=rig;this.i=i;this.m=bardak(tur);C.scene.add(this.m);this.s='bekle';this.t=0;this.b=2+R()*4;this.u=1;this.th=0;this.h=V(i?-.15:.15,1.05,.38);rig.ik[i]=this.h.clone();rig.grip[i]=.72}
  yudum(){if(this.s=='bekle'){this.s='ic';this.t=0;this.f=0}}
  tokus(p){this.hd=p;this.s='tok';this.t=0;this.f=0}
  tick(dt){const r=this.r,k=this.h,m=r.agiz(),D=V(this.i?-.15:.15,1.05,.38);let th=0;this.t+=dt;if(this.s=='bekle'){k.lerp(D,Math.min(1,dt*6));if(this.oto!==0&&(this.b-=dt)<0){this.b=5+R()*7;this.yudum()}}
    else if(this.s=='ic'){const a=sm(0,.55,this.t)*(1-sm(1.45,2,this.t)),q=V(this.i?-.02:.02,m.y-.01,m.z+.05);k.copy(D).lerp(q,a);th=-1.05*sm(.45,.8,this.t)*(1-sm(1.25,1.6,this.t));if(this.t>.85&&!this.f){this.f=1;this.u=Math.max(0,this.u-.2);this.m.seviye(this.u);if(r===G.P.rig)AU.fx.ic?.()}if(this.t>2){this.s='bekle'}}
    else{const a=sm(0,.5,this.t)*(1-sm(1,1.5,this.t)),q=r.root.worldToLocal(this.hd.clone());k.copy(D).lerp(q,a);if(this.t>.6&&!this.f){this.f=1;if(r===G.P.rig)AU.fx.tas?.()}if(this.t>1.5){this.s='ic';this.t=0;this.f=0}}
    r.ik[this.i]=(r.ik[this.i]||V()).copy(k);r.grip[this.i]=.72;r.palm(this.i,this.m.position);this.m.rotation.set(th,r.root.rotation.y,0,'YXZ');this.m.position.addScaledVector(V(0,1,0).applyQuaternion(this.m.quaternion),-this.m.h*.45)}
  doldur(){this.u=1;this.m.seviye(1)}
  sil(){this.m.removeFromParent();this.r.ik[this.i]=null;this.r.grip[this.i]=.3}}
// oda koordinatında bir kişiyi yürüt ve oturt
export function* yuru(p,yol,sp=1.35){for(const[x,z]of yol){const[X,Z]=G.room.R.w(x,z);let t=0;p.cmd=dt=>{p.move(dt,X,Z,sp)};while(Math.hypot(p.x-X,p.z-Z)>.28&&t<7)t+=yield}p.cmd=()=>{p.v=0}}
export function* oturt(p,x,z,a,s=-.43,poz='couch'){const[X,Z]=G.room.R.w(x,z),x0=p.x,z0=p.z,a0=p.a;a+=G.room.R.rot||0;p.v=0;yield*tw(.7,u=>{p.x=lerp(x0,X,sm(0,.8,u));p.z=lerp(z0,Z,sm(0,.8,u));p.a=a0+adiff(a0,a)*sm(0,.7,u);if(u>.45&&p.rig.pose!=poz){p.rig.setPose(poz);p.sit=s;p.up=0}});Object.assign(p,{x:X,z:Z,a,hx:X,hz:Z,ha:a,sit:s,pose:poz,up:0,fixed:1,cmd:()=>{p.v=0}})}
export function kaldir(p){p.sit=0;p.pose=null;p.up=1;p.rig.setPose(null);p.rig.ik=[null,null]}
