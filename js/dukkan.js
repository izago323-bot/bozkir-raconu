// Çarşı: her dükkânın kendi adı, vitrini, tentesi ve kapı önü eşyası
import {YENITUR} from './kocgd.js';export {YENITUR};import * as T from 'three';import {canvasTex,patch,rng} from './util.js';
const TUR={
 firin:['#8c2f1c','#ffe9c4','sıcak ekmek, simit, poğaça',['ÖZ BOZKIR UNLU MAMUL','KARADENİZ EKMEK']],
 market:['#17365c','#ffffff','gıda, içecek, temizlik',['BOZKIR MARKET','BAKKAL NURİ','GÜVEN MARKET','HALK BAKKALİYESİ']],
 manav:['#2f6b2a','#fff6cf','günlük meyve sebze',['MANAV CEMAL','YAYLA MEYVE SEBZE']],
 kuruyemis:['#6b3f1a','#ffe0a0','çerez, lokum, kahve',['KURUYEMİŞ DÜNYASI','LOKUM KONAĞI','AKTAR BAHARAT']],
 lokanta:['#a31621','#fff3d8','sıcak yemek, ayran',['KÖFTECİ BEKİR','BOZKIR LOKANTASI','ÇORBACI SADIK','DÖNERCİ VELİ','PİDE SALONU','KEBAPÇI HALİL USTA']],
 pastane:['#f3d3da','#7a2038','yaş pasta, baklava, dondurma',['MERKEZ PASTANESİ','GÜL PASTANESİ','DONDURMACI YAŞAR']],
 berber:['#f2f2f2','#17365c','saç, sakal, ustura',['YILDIZ ERKEK KUAFÖRÜ','BERBER SÜLEYMAN']],
 kuafor:['#5a2a5e','#ffe0f2','kesim, fön, gelin başı',['BAYAN KUAFÖRÜ','SAÇ TASARIM NURAY']],
 giyim:['#1c1c20','#f4e6c8','kadın, erkek, çocuk',['GİYİM DÜNYASI','ŞIK BUTİK','BEYEFENDİ GİYİM']],
 av:['#3d4a28','#f0e6c0','av, olta, kamp',['AV BAYİİ']],
 kasap:['#ffffff','#b0141f','günlük kesim dana, kuzu',['KASAP HASAN','ÖZ KASAP']],
 eczane:['#ffffff','#c8171e','nöbet listesi kapıda',['MERKEZ ECZANESİ','ŞİFA ECZANESİ','HAYAT ECZANESİ']],
 kirtasiye:['#e8b52c','#23150a','kitap, defter, fotokopi',['OKUL KIRTASİYE','BİLGE KİTABEVİ','FOTO BOZKIR']],
 kuyum:['#14110c','#f0c75a','altın, gümüş, saat',['GÜMÜŞ KUYUMCU','ALTIN KUYUM','SAATÇİ REMZİ']],
 telefon:['#1f6fb8','#ffffff','telefon, bilgisayar, tamir',['TEKNİK SERVİS','CEP DÜNYASI']],
 ofis:['#e9e4d8','#28503d','randevu alınız',['EMLAK OFİSİ','ZİRAAT ODASI','AVUKATLIK BÜROSU','SİGORTA ACENTESİ','SÜRÜCÜ KURSU','SEYAHAT ACENTESİ','DİŞ KLİNİĞİ','VETERİNER','MUHASEBE BÜROSU','PTT']],
 gozluk:['#2a8a8a','#ffffff','numaralı, güneş',['GÖZLÜKÇÜ','NET OPTİK']],
 kumas:['#7a2f4a','#fff0dc','perde, yorgan, çeyiz',['YORGANCI','PERDE DÜNYASI','HALI SARAYI','TERZİ HÜSEYİN','KURU TEMİZLEME']],
 cicek:['#e3efdc','#2f6b2a','buket, saksı, çelenk',['PAPATYA ÇİÇEKÇİLİK','GELİNCİK ÇİÇEK']],
 ayakkabi:['#4a3324','#ffe9c4','ayakkabı, çanta, tamir',['AYAKKABI DÜNYASI','KUNDURACI İSMAİL']],
 hirdavat:['#d96a1a','#1a120a','boya, vida, el aleti',['HIRDAVATÇI NURİ','NALBUR OSMAN','ELEKTRİKÇİ']],
 beyaz:['#22485e','#ffffff','taksit imkânı',['BEYAZ EŞYA','MOBİLYA GALERİSİ','ZÜCCACİYE','AVİZE DÜNYASI']],
 oyuncak:['#2f86b8','#fff06a','oyuncak, bisiklet',['OYUNCAKÇI','BİSİKLETÇİ']],
 cay:['#5a3a1c','#ffe6b0','demli çay, tost',['ÇAY OCAĞI','KAHVECİ DURSUN']]};
const KEYS=Object.keys(TUR),YERI={'TAŞ FIRIN':'firin','BERBER ALİ':'berber','KARAKOL':'ofis','KIRAATHANE':'cay','ÇARŞI KIRAATHANESİ':'cay','BOZKIR BANK':'ofis'};
export const tur=n=>YERI[n]||YENITUR[n]||KEYS.find(k=>TUR[k][3].includes(n))||'ofis';
export const ADLAR=KEYS.flatMap(k=>TUR[k][3]).filter(n=>n!='PTT');
export const KAPI={firin:'firin',market:'market',lokanta:'lokanta',berber:'berber',kuafor:'kuafor',giyim:'giyim',av:'silah',...Object.fromEntries('manav kuruyemis pastane kasap eczane kirtasiye kuyum telefon ofis gozluk kumas cicek ayakkabi hirdavat beyaz oyuncak cay'.split(' ').map(k=>[k,'dk_'+k]))};
// tabelası türünden ayrılan dükkânlar kendi içine açılır
export const OZEL={'FOTO BOZKIR':'dk_foto','AVİZE DÜNYASI':'dk_avize','MOBİLYA GALERİSİ':'dk_mobilya','ZÜCCACİYE':'dk_zucca','BİSİKLETÇİ':'dk_bisiklet','KURU TEMİZLEME':'dk_temizlik','PERDE DÜNYASI':'dk_perde','HALI SARAYI':'dk_hali','SAATÇİ REMZİ':'dk_saat','ELEKTRİKÇİ':'dk_elektrik','DİŞ KLİNİĞİ':'dk_dis','VETERİNER':'dk_vet','PTT':'dk_ptt','SÜRÜCÜ KURSU':'dk_kurs','AVUKATLIK BÜROSU':'dk_avukat','SEYAHAT ACENTESİ':'dk_seyahat'};
export const renk=n=>{const t=TUR[tur(n)];return[t[0],t[1],t[2]]};
const r2=rng(4211);
// ad destesi: her ad bir kez kullanılır, bitince zemin kat konut olur
const deste=(()=>{const a=[...ADLAR];for(let i=a.length-1;i>0;i--){const j=r2()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
  // iki komşu aynı türden olmasın
  for(let i=1;i<a.length;i++)if(tur(a[i])==tur(a[i-1])){const j=a.findIndex((n,k)=>k>i+1&&tur(n)!=tur(a[i])&&tur(n)!=tur(a[i-1]));if(j>0)[a[i],a[j]]=[a[j],a[i]]}return a})();
let sira=0;export const yeniAd=(kalan)=>{if(sira>=deste.length||r2()<Math.max(0,1-(deste.length-sira)/Math.max(1,kalan)))return null;return deste[sira++]};
// ---------- vitrin çizimleri ----------
const O={ekmek(g,x,y,s){g.fillStyle='#c98a3c';g.beginPath();g.ellipse(x,y,s*.62,s*.3,-.15,0,7);g.fill();g.strokeStyle='#f0cf8a';g.lineWidth=s*.07;for(const d of[-.25,0,.25]){g.beginPath();g.moveTo(x+s*(d-.08),y+s*.16);g.lineTo(x+s*(d+.1),y-s*.18);g.stroke()}},
 kutu(g,x,y,s,c){g.fillStyle=c;g.fillRect(x-s*.32,y-s*.48,s*.64,s*.96);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x-s*.32,y-s*.2,s*.64,s*.3)},
 sise(g,x,y,s,c){g.fillStyle=c;g.fillRect(x-s*.2,y-s*.15,s*.4,s*.65);g.fillRect(x-s*.08,y-s*.5,s*.16,s*.4);g.fillStyle='#fff';g.fillRect(x-s*.2,y+s*.05,s*.4,s*.22)},
 meyve(g,x,y,s,c){for(const[a,b]of[[-.28,.2],[.28,.2],[0,-.18]]){g.fillStyle=c;g.beginPath();g.arc(x+a*s,y+b*s,s*.28,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x+a*s-s*.09,y+b*s-s*.09,s*.08,0,7);g.fill()}},
 kase(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y-s*.05,s*.46,s*.26,0,Math.PI,0);g.fill();g.fillStyle='#e9dcc0';g.beginPath();g.moveTo(x-s*.5,y);g.lineTo(x+s*.5,y);g.lineTo(x+s*.34,y+s*.42);g.lineTo(x-s*.34,y+s*.42);g.fill()},
 tabak(g,x,y,s,c){g.fillStyle='#fff';g.beginPath();g.ellipse(x,y+s*.1,s*.6,s*.26,0,0,7);g.fill();g.fillStyle=c;for(const d of[-.24,0,.24]){g.beginPath();g.ellipse(x+d*s,y,s*.17,s*.12,0,0,7);g.fill()}},
 pasta(g,x,y,s,c){g.fillStyle='#f6ead8';g.fillRect(x-s*.46,y-s*.02,s*.92,s*.44);g.fillStyle=c;g.fillRect(x-s*.46,y-s*.14,s*.92,s*.2);g.fillStyle='#c81e2c';for(const d of[-.28,0,.28]){g.beginPath();g.arc(x+d*s,y-s*.22,s*.09,0,7);g.fill()}},
 makas(g,x,y,s,c){g.strokeStyle=c;g.lineWidth=s*.09;for(const d of[-1,1]){g.beginPath();g.moveTo(x+d*s*.22,y-s*.48);g.lineTo(x-d*s*.18,y+s*.2);g.stroke();g.beginPath();g.arc(x-d*s*.24,y+s*.34,s*.14,0,7);g.stroke()}},
 gomlek(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x-s*.2,y-s*.45);g.lineTo(x+s*.2,y-s*.45);g.lineTo(x+s*.52,y-s*.2);g.lineTo(x+s*.36,y);g.lineTo(x+s*.27,y-s*.08);g.lineTo(x+s*.27,y+s*.5);g.lineTo(x-s*.27,y+s*.5);g.lineTo(x-s*.27,y-s*.08);g.lineTo(x-s*.36,y);g.lineTo(x-s*.52,y-s*.2);g.fill()},
 cadir(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y-s*.4);g.lineTo(x+s*.55,y+s*.4);g.lineTo(x-s*.55,y+s*.4);g.fill();g.fillStyle='#1a1a14';g.beginPath();g.moveTo(x,y-s*.1);g.lineTo(x+s*.16,y+s*.4);g.lineTo(x-s*.16,y+s*.4);g.fill()},
 et(g,x,y,s){g.fillStyle='#a3202c';g.beginPath();g.ellipse(x,y,s*.3,s*.5,.2,0,7);g.fill();g.fillStyle='#f0dcd0';g.beginPath();g.ellipse(x+s*.08,y+s*.12,s*.09,s*.28,.2,0,7);g.fill();g.fillStyle='#999';g.fillRect(x-s*.02,y-s*.72,s*.05,s*.28)},
 arti(g,x,y,s,c){g.fillStyle=c=='#ffffff'?c:'#c8171e';g.fillRect(x-s*.14,y-s*.45,s*.28,s*.9);g.fillRect(x-s*.45,y-s*.14,s*.9,s*.28)},
 kitap(g,x,y,s,c){g.fillStyle=c;g.fillRect(x-s*.3,y-s*.45,s*.6,s*.9);g.fillStyle='#fff';g.fillRect(x-s*.18,y-s*.28,s*.36,s*.12);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-s*.3,y-s*.45,s*.08,s*.9)},
 yuzuk(g,x,y,s,c){g.strokeStyle=c;g.lineWidth=s*.1;g.beginPath();g.arc(x,y+s*.12,s*.28,0,7);g.stroke();g.fillStyle='#dff4ff';g.beginPath();g.moveTo(x,y-s*.1);g.lineTo(x-s*.2,y-s*.34);g.lineTo(x+s*.2,y-s*.34);g.fill()},
 telefon(g,x,y,s,c){g.fillStyle='#111';g.fillRect(x-s*.26,y-s*.5,s*.52,s);g.fillStyle=c;g.fillRect(x-s*.21,y-s*.42,s*.42,s*.8)},
 dosya(g,x,y,s,c){g.fillStyle='#fff';g.fillRect(x-s*.36,y-s*.48,s*.72,s*.96);g.fillStyle=c;g.fillRect(x-s*.28,y-s*.4,s*.56,s*.34);g.fillStyle='#777';for(let i=0;i<3;i++)g.fillRect(x-s*.28,y+s*(.04+i*.13),s*(.56-i*.12),s*.05)},
 gozluk(g,x,y,s,c){g.strokeStyle='#222';g.fillStyle=c;g.lineWidth=s*.06;for(const d of[-1,1]){g.beginPath();g.arc(x+d*s*.26,y,s*.2,0,7);g.fill();g.stroke()}g.beginPath();g.moveTo(x-s*.06,y);g.lineTo(x+s*.06,y);g.stroke()},
 rulo(g,x,y,s,c){g.fillStyle=c;g.fillRect(x-s*.2,y-s*.5,s*.4,s);g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<4;i++)g.fillRect(x-s*.2,y-s*.4+i*s*.25,s*.4,s*.07)},
 cicek(g,x,y,s,c){g.strokeStyle='#3a7a30';g.lineWidth=s*.07;g.beginPath();g.moveTo(x,y+s*.45);g.lineTo(x,y-s*.1);g.stroke();g.fillStyle=c;for(let i=0;i<6;i++){g.beginPath();g.arc(x+Math.cos(i*1.05)*s*.2,y-s*.2+Math.sin(i*1.05)*s*.2,s*.13,0,7);g.fill()}g.fillStyle='#ffe070';g.beginPath();g.arc(x,y-s*.2,s*.11,0,7);g.fill()},
 ayakkabi(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x-s*.45,y-s*.2);g.lineTo(x-s*.1,y-s*.2);g.lineTo(x+s*.18,y+.02*s);g.quadraticCurveTo(x+s*.5,y+s*.06,x+s*.5,y+s*.22);g.lineTo(x-s*.45,y+s*.22);g.fill();g.fillStyle='#eee';g.fillRect(x-s*.45,y+s*.2,s*.95,s*.08)},
 cekic(g,x,y,s,c){g.save();g.translate(x,y);g.rotate(.6);g.fillStyle='#b98a50';g.fillRect(-s*.06,-s*.3,s*.12,s*.8);g.fillStyle=c;g.fillRect(-s*.3,-s*.48,s*.6,s*.22);g.restore()},
 dolap(g,x,y,s,c){g.fillStyle='#f2f4f5';g.fillRect(x-s*.38,y-s*.5,s*.76,s);g.fillStyle=c;g.beginPath();g.arc(x,y+s*.08,s*.25,0,7);g.fill();g.fillStyle='#9ab';g.fillRect(x-s*.3,y-s*.42,s*.6,s*.12)},
 ayi(g,x,y,s,c){g.fillStyle=c;for(const[a,b,q]of[[0,.18,.3],[0,-.22,.22],[-.18,-.4,.09],[.18,-.4,.09],[-.26,.1,.1],[.26,.1,.1]]){g.beginPath();g.arc(x+a*s,y+b*s,q*s,0,7);g.fill()}g.fillStyle='#111';for(const d of[-1,1]){g.beginPath();g.arc(x+d*s*.08,y-s*.25,s*.03,0,7);g.fill()}},
 cay(g,x,y,s,c){g.fillStyle='#fff';g.beginPath();g.ellipse(x,y+s*.4,s*.4,s*.1,0,0,7);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(x-s*.2,y-s*.4);g.quadraticCurveTo(x-s*.06,y,x-s*.2,y+s*.36);g.lineTo(x+s*.2,y+s*.36);g.quadraticCurveTo(x+s*.06,y,x+s*.2,y-s*.4);g.fill()}};
const V={firin:['ekmek',3,'#5a3218'],market:['kutu',3,'#3a4650'],manav:['meyve',3,'#23361e'],kuruyemis:['kase',2,'#4a2a14'],lokanta:['tabak',2,'#4a1c18'],pastane:['pasta',2,'#7a3c4c'],berber:['makas',1,'#2a4458'],kuafor:['makas',1,'#5a3058'],giyim:['gomlek',2,'#4c4438'],av:['cadir',2,'#2e3420'],kasap:['et',1,'#d8dcdc'],eczane:['arti',2,'#dfeee6'],kirtasiye:['kitap',3,'#5a4420'],kuyum:['yuzuk',3,'#4a1420'],telefon:['telefon',2,'#1c3448'],ofis:['dosya',2,'#48544c'],gozluk:['gozluk',3,'#d8ecec'],kumas:['rulo',1,'#5a3444'],cicek:['cicek',2,'#31502c'],ayakkabi:['ayakkabi',3,'#5a4030'],hirdavat:['cekic',2,'#50381c'],beyaz:['dolap',1,'#30485a'],oyuncak:['ayi',2,'#2c5a80'],cay:['cay',2,'#4a2c14']};
const RK=['#d8432f','#e8b52c','#2f86b8','#3f9a5a','#b04a90','#e07a2a','#f2efe6','#5a3a86'];
export function vitrinAtlas(){return canvasTex(1024,1152,g=>{KEYS.forEach((k,i)=>{const x=i%4*256,y=(i>>2)*128,[o,n,bg]=V[k];const gr=g.createLinearGradient(0,y,0,y+128);gr.addColorStop(0,'#fff0cc');gr.addColorStop(.25,bg);gr.addColorStop(1,bg);g.fillStyle=gr;g.save();g.beginPath();g.rect(x,y,256,128);g.clip();g.fillRect(x,y,256,128);const h=118/n,s=Math.min(h*.78,54),m=Math.round(256/(s*1.22));for(let a=0;a<n;a++){const Y=y+8+h*(a+.5);g.fillStyle='rgba(20,12,8,.5)';g.fillRect(x,Y+s*.5,256,5);for(let b=0;b<m;b++)O[o](g,x+256/m*(b+.5),Y,s,k=='cay'?['#a8401a','#b84c20','#9a3814'][(a+b)%3]:RK[(a*3+b*(n>1?1:2)+i)%8])}
    // cam yansıması ve afiş
    g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(x+30,y);g.lineTo(x+80,y);g.lineTo(x+20,y+128);g.lineTo(x-30,y+128);g.fill();g.fillStyle=TUR[k][0];g.fillRect(x+196,y+84,52,32);g.fillStyle=TUR[k][1];g.font='800 15px "Barlow Condensed",Arial';g.textAlign='center';g.fillText(['AÇIK','İNDİRİM','YENİ','BUYURUN'][i%4],x+222,y+105,48);g.restore();
    const X=i%8*128,Yy=768+(i>>3)*128;g.fillStyle='#222';g.fillRect(X,Yy,128,128);g.fillStyle=TUR[k][0];g.fillRect(X+6,Yy+6,116,116);g.strokeStyle=TUR[k][1];g.lineWidth=4;g.strokeRect(X+14,Yy+14,100,100);O[o](g,X+64,Yy+64,66,TUR[k][1])})})}
const vuv=k=>{const i=KEYS.indexOf(k),x=i%4/4,y=1-((i>>2)+1)*128/1152;return[x+.002,y+.002,x+.248,y+128/1152-.002]},iuv=k=>{const i=KEYS.indexOf(k),x=i%8/8,y=1-(768+((i>>3)+1)*128)/1152;return[x+.004,y+.004,x+.121,y+128/1152-.004]};
export const vitMat=()=>{const t=vitrinAtlas();return patch(new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.12,roughness:.16,metalness:.05,envMapIntensity:.8}),{key:'vit'})};
// ---------- cephe ----------
export function dukkan({B,cyl:cy0,mul,G,suv,solid},F,w,name){const cyl=(m,M,x,y,z,ra,h,c,g='cyl8')=>cy0(m,M,x,y,z,ra,h,c,g);const k=tur(name),[ca,cb]=TUR[k],y=1.55,st=r2()*4|0,cw=w-2.6,X=.6,rk=c=>new T.Color(c).getHex(),fr=[0x2a2623,0xe8e4da,0x6b4426,0x8a8f92][st];
  // çerçeve, vitrin, kapı
  B.box(st==2?'wood':'metal',F,0,y,.08,w-.6,2.7,.14,fr,{skip:'Z'});const n=Math.max(1,Math.round(cw/2.6)),pw=cw/n;for(let i=0;i<n;i++){const x=X-cw/2+pw*(i+.5),q=pw/2-.05;B.quad('vit',mul(F,x,y+.12,.17),[[-q,-1.05,0],[q,-1.05,0],[q,1.08,0],[-q,1.08,0]],0xffffff,1,vuv(k));if(i)B.box('metal',F,X-cw/2+pw*i,y,.18,.08,2.5,.06,fr,{skip:'Z'})}
  B.box(st==3?'stone':'plain',F,X,.36,.2,cw+.1,.5,.16,[0x7a4a3a,rk(ca),0x5a3a22,0xcdbfa8][st],{skip:'Z'});
  B.box(st==2?'wood':'metal',F,-w/2+1.1,1.25,.2,1.05,2.4,.08,[0x3a2c22,0xd8d4ca,0xa5764a,0x5a6064][st],{skip:'Z'});B.quad('glass',mul(F,-w/2+1.1,1.5,.25),[[-.38,-.75,0],[.38,-.75,0],[.38,.8,0],[-.38,.8,0]],0x3a4a54);B.box('metal',F,-w/2+1.48,1.2,.28,.04,.5,.05,0xd8b45a);B.box('conc',F,-w/2+1.1,.09,.45,1.4,.1,.6,0xd8cfc0);
  // tabela
  const sw=Math.min(w-.8,7);B.box('sign',F,0,3.45,.2,sw,.86,.16,0xffffff,{uv:suv(name),skip:'xXyYZ'});B.box('plain',F,0,3.45,.18,sw+.12,.98,.14,st==1?0xe8e4da:0x222222,{skip:'Z'});if(st==0||st==1)for(let i=0;i<4;i++){const x=-sw/2+sw*(i+.5)/4;B.box('metal',F,x,4.02,.42,.04,.04,.5,0x2b2b2b);B.box('bulb',F,x,3.98,.66,.22,.07,.12,0xffffff)}
  // çıkma tabela
  {const M=mul(F,w/2-.32,3.4,.62);B.box('metal',M,0,.42,-.2,.04,.04,.8,0x2b2b2b);B.box('vit',M,0,0,0,.08,.72,.72,0xffffff,{uv:iuv(k),skip:'yYzZ'});B.box('plain',M,0,0,0,.07,.76,.76,0x222222,{skip:'xX'})}
  // tente
  const tw=w-.8,c1=rk(ca),c2=rk(cb),tn=(a,z,yy,col)=>B.quad('plain',mul(F,a,0,0),[[-tw/2/a0,yy,z],[tw/2/a0,yy,z],[tw/2/a0,3,.2],[-tw/2/a0,3,.2]],col);let a0=1;const koyu=new T.Color(c1).getHSL({}).l>.8?c2:c1;
  if(st==0){a0=Math.round(w/1.1);for(let i=0;i<a0;i++){const x=-tw/2+tw/a0*(i+.5);tn(x,1.7,2.52,i%2?0xf2ebdd:koyu);B.quad('plain',mul(F,x,0,0),[[-tw/2/a0,2.3,1.7],[tw/2/a0,2.3,1.7],[tw/2/a0,2.52,1.7],[-tw/2/a0,2.52,1.7]],i%2?0xf2ebdd:koyu)}}
  else if(st==1){tn(0,1.35,2.62,koyu);B.quad('plain',F,[[-tw/2,2.36,1.35],[tw/2,2.36,1.35],[tw/2,2.62,1.35],[-tw/2,2.62,1.35]],koyu)}
  else if(st==2){for(let i=0;i<5;i++)B.box('wood',F,0,2.95-i*.09,.4+i*.24,tw,.05,.26,0x8a5a34);for(const s of[-1,1])B.box('wood',F,s*(tw/2-.1),2.75,.8,.08,.08,1.2,0x5a3a22)}
  else{B.box('metal',F,0,2.98,.32,tw,.2,.3,0x9a9ea0);if(r2()<.5)for(let i=0;i<4;i++)B.box('metal',F,X,2.84-i*.1,.21,cw,.085,.05,0xb4b8ba)}
  // kapı önü eşyası
  const px=s=>X-cw/2+cw*s,kasa=(x,z,cs)=>{const M=mul(F,x,0,z);B.box('wood',M,0,.4,0,.62,.8,.5,0x8a6238);B.box('wood',M,0,.86,.02,.66,.14,.56,0xb98a50);for(let a=0;a<4;a++)for(let b=0;b<3;b++)cyl('plain',M,-.23+a*.155,.96+(b?0:.02),-.16+b*.17,.075,.14,rk(cs),'sp')},yer=(x,d,h,hw=.4)=>{const p=new T.Vector3(x,0,.75).applyMatrix4(F);solid(p.x,p.z,hw,d,Math.atan2(F.elements[8],F.elements[10]),h+.4,{thin:1})};
  if(k=='manav'||k=='market'||k=='kuruyemis'&&r2()<.5){const m=k=='manav'?Math.floor(cw/.72):3;for(let i=0;i<m;i++)kasa(X-(m-1)*.36+i*.72,.72,RK[(i*3+1)%6]);yer(X,.3,1,m*.36);if(k=='market'){const M=mul(F,w/2-.85,0,.65);B.box('plain',M,0,.5,0,1,.96,.62,0xf4f6f7);B.box('glass',M,0,1,0,.94,.05,.56,0x3a80b0);B.quad('vit',mul(M,0,.5,.32),[[-.46,-.4,0],[.46,-.4,0],[.46,.4,0],[-.46,.4,0]],0xffffff,1,iuv('pastane'))}}
  else if(/lokanta|cay|pastane/.test(k)){for(const s of[.22,.78]){const x=px(s),M=mul(F,x,0,1.15);cyl('plain',M,0,.74,0,.36,.04,k=='pastane'?0xffffff:0xa8261d);cyl('metal',M,0,.37,0,.04,.74,0x333333);for(const q of[-1,1]){cyl('wood',M,q*.56,.44,0,.18,.05,0xb58453);cyl('metal',M,q*.56,.22,0,.03,.44,0x333333)}cyl('glass',M,.1,.81,.05,.03,.09,0xb4501e);const p=new T.Vector3(x,0,1.15).applyMatrix4(F);solid(p.x,p.z,.35,.35,0,1.1,{thin:1})}}
  else if(k=='berber'||k=='kuafor'){const M=mul(F,-w/2+.42,0,.42);for(let i=0;i<9;i++)cyl('plain',M,0,1.35+i*.09,0,.1,.09,[0xc8171e,0xffffff,0x1f4fa0][i%3]);cyl('metal',M,0,1.3,0,.12,.06,0xd8d8d8);cyl('metal',M,0,2.18,0,.12,.06,0xd8d8d8)}
  else if(k=='cicek'){for(let i=0;i<6;i++){const M=mul(F,px(.12+i*.15),0,.6+(i%2)*.35);cyl('metal',M,0,.2,0,.15,.4,[0x8a9aa0,0xb98a50][i%2]);for(let a=0;a<7;a++)cyl('plain',M,Math.cos(a*2.4)*.1,.55+(a%3)*.06,Math.sin(a*2.4)*.1,.06,.11,rk(RK[(i+(a%2)*3)%8]),'sp');cyl('leafy',M,0,.44,0,.13,.12,0x3f7a34,'sp')}yer(X,.35,.6,cw*.42)}
  else if(k=='giyim'||k=='kumas'||k=='ayakkabi'){const M=mul(F,px(.72),0,.8);B.box('metal',M,0,1.45,0,1.3,.04,.04,0xaeb2b4);for(const s of[-.62,.62])B.box('metal',M,s,.72,0,.04,1.45,.4,0x8a8e90);for(let i=0;i<9;i++)B.box('plain',M,-.5+i*.125,1.08,0,.09,.68,.4,rk(RK[(i*3+st)%8]));yer(px(.72),.25,1.5,.66)}
  else if(k=='hirdavat'){const M=mul(F,px(.7),0,.6);for(let i=0;i<5;i++){B.box('wood',M,-.5+i*.24,.8,0,.035,1.6,.035,0xc09a60);B.box('plain',M,-.5+i*.24,.12,.03,.2,.22,.08,rk(RK[i]))}for(let i=0;i<3;i++)cyl('metal',M,.75,.16+i*.27,.05,.16,.26,rk(RK[i+2]));yer(px(.7),.2,1.4,.75)}
  else if(k=='oyuncak'){const M=mul(F,px(.7),0,.7);for(let i=0;i<4;i++)cyl('plain',M,-.4+i*.27,.2,(i%2)*.2,.17,.32,rk(RK[i]),'sp');B.box('plain',M,.75,.35,0,.4,.5,.4,rk(RK[1]))}
  else if(k=='eczane'){const M=mul(F,-w/2+.35,2.75,.7);B.box('bulb',M,0,0,0,.1,.62,.2,0xff5a50);B.box('bulb',M,0,0,0,.1,.2,.62,0xff5a50)}
  else if(k=='kirtasiye'){const M=mul(F,px(.75),0,.6);cyl('metal',M,0,.7,0,.04,1.4,0x8a8e90);for(let i=0;i<4;i++)for(let a=0;a<4;a++)B.box('plain',mul(M,0,.45+i*.27,0,a*1.571),0,0,.17,.22,.24,.02,rk(RK[(i+a*3)%8]));yer(px(.75),.25,1.3,.25)}
  else if(r2()<.6){for(const s of[.06,.94]){const M=mul(F,px(s),0,.5);cyl('stone',M,0,.24,0,.23,.48,0xc98a5a);cyl('leafy',M,0,.78,0,.3,.62,0x3f7a34,'sp')}}}
// zemin kat konut: demirli pencereler, saksılar, basamak
export function konut({B,cyl:cy0,mul},F,w,wall){const cyl=(m,M,x,y,z,ra,h,c,g='cyl8')=>cy0(m,M,x,y,z,ra,h,c,g);const n=Math.max(2,Math.round(w/2.6)),st=w/n;const fr=[0xf0ece4,0x5a3a22,0x3f4a50][r2()*3|0];for(let i=0;i<n;i++){const x=-w/2+st*(i+.5);B.box('plain',F,x,2,.03,1.5,1.55,.1,fr,{skip:'Z'});B.quad(r2()<.4?'lit':'glass',mul(F,x,2,.085),[[-.66,-.68,0],[.66,-.68,0],[.66,.68,0],[-.66,.68,0]],r2()<.5?0x3a4650:0x46525a,1,[.01,.01,.24,.24]);B.box('plain',F,x,2,.1,.06,1.36,.04,fr,{skip:'Z'});for(let b=0;b<6;b++)B.box('metal',F,x-.62+b*.248,2,.2,.025,1.5,.025,0x2b2b2b,{skip:'yY'});for(const y of[1.3,2.7])B.box('metal',F,x,y,.2,1.36,.03,.03,0x2b2b2b);B.box('conc',F,x,1.16,.16,1.75,.1,.36,0xffffff);if(r2()<.55)for(let a=0;a<4;a++){cyl('stone',F,x-.5+a*.33,1.3,.2,.09,.18,0xb9683c);cyl('leafy',F,x-.5+a*.33,1.46,.2,.12,.2,0x4a8a3c,'sp');cyl('plain',F,x-.46+a*.33,1.56,.24,.05,.09,[0xd8432f,0xf0b0c0,0xf2efe6][a%3],'sp')}}
  B.box('conc',F,0,.55,.06,w,.9,.12,0xb9ab94,{skip:'Z'});if(r2()<.32){const m=Math.round(w/1.1);for(let i=0;i<m;i++)cyl('leafy',F,-w/2+(i+.5)*w/m,.42,.55,.42,.7,[0x46763a,0x528244][i%2],'sp');B.box('stone',F,0,.16,.55,w,.32,.8,0xbfb39c)}}
// üst cephe süsleri: bina başına bir üslup
export function cepheSus({B},F,L,H,fl,n,st,g0,fh,u,fi){if(u.k==1){for(const s of[-1,1])B.box('stone',F,s*(L/2-.28),H/2,.05,.56,H,.14,u.c,{skip:'Z'})}else if(u.k==2){for(let i=0;i<n;i++)if(i%3==u.b)B.box('plaster',F,-L/2+st*(i+.5),(g0+H)/2,.03,st*.94,H-g0,.08,u.c,{skip:'Z'})}else if(u.k==3){for(let f=1;f<fl;f++)B.box('plaster',F,0,g0+(f-1)*fh+.42,.03,L,.7,.07,u.c,{skip:'Z'})}
  if(fi==0){B.box('conc',F,0,H-.32,.2,L+.2,.18,.42,0xf4eee2);B.box('conc',F,0,g0+.02,.24,L+.1,.16,.5,0xe6dfd2)}}
export const uslup=()=>({k:r2()*4|0,b:r2()*3|0,c:[0xb9683c,0xc9c0ae,0x8a5a48,0xd8b878,0x7f8f86,0xa8563c,0xe8e0cc,0x9aa8b4][r2()*8|0],fr:[0xf0ece4,0xf0ece4,0x5a3a22,0x3f464b][r2()*4|0]});
