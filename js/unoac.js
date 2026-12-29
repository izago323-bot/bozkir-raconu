// Uno'nun kapısı, kaputu ve bagajı: menteşeli açılır; yağ çubuğu, su, akü bakılır, bagaja eşya konur
import * as T from 'three';import {patch,clamp,lerp,damp,canvasTex} from './util.js';import {EVX,act,IT} from './life.js';import {prop} from './props.js';import {ayir} from './hasar.js';
const {w,tw,hand,snd,go}=EVX,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);let G,C,H,A={k:null,b:null},KU=null,BA=null,bs=null;
const M=(c="#ffffff",r=.7,o={})=>patch(new T.MeshStandardMaterial({color:c,roughness:r,...o})),MT={};const mt=(k,...a)=>MT[k]??=M(...a);
const bx=(g,m,x,y,z,W,Hh,D,ry=0,rx=0,rz=0)=>{const e=new T.Mesh(new T.BoxGeometry(W,Hh,D),m);e.position.set(x,y,z);e.rotation.set(rx,ry,rz);e.castShadow=e.receiveShadow=true;g.add(e);return e},cy=(g,m,x,y,z,r,h,rx=0,rz=0,r2=r)=>{const e=new T.Mesh(new T.CylinderGeometry(r,r2,h,22),m);e.position.set(x,y,z);e.rotation.set(rx,0,rz);e.castShadow=true;g.add(e);return e},hor=(g,m,p,r=.014)=>{const e=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>V(...q))),26,r,8),m);e.castShadow=true;g.add(e);return e};
const yag=()=>G.ev.uy??={y:.85,su:.9,km:0};export const bakim=yag;
// ---------- motor bölmesi ----------
function motor(){const g=new T.Group(),sac=mt('sac','#8b8a88',.6,{metalness:.1}),k=mt('kara','#26282b',.6),blk=mt('blk','#6e7174',.55,{metalness:.35}),al=mt('al','#aeb2b5',.4,{metalness:.45}),ls=mt('ls','#1b1c1e',.85);
  bx(g,ls,0,.4,1.26,1.24,.03,.82);for(const s of[-1,1]){bx(g,sac,s*.6,.56,1.26,.05,.34,.8);cy(g,k,s*.52,.705,1.12,.075,.03);cy(g,al,s*.52,.722,1.12,.02,.03)}bx(g,sac,0,.6,.87,1.2,.42,.04);bx(g,sac,0,.655,1.63,1.16,.05,.06);
  bx(g,blk,.08,.52,1.2,.56,.26,.3);bx(g,al,.08,.66,1.2,.54,.05,.24);bx(g,k,.08,.7,1.2,.48,.05,.17);for(let i=0;i<4;i++){cy(g,k,-.1+i*.12,.72,1.29,.012,.05);hor(g,ls,[[-.1+i*.12,.745,1.29],[-.12+i*.08,.77,1.36],[-.3,.7,1.44]],.0055)}
  const yz=new T.Mesh(new T.PlaneGeometry(.3,.07).rotateX(-PI/2),new T.MeshStandardMaterial({roughness:.5,map:canvasTex(256,64,q=>{q.fillStyle='#1b1c1f';q.fillRect(0,0,256,64);q.fillStyle='#c8ccd0';q.font='italic 800 40px Arial';q.textAlign='center';q.fillText('70 · 1.3',128,46)})}));yz.position.set(.08,.727,1.2);g.add(yz);
  const oc=cy(g,mt('kap','#e8b024',.5),.27,.735,1.2,.03,.03);oc.name='yagkap';cy(g,k,-.2,.755,1.04,.13,.055);cy(g,al,-.2,.785,1.04,.012,.02);hor(g,k,[[-.07,.75,1.04],[.1,.75,1.02],[.3,.72,1.04],[.42,.68,1.2]],.028);
  bx(g,mt('aku','#121315',.6),-.42,.6,1.36,.24,.2,.17);bx(g,mt('etik','#1f5fa0',.6),-.42,.6,1.447,.2,.09,.004);for(const s of[-1,1]){cy(g,al,-.42+s*.08,.71,1.36,.012,.025)}hor(g,mt('kirm','#b01c14',.5),[[-.34,.715,1.36],[-.25,.74,1.3],[-.12,.66,1.32]],.009);hor(g,k,[[-.5,.715,1.36],[-.56,.7,1.2],[-.58,.6,1.1]],.009);
  bx(g,al,.02,.55,1.57,.62,.26,.045);for(let i=0;i<9;i++)bx(g,k,-.24+i*.065,.55,1.545,.006,.24,.006);cy(g,k,-.05,.55,1.52,.11,.03,PI/2);hor(g,k,[[.25,.66,1.55],[.3,.72,1.45],[.28,.68,1.32]],.02);
  const sd=bx(g,mt('depo','#e9edea',.35,{transparent:true,opacity:.78}),.45,.63,1.42,.15,.15,.13);sd.castShadow=false;const su=bx(g,mt('antf','#2f9a5a',.3),.45,.6,1.42,.14,.08,.12);g.su=su;cy(g,k,.45,.715,1.42,.026,.03);const cs=bx(g,mt('depo'),.47,.62,1.02,.13,.17,.13);cs.castShadow=false;cy(g,mt('mavi','#2f6fc0',.5),.47,.715,1.02,.022,.02);
  // LPG regülatörü ve hortumu, yağ çubuğu
  cy(g,al,-.44,.62,1.02,.055,.06,PI/2);hor(g,mt('lpg','#2c6f4a',.6),[[-.4,.62,1.04],[-.3,.7,1.1],[-.2,.72,1.06]],.012);
  const cb=g.cubuk=new T.Group();const hl=new T.Mesh(new T.TorusGeometry(.019,.005,8,20),mt('sari','#f0c21c',.4));hl.position.y=.02;cb.add(hl);const te=new T.Mesh(new T.CylinderGeometry(.0028,.0028,.36,6),mt('al'));te.position.y=-.18;cb.add(te);const iz=g.iz=new T.Mesh(new T.CylinderGeometry(.0042,.0042,1,8),mt('yagr','#5a3408',.15));cb.add(iz);cb.position.set(.33,.74,1.33);g.add(cb);iz.visible=false;return g}
// ---------- bagaj içi ----------
function bagaj(){const g=new T.Group(),h=mt('hali','#3a3b40',1),k=mt('kara2','#232427',.9);bx(g,h,0,.46,-1.42,1.16,.03,.56);for(const s of[-1,1])bx(g,h,s*.58,.66,-1.4,.03,.4,.56);bx(g,h,0,.7,-1.16,1.18,.5,.05,0,-.14);bx(g,k,0,.475,-1.7,1.1,.05,.04);
  cy(g,mt('tank','#c7ccd0',.4,{metalness:.5}),0,.585,-1.27,.1,.8,0,PI/2);bx(g,mt('etl','#2f8a4a',.6),0,.585,-1.372,.16,.06,.006);bx(g,mt('takim','#a3211b',.5),.38,.54,-1.52,.26,.13,.17);bx(g,mt('al'),.38,.615,-1.52,.12,.015,.02);const u=new T.Mesh(new T.TorusGeometry(.07,.011,3,3),mt('refl','#d0301c',.4));u.position.set(-.45,.52,-1.6);u.rotation.x=-PI/2;g.add(u);g.esya=new T.Group();g.add(g.esya);return g}
function esyaCiz(){if(!BA)return;const e=BA.esya;e.clear();const L=Object.entries(G.ev.bgj||{}).filter(q=>q[1]>0),R=['#7a5a3a','#39506b','#8a3a2c','#5f6f42','#b08a4a'];let i=0;for(const[,n]of L)for(let j=0;j<Math.min(n,2)&&i<7;j++,i++){const p=bx(e,mt('es'+i%5,R[i%5],.9),-.2+(i%4)*.13,.52+(i/4|0)*.1,-1.52+(i%2)*.06,.115,.09+(i%3)*.012,.13,i*.4)}}
// ---------- kapaklar ----------
const D=()=>G.uno?.s,pl=()=>{const[P,Q]=[D().cab[3],D().cab[2]];return y=>lerp(P[0],Q[0],clamp((y-P[1])/(Q[1]-P[1])))};
function kapakKur(t){const c=G.uno,s=c.s,W=s.W/2,g=new T.Group();let q;
  const ck=[['paint','paintO'],['trim','trimO']],B=[];
  // gövde içindeki kapalı kutu, kapak açılınca kaldırılır
  const en=(j,P,e)=>Math.max(P[j*3],P[j*3+3],P[j*3+6])-Math.min(P[j*3],P[j*3+3],P[j*3+6])>e;B.push(ayir(c,[ck[1]],t=='k'?(k,j,x,y,z,P)=>z>.74&&z<1.69&&y>.15&&y<.84&&en(j,P,1.3):(k,j,x,y,z,P)=>z<-1.02&&z>-1.75&&y>.3&&y<.88&&en(j,P,1.1)));
  if(t=='k'){const m=(c.gO||c.geo).tmp[2],X=W*.837,z0=s.cab[0][0]-.03;g.position.set(0,.89,z0);q=ayir(c,ck,(k,j,x,y,z)=>k=='paint'?j>=m[0]&&j<m[1]:z>z0+.03&&z<s.L/2-.06&&y>s.belt-.02-(z-z0)*.2&&y<1,[[1,0,0,X],[-1,0,0,X]])}
  else{const z=pl(),X=.31*s.W,py=.525,yb=s.belt+.015;g.position.set(0,s.cab[2][1]+.005,s.cab[2][0]-.01);q=ayir(c,ck,(k,j,x,y,Z)=>Z<-s.L/2+.2&&y<yb&&y>py-.1,[[1,0,0,X],[-1,0,0,X],[0,-1,0,-py],[0,0,1,-s.L/2+.2]]);const u=ayir(c,[...ck,['glass','glassO']],(k,j,x,y,Z)=>y>=yb&&Z<z(y)+.035&&Math.abs(x)<W-.1);q.L.push(...u.L);B.push(u)}
  const g0=q.geri;q.geri=()=>{g0();for(const b of B.reverse())b.geri()};for(const[,b]of B[0].L)b.dispose();
  if(!q||!q.L.some(p=>p[0]=='paint')){q?.geri();return null}
  const o=g.position;g.q=q;for(const[k,b]of q.L){b.translate(-o.x,-o.y,-o.z);const m=k=='paint'?c.pm:k=='glass'?c.mG.material:c.mT.material,e=new T.Mesh(b,m);e.castShadow=k!='glass';e.receiveShadow=true;e.userData.hs=1;g.add(e);if(k=='paint'){const f=new T.Mesh(b,MT.ic??=patch(new T.MeshStandardMaterial({color:'#3a3a3b',roughness:.85,side:T.BackSide})));f.userData.hs=1;g.add(f)}}
  g.kal=q.K.map(([k,b])=>{const e=new T.Mesh(b,k=='paint'?c.pm:c.mT.material);e.castShadow=e.receiveShadow=true;e.userData.hs=1;c.body.add(e);return e});
  g.cocuk=[];if(t=='b'){const v=V(),S=V();for(const e of c.body.children){if(e===c.cE1){g.cocuk.push(e);continue}if(!e.isMesh||e===c.mP||e===c.mT||e===c.mG||e.userData.hs||e===c.dummy)continue;const q=e.geometry;q.boundingBox??(q.computeBoundingBox());q.boundingBox.getCenter(v).applyEuler(e.rotation).add(e.position);q.boundingBox.getSize(S);if(S.x<1.1&&v.z<z1(v.y)&&Math.abs(v.x)<.5&&v.y>.545)g.cocuk.push(e)}}
  c.body.add(g);g.updateMatrixWorld(true);for(const e of g.cocuk)g.attach(e);
  // dayama çubuğu
  if(t=='k'){const d=g.day=new T.Mesh(new T.CylinderGeometry(.006,.006,1,8).translate(0,.5,0),mt('al'));d.visible=false;c.body.add(d)}else{g.am=[-1,1].map(()=>{const d=new T.Mesh(new T.CylinderGeometry(.009,.009,1,8).translate(0,.5,0),mt('kara'));c.body.add(d);return d})}
  return g}
const z1=y=>D().belt<y?pl()(y)+.03:-D().L/2+.2;
function arasi(d,a,b){d.position.copy(a);const v=b.clone().sub(a);d.scale.y=v.length();d.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());d.visible=true}
function ac(t){const c=G.uno;if(A[t]){A[t].h=1;snd('kapiA',1);return true}const g=kapakKur(t);if(!g){H.toast(t=='k'?'Kaput ezilmiş, açılmıyor. Selim Usta düzeltsin':'Bagaj kapağı sıkışmış, Selim Usta düzeltsin');return false}
  if(t=='k'){KU??=motor();c.body.add(KU);KU.visible=true}else{BA??=bagaj();c.body.add(BA);BA.visible=true;esyaCiz()}A[t]={g,a:0,h:1,geo:c.geo};snd('kapiA',1);return true}
function sok(t){const q=A[t];if(!q)return;A[t]=null;const c=G.uno;for(const e of[...q.g.cocuk])if(e.parent===q.g)c.body.attach(e);if(c.geo===q.geo)q.g.q.geri();q.g.day?.removeFromParent();for(const e of q.g.kal){e.removeFromParent();e.geometry.dispose()}q.g.am?.forEach(e=>e.removeFromParent());for(const e of q.g.children)if(e.isMesh)e.geometry.dispose();q.g.removeFromParent();if(t=='k')KU?.removeFromParent();else BA?.removeFromParent()}
const kapat=t=>{if(A[t]?.h){A[t].h=0}};
export function hepsiKapat(){for(const t of['k','b'])if(A[t]){A[t].g.rotation.x=0;sok(t)}}
// ---------- eylemler ----------
function yer(P){const c=G.uno;if(!c||P.car||G.room||P.sw?.on||c.mode!='park'||c.speed>.5||c.hp<=0&&0)return null;const x=P.x-c.x,z=P.z-c.z,f=x*Math.sin(c.a)+z*Math.cos(c.a),l=x*Math.cos(c.a)-z*Math.sin(c.a);if(Math.abs(P.y-c.y)>1||Math.hypot(f,l)>3.6)return null;const L=c.s.L/2,W=c.s.W/2;if(f>L-.25&&f<L+1.15&&Math.abs(l)<.95)return'k';if(f<-L+.2&&f>-L-1.25&&Math.abs(l)<.95)return'b';if(l>W-.1&&l<W+1.1&&f>-.6&&f<1.1)return'd';return null}
const benim=()=>!(G.wanted>1);
export function eylem(P=G.P){const y=yer(P);if(!y||y=='d'||!benim())return null;const q=A[y];if(q&&!q.h)return null;if(y=='k')return q?['Motora bak',()=>act(motorBak())]:['Kaputu aç',()=>act(acS('k'),{noskip:1})];return q?['Bagaja bak',bagajBak]:['Bagajı aç',()=>act(acS('b'),{noskip:1})]}
export function eylem2(P=G.P){const y=yer(P);if(!y||!benim())return null;if(y=='d'){const c=G.uno;return c.doorT?['Kapıyı kapat',()=>{c.setDoor(0);snd('kapiA',0)}]:['Kapıyı aç',()=>{c.setDoor(1);snd('kapiA',1)}]}const q=A[y];return q?.h?[y=='k'?'Kaputu kapat':'Bagajı kapat',()=>act(kapS(y),{noskip:1})]:null}
function* yanas(t,u=.62){const c=G.uno,P=G.P,d=t=='k'?c.s.L/2+u:-c.s.L/2-u,x=c.x+Math.sin(c.a)*d,z=c.z+Math.cos(c.a)*d;yield*go(x,z,t=='k'?c.a+PI:c.a)}
function* acS(t){yield*yanas(t,t=='k'?.5:.62);hand(0,.16,.82,.42);hand(1,-.16,.82,.42);yield*w(.3);if(ac(t)){let u=0;while(u<.8){u+=yield;const y=lerp(.85,1.62,clamp(u/.7));hand(0,.16,y,.44);hand(1,-.16,y,.44)}}hand(0);hand(1);yield*w(.1)}
function* kapS(t){yield*yanas(t,t=='k'?.5:.62);hand(1,-.12,1.6,.42);yield*w(.25);kapat(t);yield*tw(.45,u=>hand(1,-.12,lerp(1.6,.85,u),.46));hand(1);G.save()}
const seviye=v=>v>.75?'Yağ seviyesi yerinde, rengi temiz.':v>.45?'Yağ ortada, idare eder.':v>.2?'Yağ alt çizgide, bir litre ekle.':'Çubuk neredeyse kuru! Hemen yağ koy.';
const kam=(x,y,z,tx,ty,tz,f=44)=>{const c=G.uno,s=Math.sin(c.a),q=Math.cos(c.a),W=(a,b)=>[c.x+q*a+s*b,c.z-s*a+q*b],a=W(x,z),b=W(tx,tz);G.sCam=(dt,cam)=>cam(a[0],c.y+y,a[1],b[0],c.y+ty,b[1],f,5,dt)};
function* motorBak(){yield*yanas('k',.3);const y=yag();kam(-.75,1.5,2.15,.12,.66,1.2,46);let is=null;const S=G.LF.scene();S.o={...S.o,noskip:1};S.loop=1;
  for(;;){is=null;G.shop('Motor bölmesi','Yağ '+(y.y>.75?'tamam':y.y>.45?'orta':'az')+' · Su '+(y.su>.4?'tamam':'eksik')+' · LPG %'+Math.round(G.uno.fuel),()=>[['Yağ çubuğunu çek, bak',0,()=>{is='c';C.closeShop()}],['Yağ ekle (1 litre)',350,()=>{is='y';C.closeShop()},y.y>.92],['Radyatöre su ekle',0,()=>{is='s';C.closeShop()},y.su>.92],['Aküyü kontrol et',0,()=>{is='a';C.closeShop()}],['Tamam',0,()=>{is='q';C.closeShop()}]]);while(is===null&&G.mode=='shop')yield;G.mode='scene';if(is===null||is=='q')break;yield*w(.2);
    if(is=='c')yield*cubuk(y);else if(is=='y'){yield*dok(bidon());y.y=clamp(y.y+.35);H.sub(G.P.id=='can'?'Can':'Gökçe','Bir litre içti, seviye yerine geldi.',2)}else if(is=='s'){yield*dok(prop('su'));y.su=1;H.sub(G.P.id=='can'?'Can':'Gökçe','Su tamam. Hararet yapmaz artık.',2)}else{hand(1,-.12,1,.5);yield*w(.6);snd('tik');hand(1);H.sub(G.P.id=='can'?'Can':'Gökçe','Kutup başları sıkı, on iki buçuk volt. Sağlam.',2.2)}yield*w(1.2)}
  S.loop=0;G.sCam=null;hand(0);hand(1);G.save()}
function* dok(b){const P=G.P,c=EVX.carry(b,1);snd('kapak');yield*tw(.7,u=>{hand(1,-.05,lerp(1,1.12,u),.5);c.roll=0;c.tilt=u*1.9});snd('dok');for(let i=0;i<8;i++)yield*w(.2);yield*tw(.35,u=>c.tilt=1.9*(1-u));EVX.drop(c);hand(1);snd('kapak')}
const bidon=()=>{const g=new T.Group();bx(g,mt('bid','#1d1f22',.45),0,-.03,0,.15,.2,.075);bx(g,mt('bidE','#d8a020',.5),0,-.04,0,.153,.11,.078);bx(g,mt('bid'),-.035,.1,0,.03,.06,.05);bx(g,mt('bid'),0,.13,0,.1,.025,.05);cy(g,mt('kirm','#b01c14',.5),.05,.1,0,.018,.06);return g};
function* cubuk(y){const P=G.P,cb=KU.cubuk,c=G.uno,o=cb.position.clone(),el=V();let k=0;
  // çubuk elde: halka avuca oturur, girip çıkarken yuvasına kayar
  const tak=u=>{k=u;P.rig.palm(1,el,.15);c.body.worldToLocal(el);cb.position.lerpVectors(o,el,u);if(u<1)cb.position.y=Math.max(cb.position.y,o.y)},tut=(x,yk,z)=>hand(1,x,yk,z),koy=kr=>{KU.iz.scale.y=Math.max(.001,kr);KU.iz.position.y=-.36+kr/2},ge=function*(s,a,b,u0,u1){yield*tw(s,u=>{const e=u*u*(3-2*u);tut(lerp(a[0],b[0],e),lerp(a[1],b[1],e),lerp(a[2],b[2],e));tak(lerp(u0,u1,Math.min(1,e*1.15)))})};
  const Y=[-.31,.84,.66],E=[-.2,1.24,.46];kam(-.62,1.52,1.85,.28,.98,1.4,36);tut(...Y);yield*w(.55);snd('tik');KU.iz.visible=true;koy(.17);yield*ge(.8,Y,E,0,1);H.sub(G.P.id=='can'?'Can':'Gökçe','Önce bir silelim…',1.4);
  yield*tw(1.2,u=>{tak(1);koy(.17*(1-u));hand(0,-.12,1.18-u*.26,.5)});hand(0);yield*ge(.65,E,Y,1,0);yield*w(.35);koy(.03+clamp(y.y,.06,1)*.13);yield*ge(.8,Y,E,0,1);kam(-.46,1.27,1.66,.2,1.0,1.42,32);H.bar('Yağ seviyesi',y.y);H.sub(G.P.id=='can'?'Can':'Gökçe',seviye(y.y),3);yield*tw(2.8,()=>tak(1));H.bar(null);kam(-.62,1.52,1.85,.28,.98,1.4,36);yield*ge(.65,E,Y,1,0);cb.position.copy(o);KU.iz.visible=false;snd('tik');hand(1);kam(-.75,1.5,2.15,.12,.66,1.2,46)}
// ---------- bagaj: eşya koy, al ----------
function bagajBak(){const b=G.ev.bgj??={},ad=k=>IT[k]?.n||k,say=()=>Object.values(b).reduce((a,n)=>a+n,0);G.shop('Uno bagajı','LPG tankı, takım çantası, reflektör yerinde. Eşya '+say()+'/20. Dokun: koy ya da al.',()=>[...Object.entries(b).filter(q=>q[1]>0).map(([k,n])=>['Al: '+ad(k)+' × '+n,0,()=>{b[k]--;if(!b[k])delete b[k];G.inv[k]=(G.inv[k]||0)+1;snd('kumas');esyaCiz();G.save()}]),...Object.entries(G.inv).filter(q=>q[1]>0).map(([k,n])=>['Bagaja koy: '+ad(k)+' × '+n,0,()=>{G.inv[k]--;if(!G.inv[k])delete G.inv[k];b[k]=(b[k]||0)+1;snd('kumas');esyaCiz();G.save()},say()>=20])],2)}
let uT=0,kT=0;export function tick(dt){const c=G?.uno;if(!c)return;
  for(const t of['k','b']){const q=A[t];if(!q)continue;if(c.mode!='park'||c.geo!==q.geo||G.room){q.g.rotation.x=0;sok(t);continue}q.a=damp(q.a,q.h,q.h?5:9,dt);const son=t=='k'?-1.02:1.32;q.g.rotation.x=son*q.a;if(!q.h&&q.a<.015){snd('kapi2');sok(t);continue}
    if(t=='k'){const u=q.g.day,p=V(-.5,-.02,.72).applyEuler(q.g.rotation).add(q.g.position);if(q.a>.75)arasi(u,V(-.5,.68,1.5),p);else u.visible=false;KU.su.scale.y=clamp(yag().su,.1,1)}else q.g.am.forEach((d,i)=>{const s=i?1:-1;arasi(d,V(s*.56,.93,-1.5),V(s*.55,-.2,-.16).applyEuler(q.g.rotation).add(q.g.position))})}
  const uz=Math.hypot(G.P.x-c.x,G.P.z-c.z);if(uz>40){kapat('k');kapat('b')}
  // dışarıdan açık bırakılan kapı: binince, araç yürüyünce ya da uzaklaşınca kapanır
  if(c.doorT&&!c.seq&&G.mode=='play'&&(G.P.car===c||c.speed>1.5||uz>40)){if((kT+=dt)>.8){c.setDoor(0);snd('kapiA',0)}}else kT=0;
  if(c.mode=='park'&&c.dr)c.doorTick(dt);
  // yağ ve su zamanla azalır
  if(G.P.car===c&&c.on){const y=yag();y.km+=c.speed*dt;y.y=Math.max(0,y.y-c.speed*dt/65000);y.su=Math.max(0,y.su-c.speed*dt/110000);if((uT-=dt)<0&&(y.y<.18||y.su<.15)){uT=75;if(y.y<.18){H.toast('Yağ lambası yandı! Kaputu aç, yağ ekle',4500);if(y.y<.05)c.hp=Math.max(12,c.hp-4)}else if(y.su<.15)H.toast('Hararet yükseliyor, radyatöre su koy',4500)}}}
export function initUnoAc(g,c){G=g;C=c;H=c.H;G.unoAc={ac,kapat,A,hepsiKapat,yer}}
