// Kemal şoför: arabayı Kemal kullanır, Can yan koltukta gider. Rotayı izler, öndekine uyar, istersen hızlı varır.
import {clamp,adiff} from './util.js';import {cars} from './cars.js';import {collide,nearRoad,PL} from './world.js';import {diz as dizT} from './tir.js';import {diz as dizR} from './tarim.js';import {speak} from './npc.js';import * as AU from './audio.js';
const R=Math.random,pick=a=>a[R()*a.length|0],sin=Math.sin,cos=Math.cos;let G,C,H,K=null;
const L={bin:['Atla abi, ben sürerim.','Sen yaslan arkana, gerisi bende.','Anahtarı ver abi, uçururum seni.'],gece:['Uykum vardı ama neyse, atla abi.'],yol:['Radyonun sesini açayım mı abi?','Bu Uno daha çok yol yapar.','Annem ekmek al demişti, unutma.','Şu önündeki de hiç gitmiyor ha.','Kemerini tak abi, ceza yazmasınlar.','Bak tarlalar nasıl sararmış.','Bir gün bu arabayı bana verirsin değil mi?'],var:['Geldik abi, buyur.','Burası işte. Ben arabada beklerim.','Vardık, kolay gelsin abi.'],ver:['Al direksiyonu abi, ben yana geçtim.'],don:['Hoş geldin abi. Devam mı?']};
const ses={get x(){return K?.c.x},get y(){return K?.c.y||0},get z(){return K?.c.z},get spk(){return K?.k=='gokce'?'gokce':'kemal'},get name(){return K?.k=='gokce'?'Gökçe':'Kemal'},dist:1,hp:100,rig:{}};
const LG={bin:['Anahtarı ver, bu sefer ben kullanıyorum.','Atla, geç kalmayalım.','Kemerini tak Can.'],gece:['Gece yolu severim, atla.'],yol:['Kemal derste, idare et benimle.','Bu direksiyon neden sağa çekiyor?','Radyoda güzel bir türkü yok mu?','Bak, şu tepenin arkasında gün batımı efsane olur.','Haber peşinde az mı yol yaptım ben.'],var:['Geldik. Ben de seninle iniyorum.','Burası. Hadi bakalım.'],ver:['Al, direksiyon senin.'],don:['Bindin mi? Gidiyoruz.']};
const de=k=>speak(ses,pick((K?.k=='gokce'?LG:L)[k].filter(t=>!/Uno/.test(t)||K?.c.k=='uno')),1);
// Kemal öğretmen: hafta içi mesaide okulda
export const kemalBos=()=>{const h=G.sky.hour;return(G.ev?.gun||0)%7>4||h<8||h>=16.5};
const gokceVar=()=>{const n=G.npc?.gokce;return !!n&&n.hp>0&&!G.gerekli?.('gokce')&&(G.sky.hour>=7.5&&G.sky.hour<23||n.esl)};
let sec=null;const adaylar=()=>[...(kemalBos()?['kemal']:[]),...(G.yoldas?.yaninda('gokce')||gokceVar()?['gokce']:[])],kim=()=>{const a=adaylar();return a.includes(sec)?sec:G.yoldas?.yaninda('gokce')?'gokce':a[0]||null},md=()=>K.k=='gokce'?'gokce':'sivil';
export const surer=c=>K&&K.c===(c||G.P.car)&&!!K.on;
const hedef=()=>{const p=G.path;return p&&p.length>1?p[p.length-1]:null},uz=()=>{const h=hedef();return h?Math.hypot(h[0]-G.P.x,h[1]-G.P.z):0};
const isUy=()=>{const j=G.jobs?.c?.j;return!j||j.race===undefined&&j.id!='hasat'};
const olur=c=>c&&!c.s.boat&&!c.cop&&G.P.id=='can'&&isUy()&&!/race|chase|escape|herd|harvest/.test(G.story?.step?.t||'')&&!(G.wanted>0)&&c.hp>0&&c.fuel>0;
function yerles(on){const c=K.c,P=G.P,s=c.s;K.on=on;const y=on?c.yer2():[s.seat[0],c.rootY,s.seat[1]-.12],mus=G.jobs?.active&&c.pas?c.pk:null;P.rig.root.position.set(...y);P.rig.ik=[null,null];P.rig.setPose(on&&!s.moto?'sit':c.pose);P.rig.grip=[.3,.3];c.setDriver(on?md():null);c.sagda=on;if(mus)c.setPassenger(mus);else c.setPassenger(on?null:md(),1);c.cockpit?.(!!c.cock);G.sofor=on?(K.k=='gokce'?2:1):0}
function* degis(on){const w=G.LF.EVX.w;C.fade(1);yield*w(.45);yerles(on);AU.fx.kapiA?.(1);yield*w(.3);C.fade(0);yield*w(.2)}
export function basla(c=G.P.car){const k=kim();if(!k)return;if(k=='gokce')G.yoldas.al('gokce',G.npc.gokce);K={c,k,t:0,s:0,lf:14,off:0,geri:0,bekle:.6};G.LF.act(degis(true),{noskip:1,end:()=>{const h=G.sky.hour;de(h>22.5||h<6?'gece':'bin');if(!c.on)c.start?.()}})}
export function bitir(){if(!K)return;G.LF.act(degis(false),{noskip:1,end:()=>de('ver')})}
// araçtan inince Kemal direksiyonda bekler, binince Can yana oturur
export function indi(c){if(!K||K.c!==c)return;if(K.k=='gokce'){c.setDriver(null);c.setPassenger(null)}else if(K.on)c.setDriver('h:kemal');K.in=1}
export function bindi(c){if(!K)return;if(K.c!==c){const k=K.k,on=K.on;birak();if(!on||!olur(c))return;sec=k;if(kim()!=k)return;K={c,k,t:0,s:0,lf:14,off:0,geri:0,bekle:1};if(k=='gokce')G.yoldas.al('gokce',G.npc.gokce);yerles(true);if(!c.on)c.start?.();return}K.in=0;if(K.on){yerles(true);K.bekle=1;K.vardi=null;if(uz()>60)de('don')}}
export function birak(){if(!K)return;const c=K.c;if(c!==G.P.car)c.setDriver(null);c.setPassenger(null);c.sagda=0;K=null;G.sofor=0}
// hedef yoksa ya da çok yakınsa önce nereye gidileceği sorulur
function nereye(k,git){const P=G.P;G.shop(AD(k)+' kullansın','Nereye gidelim?',()=>['meydan','ev','kahve','petrol','tamir','sahil','iskele','tarla','tuz','dugun','pavyon','karakol','baraj'].filter(q=>PL[q]&&Math.hypot(PL[q].x-P.x,PL[q].z-P.z)>120).map(q=>[PL[q].n,0,()=>{C.closeShop();G.setWp(PL[q].x,PL[q].z);git()}]),2)}
export function teklif(c){const k=K&&K.c===c?K.k:olur(c)&&kim();return k&&olur(c)&&c.speed<4&&!surer(c)?[!(K&&K.c===c)&&adaylar().length>1?'Şoför seç':AD(k)+' kullansın',()=>{const git=k=>uz()>120||G.jobs?.active?sor(c):nereye(k,()=>sor(c));if(K&&K.c===c||adaylar().length<2)return git(k);G.shop('Kim kullansın?','Sen yolcu olursun, istediğinde direksiyona geçersin',()=>adaylar().map(a=>[AD(a)+' kullansın',0,()=>{sec=a;C.closeShop();git(a)}]),2)}]:null}
function sor(c){{if(K&&K.c===c&&!K.in){K.bekle=.5;K.vardi=null;G.LF.act(degis(true),{noskip:1,end:()=>de('bin')})}else basla(c)}}
export function eylem(c){if(!surer(c))return undefined;return['Direksiyona geç',()=>bitir()]}
export function eylem2(){return surer()&&uz()>150&&!G.room?['Hızlı git',()=>G.LF.act(hizli(),{noskip:1})]:null}
// kalan yolu atla: yol kadar saat ve yakıt geçer
function* hizli(){const w=G.LF.EVX.w,c=K.c,p=G.path;if(!p||p.length<2)return;C.fade(1);yield*w(.6);let L0=0;const son=p[p.length-1];for(let i=1;i<p.length;i++)L0+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
  let i=p.length-1,geri=Math.min(70,L0*.5),x=son[0],z=son[1];while(i>0){const q=p[i-1],d=Math.hypot(q[0]-x,q[1]-z);if(d>=geri){x+=(q[0]-x)/d*geri;z+=(q[1]-z)/d*geri;break}geri-=d;x=q[0];z=q[1];i--}
  const r=nearRoad(x,z);if(r&&r.d<30){x=r.x;z=r.z}const n=p[Math.max(1,i)],a=Math.atan2(n[0]-x,n[1]-z);const e=r?.e,o=e?Math.min(e.w*.25,5):0;c.x=x-cos(a)*o;c.z=z+sin(a)*o;c.a=a;c.vx=c.vz=c.w=0;for(const q of[...cars])if(q!==c&&q.mode=='traffic'&&Math.hypot(q.x-c.x,q.z-c.z)<9)q.remove();
  c.place(0);dizT(c);dizR(c);G.P.x=c.x;G.P.z=c.z;G.cam.yaw=a;G.sky.hour=(G.sky.hour+L0/900)%24;c.fuel=Math.max(6,c.fuel-L0/700);G.pathT=0;K.off=0;K.s=0;yield*w(.5);C.fade(0);yield*w(.3)}
const AD=k=>k=='gokce'?'Gökçe':'Kemal';
const D0={thr:0,st:0,hb:false,nos:false};
export function sur(dt){const c=K.c,s={...D0},p=G.path;K.t+=dt;if((K.lf-=dt)<0){K.lf=26+R()*20;if(c.speed>5)de('yol')}
  if((K.bekle-=dt)>0||!c.on){if(!c.on&&!(c.stT>0)&&K.t>1)c.start?.();s.hb=c.speed<2;s.thr=c.speed>2?-1:0;return s}
  const h=hedef();if(!h||!p){if(c.vf>1.5)s.thr=-1;else s.hb=true;return s}const uzk=Math.hypot(h[0]-c.x,h[1]-c.z),key=Math.round(h[0])+','+Math.round(h[1]);
  if(K.vardi==key){if(uzk<60){if(c.vf>1.2)s.thr=-1;else s.hb=true;return s}K.vardi=null}
  // rota üstünde ileri bakış
  const v=Math.abs(c.vf||0),tr=c.k=='tir',ile=(tr?8:5)+v*.5;let lx=h[0],lz=h[1],kal=ile,x=c.x,z=c.z,ad=null,lim=tr?17:/kamyon|kurtarici|dolmus|cevik|ambulans/.test(c.k)?22:uzk>320?34:24,yol=0;let bi=1,bd=1e9;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=clamp(((c.x-a[0])*dx+(c.z-a[1])*dz)/l),q=Math.hypot(a[0]+dx*t-c.x,a[1]+dz*t-c.z);if(q<bd-.5){bd=q;bi=i;x=a[0]+dx*t;z=a[1]+dz*t}}
  let bul=0;for(let i=bi;i<p.length;i++){const b=p[i],d=Math.hypot(b[0]-x,b[1]-z);if(d<.2)continue;const a=Math.atan2(b[0]-x,b[1]-z);if(ad!==null){const k=Math.abs(adiff(ad,a)),vm=(tr?.75:1)*(k>1.2?5.5:k>.7?8:k>.35?13:k>.15?22:40);lim=Math.min(lim,Math.sqrt(vm*vm+9*Math.max(0,yol-3)))}ad=a;if(!bul&&d>=kal){lx=x+sin(a)*kal;lz=z+cos(a)*kal;K.ya=a;bul=1}kal-=d;yol+=d;x=b[0];z=b[1];if(yol>170&&bul)break}
  const r=nearRoad(c.x,c.z),yo=r&&r.d<r.e.w/2+3,g=yo?Math.min(r.e.w*.25,r.e.w>12?5.2:3):0;if(!yo)lim=Math.min(lim,9);lim=Math.min(lim,Math.sqrt(16+7*Math.max(0,uzk-10)));
  // öndeki araç ve yaya
  let hs=g;const sa=sin(c.a),ca=cos(c.a);for(const q of cars){if(q===c)continue;const dx=q.x-c.x,dz=q.z-c.z,f=dx*sa+dz*ca,l=dx*ca-dz*sa;if(f<0||f>8+v*1.7||Math.abs(l)>q.s.W/2+1.5)continue;const qv=q.vx*sa+q.vz*ca,bos=f-(q.s.L+c.s.L)/2-1.5;const kars=cars.some(o=>o!==c&&o!==q&&(()=>{const ex=o.x-c.x,ez=o.z-c.z,F=ex*sa+ez*ca,Q=ex*ca-ez*sa;return F>-6&&F<34+v*2&&Q>.8&&Q<6.5})());if(!kars&&yo&&uzk>60&&qv<lim-3){hs=g-3.9;if(bos<5)lim=Math.min(lim,Math.max(5,qv+4))}else lim=Math.min(lim,Math.max(0,qv+bos*.8))}
  for(const q of G.peds){const dx=q.x-c.x,dz=q.z-c.z,f=dx*sa+dz*ca,l=dx*ca-dz*sa;if(f>0&&f<5+v*1.3&&Math.abs(l)<1.7&&q.hp>0){lim=Math.min(lim,Math.max(0,(f-4)*1.1));if(v<2&&(K.kt=(K.kt||0)-dt)<0){K.kt=3;AU.fx.dat?.(.3)}}}
  K.off+=clamp(hs-K.off,-dt*3.2,dt*3.2);const ya=K.ya??c.a;if(uzk>28){lx-=cos(ya)*K.off;lz+=sin(ya)*K.off}
  const da=adiff(c.a,Math.atan2(lx-c.x,lz-c.z));s.st=clamp(da*2.4-(c.w||0)*.12,-1,1);if(Math.abs(da)>1)lim=Math.min(lim,6);
  if(uzk<(/taksi|dolmus/.test(G.jobs?.c?.id)?5:13)||uzk<45&&(!yo&&K.s>.8)){K.vardi=key;de('var');s.thr=-1;return s}
  if(K.geri>0){K.geri-=dt;s.thr=-1;s.st=-s.st;return s}
  s.thr=v<lim-.8?1:v>lim+3?-1:v>lim+.6?-.0:.35;if(v>lim+3&&v<2)s.thr=0;
  K.s=v<.9&&lim>2?K.s+dt:Math.max(0,K.s-dt);if(K.s>1.6){K.s=0;K.n=(K.n||0)+1;if(K.n>2){K.n=0;const q=nearRoad(c.x,c.z);if(q&&q.d<60){c.x=q.x-cos(ya)*g;c.z=q.z+sin(ya)*g;c.a=ya;c.vx=c.vz=0;dizT(c);dizR(c)}}else K.geri=1.2}if(v>8)K.n=0;return s}
export function soforTick(){if(K&&K.in&&K.c!==G.P.car&&(Math.hypot(K.c.x-G.P.x,K.c.z-G.P.z)>160||K.c.hp<=0||G.wanted>1))birak()}
export const kemalYok=()=>K?.k=='kemal'||!kemalBos();
export function initSofor(g,c){G=g;C=c;H=c.H}
