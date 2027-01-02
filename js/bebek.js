// Doğum sonrası bakım: hizmetli 08:00–20:00 bebeğe bakar, Alev odasında battaniyeyle kucakta emzirir, 10 gün doğum izni
import * as T from 'three';
import {patch} from './util.js';
import {addPose} from './people.js';
import {kucakla,kucakBit,kucakYer} from './kardes.js';
import {yuvam,es} from './yuva.js';

const PI=Math.PI,R=Math.random,pick=a=>a[R()*a.length|0],UH=3.3;
const L=(x,y,z)=>new T.Vector3(x,y,z).normalize();
addPose('kucak',{hy:1,sp:[.08,0,0],hd:[.2,0,0],LA:L(.16,-.52,.78),LF:L(-.2,-.12,.96),RA:L(-.16,-.52,.78),RF:L(.2,-.12,.96)});
addPose('emzir',{hy:.98,sp:[.18,0,0],hd:[.32,0,0],LA:L(.1,-.42,.82),LF:L(-.16,-.02,.98),RA:L(-.1,-.42,.82),RF:L(.16,-.02,.98),LU:L(.22,-.05,1),LL:L(.03,-1,.02),RU:L(-.22,-.05,1),RL:L(-.03,-1,.02)});

let G,C,H,hudEl=null,ortu=null,hal='bos',tHal=0,sonOda=null,zor=null,lafT=0;
const E=()=>G.ev.evl??={a:0},gun=()=>G.ev.gun||0;
const bebekVar=()=>!!es()&&!!E().c&&(G.hamile?.evre?.()??-1)==0;
const izin=()=>!!G.hamile?.dogumIzin?.();
const kalan=()=>G.hamile?.izinKalan?.()||0;
const personelSaat=()=>{const h=G.sky?.hour;return h>=8&&h<20};
const bakim=()=>bebekVar()&&personelSaat()&&G.room?.k==yuvam();
const HZ_='Nazire Hanım';
const HZLAF=['Uyu bakalım, Nazire teyzen burada.','Altını değiştirdim, mis gibi oldu.','Annesi biraz dinlensin, ben bakıyorum.','Maşallah, aynı babası.'];
const ALLAF=['Gel kuzum, annen burada.','Biraz dinlenelim, kimse rahatsız etmesin.','Uyu yavrum, ev sıcak.','Can, kapıyı yavaş kapat olur mu?'];

function hud(){const n=kalan(),el=hudEl??=(()=>{const d=document.createElement('div');d.id='izinSay';d.style.cssText='position:absolute;left:12px;top:86px;padding:6px 10px;border-radius:8px;background:rgba(20,16,12,.72);color:#f6efe4;font:700 15px "Barlow Condensed",Arial;letter-spacing:.02em;z-index:4;pointer-events:none';(document.getElementById('hud')||document.body).append(d);return d})();
  if(!n||G.mode=='title'){el.hidden=true;return}el.hidden=false;el.textContent='Doğum izni: '+n+' gün kaldı'}
function battaniye(){if(ortu)return ortu;const m=new T.Mesh(new T.BoxGeometry(.42,.28,.18),patch(new T.MeshStandardMaterial({color:'#f3e6d4',roughness:.92})));m.castShadow=true;ortu=m;return m}
function birakBebek(r){const b=r?.bbM;if(!b)return;if(r.bbEv){const[bx,by,bz,ba]=r.bbEv;r.add(b,bx,by,bz,ba)}else if(r.bes&&b.parent!==r.bes){r.bes.add(b);b.position.set(0,.5,0);b.rotation.set(0,0,0)}b.visible=bebekVar();ortu?.removeFromParent()}
function tutBebek(p,r,otur){const b=r?.bbM;if(!b||!p)return;if(b.parent!==G.scene)G.scene.add(b);b.visible=true;
  if(otur){const f=[Math.sin(p.a),Math.cos(p.a)],y=(p.y0||0)+.92;b.position.set(p.x+f[0]*.26,y,p.z+f[1]*.26);b.rotation.set(.55,p.a-PI/2,.08,'YXZ');
    const o=battaniye();if(o.parent!==G.scene)G.scene.add(o);o.position.set(p.x+f[0]*.22,y+.02,p.z+f[1]*.22);o.rotation.set(.2,p.a,0,'YXZ')}
  else kucakYer(p,b,Math.sin(G.time*1.6)*.04)}
function koy(p,x,z,a,y,sit,pose){if(!p?.rig)return;Object.assign(p,{x,z,hx:x,hz:z,a,ha:a,y0:y,y,v:0,sit:sit||0,up:sit?0:1,uyur:0,so:undefined,pose:pose||null,fixed:1});p.rig.setPose(pose||null);p.place()}
function cmdTut(p,fn){if(!p)return;p.cmd=fn;p.fixed=1}
function birakKisi(p){if(!p?.rig)return;if(p.cmd&&p.cmd._bb)p.cmd=null;p.sit=0;p.pose=null;p.up=1;p.rig.setPose(null);kucakBit(p);if(p.rig.ik)p.rig.ik[0]=p.rig.ik[1]=null}
function hizmetli(){return G.room?.R?.hzm}
function alev(){return G.room?.R?.es?.p}

const besYer=r=>{const b=r.bebekYatak||r.besYer||[1.62,-4.25,0,UH];return b};
function yerBakim(r){const[bx,bz]=besYer(r),[x,z]=r.bebekYatak?r.w(.55,-3.55):r.w(bx+.15,bz-.85),a=Math.atan2(r.w(bx,bz)[0]-x,r.w(bx,bz)[1]-z);return[x,z,a]}
function yerEmzir(r){const[x,z]=r.w(.55,4.35);return[x,z,PI+(r.rot||0)]}
function tutBakim(){const r=G.room?.R,p=hizmetli();if(!r||!p?.rig)return;const[x,z,a]=yerBakim(r);koy(p,x,z,a,UH,0,'kucak');p.rig.smile=.7;kucakla(p);tutBebek(p,r,0)}
function tutEmzir(){const r=G.room?.R,p=alev();if(!r||!p?.rig)return;const[x,z,a]=yerEmzir(r);koy(p,x,z,a,UH,-.42,'emzir');p.rig.smile=.85;kucakla(p);tutBebek(p,r,1);
  const hz=hizmetli();if(hz?.rig?.root?.visible){const[hx,hz0]=r.w(2.35,2.35);koy(hz,hx,hz0,0,UH,0,null)}}
function baslatBakim(){const r=G.room?.R,p=hizmetli();if(!r||!p?.rig?.root?.visible)return;hal='bakim';tHal=22+R()*10;tutBakim();
  const fn=()=>{tutBakim();p.a+=Math.sin((G.time||0)*1.5)*.002};fn._bb=1;cmdTut(p,fn);
  if(p.dist<9)H?.sub(HZ_,pick(HZLAF),3.2)}
function baslatEmzir(){const r=G.room?.R,p=alev();if(!r||!p?.rig?.root?.visible||p.uyur)return;hal='emzir';tHal=16+R()*6;tutEmzir();
  const fn=()=>tutEmzir();fn._bb=1;cmdTut(p,fn);
  const hz=hizmetli();if(hz){const f=()=>{if(hal=='emzir')tutEmzir()};f._bb=1;cmdTut(hz,f)}
  H?.sub('Alev',pick(ALLAF),3.4)}
function bitirHal(){const r=G.room?.R;birakKisi(hizmetli());birakKisi(alev());birakBebek(r);hal='bos';tHal=6+R()*8}

export function bebekTick(dt){if(!G?.ev)return;try{hud();
  if(!G.sky)return;
  if(G.room!==sonOda){if(sonOda)bitirHal();sonOda=G.room;hal='bos';tHal=1.2}
  if(!bebekVar()||G.room?.k!=yuvam()||G.mode!='play'&&G.mode!='scene'||G.LF?.scene?.()&&!zor){if(hal!='bos')bitirHal();return}
  if(G.sky.hour>=23.5||G.sky.hour<6.8){if(hal!='bos')bitirHal();return}
  if(zor=='bakim'){if(hal!='bakim')baslatBakim();else tutBakim();return}
  if(zor=='emzir'){if(hal!='emzir')baslatEmzir();else tutEmzir();return}
  tHal-=dt;lafT-=dt;
  if(hal=='bakim'){if(!bakim()||!hizmetli()?.rig?.root?.visible){bitirHal();return}tutBakim();if(lafT<0&&hizmetli()?.dist<8){lafT=14+R()*10;H?.sub(HZ_,pick(HZLAF),2.8)}
    if(tHal<=0){if(izin()&&G.sky.hour>=8&&G.sky.hour<19.4&&alev()?.rig?.root?.visible&&!alev()?.uyur)baslatEmzir();else{bitirHal();tHal=4+R()*5}}return}
  if(hal=='emzir'){if(!izin()||!alev()?.rig?.root?.visible){bitirHal();return}tutEmzir();if(tHal<=0){bitirHal();if(bakim())baslatBakim()}return}
  if(tHal>0)return;
  if(bakim()&&hizmetli()?.rig?.root?.visible)baslatBakim();
  else if(izin()&&G.sky.hour>=8&&G.sky.hour<19.4&&alev()?.rig?.root?.visible&&!alev()?.uyur)baslatEmzir();
  else tHal=2}catch(e){console.warn('bebek',e)}}

export function initBebek(g,c){G=g;C=c;H=c.H;G.bebek={bakim,izin,kalan,hal:()=>hal,zorla:k=>{zor=k||null;if(!k)bitirHal()},hud}}
export {bakim,izin,kalan};
