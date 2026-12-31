// Yuva: Can'ın eşi (Gökçe ya da Alev), Alev'le yeniden başlama, boşanma, düğünden sonra eve ışınlanma, ailece gezme
import {doors,collide} from './world.js';import {EVX,act,iceri,disari} from './life.js';import {Ped,speak} from './npc.js';import {de} from './sofra.js';import * as YO from './yoldas.js';import * as AL from './alev.js';import {GOKCE_ASK} from './kardes.js';import {EVLER} from './evler.js';import {sms} from './phone.js';import {koy,geri,yorgan} from './aile.js';
const {w,fadeRun,snd}=EVX,R=Math.random,pick=a=>a[R()*a.length|0],AD={gokce:'Gökçe',alev:'Alev'};let G,C,H;
const E=()=>G.ev.evl??={a:0},gun=()=>G.ev.gun||0,s=()=>AL.st();
export const kim=()=>E().k||'gokce',es=()=>G?.ev?.evl?.a==2?kim():null,yuvam=()=>es()?'ev4':null;
const TL=n=>'₺'+n.toLocaleString('tr-TR'),uyku=()=>G.sky.hour>=23.5||G.sky.hour<6.8;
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
export function yuvaSec(ilk){const e=E();e.ev='ev4';G.save();act((function*(){yield*isinla('ev4');const p=esi(),u=G.room?.R.es?.u,ad=AD[kim()];yield*de(ad,'Hoş geldik evimize Can.');if(p)p.rig.smile=1;if(u&&u.rig.root.visible){u.rig.play([['cheer',1.4],[null,.3]]);yield*de('Umay','Yukarıda benim odam varmış! Hemen bakabilir miyim?')}H.big('Yuvanıza hoş geldiniz','Can\'ın villası artık ailenizin evi')})(),{noskip:1})}
function eskiSec(ilk){const e=E();G.shop(ilk?'Yeni yuvanız':'Taşınalım',AD[kim()]+' soruyor: "Nerede oturacağız?"',()=>evler().map(([k,n])=>[n+(e.ev==k&&!ilk?' · şu an burası':''),0,()=>{e.ev=k;C.closeShop();G.save();act((function*(){yield*isinla(k);const p=esi();if(ilk){yield*de(AD[kim()],'Hoş geldik evimize Can.');if(p)p.rig.smile=1;H.big('Yuvanıza hoş geldiniz',n)}else H.toast('Artık burada oturuyorsunuz')})(),{noskip:1})}]),ilk?1:0)}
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
  if(!r.es){const yap=(m,ad,g,y)=>{const[x,z,a]=yerBul(r,g,y),p=new Ped(m,x,z,a,{name:ad,fixed:1,dokunma:1,story:true,y0:0,spk:{gokce:'gokce',alev:'f3',umay:'f1'}[m],sohbet:LAF[m],look:/^(alev|gokce)$/.test(m)?{body:'ev'}:undefined});r.peds.push(p);return p};r.es={k};if(d.k!='gkev')r.es.p=yap(k,AD[k],2.6,.8);if(k=='alev')r.es.u=yap('umay','Umay',2.2,-1);
    const S=(t,fn,v)=>{const q={x:0,z:0,r:1.1,t,f:'',fn,y:0,var:()=>r.es&&es()==r.es.k&&G.P.id=='can'&&v()};r.spots.unshift(q);r.up.push(()=>{const p=r.es?.p||r.peds.find(p=>p.name==AD[r.es?.k]);if(p&&!YO.yaninda(r.es.k)){q.x=p.x;q.z=p.z}else{q.x=r.entry[0];q.z=r.entry[1]}});return q};
    if(!r.yuvaS){r.yuvaS=1;S(()=>AD[r.es.k]+(YO.yaninda(r.es.k)?', evde kalalım':r.es.k=='alev'?'\'le konuş':'\'yle konuş'),function*(){yield;G.after(()=>YO.yaninda(r.es.k)?evdeKal():evMenu(),60)},()=>YO.yaninda(r.es.k)||G.peds.some(p=>p.name==AD[r.es.k]&&!p.uyur))}}
  tazele(r)}
// gece: herkes kendi yatağında, Alev büyük yatağın sağ yanında
function yat(r,p,y){if(p.uyur)return;G.gunluk?.birak();goster(p,true);p.cmdY=p.cmd;p.cmd=()=>{p.v=0};koy(r,p,y,1);const f=y[2],m=yorgan(y[5],1.62,y[4]);r.add(m,y[0]+Math.sin(f)*.47,y[3]+(p.name=='Alev'?.17:.12),y[1]+Math.cos(f)*.47,f);p.yrg=m}
function kalkY(p){if(!p.yrg)return;p.yrg.removeFromParent();p.yrg=null;geri(p);p.cmd=p.cmdY||null;p.cmdY=null}
// Can'ın yorganı: yalnız sahne sürerken
let orM=null;export function ortu(v){orM?.removeFromParent();if(!v||!G.room)return;const P=G.P;orM??=yorgan(.94,1.66,'#2f4a5a');G.room.R.g.add(orM);orM.position.set(P.x+Math.sin(P.a)*.45,(P.y||0)+.65,P.z+Math.cos(P.a)*.45);orM.rotation.y=P.a}
// Can yatınca saat erken de olsa ev halkı yatar
export function yatHep(v){const r=G.room?.R;if(!r?.es||G.room.k!=yuvam())return 0;if(v){if(YO.yaninda('alev'))evdeKal(1);const c=r.ck;if(c)c.rig.root.visible=true}r.yatZor=v;tazele(r);return 1}
function tazele(r){const q=r.es;if(!q)return;const u=uyku(),k=q.k;const Y=r.yuvaYer;if(Y&&G.P.id=='can'){const g=u||r.yatZor;let n=0;for(const[p,y,o]of[[q.p,Y.alev,k],[q.u,Y.umay,'umay'],[(G.hamile?.evre?.()??-1)>0?r.ck:null,Y.ck,'ck']])if(p){if(g&&!YO.yaninda(o)){yat(r,p,y);n=1}else kalkY(p)}if(g){if(YO.yaninda(k)&&q.p)goster(q.p,false);if(YO.yaninda('umay')&&q.u)goster(q.u,false);return}}
  if(q.p){const yok=YO.yaninda(k)||u||k=='alev'&&mesai()&&!G.hamile?.izin()&&!(E().c&&G.hamile?.evre()==0);goster(q.p,!yok)}if(q.u)goster(q.u,!(YO.yaninda('umay')||u||mesai()))}
function evdeKal(sus){YO.birak(E().k||'gokce')?.remove?.();if(kim()=='alev')YO.birak('umay')?.remove?.();if(kim()=='gokce'){const n=G.npc.gokce;n.rig.root.visible=false;n.evde=1}const r=G.room?.R;if(r)tazele(r);if(r&&G.room.k=='gkev'){const p=r.peds.find(p=>p.name=='Gökçe');if(p)goster(p,true)}if(!sus)H.toast('Eve döndünüz, herkes yerinde')}
// ---------- Alev'le romantik sahne: yakınlaşma, öpüşme ve mahremiyet için fade ----------
function* romantik(){const home=G.room?.R,p=esi(),P=G.P;if(!home||G.room.k!='ev4'||!p){H.toast('Bu sahne yalnızca Alev ile ortak evinizde kullanılabilir');return}if(YO.yaninda('alev'))evdeKal(1);goster(p,true);
  const u=home.es?.u,uv=!!u?.rig.root.visible,smile=p.rig.smile;if(u)goster(u,false);
  // Romantik sahne için geçici olarak tek katlı Bahçeli Köy Evi'ne gidilir.
  yield*isinla('ev2');const r=G.room?.R;if(!r){H.toast('Köy evine girilemedi');yield*isinla('ev4');return}
  // Eski odadaki Ped nesnesini taşımak yerine hedef odada yeni bir Alev Ped'i oluştur.
  // Ped constructor karakteri aktif sahnenin Three.js köküne ekler; yalnız r.peds'e eklemek yeterli değildir.
  const alevPed=new Ped(p.k,0,0,0,{name:p.name,model:p.model,look:p.look,spk:p.spk,kis:p.kis,
    sohbet:p.sohbet,story:true,fixed:1,dokunma:1,y0:0,vis:130});
  r.peds.push(alevPed);goster(alevPed,true);
  const Y=[-4.1,-3.25,0,.46,'#9c3b2f'];
  const can=[Y[0]-.38,Y[1],Math.PI/2,Y[3]],alev=[Y[0]+.38,Y[1],-Math.PI/2,Y[3]];
  koy(r,P,can,0);koy(r,alevPed,alev,0);P.y0=Y[3]+.12;alevPed.y0=Y[3]+.12;P.place();alevPed.place();P.rig.setPose('ozA');alevPed.rig.setPose('ozB');alevPed.rig.smile=1;
  yield*w(.65);yield*de('Alev','Biraz da kendimize vakit ayıralım mı Can?');yield*de('Can','Bu akşam sadece ikimiz.');
  P.rig.setPose('ozC');alevPed.rig.setPose('ozD');yield*w(2.2);
  // Öpüşme ve mahrem bölüm karartma ile geçilir.
  C.fade(1);yield*w(.85);yield*w(2.4);
  koy(r,P,[Y[0]-.27,Y[1],Y[2],Y[3]],1);koy(r,alevPed,[Y[0]+.27,Y[1],Y[2],Y[3]],1);
  P.rig.setPose('lie');alevPed.rig.setPose('lie');const cover=yorgan(Y[5],1.62,'#2f4a5a');
  r.add(cover,Y[0]+Math.sin(Y[2])*.47,Y[3]+.17,Y[1]+Math.cos(Y[2])*.47,Y[2]);
  C.fade(0);yield*w(.7);
  // Geçici Alev karakterini temizle; kalıcı eş karakteri ev4'e dönünce kendi odasından yüklenir.
  alevPed.remove();
  // Sahne bitince Alev ve Can kendi ortak evlerine geri döner.
  yield*isinla('ev4');const back=G.room?.R;if(back?.es)tazele(back);if(u&&uv)goster(u,true);p.rig.smile=smile;
  H.sub('Can','İyi geceler Alev. Yarın güzel bir gün olacak.',2.8);G.save()}
function evMenu(){const k=kim(),ad=AD[k];G.shop(ad,'Evinizdesiniz. Ne yapalım?',()=>[['Sohbet et',0,()=>{C.closeShop();const p=esi()||G.peds.find(p=>p.name==ad);if(p)G.after(()=>G.LF.sohbet(p),60)}],...(G.hamile?.menu()||[]),
  ['Ailece gezelim (Umay da gelsin)',0,()=>{C.closeShop();gez(1)}],...(G.misafir&&!G.misafir.bekle()&&G.misafir.S().son!==gun()&&G.sky.hour>=10&&G.sky.hour<21.5?[['Annenleri bu akşam yemeğe çağıralım',0,()=>{C.closeShop();G.misafir.davet()}]]:[]),['İkimiz çıkalım',0,()=>{C.closeShop();gez(0)}],...(k=='alev'&&G.room?.k=='ev4'?[['Alev\'le romantik bir akşam',0,()=>{C.closeShop();act(romantik(),{noskip:1})}]]:[]),[G.aga?.kisin()?'Dedenlerin kışlık evine gidelim (ailece)':'Kemal Ağa Adası\'na gidelim (ailece)',0,()=>{C.closeShop();gez(1,1);G.after(()=>act(G.aga.ziyaret(),{noskip:1}),200)}],['Boşanmak istiyorum',0,()=>{C.closeShop();G.after(bosanSor,60)}]],2)}
function gez(aile,sus){const k=kim(),r=G.room?.R,P=G.P,h=G.sky.hour;if(G.wanted>0){H.toast('Polis peşindeyken aileni çıkarma');return}
  if(aile&&(h>=20.5||h<7)){H.toast('Umay için geç oldu. Gündüz ailece çıkın');aile=0}if(aile&&k!='alev'&&s().bag<20){H.toast('Alev, Umay\'ı şu an vermiyor. Önce arayı düzelt');aile=0}
  const al=(m,ad)=>{if(YO.yaninda(m))return;for(const p of[...G.peds])if(p.name==ad)goster(p,false);if(m=='gokce'){const n=G.npc.gokce;n.evde=0;n.cmd=null;n.x=P.x-.7;n.z=P.z-.7;YO.al(m,n)}else YO.al(m,null)};
  al(k,AD[k]);if(aile){s().puan=0;al('umay','Umay');if(k!='alev')sms('Alev','Umay hazır, ceketini giydi. Akşam dokuzdan önce bekliyorum.')}
  if(sus)return;act((function*(){yield*de(AD[k],aile?'Hadi bakalım, herkes ayakkabısını giysin!':'Bir dakika, çantamı alayım.');if(aile)yield*de('Umay','Yaşasın! Nereye gidiyoruz?')})());H.toast((aile?'Ailen':AD[k])+' yanında. Araba, tekne, lunapark, sahil... Eve dönünce burada kalırlar',5200)}
// ---------- boşanma ----------
const MASRAF=10000;
function bosanSor(){const k=kim();if(G.hamile?.var()){H.toast('Alev hamile. Şimdi değil Can, yanında ol');return}G.shop('Boşanma davası','Avukat ve mahkeme '+TL(MASRAF)+'. Emin misin?',()=>[['Vazgeçtim, konuşalım',0,()=>{C.closeShop();H.sub(AD[k],'Konuşalım Can. Yarım bırakmayalım.',3)}],['Boşan',0,()=>{C.closeShop();act(bosan(),{noskip:1})},G.money<MASRAF]],2)}
function* bosan(){const k=kim(),ad=AD[k],e=E();yield*de('Can',ad+', bu evlilik yürümüyor. Ayrılalım.');yield*de(ad,k=='alev'?'İkinci kez aynı cümle. Umay\'a bunu birlikte anlatacağız Can.':'Bunu bekliyordum galiba. Kavga etmeden bitirelim Can.');G.money-=MASRAF;G.phone.log('Boşanma davası',-MASRAF);YO.birak(k);if(k=='alev'){YO.birak('umay')?.remove?.();s().sev=0;s().bag=Math.min(s().bag,40);s().son=gun()}
  G.ev.evl={a:0,i:1,c:e.c,h:e.c?e.h:0,cin:e.cin,cd:e.cd,ev1:e.ev1,bs:e.bs,bos:gun()};yield*fadeRun(()=>{const r=G.room?.R;if(r?.es)bosalt(r)},.5);G.save();H.big('Boşandınız',k=='alev'?'Alev ve Umay kendi evine döndü':'Gökçe kendi evine döndü');sms('Annem','Oğlum duydum. Kapım açık, yemek de var.')}
// ---------- bağlantı ----------
let t=0;export function yuvaTick(dt){if((t-=dt)>0||!G?.ev)return;t=1;
  if(!GOKCE_ASK&&G.ev.evl?.a>0&&kim()=='gokce'){G.ev.evlG=G.ev.evl;G.ev.evl={a:0,i:1}} // eski kayıttaki evlilik saklanır, silinmez
  const r=G.room?.R;if(r?.es&&G.mode=='play'&&!G.LF.scene())tazele(r);
  const a=YO.yaninda('alev');if(a&&(G.wanted>0||G.P.hp<=0||G.peds.some(p=>p.foe===G.P&&p.hp>0&&p.dist<14))){YO.birak('alev')?.remove?.();if(es()=='alev')YO.birak('umay')?.remove?.();sms('Alev','Biz eve geçtik Can. Sen de işini bitir, gel.');H.toast('Alev eve döndü')}}
export function initYuva(g,c){G=g;C=c;H=c.H;G.yuva={es,yuvam,kim,kapi,yatHep,ortu,birlikte:()=>{if(YO.yaninda(kim())||YO.yaninda('umay'))evdeKal(1)}};const eh=C.evHali;C.evHali=(r,d)=>{eh?.(r,d);kur(r,d)};
  const ek=C.evKapi;C.evKapi=d=>{if(G.P.id=='can'&&es()=='alev'&&d.k=='alev'){H.toast('Alev ile Umay artık sizin evde oturuyor',3200);return false}return ek?ek(d):true};
  const m=G.marks;G.marks=()=>{const o=m(),k=yuvam(),d=k&&G.P.id=='can'&&kapi(k);if(d)o.push([d.x,d.z,'#e0405a',10]);return o}}
