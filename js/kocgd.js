// Gerçek Şereflikoçhisar merkezi, 2. bölge: kavşağın güneydoğusundaki çarşı ve Atatürk Parkı.
// Yol ve bina yerleri OpenStreetMap / Microsoft bina izlerinden (ODbL). Renk ve kat düzeni belediyenin sokak fotoğraflarına bakılarak modellendi; gerçek işletme adı kullanılmaz.
import * as T from 'three';import {rng} from './util.js';
export const YOL2=[[10,0,0,15,9,25,16,110,70,143,97,160,110],[7,15,9,9.5,19,27,47,35,57,52,78,100,123,144,157,148,160],[6.4,9.5,19,0,30],[6,25,16,39,0],[5.4,27,47,9,60,0,67],[8,0,128,65,134,82,154,88,160],[6.4,110,70,117,63,127,60,136,59,160,56],[6,136,59,137,45,140,31,147,5,148,0],[6,144,157,160,131]];
export const ADA2=[[[15.5,15.4,22.3,20.2,107.1,74.1,139.8,100.9,154.5,112.1,154.5,134.2,143.5,152.2,102.3,120.3,54.6,75.6,29.9,45.0,13.6,18.9],[],[15.9,17.3,106.3,75.1,153.2,112.7,153.2,133.8,143.1,150.2,103.1,119.3,55.5,74.7,30.9,44.2,15.1,18.8]],[[5.5,66.1,25.8,51.2,49.6,80.6,97.6,125.6,135.0,154.5,88.2,154.5,84.9,151.3,68.0,131.4,66.8,130.5,65.4,130.0,5.5,124.5],[],[6.8,66.8,25.6,52.9,48.7,81.4,96.8,126.5,131.2,153.2,88.7,153.2,67.5,129.3,6.8,123.3]],[[110.9,64.6,30.9,13.8,38.2,5.5,143.8,5.5,137.1,30.2,134.1,44.4,133.2,56.1,126.1,56.9,116.1,59.9,114.7,60.7],[],[110.7,63.0,32.9,13.5,38.8,6.8,142.1,6.8,132.8,44.2,132.0,54.9,125.8,55.7,115.6,58.7]],[[5.5,154.5,5.5,132.5,63.0,137.8,77.2,154.5],[],[6.8,153.2,6.8,134.0,62.4,139.1,74.4,153.2]],[[154.5,99.5,146.1,93.1,116.0,68.5,118.7,65.8,127.6,63.1,154.5,59.9],[],[153.2,96.9,118.0,68.4,119.4,67.0,127.9,64.4,153.2,61.4]],[[150.0,5.5,154.5,5.5,154.5,53.5,139.3,55.4,140.0,45.4,142.9,31.7],[],[151.0,6.8,153.2,6.8,153.2,52.3,140.7,53.9,141.3,45.6,144.2,32.0]],[[5.5,28.5,8.9,24.6,22.7,46.8,5.5,59.3],[],[6.8,29.0,8.7,26.8,21.0,46.4,6.8,56.7]],[[30.2,5.5,25.8,10.5,18.7,5.5],[],[]]];
// çevre yoluna açılan sokak ağızları
export const EK={z0:[39,148],z160:[88,148],x0:[30,67,128],x160:[56,110,131]};
// x, z, genişlik, derinlik, yön (ön cephe)
const BN={"N1":[47.419,16.144,14,9,-0.566],"N2":[66.892,26.146,29,13,-0.566],"N3":[89.855,37.18,21,19,-0.566],"N4":[105.188,48.105,16,17,-0.566],"S1":[26.022,28.378,7,5,2.576],"S2":[32.722,34.708,10.5,8.5,2.576],"S3":[42.089,42.436,13,11.5,2.576],"S4":[53.141,47.976,11,9,2.576],"S5":[63.255,54.994,13,10,2.576],"S6":[73.255,63.124,12,13,2.576],"S7":[84.059,69.988,13,13,2.576],"S8":[94.96,78.098,13.5,15,2.576],"S9":[114.109,92.614,27,15,2.456],"D1":[131.467,72.188,13,9,-0.686],"D2":[141.76,80.61,13,9,-0.686],"C1":[50.874,60.875,20,9,-0.89],"C2":[66.75,76.887,16,11,-0.753],"C3":[81.127,88.309,20,14,-0.753],"C4":[95.252,102.923,20,12,-0.753],"G0":[34.125,74.434,21,12.5,2.251],"G1":[58.694,101.272,37,14,2.388],"G2":[79.385,122.041,21,16,2.388],"G3":[104.899,141.192,22,12,2.484],"C6":[114.488,119.788,15,12,-0.658],"C5":[135.924,131.298,19,20,-0.658],"T1":[78,13.2,16,10,3.142],"T2":[114,13.8,28,11,3.142],"E1":[148.4,42,15,7,1.571],"E2":[148,73,18,9,1.571],"U1":[19,146.6,21,11,0],"U2":[42,146.6,22,11,0],"W1":[12,39,7,5.4,3.142]};
// yeni dükkânlar: [ad, tür]. Kapı numarası 900'den başlar, eski kayıtlardaki numaralara karışmaz
const YN=[['ÇARŞI PİDE SALONU','lokanta'],['MEYDAN DÖNER','lokanta'],['SICAK LAHMACUN','lokanta'],['ÇARŞI LOKANTASI','lokanta'],['CADDE GİYİM','giyim'],['BEBE ÇOCUK GİYİM','giyim'],['GENÇ MODA','giyim'],['SPOR GİYİM','giyim'],['GELİNLİK SALONU','giyim'],['CADDE ERKEK KUAFÖRÜ','berber'],['MAKAS KUAFÖR','berber'],['ÇARŞI KUYUMCUSU','kuyum'],['SARRAF','kuyum'],['BİJUTERİ','kuyum'],['KARE İLETİŞİM','telefon'],['ÇARŞI İLETİŞİM','telefon'],['CADDE ECZANESİ','eczane'],['PARK PASTANESİ','pastane'],['BAKLAVACI','pastane'],['PARK KAFE','cay'],['ÇARŞI KIRAATHANESİ','cay'],['YAPI MARKET','hirdavat'],['ANAHTARCI','hirdavat'],['ÇARŞI KURUYEMİŞ','kuruyemis'],['ÇARŞI OPTİK','gozluk'],['MODA AYAKKABI','ayakkabi'],['ÇEYİZ SARAYI','kumas'],['CADDE TERZİSİ','kumas'],['OYUN DÜNYASI','oyuncak'],['ÇARŞI KASABI','kasap'],['HALK PAZARI','market'],['CADDE KIRTASİYE','kirtasiye']];
export const YENITUR=Object.fromEntries(YN);
export const YENI=[];
// adaların köşe listesi dışında: K.y = kur() yardımcıları
export function kur2(K,KAPI){const{B,at,mul,cyl,rod,hip,lamp,bench,tree,flag,solid,apt,lamps,parking,dk}=K,{yuz,bordur,cizgi,gecit,yazi}=K.y,PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),I=new T.Matrix4,r=rng(77019),cift=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
  for(let x=5.5;x<154;x+=14.9)for(let z=5.5;z<154;z+=14.9)B.quad('road',I,[[x,.04,z+14.9],[x+14.9,.04,z+14.9],[x+14.9,.04,z],[x,.04,z]],0xffffff,.12);
  for(const a of ADA2){const p=cift(a[0]);yuz('walk',p,.18,0xf4ece0,.25);p.forEach((q,k)=>{const e=p[(k+1)%p.length];bordur(q[0],q[1],e[0],e[1])})}
  const A=cift(YOL2[0].slice(1)),C=cift(YOL2[1].slice(1)),AB=cift(YOL2[5].slice(1));
  cizgi(A,0,.13,3,3.5,'mark',0xe9e4d6,.056,12,7);cizgi(AB,0,.13,3,3.5,'mark',0xe9e4d6,.056,7,7);
  gecit(30,19.2,Math.atan2(.844,.536),10);gecit(105,66.8,Math.atan2(.844,.536),10);gecit(148,100.9,Math.atan2(17,13),10);gecit(103,125.3,Math.atan2(.791,.611),7);gecit(8,128.7,Math.atan2(65,6),8);
  // --- kapılar ---
  const N=new Map(dk.map(d=>[d.n.toLocaleUpperCase('tr'),d])),sifirla=new Set(dk),DD=dk.filter(d=>d.k=='daire'&&![119,122,174].includes(d.s)),ozel=s=>dk.find(d=>d.s==s);
  let no=900;const d1=n=>{if(!n)return null;let d=N.get(n);if(!d){const t=YENITUR[n];d={x:0,z:0,a:0,k:KAPI[t],n:n.toLocaleLowerCase('tr').replace(/(^|\s)\S/g,c=>c.toLocaleUpperCase('tr')),s:no++};YENI.push(d)}sifirla.delete(d);return d};
  const L=(n,g=0)=>{const q=Array.isArray(g)?g:DD.splice(0,g);q.forEach(d=>sifirla.delete(d));return{n:n.map(d1),g:q}};
  const bina=(k,fl,on,col,o={})=>{const[x,z,w,d,a]=BN[k];apt(x,z,w,d,fl,a,{liste:[on,o.arka],col,...o})},_=null;
  const TUR_=0xff9a5e,HAR=0xffd27a,NANE=0xe4ffd0,KREM=0xfffaea,TURK=0x7fe6dc,TAS=0xe0ccb0,GRI=0xf2f6f4,ZEY=0xd0d696,KIR=0xf08a6a,PEM=0xffd8c2;
  // cadde, sol (kuzeydoğu) sıra
  bina('N1',4,L(['BERBER ALİ','EMLAK OFİSİ'],[ozel(119),ozel(122)]),KREM,{hip:1,cam:2});
  bina('N2',5,L(['TAŞ FIRIN','ÇARŞI PİDE SALONU','CADDE GİYİM','CADDE ECZANESİ'],2),0xfffdf4,{flat:1,cam:1,pil:0xffffff});
  bina('N3',3,L(['GELİNLİK SALONU','BOZKIR BANK','MODA AYAKKABI'],1),0x8d9698,{flat:1,koyu:1});
  bina('N4',5,L(['MOBİLYA GALERİSİ','SICAK LAHMACUN'],1),HAR,{hip:1,motif:0xa8603a,bal:2});
  bina('D1',5,L(['CADDE TERZİSİ','SPOR GİYİM'],1),TUR_,{hip:1,bal:5,cam:0});
  bina('D2',3,L(['CADDE ERKEK KUAFÖRÜ','YAPI MARKET'],1),ZEY,{flat:1,pil:0xf6f4ec,bal:5});
  // cadde, sağ (güneybatı) sıra
  bina('S1',2,L(['KARE İLETİŞİM']),KREM,{flat:1,bal:5});
  bina('S2',3,L(['MEYDAN DÖNER','YORGANCI']),NANE,{hip:1,arka:L([_,_],0)});
  bina('S3',5,L(['FOTO BOZKIR','BEBE ÇOCUK GİYİM'],1),PEM,{hip:1,cam:1,arka:L([_,_],0)});
  bina('S4',4,L(['ÇARŞI KUYUMCUSU','ÇARŞI KURUYEMİŞ']),KIR,{hip:1,bal:1});
  bina('S5',5,L(['ÇARŞI LOKANTASI','GENÇ MODA'],1),GRI,{flat:1,cam:2});
  bina('S6',4,L(['KUNDURACI İSMAİL','BİJUTERİ']),0xffe9b4,{hip:1,bal:0});
  bina('S7',3,L(['ÇAY OCAĞI','HAYAT ECZANESİ'],1),TAS,{flat:1,bal:5,genis:1});
  bina('S8',3,L(['HALK PAZARI','AV BAYİİ'],1),TURK,{hip:1,bal:0,solidB:1});
  bina('S9',5,L(['KARADENİZ EKMEK','ÇARŞI KASABI','PERDE DÜNYASI'],2),0xffe8c4,{flat:1,cam:0});
  // ikinci cadde
  bina('C1',3,L(['SARRAF','ÇARŞI OPTİK','MAKAS KUAFÖR'],1),KREM,{hip:1});
  bina('C2',4,L(['ÇARŞI İLETİŞİM','BİLGE KİTABEVİ'],1),0xfff0d4,{hip:1,cam:1});
  bina('C3',5,L(['ÇEYİZ SARAYI','MERKEZ PASTANESİ'],1),PEM,{flat:1,cam:0});
  bina('C4',4,L(['BERBER SÜLEYMAN','OYUN DÜNYASI'],1),NANE,{hip:1,bal:2});
  bina('C6',3,L(['AVUKATLIK BÜROSU','CADDE KIRTASİYE'],1),HAR,{hip:1});
  bina('C5',4,L([_,_],1),GRI,{flat:1,koyu:1});
  bina('G0',3,L(['PARK KAFE','BAKLAVACI'],1),0xfff4d8,{hip:1,arka:L([_,_,_],0)});
  bina('G1',5,L(['PARK PASTANESİ','ANAHTARCI',_,_],2),0xfff0cc,{hip:1,cam:1,arka:L([_,_,_,_],0)});
  bina('G2',4,L(['ÇARŞI KIRAATHANESİ',_],1),KIR,{hip:1,bal:1});
  bina('G3',5,L([_,_],1),KREM,{flat:1,cam:2});
  // çevre
  bina('T1',3,L([_,_],1),0xe8d8b8,{hip:1});bina('T2',3,L([_,_,_],2),0xd6ddd0,{hip:1});
  bina('E1',3,L([_],[ozel(174)]),0xe4c8a0,{hip:1});bina('E2',3,L([_],1),PEM,{hip:1});
  bina('U1',4,L([_,_],1),0xe9dcc0,{hip:1,cam:1});bina('U2',4,L([_,_],1),0xd8b896,{hip:1});
  K.artan2=[DD.length,[...sifirla].map(d=>d.n),YENI.length];
  // köşedeki kiremit çatılı eski dükkân ve otobüs durağı
  const kulube=(x,z,a,w,d,h,c)=>{const M=at(x,z,a,.18);B.box('plaster',M,0,h/2,0,w,h,d,c,{ao:1});hip(M,w,d,h,1.1,.45,0xf0b090);B.box('wood',M,-.4,1.05,d/2+.03,.95,2.1,.08,0x6e4527);B.quad('glass',mul(M,w*.28,1.5,d/2+.04),[[-.6,-.5,0],[.6,-.5,0],[.6,.5,0],[-.6,.5,0]],0x3a4650);solid(x,z,w/2,d/2,a,h+1)};
  kulube(12,38.4,PI,6,4.6,2.8,0xe9d2a8);kulube(137.5,106,2.456,5,4,2.8,0xecd6b0);
  const durak=(x,z,a)=>{const M=at(x,z,a,.18);for(const s of[-1.9,1.9])for(const t of[-.6,.6])cyl('metal',M,s,1.2,t,.04,2.4,0x9aa2a6);B.box('metal',M,0,2.44,.1,4.2,.08,1.7,0xb9c0c4);B.quad('glass',M,[[-1.9,.4,-.6],[1.9,.4,-.6],[1.9,2.2,-.6],[-1.9,2.2,-.6]],0x6f8f9c);B.quad('glass',M,[[1.9,.4,-.63],[-1.9,.4,-.63],[-1.9,2.2,-.63],[1.9,2.2,-.63]],0x6f8f9c);B.box('wood',M,0,.48,-.3,3,.06,.42,0xb58453);for(const s of[-1.2,1.2])B.box('metal',M,s,.24,-.3,.06,.46,.36,0x4a5054);solid(x-Math.sin(a)*.5,z-Math.cos(a)*.5,1.95,.16,a,2.4)};
  durak(144.9,110.2,2.456+0);durak(24,123.2,0);
  // ================= ATATÜRK PARKI =================
  const oy=(P,y=.235,c=0xd6ccb8)=>{for(let i=1;i<P.length;i++){const[a,b,w]=P[i-1],[x,z]=P[i],l=Math.hypot(x-a,z-b),M=at((a+x)/2,(b+z)/2,Math.atan2(x-a,z-b),y+i*.001);B.quad('walk',M,[[-w/2,0,l/2+w*.3],[w/2,0,l/2+w*.3],[w/2,0,-l/2-w*.3],[-w/2,0,-l/2-w*.3]],c,.4)}};
  yuz('cimen',[[8,70.5],[21,61.5],[30.8,86.5],[61,118.5],[60.5,129.2],[8,124.6]],.215,0x9fb27e,.3);
  oy([[9,69,3.2],[30,98,3.2],[30,98,3.2],[24,125.5,3.2]]);oy([[30,98,3],[56,127.5,3]]);oy([[8,98,3],[30,98,3]]);oy([[20,64.5,2.6],[18.5,78,2.6],[40,98.5,2.6],[63,121,2.6]],.25,0xc9b9a0);
  {const M=at(30,98,0,.275);B.geo('walk',K.G.cyl,mul(M,0,-.02,0).multiply(new T.Matrix4().makeScale(8,.06,8)),0xe6dcc8);cyl('stone',M,0,.35,0,3.6,.7,0xe4d3ae);cyl('glass',M,0,.62,0,3.2,.2,0x3b7c8c);cyl('stone',M,0,1,0,.45,1.8,0xe4d3ae);cyl('stone',M,0,1.9,0,1.35,.16,0xe4d3ae);solid(30,98,3.3,3.3,0,.9);for(let k=0;k<6;k++){const a=k/6*PI*2+.3;bench(at(30+Math.sin(a)*6.4,98+Math.cos(a)*6.4,a+PI,.2))}}
  flag(13,11.2,118.6,1.5);cyl('metal',I,13,6,118.6,.06,11.6,0xdedede);B.box('stone',at(13,118.6),0,.45,0,1.6,.6,1.6,0xe4d3ae);
  {const M=at(12.6,125.3,0,.18);B.box('stone',M,0,.75,0,7.4,1.5,.5,0xd8c6a2,{ao:1});yazi(M,4,6.6,.82,0,.85,.27);solid(12.6,125.3,3.7,.3,0,1.6)}
  // çocuk parkı: kaydırak, salıncak
  {const M=at(46,121.5,.1,.24);B.quad('walk',M,[[-6,0,4],[6,0,4],[6,0,-4],[-6,0,-4]],0xc9725a,.4);for(const s of[-.7,.7])for(const t of[-.7,.7])cyl('metal',M,-3.4+s,1.4,t,.06,2.8,0x2f7fb8);B.box('wood',M,-3.4,1.5,0,1.5,.1,1.5,0xe0a02c);hip(mul(M,-3.4,0,0),1.7,1.7,2.8,.7,.15,0xff6a4a);B.quad('metal',M,[[-2.65,1.5,.4],[-.2,.2,.4],[-.2,.2,-.4],[-2.65,1.5,-.4]],0xf0c040);B.quad('metal',M,[[-.2,.15,.4],[-2.65,1.45,.4],[-2.65,1.45,-.4],[-.2,.15,-.4]],0xd0a030);for(let k=0;k<5;k++)B.box('metal',M,-4.25-k*.12,1.3-k*.28,0,.08,.05,.9,0x2f7fb8);for(const s of[1.2,4.8]){rod('metal',V(s,0,-1).applyMatrix4(M),V(s,2.3,0).applyMatrix4(M),.05,0xc9281e);rod('metal',V(s,0,1).applyMatrix4(M),V(s,2.3,0).applyMatrix4(M),.05,0xc9281e)}rod('metal',V(1.2,2.3,0).applyMatrix4(M),V(4.8,2.3,0).applyMatrix4(M),.05,0xc9281e);for(const x of[2.2,3.8]){for(const s of[-.22,.22])rod('metal',V(x+s,2.3,0).applyMatrix4(M),V(x+s,.55,0).applyMatrix4(M),.012,0x666666);B.box('wood',M,x,.52,0,.55,.05,.24,0x6e4527)}const p=V(-3.4,0,0).applyMatrix4(M);solid(p.x,p.z,.8,.8,.1,3)}
  for(const[t,x,z,s]of[['pine',12,76,1.1],['pine',14,86,1.2],['pine',11,106,1.1],['pine',22,112,1.15],['round',21,90,1.1],['round',26,84,1],['round',38,92,1],['round',36,108,1.1],['round',44,112,1],['pine',50,126,1],['round',33,120,1.05],['pine',18,105,1],['round',40,125.4,.95],['round',10,92,1],['ladin',27,118,1],['round',16,70.5,.9],['pine',57,121,.9]])tree(t,x,z,s);
  for(const[x,z]of[[22,86.5],[40,109.5],[18,98.6],[27,112.5],[50,121.5]])lamp(x,z,r()*6,3.8,.18);
  // --- arka avlular: otopark, ağaç ---
  B.quad('road',I,[[104.5,.19,33.5],[131,.19,33.5],[131,.19,21.5],[104.5,.19,21.5]],0xe6e2da,.12);for(let k=0;k<9;k++)B.quad('mark',I,[[105+k*3.1,.2,26.5],[105.12+k*3.1,.2,26.5],[105.12+k*3.1,.2,21.8],[105+k*3.1,.2,21.8]],0xf1ede2);
  parking.push({k:'toros',x:109.6,z:24.4,a:0},{k:'sahin',x:122,z:24.4,a:PI});
  for(const[t,x,z,s]of[['round',133,16,1],['round',126,41,1.1],['pine',131,49,1],['round',118,44,1],['round',101,26,.95],['round',90,20,.9],['round',150,12,1],['round',152,26,.95],['round',143.5,64.5,.9],['round',126,109,1],['round',150.5,119,1],['round',105,110.5,.9],['round',62,142.5,1],['round',70,149,1],['round',60,151,.9],['pine',74,152,.9],['round',90,138,.9],['round',9.5,48,.9],['round',23.5,51.5,.8],['round',152.5,88,.95]])tree(t,x,z,s);
  // cadde ağaçları ve sokak lambaları
  const dizi=(P,o,ara_,f)=>{for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],l=Math.hypot(c-a,d-b),ux=(c-a)/l,uz=(d-b)/l,n=Math.round(l/ara_);for(let k=0;k<n;k++){const t=(k+.5)*l/n,s=(k+i)%2?1:-1;f(a+ux*t-uz*o*s,b+uz*t+ux*o*s,Math.atan2(uz*s,-ux*s))}}};
  dizi(A.slice(2),5.7,24,(x,z,a)=>lamp(x,z,a,7,.18));dizi(C.slice(2),4.1,27,(x,z,a)=>lamp(x,z,a,5,.18));dizi(AB,4.7,28,(x,z,a)=>lamp(x,z,a,6,.18));
  for(const[x,z]of[[70,6.6],[120,6.6]])lamp(x,z,PI,6,.18);for(const z of[85,112])lamp(6.6,z,-PI/2,6,.18);for(const x of[30,120])lamp(x,153.4,0,6,.18);for(const z of[40,82,145])lamp(153.4,z,PI/2,6,.18);
  for(const[x,z,a,y]of[[29.4,11.6,-.566,2],[9,123.6,0,5]]){const Q=at(x,z,a,.18);cyl('metal',Q,0,1.4,0,.035,2.8,0x8a8f92);B.box('metal',Q,0,2.55,0,1.5,.3,.03,0x14407a);yazi(Q,y,1.46,.26,0,2.55,.02);yazi(mul(Q,0,0,0,PI),y,1.46,.26,0,2.55,.02)}
}
