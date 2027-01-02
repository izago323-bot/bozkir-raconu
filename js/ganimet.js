// Ganimet: vurulan polisten, silahlı adamdan ve ara sıra yayadan silah düşer. Üstüne yürüyünce alınır:
// o silah yoksa silahın kendisi, varsa mermisi gelir. İlk açılışta Can'ın çantasında birkaç silah hazırdır.
import * as SI from './silah.js';import {uygun} from './kopma.js';import * as AU from './audio.js';
let G,C;const L=[],R=Math.random,hyp=Math.hypot,pick=a=>a[R()*a.length|0],OLU=new WeakSet();
const SIVIL=['tabanca','tabanca','tabanca','altipatlar','altipatlar','tufek'],SANS=.14;
const polisMi=p=>p.polis||/^polis/.test(p.k||'');
function hangi(p){const k=p.sonSil||p.slh||p.el?.k;if(polisMi(p))return SI.GUNS[k]?.ara?k:'tabanca';if(p.enemy)return SI.GUNS[k]?k:R()<.35?pick(SIVIL):null;return p.walk&&uygun(p)&&R()<SANS?pick(SIVIL):null}
export function birak(k,x,z,y){const g=SI.kur(k),h=C.ground(x,z,y+.5);g.rotation.set(0,R()*6.28,Math.PI/2,'YXZ');g.position.set(x,h+.045,z);C.scene.add(g);g.visible=true;L.push({g,k,x,z,y:h,t:0});if(L.length>10)sil(0)}
const sil=i=>{L[i].g.removeFromParent();L.splice(i,1)};
function al(e){const k=e.k,g=SI.GUNS[k],ad=g.n;if(!G.arm[k]){G.arm[k]=1;if(g.ara){G.mg[k]=Math.max(1,Math.round(g.mag*(.5+R()*.5)));G.am[k]=(G.am[k]||0)+(g.roket?1:g.mag)}else if(g.am)G.am[k]=(G.am[k]||0)+1;C.H.toast(ad+' aldın'+(g.ara?' · '+(G.mg[k]+G.am[k])+' mermi':''))}
  else if(g.am){const n=g.tip=='at'?1:g.roket?1:Math.max(2,Math.round(g.pk*(.4+R()*.5)));G.am[k]=(G.am[k]||0)+n;C.H.toast(ad+(g.tip=='at'?' +':g.roket?' roketi +':' mermisi +')+n)}else C.H.toast(ad+' zaten sende var');
  AU.fx.pick?.();SI.tik('tak',0,k)}
export function tik(dt){const P=G.P;
  for(const p of G.peds){if(p.hp>0){if(p.el?.k)p.sonSil=p.el.k;if(OLU.has(p))OLU.delete(p);continue}if(OLU.has(p)||p.fly)continue;OLU.add(p);if(p.story||p.dokunma||p===P||hyp(p.x-P.x,p.z-P.z)>90)continue;const k=hangi(p);p.sonSil=null;if(k)birak(k,p.x+Math.cos(p.a)*.62,p.z-Math.sin(p.a)*.62,p.y)}
  const ben=P.id=='can'&&!P.car&&P.hp>0&&G.mode=='play';for(let i=L.length;i--;){const e=L[i],d=hyp(e.x-P.x,e.z-P.z);e.t+=dt;if(ben&&e.t>.5&&d<1.15&&Math.abs(e.y-P.y)<1.3){al(e);sil(i)}else if(e.t>150&&d>12||d>130)sil(i)}}
// bir kereye mahsus başlangıç takımı (eski kayıtlara da verilir)
export function basla(){const e=G.ev;if(e.basSil)return;e.basSil=1;for(const[k,n]of[['levye',0],['tabanca',36],['pompali',12]]){if(!G.arm[k]){G.arm[k]=1;if(n)G.mg[k]=SI.GUNS[k].mag}if(n)G.am[k]=(G.am[k]||0)+n}G.after(()=>C.H.toast(C.H.I.touch?'Çantanda silah var: levye, tabanca, pompalı':'Çantanda levye, tabanca, pompalı var. R ile çıkar',5000),9000)}
export function init(g,c){G=g;C=c;G.ganimet={L,birak}}
