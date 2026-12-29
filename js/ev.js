// Can'ın ev hayatı: yemek ve aile sofrası bağlantıları, gün sayacı, sahne kamerası, Huzur Adası'nın boş kalması
import * as T from 'three';import {EKLE} from './rooms.js';import * as LF from './life.js';import {I} from './hud.js';import {initSofra,sofraTick,sofraOda,sofraSaat,spotAile,spotVar,masaKur} from './sofra.js';
let G,C,oda=null,ph=null,oT=0;const PI=Math.PI;
// baba evi: altı kişilik gerçek sofra masası, sandalyeler, kaseler
EKLE.can=R=>{R.rug(3.35,1.95,2.3,3,1,PI/2);R.table(3.35,1.95,1.9,.92,.75,0xa87344,{cl:0xf3ead6});for(const x of[2.9,3.8]){R.chair(x,1.25,0,0x8a5a34,0xb5472e);R.chair(x,2.65,PI,0x8a5a34,0xb5472e)}R.chair(4.56,1.95,-PI/2,0x8a5a34,0xb5472e);R.chair(2.14,1.95,PI/2,0x8a5a34,0xb5472e);masaKur(R,'can');for(const[x,z,r]of[[1.85,2.45,.62],[3.3,.86,.6]])R.spot(x,z,r,'Sofraya otur, ailece ye','',{fn:spotAile,var:spotVar})};
EKLE.koy=R=>{if(R.tip)return;masaKur(R,'koy');R.spot(2.05,2.35,.5,'Ev sahibiyle sofraya otur','',{fn:spotAile,var:spotVar})};
EKLE.daire=R=>{if(!R.tip)masaKur(R,'koy',1)};
export function initEv(g,c){G=g;C=c;G.ev.gun??=0;initSofra(g,c)}
// hikâye kişisi adada kalmasın: görev adada değilken Osman pavyonun önüne döner
function ada(){const o=G.npc.osman,s=G.story;if(!o||!s||Math.hypot(o.x-560,o.z+480)>90)return;if(s.i==11&&s.s>=0&&s.s<=3)return;Object.assign(o,{x:234.6,hx:234.6,z:94.6,hz:94.6,a:PI/2,ha:PI/2});o.place()}
export function evTick(dt){if(G.room!==oda){oda=G.room;sofraOda(!!oda)}const h=G.sky.hour;if(ph!=null&&h<ph-3)G.ev.gun=(G.ev.gun||0)+1;ph=h;sofraTick(dt);sofraSaat(dt);if((oT-=dt)<0){oT=2;ada()}}
export function kam(dt,camTo){if(!G.sCam)return false;if(!LF.scene()){G.sCam=null;return false}I.lx=I.ly=0;const P=G.P;P.rig.root.visible=true;P.rig.b[5].scale.setScalar(1);G.sCam(dt,camTo);return true}
