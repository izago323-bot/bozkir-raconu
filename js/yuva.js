// Yuva: Can'ın eşi (Gökçe ya da Alev), Alev'le yeniden başlama, boşanma, düğünden sonra eve ışınlanma, ailece gezme
import * as T from 'three';import {doors,collide,ray} from './world.js';import {EVX,act,iceri,disari} from './life.js';import {Ped,speak} from './npc.js';import {addPose} from './people.js';import {de} from './sofra.js';import * as YO from './yoldas.js';import * as AL from './alev.js';import {EVLER} from './evler.js';import {sms} from './phone.js';import {koy,geri,yorgan} from './aile.js';import * as AU from './audio.js';import {lerp,sm,adiff,clamp} from './util.js';

const {w,tw,go,turn,fadeRun,snd}=EVX,R=Math.random,pick=a=>a[R()*a.length|0],AD={gokce:'Gökçe',alev:'Alev'},PI=Math.PI;let G,C,H;
const E=()=>G.ev.evl??={a:0},gun=()=>G.ev.gun||0,s=()=>AL.st();
export const kim=()=>E().k||'gokce',es=()=>G?.ev?.evl?.a==2?kim():null,yuvam=()=>es()?'ev4':null;
const adK=k=>AD[k]||G?.evlilik?.ad?.(k)||'';
const bilgiK=k=>G?.evlilik?.bilgi?.(k);
const TL=n=>'₺'+n.toLocaleString('tr-TR'),uyku=()=>G.sky.hour>=23.5||G.sky.hour<6.8;
// Umay 20:00'de yatar, 06:48'de kalkar. Alev 06:30'da normale döner: Umay uyanmadan ve personel 08:00'de gelmeden önce.
const umayUyku=()=>G.sky.hour>=20||G.sky.hour<6.8;
const geceKiyafet=()=>G.sky.hour>=20||G.sky.hour<6.5;
const personelGitti=()=>{const h=G.sky.hour;return h<8||h>=20};
export const esAd=()=>adK(es())||'';
export const kimAd=()=>adK(kim())||'';
export const esin=()=>{const a=esAd();return a?a+(/[eiöü]$/i.test(a)?"'nin":"'in"):''};
// Kıyafet kancası: görsel iş ayrı PR'da. alevKiyafet yoksa sessizce geçer, iki dal temiz birleşir.
let kiyafetSon=null,kiyafetYok=0;
export function kiyafetAyarla(durum){const d=durum=='bikini'?'bikini':'normal';
  const fn=(typeof AL.alevKiyafet=='function'&&AL.alevKiyafet)||(typeof G?.alevKiyafet=='function'&&G.alevKiyafet)||(typeof globalThis.alevKiyafet=='function'&&globalThis.alevKiyafet);
  if(!fn){if(!kiyafetYok){console.info('kiyafetAyarla: alevKiyafet henüz yok, atlandı');kiyafetYok=1}kiyafetSon=d;if(G?.ev)G.ev.alevKiyafet=d;return 0}
  let p;try{p=fn(d)}catch(e){console.warn('kiyafetAyarla',e)}
  kiyafetSon=d;if(G?.ev)G.ev.alevKiyafet=d;return p??1}
const alevIcerde=()=>es()=='alev'&&!YO.yaninda('alev');
const umayUyuyor=()=>{if(es()!='alev'||YO.yaninda('umay'))return 0;const u=G.room?.R?.es?.u;if(u?.uyur)return 1;return umayUyku()||!!G.room?.R?.yatZor};
export function bikiniOlur(){return !!(es()=='alev'&&geceKiyafet()&&alevIcerde()&&personelGitti()&&umayUyuyor())}
let kiyafetBekle=0;
export function geceKural(){
  if(!G?.ev)return;
  const d=bikiniOlur()?'bikini':'normal';
  const p=G.room?.R?.es?.p||YO.yaninda('alev')?.p;
  const has=!!p?.rig?.mayo;
  // alevKiyafet async: hedef bikini ama mayo yoksa (veya tersi) yeniden uygula
  if(d==kiyafetSon&&((d=='bikini'&&(has||!p))||(d=='normal'&&!has)))return;
  if(kiyafetBekle&&d==kiyafetSon)return;
  kiyafetBekle=1;Promise.resolve(kiyafetAyarla(d)).finally(()=>{kiyafetBekle=0});
}
export function geceDurum(){return{saat:G?.sky?.hour,es:es(),gece:!!geceKiyafet(),icerde:!!alevIcerde(),personelGitti:!!personelGitti(),umayUyuyor:!!umayUyuyor(),bikini:!!bikiniOlur(),kiyafet:kiyafetSon||G?.ev?.alevKiyafet||'normal',umayYatiyor:!!umayUyku()}}
// ---------- Alev'le çay menüsüne eklenen seçenekler ----------
export function alevKonu(){const e=E(),q=s();if(G.P.id!='can')return[];if(es()=='alev')return[];
  if(e.a==1&&kim()=='alev')return[['Düğünü konuş',[['Can','Salonu ayırttım, akşam yedide.'],['Alev','Bu sefer yarım kalmasın Can.'],['Can','Kalmayacak. Uno\'nun yazısını bile değiştirebilirim.'],['Alev','Ona dokunma, o yazı bizim.']],()=>AL.bag(1)]];
  if(e.a>0)return[];const o=[];
  if(!q.sev&&q.bag>=70)o.push(['Yeniden deneyelim mi?',[['Can','Alev, biz bir daha deneyelim mi?'],['Alev','Aynı yerden mi? Orası yarım kalmıştı.'],['Can','Hayır, baştan. Bu sefer söz verip unutmadan.'],['Alev','Yavaş yavaş. Umay\'ı bir daha üzmeyeceksek, olur.']],()=>{q.sev=1;AL.bag(8);H.big('Alev\'le yeniden','Aranızı iyi tut, sonra ona evlenme teklif edebilirsin');G.save()}]);
  if(q.sev){if(q.bag>=80)o.push(['Evlenme teklif et · yüzük ₺5.000',0,()=>teklifAlev(),G.money<5000]);o.push(['Arkadaş kalalım',[['Can','Galiba biz arkadaş olarak daha iyiyiz.'],['Alev','Belki de. Umay için yine aynı masada oturalım, yeter.']],()=>{q.sev=0;AL.bag(-10)}])}
  return o}
function* teklifAlev(){G.money-=5000;G.phone.log('Tek taş yüzük',-5000);yield*de('Can','Alev, bir kere yarım bıraktım. Tamamlamak istiyorum. Benimle yeniden evlenir misin?');yield*de('Alev','Nöbetten yeni çıktım, saçım başım dağınık, sen bunu şimdi mi soruyorsun?');yield*de('Can','Tam da şimdi.');yield*de('Alev','Evet Can. Evet.');snd('alkis');const u=G.peds.find(p=>p.name=='Umay'&&!p.uyur);if(u){u.rig.play([['cheer',1.4],[null,.3]]);yield*de('Umay','Anne! Baba! Üçümüz mü olacağız yine?')}
  const e=E();e.a=1;e.k='alev';e.m=0;e.y=1;e.g=gun()+(G.sky.hour<18?0:1);G.save();H.big('Alev evet dedi!',(e.g>gun()?'Yarın':'Bu')+' akşam yedide Altın Saray\'dasınız');sms('Annem','Oğlum Alev aradı. Bu sefer sıkı tut elini!')}
// ---------- yuva seçimi ve ışınlanma ----------
const evler=()=>[['villa','Huzur Adası\'ndaki villan'],...EVLER.filter(q=>G.ev.ev?.[q.k]).map(q=>[q.k,q.n]),['can','Can\'ın evi (annen ve babanla)'],...(kim()=='gokce'?[['gkev','Gökçe\'nin evi']]:[])];
const kapi=k=>doors.find(d=>d.k==k&&!d.gi)||doors.find(d=>d.k==k);
export function* isinla(k){const d=kapi(k);if(!d)return;C.fade(1);yield*w(.6);if(G.room)disari();G.P.x=d.x;G.P.z=d.z;yield;iceri(d);yield*w(.4);C.fade(0);yield*w(.5)}
export function yuvaSec(ilk){const e=E();e.ev='ev4';G.save();act((function*(){yield*isinla('ev4');const p=esi(),u=G.room?.R.es?.u,ad=adK(kim());yield*de(ad,'Hoş geldik evimize Can.');if(p)p.rig.smile=1;if(u&&u.rig.root.visible){u.rig.play([['cheer',1.4],[null,.3]]);yield*de('Umay','Yukarıda benim odam varmış! Hemen bakabilir miyim?')}H.big('Yuvanıza hoş geldiniz','Can\'ın villası artık ailenizin evi')})(),{noskip:1})}
function eskiSec(ilk){const e=E();G.shop(ilk?'Yeni yuvanız':'Taşınalım',adK(kim())+' soruyor: "Nerede oturacağız?"',()=>evler().map(([k,n])=>[n+(e.ev==k&&!ilk?' · şu an burası':''),0,()=>{e.ev=k;C.closeShop();G.save();act((function*(){yield*isinla(k);const p=esi();if(ilk){yield*de(adK(kim()),'Hoş geldik evimize Can.');if(p)p.rig.smile=1;H.big('Yuvanıza hoş geldiniz',n)}else H.toast('Artık burada oturuyorsunuz')})(),{noskip:1})}]),ilk?1:0)}
// ---------- evdeki aile ----------
const goster=(p,v)=>{p.rig.root.visible=v;const i=G.peds.indexOf(p);if(v&&i<0)G.peds.push(p);if(!v&&i>=0)G.peds.splice(i,1)};
const esi=()=>G.room?.R.es?.p;
const SALON={ev4:[[-5.4,-1.4],[-4.6,.6],[3,.7],[2.4,-1.3]],villa:[[-5.6,4.4],[-4.2,4.6],[-4.8,3.4],[-3.2,3.6]]};
function yerBul(r,g,yan){const[x,z,a]=r.entry;for(const q of SALON[G.room?.k]||[]){const[X,Z]=r.w(...q);if(!collide(X,Z,.34,0).hit&&!G.peds.some(p=>Math.hypot(p.x-X,p.z-Z)<.7))return[X,Z,Math.atan2(x-X,z-Z)]}for(const d of[g,g-.5,g+.6,g-1,1])for(const o of[yan,yan*.5,-yan,yan*1.6,0]){const X=x+Math.sin(a)*d+Math.cos(a)*o,Z=z+Math.cos(a)*d-Math.sin(a)*o;if(!collide(X,Z,.34,0).hit&&!G.peds.some(p=>Math.hypot(p.x-X,p.z-Z)<.7))return[X,Z,a+Math.PI]}return[x,z,a]}
const LAF={gokce:['Bugün çarşıda herkes bizi sordu.','Hafta sonu ailece bir yere gidelim mi?'],alev:['Hoş geldin. Ayakkabılar kapıda kalsın.','Umay sofrayı kurdu, tabaklar ters ama olsun.','Nöbetsiz bir akşam, buna alışabilirim.'],umay:['Baba! Bugün resimde üçümüzü çizdim!','Annem artık hep gülüyor.','Pazar günü lunaparka gidelim mi?']};
const mesai=()=>{const h=G.sky.hour;return gun()%7<5&&h>=8.5&&h<17};
const bosalt=r=>{for(const q of[r.es.p,r.es.u])if(q){goster(q,false);const i=r.peds.indexOf(q);if(i>=0)r.peds.splice(i,1);q.remove?.()}r.es=null};
function kur(r,d){const k=es();if(G.P.id!='can')return;
  // eşin eski evindeki ve hastanedeki eşi, yanındayken orada görünmez
  for(const p of[...G.peds])if(/Alev$/.test(p.name||'')&&p!==r.es?.p&&!p.esl&&(YO.yaninda('alev')||k=='alev'&&d.k=='alev'))goster(p,false);
  if(k=='alev'&&d.k=='alev')for(const p of[...G.peds])if(p.name=='Umay'&&!p.esl)goster(p,false);
  if(k=='gokce'&&d.k=='gkev'&&yuvam()!='gkev')for(const p of[...G.peds])if(p.name=='Gökçe'&&!p.esl)goster(p,false);
  if(r.es&&(r.es.k!=k||d.k!=yuvam()))bosalt(r);
  if(!k||d.k!=yuvam())return;
  if(!r.es){const yap=(m,ad,g,y,o={})=>{const[x,z,a]=yerBul(r,g,y),p=new Ped(m,x,z,a,{name:ad,fixed:1,dokunma:1,story:true,y0:0,spk:o.spk||{gokce:'gokce',alev:'f3',umay:'f1'}[m],sohbet:o.sohbet||LAF[m]||['Hoş geldin Can.','Ev bugün sessiz, iyi ki geldin.'],look:o.look||(/^(alev|gokce)$/.test(m)?{body:'ev'}:undefined)});r.peds.push(p);return p};r.es={k};if(d.k!='gkev'){const b=bilgiK(k);r.es.p=b&&!/^(alev|gokce)$/.test(k)?yap(b.model,b.ad,2.6,.8,{spk:b.spk,look:{...(b.look||{}),body:'ev'},sohbet:b.soz}):yap(k,adK(k),2.6,.8)}if(k=='alev')r.es.u=yap('umay','Umay',2.2,-1);
    const S=(t,fn,v)=>{const q={x:0,z:0,r:1.1,t,f:'',fn,y:0,var:()=>r.es&&es()==r.es.k&&G.P.id=='can'&&v()};r.spots.unshift(q);r.up.push(()=>{const p=r.es?.p||r.peds.find(p=>p.name==adK(r.es?.k));if(p&&!YO.yaninda(r.es.k)){q.x=p.x;q.z=p.z}else{q.x=r.entry[0];q.z=r.entry[1]}});return q};
    if(!r.yuvaS){r.yuvaS=1;S(()=>adK(r.es.k)+(YO.yaninda(r.es.k)?', evde kalalım':r.es.k=='alev'?'\'le konuş':'\'yle konuş'),function*(){yield;G.after(()=>YO.yaninda(r.es.k)?evdeKal():evMenu(),60)},()=>YO.yaninda(r.es.k)||G.peds.some(p=>p.name==adK(r.es.k)&&!p.uyur))}}
  tazele(r)}
// gece: herkes kendi yatağında, Alev büyük yatağın sağ yanında
function yat(r,p,y){if(p.uyur)return;G.gunluk?.birak();goster(p,true);p.cmdY=p.cmd;p.cmd=()=>{p.v=0};koy(r,p,y,1);const f=y[2],m=yorgan(y[5],1.62,y[4]);r.add(m,y[0]+Math.sin(f)*.47,y[3]+(p.name=='Alev'?.17:.12),y[1]+Math.cos(f)*.47,f);p.yrg=m}
function kalkY(p){if(!p.yrg)return;p.yrg.removeFromParent();p.yrg=null;geri(p);p.cmd=p.cmdY||null;p.cmdY=null}
// Can'ın yorganı: yalnız sahne sürerken
let orM=null;export function ortu(v){orM?.removeFromParent();if(!v||!G.room)return;const P=G.P;orM??=yorgan(.94,1.66,'#2f4a5a');G.room.R.g.add(orM);orM.position.set(P.x+Math.sin(P.a)*.45,(P.y||0)+.65,P.z+Math.cos(P.a)*.45);orM.rotation.y=P.a}
// Can yatınca saat erken de olsa ev halkı yatar
export function yatHep(v){const r=G.room?.R;if(!r?.es||G.room.k!=yuvam())return 0;if(v){if(YO.yaninda('alev'))evdeKal(1);const c=r.ck;if(c)c.rig.root.visible=true}r.yatZor=v;tazele(r);return 1}
function tazele(r){const q=r.es;if(!q)return;const u=uyku(),k=q.k,um=umayUyku()||r.yatZor;const Y=r.yuvaYer;if(Y&&G.P.id=='can'){const g=u||r.yatZor;for(const[p,y,o,yatSaat]of[[q.p,Y.alev,k,g],[q.u,Y.umay,'umay',um],[(G.hamile?.evre?.()??-1)>0?r.ck:null,Y.ck,'ck',g]])if(p){if(yatSaat&&!YO.yaninda(o))yat(r,p,y);else kalkY(p)}if(g){if(YO.yaninda(k)&&q.p)goster(q.p,false);if(YO.yaninda('umay')&&q.u)goster(q.u,false);geceKural();return}}
  if(q.p){const yok=YO.yaninda(k)||u||k=='alev'&&mesai()&&!G.hamile?.izin()&&!(E().c&&G.hamile?.evre()==0);goster(q.p,!yok)}
  if(q.u){if(um&&!YO.yaninda('umay'))goster(q.u,true);else goster(q.u,!(YO.yaninda('umay')||um||mesai()))}
  geceKural()}
function evdeKal(sus){YO.birak(E().k||'gokce')?.remove?.();if(kim()=='alev')YO.birak('umay')?.remove?.();if(kim()=='gokce'){const n=G.npc.gokce;n.rig.root.visible=false;n.evde=1}const r=G.room?.R;if(r)tazele(r);if(r&&G.room.k=='gkev'){const p=r.peds.find(p=>p.name=='Gökçe');if(p)goster(p,true)}if(!sus)H.toast('Eve döndünüz, herkes yerinde')}
// ---------- Alev'le öpüşme: havuz başı, sinema kamerası, kemiklere göre kucak ----------
const bak=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const rigDur=r=>{if(!r)return;r.act=null;r.setPose(null);r.ik=[null,null];r.ikPole=null;r.grip=[.3,.3];r.roll=[0,0];r.look=r.lookP=r.lookR=0;r.smile=0;r.shut=0};
const alevTek=p=>{for(const q of[...G.peds])if(q!==p&&/^(Alev|Umay)$/.test(q.name||'')&&!q.esl){q.rig.root.visible=false;const i=G.peds.indexOf(q);if(i>=0)G.peds.splice(i,1)}};
function zeminY(x,z){const g=C.ground(x,z),c=G.P?.y;return G.room?0:g>.25?g:c>.25?c:.62}
const SAHNE_Z=-305.08;
function alevTut(p){p.cmd=()=>{p.v=0;p.x=p.hx;p.z=p.hz=SAHNE_Z;p.a=p.ha;p.y=p.y0=zeminY(p.hx,p.hz);p.rig.smile=Math.max(p.rig.smile,.62);if(p._saril)return;if(p._bak){const a=bak(p,p._bak);p.rig.look=adiff(p.a,a);const hy=p._bak.rig.bone('Head').y,sy=p.rig.bone('Head').y;p.rig.lookP=(sy-hy)*.9;p.rig.shut=p._shut||0}}}
function alevKoy(p,x,z,a){const y=zeminY(x,z);Object.assign(p,{x,z,hx:x,hz:z,a,ha:a,y,y0:y,v:0,sit:0,up:1,uyur:0,so:0,pose:null,fixed:1,bak:G.P,keyif:1,talking:1,_bak:G.P,_opus:0,_shut:0});rigDur(p.rig);alevTut(p);p.place();p.y=y;p.rig.root.position.set(x,y,z);p.rig.root.rotation.y=a;goster(p,true);p.rig.root.visible=true}
function canKoy(P,x,z,a){Object.assign(P,{x,z,a,v:0,ry:0,y:zeminY(x,z)});P.rig.root.position.set(P.x,P.y,P.z);P.rig.root.rotation.y=P.a;rigDur(P.rig)}
function yerCift(P,p,cx,cz,ca,ax,az,aa){const cy=zeminY(cx,cz),ay=zeminY(ax,az);Object.assign(P,{x:cx,z:cz,a:ca,v:0,y:cy});P.rig.root.position.set(cx,cy,cz);P.rig.root.rotation.y=ca;Object.assign(p,{x:ax,z:az,hx:ax,hz:az,a:aa,ha:aa,v:0,y:ay,y0:ay});p.place();p.rig.root.position.set(ax,ay,az);p.rig.root.rotation.y=aa}
function elHedef(rig,i,dunya){rig.root.updateWorldMatrix(true,false);rig.ik[i]=(rig.ik[i]||new T.Vector3()).copy(rig.root.worldToLocal(dunya.clone()))}
function bakis(rig,hedef,govde){const a=bak(govde,hedef);rig.look=adiff(govde.a,a);const hy=hedef.rig.bone('Head').y,sy=govde.rig.bone('Head').y;rig.lookP=(sy-hy)*.95}
function muzikAc(){try{AU.sahneCal?.('keman')}catch{}}
function muzikKapa(){try{AU.sahneDur?.()}catch{}}
function havuzda(x,z){return x>310.2&&x<316.0&&z>-316.25&&z<-305.82}
function havuzYer(){return{cx:312.42,cz:SAHNE_Z,ax:313.92,az:SAHNE_Z,ca:PI/2,aa:-PI/2,ic:0}}
function sahneYer(){return havuzYer()}
function kamYer(mx,mz,a,d){const y=G.P.y||0;let iyi=null,sk=-1e9;const ofs=[0,.14,-.14,.32,-.32,.55,-.55,.85,-.85,1.2,-1.2],ds=[d,d*.9,d*.78,d*.66];
  for(const o of ofs)for(const dd of ds){if(dd<1.25)continue;const aa=a+o,x=mx+Math.sin(aa)*dd,z=mz+Math.cos(aa)*dd;if(havuzda(x,z)||collide(x,z,.22,y).hit)continue;if(ray(mx,y+1.48,mz,x,y+1.55,z,.1)<.93)continue;const s=dd*.22-Math.abs(o)*.75;if(s>sk){sk=s;iyi=[x,z]}}
  return iyi||[mx+Math.sin(a)*Math.min(d,1.6),mz+Math.cos(a)*Math.min(d,1.6)]}
function kameraKur(P,p,Y,kip){let t=0,ilk=1;G.sCam=(dt,cam)=>{t+=dt;const mx=(P.x+p.x)/2,mz=(P.z+p.z)/2,my=((P.y||0)+(p.y||0))/2;
  let a,d,fov,yy,ly,k,lz=mz-1.15;
  if(kip==='genis'){a=bak(P,p)-.38;d=4.7;fov=40;yy=my+1.78;ly=my+1.18;lz=mz-1.55;k=ilk?99:2.1}
  else if(kip==='opus'){a=.1;d=1.38;fov=24;yy=my+1.72;ly=my+1.64;lz=mz+.08;k=ilk?99:3.2}
  else{a=kip==='yan'?bak(P,p)-PI/2:0;d=kip==='yakin'?2.85:3.15;fov=kip==='yakin'?36:38;yy=my+1.42;ly=my+1.02;lz=mz-1.15;k=ilk?99:2.7}
  const[x,z]=kamYer(mx,mz,a,d),sw=kip==='genis'?0:Math.sin(t*(kip==='opus'?.22:.16))*.016;
  cam(x+Math.cos(a)*sw,yy,z-Math.sin(a)*sw,mx,ly,lz,fov,k,dt);ilk=0}}
function yan(rig,lx,ly,lz){return new T.Vector3(lx,ly,lz).applyQuaternion(rig.root.quaternion)}
function hedef(rig,ad,lx,ly,lz){return rig.bone(ad).add(yan(rig,lx,ly,lz))}
function agizD(rig){const o=rig.agiz();return rig.root.localToWorld(o)}
function kucakla(P,p,u,opus=0){const e=sm(0,1,u),k=sm(0,1,opus),nefes=Math.sin(G.time*1.45)*.008,sal=Math.sin(G.time*1.05)*.01;
  p._saril=e>.08?1:0;P.rig.setPose(e>.2?(k>.35?'opusCan':'sarilCan'):null);p.rig.setPose(e>.2?(k>.35?'opusAlev':'sarilAlev'):null);
  bakis(P.rig,p,P);bakis(p.rig,P,p);
  const dh=P.rig.bone('Head').y-p.rig.bone('Head').y;
  P.rig.lookP=lerp(.04,clamp(dh*1.7+.28,.5,.62),k);p.rig.lookP=lerp(-.06,-clamp(dh*1.6+.26,.48,.6),k);
  P.rig.look=lerp(P.rig.look,.02,k);p.rig.look=lerp(p.rig.look,-.02,k);
  P.rig.lookR=lerp(0,.16,k);p.rig.lookR=lerp(0,-.15,k);
  const belL=hedef(p.rig,'Spine',-.11,-.02+nefes,-.08),belR=hedef(p.rig,'Spine',.1,-.03+nefes,-.1);
  const omuzL=hedef(P.rig,'Neck',.06,-.01,.05),omuzR=hedef(P.rig,'Spine2',-.08,.06,.11);
  P.rig.ikPole=[new T.Vector3(.15,-.35,-.85),new T.Vector3(-.15,-.35,-.85)];
  p.rig.ikPole=[new T.Vector3(.25,.7,.15),new T.Vector3(-.25,.7,.15)];
  P.rig.roll=[.28*e,.34*e];p.rig.roll=[.22*e,.26*e];
  if(e>.05){elHedef(P.rig,0,belL);elHedef(P.rig,1,belR);elHedef(p.rig,0,omuzL);elHedef(p.rig,1,omuzR);P.rig.grip=[.8*e,.84*e];p.rig.grip=[.74*e,.78*e]}
  else{P.rig.ik=[null,null];p.rig.ik=[null,null]}
  P.rig.smile=p.rig.smile=.48+.38*e;const kap=k>.18?sm(.18,1,k):0;P.rig.shut=p.rig.shut=kap;p._shut=kap;p._opus=k}
function* kucakSure(P,p,s,a0,a1,o0=0,o1=0){const x0=P.x,z0=P.z,x1=p.x,z1=p.z,a=bak(P,p),sx=Math.cos(a),sz=-Math.sin(a);let t=0;
  while(t<s){const dt=yield;t+=dt;const u=sm(0,1,Math.min(1,t/Math.max(.001,s))),sal=Math.sin(G.time*1.05)*.012,k=lerp(o0,o1,u);
    let yak=0;if(k>.72){const g=agizD(P.rig).distanceTo(agizD(p.rig));if(g>.032)yak=Math.min(.04,(g-.022)*Math.min(1,t*1.6))}
    yerCift(P,p,x0+sx*sal+Math.sin(a)*yak,SAHNE_Z,a,x1-sx*sal*.7-Math.sin(a)*yak,SAHNE_Z,a+PI);
    kucakla(P,p,lerp(a0,a1,u),k)}
  yerCift(P,p,x0,SAHNE_Z,a,x1,SAHNE_Z,a+PI);kucakla(P,p,a1,o1)}
function* yaklas(P,p,ara){const a=bak(P,p),mx=(P.x+p.x)/2,mz=(P.z+p.z)/2,fx=Math.sin(a),fz=Math.cos(a),cx=mx-fx*ara/2,cz=mz-fz*ara/2,ax=mx+fx*ara/2,az=mz+fz*ara/2,ca=a,aa=a+PI;
  const g=go(cx,cz,ca,1.22);let cr=g.next(),t=0;p.up=1;p.talking=0;p.cmd=dt=>{p.move(dt,ax,az,1.15)};
  while(t<6.2&&(!cr.done||Math.hypot(p.x-ax,p.z-az)>.08)){const dt=yield;t+=dt;if(!cr.done)cr=g.next(dt);p.a+=adiff(p.a,bak(p,P))*Math.min(1,dt*8);bakis(P.rig,p,P);bakis(p.rig,P,p)}
  yerCift(P,p,cx,cz,ca,ax,az,aa);p.talking=1;alevTut(p)}
function* yakinlas(P,p,ara,s){const x0=P.x,z0=P.z,x1=p.x,z1=p.z,a=bak(P,p),mx=(x0+x1)/2,mz=(z0+z1)/2,fx=Math.sin(a),fz=Math.cos(a),cx=mx-fx*ara/2,cz=mz-fz*ara/2,ax=mx+fx*ara/2,az=mz+fz*ara/2;let t=0;
  while(t<s){const dt=yield;t+=dt;const u=sm(0,1,Math.min(1,t/s));yerCift(P,p,lerp(x0,cx,u),SAHNE_Z,a,lerp(x1,ax,u),SAHNE_Z,a+PI)}
  yerCift(P,p,cx,SAHNE_Z,a,ax,SAHNE_Z,a+PI);alevTut(p)}
function sahneBirak(p){if(!p)return;p.bak=null;p.keyif=0;p.talking=0;p._bak=null;p._opus=0;p._shut=0;p._saril=0;p.cmd=null;rigDur(p.rig)}
function hudSahne(v){document.body.classList.toggle('opus',!!v);if(v){const b=document.getElementById('big');if(b)b.classList.remove('show');const t=document.getElementById('toast');if(t)t.classList.remove('show')}}
function* deSaril(ad,t,P,p,u,opus){const g=de(ad,t);let r=g.next();while(!r.done){if(P&&p)kucakla(P,p,u,opus);r=g.next(yield)}}
function eveAl(p,ev,u){if(p&&ev){Object.assign(p,{x:ev.x,z:ev.z,hx:ev.hx,hz:ev.hz,a:ev.a,ha:ev.ha,y0:ev.y0??0,sit:0,up:1,uyur:0,so:0,pose:null,cmd:null,v:0,bak:null,keyif:0,talking:0});sahneBirak(p);p.place()}
  if(u){const gor=u._gor;u._gor=undefined;if(gor){goster(u,true);u.rig.root.visible=true}else goster(u,false)}}
function eveDon(p,ev,u){if(!G.room){const d=kapi('ev4');if(d){G.P.x=d.x;G.P.z=d.z;iceri(d)}}eveAl(p,ev,u);const r=G.room?.R;if(r)tazele(r);rigDur(G.P.rig);G.P.v=0;G.P.ry=0}
function* romantik(){const home=G.room?.R,p=esi(),P=G.P,u=home?.es?.u;if(!home||G.room.k!='ev4'||!p||p.uyur||!G.peds.includes(p)){H.toast('Bu sahne yalnızca Alev evdeyken kullanılabilir');return}
  if(YO.yaninda('alev'))evdeKal(1);
  const ev={x:p.x,z:p.z,hx:p.hx,hz:p.hz,a:p.a,ha:p.ha,y0:p.y0,sit:p.sit,pose:p.pose,up:p.up,so:p.so},eski={bak:p.bak,keyif:p.keyif,talking:p.talking},Y=sahneYer(),S=G.LF.scene();
  if(S)S.o.end=()=>{G.yuva.sahne=0;G.isik=null;G.sCam=null;hudSahne(0);muzikKapa();G.mode=='play'&&G.save()};
  G.yuva.sahne=1;G.hint=null;hudSahne(1);if(u){u._gor=!!(u.rig.root.visible&&G.peds.includes(u));goster(u,false)}
  G.gunluk?.birak(0);
  try{
    C.fade(1);yield*w(.5);
    disari();alevTek(p);canKoy(P,Y.cx,Y.cz,Y.ca);alevKoy(p,Y.ax,Y.az,Y.aa);G.cam.yaw=P.a;G.isik=[(Y.cx+Y.ax)/2,(Y.cz+Y.az)/2-.7];
    alevTek(p);kameraKur(P,p,Y,'genis');muzikAc();C.fade(0);yield*w(.85);
    P.a=bak(P,p);p.a=p.ha=bak(p,P);alevTut(p);bakis(P.rig,p,P);bakis(p.rig,P,p);P.rig.smile=p.rig.smile=.74;
    yield*de('Alev',G.sky.hour>=20||G.sky.hour<7?'Gel yanıma Can. Havuzun ışıkları yanmış.':'Gel yanıma Can. Havuz başı çok sakin.');
    yield*de('Can','Senin yanın yeter Alev.');
    kameraKur(P,p,Y,'yan');
    yield*yaklas(P,p,.7);
    yield*w(.15);kameraKur(P,p,Y,'yakin');
    yield*kucakSure(P,p,1.05,0,1,0,0);
    yield*yakinlas(P,p,.42,.7);
    yield*deSaril('Alev','Özledim seni.',P,p,1,0);
    kameraKur(P,p,Y,'opus');
    yield*yakinlas(P,p,.3,.85);
    yield*kucakSure(P,p,.95,1,1,0,1);
    yield*kucakSure(P,p,2.2,1,1,1,1);
    yield*kucakSure(P,p,.75,1,1,1,0);
    yield*yakinlas(P,p,.52,.6);
    yield*kucakSure(P,p,.7,1,0,0,0);
    P.rig.setPose(null);p.rig.setPose(null);P.rig.ik=[null,null];p.rig.ik=[null,null];P.rig.ikPole=p.rig.ikPole=null;P.rig.shut=p.rig.shut=0;P.rig.lookR=p.rig.lookR=0;p._shut=0;p._opus=0;p._saril=0;
    P.rig.smile=p.rig.smile=.86;bakis(P.rig,p,P);bakis(p.rig,P,p);
    kameraKur(P,p,Y,'yan');
    yield*de('Alev','İyi ki döndün Can.');yield*de('Can','İyi ki varsın Alev.');
    yield*w(.4);C.fade(1);yield*w(.45);eveDon(p,ev,u);C.fade(0);yield*w(.4);
    H.toast('Alev yanında. Evdeyken bu sahneyi yeniden başlatabilirsin.')}
  finally{rigDur(P.rig);if(p){sahneBirak(p);p.bak=eski.bak;p.keyif=eski.keyif;p.talking=eski.talking}G.sCam=null;G.isik=null;hudSahne(0);muzikKapa();if(!G.room||Math.hypot((p?.x||0)-ev.x,(p?.z||0)-ev.z)>4)eveDon(p,ev,u);else eveAl(p,ev,u);G.yuva.sahne=0}}
function evMenu(){const k=kim(),ad=adK(k);G.shop(ad,'Evinizdesiniz. Ne yapalım?',()=>[['Sohbet et',0,()=>{C.closeShop();const p=esi()||G.peds.find(p=>p.name==ad);if(p)G.after(()=>G.LF.sohbet(p),60)}],...(G.hamile?.menu()||[]),
  ...(k=='alev'?[['Ailece gezelim (Umay da gelsin)',0,()=>{C.closeShop();gez(1)}]]:[]),...(k=='alev'&&G.misafir&&!G.misafir.bekle()&&G.misafir.S().son!==gun()&&G.sky.hour>=10&&G.sky.hour<21.5?[['Annenleri bu akşam yemeğe çağıralım',0,()=>{C.closeShop();G.misafir.davet()}]]:[]),['İkimiz çıkalım',0,()=>{C.closeShop();gez(0)}],...(k=='alev'&&G.room?.k=='ev4'?[['Alev\'i öp',0,()=>{C.closeShop();act(romantik(),{noskip:1})}]]:[]),[G.aga?.kisin()?'Dedenlerin kışlık evine gidelim (ailece)':'Kemal Ağa Adası\'na gidelim (ailece)',0,()=>{C.closeShop();gez(k=='alev'?1:0,1);G.after(()=>act(G.aga.ziyaret(),{noskip:1}),200)}],['Boşanmak istiyorum',0,()=>{C.closeShop();G.after(bosanSor,60)}]],2)}
function gez(aile,sus){const k=kim(),r=G.room?.R,P=G.P,h=G.sky.hour;if(G.wanted>0){H.toast('Polis peşindeyken aileni çıkarma');return}
  if(aile&&(h>=20.5||h<7)){H.toast('Umay için geç oldu. Gündüz ailece çıkın');aile=0}if(aile&&k!='alev'&&s().bag<20){H.toast('Alev, Umay\'ı şu an vermiyor. Önce arayı düzelt');aile=0}
  const al=(m,ad)=>{if(YO.yaninda(m))return;for(const p of[...G.peds])if(p.name==ad)goster(p,false);if(m=='gokce'){const n=G.npc.gokce;n.evde=0;n.cmd=null;n.x=P.x-.7;n.z=P.z-.7;YO.al(m,n)}else YO.al(m,null)};
  al(k,adK(k));if(aile){s().puan=0;al('umay','Umay');if(k!='alev')sms('Alev','Umay hazır, ceketini giydi. Akşam dokuzdan önce bekliyorum.')}geceKural();
  if(sus)return;act((function*(){yield*de(adK(k),aile?'Hadi bakalım, herkes ayakkabısını giysin!':'Bir dakika, çantamı alayım.');if(aile)yield*de('Umay','Yaşasın! Nereye gidiyoruz?')})());H.toast((aile?'Ailen':adK(k))+' yanında. Araba, tekne, lunapark, sahil... Eve dönünce burada kalırlar',5200)}
// ---------- boşanma ----------
const MASRAF=10000;
function bosanSor(){const k=kim();if(G.hamile?.var()){H.toast(adK(k)+' hamile. Şimdi değil Can, yanında ol');return}G.shop('Boşanma davası','Avukat ve mahkeme '+TL(MASRAF)+'. Emin misin?',()=>[['Vazgeçtim, konuşalım',0,()=>{C.closeShop();H.sub(adK(k),'Konuşalım Can. Yarım bırakmayalım.',3)}],['Boşan',0,()=>{C.closeShop();act(bosan(),{noskip:1})},G.money<MASRAF]],2)}
function* bosan(){const k=kim(),ad=adK(k),e=E();yield*de('Can',ad+', bu evlilik yürümüyor. Ayrılalım.');yield*de(ad,k=='alev'?'İkinci kez aynı cümle. Umay\'a bunu birlikte anlatacağız Can.':'Bunu bekliyordum galiba. Kavga etmeden bitirelim Can.');G.money-=MASRAF;G.phone.log('Boşanma davası',-MASRAF);YO.birak(k);if(k=='alev'){YO.birak('umay')?.remove?.();s().sev=0;s().bag=Math.min(s().bag,40);s().son=gun()}
  G.ev.evl={a:0,i:1,c:e.c,h:e.c?e.h:0,cin:e.cin,cd:e.cd,ev1:e.ev1,bs:e.bs,bos:gun()};yield*fadeRun(()=>{const r=G.room?.R;if(r?.es)bosalt(r)},.5);G.save();H.big('Boşandınız',k=='alev'?'Alev ve Umay kendi evine döndü':ad+' kendi hayatına döndü');sms('Annem','Oğlum duydum. Kapım açık, yemek de var.')}
// ---------- bağlantı ----------
let t=0;export function yuvaTick(dt){if(!G?.ev)return;if(G.mode=='play')geceKural();if((t-=dt)>0)return;t=1;
  // Eski Gökçe evliliği silinmez. Daha önce rafa kaldırılan kayıt varsa geri alınır.
  if(G.ev.evlG?.a>0&&!(G.ev.evl?.a>0)&&!G.ev.evl?.k){G.ev.evl=G.ev.evlG}
  const r=G.room?.R;if(r?.es&&G.mode=='play'&&!G.LF.scene())tazele(r);
  const a=YO.yaninda('alev');if(a&&(G.wanted>0||G.P.hp<=0||G.peds.some(p=>p.foe===G.P&&p.hp>0&&p.dist<14))){YO.birak('alev')?.remove?.();if(es()=='alev')YO.birak('umay')?.remove?.();sms('Alev','Biz eve geçtik Can. Sen de işini bitir, gel.');H.toast('Alev eve döndü');geceKural()}}
function alevKiyafet(kip){const p=esi()||YO.yaninda('alev')?.p;if(!p?.rig)return Promise.resolve(false);return import('./mayo.js').then(m=>{m.alevKiyafet(p.rig,kip==='bikini'?'bikini':'normal');return !!p.rig.mayo}).catch(e=>{console.warn(e);return false})}
export function initYuva(g,c){G=g;C=c;H=c.H;addPose('sarilCan',{hy:.99,sp:[.12,0,.02],hd:[.1,-.03,.02]});addPose('sarilAlev',{hy:1,sp:[.1,0,-.02],hd:[-.12,.03,-.02]});addPose('opusCan',{hy:.98,sp:[.22,0,.03],hd:[.32,-.04,.12]});addPose('opusAlev',{hy:1,sp:[.16,0,-.03],hd:[-.3,.04,-.11]});globalThis.kiyafetAyarla=kiyafetAyarla;G.yuva={es,yuvam,kim,kimAd,kapi,yatHep,ortu,esAd,esin,kiyafetAyarla,geceKural,geceDurum,bikiniOlur,umayUyku,alevKiyafet,mayo:()=>!!(esi()||YO.yaninda('alev')?.p)?.rig?.mayo,sahne:0,op:()=>{if(G.mode=='play'&&es()=='alev'&&G.room?.k=='ev4')act(romantik(),{noskip:1})},birlikte:()=>{if(YO.yaninda(kim())||YO.yaninda('umay'))evdeKal(1)}};G.alevKiyafet=G.alevKiyafet||alevKiyafet;globalThis.alevKiyafet=globalThis.alevKiyafet||alevKiyafet;if(typeof window!=='undefined')window.alevKiyafet=window.alevKiyafet||alevKiyafet;const eh=C.evHali;C.evHali=(r,d)=>{eh?.(r,d);kur(r,d);geceKural()};
  const ed=C.evDis;C.evDis=()=>{ed?.();geceKural()};
  const ek=C.evKapi;C.evKapi=d=>{if(G.P.id=='can'&&es()=='alev'&&d.k=='alev'){H.toast('Alev ile Umay artık sizin evde oturuyor',3200);return false}return ek?ek(d):true};
  const m=G.marks;G.marks=()=>{const o=m(),k=yuvam(),d=k&&G.P.id=='can'&&kapi(k);if(d)o.push([d.x,d.z,'#e0405a',10]);return o}}
