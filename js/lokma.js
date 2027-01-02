// Yemek yiyen ve çay içen çevredekiler: lokanta müşterileri gerçekten yer, çaycıdakilerin elinde bardak olur
import * as T from 'three';import {Yiyen,tabak,bardak,YEMEK} from './sofra.js';import {Kadeh} from './yoldas.js';import {speak} from './npc.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=Math.random;let M=[],K=new Map(),kT=0;
const LAF=['Ellerine sağlık usta, doyduk.','Usta, hesabı alalım.','Bu çorbanın üstüne çay iyi gider.'];
// oda açılınca masadaki müşterilere tabak koy
export function lokGir(G){lokCik();if(G.room?.k!='lokanta')return;const L=['corba','kofte','karni','kuru','tavuk'].filter(t=>YEMEK[t]);let i=R()*L.length|0;
  for(const p of G.room.R.peds||[])if(p.name=='Müşteri'&&p.sit){p.pose='sit';p.rig.setPose('sit');const s=Math.sin(p.a),q=Math.cos(p.a),t=L[i++%L.length],f=.5;M.push({p,t:0,y:new Yiyen(p.rig,{tabak:tabak(t),yer:V(p.x+s*f,.772,p.z+q*f),bardak:bardak('ayran'),by:V(p.x+s*(f+.1)+q*.19,.772,p.z+q*(f+.1)-s*.19),ekmek:1,n:12+(R()*5|0),hiz:.72+R()*.2,gec:R()*2})})}}
export function lokCik(){for(const m of M)m.y.sil();M=[]}
const birak=p=>{K.get(p)?.sil();K.delete(p);p.kdh=null};
export function lokTick(G,dt){
  for(const m of M){if(!m.y.bit)continue;m.t+=dt;if(!m.c&&m.t>5){m.c=1;m.t=0;m.y.cay(bardak('cay'),m.y.by,7);if(m.p.dist<6&&G.mode=='play')speak(m.p,LAF[R()*3|0])}}
  if((kT-=dt)<0){kT=.6;const L=G.peds.filter(p=>p.pose=='tea'&&p.sit&&!p.up&&p.hp>0&&!p.gone&&!p.foe&&!p.cmd&&p.dist<12&&p.rig.root.visible).sort((a,b)=>a.dist-b.dist).slice(0,5);for(const p of[...K.keys()])if(!L.includes(p))birak(p);for(const p of L)if(!K.has(p)){p.rig.setPose('sit');const k=new Kadeh(p.rig,'cay');k.dy=.2;K.set(p,k);p.kdh=k}}
  for(const[p,k]of K){if(p.gone||p.up||p.hp<=0){birak(p);continue}k.tick(dt);if(k.u<.1&&(k.bos=(k.bos||0)+dt)>9){k.bos=0;k.doldur()}}}
