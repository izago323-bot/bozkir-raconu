// Tarım: biçerdöver tablası, römork (takılıp çekilir), hasat ve buğday taşıma işleri
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {clamp,adiff} from './util.js';import {height,solid,FIELD,doors} from './world.js';import {cars} from './cars.js';import {teker} from './agir.js';import * as AU from './audio.js';
let G,C,H,R=null;const L=2.75,ALIM=[-40,-8],SILO=[322,300];const mb=(c,r=.75)=>new T.MeshStandardMaterial({color:c,roughness:r});
const kut=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).toNonIndexed().translate(x,y,z);
function romork(){const g=new T.Group(),b=new T.Group();g.add(b);const m=(a,c,r)=>{const q=new T.Mesh(mergeGeometries(a.map(x=>{x=x.index?x.toNonIndexed():x;return x})),mb(c,r));q.castShadow=q.receiveShadow=true;b.add(q);return q};
  m([kut(1.98,.08,3.3,0,.92,0),kut(.05,.62,3.3,-.97,1.26,0),kut(.05,.62,3.3,.97,1.26,0),kut(1.98,.62,.05,0,1.26,1.63),kut(1.98,.62,.05,0,1.26,-1.63)],'#2f5f8a',.55);
  const dik=[];for(const s of[-1,1])for(let i=0;i<5;i++)dik.push(kut(.05,.66,.07,s*1.01,1.25,-1.6+i*.8));for(const s of[-1,1])for(let i=0;i<4;i++)dik.push(kut(.07,.66,.05,-.9+i*.6,1.25,s*1.67));dik.push(kut(2.06,.06,.06,0,1.58,1.65),kut(2.06,.06,.06,0,1.58,-1.65),kut(.06,.06,3.36,-1,1.58,0),kut(.06,.06,3.36,1,1.58,0));m(dik,'#e8b21e',.5);
  const o=[kut(.1,.12,3.2,-.5,.8,0),kut(.1,.12,3.2,.5,.8,0),kut(1.9,.1,.1,0,.42,-.1)];for(const s of[-1,1]){const k=kut(.09,.09,1.45,0,0,0);k.rotateY(s*.36);k.translate(s*.27,.62,2.2);o.push(k)}o.push(kut(.16,.08,.3,0,.58,2.86),kut(.07,.55,.07,.3,.3,2.35));m(o,'#2a2c2e',.7);
  const lb=[kut(.22,.1,.03,-.75,.8,-1.69),kut(.22,.1,.03,.75,.8,-1.69)];m(lb,'#c4201c',.4);
  const w=[];for(const s of[-1,1]){const t=new T.Mesh(teker(.42,.24,'traktorOn'),new T.MeshStandardMaterial({vertexColors:true,roughness:.8}));t.position.set(s*.93,.42,-.1);t.castShadow=true;b.add(t);w.push(t)}
  const yg=new T.PlaneGeometry(1.88,3.2,8,12).rotateX(-Math.PI/2),p=yg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.94,z=p.getZ(i)/1.6;p.setY(i,.34*(1-x*x)*(1-z*z)+Math.random()*.03)}yg.computeVertexNormals();const y=new T.Mesh(yg,mb('#d9a441',.95));y.visible=false;b.add(y);G.scene.add(g);return{g,b,w,y}}
function yerles(dt=0){const r=R,q=r.m;const f=r.a,y0=height(r.x,r.z),y1=height(r.x+Math.sin(f)*2,r.z+Math.cos(f)*2);q.g.position.set(r.x,y0,r.z);q.g.rotation.set(0,f,0);q.b.rotation.x=-Math.atan2(y1-y0,2);if(dt)for(const w of q.w)w.rotation.x+=r.v*dt/.42;q.y.visible=r.yuk>.02;q.y.position.y=.98+r.yuk*.5}
const uc=()=>[R.x+Math.sin(R.a)*L,R.z+Math.cos(R.a)*L],kanca=c=>[c.x-Math.sin(c.a)*1.45,c.z-Math.cos(c.a)*1.45];
function tak(c){R.c=c;AU.fx.kapi?.();H.toast('Römork takıldı. Geniş dön, geri giderken kırılır')}
function birak(){R.c=null;AU.fx.kapi?.();H.toast('Römork bırakıldı')}
export const ceken=c=>R?.c===c;
export function initTarim(g,c){G=g;C=c;H=c.H;R={x:312,z:306,a:Math.PI/2,v:0,yuk:0,c:null,m:romork()};G.romork=R;yerles();const mk=G.marks;G.marks=()=>mk().concat(isaret());
  for(const c of cars)if(c.k=='bicer'){const t=new T.Group(),k=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2;k.push(kut(4.3,.05,.12,0,Math.sin(a)*.5,Math.cos(a)*.5));for(let x=-2;x<=2;x+=1){const d=kut(.03,.5,.03,0,.25,0);d.rotateX(Math.PI/2-a);d.translate(x,0,0);k.push(d)}}const m=new T.Mesh(mergeGeometries(k),mb('#d8b21e',.5));m.castShadow=true;t.add(m);t.position.set(0,1.02,3.15);c.body.add(t);c.dolap=t}}
let sT=0,gT=0;
export function tarimTick(dt){const P=G.P,r=R;if(!r)return;if((gT-=dt)<0){gT=5;gun()}
  if(r.c){const c=r.c;if(!cars.includes(c)||c.hp<=0||c.y<-1.8&&c.batik){r.c=null;return}const[hx,hz]=kanca(c),ox=r.x,oz=r.z;let dx=hx-r.x,dz=hz-r.z;let a=Math.atan2(dx,dz);const fark=clamp(adiff(c.a,a),-1.25,1.25);a=c.a+fark;r.a=a;r.x=hx-Math.sin(a)*L;r.z=hz-Math.cos(a)*L;r.v=((r.x-ox)*Math.sin(a)+(r.z-oz)*Math.cos(a))/Math.max(dt,.001);yerles(dt)}
  if(!P.car&&!G.room&&Math.abs(P.x-r.x)<4&&Math.abs(P.z-r.z)<4){const s=Math.sin(r.a),k=Math.cos(r.a),dx=P.x-r.x,dz=P.z-r.z;let u=dx*k-dz*s,v=dx*s+dz*k;const ax=1.3-Math.abs(u),az=1.95-Math.abs(v);if(ax>0&&az>0){if(ax<az)u=Math.sign(u||1)*1.3;else v=Math.sign(v||1)*1.95;P.x=r.x+u*k+v*s;P.z=r.z-u*s+v*k}}
  const c=P.car;if(c?.k=='bicer'){c.dep??=0;const s=Math.sin(c.a),k=Math.cos(c.a);if(c.dolap&&c.on)c.dolap.rotation.x+=dt*(2+c.speed);if(c.speed>.5&&c.vf>0&&c.dep<1){let n=0;for(const o of[-1.8,-.9,0,.9,1.8])n+=G.world.harvest(c.x+s*3.3+k*o,c.z+k*3.3-s*o,1.3);if(n){G.fx.straw(c.x-s*3,c.y+1.6,c.z-k*3);G.jobs?.bicti?.(n);c.dep=Math.min(1,c.dep+n/1800);if((sT-=dt)<0){sT=.12;AU.fx.harvest()}if(c.dep>=1)H.toast('Depo doldu. Römorkun yanına yanaş, boşalt')}}}}
export function diz(c){if(!R||R.c!==c)return;const[x,z]=kanca(c);R.a=c.a;R.x=x-Math.sin(c.a)*L;R.z=z-Math.cos(c.a)*L}
export function eylem(){const P=G.P,c=P.car;if(!c||G.room||!R||c.speed>1.5)return null;
  if(c.k=='traktor'){if(R.c===c){if(R.yuk>.05&&Math.hypot(c.x-ALIM[0],c.z-ALIM[1])<22)return['Buğdayı ofise sat',sat];return null}const[a,b]=uc(),[x,z]=kanca(c);if(Math.hypot(a-x,b-z)<2.6||Math.hypot(R.x-c.x,R.z-c.z)<6)return['Römorku tak',()=>{const[x,z]=kanca(c);R.a=c.a;R.x=x-Math.sin(c.a)*L;R.z=z-Math.cos(c.a)*L;tak(c);yerles()}]}
  if(c.k=='bicer'&&c.dep>.05){if(R.yuk<.98&&Math.hypot(R.x-c.x,R.z-c.z)<9)return['Buğdayı römorka boşalt',()=>{const n=Math.min(c.dep,1-R.yuk);c.dep-=n;R.yuk+=n;yerles();G.fx.straw(R.x,2.2,R.z);AU.fx.harvest();H.toast('Römork %'+Math.round(R.yuk*100)+' dolu. Traktörle meydandaki ofise götür',3)}];if(Math.hypot(c.x-SILO[0],c.z-SILO[1])<16)return['Depoyu çiftliğe boşalt',()=>{const p=Math.round(c.dep*500);c.dep=0;kazan(p,'Çiftlik, buğday')}]}return null}
export function eylem2(){const c=G.P.car;if(c&&R?.c===c&&c.speed<1.5)return['Römorku bırak',birak];return null}
function kazan(p,t){G.money+=p;AU.fx.cash();G.phone?.log?.(t,p);H.toast(t+': +₺'+p,3)}
function sat(){const p=Math.round(R.yuk*1400);R.yuk=0;yerles();kazan(p,'Toprak ofisi');G.xp?.(20)}
let sg=null;export const isaret=()=>{const o=[],c=G.P.car;if(!R||!c)return o;if(c.k=='traktor'&&!R.c)o.push([R.x,R.z,'#2f8ad0',9]);if(c.k=='traktor'&&R.c&&R.yuk>.05)o.push([...ALIM,'#f2b60f',12]);if(c.k=='bicer'){if(c.dep>.9)o.push([R.x,R.z,'#2f8ad0',12]);else o.push([FIELD.x,FIELD.z,'#f2b60f',10])}return o};
// ekin iki günde yeniden boy atar
export function gun(){const g=G.ev.gun||0;if(G.world.cutRatio()>.35){if(sg==null)sg=g;if(g>=sg+2&&!G.story?.step?.t?.includes('harvest')&&Math.hypot(G.P.x-FIELD.x,G.P.z-FIELD.z)>220){G.world.regrow();sg=null}}else sg=null}
