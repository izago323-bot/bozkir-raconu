// Hikâye: 30 görev. Tuz ocağını, tarlayı ve sahili kapatmaya çalışan Tilki Cemal ile Osman Bey'e karşı Gülhüyük'ün kooperatifi
import * as HU from './hud.js';import * as AU from './audio.js';
const C='Can',R='Ramazan',S='Sevda',B='Berkay',T='Tilki Cemal',G_='Gökçe',H='Fırıncı Hasan',Y='Çiftçi Yusuf',K='Kaptan Rıza',O='Osman Bey',A='Berber Ali',U_='Tamirci Selim',D_='Taksi durağı',KE='Kemal',LE='Leyla',AL='Alev',UM='Umay',N_='Kara Nail';
export const MISSIONS=[
 // ---- 1. perde: dönüş ----
 {id:'donus',n:'Bozkıra dönüş',at:null,pay:500,steps:[
  {t:'say',l:[[C,'Yıllar oldu be… Bozkırın kokusu hiç değişmemiş.'],[C,'Hadi beyaz kızım, eve az kaldı. Benzin de bitmek üzere.']]},
  {t:'drive',p:[300,66],r:9,x:'Bozkır Petrol\'e gir',go:G=>{if(G.P.car)G.P.car.fuel=Math.max(G.P.car.fuel,16)}},
  {t:'act',p:[300,66],r:10,x:'Depoyu doldur',fuel:1,lab:'Yakıt al',f:G=>{G.money-=60;if(G.P.car)G.P.car.fuel=100;AU.fx.cash()}},
  {t:'drive',p:[159,718],r:8,x:'Gülhüyük\'teki baba evine sür'},
  {t:'talk',who:'ramazan',x:'Babanla konuş',l:[[R,'Can! Oğlum… Hoş geldin memleketine.'],[C,'Hoş bulduk baba. Uno yolda bırakmadı, sağ olsun.'],[R,'Muhtarlık zor iş. Tilki Cemal diye biri tuz ocağına çökmüş, milletin ekmeğiyle oynuyor.'],[C,'Hele bir soluklanayım, bakarız icabına.'],[R,'Annen içeride gözyaşı döküyor. Önce onun gönlünü al.']]}]},
 {id:'ekmek',n:'Taze ekmek',at:'sevda',pay:300,steps:[
  {t:'talk',who:'sevda',x:'Annenle konuş',l:[[S,'Kuzum benim! Nasıl zayıflamışsın.'],[C,'Anne, sadece kazak bol.'],[S,'Taş Fırın\'dan sıcak ekmek al gel, sofrayı kuruyorum. Soğutma ha!']]},
  {t:'talk',who:'hasan',x:'Çarşıdaki Taş Fırın\'a git',l:[[H,'Vay, muhtarın oğlu! Ekmek fırından şimdi çıktı.'],[C,'Eline sağlık Hasan abi. Borcum?'],[H,'Para istemem ama tadı eksik gelirse kızma. Ocak kapanalı tuz bulamıyorum.'],[C,'Tuz Gölü\'nün dibinde tuz mu yok?'],[H,'Var da Tilki\'nin fiyatına yok. Annene selam söyle. Koş, soğumasın!']]},
  {t:'goto',p:[159,717],r:7,x:'Ekmeği soğumadan eve yetiştir',time:130,late:'Ekmek soğudu, Hasan abi bir tane daha verdi'},
  {t:'talk',who:'sevda',x:'Ekmeği annene ver',l:[[S,'Mis gibi! Ellerine sağlık oğlum.'],[S,'Berkay seni sormaya geldi. Köy kahvesindeymiş, sesi pek iyi gelmiyordu.']]}]},
 {id:'saz',n:'Berkay\'ın sazı',at:'berkay',pay:600,steps:[
  {t:'talk',who:'berkay',x:'Kahvede Berkay\'ı bul',l:[[B,'Can kardeşim! Dönmüşsün ama ben sazsız kaldım.'],[C,'Saz nerede Berkay?'],[B,'Tilki\'nin adamları aldı. "Kahvede çalmak haraca bağlı" dediler. Parkın arkasındalar.'],[C,'Dedenin sazı o. Alıp geleceğim.']]},
  {t:'fight',p:[-120,40],n:3,x:'Tilki\'nin adamlarından sazı al',taunt:'"Saz mı istiyon? Gel de al!"'},
  {t:'talk',who:'berkay',x:'Sazı Berkay\'a götür',saz:1,l:[[C,'Al bakalım. Teli bile kopmamış.'],[B,'Eyvallah… Bu türkü sana gelsin.'],[B,'♪ Bozkırın yolu uzun, tuzu ak… ♪'],[C,'İşte şimdi memlekete döndüm.'],[B,'Döndün de, Tilki de duydu. Baban seni bekliyor, işin ciddisi onda.']]}]},
 {id:'tuz',n:'Tuz yola çıkar',at:'ramazan',pay:1200,saat:[7,19,9],steps:[
  {t:'talk',who:'ramazan',x:'Babanla konuş',l:[[R,'Oğlum, köyün kendi tuz sahası var ama direksiyona geçecek kimse kalmadı. Şoförleri korkuttular.'],[C,'Tır orada mı duruyor?'],[R,'Kontağı üstünde. Bir sefer yaparsan, "korkmadılar" derler.'],[C,'Hasan abinin ekmeği de tuzlanır baba.']]},
  {t:'is',id:'tir',x:'Tuz sahasındaki tıra bin, bir sefer tuz taşı'},
  {t:'say',l:[[C,'Kantar, branda, damper… Alnımın teri bile tuzlu.'],[R,'(telefonda) Duydum oğlum, kahve ayağa kalktı! Fırına bir çuval ayırttım.'],[C,'Ben ne zamandır sormuyorum baba. Umay nasıl?'],[R,'Alev hastanede nöbette. Git, kendin sor evladım.']]}]},
 {id:'umay',n:'Umay\'ın günü',at:'alev',pay:400,saat:[9.5,17,11],steps:[
  {t:'talk',who:'alev',x:'Hastanenin önünde Alev\'le konuş',l:[[AL,'Demek döndün Can. Kızın her kapı çalışında "babam mı" diyor.'],[C,'Haklısın. Bugün onu gezdireyim mi?'],[AL,'Akşama kadar getir. Pamuk şekeri de abartma, bütün gece masal okutur.'],[UM,'Baba! Dönme dolap, dönme dolap, dönme dolap!']],end:G=>G.yoldas?.al('umay',null)},
  {t:'goto',p:[216,-62],r:15,x:'Umay\'ı lunaparka götür'},
  {t:'wait',ev:'Lunapark',oy:1,p:[216,-90],x:'Umay\'la bir oyuncağa bin ya da şeker al'},
  {t:'say',l:[[UM,'Baba, yukarıdan evimiz karınca gibiydi!'],[C,'Bizim Uno da mı?'],[UM,'Uno zaten karınca. Bir daha ne zaman gideceksin?'],[C,'Gitmiyorum kızım. Bu sefer buradayım.']]},
  {t:'talk',who:'alev',x:'Umay\'ı annesine götür',l:[[UM,'Anne! Babam kalıyormuş!'],[AL,'Öyle mi? Söz uçar Can, okul taksiti kalır. Bu ay ₺800.'],[C,'Bulurum. Bir yolunu bulurum.']],end:G=>G.yoldas?.birak('umay')?.remove?.()}]},
 {id:'yaris',n:'Tuz üstünde yarış',at:'gokce',pay:1500,steps:[
  {t:'talk',who:'gokce',x:'Meydanda Gökçe\'yle konuş',l:[[G_,'Can Arslan. Dönmüşsün, haber vermemişsin.'],[C,'Sürpriz olsun dedim Gökçe.'],[G_,'Tilki Cemal bu akşam Tuz Gölü\'nde yarış topluyor. Kimse Doğan\'ını geçememiş.'],[C,'Benim Uno\'yla karşılaşmamış demek ki.'],[G_,'Kazanırsan çay benden. Kaybedersen Uno\'yu sen iterek götürürsün.']]},
  {t:'drive',p:[-370,18],r:12,x:'Aracınla Tuz Gölü\'ndeki başlangıca git'},
  {t:'race',x:'Tilki\'yi geç',pts:[[-470,-20],[-590,-90],[-700,-40],[-760,90],[-690,220],[-560,250],[-450,170],[-390,60]]},
  {t:'say',l:[[T,'Bu… bu külüstür nasıl… Motorunda ne var senin?'],[C,'Raconu var.'],[T,'Bu iş burada bitmedi Arslan.']]}]},
 {id:'koli',n:'Kapı kapı',at:'kemal',pay:900,saat:[8.5,17,10],steps:[
  {t:'talk',who:'kemal',x:'Okulun önünde kardeşin Kemal\'i bul',l:[[KE,'Abi! Yarışı bütün okul anlatıyor. Müdür duymasın, ben de anlattım.'],[C,'Yarış parasının bir işe yaramasını istiyorum.'],[KE,'Ocak kapanınca işçilerin çocukları beslenmesiz gelmeye başladı. Koliler Bakkal Nuri\'de hazır, taşıyan yok.'],[C,'Taşıyan geldi.']]},
  {t:'act',p:[-141.6,645.3],r:4,yaya:1,lab:'Kolileri yükle',x:'Bakkal Nuri\'den kolileri al',f:()=>{AU.fx.pick();HU.toast('Dört koli tamam')}},
  {t:'dagit',kap:'^koy$',c:[-130,625],n:4,lab:'Koliyi bırak',x:'Kolileri evlere dağıt',s:['Allah razı olsun evladım, muhtara selam.','Oğlan sevinecek, içinde bisküvi var!','Beyim ocaktan çıkarıldı, üç aydır evde.','Geceleri ocaktan kamyon geçiyor, uyku yok bize.']},
  {t:'say',l:[[C,'Kemal, kolilerin hepsi yerinde. Ocak kapalı diyorsun ama gece kamyon geçiyormuş.'],[KE,'Kapalı ocaktan kamyon mu çıkar abi?'],[C,'Çıkmaz. Çıkıyorsa kaçak çıkar.']]}]},
 {id:'fren',n:'Fren tutmuyor',at:null,auto:1,pay:700,steps:[
  {t:'drive',any:1,r:9999,p:[290,112],x:'Aracına bin'},
  {t:'say',l:[[U_,'(telefonda) Can, sakın basma o frene! Demin tamirhanenin önünden biri kaçtı, elinde boru makası.'],[C,'Selim abi, ben zaten yoldayım.'],[U_,'O zaman yavaşlayamazsın. Bana gel, çakıl yığınını hazırladım!']]},
  {t:'drive',p:[284,112],r:15,vmax:99,frensiz:1,x:'Fren yok! Çarpmadan tamirhaneye sür'},
  {t:'talk',who:'selim',x:'Selim Usta\'yla konuş',l:[[U_,'Hortum kesik. Kesim temiz, acemi işi değil.'],[C,'Yarışı hazmedemedi demek.'],[U_,'Bağladım, tertemiz. Bir de Yusuf emmi aradı, sesi titriyordu. Tarlaya git önce.']],end:G=>{const u=G.uno;if(u){u.hp=100;u.deadS=0;u.yan=undefined}HU.toast('Uno tamir edildi')}}]},
 {id:'hasat',n:'Hasat vakti',at:'yusuf',pay:1800,saat:[7,18,9],steps:[
  {t:'talk',who:'yusuf',x:'Tarlada Çiftçi Yusuf\'la konuş',l:[[Y,'Can yeğenim! Buğday yanıyor, biçecek kimse yok.'],[Y,'Irgatlara "tarla satılacak" demişler, hepsi kaçtı. Biçerdöver orada, şoförü yok.'],[C,'Anahtarı ver Yusuf emmi.']]},
  {t:'enter',k:'bicer',x:'Biçerdövere bin'},
  {t:'harvest',x:'Buğdayı biç',r:.13},
  {t:'fight',p:[352,300],n:3,x:'Tarlayı basanları kov',taunt:'"Emmi satacak bu tarlayı, sen karışma!"'},
  {t:'talk',who:'yusuf',x:'Yusuf emmiye haber ver',l:[[Y,'Allah razı olsun! Bu kış ambar dolu.'],[C,'Tarlayı kim almak istiyor emmi?'],[Y,'Tilki getirdi kâğıdı ama alıcının adı kapalıydı. Bir de geceleri ocaktan kamyon geçiyor.'],[C,'Kamyonu bulursam alıcıyı da bulurum.']]}]},
 // ---- 2. perde: Tilki ----
 {id:'gece',n:'Gece gözü',at:'gokce',pay:1600,saat:[21,23.5,21.5],steps:[
  {t:'talk',who:'gokce',x:'Gökçe\'yle buluş',l:[[G_,'Kapalı ocak, gece kamyonu, adı gizli alıcı… Bu haber değil Can, bu manşet.'],[C,'Kanıt lazım.'],[G_,'Sen sür, ben not alayım. Farları da söndür, düğüne gitmiyoruz.']],end:G=>G.yoldas?.al('gokce',G.npc.gokce)},
  {t:'goto',yan:'gokce',p:[-372,-205],r:16,x:'Gökçe\'yle tuz ocağının yanına gizlice yanaş'},
  {t:'foto',yan:'gokce',p:[-372,-205],r:26,x:'Ocağın fotoğrafını çek'},
  {t:'takip',yan:'gokce',k:'kamyon',from:[-330,-150,1],to:[256,100],x:'Kamyonu uzaktan takip et. Ne yaklaş ne kaybet'},
  {t:'say',l:[[G_,'Pavyonun arkasına çekti. Osman Bey\'in yeri burası.'],[C,'Osman Bey herkese çay ısmarlayan adam.'],[G_,'Çayın tuzunu nereden alıyormuş, belli oldu.']]}]},
 {id:'kacak',n:'Kaçak tuz',at:'berkay',pay:2200,steps:[
  {t:'talk',who:'berkay',x:'Kahvede Berkay\'la plan yap',l:[[B,'Kamyon ocakta yüklü bekliyor. Başında dört kişi var.'],[C,'Kamyonu petrole çekeriz, savcı oradan alır.'],[B,'Şunu yanına al. Umarım lazım olmaz.'],[C,'Ben de öyle umarım.']],end:G=>{if(!G.arm.tabanca){G.arm.tabanca=1;HU.toast('Tabanca aldın. Silah tuşuyla çıkar.')}G.am.tabanca=(G.am.tabanca||0)+36}},
  {t:'fight',p:[-404,-222],n:4,x:'Tuz ocağındaki adamları etkisiz hâle getir',taunt:'"Ocak kapalı hemşerim, dön geri!"'},
  {t:'enter',k:'kamyon',spawn:[-372,-240,2.2],x:'Tuz kamyonuna bin'},
  {t:'drive',p:[300,86],r:12,x:'Kamyonu Bozkır Petrol\'e götür',veh:'kamyon',kovala:2},
  {t:'say',l:[[C,'Teslimat tamam. Kantar fişi, plaka, hepsi burada.'],[B,'Can! Tilki seni ihbar etmiş, kamyonu çaldı demiş. Polis geliyor, kaybol!']]}]},
 {id:'siren',n:'Sirenler',at:null,pay:1000,auto:1,steps:[
  {t:'escape',lv:3,x:'Polisten kurtul'},
  {t:'talk',who:'ramazan',x:'Babana durumu anlat',l:[[R,'Belgeleri savcıya ben verdim oğlum. Adın temiz.'],[C,'Tilki ne yapıyor?'],[R,'Ocaktaki izleri siliyor. Eski galeriyi patlatacakmış, içeride işçi varsa ne olur?'],[C,'Leyla\'yı arayayım. Hastane hazır olsun.']]}]},
 {id:'ambulans',n:'Leyla\'nın nöbeti',at:'leyla',pay:1400,steps:[
  {t:'talk',who:'leyla',x:'Hastanenin önünde kardeşin Leyla\'yla konuş',l:[[LE,'Abi, ocakta göçük olmuş! Üç işçinin ayağı sıkışmış, nefesleri iyi.'],[C,'Ambulans nerede?'],[LE,'Şoförü düğünde. Ben hastayı tutarım, sen direksiyonu tut.'],[C,'Emniyet kemeri kardeşim.']]},
  {t:'enter',k:'ambulans',spawn:[232,-13,1.57],x:'Ambulansa bin'},
  {t:'drive',p:[-372,-215],r:14,veh:'ambulans',time:170,x:'Tuz ocağına yetiş',late:'Leyla başka ekip buldu ama bir daha dene'},
  {t:'act',p:[-372,-215],r:16,lab:'İşçileri ambulansa al',x:'İşçileri al',f:()=>{AU.fx.kapi?.();HU.toast('Üç işçi içeride, hepsinin bilinci açık')}},
  {t:'drive',p:[222,-10],r:14,veh:'ambulans',time:170,x:'Hastaneye dön, sarsmadan hızlı sür',late:'Yol uzadı, baştan dene'},
  {t:'say',l:[[LE,'Üçü de iyi abi. Biri "Ankara yoluna basıp gidiyor" diyor.'],[C,'Kim?'],[LE,'Tilki. Valizini toplamış.']]}]},
 {id:'hesap',n:'Karayolunda hesap',at:'gokce',pay:4000,steps:[
  {t:'talk',who:'gokce',x:'Gökçe\'yle meydanda buluş',l:[[G_,'Tilki\'nin Doğan\'ı D750\'de. Hâlâ yetişebilirsin.'],[C,'Bu iş bugün biter.'],[G_,'Dikkat et Can. Geri dön, çay borcum var.']]},
  {t:'chase',x:'Tilki\'nin Doğan\'ını durdur'},
  {t:'boss',x:'Tilki Cemal\'i yere ser'},
  {t:'say',l:[[T,'Tamam… tamam Arslan. Ben maşayım maşa! Kâğıtların hepsi Osman\'da.'],[C,'Osman Bey ne yapacak tuz ocağını?'],[T,'Ocağı değil. Gölü, tarlayı, sahili… Hepsini istiyor.'],[C,'Bozkır kimsenin değil Cemal. Racon da bu.']]}]},
 {id:'cay',n:'Çay soğumasın',at:'gokce',pay:800,saat:[8,17,15.5],steps:[
  {t:'talk',who:'gokce',x:'Gökçe\'yle konuş',l:[[G_,'Tilki savcıya bülbül gibi öttü. Haber yarın birinci sayfada.'],[C,'Osman\'ın adı?'],[G_,'Tek belge yok. Avukatı üç dilde inkâr ediyor.'],[C,'Bugün konuşmayalım onu. Bir çay borcun vardı.'],[G_,'Göle gidelim. Termos bende.']],end:G=>G.yoldas?.al('gokce',G.npc.gokce)},
  {t:'final',p:[-346,0],r:8,x:'Gün batımında Tuz Gölü iskelesine git'},
  {t:'talk',who:'gokce',x:'Gökçe\'nin yanına git',l:[[G_,'Bak, göl pembe. Her akşam bu kadar güzel mi?'],[C,'Çocukluğumdan beri böyle.'],[G_,'Osman burayı çitle çevirse, bu kıyıya bilet keser.'],[C,'O çit dikilmeyecek Gökçe.']]}]},
 // ---- 3. perde: göl ----
 {id:'koyun',n:'Kayıp koyunlar',at:'riza',pay:1800,saat:[7,18,9],steps:[
  {t:'talk',who:'riza',x:'Sahildeki iskelede Kaptan Rıza\'yla konuş',l:[[K,'Vay, Tilki\'yi deviren sen misin? Gel hele, rüzgâr alma.'],[C,'Devirdim sayılır kaptan. Biraz da kendi düştü.'],[K,'Gece Mera Adası\'na lüks bir tekne yanaşmış, Çoban Hasan\'ın ağıl kapısını açık bırakmışlar. Koyunlar dağılmış.'],[C,'Hasan adayı satmadı diye mi?'],[K,'Koyunsuz çoban ne yapsın adada, giderdi. Tekne senin, hadi rastgele.']]},
  {t:'boat',k:'tekne',p:[633,-338],r:16,x:'Balıkçı teknesiyle Mera Adası\'na git'},
  {t:'goto',p:[672,-338],r:10,x:'İskeleden adaya çık'},
  {t:'herd',n:6,pen:[704,-344,15],gate:[706,-364],x:'Koyunları ağıla sür. Arkalarına geç, kapıya doğru yürü'},
  {t:'say',l:[[C,'Altısı da içeride. Biri bana kötü baktı ama olsun.'],[C,'Kaptan tekneyi merak etmeden dönelim.']]},
  {t:'boat',k:'tekne',p:[436,-420],r:17,x:'Tekneyle sahildeki iskeleye dön'},
  {t:'talk',who:'riza',x:'Kaptan Rıza\'ya haber ver',l:[[K,'Tekne sağlam, sen sağlam. Koyunlar?'],[C,'Altı tane girdi, altı tane saydım. Uykum da geldi haliyle.'],[K,'Hasan bir kelle peynir gönderecek. Bir de o teknede Osman Bey\'in flaması varmış, onu da söyledi.']]}]},
 {id:'balik',n:'Rastgele',at:'riza',pay:900,saat:[7,18,9],steps:[
  {t:'talk',who:'riza',x:'Kaptan Rıza\'yla konuş',l:[[K,'Akşama Yusuf\'un yeğeninin düğünü var, balık bizden. Benim bel tuttu.'],[C,'Kaç balık lazım kaptan?'],[K,'İki tane iri olsun. Oltayı at, sabret. Balık telefona bakanı sevmez.']]},
  {t:'balik',n:2,p:[418,-420],x:'İskelede balık tut'},
  {t:'drive',p:[205,-164],r:16,time:200,x:'Balıkları bozulmadan düğün salonuna götür',late:'Balık kokmaya başladı, Rıza yenisini verdi'},
  {t:'say',l:[[B,'Balıklar geldi! Aşçı seni öpmek istiyor, kaç!'],[C,'Mutfağa bırakıp kaçıyorum.'],[B,'Kaçma, asıl iş akşama. Kahveye uğra.']]}]},
 {id:'dugun',n:'Düğün günü',at:'berkay',pay:2000,steps:[
  {t:'talk',who:'berkay',x:'Kahvede Berkay\'la konuş',l:[[B,'Kardeşim, akşama Altın Saray\'da düğün var. Sahnede ben varım, halay başında sen.'],[C,'Kimin düğünü?'],[B,'Yusuf emminin yeğeninin. Ama bu kazakla olmaz, üç gündür üstünde.'],[C,'Kazağın günahı ne?'],[B,'Git bir ceket al, Berber Ali\'ye de uğra. Damattan yakışıklı olma yeter.']]},
  {t:'wear',door:'giyim',ev:'giyim',f:G=>G.look?.[G.P.id]?.o>0,x:'Giyim Dünyası\'ndan bir ceket al'},
  {t:'wear',door:'berber',ev:'tiras',x:'Berber Ali\'de koltuğa otur'},
  {t:'say',l:[[A,'Sıhhatler olsun Can! Düğüne mi, istemeye mi?'],[C,'Düğüne Ali abi. Halay başı benmişim.'],[A,'O zaman kolonyayı bol sürdüm. Mendili de unutma.']]},
  {t:'goto',p:[200,-177],r:9,x:'Altın Saray Düğün Salonu\'na git'},
  {t:'halay',p:[200,-172],x:'Halayın başına geç, ritmi tut'},
  {t:'talk',who:'gokce',pos:[195.5,-173,1.2],x:'Gökçe seni izliyormuş, yanına git',l:[[G_,'Halay başı dedikleri buymuş demek.'],[C,'Mendil biraz küçük geldi.'],[G_,'Ayağıma iki kere bastın, onu da yazdım.'],[C,'Deftere yaz, bayramda öderim.']]}]},
 {id:'gosteri',n:'Umay\'ın gösterisi',at:'kemal',pay:600,saat:[8.5,14,10],steps:[
  {t:'talk',who:'kemal',x:'Okulda Kemal\'le konuş',l:[[KE,'Abi, bir saate Umay\'ın gösterisi var. Buğday başağı olacak, kostümü evde unutmuş.'],[C,'Başaksız hasat olmaz. Nerede kostüm?'],[KE,'Alev\'in kapısında, poşette. Koş abi, kız kapıya bakıp duruyor.']]},
  {t:'act',p:[145,-5.5],r:4,yaya:1,lab:'Kostüm poşetini al',x:'Alev\'in kapısından kostümü al',time:100,late:'Zil çaldı, ama Kemal bir türkü daha söyletti',f:()=>AU.fx.pick()},
  {t:'room',k:'okul',time:80,late:'Perde açılıyordu, Kemal oyaladı. Bir daha',x:'Kostümü okula yetiştir'},
  {t:'say',l:[[UM,'Baba! Başağım geldi!'],[KE,'Sayın veliler, karşınızda bozkırın en küçük buğdayı!'],[UM,'Ben bir başağım, tek başıma ekmek olmam!'],[C,'İşte bunu kahvede de söyleyeceğim kızım.'],[KE,'Abi, bir şey daha var. Osman Bey okula "bağış" teklif etti. Karşılığında bahçeyi istiyor.']]},
  {t:'room',out:1,k:'okul',x:'Dışarı çık'}]},
 {id:'pavyon',n:'Pavyonda bir gece',at:'osman',pay:2600,saat:[17.5,23.9,20.5],steps:[
  {t:'talk',who:'osman',x:'Bozkır Pavyon\'un kapısında Osman Bey\'le konuş',l:[[O,'Can Arslan. Namın tuzdan önce geldi buraya.'],[C,'Hayırdır Osman Bey, beni sahneye mi çıkaracaksın?'],[O,'Sesini duydum, müşteri kaçar. Tilki\'nin artıkları hâlâ kapımdan haraç istiyor.'],[C,'Tilki bitti, onlar haber almamış demek ki.'],[O,'Gir, locaya otur, çayını iç. Gelince konuşursunuz.']]},
  {t:'room',k:'pavyon',x:'Pavyona gir'},
  {t:'wait',ev:'loca',sec:12,max:45,x:'Locaya otur, sahneyi dinle'},
  {t:'say',l:[[O,'Can, geldiler. Dört kişiler, otoparkta naralanıyorlar.'],[C,'Türkünün en güzel yerinde gelinir mi be?'],[O,'Masa örtüsüne dikkat et, yeni aldım.']]},
  {t:'room',out:1,k:'pavyon',x:'Dışarı çık'},
  {t:'fight',p:[243,98],n:4,x:'Otoparktaki adamlara raconu hatırlat',taunt:'"Bu kapının parasını biz toplarız hemşerim!"'},
  {t:'talk',who:'osman',x:'Osman Bey\'e haber ver',l:[[O,'Tek tabak kırılmadı. Seninle çalışılır.'],[C,'Tabak sağlam da, adamlar kırılgandı.'],[O,'Hirfanlı\'da bir yerim var, Huzur Adası. Gel, bir teklifim olacak.'],[C,'Teklifi çayla mı kahveyle mi yapacaksın?']]}]},
 {id:'ada',n:'Huzur Adası',at:'osman',pay:3500,saat:[8,18.5,11],steps:[
  {t:'talk',who:'osman',pos:[234.6,94.6,Math.PI/2],x:'Pavyonun önünde Osman Bey\'le konuş',l:[[O,'Ada bizi bekliyor. Ben önden gidiyorum, sen jet skiyle gel.'],[C,'Jet skiye hiç binmedim.'],[O,'Uno\'nun suda gideni. Fren yok, ona göre.']]},
  {t:'boat',k:'jetski',p:[560,-417],r:17,x:'Sahilden jet ski al, Huzur Adası\'na git'},
  {t:'talk',who:'osman',pos:[552.5,-477.5,.2],x:'Villanın önünde Osman Bey\'i bul',l:[[O,'Manzaraya bak Can. Tuz ocağını bana devret, bu ada senin olsun.'],[C,'Ocak benim değil ki. Orası köyün ekmeği.'],[O,'Herkesin bir fiyatı vardır.'],[C,'Bozkırın etiketinde yazmıyor. Çay için sağ ol.'],[O,'Yazık. Çocuklar, misafirimizi uğurlayın!']]},
  {t:'fight',p:[559,-456],n:3,x:'Osman\'ın adamlarından sıyrıl',taunt:'"Çayını bitirmeden kalkmak ayıptır!"'},
  {t:'boat',k:'jetski',p:[388,-405],r:24,time:150,late:'Osman\'ın adamları kıyıyı tuttu',x:'Jet skiyle sahile kaç'},
  {t:'talk',who:'gokce',pos:[349,-455,1.5],x:'Sahil cafesinde Gökçe\'nin yanına git',l:[[G_,'Sırılsıklamsın. Ada nasıldı?'],[C,'Huzur vermiyor. Adını yanlış koymuşlar.'],[G_,'Osman ne istedi?'],[C,'Bozkırı. Etiketi yok dedim.'],[G_,'Otur o zaman. Bu sefer çay sıcak.']]}]},
 // ---- 4. perde: kooperatif ----
 {id:'banka',n:'Son gün, son saat',at:'ramazan',pay:2000,saat:[9,15,13],steps:[
  {t:'talk',who:'ramazan',x:'Babanla konuş',l:[[R,'Osman köyün eski kredisini bankadan devralmış. Bugün kapanmazsa ocak onun oluyor.'],[C,'Para?'],[R,'Hasan fırının altınını, Yusuf buğdayı, Rıza teknenin yedek motorunu verdi. Hepsi bu çantada.'],[C,'Demek kooperatif bu baba.'],[R,'Adını sonra koyarız. Banka kapanıyor, koş!']]},
  {t:'room',k:'banka',time:230,late:'Gişe kapandı, müdür on dakika daha tanıdı',x:'Çantayı Bozkır Bank\'a yetiştir'},
  {t:'say',l:[['Veznedar Seher','Borç kapandı. Bu makbuzu gözünüz gibi saklayın.'],[C,'Gözüm gibi mi? Uno gibi saklarım.'],[C,'Hop! Makbuzu kaptı! Tutun şu adamı!']]},
  {t:'room',out:1,k:'banka',x:'Dışarı çık, peşinden koş'},
  {t:'chase',k:'sahin',ad:'Şahin',hp:80,from:[256,130,0],pts:[[256,220],[256,560],[264,560],[264,150],[264,-160],[264,-600],[256,-600],[256,-160]],lost:'Şahin makbuzla kayboldu',x:'Makbuzu kaçıran Şahin\'i durdur'},
  {t:'say',l:[['Kapkaççı','Vurma abi! Osman Bey sadece kâğıt dedi!'],[C,'Kâğıdı ver, kemerini de tak. Trafik cezası benden ağır.'],[R,'(telefonda) Makbuz var ama asıl tapu yok oğlum. Eski tapu sandığı çalınmış.']]}]},
 {id:'sandik',n:'Suyun altındaki sandık',at:'riza',pay:2400,saat:[8,17.5,10],steps:[
  {t:'talk',who:'riza',x:'Kaptan Rıza\'yla konuş',l:[[K,'Dün gece Osman\'ın teknesi iskelenin açığında bir sandık attı. Ağır bir şeydi, foş dedi.'],[C,'Tapu sandığı!'],[K,'Demir sandık, su almaz. Ama ben dalamam, dizim balık değil.'],[C,'Benimki de değil ama dener.']]},
  {t:'dal',p:[438,-428],r:9,x:'İskelenin açığında yüz, sandığın üstünde dal'},
  {t:'say',l:[[C,'(köpürerek) Buldum! Ağırmış mübarek.'],[K,'Çıkar kafanı, çıkar! Tapuyu ıslatma!'],[C,'Kaptan, sandık su almaz dedin. Ben alıyorum.']]},
  {t:'talk',who:'riza',x:'Sandığı kıyıya, Kaptan Rıza\'ya çıkar',l:[[K,'Aha, 1951 tarihli. "Göl kıyısı, ocak ve otlak köyün ortak malıdır." Mühür de var.'],[C,'Osman\'ın bütün planı bu kâğıda takılıyor.'],[K,'O zaman sıkı tut evladım. Selim seni arıyordu, acelesi varmış.']]}]},
 {id:'sprint',n:'Direksiyonun ucunda',at:'selim',pay:3000,steps:[
  {t:'talk',who:'selim',x:'Tamirhanede Selim\'le konuş',l:[[U_,'Osman\'ın şoförü Kara Nail meydan okuyor. Kaybeden mahkemeye tanık olarak çıkmayacak.'],[C,'Tanık kim?'],[U_,'Ben. Fren hortumunu keseni gördüm ya. Kazanırsan onlar da yemin etti, susacaklar.'],[C,'O zaman şu motora bir kulak ver usta.'],[U_,'Verdim bile. Kulağını değil, kaputunu açtım.']],end:G=>{const u=G.uno;if(u){u.hp=100;u.fuel=Math.max(u.fuel,80);u.tune=Math.max(u.tune||1,1.12)}HU.toast('Selim, Uno\'nun motorunu açtı')}},
  {t:'drive',p:[256,120],r:12,x:'Aracınla D750\'deki başlangıca git'},
  {t:'race',k:'bavyera',st:[260,120,0],me:[252.5,120,0],zor:.72,kim:'Kara Nail',x:'Kara Nail\'i geç',pts:[[256,220],[256,330],[256,440],[256,560],[264,560],[264,400],[264,220],[264,90]]},
  {t:'say',l:[[N_,'Uno bu, Uno! Beni Uno geçti!'],[C,'Üzülme, senden önce Doğan\'ı da geçti.'],[N_,'Bu gece fırına dikkat et Arslan. Ekmek çabuk yanar.']]}]},
 {id:'firin',n:'Fırının gecesi',at:'hasan',pay:2800,saat:[19.5,23.5,20.5],steps:[
  {t:'talk',who:'hasan',x:'Fırıncı Hasan\'la konuş',l:[[H,'Kooperatifin ilk toplantısı bu gece burada. Listeyi de un çuvalına sakladım.'],[C,'Kara Nail geliyor Hasan abi.'],[H,'Gelsin. Kırk senedir ateşin başındayım, dumandan mı korkacağım?'],[C,'Sen hamura bak, kapı bende.']]},
  {t:'fight',p:[24,36],dalga:[3,3,4],x:'Fırını koru',taunt:'"Bu fırın bu gece kapanıyor!"'},
  {t:'talk',who:'hasan',x:'Hasan\'a haber ver',l:[[H,'Üç posta geldiler, üç posta gittiler. Pide gibi dizildiler.'],[C,'Liste sağlam mı?'],[H,'Kırk iki imza, biraz unlu. Ama Kemal gelmedi oğlum. O hiç geç kalmazdı.']]}]},
 {id:'kemal',n:'Kemal nerede?',at:'sevda',pay:3000,steps:[
  {t:'talk',who:'sevda',x:'Annenle konuş',l:[[S,'Can, Kemal\'in telefonu kapalı. Okuldan çıkmış, eve varmamış.'],[C,'Anne, sen çayı koy. İki kişi döneceğim.'],[S,'Pavyonun oradan bir Şahin\'e binerken görmüşler. Zorla değil, "abin çağırıyor" demişler.']]},
  {t:'takip',k:'sahin',from:[256,70,3.14],to:[254,-288],x:'Osman\'ın adamını takip et, seni Kemal\'e götürsün',lok:[256,130]},
  {t:'fight',p:[232,-280],n:4,x:'Depodaki adamları kov',taunt:'"Öğretmen sınav kâğıdı okuyor, rahatsız etme!"'},
  {t:'talk',who:'kemal',pos:[222,-276,1.2],x:'Kemal\'in yanına git',l:[[KE,'Abi! Adama kırk dakika bileşik kelimeleri anlattım, en sonunda ağladı.'],[C,'Bir şey yaptılar mı sana?'],[KE,'Yanlış yazılmış sözleşme imzalattılar. Mürekkebi silinen kalemle attım imzayı.'],[C,'Öğretmen dediğin böyle olur. Hadi, annem çay koydu.']]},
  {t:'goto',p:[159,717],r:9,yanK:1,x:'Kemal\'i baba evine götür'},
  {t:'say',l:[[S,'Kemal! Kulağını çekeceğim ama önce sarılayım.'],[KE,'Anne, sözleşmenin fotokopisini de aldım. Osman\'ın imzası altında.'],[C,'İşte manşet bu. Gökçe\'yi arıyorum.']]}]},
 {id:'gazete',n:'Bozkır baskısı',at:'gokce',pay:2200,saat:[7,17,8],steps:[
  {t:'talk',who:'gokce',x:'Meydanda Gökçe\'yle konuş',l:[[G_,'Tapu, makbuz, sözleşme. Hepsi birinci sayfada. Ama Osman dağıtımı satın almış.'],[C,'Dağıtım dediğin iki kol, dört teker.'],[G_,'Beş deste var. Öğleden önce çarşının her köşesinde olsun.'],[C,'Paket servise alışığım, soğumaz bu.']]},
  {t:'dagit',kap:'^(market|lokanta|berber|firin|dk_kirtasiye)$',c:[20,20],n:5,ara:55,lab:'Desteyi bırak',time:260,late:'Osman\'ın adamları önce davrandı, baştan dene',x:'Gazeteleri dükkânlara yetiştir',s:['Vay! Osman Bey\'in imzası bu mu?','İki tane ver, biri çerçevelik.','Çay parası hep buymuş demek.','Muhtarın oğlu manşette, helal!','Bunu cama asıyorum.']},
  {t:'say',l:[[G_,'Meydan ayakta Can. Herkes kooperatifi soruyor.'],[C,'Osman ne diyor?'],[G_,'Susuyor. Bir de tuz fabrikasına "köyün tuzunu almayın" demiş.'],[C,'Alacaklar. Kapılarına ben götüreceğim.']]}]},
 {id:'konvoy',n:'Büyük sefer',at:'ramazan',pay:4500,saat:[6.5,18,9],steps:[
  {t:'talk',who:'ramazan',x:'Babanla konuş',l:[[R,'Fabrika "tuz gelirse alırız" dedi. Osman da yola adam çıkarmış.'],[C,'Otuz ton tuza kim dur diyecek baba?'],[R,'Dorseyi devirme, canını da. Sırası bu.']]},
  {t:'is',id:'tir',kovala:3,x:'Tuzu yükle ve yerine ulaştır, önünü kesenlere aldırma'},
  {t:'say',l:[[C,'Tuz teslim. Tampon biraz yamuldu, onların tamponu.'],[R,'(telefonda) Fabrika bir yıllık sözleşme yolladı oğlum! Osman adada valiz topluyormuş.'],[C,'Kaptan\'a söyle, tekneyi ısıtsın.']]}]},
 {id:'baskin',n:'Adaya son sefer',at:'riza',pay:6000,saat:[19,23.5,19.5],steps:[
  {t:'talk',who:'riza',x:'İskelede Kaptan Rıza\'yla konuş',l:[[K,'Savcı yolda ama jandarma teknesi bir saate gelir. Osman yarım saate kaçar.'],[C,'Yarım saat bana yeter kaptan.'],[K,'Tekne senin. Bu sefer koyun saymaya gitmiyorsun, dikkat et.']]},
  {t:'boat',k:'tekne',p:[560,-417],r:18,x:'Tekneyle Huzur Adası\'na çık'},
  {t:'fight',p:[559,-456],dalga:[3,4],x:'Adanın adamlarını geç',taunt:'"Bu gece ada kapalı!"'},
  {t:'boss',p:[552,-470],m:'esnaf',ad:N_,hp:190,x:'Kara Nail\'i devir'},
  {t:'talk',who:'osman',pos:[552.5,-477.5,.2],x:'Osman Bey\'in karşısına çık',l:[[O,'Seni küçümsedim Can. Bir köyün bir kâğıtla bana direneceğini düşünmedim.'],[C,'Kâğıtla değil. Ekmekle, balıkla, buğdayla.'],[O,'Herkesin bir fiyatı vardı…'],[C,'Kırk iki imza var orada Osman Bey. Hiçbirinin yanında rakam yazmıyor.'],[O,'Jandarmaya çay söyleyin bari. Misafir geliyor.']]},
  {t:'boat',k:'tekne',p:[436,-420],r:17,x:'Sahile, seni bekleyenlere dön'}]},
 {id:'final',n:'Bozkır raconu',at:'ramazan',pay:15000,saat:[8,17,15],steps:[
  {t:'talk',who:'ramazan',x:'Babanla konuş',l:[[R,'Tabela asıldı oğlum: Bozkır Tuz Kooperatifi. Mührü de buldum, cebimdeymiş.'],[C,'Başkan kim oldu baba?'],[R,'Kahve seni seçti. Kemal kâtip, Yusuf ambar, Hasan yemek.'],[C,'Ben başkanlığı bilmem. Tırı bilirim.'],[R,'İşte onun için seçtiler. Herkes gölde, seni bekliyorlar.']]},
  {t:'goto',p:[-372,20],r:14,x:'Tuz Gölü\'ndeki kutlamaya git',go:G=>{const h=G.sky.hour;if(h<16.6||h>18)G.setHour(16.9)}},
  {t:'halay',p:[-372,20],x:'Tuzun üstünde halayın başına geç'},
  {t:'say',l:[[B,'♪ Bozkırın yolu uzun, tuzu ak… ♪'],[UM,'Baba, başaklar bir araya gelince ne olur?'],[C,'Ekmek olur kızım.'],[S,'Hadi, herkes sofraya! Bu sefer tuzu tam.']]},
  {t:'final',p:[-346,0],r:8,x:'Gün batımında iskeleye yürü'},
  {t:'talk',who:'gokce',x:'Gökçe\'nin yanına git',l:[[G_,'Haberin son cümlesini yazamadım.'],[C,'Neymiş son cümle?'],[G_,'"Can Arslan, bozkıra döndü ve…"'],[C,'"…gitmedi." Nokta koy.'],[G_,'Çayını iç, soğumadan.']],end:()=>{HU.big('Bozkır Raconu','Hikâye bitti. Bozkır artık hepimizin.',7000);AU.fx.ok()}}]}];
export const sira=id=>MISSIONS.findIndex(m=>m.id==id);
// Eski (12 bölümlük) kaydın yeni hikâyedeki yeri; bitmiş oyun yeni hikâyeye baştan başlar
const ESKI=['donus','ekmek','saz','yaris','hasat','kacak','siren','hesap','koyun','dugun','pavyon','ada'];
export function goc(sv){return sv.hv==2||!sv.played?{m:sv.m||0,s:sv.s}:{m:Math.max(0,sira(ESKI[sv.m||0])),s:-1,yeni:1}}
// ---------- telefon: arama ve mesaj metinleri ----------
// CALLS[kişi] = [[en az bölüm, satırlar], ...]; uyanların en sonuncusu kullanılır
const i=sira;
export const CALLS={
 gokce:[[0,[[G_,'Efendim Can? İşin varsa yüz yüze anlat, meydandayım.'],[C,'İş yok, sesin geldi mi diye baktım.'],[G_,'Geldi. Kapatıyorum, kontörün bitmesin.']]],[i('koli'),[[G_,'Tuz\'da rüzgâr yok bugün. Gün batımı güzel olur.'],[C,'Uno\'yu yıkayıp geliyorum.'],[G_,'Yıkama, tuz yine beyazlatır.']]],[i('cay'),[[G_,'Can Arslan arıyor. Hayırdır, yine kimi kovaladın?'],[C,'Kimseyi. Bir çay borcun vardı.'],[G_,'O borcun faizi işliyor.']]],[i('banka'),[[G_,'Osman\'ın avukatı aradı, "yazma" dedi.'],[C,'Sen ne dedin?'],[G_,'Adını nasıl yazdığını sordum.']]]],
 berkay:[[0,[[B,'Kardeşim, kahvedeyim. Çay koydurdum, soğutma.'],[C,'Yoldayım.'],[B,'Sen hep yoldasın zaten.']]],[3,[[B,'Yeni türkü yaptım. Adı Uno. Üç akor, tek egzoz.'],[C,'Egzozu ben çalarım.']]],[i('konvoy'),[[B,'Kahvede adına çay içiliyor, hesap sana yazılıyor.'],[C,'O nasıl ikram?'],[B,'Başkanlık böyle bir şey kardeşim.']]]],
 sevda:[[0,[[S,'Oğlum yemek yedin mi?'],[C,'Yedim anne. Pide.'],[S,'Pide yemek sayılmaz. Akşama sulu yemek var.']]],[i('koli'),[[S,'Can, atletini giydin mi? Haberlerde rüzgâr dediler.'],[C,'Giydim anne.'],[S,'Sesinden belli, giymemişsin.']]]],
 alev:[[0,[['Alev','Söyle Can, nöbetteyim.'],[C,'Umay nasıl, bir ihtiyacınız var mı?'],['Alev','Umay iyi, seni soruyor. İhtiyaç dersen, liste uzun.']]]],
 osman:[[0,[[O,'Buyur Can kardeşim.'],[C,'Osman Bey, adada bir misafir gecesi yapalım diyorum.'],[O,'Tekne hazır, sofra benden. Kimi göndereyim, onu söyle.']]]],
 riza:[[0,[[K,'Alo? Sesin gelmiyo, motor çalışıyo! Tekne diyosan iskelede.'],[C,'Anladım kaptan, geliyorum.']]]],
 usta:[[0,[[U_,'Selim Oto. Yolda mı kaldın abi? Kıpırdama, aracını yanına getirttiriyorum.']]]],
 taksi:[[0,[[D_,'Taksi durağı buyurun. İki dakikaya ordayız abi, nereye gidiyoruz?']]]],
 pavyon:[[0,[[O,'Bozkır Pavyon, buyurun.'],[C,'Bu akşama bir loca ayır.'],[O,'Sahnenin karşısı senin. Çaylar bizden.']]]]};
// SMS: o göreve gelindiğinde düşer
export const SMS=[['donus',S,'Oğlum yola çıktın mı? Telefonu şarja tak. Annen'],['ekmek',S,'Ekmeği iki tane al, biri yolda biter bilirim.'],['saz',B,'kardesim kahvedeyim, sazin basina is geldi'],['tuz',R,'Oğlum tuz işi için eve uğra. Baban'],['umay','Alev','Döndüğünü Umay okulda duymuş. Hastanedeyim, uğra.'],['yaris',G_,'Dönmüşsün diyorlar. Haber vermek de var bu hayatta.'],['koli',KE,'Abi okulun önündeyim, müsaitsen bir iş var.'],['hasat',Y,'Can yegenim bugday yaniyo bi ugra. Yusuf emmin'],['gece',G_,'Gece ocağa gidiyoruz. Koyu bir şey giy, simit getir.'],['kacak',B,'Ocakta gece kamyon var. Telefonda konusmayalim. Not: bunu telefondan yazdim'],['siren','Bilinmeyen','Kamyonu yerine koy Arslan. T.C. (Tilki Cemal, kimlik değil)'],['ambulans',LE,'Abi hastaneye gel, acil. Leyla'],['hesap',G_,'D750\'de bir Doğan var, çok acelesi var.'],['cay',G_,'Çay demlendi. Bu sefer gerçekten.'],['koyun',K,'KOYUNLAR DAGILDI GEL. KAPTAN RIZA. BUYUK HARF KALDI DUZELTEMIYOM'],['balik',K,'BALIK LAZIM. OLTA BENDEN'],['dugun',B,'dugun var bu aksam!! ceket sart'],['gosteri',KE,'Abi Umay\'ın gösterisi bugün, unutma.'],['pavyon',O,'Bu akşam misafirimsiniz. Kapıda bekliyorum.'],['ada',O,'Ada için hazırlık tamam. Yalnız geliniz.'],['banka',R,'Oğlum acele gel, banka işi. Baban'],['sandik',K,'GECE SUYA BISEY ATTILAR. GEL'],['sprint','Selim Oto','Can abi tamirhaneye uğra, telefonda olmaz.'],['firin',H,'Can evladım akşama fırına gel, toplantı var.'],['kemal',S,'Oğlum Kemal seninle mi? Telefonu kapalı.'],['gazete',G_,'Baskı sıcak. Meydandayım.'],['konvoy',R,'Tır yıkandı, dua edildi. Gel oğlum.'],['baskin',K,'OSMAN KACIYO TEKNE HAZIR'],['final',S,'Oğlum temiz gömlek giy, bütün köy gölde olacak.']].map(([k,a,t])=>[sira(k),a,t]);
