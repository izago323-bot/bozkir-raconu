// Ev hali: akşam herkes evine girer, yatağında uyur, sabah kapıdan çıkar. Sokaktaki insanlar da evlerine girip çıkar.
import * as T from 'three';import {U,patch} from './util.js';import {doors} from './world.js';import {Ped} from './npc.js';import {EKLE} from './rooms.js';import {sofraVar,sofrada} from './sofra.js';import {kemalYok} from './sofor.js';import * as AU from './audio.js';
const R=Math.random,PI=Math.PI,pick=a=>a[R()*a.length|0],gece=(a,b)=>{const h=G.sky.hour;return h>=a||h<b};let G,C,H,sh=null,tp=1,t1=0,t2=0,t3=12;
// kim, hangi kapı, eve giriş ve çıkış saati
const EV={can:['can',22.5,7.5],sevda:['can',20,6.8],ramazan:['can',20,6.8],gokce:['gkev',19,7.5],berkay:['berkay',23,8],hasan:['daire',22,5],yusuf:['koy',22,6]};
const kapisi=(k,n)=>doors.filter(d=>d.k==k).sort((a,b)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(b.x-n.x,b.z-n.z))[0];
export const lazim=k=>{const s=G.story;return s?.step?(s.m?.steps||[]).some(q=>q.who==k||q.with==k):false};
function sakla(n,d){n.evde=1;n.cmd=null;n.rig.root.visible=false;const i=G.peds.indexOf(n);if(i>=0)G.peds.splice(i,1);if(d){n.x=d.x;n.z=d.z}}
function cikar(n,d){n.evde=0;n.cmd=null;if(d){n.x=d.x;n.z=d.z;n.a=d.a}n.v=0;n.so=undefined;if(!G.peds.includes(n))G.peds.push(n);n.rig.root.visible=true;if(n.sit&&d){n.up=1;n.rig.setPose(null)}n.place()}
// kapıya yürü, içeri gir
function git(n,d,son){let t=0;const Y=n.sit;if(n.sit){n.up=1;n.rig.setPose(null)}n.wp=null;n.cmd=dt=>{t+=dt;const q=n.move(dt,d.x,d.z,1.45);if(q<1.1||t>45||t>9&&n.dist>45){if(n.dist<30)AU.fx.kapi?.();son()}}}
// gündüz evde oldukları saatler: kahvaltı, öğle, akşam üstü
const GUN={sevda:[[0,10.5],[12,15],[17.5,24]],ramazan:[[0,8.8],[12.3,13.8],[19,24]],berkay:[[0,10],[19.5,24]]};const evdeMi=(k,a,b)=>{const g=GUN[k],h=G.sky.hour;return g?g.some(q=>h>=q[0]&&h<q[1]):gece(a,b)};
function halk(dt,ani){for(const k in EV){const n=G.npc[k];if(!n||n.hp<=0||n===G.P||n.esl||n.arb)continue;const[ek,a,b]=EV[k],yat=evdeMi(k,a,b)&&!lazim(k)&&!(n.uyan>G.time)&&!n.foe&&!n.talking;
    if(yat&&!n.evde){const d=n.kp=kapisi(ek,n);if(!d)continue;const u=Math.hypot(n.x-d.x,n.z-d.z);if(ani||n.dist>70||u>90)sakla(n,u<400?d:null);else if(!n.cmd)git(n,d,()=>sakla(n,d))}
    else if(!yat&&n.evde){n.saz&&(n.saz.visible=true);if(ani||lazim(k)||n.dist>70){cikar(n);n.x=n.hx;n.z=n.hz;n.a=n.ha;n.up=0;if(n.pose)n.rig.setPose(n.pose);n.place()}else cikar(n,n.kp)}
    else if(!yat&&n.cmd&&n.kp&&!n.evde){n.cmd=null;n.kp=null}}
  // oturanlar, pazarcılar: gece dağılır
  const g=gece(23,6.5);for(const n of G.gececi){if(n.foe||n.hp<=0)continue;if(g&&!n.evde){if(ani||n.dist>60)sakla(n);else if(!n.cmd){const d=['koy','daire'].map(k=>kapisi(k,n)).filter(Boolean).sort((a,b)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(b.x-n.x,b.z-n.z))[0];git(n,d,()=>sakla(n))}}else if(!g&&n.evde&&(ani||Math.hypot(n.hx-G.P.x,n.hz-G.P.z)>40)){cikar(n);n.x=n.hx;n.z=n.hz;n.a=n.ha;n.up=0;if(n.pose)n.rig.setPose(n.pose);n.place()}}}
// sokaktan geçenler: evine giren, evinden çıkan
function sokak(){const P=G.P,h=G.sky.hour,ak=h>18||h<6?1:.3;const W=G.peds.filter(p=>p.walk&&!p.yol&&!p.cmd&&p.hp>0&&!p.foe&&!(p.flee>0)&&!p.soh&&!p.watch&&!(p.tel>0)&&!p.talking&&p.dist>7&&p.dist<60);
  if(R()<ak&&W.length){for(const p of W){const d=doors.find(d=>/^(koy|daire|market|firin|lokanta|berber|kuafor|giyim)$/.test(d.k)&&Math.hypot(d.x-p.x,d.z-p.z)<20);if(!d||p.gz>G.time)continue;p.gz=G.time+60;git(p,d,()=>p.remove());break}}
  if((t3-=1)<0){t3=h>22.5||h<6?60:9+R()*8;const D=doors.filter(d=>{const q=Math.hypot(d.x-P.x,d.z-P.z);return /^(koy|daire|market|firin)$/.test(d.k)&&q>12&&q<55});const d=pick(D);if(!d)return;const kasaba=Math.abs(d.x)<215&&Math.abs(d.z)<215;if(G.peds.filter(p=>p.walk).length>22)return;
    const e=Math.sin(d.a),f=Math.cos(d.a),p=G.mkPed(pick(['sivil','esnaf','ayla','melis','ciftci','defne']),d.x,d.z,d.a,{walk:true,sp:1.1+R()*.4,dir:R()<.5?1:-1,...(kasaba?{blk:blok(d.x+e*3,d.z+f*3)}:{yol:[[d.x+e*7,d.z+f*7],[d.x+e*8+f*14,d.z+f*8-e*14],[d.x+e*7,d.z+f*7],[d.x+e*8-f*14,d.z+f*8+e*14]],gez:1})});if(p.dist<30)AU.fx.kapi?.();
    if(!kasaba)setTimeout(()=>{if(!p.gone&&!p.foe&&!G.room&&G.peds.includes(p)&&p.hp>0)git(p,d,()=>p.remove())},25e3)}}
let bl;const blok=(x,z)=>{bl=G.bloklar;let b=null,m=1e9;for(const c of bl){const q=Math.hypot(c[0]-x,c[1]-z);if(q<m){m=q;b=c}}return b};
export function uyandir(n){n.uyan=G.time+150;AU.fx.kapi?.();cikar(n,n.kp);n.rig.setPose('yawn');n.stun=1.6;setTimeout(()=>n.rig.setPose(null),1500);H.toast((n.name||'')+' kapıya çıktı')}
// ---------- oda içi ----------
const UYKU=['Hıhh... beş dakka daha.'];let yor=null,oda=null,evre=null;
export function yorgan(w,l,c){const g=new T.PlaneGeometry(w,l,14,18).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/(w/2),z=p.getZ(i)/(l/2),e=1-Math.pow(Math.abs(x),3.2),f=z>.86?1-(z-.86)*4:z<-.55?1-(-.55-z)*.75:1;p.setY(i,(.37*e+.012*Math.sin(x*9+z*5)*e+.01*Math.sin(z*17+x*4))*f)}g.computeVertexNormals();const m=new T.Mesh(g,patch(new T.MeshStandardMaterial({color:c,roughness:.95,side:2})));m.castShadow=m.receiveShadow=true;
  const k=new T.Mesh(new T.PlaneGeometry(w*.98,.24,10,1).rotateX(-PI/2),patch(new T.MeshStandardMaterial({color:'#f3ece0',roughness:.95,side:2})));const q=k.geometry.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i)/(w/2);q.setY(i,.012+.29*(1-Math.pow(Math.abs(x),3.2)))}k.geometry.computeVertexNormals();k.position.z=-l/2+.13;m.add(k);return m}
// yatak yerleri: x,z,a,yükseklik,yorgan rengi
const YER={buyuk1:[-4.48,-3.3,0,.46,'#9c3b2f'],buyuk2:[-3.7,-3.3,0,.46,'#9c3b2f'],tek:[5.15,-3.35,0,.46,'#3f6b72'],kanepe:[-3.35,3.66,PI/2,.42,'#6a7a4a'],koltuk:[-5.24,1.95,0,.42,'#b06a3a']};
const EVDE={can:[['sevda','Sevda','buyuk1',[3.18,.28,PI/2]],['ramazan','Ramazan','buyuk2',[4.12,-4.55,-PI/2]],['leyla','Leyla','koltuk',null],['sivil','Kemal','kanepe',null]]};
export function koy(r,p,yer,uyu){const[x,z,a,y]=yer,[X,Z]=r.w(x,z);p.yed??={x:p.x,z:p.z,a:p.a,sit:p.sit,pose:p.pose,y0:p.y0,sohbet:p.sohbet};Object.assign(p,uyu?{sit:0,pose:'lie',y0:y+.12,uyur:1}:{sit:p.name=='Gökçe'?-.34:-.43,pose:'couch',y0:0,uyur:0},{x:X,z:Z,hx:X,hz:Z,a:a+r.rot,ha:a+r.rot,so:undefined,up:0,v:0});p.rig.setPose(p.pose);p.rig.ik=[null,null];p.place();p.rig.update(3,0)}
export function geri(p){if(!p.yed)return;const o=p.yed;Object.assign(p,{x:o.x,hx:o.x,z:o.z,hz:o.z,a:o.a,ha:o.a,sit:o.sit,pose:o.pose,y0:o.y0,uyur:0,so:undefined,up:0});p.yed=null;p.rig.setPose(p.pose);p.place()}
function goster(p,v){p.rig.root.visible=v;const i=G.peds.indexOf(p);if(v&&i<0)G.peds.push(p);if(!v&&i>=0)G.peds.splice(i,1)}
function evreBul(k){const h=G.sky.hour;if(h>=(k=='gkev'?23.5:22.5)||h<6.5)return'u';if(k=='can'){if(h>=20||h<9.5)return sofraVar()?'s':'o';return'g'+(evdeMi('sevda')&&!lazim('sevda')&&!G.npc.sevda?.arb?1:0)+(evdeMi('ramazan')&&!lazim('ramazan')&&!G.npc.ramazan?.arb?1:0)}return'g'}
const ad0=p=>p.name=='Kemal';
// Can'ın misafir kaldığı evler: gece ev sahibi kendi yatağında, Can salondaki kanepede
const MIS={kemal:{Kemal:[[1.4,-2.9,0,.46,'#35506e'],[-3.1,3,PI]]},leyla:{Leyla:[[-3.7,-2.9,0,.46,'#b98a9a'],[-4.7,1.55,PI/2]]},alev:{Alev:[[4.6,2.85,PI,.46,'#8a3a44']],Umay:[[5.3,-3.3,0,.46,'#f0a8bc',1]]}};
const uyanik=n=>()=>{const p=G.peds.find(p=>p.name==n);return!!p&&!p.uyur},YAT='Kanepede yat, uyu ve kaydet';
const YTK={kemal:[-1.6,1.6,0,.44,-2.25,2.45,-3.7,1],leyla:[-3.1,3.12,PI/2,.44,-1.7,2.5,-2.5,.9],gkev:[-2.6,3.15,PI/2,.44,-1.2,2.5,-2,.9],alev:[-.9,2.45,0,.44,-.2,3.35,1.2,1.9]};
const yatKur=()=>{for(const k in YTK){const e=EKLE[k];EKLE[k]=(R,s)=>{e?.(R,s);const[x,z,a,y,sx,sz,kx,kz]=YTK[k];for(const s of R.spots)if(/maç izle|dizi izle|çay iç|resim yap|gezmeye götür|Hediye ver/.test(s.t)){const v=s.var,u=uyanik(/maç/.test(s.t)?'Kemal':/dizi/.test(s.t)?'Leyla':/çay/.test(s.t)?'Alev':'Umay');s.var=()=>(!v||v())&&u()}if(k=='gkev')for(const s of R.spots)if(s.f=='uyu'){const v=s.var;s.var=()=>(!v||v())&&(G.P.id!='can'||G.ev?.evl?.a==2)}R.spot(sx,sz,.6,YAT,'uyu',{p:[x,z,a,y],kam:R.w(kx,kz),var:()=>G.P.id=='can'})}}};
function kur(r,d){G.gunluk?.birak();const k=d.k,e=evreBul(k);evre=e;for(const m of r.yor||[])m.removeFromParent();r.yor=[];const kisi=[];
  if(k=='can')for(const[m,ad,yt,ot]of EVDE.can){let p=r.peds.find(q=>q.name==ad&&!q.mis);if(!p){p=new Ped(m,r.ox,0,0,{name:ad,fixed:1,dokunma:1,story:true,y0:0,sohbet:ad=='Sevda'?['Geç otur oğlum, çay koyayım.','Üstüne bir şey al, akşamları serin oluyor.','Yatmadan ışıkları kapat.']:['Haberler bitsin, konuşuruz.','Uno\'nun yağına baktın mı?','Erken yat, sabah iş çok.']});r.peds.push(p);p.anne=1}kisi.push([p,(r.yer||YER)[yt],ot])}
  else if(k=='gkev'){let p=r.peds[0];if(!p){p=new Ped('gokce',r.ox,0,0,{look:{body:'ev'},name:'Gökçe',fixed:1,dokunma:1,story:true,y0:0,sohbet:['Hoş geldin Can. Bir haber mi getirdin?','Balkondan bütün meydan görünüyor.','Yarınki haberi yetiştirmem lazım.']});r.peds.push(p)}kisi.push([p,r.yer?.buyuk1||YER.buyuk1,r.otur||[-5.22,1.55,PI/2]])}
  else if(MIS[k]){for(const p of r.peds){const m=MIS[k][p.name];if(m&&!(p.name=='Umay'&&G.yoldas?.yaninda('umay')))kisi.push([p,m[0],e=='g'&&G.sky.hour<10?m[1]:null])}}
  else r.peds.slice(0,2).forEach((p,i)=>kisi.push([p,i?(r.yer||YER).tek:(r.yer||YER).buyuk1,null]));
  for(const[p,yt,ot]of kisi){if(e=='s'&&k=='can'){goster(p,sofrada(p));continue}const ben=p.name==(G.P.id=='can'?'Can':'Gökçe'),yok=!MIS[k]&&(ad0(p)&&kemalYok()||p.name=='Leyla'||ad0(p)||p.anne&&(e=='s'||e[0]=='g'&&e[p.name=='Sevda'?1:2]!='1')||k=='berkay'&&e=='g'&&!G.npc.berkay?.evde||k=='gkev'&&(ben||e=='g'&&!gece(19,7.5)));if(yok){goster(p,false);continue}goster(p,true);if(e=='u'){koy(r,p,yt,1);const m=yorgan(yt[5]?.72:yt==(r.yer||YER).kanepe||yt==(r.yer||YER).koltuk?.72:.86,1.62,yt[4]);const f=yt[2];r.add(m,yt[0]+Math.sin(f)*.47,yt[3]+.11,yt[1]+Math.cos(f)*.47,f);r.yor.push(m)}else if(ad0(p)&&sofraVar()){}else if(ot)koy(r,p,ot,0);else geri(p)}
  if(e=='u'&&r.gz!==G.ev?.gun){r.on=false;r.gz=G.ev?.gun;for(const t of r.tvs||[])if(t.on&&t.l)t.on=false}}
const EVLER=/^(can|koy|daire|gkev|berkay|kemal|leyla|alev)$/;
export function initAile(g,c){G=g;yatKur();G.gerekli=lazim;C=c;H=c.H;G.gececi??=[];const d=doors.filter(d=>d.k=='daire').sort((a,b)=>Math.hypot(a.x-49.4,a.z-23.9)-Math.hypot(b.x-49.4,b.z-23.9))[0];if(d){d.k='gkev';d.n='Gökçe\'nin evi'}const b=doors.filter(d=>d.k=='koy').sort((a,b)=>Math.hypot(a.x-150,a.z-406)-Math.hypot(b.x-150,b.z-406))[0];if(b){b.k='berkay';b.n='Berkay\'ın evi'}const mk=g.marks;g.marks=()=>{const o=mk();if(b)o.push([b.x,b.z,'#c98a2a',7]);return o}
  c.evHali=(r,d)=>{oda=null;if(!EVLER.test(d.k))return;oda=r;kur(r,d)};c.evDis=()=>{oda=null;tp=1};
  c.evKapi=d=>{const h=G.sky.hour;if(d.k=='berkay'&&G.npc.berkay&&!G.npc.berkay.evde&&!lazim('berkay')){AU.fx.kapi?.();H.toast('Açan yok. Berkay kahvede saz çalıyor, akşam yedi buçuktan sonra evde');return false}if(d.k=='gkev'&&G.P.id=='can'){if(h>=23||h<19){AU.fx.kapi?.();H.toast(h>=23||h<7?'Gökçe uyuyor, sabah meydanda bulursun':'Açan yok. Gökçe haber peşinde, akşam yediden sonra evde',3200);return false}}return true}}
export function aileTick(dt){if(!G||!G.npc)return;const h=G.sky.hour,sic=sh!=null&&Math.min(Math.abs(h-sh),24-Math.abs(h-sh))>.5;sh=h;if(sic)tp=1;
  if(G.room){if(oda&&(G.mode=='play'||sic)&&evreBul(G.room.k)!=evre)kur(oda,G.room.d);return}
  if((t1+=dt)>.5||tp){t1=0;const a=tp;tp=0;halk(dt,a)}if((t2+=dt)>1){t2=0;sokak()}}
