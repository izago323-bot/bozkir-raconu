// Can'ın ev hayatı: yemek ve aile sofrası bağlantıları, gün sayacı, sahne kamerası, Huzur Adası'nın boş kalması
import * as T from 'three';import {EKLE} from './rooms.js';import {lokGir,lokCik,lokTick} from './lokma.js';import * as LF from './life.js';import {I} from './hud.js';import {initSofra,sofraTick,sofraOda,sofraSaat,spotAile,spotVar,masaKur} from './sofra.js';
let G,C,oda=null,ph=null,oT=0;const PI=Math.PI;
// baba evi: altı kişilik gerçek sofra masası, sandalyeler, kaseler
EKLE.can=R=>{R.table(5.68,1.18,.96,1.92,.68,0x5c3a24,{cl:0xe8dfd0});masaKur(R,'can');for(const[x,z,r]of[[4.75,1.25,.75],[5.55,2.55,.75]])R.spot(x,z,r,'Sofraya otur, ailece ye','',{fn:spotAile,var:spotVar})};
EKLE.koy=R=>{if(R.tip)return;masaKur(R,'koy');R.spot(2.05,2.35,.5,'Ev sahibiyle sofraya otur','',{fn:spotAile,var:spotVar})};
EKLE.daire=R=>{if(!R.tip)masaKur(R,'koy',1)};
export function initEv(g,c){G=g;C=c;G.ev.gun??=0;initSofra(g,c)}
// hikâye kişisi adada kalmasın: görev adada değilken Osman pavyonun önüne döner
function ada(){const o=G.npc.osman,s=G.story;if(!o||!s||Math.hypot(o.x-560,o.z+480)>90)return;if(s.i==11&&s.s>=0&&s.s<=3)return;Object.assign(o,{x:234.6,hx:234.6,z:94.6,hz:94.6,a:PI/2,ha:PI/2});o.place()}
export function evTick(dt){if(G.room!==oda){oda=G.room;sofraOda(!!oda);oda?lokGir(G):lokCik()}const h=G.sky.hour;if(ph!=null&&h<ph-3)G.ev.gun=(G.ev.gun||0)+1;ph=h;sofraTick(dt);lokTick(G,dt);sofraSaat(dt);if((oT-=dt)<0){oT=2;ada()}}
export function kam(dt,camTo){if(!G.sCam)return false;if(!LF.scene()){G.sCam=null;return false}I.lx=I.ly=0;const P=G.P;P.rig.root.visible=true;P.rig.b[5].scale.setScalar(1);G.sCam(dt,camTo);return true}
