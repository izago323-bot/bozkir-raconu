// Özçekim ve boydan fotoğraf: kol uzanır, poz verilir, yanındakiler kadraja girer
import {Y as YL} from './yoldas.js';import {damp} from './util.js';
let G;export const initOz=g=>{G=g};
// [ad, özçekim pozu, gülümseme, boydan pozu]
export const POZ=[['Gülümse','ozA',1,null],['Ciddi','ozA',0,'ozKol'],['El salla','ozB',1,'ozSelam'],['Yumruk','ozC',.6,'ozGuc'],['Rahat','ozD',.5,'ozCep']];
let i=0,m=0;const E=[];
export const pozAd=()=>POZ[i][0];
const uygula=()=>{const r=G.P.rig,q=POZ[i];if(!m||G.P.car)return;r.setPose(m==1?q[1]:q[3]);r.smile=q[2];r.grip[0]=q[0]=='Yumruk'?1.1:.12;for(const y of E)poz(y)};
const poz=y=>{const r=y.p.rig,q=POZ[i],n=q[0];r.setPose(n=='Ciddi'?m==1?null:'ozKol':n=='El salla'?'ozSelam':n=='Yumruk'?'ozGuc':n=='Rahat'?'ozCep':null);r.smile=n=='Ciddi'?0:1};
export const pozDegis=()=>{i=(i+1)%POZ.length;uygula();return pozAd()};
// kip: 0 kapalı, 1 özçekim, 2 boydan
export function kip(k){const P=G.P,r=P.rig;m=k;for(const y of E){if(y.sahne==y.oz){y.sahne=null}y.p.rig.setPose(null);y.p.rig.smile=0;y.p.rig.look=y.p.rig.lookP=0;y.oz=null}E.length=0;if(!k||P.car){if(!P.car&&!k){r.setPose(null);r.smile=0;r.grip[0]=r.grip[1]=.3;r.look=r.lookP=0}return}
  for(const y of YL){if(y.arac||y.sahne||!y.p.rig||E.length>2)continue;y.oz=dt=>yer(y,dt);y.sahne=y.oz;E.push(y)}r.grip[1]=k==1?.75:.3;uygula()}
export const kisiler=()=>E.map(y=>y.k);
const cocuk=k=>/umay|eymen/.test(k),YB=[[.52,-.08],[-.62,-.25]],YC=[[.3,.3],[.78,.24]];
const yeri=y=>{const c=cocuk(y.k),L=E.filter(q=>cocuk(q.k)==c),i=L.indexOf(y);if(m==2&&c)return[[-.5,.05],[1,.05]][i]||[-.5,.05];if(c&&L.length==E.length)return[[.46,.16],[.92,.1]][i]||[.46,.16];return(c?YC:YB)[i]||YB[0]};
function yer(y,dt){const P=G.P,p=y.p,[lx,lz]=yeri(y),s=Math.sin(P.a),c=Math.cos(P.a),x=P.x+lx*c+lz*s,z=P.z-lx*s+lz*c;p.x=damp(p.x,x,9,dt);p.z=damp(p.z,z,9,dt);p.v=0;p.a=P.a-lx*(m==1?.75:.3);p.y0=undefined;p.rig.look=0;p.rig.lookP=damp(p.rig.lookP,m==1&&cocuk(y.k)?-.4:0,6,dt)}
// kamera
export function kam(K,c,dt,camTo){const P=G.P,y=P.y+(P.ry||0),kisa=E.some(q=>/umay|eymen/.test(q.k)),n=E.length,bo=P.id=='can'?1:.955;
  if(K.y0==null){K.y0=c.yaw;K.a0=P.a}
  if(P.car){const a=P.a+(c.yaw-K.y0);camTo(P.x+Math.sin(a)*1.05,y+1.64,P.z+Math.cos(a)*1.05,P.x,y+1.58,P.z,K.fov*.9,12,dt);return}
  if(m==1){P.a=K.a0+(c.yaw-K.y0);const s=Math.sin(P.a),q=Math.cos(P.a),w=(lx,ly,lz)=>[P.x+lx*q+lz*s,y+ly*bo,P.z-lx*s+lz*q],e=w(-.3+(n?.14:0),1.76+Math.max(-.2,Math.min(.3,(c.pitch-.16)*.6)),.66+(n?.24:0)),t=w(n>2?.5:n>1?.36:n?.24:.03,kisa?1.4:1.56,0);P.rig.look=damp(P.rig.look,-.22,5,dt);camTo(...e,...t,K.fov*(n?1.3:1.22),14,dt)}
  else{const a=P.a+(c.yaw-K.y0)+.18,D=2.9+(n?.5:0),h=1.15+(c.pitch-.16)*2;P.rig.look=0;camTo(P.x+Math.sin(a)*D,y+Math.max(.35,h),P.z+Math.cos(a)*D,P.x,y+.98,P.z,K.fov*.92,12,dt)}}
