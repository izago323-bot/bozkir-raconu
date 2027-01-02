// Balıkçı kıyafeti: Can baraja gelince göğüs boyu tulum ile lastik çizme giyer, ayrılınca çıkarır.
// Kabuk gövdeden ölçü alır, aynı iskelete bağlanır. Yüze, saça ve ellere dokunmaz.
import * as T from 'three';import {patch,sm} from './util.js';import {LAKE} from './world.js';
const X0=.011,NB=[.018,.02];
function kabuk(sk,sec,pay,duz){const G=sk.geometry0??=sk.geometry,p=G.attributes.position,n=G.attributes.normal,ix=G.index,N=p.count,M=new Map,id=new Int32Array(N),P=[],S=[];
  for(let i=0;i<N;i++){const k=p.getX(i).toFixed(4)+','+p.getY(i).toFixed(4)+','+p.getZ(i).toFixed(4);let a=M.get(k);if(a===undefined){a=P.length;M.set(k,a);P.push(new T.Vector3().fromBufferAttribute(p,i));S.push(new T.Vector3)}id[i]=a;S[a].x+=n.getX(i);S[a].y+=n.getY(i);S[a].z+=n.getZ(i)}
  for(const q of S)q.normalize();const I=[],kom=P.map(()=>null);for(let t=0;t<ix.count;t+=3){const a=[0,1,2].map(k=>ix.getX(t+k));if(!a.every(i=>sec(p.getX(i)-X0,p.getY(i),p.getZ(i),i)))continue;I.push(...a);for(let k=0;k<3;k++){const u=id[a[k]],v=id[a[(k+1)%3]];(kom[u]??=new Set).add(v);(kom[v]??=new Set).add(u)}}
  let Q=P.map(q=>q.clone());const it=f=>Q.forEach((q,i)=>{if(!kom[i])return;const d=q.clone().sub(P[i]).dot(S[i]),e=pay(P[i])*f-d;if(e>0)q.addScaledVector(S[i],e)});it(1);
  for(let t=0;t<duz;t++){Q=Q.map((q,i)=>{const k=kom[i];if(!k||k.size<3)return q;const o=new T.Vector3;for(const j of k)o.add(Q[j]);return q.clone().lerp(o.multiplyScalar(1/k.size),.6)});it(t<duz-1?1:.75)}
  const V=P.map(()=>new T.Vector3),u=new T.Vector3,v=new T.Vector3;for(let t=0;t<I.length;t+=3){const[a,b,c]=[id[I[t]],id[I[t+1]],id[I[t+2]]];u.subVectors(Q[b],Q[a]);v.subVectors(Q[c],Q[a]);u.cross(v);V[a].add(u);V[b].add(u);V[c].add(u)}
  const A=new Float32Array(N*3),B=new Float32Array(N*3);for(let i=0;i<N;i++){const a=id[i];if(Q[a].y<.002)Q[a].y=.002;Q[a].toArray(A,i*3);u.copy(V[a]).normalize().toArray(B,i*3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(A,3));g.setAttribute('normal',new T.BufferAttribute(B,3));for(const k of['skinIndex','skinWeight'])g.setAttribute(k,G.attributes[k]);g.setIndex(I);return g}
const mal=(key,f,o)=>patch(new T.MeshStandardMaterial({side:T.DoubleSide,...o}),{key,vp:'varying vec3 bP;\n',v:{'#include <begin_vertex>':'#include <begin_vertex>\n bP=position;'},fp:'varying vec3 bP;',f:{'#include <color_fragment>':'#include <color_fragment>\n{float ax=abs(bP.x-'+X0+'),y=bP.y,on=step(0.,bP.z);vec3 d=diffuseColor.rgb;'+f+'diffuseColor.rgb=d;}'}});
export function giy(rig,sk){const U=sk.userData;const c=U.bk??=(()=>{const z=sk.geometry.attributes.zn||sk.geometry0.attributes.zn,bas=i=>z&&z.getW(i)>.5;
    const tul=kabuk(sk,(x,y,q,i)=>y>.3&&y<1.53&&Math.abs(x)<(y<1.1?.25:.2)&&!(bas(i)&&y>1.5),q=>q.y>1.25?.012:.016+.012*sm(.95,.6,q.y),7),ciz=kabuk(sk,(x,y)=>y<.47&&Math.abs(x)<.3,q=>.014+.02*sm(.1,.4,q.y),6);
    const mt=mal('bk_tulum',`float g=step(ax,.3);float us=mix(1.335,1.15,smoothstep(.095,.175,ax));float ar=mix(1.25,1.15,smoothstep(.06,.17,ax));float ust=on>.5?us:ar;float as=step(abs(ax-.088),.017);if(y>ust&&as<.5)discard;
      float n=fract(sin(dot(floor(bP.xy*420.)+floor(bP.zz*420.),vec2(12.9,78.2)))*4e4);d*=.9+.16*n;
      float dk=max(1.-smoothstep(0.,.003,abs(y-ust+.014)),1.-smoothstep(0.,.0025,abs(y-.99)));d*=1.-.4*dk*step(y,ust);if(y>ust)d=vec3(.035,.04,.035);
      float cb=step(ax,.1)*step(abs(y-1.2),.075)*on,ck=max(step(.096,ax),step(.07,abs(y-1.2)));d*=1.-cb*(ck*.45);d*=1.-cb*.3*step(abs(y-1.245),.003);
      float ke=smoothstep(.016,.013,abs(y-1.005));d=mix(d,vec3(.04,.042,.04),ke);if(on>.5&&ax<.02&&ke>.5)d=vec3(.5,.5,.46);
      float tk=step(abs(ax-.088),.02)*step(abs(y-1.318),.012)*on;d=mix(d,vec3(.55,.55,.52),tk);d*=1.-.25*smoothstep(.62,.5,y)*(.5+.5*n);`,{color:'#59613a',roughness:.62,envMapIntensity:.7});
    const mc=mal('bk_cizme',`float tb=smoothstep(.03,.026,y);d=mix(d,vec3(.28,.17,.07),tb);d*=1.-.45*(1.-smoothstep(0.,.003,abs(y-.034)));float kn=smoothstep(.43,.436,y);d=mix(d,vec3(.28,.17,.07),kn*step(y,.452));d*=1.-.35*(1.-smoothstep(0.,.0025,abs(y-.14)))*on;`,{color:'#1d3325',roughness:.3,envMapIntensity:1.2});
    const mk=(g,m)=>{const o=new T.SkinnedMesh(g,m);o.name='ceket';o.bind(sk.skeleton,sk.bindMatrix);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;return o};return[mk(tul,mt),mk(ciz,mc)]})();
  for(const o of c){sk.parent.add(o);o.position.copy(sk.position);o.quaternion.copy(sk.quaternion);o.scale.copy(sk.scale)}rig.balik=c;
  // altta kalan pantolon ve ayakkabı çizilmez
  const g0=sk.geometry;sk.geometry=(U.bkA??=new Map).get(g0)||(()=>{const p=(sk.geometry0||g0).attributes.position,ix=g0.index,K=[];for(let t=0;t<ix.count;t+=3){const a=[0,1,2].map(k=>ix.getX(t+k));if(!a.every(i=>{const x=Math.abs(p.getX(i)-X0),y=p.getY(i);return y<1.1&&x<(y<.3?.3:.235)}))K.push(...a)}const g=new T.BufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(K);g.boundingSphere=g0.boundingSphere;g.boundingBox=g0.boundingBox;U.bkA.set(g0,g);return g})()}
export function cikar(rig){for(const o of rig.balik||[])o.removeFromParent();rig.balik=null}
// Can barajda mı? Ada, kapalı yer, araba ve jet ski hariç
export function barajda(c,G){if(G.room&&G.P===c||G.P.car&&G.P===c&&(!G.P.car.s.boat||G.P.car.k=='jetski'))return false;const L=G.look.can,d=Math.hypot(c.x-LAKE.x,c.z-LAKE.z);if(L.t==8||L.p==6||L.p==7||!G.P.car&&Math.hypot(c.x-592,c.z+460)<70)return false;return d<LAKE.r+(G.balikK?18:6)}
