// Konuşma aklı. 1) İki kişinin kendi arasındaki sohbeti: baştan sona aynı konuyu konuşan hazır konuşmalar (yere, havaya, saate göre).
// 2) Oyuncu Ayarlar'dan kendi Gemini anahtarını bağlarsa herkes canlı yapay zekâyla konuşur. Anahtar yalnız o telefonun yerel deposunda durur, kayda ve siteye girmez.
import {PL} from './world.js';import {KIM} from './sohbet.js';
let G,C;const R=Math.random,$=i=>document.getElementById(i),DEPO='bozkirZeka',URL_='https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',MODEL='gemini-3.5-flash-lite';
const kis=()=>(G.karK||0)>.35,yag=()=>!kis()&&G.sky.rain>.35,sa=()=>G.sky.hour,koyde=()=>!G.room&&G.P.z>380&&G.P.x<260,sahilde=()=>!G.room&&G.P.x>300&&G.P.z<-250;
const her=()=>true,sabah=()=>sa()>=5&&sa()<11,gunduz=()=>sa()>=11&&sa()<17.5,aksam=()=>sa()>=17.5&&sa()<22,gece=()=>sa()>=22||sa()<5,kent=()=>!koyde()&&!sahilde();
// ---------- iki kişilik konuşmalar: satırlar sırayla A, B, A, B… ----------
const IKI=[
[her,[
 ['Seninki üniversiteyi kazandı mı?','Kazandı, Konya. Ziraat okuyacak.','E güzel, tarlayı da sana öğretir artık.','Ben de ona traktörü öğreteceğim, ödeşiriz.'],
 ['Dün akşam sizin evde ışıklar geç söndü.','Kayınvalide geldi, laf lafı açtı.','Kaç gün kalacakmış?','Bavulu büyük, ben de onu soramıyorum.'],
 ['Buzdolabı yine ses yapıyor.','Altına karton koydun mu?','Koydum, şimdi daha kalın ses yapıyor.','O zaman usta çağır artık.'],
 ['Cumartesi düğüne geliyor musunuz?','Geliyoruz ama ne takacağımızı bilemedik.','Çeyrek takın, geçin.','Çeyreğin fiyatına bakmadın herhalde sen.'],
 ['Senin diz nasıl oldu?','Doktor Can baktı, yürü dedi.','Yürüyor musun peki?','İşte fırına kadar. Dönüşte simit yiyorum, o da tedavi.'],
 ['Telefonu düşürdüm, ekran gitti.','Yaptırsan ne tutuyor?','Yenisinin yarısı.','Kırık kullan o zaman, herkesinki kırık zaten.'],
 ['Elektrik faturası geldi mi size?','Geldi, masanın üstünde duruyor.','Ödemedin mi?','Önce bir alışayım dedim.'],
 ['Komşunun oğlu askerden dönmüş.','Kilo vermiş mi?','Vermiş, annesi üç günde geri aldırmış.','Anneler öyledir.'],
 ['Bu dolmuş kaçta gelir?','Tarifeye göre on dakika önce geldi.','E yok ortada.','İşte tarife dolmuşu bilmiyor.'],
 ['Saçını mı kestirdin sen?','Berber Ali kesti. Kısa olsun dedim.','O da sözünü tutmuş.','Fazla bile tutmuş.'],
 ['Kızın nasıl, işe alıştı mı?','Alıştı. Ankara\'da her gün iki saat yoldaymış.','Burada iki saatte bütün akrabayı gezersin.','Ben de onu dedim, gülüyor.'],
 ['Rüzgâr gülleri bu aralar iyi dönüyor.','Can Bey\'in onlar. Doktorun.','Öyle mi? Hayırlı olsun.','Petrolün yanına da yönetim yeri açtı.'],
 ['Gözlüğümü bulamıyorum sabahtan beri.','Başında duruyor.','E söylesene.','Arıyorsun sandım ben de, bakınıyordun.'],
 ['Ehliyeti aldın mı sonunda?','Üçüncüde aldım.','Park nasıl?','Park etmiyorum, açık yer bulana kadar gidiyorum.'],
 ['Yeni komşuya hoş geldine gittiniz mi?','Börek yaptık, akşama gideceğiz.','Biz de gelelim, kalabalık olsun.','Gelin. Böreğin birini çay getirene ayırdım.'],
 ['Televizyonu salondan kaldırdık.','Ne yapıyorsunuz akşamları?','İlk gün sustuk. Sonra alıştık, konuşuyoruz.','Bizde olsa iki gün dayanmaz.'],
 ['Bizim kedi yine kayıp.','Kasabın önüne baktın mı?','Baktım, orada yatıyor. Kasap mama alma artık diyor.','Kedi ikinci evini bulmuş.'],
 ['Ben bu sabah yürüyüşe başladım.','Kaç kilometre?','Parka kadar.','Park senin evin karşısı.','Başlangıç dedim ya.'],
 ['Şu yeni köprü yolunu gördün mü?','Gördüm, asfalt tertemiz.','Bizimki ilk gün lastiği değiştirdi, hak etsin diye.','Yol bulunca insan özeniyor tabii.'],
 ['Annen iyi mi, duydum hastaneye gitmiş.','Tansiyon. Leyla Hemşire ilgilendi, sağ olsun.','Geçmiş olsun. Akşam çorba getireyim.','Getir de hatırını sormuş olursun, seviyor seni.']]],
[sabah,[
 ['Günaydın, erkencisin.','Ekmek bitmeden alayım dedim.','Hasan Usta ikinci fırını çıkarıyor, acele etme.','O zaman sıcağını bekleyeyim.'],
 ['Kahvaltı yaptın mı?','Çay içtim.','O kahvaltı değil ki.','Yanında düşündüm.'],
 ['Çocuğu okula bıraktın mı?','Bıraktım. Çantayı evde unutmuş.','Kemal Hoca kızmaz ona.','Kızmaz da ben yolu iki kere yürüdüm.']]],
[()=>gunduz()&&!kis()&&!yag(),[
 ['Bu sıcakta nereye?','Bankaya. Serin orası.','İşin var mı bankada?','Yok. Serin dedim ya.'],
 ['Bir ayran içelim mi?','Köpüklüsünden olursa.','Gölgeli masa da bulursak tamam.','Yürü o zaman, dolmadan gidelim.'],
 ['Klimayı taktırdınız mı?','Taktırdık, şimdi bütün apartman bizde.','Kalabalık olmuyor mu?','Oluyor, yine ısınıyoruz.']]],
[aksam,[
 ['Yemekte ne var?','Kuru fasulye, pilav.','Turşu da var mı?','Var. Sen gel, tabağın hazır.'],
 ['İş bitti mi bugün?','Bitti ama ben de bittim.','Eve geç, ayağını uzat.','Önce çocukla top oynayacağım, söz verdim.'],
 ['Maç kaçta başlıyor?','Dokuzda. Kahve dolar, erken gidelim.','Çekirdek bende.','Çay da bende o zaman.'],
 ['Gün batımına bak, kıpkırmızı.','Tuz Gölü tarafı şimdi daha güzeldir.','Hafta sonu çocukları götürelim.','Olur, terlik unutmayın ama, tuz ayak yakıyor.']]],
[gece,[
 ['Bu saatte ne yapıyorsun dışarıda?','Uyku tutmadı, hava alayım dedim.','Kahveyi geç içiyorsun sen.','Yedide içtim. Ama üç tane.'],
 ['Yıldızlar ne parlak bu gece.','Ankara\'da görünmüyor bunlar.','Orada da var da bakan yok.','Doğru, başlar hep aşağıda.'],
 ['Geç oldu, ben eve geçiyorum.','Yengeye selam söyle.','Uyumuştur şimdi.','O zaman sabah söyle, kapıyı da yavaş kapat.']]],
[yag,[
 ['Çamaşırı topladın mı?','Toplayamadım, bir daha yıkandı.','Durulamaya gerek kalmadı.','Bulut kokuyor hepsi.'],
 ['Tarla bu yağmuru bekliyordu.','İki gün daha yağsa buğday kendine gelir.','Çok yağarsa da yatırır.','Çiftçiye hava beğendirmek zor.'],
 ['Şemsiyen kırılmış senin.','Rüzgârda ters döndü.','Gel, benimkine gir.','Dolmuşa kadar yeter, sağ ol.']]],
[kis,[
 ['Soba yandı mı sizde?','Yandı ama borusu tütüyor.','Temizlettin mi baca ağzını?','Yarın Halil gelecek, bu gece kombiliye misafirim.'],
 ['Kapının önünü kürüdün mü?','Kürüdüm, arkamdan yine yağdı.','Tuz dök.','Tuz Gölü\'nün yanında tuz bitti diyorlar, inanır mısın?'],
 ['Zincir taktın mı arabaya?','Taktım, bir saat sürdü.','Alışınca on dakika.','Alışana kadar bahar gelir.'],
 ['Çocuklar kardan adam yapmış.','Benim atkıyı takmışlar boynuna.','Yakışmış ama.','Bana o kadar yakışmıyordu, sesimi çıkarmadım.']]],
[koyde,[
 ['Sarıkız doğurdu mu?','Doğurdu, dişi buzağı.','Gözün aydın. Adını ne koydun?','Torun koydu: Pamuk. Kahverengi hayvan.'],
 ['Su sırası bu gece kimde?','Bende, on ikiden sonra.','Ben de üçte alacağım, sen kapatınca haber et.','Uyumazsam ararım.'],
 ['Traktörün sesi değişmiş.','Mazot filtresi. Söktüm, temizledim.','Değiştir onu, temizlemekle olmaz.','Pazartesi ilçeye iniyorum, alırım.'],
 ['Muhtar yol için dilekçe yazmış.','Ramazan Muhtar takip eder, bırakmaz.','Kışa kalmasın da.','İki araba çakıl bile görse yeter şu köşeye.'],
 ['Mercimek nasıl bu sene?','Boyu kısa ama tanesi dolu.','Biçer bulabildin mi?','Yusuf\'unki perşembe boşmuş, onunla konuştum.'],
 ['Tavuklar yumurtayı kesti.','Yem mi değiştirdin?','Yok, tilki dadandı, korkuyorlar.','Kümesin altına tel göm, yoksa yine gelir.'],
 ['Torunlar geldi mi şehirden?','Geldi, ilk iş eşeğe bindiler.','Ağlayan oldu mu?','İnerken ağladılar.'],
 ['Elif Nine\'nin yufkasından yedin mi?','Yedim, üç tane.','Bize de ayırmış mıdır?','Git sor, aç çevirmez kimseyi.']]],
[sahilde,[
 ['Su nasıl bugün?','İlk girişte soğuk, sonra bırakmıyor.','Sen gir, ben buradan bakayım.','Bir saattir bakıyorsun zaten.'],
 ['Kremi sürdün mü?','Sürdüm, sırtıma yetişemedim.','Yarın sırtını sorarım sana.','Gölgeye geçiyorum, tamam.'],
 ['Rıza Kaptan tura çıkıyormuş.','Adaya kadar mı?','Adaya. Çay da varmış teknede.','Çay varsa ben de geliyorum.']]]];
// ---------- tek cümleler: yanından geçen oyuncuya ----------
const TEK={selam:[[her,['Selam, kolay gelsin.','Merhaba, nasılsın?','Selamün aleyküm.','İyi günler.']],[sabah,['Günaydın.','Hayırlı sabahlar.']],[aksam,['İyi akşamlar.','Hayırlı akşamlar.']],[gece,['İyi geceler, geç kalmışsın.']]],
 selamCan:['Selam doktor bey, kolay gelsin.','Merhaba Can, annene selam söyle.','Nöbet var mı bugün doktor?','Doktor bey, verdiğin ilaç iyi geldi, sağ ol.','Hoş geldin Can.','Can, babanı gördüm demin, seni sordu.'],
 laf:[[her,['Anahtarı aldım mı ben? Aldım, cebimde.','Ekmek, yumurta, bir de… neyse, yolda gelir aklıma.','Şu işi de halledersem bugün tamam.','Ayakkabı vurdu, eve kadar dayan artık.','Yarın pazara gitmem lazım.','Telefonun şarjı yüzde dört. Eve yetişir inşallah.','Acele etme, yetişirsin. Yetişemezsin de, neyse.']],[sabah,['Bir çay içmeden ayılamıyorum.']],[aksam,['Eve gidip ayağımı uzatayım artık.']],[koyde,['Su açık mı kaldı acaba tarlada?','Hayvanların yemini vermeden oturmak yok.']]]};
const hazir=L=>L.flatMap(([f,a])=>f()?a:[]),seç=(k,L)=>G.muhabbet?.taze(k,L)??L[R()*L.length|0];
export const tek=(p,c)=>{if(c=='selam'){if(G.P.id=='can'&&R()<.5)return seç('zSc',TEK.selamCan);return seç('zS',hazir(TEK.selam))}return c=='laf'?seç('zL',hazir(TEK.laf)):null};
const gorulen=[];let ikT=0;
// iki yayanın sohbeti; canlı bağlantı varsa arada bir o anın havasına, yerine göre yenisi yazılır
export function ikili(a,b){const oz=IKI.filter(q=>q[0]!==her&&q[0]()).flatMap(q=>q[1]),L=[...oz,...oz,...IKI[0][1]];let u=L.filter(q=>!gorulen.includes(q));if(!u.length){gorulen.length=0;u=L}const s=u[R()*u.length|0];gorulen.push(s);const o={L:s};if(acik()&&performance.now()>ikT&&a.dist<20){ikT=performance.now()+9e4;canliIkili(a,b).then(x=>{if(x&&!o.basladi)o.L=x}).catch(()=>{})}return o}
// ---------- canlı bağlantı ----------
let key='',bekle=0,gunluk=null;const oku=()=>{try{key=localStorage.getItem(DEPO)||''}catch{key=''}};
export const acik=()=>!!key&&Date.now()>bekle&&navigator.onLine!==false;
const KOTU=/\b(sik\w*|amk|aq|orospu\w*|piç\w*|yarra\w*|göt\w*|ibne\w*|kahpe\w*)\b/i;
export async function iste(ist,mes,{n=220,sure=9000,k=key}={}){const ac=new AbortController,z=setTimeout(()=>ac.abort(),sure);try{const r=await fetch(URL_,{method:'POST',signal:ac.signal,headers:{'content-type':'application/json',authorization:'Bearer '+k},body:JSON.stringify({model:MODEL,max_tokens:n,temperature:.95,messages:[{role:'system',content:ist},...mes]})});if(!r.ok){if(r.status==429)bekle=Date.now()+6e4;else if(r.status==400||r.status==401||r.status==403)bekle=Date.now()+6e5;throw Object.assign(new Error('durum '+r.status),{durum:r.status})}const t=(await r.json()).choices?.[0]?.message?.content||'';if(!t||KOTU.test(t))throw new Error('boş');return t}finally{clearTimeout(z)}}
const json=t=>JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)),kirp=(t,n=150)=>String(t||'').replace(/\*[^*]*\*|^["“]|["”]$/g,'').trim().slice(0,n);
// Bozsap da aynı bağlantıyı kullanır
export const vekil=()=>acik()?async g=>({text:await iste('Yalnız istenen JSON\'u yaz.',[{role:'user',content:g}],{n:320,sure:15000})}):null;
function yer(){if(G.room)return({hastane:'hastanenin içi',kahve:'kıraathane',can:'Can\'ın ailesinin evi',ev4:'Can\'ın villası',ruzgar:'rüzgâr santrali yönetim merkezi',pavyon:'müzikli gece salonu'})[G.room.k]||G.room.d?.n||'bir bina içi';let b=null,d=1e9;for(const q of Object.values(PL)){const e=Math.hypot(q.x-G.P.x,q.z-G.P.z);if(e<d){d=e;b=q}}return d<90?b.n+' yakını':koyde()?'Gülhüyük köyü':'bozkır, açık arazi'}
const durum=()=>{const h=sa();return`Saat ${String(h|0).padStart(2,'0')}:${String(h%1*60|0).padStart(2,'0')}, hava ${kis()?'karlı, soğuk':yag()?'yağmurlu':G.sky.cloud>.6?'kapalı':'açık'}, yer: ${yer()}.`};
const KURAL='Türkçe, günlük ve doğal konuş; gerçek bir Anadolu kasabalısı gibi. Söylenene doğrudan karşılık ver, konudan kopma, atasözü, deyim, kalıp laf ve zorlama şaka kullanma, kendini tekrar etme. Oyun olduğunu, yapay zekâ olduğunu söyleme. Oyunda bir iş yapacağına, para ya da eşya vereceğine söz verme. Küfür, cinsellik, nefret, siyaset, gerçek kişi ve suç tarifi yok; öyle bir şey gelirse kibarca konuyu değiştir.';
async function canliIkili(a,b){const k=p=>p.name||({ciftci:'çiftçi',esnaf:'esnaf'})[p.k]||(p.fem?'mahalleli kadın':'mahalleli erkek'),t=await iste('Bozkırdaki küçük bir ilçede yolda karşılaşan iki kişinin kısa sohbetini yaz. '+KURAL,[{role:'user',content:`${durum()} A: ${k(a)}. B: ${k(b)}. Tek bir gündelik konu, 4 ile 6 satır, A ile başlar sırayla gider, her satır en çok 70 karakter. Yalnız şu JSON: {"l":["A satırı","B satırı"]}`}],{n:300});const l=json(t).l;return Array.isArray(l)&&l.length>2?l.slice(0,6).map(q=>kirp(q,90)):null}
const cocukMu=n=>/çocuk|öğrenci|Umay|Eymen|Çınar/i.test(n.name||'')||/umay|eymen|cinar/.test(n.k||'')||n.evre!=null||(n.rig?.root?.scale?.y||1)<.86;
const ADK={sevda:'Sevda',ramazan:'Ramazan',berkay:'Berkay',gokce:'Gökçe',alev:'Alev',leyla:'Leyla',kemal:'Kemal',osman:'Osman',hasan:'Fırıncı Hasan',yusuf:'Çiftçi Yusuf',pompaci:'Murat Usta, petrolde çalışır',bakkal:'Bakkal Nuri'};
const EK={Ramazan:'Ramazan, Can\'ın babası, köy muhtarı; ciddi ama içten, "oğlum" der.','Elif Nine':'Elif Nine, Can\'ın babaannesi; yaşlı, sevecen, "kuzum" der, yufka açar.',Alev:null};
function kimlik(n,ad){const k=n.k in KIM?n.k:Object.keys(KIM).find(q=>ad.toLocaleLowerCase('tr').split(' ').some(w=>w.replace(/ö/g,'o').replace(/ç/g,'c')==q));const h=G.muhabbet?.hal?.();if(/Alev/.test(ad))return'Alev, hemşire, kızları Umay; Can\'ın '+({evli:'eşi, mutlu bir evlilikleri var',nis:'nişanlısı, düğün yakın',sev:'yeniden sevdiği kişi, ağırdan alıyorlar'}[h]||'eski eşi, araları mesafeli ama saygılı')+'.';if(EK[ad])return EK[ad];if(k)return KIM[k];const or=(n.sohbet||[]).slice(0,3).map(q=>q.split('|')[0]).join(' / ');return`${ad}, ${n.meslek||(n.fem?'kadın':'erkek')+', ilçe halkından'}. ${n.kis=='sinirli'?'Biraz aksi.':n.kis=='sakaci'?'Şakacı.':n.kis=='korkak'?'Çekingen.':'Sakin.'}${or?' Ağzından çıkabilecek sözlere örnek: '+or:''}`}
const hafiza=new WeakMap();let AKTIF=null;
export const konusur=n=>acik()&&!cocukMu(n)&&!(G.wanted>0);
// canlı sohbet: o konuşur, oyuncu hazır cevaplardan seçer ya da kendi yazar
export function konus(n){const ad=n.name||ADK[n.k]?.split(',')[0]||(n.fem?'Mahalleli':'Hemşeri'),can=G.P.id=='can',ben=can?'Can':'Gökçe',H=hafiza.get(n)||[],o={canli:1},l=[[ad,'…']],S={n,o,no:0};hafiza.set(n,H);AKTIF=S;
  const ist=`Bir oyun karakterisin ve yüz yüze konuşuyorsun. Sen: ${kimlik(n,ADK[n.k]||ad)}\nKarşındaki: ${can?'Can Arslan, 30 yaşında, ilçe hastanesinde doktor, muhtar Ramazan\'ın oğlu, rüzgâr santralinin sahibi, eski bir Uno\'su var.':'Gökçe, 27 yaşında, ilçenin muhabiri, Can\'ın arkadaşı.'}\n${durum()}\n${KURAL} ${/Alev/.test(ad)?'':'Karşındakiyle romantik konuşma yok. '}En çok iki kısa cümle söyle (toplam 130 karakter). Ardından karşındakinin sana verebileceği, söylediğine uyan, birbirinden farklı üç kısa cevap öner (her biri en çok 45 karakter, onun ağzından).\nYalnız şu JSON: {"s":"senin sözün","c":["cevap","cevap","cevap"]}`;
  const yaz=(k,t)=>{l.push([k,t]);G.dlgIleri()},bitir=()=>{if(AKTIF===S)AKTIF=null;kapat()};
  const al=async()=>{const no=++S.no,t0=performance.now();secenek(null,1);let j=null;try{j=json(await iste(ist,H.slice(-12)))}catch(e){}if(AKTIF!==S||no!=S.no)return;const s=kirp(j?.s,190);if(!s){o.canli=0;const y=l.length<2?G.muhabbet?.konus(n):null;l.push(...(y||[[ad,'Kusura bakma, dalmışım. Sonra konuşalım, olur mu?']]));bitir();G.dlgIleri();return}
    H.push({role:'assistant',content:JSON.stringify({s,c:j.c||[]})});const ara=l.length>1?Math.max(0,1100-(performance.now()-t0)):0;setTimeout(()=>{if(AKTIF!==S||no!=S.no)return;yaz(ad,s);secenek((j.c||[]).map(q=>kirp(q,60)).filter(Boolean).slice(0,3))},ara)};
  S.de=t=>{t=kirp(t,140);if(!t)return;H.push({role:'user',content:t});yaz(ben,t);al()};S.veda=()=>{S.no++;const t='Hadi görüşürüz.';H.push({role:'user',content:t});o.canli=0;yaz(ben,t);bitir()};
  H.push({role:'user',content:H.length?'(Yeniden yanına geldi. Öncekini hatırla, baştan tanışma.)':'(Yanına geldi, selam verdi. Sen konuşmaya başla.)'});n.up=n.sit?0:1;G.dialog(l,n,bitir,o);al()}
function kapat(){const e=$('zk');if(e){e.hidden=true;e.querySelector('input')?.blur()}document.body.classList.remove('zkac');const y=$('who').parentElement;y.style.bottom=''}
function secenek(c,bek){let e=$('zk');if(!e){e=document.createElement('div');e.id='zk';e.addEventListener('pointerdown',q=>q.stopPropagation());$('talk').append(e)}e.hidden=false;document.body.classList.add('zkac');e.replaceChildren();const b=(t,f,s='')=>{const q=document.createElement('button');q.type='button';q.textContent=t;q.className=s;q.onclick=f;return q},S=AKTIF;if(!S)return kapat();
  const r=document.createElement('div');r.className='zs';if(bek)r.append(Object.assign(document.createElement('span'),{textContent:'düşünüyor…'}));else for(const t of c||[])r.append(b(t,()=>S.de(t)));e.append(r);
  const f=document.createElement('form'),i=document.createElement('input'),g=b('Söyle',null);g.type='submit';i.type='text';i.maxLength=140;i.placeholder='Kendin yaz';i.setAttribute('aria-label','Ne diyeceksin');i.autocomplete='off';i.disabled=!!bek;g.disabled=!!bek;i.addEventListener('keydown',q=>q.stopPropagation());f.onsubmit=q=>{q.preventDefault();const t=i.value.trim();if(t){i.blur();S.de(t)}};f.append(i,g,b('Görüşürüz',()=>S.veda(),'zv'));e.append(f);const y=$('who').parentElement;y.style.bottom=e.offsetHeight+20+'px'}
// ---------- ayarlar ----------
function ayar(){const d=$('zkD'),i=$('zkK'),b=$('zkB'),s=$('zkS');if(!d)return;const goster=()=>{d.textContent=key?'Bağlı. Yetişkin karakterler canlı konuşuyor.':'Bağlı değil. Herkes hazır konuşmaları kullanıyor.';b.textContent=key?'Yenile':'Bağla';s.hidden=!key;i.value='';i.placeholder=key?'Anahtar kayıtlı':'Gemini anahtarını yapıştır'};goster();
  b.onclick=async()=>{const k=i.value.trim()||key;if(!/^[\w.-]{20,}$/.test(k)){d.textContent='Anahtar eksik görünüyor. Kopyalayıp yeniden yapıştır.';return}b.disabled=true;d.textContent='Deneniyor…';try{bekle=0;await iste('Kısa cevap ver.',[{role:'user',content:'Selam de.'}],{n:30,sure:12000,k});key=k;bekle=0;let y=1;try{localStorage.setItem(DEPO,k)}catch{y=0}goster();if(!y)d.textContent='Bağlandı ama telefon saklamadı; sayfa kapanınca yeniden gerekir.'}catch(e){const q=e.durum;if(!key)bekle=0;d.textContent=q==429?'Google\'ın kullanım sınırı doldu. Biraz sonra dene.':q?'Google bu anahtarı kabul etmedi. Doğru kopyaladığından emin ol.':'Bağlanılamadı. İnterneti kontrol et, yeniden dene.'}finally{b.disabled=false}};
  s.onclick=()=>{key='';bekle=0;try{localStorage.removeItem(DEPO)}catch{}goster()}}
export function initZeka(g,c){G=g;C=c;oku();g.zeka={ikili,tek,konus,konusur,acik};ayar()}
