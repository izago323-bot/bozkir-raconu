// Konuşma metinleri: yaya lafları, tepkiler, ad -> ses eşlemesi, radyo anonsları. gen.py bu dosyayı okuyup sesleri üretir.
// Ad ya da anahtar -> ses. Listede olmayan kişi için vo(model,ad) genel sese düşer.
export const SPK={Can:'can','Gökçe':'gokce',Ramazan:'ramazan',Sevda:'sevda',Berkay:'berkay','Tilki Cemal':'tilki','Fırıncı Hasan':'hasan','Çiftçi Yusuf':'yusuf','Murat Usta':'pompaci','Bakkal Nuri':'bakkal','Berber Ali':'berberali','Kuaför Nermin':'nermin','Tezgâhtar Aylin':'aylin','Avcı Nuri':'nuri','Kaptan Rıza':'riza','Osman Bey':'osman',Cankurtaran:'cankurtaran',Garson:'garson','Barmen Suat':'garson','Çaycı Rıfat':'garson',Sazcı:'berkay','Assolist Selda':'nermin',Polis:'polis',Leyla:'aylin',Alev:'f3',Umay:'f1',Eymen:'eymen','Hemşire Selin':'f2',Kemal:'kemal','Öğretmen Kemal':'kemal','Hemşire Leyla':'aylin','Hemşire Alev':'f3','Assolist Selda':'nermin',Kalfa:'m2','Fırıncı':'hasan','Usta Yusuf':'m5','İmam efendi':'m5',Radyo:'dj'};
export const KEYS=['can','gokce','ramazan','sevda','berkay','hasan','yusuf','pompaci','bakkal','tilki','berberali','nermin','aylin','nuri','riza','osman','cankurtaran','garson','polis','kemal','m1','m2','m3','m4','m5','m6','f1','f2','f3','f4','dj','djk'];
const FEM=/^(ayla|defne|melis|selda|sevda|gokce|leyla|alev)/,hs=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
export const fem=k=>FEM.test(k);
export const vo=(kind,seed='')=>FEM.test(kind)?'f'+(hs(kind+seed)%3+2):'m'+(hs(kind+seed)%6+1);
// Kişinin sesi: {k:model, name, id}
// Listede olmayan adlar: kadın mı, erkek mi
const KAD=/(^|\s)(Buse|Seher|Nesrin|Hatice|Gül|Elif|Döndü|Zeynep|Yaren|Melisa|Deniz|Selin|Danışma|Leyla|Alev|Sevda|Selda|Gönül|Sevgi|Serpil|Ece|Merve|Gülşen|Nermin|Hüsniye|Papatya|Nil|Buket|Fatma|Ayşe|Emine|Teyze|teyze|Abla|abla|Hanım|hanım|Gelin|Anne)(\s|$)/;
export const adSes=n=>SPK[n]||(KAD.test(n)?'f':'m')+(hs(n)%3+2);
export const voiceOf=(kind,name,seed)=>SPK[name]||(KEYS.includes(kind)&&!seed?kind:0)||vo(kind,seed??name??'');
export const BARK={
 selam:['Selamün aleyküm.','Kolay gelsin.','Ne haber hemşerim?','Hayırlı günler olsun.','Nasılsın, iyi misin?','Hoş geldin, sefa geldin.'],
 laf:['Yürüyüşe bak, sanki yolu satın almış.','Üstüne başına bakan da vali geldi sanır.','Hayırdır, kayıp eşya mı arıyorsun?','Bu ne hız, tarla mı yanıyor?','Saçına o jöleyi kim sürdü, traktör yağı mı o?','Bizim eşek bile senden ağırbaşlı yürüyor.','Gölgen bile senden akıllı duruyor ha.'],
 laf_uno:['O Uno hâlâ yürüyor mu? Müzeye ver onu.','Arabanın yarısı pas, yarısı dua.','Uno gelmiş, yer açın, uçak inecek!','O arabayı iterek mi getirdin buraya?','Temiz arabaymış, kaç bin yılında?','Egzozun sesi dedemin öksürüğü gibi.'],
 carpma:['Önüne baksana birader!','Yavaş ol, omzumu çıkardın.','Kaldırım sana dar mı geldi?','Pardon desen dilin mi yorulur?','Hop, adam var burada!','Gözün nerede senin?'],
 arac:['Yavaş la, çarpacaktın!','Ehliyeti bakkaldan mı aldın sen?','Burası yarış pisti değil!','Az kalsın gidiyordum be!','Frene bas, frene!','Çoluk çocuk var burada, ayıp!'],
 ezildi:['Ah belim, belim gitti!','Yandım anam, bacağım!','Plakasını alın, plakasını!','Doktor çağırın, kalkamıyorum.','Ne yaptın sen be adam!','Of, kaburgam!'],
 korna:['Duyduk, duyduk, sağır değiliz!','Ne çalıyorsun, düğün mü var?','Bas bas, belki uçarsın!','Kornanı söker eline veririm bak.','Sabır, sabır, geçiyoruz işte.','Kulağımın dibinde çalma şunu!'],
 silah_gordu:['Aman, silahı var bunun!','İndir onu, indir, konuşuruz.','Kaçın, adam silah çekti!','Benden sana zarar gelmez, vallahi.','O şeyi yerine koy kardeşim.','Allah aşkına yapma!'],
 vurma_aci:['Ah! Çenem!','Vurma ya, ne yaptım ben sana?','Of, burnum!','Deli misin sen?','Tamam, tamam, yeter!','Aah! Gözüm!'],
 kavga:['Gel bakalım, gel, boyunun ölçüsünü al!','Sen kaşındın, günah benden gitti!','Bana kimse el kaldıramaz!','Çık karşıma da görelim!','Şimdi yandın sen!','Tut şunu, tutmayın beni!'],
 kavga_iyi:['Al sana, bir daha uğrama buralara!','Nasıl, acıdı mı?','Ben sana demiştim.','Daha ısınmadım bile.','Hadi evine, annen bekler.','Bu da sana ders olsun.'],
 kacis:['Kaçın, kaçın!','İmdat, yetişin!','Beni bulaştırmayın, gidiyorum!','Anam, çocuklar nerede!','Yok yok, ben almayayım!','Canımı yolda bulmadım ben!'],
 polis_ara:['Polisi arıyorum şimdi, bekle sen.','Alo, polis mi? Çabuk gelin!','Seni şikâyet edeceğim, görürsün.','Eşkâlini ezberledim ben senin.','Karakol şurada, kaçamazsın!','Jandarmaya haber verin!'],
 seyirci:['Ayırın şunları, ayırın!','Vay vay, ne yumruktu o!','Çekirdek olsa da izlesek.','Yapmayın gençler, ayıptır.','Kim başlattı, kim?','Ben gördüm, ben şahidim!'],
 ozur:['Kusura bakma, dalmışım.','Affedersin, görmedim.','Benim hatam, hakkını helal et.','Pardon, geç sen geç.','Özür dilerim, acelem var da.'],
 sinir1:['Bak güzel güzel söylüyorum.','Bir derdin mi var senin?','Uğraşma benimle.','Canın mı sıkılıyor?','Git işine be kardeşim.','Hayırdır?'],
 sinir2:['Sabrımı taşırma benim!','Son defa söylüyorum, çekil git!','Bana bak, fena olur!','Damarıma basma!','Bir daha yap da görelim!','Tepem attı atacak!'],
 sinir3:['Yeter be! Gel buraya!','Tamam, bitti, şimdi göreceksin!','Bunu sen istedin!','Kaç, yoksa elimde kalırsın!','Artık ipler koptu!','Sen beni tanımıyorsun!'],
 surucu:['Yürüsene kardeşim, yeşil yandı!','Sinyal versene, bilmece mi bu?','Arabama çarptın, kim ödeyecek bunu?','Şeridini bil, şeridini!','İn la aşağı, in de konuşalım!','Yeni boyattım ben bunu!'],
 pazar:['Domates bal, biber bal, gel gel!','Buyur abla, kavun kesmece!','Karpuz bu karpuz, çatlamazsa para yok!','Taze köy yumurtası, gel vatandaş!','Tuz Gölü tuzu, halisinden!','Akşam pazarı, ne alırsan yarı fiyat!'],
 kahve:['Çek bir çay, açık olsun.','Okeye dönüyorum, bozmayın.','Bu taşı kim attı ya?','Bu sene yağmur iyi, buğday güler.','Hesabı kaybeden öder, itiraz yok.','Radyonun sesini aç hele.'],
 plaj:['Su buz gibi ama iyi geliyor.','Kremimi unuttum, ıstakoz olacağım.','Bozkırda deniz havası, daha ne olsun.','Şemsiyeyi biraz sola alsana.','Yüzdüm, acıktım, hadi kafeye.','Çocuklar, şamandırayı geçmek yok!'],
 balikci:['Sessiz ol, balık ürküyor.','Dün bir sazan kaçırdım, kolum kadar.','Yem solucan olacak, solucan.','Oltayı erken çekme, sabret.','Bugün su bulanık, balık dipte.'],
 pavyon:['Çal hele, misket çal!','Orkestraya benden bir alkış!','Şalgam soğuk olsun usta.','Assolist çıkınca haber ver.','Oy oy, coştuk yine!','Bu gece Ankara\'nın bağları!'],
 gece:['Geç oldu, ben eve kaçayım.','Hava soğudu, ceket almadım.','Bu saatte sokakta kim olur?','Yıldızlara bak, bozkırın lambası.','Köpekler de sustu, hayırdır.'],
 yagmur:['Yağmur bastırdı, koşun!','Rahmet yağıyor, bereket olsun.','Çamaşırlar dışarıda kaldı!','Islandık sıçana döndük.','Tarla bunu bekliyordu.'],
 kar:['Kar diz boyu, dikkat et kayma.','Sobayı yaktın mı, ev buz gibidir.','Kar yılı var yılı, buğday sevinir.','Ellerim dondu, eldiveni evde unutmuşum.','Yollar buz tutmuş, yavaş git.','Bir salep olsa da içimiz ısınsa.'],
 firtina:['Gök gürlüyor, ağaç altında durma!','Fırtına çatıyı uçuracak, içeri gir!','Şimşek yakına düştü, koş!','Şemsiye ters döndü, bırak onu!'],
 sicak:['Asfalt eridi, ayakkabı yapıştı.','Bir ayran olsa da içsek.','Bu sıcakta gölge bile kaçıyor.','Şapkasız çıkma, başına vurur.','Yandık, kavrulduk bu yaz.'],
 taksi_yolcu:['Kaptan, biraz seri gidelim.','Taksimetreyi açtın değil mi?','Camı aç da hava gelsin.','Sağda müsait bir yerde ineyim.','Yavaş git, midem bulandı.','Eline sağlık, üstü kalsın.']
};
// Kişiye özel tepkiler. bark(kategori,'can') önce buraya bakar, yoksa 'tepki' listesine düşer.
export const OZEL={
 can:{selam:['Selam.','Selamlar.','Nasılsın?','Ne var ne yok?'],gunaydin:['Günaydın.'],aksam:['İyi akşamlar.'],hava:['Şu havaya bak.'],manzara:['Of, şu arazinin güzelliğine bak!'],uno:["Üf, Uno'ya bak be!"],unoAci:["Uno'mun canı mı acıdı?"],basla:['Hadi başlayalım şu işe.'],carpma:['Pardon birader.','Eyvah, görmedim.'],ezildi:['Ah be! Dizim gitti.'],vurma_aci:['Of! İyi vurdun ha.','Ah!'],kavga:['Gel bakalım, raconu göstereyim.','Sen istedin bunu.'],kavga_iyi:['Racon böyle kesilir.','Hadi, evine git artık.'],araba_carp:['Olmaz böyle.','Uno\'nun canını yaktık ya!','Eyvah, kaporta gitti.'],yorgun:['Nefesim kesildi, bir dur.','Biraz dinlenmem lazım.'],aclik:['Çok acıktım.','Karnım zil çalıyor, bir şeyler yiyeyim.'],susuz:['Dilim damağım kurudu. Çok susadım.','Dilim damağım kurudu, su lazım.'],uyku:['Gözlerim kapanıyor, eve geçsem iyi olur.'],kirli:['Bir duş alsam iyi olacak.'],begeni:['İşte bu be!','Oh, ellerine sağlık.','Cuk oturdu, tam benlik.'],icti:['Oh be, buz gibi.','Hayat geldi.'],yedi:['Ellerine sağlık, doydum.'],balik:['Rastgele! Geldi koca oğlan.'],benzin:['Depo dibi gördü, petrole uğrayalım.'],polis:['Eyvah, siren!','Arkada polis var, basalım gaza.'],tuvalet:['Oh, rahatladım.'],tepki:['Hayırdır?','Eyvallah.']},
 gokce:{carpma:['Pardon, görmedim.','Ay, kusura bakmayın.'],ezildi:['Ah, ayağım!'],vurma_aci:['Ah! Ne yapıyorsun sen?'],kavga:['Yanlış kişiye çattın.','Hadi, gel de görelim.'],kavga_iyi:['Bir daha düşün istersen.'],araba_carp:['Eyvah, arabaya yazık oldu.'],yorgun:['Bir soluklanayım.'],aclik:['Acıktım, bir şeyler yesem iyi olur.'],susuz:['Çok susadım.'],uyku:['Uykum geldi, eve dönsem mi?'],kirli:['Güzel bir duş şart oldu.'],begeni:['Çok yakıştı, bayıldım.','Harika oldu bu!'],icti:['Oh, serinledim.'],yedi:['Çok lezzetliydi.'],balik:['Tuttum, gerçekten tuttum!'],benzin:['Yakıt bitiyor, petrol nerede?'],polis:['Siren mi o? Hadi, hızlı!'],tuvalet:['Oh, rahatladım.'],tepki:['Efendim?','Buradayım.']},
 ramazan:{tepki:['Oğlum, babana mı el kaldırıyorsun?','Dur evladım, dur, ayıptır.']},sevda:{tepki:['Aa, üstüme iyilik sağlık! Terlik geliyor bak!','Oğlum, yavaş, kemiklerim kırıldı.']},berkay:{tepki:['Kardeşim ne yapıyorsun, sazı kıracaksın!','Şakaysa komik değil Can.']},hasan:{tepki:['Dur be, hamur elimde kaldı!']},yusuf:{tepki:['Yeğenim, ben yaşlı adamım, etme.']},pompaci:{tepki:['Abi yapma, burada benzin var!']},bakkal:{tepki:['Veresiyeni sildirmem bak!']},tilki:{tepki:['Bunun hesabını ödersin Arslan.'],kavga:['Bozkır benim, sen misafirsin!','Doğan\'ıma el süren pişman olur.'],vurma_aci:['Ah! Bu seferlik saydırdım.']},berberali:{tepki:['Aman, elimde ustura var!']},nermin:{tepki:['Ay saçımı bozdun!']},aylin:{tepki:['Kumaşlara dikkat et lütfen!']},nuri:{tepki:['Bak, ben avcıyım, sakinim ama sabrım kısa.']},riza:{tepki:['Güvertede kavga olmaz, denize atarım.']},osman:{tepki:['Delikanlı, burası ada, burada herkes ağır abidir.']},
 cankurtaran:{tepki:['Hey, sakin ol!'],plaj:['Şamandırayı geçme, akıntı var!','Adalara yüzerek gidilmez, geri dön!','Güneş kremi sürmeyi unutmayın!']},garson:{tepki:['Abi tepsi devrilecek!'],selam:['Hoş geldiniz, ne alırdınız?','Çaylar geliyor abi.']},
 polis:{tepki:['Polise mi el kaldırıyorsun sen?'],polis:['Sağa çek, sağa çek!','Araç sahibi, dur!','Ellerini göreyim, ellerini!','Kaçma, etrafın sarıldı!','Teslim ol, zorluk çıkarma!','Ruhsat ve ehliyet lütfen.'],kavga:['Dur, polis!']},
 dj:{radyo:['Bozkır FM\'desiniz. Yol uzun, türkü uzun, çay demli.','Hava durumu: bozkırda açık, Tuz Gölü\'nde pembe. Akşama serinlik var, ceketinizi alın.','Reklam! Taş Fırın\'dan sıcak pide. Yemeyen pişman, yiyen bir daha pişman, niye iki tane almadım diye.']},
 djk:{radyo:['Oyun Havası sıfır altı! Sandalyeleri kenara çekin, misket başlıyor.','Tuz Radyo, gece yolcularına. Farlarınız açık, içiniz ferah olsun.','Reklam! Kuaför Nermin\'de fön bir liraya değil ama lafı güzel. Çarşı içi, berberin yanı.']}
};
// Kişilikler: laf atma olasılığı, kavgaya girme, kaçma, polis arama, sabır (kaç kışkırtmaya dayanır)
export const KIS={sakin:{laf:.08,kavga:.15,kacis:.45,polis:.4,sabir:4,w:4},sinirli:{laf:.3,kavga:.85,kacis:.05,polis:.1,sabir:1.5,w:2.5},sakaci:{laf:.5,kavga:.35,kacis:.35,polis:.3,sabir:3,w:2.5},korkak:{laf:.03,kavga:.03,kacis:.9,polis:.6,sabir:2,w:2}};
export const kisilik=(r=Math.random())=>{const K=Object.entries(KIS),t=K.reduce((a,[,v])=>a+v.w,0);r*=t;for(const[k,v]of K)if((r-=v.w)<0)return k;return'sakin'};
// i. satırı hangi genel sesler söyler (gen.py aynı işlevi kullanır): biri erkek, biri kadın; altı satırdan kısa listede sesler sarar
export const bv=(cat,i)=>{const o=hs(cat);return['m'+((i+o)%6+1),'f'+((i+o)%3+2)]};
const last={};
// Satır seç: sese uygun kayıtlı satırlar öncelikli, art arda aynı satırdan kaçınır
export function bark(cat,voice,kis){let L=OZEL[voice]?.[cat],r=1;if(!L){const B=BARK[cat];if(!B)L=OZEL[voice]?.tepki||BARK.selam;else if(/^[mf]\d$/.test(voice)){L=B.filter((_,i)=>bv(cat,i).includes(voice));if(!L.length)L=B}else L=OZEL[voice]?.tepki||B}
  const k=cat+voice;let i=Math.random()*L.length|0;if(L.length>1&&L[i]==last[k])i=(i+1)%L.length;last[k]=L[i];return{text:L[i],key:cat,rate:kis=='sinirli'?1.05:kis=='sakin'?.97:1}}
// Üreticinin okuyacağı tam liste
export function all(){const o=[];for(const[c,L]of Object.entries(BARK))L.forEach((t,i)=>{for(const v of bv(c,i))o.push([v,t,c])});for(const[v,C]of Object.entries(OZEL))for(const[c,L]of Object.entries(C))for(const t of L)o.push([v,t,c]);return o}
