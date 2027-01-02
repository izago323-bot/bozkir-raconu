// Yakın dövüş: hazırlık-vuruş-toparlanma, denge, karşılama, sıyrılma, savrulma; düşman da korunur, sırayla saldırır
import {clamp,damp,lerp,adiff} from './util.js';import {collide} from './world.js';import {addPose} from './people.js';import * as AU from './audio.js';import {grunt} from './voice.js';
const R=Math.random,pick=a=>a[R()*a.length|0],hyp=Math.hypot,d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),PI=Math.PI;let G,C,H;
// ---------- pozlar ----------
{const SL={LA:[.3,-.72,.55],LF:[-.3,.85,.45]},SG={RA:[-.32,-.82,.35],RF:[.38,.86,.42]},B0={LU:[.18,-1,.32],LL:[.05,-1,-.2],RU:[-.22,-1,-.1],RL:[-.05,-1,-.38]},B1={LU:[.16,-1,.52],LL:[.04,-1,-.1],RU:[-.18,-1,-.38],RL:[-.04,-.88,-.72]},
 P={jabW:{hy:.935,hip:[0,-.2,0],sp:[.2,.12,0],hd:[-.02,.12,0],LA:[.42,-.85,.1],LF:[-.12,.72,.68],...SG,...B0},
  jabS:{hy:.94,hip:[.02,-.95,0],sp:[.22,-.28,-.04],hd:[-.1,1.12,0],LA:[.14,.07,1],LF:[.02,.05,1],...SG,...B1},
  kroW:{hy:.915,hip:[0,-.72,0],sp:[.16,-.34,-.06],hd:[0,1.0,0],...SL,RA:[-.62,-.72,-.42],RF:[.22,.7,.68],...B0},
  kroS:{hy:.92,hip:[.04,.68,0],sp:[.26,.38,.05],hd:[-.14,-.95,0],LA:[.42,-.72,.3],LF:[-.3,.9,.3],RA:[-.08,.07,1],RF:[.05,.06,1],...B1},
  hokW:{hy:.9,hip:[0,.16,0],sp:[.2,.34,.12],hd:[0,-.38,0],LA:[.86,-.42,-.28],LF:[.42,.5,.66],...SG,...B0},
  hokS:{hy:.94,hip:[0,-1.1,0],sp:[.1,-.5,-.07],hd:[0,1.42,0],LA:[.52,.1,.82],LF:[-.9,.12,.36],...SG,...B1},
  savW:{hy:.9,hip:[0,-1.05,0],sp:[.06,-.5,-.14],hd:[0,1.4,0],LA:[.5,-.5,.55],LF:[-.12,.85,.5],RA:[-.78,-.12,-.68],RF:[-.2,.62,-.5],...B0},
  savS:{hy:.87,hip:[.08,.95,0],sp:[.34,.55,.08],hd:[-.14,-1.2,0],LA:[.6,-.7,.1],LF:[.1,.6,.75],RA:[-.42,.12,.86],RF:[.84,.0,.5],LU:[.2,-.84,.66],LL:[.03,-1,-.26],RU:[-.2,-1,-.46],RL:[-.05,-.76,-.82]},
  aprW:{hy:.83,hip:[.1,-.5,0],sp:[.42,-.24,-.2],hd:[-.25,.7,0],...SL,RA:[-.42,-1,-.15],RF:[.08,-.5,.85],LU:[.2,-.8,.6],LL:[.04,-1,-.42],RU:[-.24,-.95,.14],RL:[-.05,-1,-.62]},
  aprS:{hy:1.0,hip:[-.06,.66,0],sp:[-.14,.34,.06],hd:[-.3,-.85,0],LA:[.4,-.8,.25],LF:[-.2,.85,.5],RA:[-.14,-.28,.9],RF:[.14,.97,.28],...B1},
  tekW:{hy:.97,hip:[-.04,-.1,0],sp:[.16,0,0],hd:[-.05,.1,0],...SL,...SG,LU:[.1,-1,.06],LL:[.03,-1,-.14],RU:[-.1,-.12,1],RL:[-.03,-1,-.2],RT:[-.3,0,0]},
  tekS:{hy:.985,hip:[-.26,.28,0],sp:[-.22,.1,0],hd:[.12,-.3,0],LA:[.7,-.5,.3],LF:[.1,.5,.8],RA:[-.75,-.6,-.15],RF:[-.2,.4,.75],LU:[.1,-1,-.08],LL:[.03,-1,-.16],RU:[-.05,-.1,1],RL:[-.02,-.02,1],RT:[-.9,0,0]},
  altW:{hy:.93,hip:[0,-.55,0],sp:[.14,.2,0],hd:[0,.35,0],...SL,RA:[-.5,-.75,.2],RF:[.2,.85,.4],LU:[.16,-1,.14],LL:[.04,-1,-.26],RU:[-.36,-.86,-.3],RL:[-.14,-.5,-.86]},
  altS:{hy:.92,hip:[-.05,.78,.06],sp:[.02,-.34,.12],hd:[.05,-.4,0],LA:[.6,-.6,.35],LF:[-.1,.75,.6],RA:[-.7,-.65,-.25],RF:[-.3,.3,.7],LU:[.12,-1,.04],LL:[.04,-1,-.24],RU:[.05,-.74,.72],RL:[.34,-.52,.82],RT:[-.5,0,0]},
  kavW:{hy:.93,hip:[.04,0,0],sp:[.22,0,0],hd:[.02,0,0],LA:[.24,.02,.96],LF:[-.2,.16,.96],RA:[-.24,.02,.96],RF:[.2,.16,.96],...B1},
  dizS:{hy:.98,hip:[-.24,.16,0],sp:[.1,0,0],hd:[.18,-.1,0],LA:[.3,-.42,.84],LF:[-.18,-.34,.92],RA:[-.3,-.42,.84],RF:[.18,-.34,.92],LU:[.1,-1,.02],LL:[.03,-1,-.14],RU:[-.05,.3,1],RL:[-.03,-1,-.42],RT:[.4,0,0]},
  firS:{hy:.9,hip:[.06,.75,0],sp:[.3,.45,.1],hd:[0,-.6,0],LA:[-.2,-.1,1],LF:[-.5,-.05,.85],RA:[-.7,.0,.7],RF:[-.55,-.05,.85],...B1},
  blok:{hy:.91,hip:[.05,-.3,0],sp:[.3,0,0],hd:[.24,.3,0],LA:[.2,-.4,.84],LF:[-.16,1,.14],RA:[-.2,-.46,.8],RF:[.14,1,.16],LU:[.19,-.95,.42],LL:[.05,-1,-.36],RU:[-.22,-1,-.08],RL:[-.05,-1,-.46]},
  blokV:{hy:.875,hip:[-.04,-.36,0],sp:[.2,-.08,0],hd:[.36,.4,0],LA:[.2,-.52,.66],LF:[-.2,1,-.1],RA:[-.2,-.58,.62],RF:[.16,1,-.08],LU:[.19,-.9,.5],LL:[.05,-1,-.5],RU:[-.22,-1,-.2],RL:[-.05,-1,-.5]},
  savus:{hy:.92,hip:[0,.32,0],sp:[.14,.3,0],hd:[0,-.5,0],LA:[.02,-.12,.95],LF:[-.86,.5,.3],RA:[-.5,-.85,.05],RF:[.1,.7,.7],...B0},
  syrL:{hy:.83,hip:[.05,-.2,-.1],sp:[.36,-.1,-.5],hd:[-.12,.28,.3],...SL,...SG,LU:[.42,-.84,.36],LL:[.06,-1,-.5],RU:[-.2,-1,.02],RL:[-.06,-1,-.4]},
  syrR:{hy:.83,hip:[.05,.1,.1],sp:[.36,.12,.5],hd:[-.12,0,-.3],...SL,...SG,LU:[.2,-1,.12],LL:[.06,-1,-.4],RU:[-.44,-.84,.28],RL:[-.06,-1,-.52]},
  syrG:{hy:.92,hip:[-.1,-.4,0],sp:[-.3,0,0],hd:[.22,.4,0],LA:[.4,-.6,.55],LF:[-.1,.85,.5],RA:[-.4,-.7,.35],RF:[.2,.9,.4],LU:[.16,-1,.42],LL:[.05,-1,.1],RU:[-.2,-.92,-.5],RL:[-.05,-1,-.6]},
  // vurulan: başı yana, geriye; karnı, bacağı; sersem salınım
  basL:{hy:.94,hip:[-.03,.34,.02],sp:[-.1,.5,.2],hd:[-.08,.95,.3],LA:[.72,-.66,.2],LF:[.3,.2,.9],RA:[-.56,-.72,.32],RF:[.05,.5,.8],LU:[.2,-1,.16],LL:[.05,-1,-.24],RU:[-.2,-1,-.3],RL:[-.05,-1,-.44]},
  basR:{hy:.94,hip:[-.03,-.34,-.02],sp:[-.1,-.5,-.2],hd:[-.08,-.95,-.3],LA:[.56,-.72,.32],LF:[-.05,.5,.8],RA:[-.72,-.66,.2],RF:[-.3,.2,.9],LU:[.2,-1,-.1],LL:[.05,-1,-.4],RU:[-.2,-1,.2],RL:[-.05,-1,-.22]},
  basG:{hy:.95,hip:[-.16,.06,0],sp:[-.34,.06,.03],hd:[-.55,.05,0],LA:[.8,-.42,.24],LF:[.5,.25,.8],RA:[-.8,-.45,.2],RF:[-.5,.25,.8],LU:[.17,-1,.34],LL:[.04,-1,-.04],RU:[-.2,-1,-.28],RL:[-.05,-1,-.42]},
  karin:{hy:.85,hip:[.2,0,0],sp:[.86,.06,0],hd:[-.1,.05,0],LA:[.34,-.9,.25],LF:[-.82,-.12,.5],RA:[-.34,-.9,.25],RF:[.82,-.16,.5],LU:[.22,-.96,.46],LL:[.05,-1,-.52],RU:[-.24,-1,.1],RL:[-.05,-1,-.68]},
  bacV:{hy:.8,hip:[.1,.12,-.1],sp:[.4,.1,-.24],hd:[.05,.1,0],LA:[.4,-.9,.35],LF:[.16,-.85,.5],RA:[-.7,-.6,.2],RF:[-.4,.1,.8],LU:[.28,-.8,.6],LL:[.16,-.72,-.72],RU:[-.3,-1,-.06],RL:[-.06,-1,-.36]},
  sarA:{hy:.89,hip:[.04,.16,.06],sp:[.34,.16,.2],hd:[.42,.2,.22],LA:[.36,-.95,.14],LF:[.1,-.86,.44],RA:[-.4,-.92,.1],RF:[-.08,-.7,.6],LU:[.26,-1,.24],LL:[.06,-1,-.42],RU:[-.28,-1,-.1],RL:[-.06,-1,-.4]},
  sarB:{hy:.91,hip:[-.05,-.14,-.07],sp:[.12,-.14,-.2],hd:[.22,-.22,-.26],LA:[.5,-.86,.12],LF:[.22,-.7,.55],RA:[-.36,-.95,.16],RF:[-.1,-.88,.42],LU:[.24,-1,-.08],LL:[.06,-1,-.36],RU:[-.3,-1,.28],RL:[-.06,-1,-.46]},
  downK:{hy:.135,hip:[-1.42,.1,.22],sp:[.1,-.2,.12],hd:[.2,.55,0],LA:[.75,-.55,.1],LF:[-.55,-.35,.5],RA:[-.95,.3,.05],RF:[-.3,.95,.12],LU:[.3,-.72,.66],LL:[.12,-.8,-.55],RU:[-.34,-1,.1],RL:[-.14,-1,.02],LT:[-.5,.3,0],RT:[-1.2,-.5,0]},
  sopaU:{hy:.99,hip:[-.08,-.1,0],sp:[-.22,0,0],hd:[.1,0,0],LA:[.06,.9,.34],LF:[-.24,.5,-.66],RA:[-.1,.9,.34],RF:[.2,.5,-.66],...B0},
  sopaV:{hy:.86,hip:[.14,.06,0],sp:[.58,0,0],hd:[-.3,0,0],LA:[.02,-.3,.94],LF:[-.14,-.42,.9],RA:[-.06,-.3,.94],RF:[.12,-.42,.9],...B1},
  sopaC:{hy:.93,hip:[0,.55,0],sp:[.12,.4,0],hd:[0,-.85,0],LA:[.7,.05,.5],LF:[.45,.72,-.1],RA:[.42,.0,.8],RF:[.66,.66,.06],...B0},
  sopaD:{hy:.92,hip:[0,-.75,0],sp:[.2,-.45,0],hd:[0,1.1,0],LA:[-.3,-.05,.95],LF:[-.55,-.05,.8],RA:[-.72,-.02,.68],RF:[-.62,.0,.78],...B1}};
 for(const k in P)addPose(k,P[k])}
// ---------- vuruşlar ----------
// w,s: pozlar; tw hazırlık, ts vuruş, td toparlanma (sn); m menzil; dm hasar; den denge; it itme; dur donma; kk kamera; b bölge; y yön (+1 başı sola)
export const VUR={jab:{w:'jabW',s:'jabS',tw:.06,ts:.1,td:.2,m:1.62,dm:9,den:15,it:1.5,dur:.035,kk:.5,b:'bas',y:0,ses:'y1'},
 kros:{w:'kroW',s:'kroS',tw:.1,ts:.11,td:.27,m:1.68,dm:13,den:25,it:2.3,dur:.055,kk:1,b:'bas',y:1,ses:'y2'},
 hok:{w:'hokW',s:'hokS',tw:.13,ts:.12,td:.3,m:1.5,dm:15,den:30,it:2,dur:.07,kk:1.3,b:'bas',y:-1,ses:'y2'},
 apr:{w:'aprW',s:'aprS',tw:.16,ts:.12,td:.36,m:1.45,dm:19,den:44,it:1.7,dur:.095,kk:1.8,b:'cene',y:0,ses:'y3',agir:1},
 tek:{w:'tekW',s:'tekS',tw:.15,ts:.12,td:.34,m:1.95,dm:15,den:34,it:4.4,dur:.065,kk:1.2,b:'govde',y:0,ses:'tekme',kir:1},
 alt:{w:'altW',s:'altS',tw:.12,ts:.12,td:.3,m:1.7,dm:10,den:26,it:.9,dur:.045,kk:.7,b:'bacak',y:0,ses:'tekme'},
 sav:{w:'savW',s:'savS',tw:.27,ts:.14,td:.46,m:1.75,dm:25,den:72,it:5,dur:.12,kk:2.6,b:'bas',y:1,ses:'y3',agir:1,kir:1},
 diz:{w:'kavW',s:'dizS',tw:.13,ts:.11,td:.3,m:1.35,dm:16,den:34,it:.8,dur:.08,kk:1.4,b:'govde',y:0,ses:'gov',kir:1},
 s1:{w:'sopaA',s:'sopaB',tw:.17,ts:.14,td:.3,m:2.1,dm:24,den:48,it:3.4,dur:.08,kk:1.7,b:'bas',y:1,ses:'sopa',kir:1,si:1},
 s2:{w:'sopaC',s:'sopaD',tw:.17,ts:.14,td:.3,m:2.1,dm:24,den:48,it:3.4,dur:.08,kk:1.7,b:'bas',y:-1,ses:'sopa',kir:1,si:1},
 s3:{w:'sopaU',s:'sopaV',tw:.28,ts:.13,td:.44,m:2.1,dm:36,den:90,it:4,dur:.12,kk:2.8,b:'bas',y:0,ses:'sopa',agir:1,kir:1,si:1}};
const SIRA=['jab','kros','hok','apr'],SSIRA=['s1','s2','s3'];
// ---------- ekran hissi: donma, kamera darbesi ----------
const K={p:0,y:0,r:0,z:0,vp:0,vy:0,vr:0,vz:0,on:0};
export function darbeKam(p,y=0,r=0,z=0){K.vp+=p*.5;K.vy+=y*.5;K.vr+=r*.5;K.vz+=z;K.on=1}
export const don=s=>{G.durT=Math.max(G.durT||0,s)};
export const zaman=dt=>{if(G.durT>0){G.durT-=dt;return dt*.05}return dt};
// kamera yerleştikten sonra: kısa yay, başlangıca döner
export function kamSon(cam,dt){if(!K.on)return;dt=Math.min(dt,.034);let e=0;for(const[a,v,w,z]of[['p','vp',17,.52],['y','vy',17,.5],['r','vr',15,.45],['z','vz',15,.7]]){for(let i=0;i<2;i++){K[v]+=(-w*w*K[a]-2*z*w*K[v])*dt/2;K[a]+=K[v]*dt/2}e+=Math.abs(K[a])+Math.abs(K[v])*.05}
  cam.rotateX(K.p);cam.rotateY(K.y);cam.rotateZ(K.r);const zz=1+clamp(K.z,-.1,.2);if(Math.abs(cam.zoom-zz)>.0008){cam.zoom=zz;cam.updateProjectionMatrix()}if(e<.0006){K.on=K.p=K.y=K.r=K.z=K.vp=K.vy=K.vr=K.vz=0;if(cam.zoom!=1){cam.zoom=1;cam.updateProjectionMatrix()}}}
const ses=(k,x,z)=>{const P=G.P,d=x==null?0:hyp(x-P.x,z-P.z);if(d<18)AU.fx.punch(k,1/(1+(d/5)**2))};
const ter=(x,y,z,dx,dz,n=5,v=2)=>{G.fx.add(x,y,z,0,0,0,.085,.06,.3+n*.035,[2.6,2.3,1.9],.55);for(let i=0;i<n;i++){const a=i/n*6.283;G.fx.add(x,y,z,dz*Math.cos(a)*3+dx,Math.sin(a)*3,-dx*Math.cos(a)*3+dz,.13,.035,.01,[1.15,1.05,.92],.5,2)}for(let i=0;i<n;i++)G.fx.add(x,y,z,dx*v+(R()-.5)*1.6,.5+R()*1.5,dz*v+(R()-.5)*1.6,.28+R()*.16,.014,.01,[.95,.97,1],.5,9);G.fx.add(x,y,z,dx*.5,.15,dz*.5,.16,.1,.34,[.9,.88,.84],.16)};
const toz=(x,y,z,n=5)=>{if(G.room)n=2;for(let i=0;i<n;i++){const a=R()*6.28;G.fx.add(x+Math.cos(a)*.3,y+.06,z+Math.sin(a)*.3,Math.cos(a)*.9,.25+R()*.3,Math.sin(a)*.9,.7+R()*.4,.12,.6,[.72,.64,.52],.24,-.04)}};
// ---------- oyuncu ----------
let hdf=null,hT=0,wx=0,wz=0,bas=0,blk=0,hz=null,buf=null,bufT=0,ogr=0,son=0;
const dusman=p=>p.hp>0&&!p.gone&&(p.enemy&&p.agro||p.foe===G.P)&&!(p.fd>0);
export const hedef=()=>hdf,kavgada=()=>!!hdf,kilitli=()=>G.P.sars>0||G.P.yd>0;
function hedefBul(){const P=G.P;let b=null,bs=9;if(!P.armed||P.yakin_)for(const p of G.peds){if(!dusman(p)||Math.abs(p.y-P.y)>1.5||p.cete&&p.dist>2.6)continue;const d=d2(p,P);if(d>4.2)continue;const m=hyp(wx,wz),a=Math.abs(adiff(m>.3?Math.atan2(wx,wz):P.a,Math.atan2(p.x-P.x,p.z-P.z))),s=d+a*(m>.3?1.1:.5)-(p===hdf?.5:0);if(s<bs){bs=s;b=p}}return b}
export function oyuncu(dt,X,Z,I,tap){const P=G.P;wx=X;wz=Z;P.yakin_=C.yakinSilah();
  if((hT-=dt)<0||hdf&&!dusman(hdf)){hT=.15;hdf=hedefBul()}
  for(const k of['sir','karsi','sars'])if(P[k]>0)P[k]-=dt;P.denT=(P.denT||0)-dt;P.den=P.den==null?100:P.denT<0?Math.min(100,P.den+dt*38):P.den;
  if(P.iv){const q=P.iv;P.x+=q.x*dt;P.z+=q.z*dt;const e=Math.exp(-7.5*dt);q.x*=e;q.z*=e;if(hyp(q.x,q.z)<.06)P.iv=null}
  if(P.yd>0){P.yd-=dt;if(P.yd<=0){P.rig.play([['diz',.5],['guard',.38]]);P.sars=.62;P.sir=.95;P.den=100;P.guardT=3}}
  if(P.don!=null&&P.atk>0)P.a+=adiff(P.a,P.don)*Math.min(1,dt*20);else P.don=null;
  if(kilitli()){I.once.hit=I.once.kick=I.once.jump=0;P.blT=-9;buf=null;return}
  const b=!!I.down.block;if(b&&!blk)P.blT=G.time;blk=b;
  if(hdf){H.durumKavga?.(hdf.dv?.m=='vur'&&!hdf.dv.ok);if(!G.ev.kvOgr&&!ogr){ogr=1;G.after(()=>{if(!hdf)return;G.ev.kvOgr=1;C.toast(I.touch?'Darbe gelirken Koru: karşılarsın. Zıpla: sıyrılırsın. Vur\'a basılı tut: ağır yumruk':'Darbe gelirken C: karşılarsın. Boşluk: sıyrılırsın. Vur\'u basılı tut: ağır yumruk')},1500)}
    if(tap('jump')&&P.st>.1&&!P.air)siyril()}else if(blk||P.guardT>0)H.durumKavga?.(0);
  // basılı tutunca ağır
  if(I.down.hit&&!C.ates()){bas+=dt;if(bas>.3&&P.atk<=.04&&(hdf||P.ct>0)){bas=-9;saldir('agir')}}else bas=0;
  if(buf&&P.atk<=.02){const k=buf;buf=null;if(G.time<bufT)saldir(k)}}
function siyril(){const P=G.P,b=hdf,m=hyp(wx,wz),A=Math.atan2(b.x-P.x,b.z-P.z);let a=m>.25?Math.atan2(wx,wz):A+PI;const q=adiff(A,a),yn=Math.abs(q)>2.2?'syrG':q>0?'syrL':'syrR';P.st-=.1;P.sir=.34;P.atk=.3;P.don=A;buf=null;P.rig.play([[yn,.13],[yn,.1],['guard',.2]]);itP(Math.sin(a)*5.4,Math.cos(a)*5.4);P.guardT=2.5;AU.fx.whoosh();AU.fx.step('soft')}
const itP=(x,z)=>{const P=G.P;P.iv=P.iv?{x:P.iv.x*.3+x,z:P.iv.z*.3+z}:{x,z}};
// vuracağı kişi: çubuğun gösterdiği yön öncelikli
function kim(m){const P=G.P,s=hyp(wx,wz),A=s>.3?Math.atan2(wx,wz):P.a;let b=null,bs=9;for(const p of G.peds){if(p.hp<=0||p.gone||p===P||Math.abs(p.y-P.y)>1.6)continue;const d=d2(p,P),a=Math.abs(adiff(A,Math.atan2(p.x-P.x,p.z-P.z))),du=dusman(p);if(d>(du?m+1.35:m+.75))continue;if(a>(d<1.1?2:du?1.9:1.05))continue;const q=d+a*.8-(du?1.2:0)-(p===hdf?.3:0)+(p.fd>0?1.5:0);if(q<bs){bs=q;b=p}}return b}
export function saldir(k){const P=G.P;if(P.air||kilitli())return;if(P.atk>.02){if(P.atk<.34){buf=k||'hit';bufT=G.time+.4}return}if(P.st<.05)return;if(k=='hit')k=null;
  const si=C.yakinSilah()&&k!='kick';let ad;const b0=kim(1.6);
  if(k=='kick')ad=b0&&b0.sars>0&&d2(b0,P)<1.75?'diz':b0&&d2(b0,P)<1.3&&P.ct>0&&P.sonV!='alt'?'alt':'tek';
  else if(k=='agir')ad=si?'s3':'sav';else{const L=si?SSIRA:SIRA;P.combo=P.ct>0?(P.combo+1)%L.length:0;ad=L[P.combo]}
  if(b0&&b0.sars>0&&!b0.boss&&!si&&!b0.story&&(ad=='apr'||ad=='diz')&&d2(b0,P)<1.9)return bitir(b0);
  const v=VUR[ad],b=kim(v.m),yor=P.st<.22?1.35:1,tw=v.tw*yor*(P.ct>0&&!v.agir?.8:1),ts=v.ts*yor;P.sonV=ad;P.st-=(v.agir?.11:v.si?.08:.05);P.ct=tw+ts+v.td+.35;P.atk=tw+ts+v.td*.5;P.guardT=3.2;P.block=false;
  P.rig.play([[v.w,tw],[v.s,ts],[v.s,v.agir?.07:.035],[v.si?null:'guard',v.td]]);if(R()<(v.agir?.8:.22))grunt(P.id,'hop');G.after(()=>AU.fx.punch(v.agir||v.si?'sav2':'sav1',1),tw*700);
  if(!b){const c=!G.room&&C.nearCar(1.3);if(c&&(v.si||v.ses=='tekme'))G.after(()=>C.araca(c,v.si),(tw+ts*.6)*1000);const s=v.agir?2.6:1.5;itP(Math.sin(P.a)*s,Math.cos(P.a)*s);return}
  const A=Math.atan2(b.x-P.x,b.z-P.z),D=d2(b,P);P.don=A;const rr=v.m*.68;if(D>rr+.05){const T=tw+ts*.6,u=Math.min(D-rr,1.5)/T;P.lx=Math.sin(A)*u;P.lz=Math.cos(A)*u;P.lt=T}
  sezgi(b,v,tw);G.after(()=>{if(b.gone||P.car||P.hp<=0||kilitli()||G.mode!='play')return;isabet(v,b)},(tw+ts*.6)*1000)}
// düşman darbeyi sezer: korunur, çekilir ya da yer
const usta=p=>clamp((p.boss?.5:p.enemy?.3:p.kis=='sinirli'?.2:.1)*(G.zor||1),0,.68);
function sezgi(b,v,tw){const s=b.dv;if(!s||b.stun>0||b.sars>0||b.fd>0||!dusman(b))return;const u=usta(b)*(s.yedi>2?1.7:1);s.sav=0;if(s.m=='vur'&&s.e>s.h*.5)return;const r=R();if(r<u*(v.kir?.35:1)){s.sav='blok';s.m='blok';s.t=.42;b.rig.play([['blok',.1],['blok',.3],['guard',.2]])}else if(r<u*1.55){s.sav='kac';s.m='blok';s.t=.4;const a=Math.atan2(b.x-G.P.x,b.z-G.P.z);G.after(()=>{if(b.hp<=0||b.stun>0)return;b.kx=Math.sin(a)*5.2;b.kz=Math.cos(a)*5.2;b.rig.play([['syrG',.12],['syrG',.1],['guard',.24]])},Math.max(0,tw-.04)*1000)}}
function isabet(v,b){const P=G.P,D=d2(b,P),s=b.dv;if(D>v.m+.22||s?.sav=='kac'&&D>1.25){if(s)s.sav=0;P.atk+=.1;return}
  const a=Math.atan2(b.x-P.x,b.z-P.z),sx=Math.sin(a),sz=Math.cos(a),yk=b.y+(v.b=='bacak'?.5:v.b=='govde'?1.05:1.5);const ust=(G.gucK?.()||1);
  if(s?.sav=='blok'){s.sav=0;if(!v.kir){s.yedi=0;b.den=(b.den??100)-v.den*.55;b.denT=1.6;b.kx=sx*v.it*.7;b.kz=sz*v.it*.7;b.rig.play([['blokV',.08],['blok',.16],['guard',.2]]);AU.fx.punch('blok',1);don(.03);darbeKam(.012,0,0);H.vib(12);G.fx.add(b.x-sx*.3,b.y+1.35,b.z-sz*.3,0,.2,0,.14,.08,.26,[.9,.88,.84],.2);b.hp-=v.dm*.12;s.cd=Math.min(s.cd,.35);if(b.den<=0)sersem(b);return}AU.fx.punch('blok',.7)}
  const sars=b.sars>0,ka=P.karsi>0,dm=v.dm*ust*(C.levye?.()&&v.si?1.25:1)*(b.boss?.72:1)*(sars?1.3:1)*(ka?1.55:1);P.karsi=0;
  b.hurt(dm,P.x,P.z,'p',{v,den:v.den*(ka?1.6:1),it:v.it,sx,sz,yum:1});const bit=b.hp<=0;AU.fx.punch(v.ses,1);if(ka||bit)AU.fx.punch('y3',.8);don(v.dur*(bit?1.7:ka?1.4:1));H.vib(v.agir||v.si?45:v.it>2?28:16);const k=v.kk*.0175*(bit?1.3:1);darbeKam(v.b=='cene'?-k:k*.55,-(v.y||0)*k*.8,(v.y||0)*k*.9,v.agir||bit?.9:.35);ter(b.x-sx*.18,yk,b.z-sz*.18,sx,sz,v.agir?9:4);
  if(s)s.yedi=(s.yedi||0)+1;if(bit&&!G.peds.some(p=>p.hp>0&&p!==b&&(p.enemy&&p.agro||p.foe===P))&&dus1(b)){G.yavT=.85;darbeKam(.01,0,0,1.1);G.after(()=>C.mono('kavga_iyi'),900)}}
const dus1=b=>{if(G.time<son)return false;son=G.time+6;return true};
// sersemlemiş rakibe kapanış: yakala, diz, savur
function bitir(b){const P=G.P,A=Math.atan2(b.x-P.x,b.z-P.z);P.don=A;P.atk=1.28;P.ct=0;P.sir=1.3;P.guardT=3;b.sars=0;b.stun=1.5;b.tutu=1;const x=()=>b.gone||P.hp<=0||G.mode!='play';const D=d2(b,P);if(D>.9){P.lx=Math.sin(A)*(D-.8)/.2;P.lz=Math.cos(A)*(D-.8)/.2;P.lt=.2}b.a=A+PI;P.rig.play([['kavW',.2],['kavW',.1],['dizS',.13],['dizS',.06],['kavW',.18],['savW',.14],['firS',.17],['firS',.1],['guard',.3]]);b.rig.play([['sarA',.28],['karin',.14],['karin',.5]]);AU.fx.punch('kap',1);
  const vur=(dm,den,se,kk)=>{if(x())return 0;const sx=Math.sin(A),sz=Math.cos(A);AU.fx.punch(se,1);don(.075);H.vib(30);darbeKam(kk*.0175,0,kk*.009,.5);ter(b.x-sx*.2,b.y+1.1,b.z-sz*.2,sx,sz,5);b.hp=Math.max(b.tutu?1:0,b.hp-dm);return 1};
  G.after(()=>{if(vur(14,0,'gov',1.5))grunt(b.spk,'uf')},400);G.after(()=>{b.tutu=0;if(x())return;const sx=Math.sin(A+.5),sz=Math.cos(A+.5);b.hurt(20*(b.boss?.7:1),P.x,P.z,'p',{v:VUR.sav,den:999,it:5.4,sx,sz,yum:1});AU.fx.punch('y3',1);don(.11);H.vib(50);darbeKam(.03,.02,-.035,1)},960)}
// ---------- vurulan kişi ----------
// Ped.hurt buradan tepki ister; true: poz verildi
export function tepki(p,o,dm){const v=o.v||{},P=G.P,f=Math.atan2(-o.sx,-o.sz),q=adiff(p.a,f),arka=Math.abs(q)>1.9;const s=p.dv;if(s&&s.m=='vur'){s.m='bekle';s.t=.25;s.cd=.5+R()*.5}p.den=(p.den??enc(p))-(o.den||0);p.denT=1.7;p.kx=o.sx*o.it;p.kz=o.sz*o.it;
  if(p.hp<=0){const sert=v.agir||o.it>3.6||R()<.35;if(sert)p.savur(o.sx*(1.6+o.it*.42),o.sz*(1.6+o.it*.42),v.b=='cene'?2.9:1.7+R()*.5);else p.rig.play([[arka?'karin':v.b=='govde'?'karin':'basG',.13],['diz',.3],[null,.3]]);p.stun=.5;return}
  if(p.den<=0){if(v.agir||p.sars>0||o.den>200){p.sars=0;p.den=enc(p);p.dvd=1;p.savur(o.sx*(1.3+o.it*.4),o.sz*(1.3+o.it*.4),v.b=='cene'?2.5:1.9);p.stun=1;return}sersem(p);return}
  const poz=arka?'karin':v.b=='bacak'?'bacV':v.b=='govde'?'karin':v.b=='cene'?'basG':v.y?(v.y>0?'basL':'basR'):R()<.5?'basG':pick(['basL','basR']);const u=v.agir||o.it>3?.42:v.den>24?.3:.2;p.rig.play([[poz,.085],[poz,u*.45],['guard',u]]);p.stun=u+.1}
const enc=p=>p.boss?170:p.enemy?100:80;
function sersem(p){p.den=enc(p)*.55;p.sars=1.5;p.stun=1.5;p.dv&&(p.dv.m='bekle',p.dv.cd=1);p.rig.play([['basG',.12],['sarA',.34],['sarB',.42],['sarA',.4],['guard',.3]]);grunt(p.spk,'uf')}
// savrulurken duvara çarptı
export function duvar(p,v){if(v<2.6||p.dvrT>G.time)return;p.dvrT=G.time+1;ses('dus',p.x,p.z);toz(p.x,p.y+.9,p.z,3);if(p.hp>0){p.hp=Math.max(1,p.hp-7);p.den=(p.den??100)-30;if(p.den<=0)sersem(p)}if(p.dist<9){darbeKam(.01,0,.008);H.vib(20)}}
export function yere(p,v){ses('dus',p.x,p.z);toz(p.x,p.y,p.z,v>3?7:4);if(p.dist<9)darbeKam(.008,0,0)}
// ---------- düşman beyni ----------
const jet=new Map();function jeton(p){const P=G.P,mx=(G.zor||1)<.9?1:2;for(const[q,t]of jet)if(q.hp<=0||q.gone||q.stun>.3||q.fd>0||t<G.time)jet.delete(q);if(jet.has(p))return true;if(jet.size>=mx||P.yd>0||G.time<(P.nefes||0))return false;jet.set(p,G.time+3.2);return true}
const kay=(p,dt,a,sp)=>{const ox=p.x,oz=p.z;p.x+=Math.sin(a)*sp*dt;p.z+=Math.cos(a)*sp*dt;const h=collide(p.x,p.z,.3,p.y);if(h.hit){p.x=h.x;p.z=h.z}p.v=damp(p.v,sp,9,dt);return hyp(p.x-ox,p.z-oz)<sp*dt*.3};
export function dovus(p,dt,T,en){const P=G.P,isP=T===P,D=d2(T,p),s=p.dv??={m:'bekle',t:R()*.5,cd:.25+R()*.7,yon:R()<.5?1:-1,r:2.05+R()*.5},A=Math.atan2(T.x-p.x,T.z-p.z),z=G.zor||1,sop=p.el?.g?.tip=='yakin';
  p.sars=(p.sars||0)-dt;if((p.denT=(p.denT||0)-dt)<0&&p.den!=null)p.den=Math.min(enc(p),p.den+dt*30);s.cd-=dt;s.t-=dt;
  for(const q of G.peds)if(q!==p&&q.hp>0&&Math.abs(q.x-p.x)<1.5&&Math.abs(q.z-p.z)<1.5){const dx=p.x-q.x,dz=p.z-q.z,d=hyp(dx,dz)||.01,ar=q.enemy||q.foe===T?1.5:.9;if(d<ar){if(s.m=='bekle'&&d<1.3)s.yon=adiff(Math.atan2(q.x-T.x,q.z-T.z),Math.atan2(p.x-T.x,p.z-T.z))>0?-1:1;const k=(ar-d)*Math.min(1,dt*(d<.9?5:1.6))/d;p.x+=dx*k;p.z+=dz*k}}
  if(R()<dt*.09)G.bark(p,'kavga',D<8);const poz=D<7&&!sop?'guard':null;
  if(s.m=='vur'){s.e+=dt;p.v=damp(p.v,0,10,dt);const v=s.v;if(s.e<s.h){p.a+=adiff(p.a,A)*Math.min(1,dt*(s.e<s.h*.7?9:3));if(s.lt>0){s.lt-=dt;const u=s.lv*dt;if(D>1.02){p.x+=Math.sin(p.a)*u;p.z+=Math.cos(p.a)*u}}}
    if(!s.ok&&s.e>=s.h){s.ok=1;s.gir=isP?vurP(p,v,D,A):vurN(p,T,v,D,A)}if(s.e>=s.T){if(s.ks-->0&&D<2&&p.stun<=0&&R()<(s.gir?.85:.5))return basla(p,s,D,pickV(p,s,D,sop),.72);s.m='bekle';jet.delete(p);s.cd=(p.boss?.55:en?.95:1.25)/z+R()*1;s.ger=.25+R()*.4;if(isP)P.nefes=Math.max(P.nefes||0,G.time+.45/z)}return}
  if(s.m=='blok'){p.v=damp(p.v,0,8,dt);p.a+=adiff(p.a,A)*Math.min(1,dt*9);if(s.t<0){s.m='bekle';s.sav=0;if(R()<.55)s.cd=Math.min(s.cd,.1)}return}
  p.rig.setPose(poz);
  if(s.m=='gir'){const m=sop?1.9:1.6;if(s.t<0||isP&&!jeton(p)){s.m='bekle';return}if(D<m+.35)return basla(p,s,D,pickV(p,s,D,sop),1);p.a+=adiff(p.a,A)*Math.min(1,dt*9);if(D>4)p.move(dt,T.x,T.z,4.6);else kay(p,dt,A,2.7);return}
  // çemberde dolan, aralıkta bekle
  if(D>4.4){p.move(dt,T.x+Math.sin(p.hx*9)*.5,T.z+Math.cos(p.hx*9)*.5,4.7);return}p.a+=adiff(p.a,A)*Math.min(1,dt*8);s.ger=(s.ger||0)-dt;
  if(s.ger>0&&D<2.6)kay(p,dt,A+PI,1.7);else if(D>s.r+.45)kay(p,dt,A+s.yon*.5,2.1);else if(D<s.r-.45&&D<1.7)kay(p,dt,A+PI-s.yon*.5,1.5);else{if(R()<dt*.35)s.yon*=-1;if(kay(p,dt,A+s.yon*PI/2,.75))s.yon*=-1}
  if(s.cd<0&&!(isP&&P.car)&&(!isP||G.mode=='play'&&jeton(p))){s.m='gir';s.t=1.7;s.ks=R()<.35?0:R()<(p.boss?.5:.75)?1:2}}
function pickV(p,s,D,sop){if(sop)return s.y2=R()<.25?'s3':s.y2=='s1'?'s2':'s1';const r=R();if(p.boss&&r<.22)return'sav';if(D>1.75)return r<.6?'tek':'kros';return r<.34?'jab':r<.58?'kros':r<.74?'hok':r<.84?'alt':r<.92?'tek':r<.97?'sav':'apr'}
function basla(p,s,D,ad,k){const v=VUR[ad],z=G.zor||1,tw=Math.max(v.tw*1.9,v.agir?.56:.27)*k/Math.sqrt(z),ts=v.ts*1.1;Object.assign(s,{m:'vur',v,e:0,h:tw+ts*.6,T:tw+ts+.05+v.td,ok:0,sav:0});const ge=Math.max(0,D-v.m*.66);s.lt=tw*.45+ts*.6;s.lv=Math.min(ge,1)/s.lt;G.after(()=>{if(s.m=='vur'&&s.v===v&&p.hp>0)ses(v.agir||v.si?'sav2':'sav1',p.x,p.z)},tw*800);p.rig.play([[v.w,tw],[v.s,ts],[v.s,.05],[v.si?null:'guard',v.td]]);if(v.agir)grunt(p.spk,'hop')}
// düşmanın darbesi oyuncuya
function vurP(p,v,D,A){const P=G.P;if(G.mode!='play'||P.car||P.hp<=0||D>v.m+.3||Math.abs(adiff(p.a,A))>.75)return 0;if(P.yd>0)return 0;
  if(P.sir>0){if(!(P.karsi>0)){P.karsi=1;if(P.atk<.1||P.sir>.12){G.yavT=Math.max(G.yavT||0,.22);H.vib(10)}}return 0}
  const sx=Math.sin(A),sz=Math.cos(A),on=Math.abs(adiff(P.a,A+PI))<1.35,dm=(p.dmg||6)*(G.zor||1)*v.dm/15;
  if(P.block&&on){if(G.time-(P.blT??-9)<.24/Math.sqrt(G.zor||1)){// tam anında: karşıla
      P.karsi=1.15;P.atk=0;P.rig.play([['savus',.09],['savus',.1],['guard',.2]]);AU.fx.punch('savus',1);don(.075);darbeKam(-.01,.018,0,.5);H.vib(35);p.stun=.85;p.den=(p.den??100)-36;p.denT=2;p.dv.ks=0;p.dv.m='bekle';p.dv.cd=.8;jet.delete(p);p.kx=-sx*.6;p.kz=-sz*.6;p.rig.play([['firS',.1],['bacV',.2],['guard',.5]]);ter(P.x-sx*.4,P.y+1.4,P.z-sz*.4,-sx,-sz,3);G.stat.karsi=(G.stat.karsi||0)+1;if(p.den<=0)sersem(p);return 0}
    P.st=Math.max(0,P.st-(v.agir?.3:.11));P.hp=Math.max(1,P.hp-dm*.14);itP(sx*v.it*.55,sz*v.it*.55);P.rig.play([['blokV',.08],['blok',.18]]);AU.fx.punch('blok',1);don(.03);darbeKam(.014,0,0);H.vib(18);if(P.st<.04||v.agir&&v.kir&&P.st<.3){P.sars=.55;P.block=false;P.rig.play([['basG',.12],['sarA',.22],['guard',.25]])}return 1}
  G.hurtP(dm,p.x,p.z,{v,sx,sz});return 1}
function vurN(p,T,v,D,A){if(!T.hurt||D>v.m+.3)return 0;const s=T.dv;if(s&&R()<.28){T.rig.play([['blokV',.08],['blok',.2],['guard',.2]]);ses('blok',T.x,T.z);return 0}T.hurt((p.dmg||6)*(G.zor||1)*v.dm/7,p.x,p.z,'n',{v,den:v.den*.8,it:v.it*.8,sx:Math.sin(A),sz:Math.cos(A),yum:1});ses(v.ses,T.x,T.z);return 1}
// oyuncu darbe yedi: yönüne göre savrulur, dengesi biterse sersemler ya da yere düşer
export function yedi(d,o){const P=G.P,v=o.v,ark=Math.abs(adiff(P.a,Math.atan2(-o.sx,-o.sz)))>1.9;P.den=(P.den??100)-v.den*.8;P.denT=1.8;P.atk=Math.max(0,Math.min(P.atk,.1));P.lt=0;buf=null;P.ct=0;itP(o.sx*v.it,o.sz*v.it);AU.fx.punch(v.ses,1);don(v.dur*.8);const k=v.kk*.03;darbeKam(v.b=='cene'?-k:k*.6,(v.y||0)*k*.9,-(v.y||0)*k*1.1,-.3);ter(P.x-o.sx*.15,P.y+1.5,P.z-o.sz*.15,o.sx,o.sz,3);G.shake=Math.max(G.shake||0,.14+v.kk*.05);H.vib(v.agir?90:45);
  if(P.hp<=0)return;if(P.den<=0){P.den=70;if(v.agir){P.yd=1.25;P.block=false;P.rig.act=null;AU.fx.punch('dus',1);toz(P.x+o.sx*.6,P.y,P.z+o.sz*.6,6);P.a=Math.atan2(-o.sx,-o.sz);itP(o.sx*4.5,o.sz*4.5);return}P.sars=.7;P.rig.play([['basG',.1],['sarA',.28],['sarB',.24],['guard',.25]]);return}
  const poz=ark?'karin':v.b=='bacak'?'bacV':v.b=='govde'?'karin':v.b=='cene'?'basG':v.y>0?'basL':v.y<0?'basR':'basG';P.rig.play([[poz,.085],[poz,.1],['guard',.24]]);P.sars=Math.max(P.sars||0,.16)}
// kamera: dövüşte yaklaşır, ikisinin arasına bakar, rakip kadrajdan çıkarsa nazikçe döner
let kf=0;export function kadraj(c,dt,o){kf=damp(kf,hdf&&!G.P.aim?1:0,hdf?4:2.2,dt);if(kf<.01||!hdf&&kf<.02)return o;const P=G.P;if(hdf){const dx=hdf.x-P.x,dz=hdf.z-P.z,q=adiff(c.yaw,Math.atan2(dx,dz));o.sx=dx;o.sz=dz;kadraj.x=damp(kadraj.x||0,dx*.34,5,dt);kadraj.z=damp(kadraj.z||0,dz*.34,5,dt);if(c.idle>(H.I.touch?.45:1.2)){const m=Math.abs(q),y=q<0?-1:1,h=m>.62?.62:m<.36?.36:m;if(h!=m)c.yaw+=(q-y*h)*Math.min(1,dt*(m>.62?2.4:1.5))}}o.x+=(kadraj.x||0)*kf;o.z+=(kadraj.z||0)*kf;o.y-=.16*kf;o.D=lerp(o.D,Math.min(o.D,3.3),kf);o.off=lerp(o.off,.58,kf);return o}
export function initKavga(g,c){G=g;C=c;H=c.H;G.kavga={VUR,hedef,saldir,K}}
