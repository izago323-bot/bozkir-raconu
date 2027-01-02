// Genel evlilik: yetişkin kadınlarla tanışma, bağ, hediye, buluşma, teklif. Leyla ve Sevda kapalı. Alev kendi yolundan gider.
import {collide,height} from './world.js';
import {EVX,act} from './life.js';
import {de} from './sofra.js';
import {sms} from './phone.js';
import * as YO from './yoldas.js';

const {w}=EVX,R=Math.random,pick=a=>a[R()*a.length|0];
let G,C,H;
const gun=()=>G.ev.gun||0,E=()=>G.ev.evl??={a:0};
const YASAK=new Set(['Leyla','Sevda','Umay','Elif','Zeynep','Eymen','Hatice teyze','Döndü','Dokumacı Gül','Şikâyetçi teyze','Nazire Hanım','Hemşire Leyla','Hemşire Alev']);
const AKRABA=/^(Leyla|Sevda|Umay|Elif|Zeynep|Eymen|Hatice|Döndü|Gül|Nine|teyze|Hanım)$/i;

// Mevcut adlı yetişkin kadınlar. Alev ayrı menüde kalır, burada yalnızca eş adı için durur.
const ESKI=[
  {id:'gokce',ad:'Gökçe',model:'gokce',ozel:1,yer:'Cumhuriyet Meydanı',spk:'gokce',look:{body:'kot:#efe9df'},kis:'Muhabir, çocukluk arkadaşı. Lafını sakınmaz.',soz:['Haber yetişecek Can, ama bir çay içecek vaktim var.','Meydan bugün kalabalık, sen yine Uno\'yla mı geldin?','Annene selam söyle. Ben gazeteye dönüyorum.']},
  {id:'alev',ad:'Alev',model:'alev',yer:'Hastane ve kendi evi',ozel:1},
  {id:'buse',ad:'Kasiyer Buse',model:'melis',yer:'Bozkır Petrol market',spk:'f2',look:{body:'kot:#efe9df',sac:'gokce'},kis:'Kasada güler yüzlü, yolu tarif eder.',soz:['Kahve taze, istersen doldurayım.','Tuz Gölü bu saatte güzel olur.','Yolun açık olsun Can.']},
  {id:'seher',ad:'Veznedar Seher',model:'ayla',yer:'Banka',spk:'f3',look:{body:'ofis'},kis:'Dikkatli, işini ciddiye alır.',soz:['Kartını kimseye gösterme, tamam mı?','Öğleden sonra vezne daha sakin.','İşin bitince bir çay iç.']},
  {id:'nermin',ad:'Kuaför Nermin',model:'sevda',yer:'Kuaför',spk:'nermin',look:{body:'ofis'},kis:'Mahallenin kuaförü, herkesi tanır.',soz:['Saçın uzamış, bir ara uğra.','Bu ilçede herkes birbirini bilir.','Acele etme, çay koydum.']},
  {id:'aylin',ad:'Tezgâhtar Aylin',model:'ayla',yer:'Giyim mağazası',spk:'aylin',look:{body:'takim:#59636f'},kis:'Yeni sezonu anlatmayı sever.',soz:['Yeni gömlekler geldi, bak istersen.','Düğün sezonu yaklaşıyor, millet takım soruyor.','Kolay gelsin Can.']},
  {id:'pinar',ad:'Sekreter Pınar',model:'melis',yer:'Belediye',spk:'f4',look:{body:'ofis'},kis:'Sakin, randevuları düzenler.',soz:['Başkan içeride, birazdan çıkar.','Dilekçeni yazdıysan bırakabilirsin.','Bugün belediye erken kapanıyor.']},
  {id:'serpil',ad:'Vezne memuru Serpil',model:'ayla',yer:'Belediye veznesi',spk:'f3',look:{body:'ofis'},kis:'Fiş keser, kısa konuşur.',soz:['Su faturası bu ay erken geldi.','Sıranı bekle, hemen alırım.','Makbuzu kaybetme.']},
  {id:'selin',ad:'Hemşire Selin',model:'ayla',yer:'Hastane, gece nöbeti',spk:'f2',look:{body:'forma'},kis:'Gece nöbetinde, yumuşak sesli.',soz:['Hastalar uyuyor, yavaş konuşalım.','Can Hocam, bir yerin mi ağrıyor?','Sabah Leyla ile Alev gelir.']},
  {id:'nalan',ad:'Nalan',model:'melis',yer:'Bir apartman dairesi',spk:'f4',look:{body:'midi:#2f5a55'},kis:'Yeni taşınmış, mahalleyi öğreniyor.',soz:['Daha kutuları açmadım.','Bu sokak akşamları sessiz, hoşuma gidiyor.','Çay koyayım mı?']},
  {id:'yaren',ad:'Yaren',model:'ayla',yer:'Pavyon locası ve Osman Bey\'in daveti',spk:'f2',look:{body:'abiye:#1f3a5f',sac:'gokce'},kis:'Eski radyocu, sesi güzel.',soz:['Bu akşam sesim yerinde.','Radyoda eski türküler çalıyordu.','Otur, bir çay söyleyelim.']},
  {id:'melisa',ad:'Melisa',model:'melis',yer:'Pavyon locası ve Osman Bey\'in daveti',spk:'f4',look:{body:'midi:#0f5a4a'},kis:'Hazırcevap, fala bakar.',soz:['Elini ver, kısa bir fal bakayım.','Bugün yüzün açık.','Acele işe şeytan karışır Can.']},
  {id:'deniz',ad:'Deniz',model:'defne',yer:'Pavyon locası ve Osman Bey\'in daveti',spk:'f1',look:{body:'abiye:#7a1526',sac:'alev'},kis:'Dansı sever, neşeli.',soz:['Pist boşsa bir tur döneriz.','Bu şarkıyı severim.','Akşam serin, üstüne bir şey al.']},
  {id:'selda',ad:'Solist Selda',model:'selda',yer:'Düğün salonu ve pavyon sahnesi',spk:'nermin',look:{body:'abiye:#7a1526'},kis:'Sahnede söyler, sahne dışında sakindir.',soz:['Bu akşam iki türkü daha var.','Sesim kısık, bal içtim.','Salonda görüşürüz.']}
];

// Yeni karakterler: kasabada sabit yer
export const YENI=[
  {id:'ipek',ad:'İpek',model:'ayla',x:33.5,z:-36.2,a:.4,yer:'Cumhuriyet Meydanı',spk:'f3',look:{body:'midi:#3a5a78',sac:'defne',sacr:[.35,.22,.16]},kis:'Sakin, kitap okur, az konuşur.',soz:['Meydanda güvercinlere simit atanları izliyorum.','Bugün kütüphaneden iki kitap aldım.','Acele etme Can, çay soğumasın.','Akşam ezanından önce eve dönerim.']},
  {id:'burcu',ad:'Burcu',model:'defne',x:-44.2,z:48.6,a:-.6,yer:'Pazar yeri',spk:'f2',look:{body:'cicek',sac:'defne',sacr:[.55,.32,.18]},kis:'Çiçekçi, neşeli, herkese selam verir.',soz:['Karanfiller taze, kokla bak.','Pazar bugün bereketli.','Annene bir demet ayırayım mı?','Gül dikeni batar ama kokusu değer.']},
  {id:'ceren',ad:'Ceren',model:'melis',x:331.2,z:-444.8,a:1.2,yer:'Mavi Sahil Cafe',spk:'f4',look:{body:'kot:#c08a3a',sac:'melis',sacr:[.2,.14,.1]},kis:'Sahilde büyümüş, denizi anlatır.',soz:['Göl bugün çarşaf gibi.','Tost sıcak, otur istersen.','Akşam rüzgârı çıkınca içeri geçerim.','Uno\'nun sesini iskeleden duydum.']},
  {id:'derya',ad:'Derya',model:'selda',x:57.9,z:29.6,a:-.566,yer:'Taş Fırın önü',spk:'f1',look:{body:'mont',sac:'selda',sacr:[.42,.28,.2]},kis:'Fotoğraf çeker, fırından sıcak ekmek alır.',soz:['Işık güzel, bir kare alayım.','Fırının önü sabahları en kalabalık yer.','Bu kasabada herkesin bir hikâyesi var.','Makinemi düşürme, rica ederim.']}
];

const HEP=[...ESKI,...YENI];
const byId=id=>HEP.find(k=>k.id==id);
const byAd=ad=>HEP.find(k=>k.ad==ad||ad&&ad.endsWith(k.ad));
export const bilgi=id=>byId(id)||null;
export const adOf=id=>byId(id)?.ad||({gokce:'Gökçe',alev:'Alev'}[id]||'');
export const liste=()=>HEP.filter(k=>!k.ozel||k.id=='alev'||k.id=='gokce');

const ask=()=>G.ev.ask??={};
const st=id=>{const A=ask();return A[id]??={bag:12,son:-9,hed:-9,bul:-9}};
const bag=(id,n)=>{const s=st(id);s.bag=Math.max(0,Math.min(100,s.bag+n));return s.bag};
const durum=b=>b>=80?'çok yakın':b>=70?'evliliğe hazır':b>=45?'sıcak':b>=25?'tanışıyorsunuz':'yeni';

export function aday(p){
  if(!p||G.P?.id!='can'||p.cocuk||p.hp<=0)return null;
  const n=p.name||'';
  if(!n||YASAK.has(n)||AKRABA.test(n)||/çocuk|nine|teyze|dayı|amca|abi$/i.test(n))return null;
  if(/^(Umay|Eymen|Leyla|Sevda)/.test(n))return null;
  const k=byAd(n);if(!k||k.ozel)return null;
  if(p.fem===false)return null;
  return k;
}
export function yasakMi(p){const n=p?.name||'';return YASAK.has(n)||/^(Leyla|Sevda|Umay)/.test(n)}

function yerlestir(x,z){for(const[dx,dz]of[[0,0],[1.2,0],[-1.2,0],[0,1.2],[0,-1.2],[2,1],[-2,-1]]){const X=x+dx,Z=z+dz,h=height(X,Z);if(!collide(X,Z,.4,h+.2).hit)return[X,Z]}return[x,z]}

const pedler={};
function kurYeni(){
  for(const k of YENI){
    if(pedler[k.id]&&!pedler[k.id].gone)continue;
    const[x,z]=yerlestir(k.x,k.z);
    const p=G.mkPed(k.model,x,z,k.a,{name:k.ad,spk:k.spk,look:k.look,story:true,dokunma:1,fixed:1,sohbet:k.soz});
    p.evlilik=k.id;pedler[k.id]=p;
  }
}
function gizleEs(){
  const e=E(),k=e.a==2?e.k:null;if(!k)return;
  const ad=adOf(k);if(!ad)return;
  for(const p of G.peds||[])if(p.name==ad&&!p.esl&&p!==G.room?.R?.es?.p){p.rig.root.visible=false}
}

function menu(p){
  const k=aday(p);if(!k)return;
  const s=st(k.id),e=E();
  const evli=e.a==2,nis=e.a==1;
  G.shop(k.ad,k.kis+'  Aranız: '+durum(s.bag)+' ('+s.bag+')',()=>{
    const L=[
      ['Sohbet et',0,()=>{C.closeShop();act(sohbet(k,p),{noskip:1})}],
      ['Çiçek ver · ₺80',80,()=>{C.closeShop();act(hediye(k,p,'çiçek',80,8),{noskip:1})},G.money<80],
      ['Çikolata ver · ₺120',120,()=>{C.closeShop();act(hediye(k,p,'çikolata',120,10),{noskip:1})},G.money<120],
      ['Birlikte yürü',0,()=>{C.closeShop();act(bulus(k,p),{noskip:1})}]
    ];
    if(s.bag>=70&&!evli&&!nis)L.push(['Evlenme teklif et · yüzük ₺5.000',5000,()=>{C.closeShop();act(teklif(k,p),{noskip:1})},G.money<5000]);
    else if(s.bag<70)L.push(['Evlenme teklifi için aranız henüz erken',0,()=>{C.closeShop();H.toast('Önce sohbet, hediye ve yürüyüşle bağınızı güçlendir')}]);
    if(evli)L.push(['Zaten evlisin',0,()=>{C.closeShop();H.sub(k.ad,'Can, sen evlisin. Önce o yuvayı düzgün kapatman gerekir.',3.4)}]);
    if(nis)L.push(['Nişanlısın',0,()=>{C.closeShop();H.sub(k.ad,'Düğünün varken bana bunu sorma Can.',3.2)}]);
    L.push(['Şimdilik bu kadar',0,()=>C.closeShop()]);
    return L;
  },2);
}

function* sohbet(k,p){
  const s=st(k.id),ilk=s.son!==gun();
  yield*de('Can',pick(['Nasılsın '+k.ad+'?','Bugün işler nasıl?','Biraz konuşalım mı?']));
  yield*de(k.ad,pick(k.soz));
  yield*de('Can',pick(['İyi ki karşılaştık.','Seni dinlemek güzel.','Yine uğrarım.']));
  yield*de(k.ad,pick(['Ben de sevindim.','Yine beklerim.','Kendine dikkat et Can.']));
  if(ilk){s.son=gun();bag(k.id,6)}else bag(k.id,2);
  if(p?.rig)p.rig.smile=.7;G.save();
  H.toast(k.ad+' ile aranız: '+durum(st(k.id).bag)+' ('+st(k.id).bag+')',3200);
}
function* hediye(k,p,ne,f,n){
  if(G.money<f){H.toast('Paran yetmiyor');return}
  const s=st(k.id);G.money-=f;G.phone.log(k.ad+', '+ne,-f);
  yield*de('Can','Bunu sana aldım. '+ne[0].toUpperCase()+ne.slice(1)+'.');
  yield*de(k.ad,s.bag>50?'Bunu beklemiyordum. Çok ince birisin.':'Teşekkür ederim Can. Düşünmen yeterdi.');
  if(s.hed!==gun()){s.hed=gun();bag(k.id,n)}else bag(k.id,3);
  if(p?.rig){p.rig.smile=1;p.rig.play([['cheer',1],[null,.3]])}
  G.save();H.toast(k.ad+' hediyeyi aldı',2800);
}
function* bulus(k,p){
  const P=G.P,s=st(k.id);if(!p)return;
  const x0=p.x,z0=p.z,a0=p.a;
  yield*de(k.ad,'Olur. Kısa bir tur atalım, sonra işime dönerim.');
  const tx=P.x+Math.sin(P.a)*6,tz=P.z+Math.cos(P.a)*6;
  let t=0;p.fixed=0;p.cmd=dt=>p.move(dt,tx,tz,1.4);
  while(t<5&&Math.hypot(p.x-tx,p.z-tz)>.6){t+=yield}
  p.cmd=null;p.v=0;
  yield*de('Can',pick(['Burası güzelmiş.','Seninle yürümek iyi geldi.','Kasaba bugün sakin.']));
  yield*de(k.ad,pick(k.soz));
  p.x=x0;p.z=z0;p.a=a0;p.hx=x0;p.hz=z0;p.fixed=1;p.place?.();
  if(s.bul!==gun()){s.bul=gun();bag(k.id,9)}else bag(k.id,3);
  G.save();H.toast('Güzel bir yürüyüş oldu. Aranız: '+st(k.id).bag,3200);
}
function* teklif(k,p){
  const e=E();
  if(e.a==2){yield*de(k.ad,'Can, sen evlisin. Böyle bir söz söyleme.');return}
  if(e.a==1){yield*de(k.ad,'Nişanın varken olmaz. Önce o işi netleştir.');return}
  if(st(k.id).bag<70){yield*de(k.ad,'Daha birbirimizi yeni tanıyoruz. Acele etmeyelim.');return}
  if(G.money<5000){H.toast('Yüzük için ₺5.000 lazım');return}
  G.money-=5000;G.phone.log('Tek taş yüzük',-5000);
  const P=G.P;P.rig.setPose('crouch');
  yield*w(.4);
  yield*de('Can',k.ad+', seninle bu kasabada bir yuva kurmak istiyorum. Benimle evlenir misin?');
  if(p?.rig)p.rig.smile=1;
  yield*de(k.ad,pick(['Bunu düşündüm. Evet Can.','Kalbim hızlı atıyor. Evet.','Evet. Ama düğünde halay uzun olsun.']));
  P.rig.setPose(null);P.rig.play([['cheer',1.2],[null,.3]]);
  e.a=1;e.k=k.id;e.m=0;e.y=1;e.g=gun()+(G.sky.hour<18?0:1);e.yeni=1;
  G.save();
  H.big(k.ad+' evet dedi!',(e.g>gun()?'Yarın':'Bu')+' akşam yedide Altın Saray\'dasınız');
  sms('Annem','Oğlum '+k.ad+' aradı. Hayırlı olsun, takımını hazırla.');
}

export function eylem2(){
  if(!G||G.P?.id!='can'||G.P.car||G.mode!='play')return null;
  const P=G.P;
  const p=(G.peds||[]).filter(q=>!q.enemy&&!q.foe&&q.hp>0&&q.dist<2.6&&Math.abs((q.y||0)-P.y)<1.8).sort((a,b)=>a.dist-b.dist)[0];
  if(!p)return null;
  if(yasakMi(p))return null;
  const k=aday(p);if(!k)return null;
  if(E().a==2&&E().k==k.id)return null;
  return[k.ad+' ile gönül işi',()=>menu(p)];
}
export function sonra(p){if(aday(p)&&G.mode=='play')G.after(()=>menu(p),120)}

let t0=0;
export function evlilikTick(dt){
  if(!G?.ev||!G.P)return;
  if((t0-=dt)>0)return;t0=.8;
  try{
    if(G.mode=='play'||G.mode=='title')kurYeni();
    gizleEs();
    // evli olunan yeni eş dışarıda durmasın
    const k=E().a==2?E().k:null;
    if(k&&pedler[k]){const p=pedler[k];p.rig.root.visible=false;const i=G.peds.indexOf(p);if(i>=0)G.peds.splice(i,1)}
    else if(k){/* mevcut NPC gizleme gizleEs'te */}
    else for(const id in pedler){const p=pedler[id];if(p&&!p.gone&&!p.evde&&!G.peds.includes(p)&&!G.room){G.peds.push(p);p.rig.root.visible=true}}
  }catch(err){console.warn('evlilik',err)}
}

export function initEvlilik(g,c){
  G=g;C=c;H=c.H;
  G.evlilik={bilgi,ad:adOf,aday,yasakMi,eylem2,sonra,liste,YENI,st};
  kurYeni();
  const m=G.marks;G.marks=()=>{const o=m();if(G.P?.id=='can')for(const k of YENI)if(!(E().a==2&&E().k==k.id))o.push([k.x,k.z,'#e07090',7]);return o};
}
