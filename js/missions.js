// Hikâye: 12 bölüm + yan işler. Her adım küçük bir durum makinesi.
import {carpan,isBitti} from './olay.js';import * as TH from 'three';import {patch,adiff,clamp,damp,TAU} from './util.js';
import {PL,FIELD,height,doors,nearRoad,collide} from './world.js';import {Car,chase,SPEC,cars} from './cars.js';import * as HU from './hud.js';import * as AU from './audio.js';
const {toast,big}=HU,HWx=264;
const C='Can',R='Ramazan',S='Sevda',B='Berkay',T='Tilki Cemal',G_='Gökçe',H='Fırıncı Hasan',Y='Çiftçi Yusuf',K='Kaptan Rıza',O='Osman Bey',A='Berber Ali',U_='Tamirci Selim',D_='Taksi durağı';
// Sonradan sahneye giren hikâye kişileri: G.npc'de yoksa ilk gerektiğinde G.ped ile kurulur
export const CAST={riza:{n:K,m:'ciftci',p:[385,-422.4,0]},osman:{n:O,m:'esnaf',p:[234.6,94.6,Math.PI/2]}};
const WHO={sevda:'annen Sevda',berkay:'Berkay',gokce:'Gökçe',yusuf:'Çiftçi Yusuf',ramazan:'baban',riza:'Kaptan Rıza',osman:'Osman Bey'};
export const MISSIONS=[
 {n:'Bozkıra dönüş',at:null,pay:500,steps:[
  {t:'say',l:[[C,'Yıllar oldu be… Bozkırın kokusu hiç değişmemiş.'],[C,'Hadi beyaz kızım, eve az kaldı. Benzin de bitmek üzere.']]},
  {t:'drive',p:[300,66],r:9,x:'Bozkır Petrol\'e gir',go:G=>{if(G.P.car)G.P.car.fuel=Math.max(G.P.car.fuel,16)}},
  {t:'act',p:[300,66],r:10,x:'Depoyu doldur',fuel:1,lab:'Yakıt al',f:G=>{G.money-=60;if(G.P.car)G.P.car.fuel=100;AU.fx.cash()}},
  {t:'drive',p:[-66,350],r:7,x:'Kıllık\'taki baba evine sür'},
  {t:'talk',who:'ramazan',x:'Babanla konuş',l:[[R,'Can! Oğlum… Hoş geldin memleketine.'],[C,'Hoş bulduk baba. Uno yolda bırakmadı, sağ olsun.'],[R,'Muhtarlık zor iş. Tilki Cemal diye biri tuz ocağına çökmüş, milletin ekmeğiyle oynuyor.'],[C,'Hele bir soluklanayım, bakarız icabına.'],[R,'Annen içeride gözyaşı döküyor. Önce onun gönlünü al.']]}]},
 {n:'Taze ekmek',at:'sevda',pay:300,steps:[
  {t:'talk',who:'sevda',x:'Annenle konuş',l:[[S,'Kuzum benim! Nasıl zayıflamışsın.'],[C,'Anne, sadece kazak bol.'],[S,'Taş Fırın\'dan sıcak ekmek al gel, sofrayı kuruyorum. Soğutma ha!']]},
  {t:'talk',who:'hasan',x:'Çarşıdaki Taş Fırın\'a git',l:[[H,'Vay, muhtarın oğlu! Ekmek fırından şimdi çıktı.'],[C,'Eline sağlık Hasan abi. Borcum?'],[H,'Annene selam söyle, yeter. Koş, soğumasın!']]},
  {t:'goto',p:[-66,352],r:7,x:'Ekmeği soğumadan eve yetiştir',time:120},
  {t:'talk',who:'sevda',x:'Ekmeği annene ver',l:[[S,'Mis gibi! Ellerine sağlık oğlum.'],[S,'Berkay seni sormaya geldi. Köy kahvesindeymiş, sesi pek iyi gelmiyordu.']]}]},
 {n:'Berkay\'ın sazı',at:'berkay',pay:600,steps:[
  {t:'talk',who:'berkay',x:'Kahvede Berkay\'ı bul',l:[[B,'Can kardeşim! Dönmüşsün ama ben sazsız kaldım.'],[C,'Saz nerede Berkay?'],[B,'Tilki\'nin adamları aldı. "Kahvede çalmak haraca bağlı" dediler. Parkın arkasındalar.'],[C,'Dedenin sazı o. Alıp geleceğim.']]},
  {t:'fight',p:[-120,40],n:3,x:'Tilki\'nin adamlarından sazı al',taunt:'"Saz mı istiyon? Gel de al!"'},
  {t:'talk',who:'berkay',x:'Sazı Berkay\'a götür',saz:1,l:[[C,'Al bakalım. Teli bile kopmamış.'],[B,'Eyvallah… Bu türkü sana gelsin.'],[B,'♪ Bozkırın yolu uzun, tuzu ak… ♪'],[C,'İşte şimdi memlekete döndüm.']]}]},
 {n:'Tuz üstünde yarış',at:'gokce',pay:1200,steps:[
  {t:'talk',who:'gokce',x:'Meydanda Gökçe\'yle konuş',l:[[G_,'Can Arslan. Dönmüşsün, haber vermemişsin.'],[C,'Sürpriz olsun dedim Gökçe.'],[G_,'Tilki Cemal bu akşam Tuz Gölü\'nde yarış topluyor. Kimse Doğan\'ını geçememiş.'],[C,'Benim Uno\'yla karşılaşmamış demek ki.'],[G_,'Kazanırsan çay benden. Kaybedersen Uno\'yu sen iterek götürürsün.']]},
  {t:'drive',p:[-370,18],r:12,x:'Aracınla Tuz Gölü\'ndeki başlangıca git'},
  {t:'race',x:'Tilki\'yi geç',pts:[[-470,-20],[-590,-90],[-700,-40],[-760,90],[-690,220],[-560,250],[-450,170],[-390,60]]},
  {t:'say',l:[[T,'Bu… bu külüstür nasıl… Motorunda ne var senin?'],[C,'Raconu var.'],[T,'Bu iş burada bitmedi Arslan.']]}]},
 {n:'Hasat vakti',at:'yusuf',pay:1500,steps:[
  {t:'talk',who:'yusuf',x:'Gülhüyük\'te Çiftçi Yusuf\'la konuş',l:[[Y,'Can yeğenim! Buğday yanıyor, biçecek kimse yok.'],[Y,'Tilki\'nin adamları ırgatları korkutmuş. Traktörü sürersen tarla kurtulur.'],[C,'Anahtarı ver Yusuf emmi.']]},
  {t:'enter',k:'traktor',x:'Biçme tablalı traktöre bin'},
  {t:'harvest',x:'Buğdayı biç',r:.15},
  {t:'talk',who:'yusuf',x:'Yusuf emmiye haber ver',l:[[Y,'Allah razı olsun! Bu kış ambar dolu.'],[Y,'Sana bir sır: Tilki tuz ocağından geceleri kaçak tuz çıkarıyor.'],[C,'O kamyonu bulursam iş biter.']]}]},
 {n:'Kaçak tuz',at:'berkay',pay:2200,steps:[
  {t:'talk',who:'berkay',x:'Kahvede Berkay\'la plan yap',l:[[B,'Kamyon ocakta yüklü bekliyor. Başında dört kişi var.'],[C,'Kamyonu petrole çekeriz, savcı oradan alır.'],[B,'Şunu yanına al. Umarım lazım olmaz.'],[C,'Ben de öyle umarım.']],end:G=>{G.arm.tabanca=1;G.am.tabanca=(G.am.tabanca||0)+36;toast('Tabanca aldın. Silah tuşuyla çıkar.')}},
  {t:'fight',p:[-404,-222],n:4,x:'Tuz ocağındaki adamları etkisiz hâle getir',taunt:'"Ocak kapalı hemşerim, dön geri!"'},
  {t:'enter',k:'kamyon',spawn:[-372,-240,2.2],x:'Tuz kamyonuna bin'},
  {t:'drive',p:[300,86],r:12,x:'Kamyonu Bozkır Petrol\'e götür',veh:'kamyon'},
  {t:'say',l:[[C,'Teslimat tamam. Kantar fişi, plaka, hepsi burada.'],[B,'Can! Tilki seni ihbar etmiş, kamyonu çaldı demiş. Polis geliyor, kaybol!']]}]},
 {n:'Sirenler',at:null,pay:1000,auto:1,steps:[
  {t:'escape',lv:3,x:'Polisten kurtul'},
  {t:'talk',who:'ramazan',x:'Babana durumu anlat',l:[[R,'Belgeleri savcıya ben verdim oğlum. Adın temiz.'],[R,'Ama Tilki kaçıyor. Karayolundan Ankara\'ya basmış gaza.'],[C,'Ankara\'yı göremeyecek.']]}]},
 {n:'Bozkır raconu',at:'gokce',pay:5000,steps:[
  {t:'talk',who:'gokce',x:'Gökçe\'yle meydanda buluş',l:[[G_,'Tilki\'nin Doğan\'ı D750\'de. Hâlâ yetişebilirsin.'],[C,'Bu iş bugün biter.'],[G_,'Dikkat et Can. Geri dön, çay borcum var.']]},
  {t:'chase',x:'Tilki\'nin Doğan\'ını durdur'},
  {t:'boss',x:'Tilki Cemal\'i yere ser'},
  {t:'say',l:[[T,'Tamam… tamam Arslan. Ocak da senin, bozkır da.'],[C,'Bozkır kimsenin değil Cemal. Racon da bu.']]},
  {t:'final',p:[-346,0],r:8,x:'Gün batımında Tuz Gölü iskelesine git'},
  {t:'talk',who:'gokce',x:'Gökçe\'nin yanına git',l:[[G_,'Geldin. Çay soğudu.'],[C,'Yolda biraz işim çıktı.'],[G_,'Bak, göl pembe. Her akşam bu kadar güzel mi?'],[C,'Bazı akşamlar daha güzel.']],end:G=>{big('Bozkır Raconu','Hikâye bitti. Bozkır artık serbest.',7000);AU.fx.ok()}}]},
 {n:'Kayıp koyunlar',at:'riza',pay:1800,steps:[
  {t:'talk',who:'riza',x:'Sahildeki iskelede Kaptan Rıza\'yla konuş',l:[[K,'Vay, Tilki\'yi deviren sen misin? Gel hele, rüzgâr alma.'],[C,'Devirdim sayılır kaptan. Biraz da kendi düştü.'],[K,'Çoban Hasan ilçeye inmiş, ağılın kapısı açık kalmış. Koyunlar Mera Adası\'na dağılmış.'],[C,'Koyun bu kaptan, nereye gidecek? Etraf su.'],[K,'Geçen sene biri suya girdi, jandarma üç gün aradı.'],[C,'Koyunu mu?'],[K,'Yok, Hasan\'ı. Koyun ikinci gün döndü. Tekne senin, hadi rastgele.']]},
  {t:'boat',k:'tekne',p:[633,-338],r:16,x:'Balıkçı teknesiyle Mera Adası\'na git'},
  {t:'goto',p:[672,-338],r:10,x:'İskeleden adaya çık'},
  {t:'herd',n:6,pen:[704,-344,15],gate:[706,-364],x:'Koyunları ağıla sür. Arkalarına geç, kapıya doğru yürü'},
  {t:'say',l:[[C,'Altısı da içeride. Biri bana kötü baktı ama olsun.'],[C,'Kaptan tekneyi merak etmeden dönelim.']]},
  {t:'boat',k:'tekne',p:[436,-420],r:17,x:'Tekneyle sahildeki iskeleye dön'},
  {t:'talk',who:'riza',x:'Kaptan Rıza\'ya haber ver',l:[[K,'Tekne sağlam, sen sağlam. Koyunlar?'],[C,'Altı tane girdi, altı tane saydım. Uykum da geldi haliyle.'],[K,'Hasan bir kelle peynir gönderecek. Al şu parayı da, itiraz istemem.']]}]},
 {n:'Düğün günü',at:'berkay',pay:2000,steps:[
  {t:'talk',who:'berkay',x:'Kahvede Berkay\'la konuş',l:[[B,'Kardeşim, akşama Altın Saray\'da düğün var. Sahnede ben varım, halay başında sen.'],[C,'Kimin düğünü?'],[B,'Yusuf emminin yeğeninin. Ama bu kazakla olmaz, üç gündür üstünde.'],[C,'Kazağın günahı ne?'],[B,'Git bir ceket al, Berber Ali\'ye de uğra. Damattan yakışıklı olma yeter.']]},
  {t:'wear',door:'giyim',ev:'giyim',f:G=>G.look?.[G.P.id]?.o>0,x:'Giyim Dünyası\'ndan bir ceket al'},
  {t:'wear',door:'berber',ev:'tiras',x:'Berber Ali\'de koltuğa otur'},
  {t:'say',l:[[A,'Sıhhatler olsun Can! Düğüne mi, istemeye mi?'],[C,'Düğüne Ali abi. Halay başı benmişim.'],[A,'O zaman kolonyayı bol sürdüm. Mendili de unutma.']]},
  {t:'goto',p:[200,-177],r:9,x:'Altın Saray Düğün Salonu\'na git'},
  {t:'halay',p:[200,-172],x:'Halayın başına geç, ritmi tut'},
  {t:'talk',who:'gokce',pos:[195.5,-173,1.2],x:'Gökçe seni izliyormuş, yanına git',l:[[G_,'Halay başı dedikleri buymuş demek.'],[C,'Mendil biraz küçük geldi.'],[G_,'Ayağıma iki kere bastın, onu da yazdım.'],[C,'Deftere yaz, bayramda öderim.']]}]},
 {n:'Pavyonda bir gece',at:'osman',pay:2600,steps:[
  {t:'talk',who:'osman',x:'Bozkır Pavyon\'un kapısında Osman Bey\'le konuş',l:[[O,'Can Arslan. Namın tuzdan önce geldi buraya.'],[C,'Hayırdır Osman Bey, beni sahneye mi çıkaracaksın?'],[O,'Sesini duydum, müşteri kaçar. Tilki\'nin artıkları hâlâ kapımdan haraç istiyor.'],[C,'Tilki bitti, onlar haber almamış demek ki.'],[O,'Gir, locaya otur, çayını iç. Gelince konuşursunuz.']]},
  {t:'room',k:'pavyon',x:'Pavyona gir'},
  {t:'wait',ev:'loca',sec:12,max:45,x:'Locaya otur, sahneyi dinle'},
  {t:'say',l:[[O,'Can, geldiler. Dört kişiler, otoparkta naralanıyorlar.'],[C,'Türkünün en güzel yerinde gelinir mi be?'],[O,'Masa örtüsüne dikkat et, yeni aldım.']]},
  {t:'room',out:1,k:'pavyon',x:'Dışarı çık'},
  {t:'fight',p:[243,98],n:4,x:'Otoparktaki adamlara raconu hatırlat',taunt:'"Bu kapının parasını biz toplarız hemşerim!"'},
  {t:'talk',who:'osman',x:'Osman Bey\'e haber ver',l:[[O,'Tek tabak kırılmadı. Seninle çalışılır.'],[C,'Tabak sağlam da, adamlar kırılgandı.'],[O,'Hirfanlı\'da bir yerim var, Huzur Adası. Gel, bir teklifim olacak.'],[C,'Teklifi çayla mı kahveyle mi yapacaksın?']]}]},
 {n:'Huzur Adası',at:'osman',pay:6000,steps:[
  {t:'talk',who:'osman',pos:[234.6,94.6,Math.PI/2],x:'Pavyonun önünde Osman Bey\'le konuş',l:[[O,'Ada bizi bekliyor. Ben önden gidiyorum, sen jet skiyle gel.'],[C,'Jet skiye hiç binmedim.'],[O,'Uno\'nun suda gideni. Fren yok, ona göre.']]},
  {t:'boat',k:'jetski',p:[560,-417],r:17,x:'Sahilden jet ski al, Huzur Adası\'na git'},
  {t:'talk',who:'osman',pos:[552.5,-477.5,.2],x:'Villanın önünde Osman Bey\'i bul',l:[[O,'Manzaraya bak Can. Tuz ocağını bana devret, bu ada senin olsun.'],[C,'Ocak benim değil ki. Orası köyün ekmeği.'],[O,'Herkesin bir fiyatı vardır.'],[C,'Bozkırın etiketinde yazmıyor. Çay için sağ ol.'],[O,'Yazık. Çocuklar, misafirimizi uğurlayın!']]},
  {t:'fight',p:[559,-456],n:3,x:'Osman\'ın adamlarından sıyrıl',taunt:'"Çayını bitirmeden kalkmak ayıptır!"'},
  {t:'boat',k:'jetski',p:[388,-405],r:24,time:150,late:'Osman\'ın adamları kıyıyı tuttu',x:'Jet skiyle sahile kaç'},
  {t:'talk',who:'gokce',pos:[349,-455,1.5],x:'Sahil cafesinde Gökçe\'nin yanına git',l:[[G_,'Sırılsıklamsın. Ada nasıldı?'],[C,'Huzur vermiyor. Adını yanlış koymuşlar.'],[G_,'Osman ne istedi?'],[C,'Bozkırı. Etiketi yok dedim.'],[G_,'Otur o zaman. Bu sefer çay sıcak.']],end:G=>{big('Bozkır senin','Bütün bölümler bitti. Yol açık, depo dolu.',7000);AU.fx.ok()}}]}];
// ---------- telefon: arama ve mesaj metinleri ----------
// CALLS[kişi] = [[en az bölüm, satırlar], ...]; uyanların en sonuncusu kullanılır
export const CALLS={
 gokce:[[0,[[G_,'Efendim Can? İşin varsa yüz yüze anlat, meydandayım.'],[C,'İş yok, sesin geldi mi diye baktım.'],[G_,'Geldi. Kapatıyorum, kontörün bitmesin.']]],[4,[[G_,'Tuz\'da rüzgâr yok bugün. Gün batımı güzel olur.'],[C,'Uno\'yu yıkayıp geliyorum.'],[G_,'Yıkama, tuz yine beyazlatır.']]],[8,[[G_,'Can Arslan arıyor. Hayırdır, yine kimi kovaladın?'],[C,'Kimseyi. Bir çay borcun vardı.'],[G_,'O borcun faizi işliyor.']]]],
 berkay:[[0,[[B,'Kardeşim, kahvedeyim. Çay koydurdum, soğutma.'],[C,'Yoldayım.'],[B,'Sen hep yoldasın zaten.']]],[3,[[B,'Yeni türkü yaptım. Adı Uno. Üç akor, tek egzoz.'],[C,'Egzozu ben çalarım.']]]],
 sevda:[[0,[[S,'Oğlum yemek yedin mi?'],[C,'Yedim anne. Pide.'],[S,'Pide yemek sayılmaz. Akşama sulu yemek var.']]],[5,[[S,'Can, atletini giydin mi? Haberlerde rüzgâr dediler.'],[C,'Giydim anne.'],[S,'Sesinden belli, giymemişsin.']]]],
 alev:[[0,[['Alev','Söyle Can, nöbetteyim.'],[C,'Umay nasıl, bir ihtiyacınız var mı?'],['Alev','Umay iyi, seni soruyor. İhtiyaç dersen, liste uzun.']]]],
 osman:[[0,[[O,'Buyur Can kardeşim.'],[C,'Osman Bey, adada bir misafir gecesi yapalım diyorum.'],[O,'Tekne hazır, sofra benden. Kimi göndereyim, onu söyle.']]]],
 riza:[[0,[[K,'Alo? Sesin gelmiyo, motor çalışıyo! Tekne diyosan iskelede.'],[C,'Anladım kaptan, geliyorum.']]]],
 usta:[[0,[[U_,'Selim Oto. Yolda mı kaldın abi? Kıpırdama, aracını yanına getirttiriyorum.']]]],
 taksi:[[0,[[D_,'Taksi durağı buyurun. İki dakikaya ordayız abi, nereye gidiyoruz?']]]],
 pavyon:[[0,[[O,'Bozkır Pavyon, buyurun.'],[C,'Bu akşama bir loca ayır.'],[O,'Sahnenin karşısı senin. Çaylar bizden.']]]]};
// SMS: hikâyede i. bölüme gelindiğinde düşer
export const SMS=[[0,S,'Oğlum yola çıktın mı? Telefonu şarja tak. Annen'],[1,S,'Ekmeği iki tane al, biri yolda biter bilirim.'],[2,B,'kardesim kahvedeyim, sazin basina is geldi'],[3,G_,'Dönmüşsün diyorlar. Haber vermek de var bu hayatta.'],[4,Y,'Can yegenim bugday yaniyo bi ugra. Yusuf emmin'],[5,B,'Ocakta gece kamyon var. Telefonda konusmayalim. Not: bunu telefondan yazdim'],[6,'Bilinmeyen','Kamyonu yerine koy Arslan. T.C. (Tilki Cemal, kimlik değil)'],[7,G_,'D750\'de bir Doğan var, çok acelesi var.'],[8,R,'Oğlum adın temiz. Muhtarlığa uğra, mühür yine kayıp.'],[8,K,'KOYUNLAR DAGILDI GEL. KAPTAN RIZA. BUYUK HARF KALDI DUZELTEMIYOM'],[9,B,'dugun var bu aksam!! ceket sart'],[10,O,'Bu akşam misafirimsiniz. Kapıda bekliyorum.'],[11,O,'Ada için hazırlık tamam. Yalnız geliniz.'],[12,S,'Oğlum adada ne işin var, üşütürsün. Eve gel.']];
export class Story{
  constructor(G){this.G=G;this.i=0;this.s=-1;this.d={}}
  get m(){return MISSIONS[this.i]}get step(){return this.m?.steps[this.s]}
  begin(){const m=this.m;if(!m)return;this.s=0;this.G.say=null;big(m.n,'Bölüm '+(this.i+1));this.enter()}
  // kayıttan dönüş: bölüm başa sarmaz
  devam(s){const m=this.m;if(!m)return;this.s=Math.min(s,m.steps.length-1);this.G.say=null;this.enter()}
  enter(){const s=this.step,G=this.G,d=this.d={t:0};if(!s)return this.done();G.pathT=0;d.ev={};s.go?.(G);const P=G.P;if(s.who){const n=this.npc(s.who);if(n&&s.pos){n.x=n.hx=s.pos[0];n.z=n.hz=s.pos[1];n.a=n.ha=s.pos[2]}}
    if(s.t=='herd')d.f=new Flock(G,s);if(s.t=='boat'&&!G.boats?.length)toast('Kaptan Rıza seni götürüyor');
    if(s.t=='say')G.dialog(s.l,null,()=>this.next());
    if(s.t=='fight'){d.e=[];for(let i=0;i<s.n;i++){const a=i/s.n*6.28;d.e.push(G.enemy(['tilkiA','sivil','esnaf','ciftci'][i%4],s.p[0]+Math.cos(a)*2.6,s.p[1]+Math.sin(a)*2.6,{hp:52,dmg:6}))}}
    if(s.t=='enter'){d.c=s.spawn?new Car(G.scene,s.k,...s.spawn,{mode:'park',color:'#c8573a',fuel:100}):G.findCar(s.k);d.c.keep=true}
    if(s.t=='race'){const c=G.P.car;d.i=0;d.r=new Car(G.scene,'dogan',-376,8,-Math.PI/2,{mode:'ai',fuel:999});d.r.arm=0;d.ri=0;d.cd=3.6;if(c){c.x=-376;c.z=20;c.a=-Math.PI/2;c.vx=c.vz=0;c.w=0;c.fuel=Math.max(c.fuel,70);c.place(0)}G.cam.yaw=-Math.PI/2}
    if(s.t=='escape'){G.wanted=s.lv;G.seen=0;big('Aranıyorsun','Gözden kaybol, sokak aralarına gir')}
    if(s.t=='chase'){d.c=new Car(G.scene,'dogan',HWx,-150,Math.PI,{mode:'ai',fuel:999});d.c.hp=130;d.c.arm=.75;d.wp=0;d.pts=[[264,-300],[264,-600],[256,-600],[256,-160],[256,150],[256,560],[264,560],[264,150],[264,-160]]}
    if(s.t=='boss'){const c=d.c=this.bc;d.e=[G.enemy('tilki',(c?.x??P.x)+2,(c?.z??P.z)+2.5,{hp:150,dmg:11,boss:1})]}
    if(s.t=='final'){G.setHour(17.35)}}
  // hikâye kişisi: yoksa kur
  npc(k){const G=this.G,c=CAST[k];if(!G.npc[k]&&c&&G.ped){const n=G.npc[k]=G.ped(c.m,c.p[0],c.p[1],c.p[2],{story:true,name:c.n});n.k=k}return G.npc[k]}
  event(e){const d=this.d;if(d.ev)d.ev[e]=(d.ev[e]||0)+1}
  next(){this.s++;this.G.save();this.enter()}
  done(){const m=this.m,G=this.G;G.money+=m.pay;AU.fx.ok();if(m.n!='Bozkır raconu'&&this.i<MISSIONS.length-1)HU.card?.('ok','Görev tamam',m.n+' · +₺'+m.pay.toLocaleString('tr-TR'))??big('Görev tamam','+₺'+m.pay.toLocaleString('tr-TR'));this.i++;this.s=-1;this.d={};G.save();if(this.m?.auto)this.G.after(()=>{if(this.s<0)this.begin()},4200)}
  fail(why){const G=this.G,d=this.d;big('Olmadı',why);AU.fx.bad();for(const e of d.e||[])e.remove();d.r?.remove();d.f?.remove();if(this.step?.t=='chase'||this.step?.spawn&&d.c&&G.P.car!==d.c)d.c?.remove();this.d={t:0,hold:3};this.G.after(()=>this.enter(),2600)}
  target(){const s=this.step,d=this.d,G=this.G;if(!s){const m=this.m;if(!m)return null;if(m.at){const n=this.npc(m.at);return n?[n.x,n.z]:null}return null}if(s.t=='talk'){const n=this.npc(s.who);return n?[n.x,n.z]:null}if(s.t=='boat'){const b=G.P.car?.k==s.k?null:nearest(G.boats?.filter(b=>b.k==s.k),G.P);return b?[b.x,b.z]:s.p}if(s.t=='room'||s.t=='wear'){if(G.room)return null;const q=nearest(doors.filter(q=>q.k==(s.k||s.door)),G.P);return q&&[q.x,q.z]}if(s.t=='herd')return d.f?.target();if(s.p&&!(d.e))return s.p;if(d.e){const e=d.e.find(e=>e.hp>0);return e&&[e.x,e.z]}if(s.t=='enter')return d.c&&[d.c.x,d.c.z];if(s.t=='race'&&s.pts[d.i])return s.pts[d.i];if(s.t=='chase'&&d.c)return[d.c.x,d.c.z];if(s.t=='harvest')return[FIELD.x,FIELD.z];return null}
  text(){const s=this.step,d=this.d,G=this.G,m=this.m;if(!m)return null;if(!s){if(!m.at)return null;const nm=WHO[m.at];return[m.n,'Yeni görev: '+nm+' seni bekliyor','']}let x='';const t=this.target();if(t)x=Math.round(Math.hypot(t[0]-G.P.x,t[1]-G.P.z))+' m';if(s.time)x+=' · '+Math.max(0,Math.ceil(s.time-d.t))+' sn';if(d.e)x='Kalan '+d.e.filter(e=>e.hp>0).length;if(s.t=='herd')x=`Ağılda ${d.f?.in||0}/${s.n}`;if(s.t=='halay'&&d.hs)x='Ritim '+d.hs;if(s.t=='race')x=`Nokta ${Math.min(d.i+1,s.pts.length)}/${s.pts.length} · ${d.i>d.ri||d.i==d.ri&&this.ahead?'Birincisin':'İkincisin'}`;if(s.t=='harvest')x='Biçilen %'+Math.round(Math.min(1,G.world.cutRatio()/s.r)*100);if(s.t=='chase'&&d.c)x='Doğan hasarı %'+Math.round(100-d.c.hp/1.3)+' · '+x;if(s.t=='escape')x=G.seen<2?'Görülüyorsun':'Kayboluyorsun…';return[m.n,s.x||'',x]}
  // görev aracı kalmadıysa bir önceki adıma (araca binme) dön
  yok(k){const P=this.G.P,A=this.arac?.k==k?this.arac:null;if(P.car?.k==k&&P.car.hp>0||(A?A.hp>0&&cars.includes(A):cars.some(c=>c.k==k&&c.mode!='traffic'&&c.hp>0)))return false;if(P.car?.k==k)this.G.exitCar(true);for(const c of cars.filter(c=>c.k==k&&c.mode!='traffic'&&c.hp<=0))c.remove();this.arac=null;this.s--;return true}
  update(dt){const G=this.G,P=G.P,s=this.step,d=this.d;if(!s||d.hold){return}d.t+=dt;const near=(p,r)=>Math.hypot(P.x-p[0],P.z-p[1])<r;
    if(s.time&&d.t>s.time)return this.fail(s.late||'Ekmek soğudu, baştan dene');
    if((s.t=='goto'||s.t=='final')&&near(s.p,s.r)){if(s.t=='final'){const g=G.npc.gokce;g.x=g.hx=-344;g.z=g.hz=1.2;g.a=-1.5}this.next()}
    else if(s.t=='drive'){if(P.car&&near(s.p,s.r)&&P.car.speed<7&&(!s.veh||P.car.k==s.veh))this.next();else if(s.veh&&this.yok(s.veh))this.fail('Kamyon hurdaya döndü, yenisini al')}
    else if(s.t=='enter'){if(P.car&&P.car.k==s.k){this.arac=P.car;this.next()}else if(d.c.hp<=0)this.fail('Araç kullanılamaz hâlde')}
    else if(s.t=='fight'||s.t=='boss'){if(near([d.e[0].hx,d.e[0].hz],24)&&!d.w){d.w=1;if(s.taunt)toast(s.taunt);for(const e of d.e)e.agro=true}if(d.e.every(e=>e.hp<=0))this.next()}
    else if(s.t=='race'){const c=P.car,r=d.r;if(d.cd>0){const o=Math.ceil(d.cd);d.cd-=dt;const n=Math.ceil(d.cd);if(n!=o){if(n>0){big(String(n),'',900);AU.fx.ui()}else{big('Bas gaza!','',1100);AU.fx.ok()}}if(c){c.vx=c.vz=0}return}
      const p=s.pts[d.i],q=s.pts[d.ri%s.pts.length];if(c&&near(p,14)){d.i++;AU.fx.pick();if(d.i>=s.pts.length){r.remove();return this.next()}}const lead=(d.ri-d.i)*110-(Math.hypot(r.x-q[0],r.z-q[1])-(p?Math.hypot(P.x-p[0],P.z-p[1]):0));this.ahead=lead<0;if(Math.hypot(r.x-q[0],r.z-q[1])<13)d.ri++;if(d.ri>=s.pts.length){r.remove();d.r=null;return this.fail('Tilki senden önce bitirdi')}r.tune=lead>25?.8:lead<-45?1.25:1.05;chase(r,dt,q[0],q[1],{});if(!c&&d.t>16)toast('Yarış araçla olur, bin!')}
    else if(s.t=='harvest'){if(this.yok('traktor'))return this.fail('Traktör hurdaya döndü, yenisine bin');if(P.car?.k=='traktor'&&!G.romork?.c&&P.car.speed>.6){const c=P.car,f=Math.sin(c.a),e=Math.cos(c.a);let n=0;for(const o of[-1.4,0,1.4])n+=G.world.harvest(c.x+f*2.4+e*o,c.z+e*2.4-f*o,2);if(n){G.fx.straw(c.x+f*2.6,c.y+.8,c.z+e*2.6);if((d.q=(d.q||0)-dt)<0){d.q=.12;AU.fx.harvest()}}}if(G.world.cutRatio()>=s.r)this.next()}
    else if(s.t=='escape'){if(G.wanted<=0)this.next()}
    else if(s.t=='boat'){if(!G.boats?.length){if(d.t>3){P.x=s.p[0];P.z=s.p[1];this.next()}}else if(near(s.p,s.r)&&(!P.car||P.car.k==s.k&&P.car.speed<5))this.next()}
    else if(s.t=='room'){if(s.out?!G.room:G.room?.k==s.k)this.next()}
    else if(s.t=='wear'){if(d.ev[s.ev]||s.f?.(G))if(!G.room||G.mode=='play')this.next()}
    else if(s.t=='wait'){if(d.ev[s.ev])d.w=(d.w||0)+dt;if(d.w>s.sec||s.max&&d.t>s.max||s.f?.(G,d))this.next()}
    else if(s.t=='herd'){d.f.update(dt);if(d.f.in>=s.n){AU.fx.ok();this.next()}}
    else if(s.t=='halay'){if(!d.go&&near(s.p,6)&&!P.car){d.go=1;halay(G,s,d,()=>this.next())}}
    else if(s.t=='chase'){const c=d.c,p=d.pts[d.wp%d.pts.length];if(Math.hypot(c.x-p[0],c.z-p[1])<26)d.wp++;const D=Math.hypot(c.x-P.x,c.z-P.z);c.tune=D<25?.88:D>110?.42:.7;if(c.hp>0)chase(c,dt,p[0],p[1],{fx:G.fx.crash});else{c.vx=c.vz=0;c.mode='park';this.bc=c;return this.next()}if(D<400)d.yk=1;else if(D>420&&d.yk)return this.fail('Tilki Ankara yolunda kayboldu')}}
}

const nearest=(l,P)=>{let b=null,bd=1e9;for(const o of l||[]){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<bd){bd=d;b=o}}return b};
const pick=a=>a[Math.random()*a.length|0],D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// ---------- sürü: oyuncudan kaçan, birbirine sokulan koyunlar ----------
let shG;const sheepMesh=()=>{shG??=[new TH.SphereGeometry(.42,14,10).scale(.8,.78,1.25).translate(0,.72,0),new TH.SphereGeometry(.17,10,8).scale(.8,1,1.35).translate(0,.98,.62),patch(new TH.MeshStandardMaterial({color:'#e9e2d2',roughness:1})),patch(new TH.MeshStandardMaterial({color:'#2b2320',roughness:.9}))];const g=new TH.Group();for(let i=0;i<2;i++){const m=new TH.Mesh(shG[i],shG[i+2]);m.castShadow=true;g.add(m)}return g};
export class Flock{constructor(G,s){this.G=G;this.s=s;this.in=0;const[px,pz,pr]=s.pen;this.l=[];for(let i=0;i<s.n;i++){const a=2.6+i*.62,r=pr+17+i%3*4;let x=px+Math.cos(a)*r*1.05,z=pz+Math.sin(a)*r*.8;const o=G.animal?.('koyun',x,z)||{x,z,a:a,g:sheepMesh()};if(o.g&&!o.place)G.scene.add(o.g);Object.assign(o,{x,z,a:Math.random()*6,v:0,herd:1});this.l.push(o)}}
  update(dt){const P=this.G.P,[px,pz,pr]=this.s.pen,gt=this.s.gate;let n=0;for(const o of this.l){const ins=Math.hypot((o.x-px)/(pr+8),(o.z-pz)/(pr+2))<1;if(ins){o.ok=1}if(o.ok)n++;let vx=0,vz=0;const d=Math.hypot(o.x-P.x,o.z-P.z);
      if(o.ok){const e=Math.hypot(px-o.x,pz-o.z);if(e>pr*.45){vx=(px-o.x)/e*1.2;vz=(pz-o.z)/e*1.2}}
      else{if(d<9){const k=(9-d)*.55;vx+=(o.x-P.x)/d*k;vz+=(o.z-P.z)/d*k;const A=Math.atan2((o.z-pz)/19,(o.x-px)/25),da=adiff(A,Math.atan2((gt[1]-pz)/19,(gt[0]-px)/25)),on=Math.abs(da)<.17,B=on?A+da:A+Math.sign(da)*Math.min(.3,Math.abs(da)),f=on?.6:1.1,hx=px+Math.cos(B)*25*f-o.x,hz=pz+Math.sin(B)*19*f-o.z,g=Math.hypot(hx,hz)||1;vx+=hx/g*2.7;vz+=hz/g*2.7;if(Math.random()<dt*.35)AU.fx.sheep?.()}
        for(const q of this.l)if(q!==o&&!q.ok){const e=D(q,o);if(e<1.1&&e>.01){vx+=(o.x-q.x)/e*1.4;vz+=(o.z-q.z)/e*1.4}else if(e<12&&d<14){vx+=(q.x-o.x)/e*.35;vz+=(q.z-o.z)/e*.35}}
        if(height(o.x+vx,o.z+vz)<.3){vx+=(px-o.x)*.12;vz+=(pz-o.z)*.12}}
      if((o.sk=(o.sk||0)-dt)>0){const c=.26,q=.97*(o.sg||1),x=vx*c-vz*q;vz=vx*q+vz*c;vx=x}const sp=Math.min(3.4,Math.hypot(vx,vz));o.v=damp(o.v||0,sp,4,dt);if(sp>.15)o.a+=adiff(o.a,Math.atan2(vx,vz))*Math.min(1,dt*6);o.x+=Math.sin(o.a)*o.v*dt;o.z+=Math.cos(o.a)*o.v*dt;const h=collide(o.x,o.z,.4,height(o.x,o.z)+.3);if(h.hit){o.x=h.x;o.z=h.z;if(!o.ok&&d<11&&o.sk<=0){o.sk=1.4;o.hk=(o.hk||0)+1;if(!o.sg||o.hk%3==0)o.sg=-(o.sg||1)}}
      if(o.place)o.place(dt);else{o.t=(o.t||0)+o.v*dt*5;o.g.position.set(o.x,height(o.x,o.z)+Math.abs(Math.sin(o.t))*.05,o.z);o.g.rotation.set(0,o.a,Math.sin(o.t)*.05)}}
    if(n>this.in){AU.fx.pick();toast('Ağılda '+n+'/'+this.s.n)}this.in=n}
  target(){const o=this.l.find(o=>!o.ok);return o?[o.x,o.z]:null}
  remove(){for(const o of this.l)o.remove?o.remove():o.g?.removeFromParent();this.l=[]}}
// ---------- halay: ritim oyunu ----------
function halay(G,s,d,end){const P=G.P,L=[],dur=22,bt=.56;for(let i=0;i<6;i++){const p=G.ped?.(['sivil','defne','esnaf','melis','ciftci','ayla'][i],s.p[0]-1.1*(i+1),s.p[1],0,{story:true,scene:true});if(p)L.push(p)}d.hs=0;let t=0,last=-1,hit=0;G.isik=[s.p[0]-2,s.p[1]+3.4];AU.radio?.(1);
  const tick=dt=>{t+=dt;const b=t/bt,n=Math.floor(b),f=Math.abs(b-Math.round(b));const cx=s.p[0]+Math.sin(t*.35)*2.2,cz=s.p[1];[P,...L].forEach((p,i)=>{p.x=cx-i*1.02;p.z=cz+Math.sin(b*Math.PI/2+i*.25)*.22;p.a=0;if(p.hx!==undefined){p.hx=p.x;p.hz=p.z;p.ha=0}p.rig.setPose('dance');p.rig.smile=1});P.rig.root.position.set(P.x,P.y,P.z);P.rig.root.rotation.y=0;P.rig.update(dt,0);
    G.cam.yaw=Math.PI+Math.sin(t*.18)*.5;G.cam.pitch=.1;HU.bar?.('Vurduğunda '+(HU.I.touch?'dokun':'E ya da sol tık')+' · Ritim '+d.hs,1-Math.min(1,f*2));
    if(HU.tap('act')|HU.tap('hit')|HU.tap('jump')){if(f<.24&&n!=hit){hit=n;d.hs++;AU.fx.clap?.()??AU.fx.pick()}else d.hs=Math.max(0,d.hs-1)}return t<dur};
  const done=()=>{HU.bar?.(null);G.isik=null;for(const p of L)p.remove();P.rig.setPose(null);P.rig.smile=0;AU.radio?.(-1);const m=Math.min(1500,d.hs*60);G.money+=m;toast('Takı parası +₺'+m);G.fx.confetti?.(P.x,P.y+2,P.z);end()};
  if(G.act)G.act((function*(){let dt=yield;while(tick(dt))dt=yield;done()})(),{loop:1,noskip:1});else done()}
// ---------- yan işler ----------
export const RACES=[{n:'Çarşı turu',fee:100,pay:450,p:[80,-160,Math.PI],pts:[[80,-80],[160,-80],[160,80],[0,80],[0,-80],[-80,-80],[-80,-160],[80,-160]]},{n:'D750 sprinti',fee:200,pay:900,p:[256,120,0],pts:[[256,220],[256,330],[256,440],[256,560],[264,560],[264,400],[264,220],[264,90]]},{n:'Tuz çemberi',fee:300,pay:1400,p:[-376,20,-Math.PI/2],pts:[[-480,-60],[-620,-150],[-780,-80],[-820,90],[-700,240],[-520,230],[-400,90]]}];
export const SIDE=[
 {id:'taksi',n:'Taksicilik',x:'Bir taksiye bin, yolcu taşı. Hızlı ve hasarsız götürürsen bahşiş var.',p:[92,14],k:'taksi',lab:'Taksiciliğe başla'},
 {id:'dolmus',n:'Dolmuşçuluk',x:'Altı durak, sarsmadan sür. Konfor puanı parayı belirler.',p:[52,7],k:'dolmus',lab:'Dolmuş seferine başla'},
 {id:'paket',n:'Paket servis',x:'Lokantadan sıcak yemeği al, dört eve soğumadan yetiştir.',door:'lokanta',lab:'Paket servise başla'},
 {id:'hasat',n:'Biçerdöverle hasat',x:'Çiftlikte biçerdövere bin, tarlayı biç. Depo dolunca römorka boşalt, traktörle ofise sat.',p:[330,292],k:'bicer',lab:'Hasada başla'},
 ...RACES.map((r,i)=>({id:'yaris'+i,n:'Sokak yarışı: '+r.n,x:`Giriş ₺${r.fee}, birinciye ₺${r.pay}.`,p:[r.p[0],r.p[1]],race:i,lab:`${r.n} yarışına gir (₺${r.fee})`}))];
const TX=['firin','cami','meydan','petrol','ev','tuz','tarla','dugun','karakol','sahil','pavyon'],ST=['meydan','pazar','cami','karakol','kahve','taksi','firin','dugun','petrol'];
const onW=k=>{const q=nearRoad(PL[k].x,PL[k].z);return{x:q.x,z:q.z,n:PL[k].n}},FK=['sivil','ayla','esnaf','defne','ciftci','melis','selda'];
export class Jobs{
  constructor(G){this.G=G;this.c=null;this.done={}}
  get active(){return!!this.c}
  // yakındaki iş teklifi: [etiket, fn] ya da null
  offer(){const G=this.G,P=G.P;if(this.c||G.wanted>0)return null;for(const j of SIDE){if(j.k){if(P.car?.k==j.k&&P.car.speed<2&&P.car.mode!='traffic')return[j.lab,()=>this.start(j.id)]}else if(j.race!==undefined){if(P.car&&!P.car.s.boat&&P.car.speed<4&&Math.hypot(P.x-j.p[0],P.z-j.p[1])<9)return[j.lab,()=>this.start(j.id)]}else if(j.door){const q=!P.car&&!G.room&&G.kapi?.(j.door);if(q&&Math.hypot(P.x-q[0],P.z-q[1])<7)return[j.lab,()=>this.start(j.id)]}}return null}
  start(id){const G=this.G,j=SIDE.find(j=>j.id==id);if(!j)return;this.cancel();const c=this.c={j,id,t:0,s:0,n:0,sum:0};this['i_'+(j.race!==undefined?'yaris':id)](c);G.pathT=0;if(this.c)HU.popup?.(j.n,'Yan iş')}
  cancel(why){const c=this.c;if(!c)return;for(const p of c.peds||[])p.remove?.();for(const r of c.r||[])r.remove();this.G.P.car?.setPassenger?.(null);this.c=null;this.G.pathT=0;if(why)toast(why)}
  pay(n,t){n=Math.max(0,Math.round(n*(this.c.j.race===undefined?carpan(this.c.id):1)));this.G.money+=n;AU.fx.cash();this.G.phone?.log?.(t,n);toast(t+', +₺'+n);this.c.sum+=n}
  ped(p,k){const G=this.G,q=G.ped?.(k||pick(FK),p.x+2.6,p.z+2.6,0,{story:true});if(q)(this.c.peds??=[]).push(q);return q}
  update(dt){const c=this.c;if(!c)return;c.t+=dt;this['u_'+(c.j.race!==undefined?'yaris':c.id)](c,dt)}
  target(){return this.c?.p||null}
  marks(){const c=this.c,o=c?.p?[[...c.p,'#f2b60f',12]]:[];for(const r of c?.r||[])o.push([r.x,r.z,'#e2281a',9]);return o}
  text(){const c=this.c;if(!c)return null;const P=this.G.P,m=c.p?Math.round(Math.hypot(c.p[0]-P.x,c.p[1]-P.z))+' m':'';return[c.j.n,c.x||'',m+(c.lt!==undefined?' · '+Math.max(0,Math.ceil(c.lt))+' sn':'')+(c.i||'')]}
  stop(c,r=8){const P=this.G.P;return P.car&&Math.hypot(P.x-c.p[0],P.z-c.p[1])<r&&P.car.speed<1.5}
  // taksi
  i_taksi(c){const q=onW(pick(['kahve','meydan','dugun','petrol','karakol','firin']));c.p=[q.x,q.z];c.x='Yolcuyu al: '+q.n;c.w=this.ped(q);toast('Yolcu bekliyor: '+q.n)}
  u_taksi(c,dt){const G=this.G,P=G.P;if(P.car?.k!='taksi')return this.cancel('Taksi mesaisi bitti, toplam ₺'+c.sum);if(c.s)c.lt-=dt;if(!this.stop(c))return;if(!c.s){let q;do q=onW(pick(TX));while(Math.hypot(q.x-P.x,q.z-P.z)<130);c.d=Math.hypot(q.x-P.x,q.z-P.z);c.p=[q.x,q.z];c.s=1;c.x='Yolcuyu götür: '+q.n;c.lt=c.d/7+22;c.hp=P.car.hp;P.car.setPassenger?.(c.w?.k||'sivil');c.w?.remove();c.peds=[];AU.fx.door();HU.sub?.('Yolcu',q.n+' lütfen, acelem var.',3)}else{this.pay(Math.max(20,40+c.d*.42+Math.max(0,c.lt)*3-(c.hp-P.car.hp)*2),'Yolcu indi');isBitti('taksi');P.car.setPassenger?.(null);c.n++;c.s=0;delete c.lt;this.i_taksi(c)}G.pathT=0}
  // dolmuş: konfor = ani hız ve savrulma değişimi
  i_dolmus(c){c.k=100;c.in=0;c.r0=ST.slice().sort(()=>Math.random()-.5).slice(0,6);this.durak(c)}
  durak(c){const q=onW(c.r0[c.n]);c.p=[q.x,q.z];c.x=`Durak ${c.n+1}/6: ${q.n}`;c.lt=Math.hypot(q.x-this.G.P.x,q.z-this.G.P.z)/6+28;this.ped(q);c.b=0;this.G.pathT=0}
  u_dolmus(c,dt){const G=this.G,v=G.P.car;if(v?.k!='dolmus')return this.cancel('Dolmuş seferi yarıda kaldı');c.lt-=dt;const a=(v.vf-(c.v??v.vf))/Math.max(dt,.001),l=Math.abs(v.w*v.vf);c.v=v.vf;if(c.in&&(a<-9||l>6.5)){c.k=Math.max(0,c.k-dt*22);if((c.sh=(c.sh||0)-dt)<0){c.sh=6;HU.sub?.('Yolcu',pick(['Yavaş kaptan, yumurta var!','Kaptan, biz de insanız!','Oğlum düğüne mi yetişiyoruz?']),3)}}
    c.i=` · Konfor %${Math.round(c.k)} · ${c.in} yolcu`;if(!this.stop(c,9)){if(c.b){c.b=0;HU.bar?.(null)}return}c.b+=dt;HU.bar?.('Yolcu inip biniyor',c.b/2.6);if(c.b<2.6)return;HU.bar?.(null);AU.fx.door();for(const p of c.peds||[])p.remove?.();c.peds=[];const off=c.n?1+Math.random()*c.in*.6|0:0,on=1+Math.random()*4|0;c.in=Math.max(0,c.in-off)+on;v.setPassenger?.('ayla');this.pay(on*18+(c.lt>0?12:0),on+' yolcu bindi');HU.sub?.('Yolcu',pick(['Bir öğrenci uzatır mısın?','Müsait bir yerde inecek var.','Paranın üstü kalsın kaptan.']),3);if(++c.n<6)return this.durak(c);const t=c.k*6;this.pay(t,'Sefer tamam, konfor primi');isBitti('dolmus');HU.card?.('ok','Sefer tamam',`Konfor %${Math.round(c.k)} · toplam ₺${c.sum}`);this.done.dolmus=Math.max(this.done.dolmus||0,c.k|0);this.cancel()}
  // paket servis: kapıya kadar yaya
  i_hasat(c){if(this.G.world.cutRatio()>.5)this.G.world.regrow();c.kes=0;c.p=[FIELD.x,FIELD.z];c.x='Buğdayı biç'}
  bicti(n){if(this.c?.id=='hasat')this.c.kes+=n}
  u_hasat(c){if(this.G.P.car?.k!='bicer'){c.x='Biçerdövere geri bin';return}c.x='Biçilen: %'+Math.min(100,Math.round(c.kes/18));if(c.kes>=1800){this.pay(650,'Hasat yevmiyesi');HU.card?.('ok','Hasat tamam','Depoyu römorka boşaltıp ofise satabilirsin');this.done.hasat=1;isBitti('hasat');this.cancel()}}
  i_paket(c){const P=this.G.P,q=nearest(doors.filter(q=>q.k=='lokanta'),P);c.p=[q.x,q.z];c.x='Lokantadan paketleri al'}
  u_paket(c,dt){const G=this.G,P=G.P;if(c.lt!==undefined&&(c.lt-=dt)<0)return this.cancel('Yemek soğudu, müşteri almadı');if(P.car||Math.hypot(P.x-c.p[0],P.z-c.p[1])>2.4||G.room)return;if(c.s){this.pay(70+c.lt*2,'Paket teslim');HU.sub?.('Müşteri',pick(['Eline sağlık, turşu koydunuz mu?','Vallahi sıcacık. Bekle, üstünü vereyim.','Kapıya kadar getirmiş, sağ ol evladım.']),3);if(++c.n>=4){HU.card?.('ok','Servis bitti','4 paket · toplam ₺'+c.sum);this.done.paket=1;isBitti('paket');return this.cancel()}}else{c.s=1;AU.fx.pick();toast('4 paket sırtında. Soğutma!')}const l=doors.filter(q=>(q.k=='daire'||q.k=='koy')&&Math.hypot(q.x-P.x,q.z-P.z)>60&&Math.hypot(q.x-P.x,q.z-P.z)<320),q=pick(l);c.p=[q.x,q.z];c.x=`Teslimat ${c.n+1}/4: ${q.n}`;c.lt=Math.hypot(q.x-P.x,q.z-P.z)/5+30;G.pathT=0}
  // yarış: iki rakip
  i_yaris(c){const G=this.G,R=RACES[c.j.race],v=G.P.car;if(!v||G.money<R.fee){this.c=null;return toast(v?'Giriş parası yetmiyor':'Araçla gelmelisin')}G.money-=R.fee;const[x,z,a]=R.p,lx=Math.cos(a),lz=-Math.sin(a);Object.assign(v,{x,z,a,vx:0,vz:0,w:0});v.place(0);G.cam.yaw=a;c.R=R;c.cd=3.6;c.q=0;c.p=R.pts[0];c.r=[-1,1].map((s,i)=>{const r=new Car(G.scene,i?'dogan':'sahin',x+lx*s*4,z+lz*s*4,a,{mode:'ai',fuel:999});r.arm=0;r.i=0;return r});c.x='Rakipleri geç'}
  u_yaris(c,dt){const G=this.G,P=G.P,v=P.car,N=c.R.pts;if(c.cd>0){const o=Math.ceil(c.cd);c.cd-=dt;const n=Math.ceil(c.cd);if(n!=o){n>0?(big(String(n),'',900),AU.fx.ui()):(big('Bas gaza!','',1100),AU.fx.ok())}if(v)v.vx=v.vz=0;return}
    const rk=o=>o.i*1000-Math.hypot(o.x-N[Math.min(o.i,N.length-1)][0],o.z-N[Math.min(o.i,N.length-1)][1]),me=rk({i:c.q,x:P.x,z:P.z});let pos=1;for(const r of c.r){if(r.i<N.length){const q=N[r.i];chase(r,dt,q[0],q[1],{});if(Math.hypot(r.x-q[0],r.z-q[1])<13)r.i++;const g=rk(r)-me;r.tune=g>900?.38:g>150?.5:g>50?.62:g>8?.76:g<-60?1.2:.92}else r.vx=r.vz=0;if(r.i>=N.length||rk(r)>me)pos++}
    c.i=` · Nokta ${c.q+1}/${N.length} · ${pos}. sıradasın`;if(v&&Math.hypot(P.x-N[c.q][0],P.z-N[c.q][1])<14){c.q++;AU.fx.pick();G.pathT=0;if(c.q>=N.length){if(pos==1){this.done['r'+c.j.race]=1;this.pay(c.R.pay,'Birincilik ödülü');HU.card?.('ok','Birincisin',c.R.n)}else{if(pos==2)this.pay(c.R.fee,'İkincilik');big(pos+'. oldun','Bir daha dene')}return this.cancel()}c.p=N[c.q]}if(!v&&(c.off=(c.off||0)+dt)>12)this.cancel('Yarıştan çekildin')}
  save(){return this.done}load(o){this.done=o||{}}
}
