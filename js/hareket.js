// Can'ın kayıtlı hareketleri: yürüyüş, çömelme, koşudan ani duruş, yuvarlanma, sert iniş, yere serilip kalkma
import * as BZ from './bez.js';import {MC} from './people.js';import {adiff} from './util.js';
let hzl=0,son='',dr=0,lafT=70;
// dururken etrafa bakıp kendi kendine konuşur; selam saate göre
export function kendi(G,dt){const P=G.P;if(P.id!='can'||G.mode!='play'||P.car||G.room||P.v>.4||P.aim||G.wanted>0||G.story?.step?.t=='fight'){dr=0;return}dr+=dt;lafT-=dt;if(dr<5||lafT>0)return;const h=G.sky.hour,u=G.uno,d=u?Math.hypot(u.x-P.x,u.z-P.z):99;lafT=150+Math.random()*150;dr=0;if(d<7)G.mono('uno');else if(h>7&&h<19&&!(G.sky.rain>.1))G.mono(Math.random()<.5?'hava':'manzara')}
export const selam=G=>{const h=G.sky.hour,k=Math.random()<.5?'selam':h>=5&&h<11?'gunaydin':h>=18||h<4?'aksam':'selam';G.mono(k,1)};
// true: bu karede normal hareket poz ayarı yapılmasın
export function can(P,dt,o,G){const r=P.rig,K=r.kl;if(r.kok)BZ.kok(P);const sar=(G.ev?.prom||0)>=3&&P.v<2.4&&!P.aim;
  r.yr=sar?'ySarhos':P.cr&&!P.aim?'kSessiz':(P.hp<22&&P.v<2.4)?'yTopal':P.id=='can'?'yDuz':null;r.bos=sar?'bekleSar':P.cr&&!P.aim&&MC.kEgik?'kEgik':null;
  r.yerK=r.ine=!!P.cr&&!P.aim&&!P.air;
  // yere serilme
  if(P.yd>0&&!P.bz&&!P.ydB){P.ydB=1;const v=P.iv||{x:0,z:0};if(!o.fp&&BZ.basla(P,v.x*.8,1.9,v.z*.8,{ust:.9}))P.iv=null}
  if(P.bz){P.v=0;if(P.yd>0)P.yd=Math.max(P.yd,P.bz.uy||P.bz.t>1.6?0:.1);BZ.tik(P,dt);if(!(P.yd>0)){r.act=null;r.setPose(null);const t=BZ.kalk(P,2.3);P.kk=t||.3;P.sir=Math.max(P.sir||0,P.kk+.2);P.sars=Math.max(P.sars||0,P.kk-.25)}else return true}else if(!(P.yd>0))P.ydB=0;
  if(P.kk>0){P.kk-=dt;P.v=0;return true}
  if(P.yuv>0){P.yuv-=dt;P.v=0;P.sir=Math.max(P.sir||0,.1);if(P.yuv<=0&&K)K.cik=1;return true}
  // koşarken birden bırakınca ayağını basıp durur
  if(P.v>4.6)hzl=.25;else hzl-=dt;if(!o.fp&&hzl>0&&o.l<.1&&P.v<4&&!P.air&&!P.aim&&!K&&!P.armed){hzl=0;r.klip('durKos',{bas:.3,son:.72,hiz:1.5,gec:.12,gecC:.3})}
  if(K&&/^(durKos|zipIn)$/.test(K.n)&&(o.l>.1||P.air||P.aim||P.atk>0))K.cik=1;return false}
// nişandayken ya da dövüşte zıpla: gittiği yöne yuvarlanır
export function yuvarlan(P,wx,wz,fp){if(fp||P.cr||P.air||P.yuv>0||P.st<.15||!P.aim||!MC.yuvar||Math.hypot(wx,wz)<.2)return false;P.a=Math.atan2(wx,wz);P.rig.act=null;P.rig.setPose(null);const t=P.rig.klip('yuvar',{bas:.08,son:.84,hiz:1.55,yer:1,olc:.62,gec:.08});P.yuv=t;P.v=0;P.st-=.12;return true}
export function indi(P,v,fp){if(!fp&&v>5.5&&P.v<4&&!P.armed)P.rig.klip('zipIn',{bas:.22,son:.8,hiz:2,gec:.05})}
// bayılma ya da vurulup düşme
export function seril(P){const r=P.rig;if(BZ.bosta(P))BZ.basla(P,Math.sin(P.a)*P.v*.6+(P.lx||0),.4,Math.cos(P.a)*P.v*.6+(P.lz||0),{ust:1.2});return!!P.bz}
export const serTik=(P,dt)=>{if(P.bz)BZ.tik(P,dt);else if(P.rig.rag&&!P.rig.ragC)P.rig.rag=null};
export const topla=P=>{P.bz=P.bzD=null;P.kk=P.yuv=P.ydB=0;const r=P.rig;r.rag=r.kl=null;r.ragC=0;if(r.kok)r.kok.x=r.kok.z=0};
