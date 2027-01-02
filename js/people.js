// Karakterler: model yükleme, kafa takma, iskelet animasyonu
import * as T from 'three';import {govdeOku} from './govde.js';import {mimikTick,yukle as yuzYukle} from './mimik.js';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import * as SK from 'three/addons/utils/SkeletonUtils.js';import {eklenti,bekle as dokuAc} from './tembel.js';
import {AYAR,canvasTex,patch as yamala,clamp,lerp,damp,sm} from './util.js';const patch=(m,o={})=>yamala(m,{...o,karsiz:1});
const lib={};let AN=null,B=null,IX={};
const X=new T.Vector3(1,0,0),NX=new T.Vector3(-1,0,0),DN=new T.Vector3(0,-1,0);
const PAR={Spine:'Hips',Spine1:'Spine',Spine2:'Spine1',Neck:'Spine2',Head:'Neck'};for(const s of['Left','Right'])Object.assign(PAR,{[s+'Shoulder']:'Spine2',[s+'Arm']:s+'Shoulder',[s+'ForeArm']:s+'Arm',[s+'Hand']:s+'ForeArm',[s+'UpLeg']:'Hips',[s+'Leg']:s+'UpLeg',[s+'Foot']:s+'Leg',[s+'ToeBase']:s+'Foot'});
let halk2=null;export const halkKalan=()=>{const f=halk2;halk2=null;return f?.()};
const hazirla=s=>s.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const m=o.material,n=o.name;if(!m?.userData)return;if(!m.userData.p){m.userData.p=1;
    if(/hair|brow|lash|beard/.test(n)){m.side=T.DoubleSide;m.envMapIntensity=.7;if(m.alphaTest)m.alphaTest=.3}
    if(/lash|brow|eye|beard/.test(n))o.castShadow=false;patch(m)}else if(/lash|brow|eye|beard/.test(n))o.castShadow=false});
export async function loadPeople(base,onBytes){
  const G=new GLTFLoader(),DEP=Promise.race([Promise.resolve().then(async()=>{const c=await caches.open('bozkir-3.18');for(const k of await caches.keys())if(/^bozkir-/.test(k)&&k!='bozkir-3.18')caches.delete(k);return c}).catch(()=>null),new Promise(q=>setTimeout(q,400,null))]),get=async(f)=>{const D=await DEP;let r=await D?.match(base+f).catch(()=>null);if(!r){r=await fetch(base+f);if(r.ok&&D)D.put(base+f,r.clone()).catch(()=>{})}if(!r.ok)throw Error(f+' '+r.status);if(!r.body){const b=new Uint8Array(await r.arrayBuffer());onBytes(b.length);return b}const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;onBytes(value.length)}const o=new Uint8Array(n);let p=0;for(const c of ch){o.set(c,p);p+=c.length}return o};
  // küçük paket: .gz.glb (tarayıcı açamıyorsa veya paket bozuksa düz dosya)
  const ac=async f=>{if(typeof DecompressionStream=='undefined')return get(f);try{const u=await get(f.replace('.glb','.gz.glb'));if(!u||u[0]!=0x1f)return u&&u[0]!=0x1f?u:await get(f);return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch(e){console.warn('sıkıştırılmış model açılamadı, düz dosya deneniyor',f,e);return get(f)}};
  const GT=new GLTFLoader().register(eklenti),bos=()=>new T.Group,glb=async f=>{const parse=async buf=>(await (f=='can.glb'?G:GT).parseAsync(buf,'')).scene;try{return await parse((f=='can.glb'?await get(f):await ac(f)).buffer)}catch(e){console.warn('model yüklenemedi',f,e);if(f!='can.glb')try{return await parse((await get(f)).buffer)}catch(e2){console.warn('düz model de yüklenemedi',f,e2)}if(f=='can.glb')throw e;return bos()}};
  const al=async(ad,p)=>{try{return await p}catch(e){console.warn('yüklenemedi',ad,e);return null}};
  yuzYukle();let [,an,can,kz,hd,gk,yk,ck,cn]=await Promise.all([al('govde',ac('govde.glb').then(govdeOku)),al('anim',get('anim.json').then(b=>JSON.parse(new TextDecoder().decode(b)))),al('can',glb('can.glb')),al('kizlar',glb('kizlar.glb')),al('halk1',glb('halk1.glb')),al('gokce2',glb('gokce2.glb')),al('kadin',glb('kadin.glb')),al('cocuk',glb('cocuk.glb')),al('cinar',glb('cinar.glb'))]);
  if(!an||!can)throw Error('karakterler yüklenemedi');
  kz??=bos();hd??=bos();gk??=bos();yk??=bos();ck??=bos();cn??=bos();
  B=an.bones;B.forEach((b,i)=>IX[b]=i);AN=an.clips;for(const c of Object.values(AN)){const s=atob(c.q),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);c.q=new Int16Array(u.buffer)}
  try{
  for(const s of[can,kz,hd,gk,yk,ck,cn])hazirla(s);
  kz.traverse?.(o=>{if(o.isMesh&&/_c_female_0$/.test(o.name))cocukGovde(o)});
  lib.can=can;lib.heads={};const yedek=ck.getObjectByName('yedek_ten_umayk'),umay=ck.getObjectByName('umay_skin');CK={u:ck.getObjectByName('isk_umay'),e:ck.getObjectByName('isk_eymen'),koyu:yedek?.material,c1:cn.getObjectByName('isk_cinar1'),c2:cn.getObjectByName('isk_cinar2'),c3:cn.getObjectByName('isk_cinar3'),c4:cn.getObjectByName('isk_cinar4')};yedek?.removeFromParent();if(umay?.material?.clone&&CK.koyu){const m=umay.material.clone();m.map=CK.koyu.map;m.name='ten_umayk';m.userData={};CK.koyu=patch(m)}for(const r of[hd,kz,yk,gk,ck,cn])r.updateMatrixWorld(true);elHepsi(ck,{bas:.3});for(let i=1;i<=4;i++){const c_=CK['c'+i];if(c_)try{faceMorph(c_)}catch(e){console.warn('çınar yüz hazırlanamadı',i,e)}}kz.traverse(q=>{if(q.isMesh&&/_shoes$/.test(q.name))kenarDuz(q)});elHepsi(kz,{uz:.05,in:.05});elHepsi(yk,{bas:.3});elHepsi(gk,{bas:.3});halkKur(hd);halk2=()=>glb('halk2.glb').then(k=>{hazirla(k);k.updateMatrixWorld(true);halkKur(k)}).catch(e=>console.warn('halk2',e));try{kizKur(kz)}catch(e){console.warn('kadın kalıbı kurulamadı',e)}YK=yk.getObjectByName('isk_y');GK2=gk.getObjectByName('isk_y');if(GK2){for(const y of['Left','Right']){const k=GK2.getObjectByName(y+'Arm');if(k){k.position.x*=.72;k.position.y-=.06}}const neck=GK2.getObjectByName('Neck'),head=GK2.getObjectByName('Head');if(neck)neck.position.y-=.1;if(head)head.position.y-=.09} // omuzlar daha dar ve yumuşak
  }catch(e){console.error('karakter hazırlığı yarım kaldı',e);lib.can??=can;lib.heads??={}}
}
// Yüz biçimleri çalışma anında üretilir: [0] göz kapanışı, [1] ağız açılışı
// Ayakkabı ağzındaki testere dişi kenar yumuşatılır
function kenarDuz(q){const g=q.geometry;if(g.userData.kd||!g.index)return;g.userData.kd=1;const p=g.attributes.position,ix=g.index.array,m=new Map,id=[],V=[];for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*8e3)+','+Math.round(p.getY(i)*8e3)+','+Math.round(p.getZ(i)*8e3);let a=m.get(k);if(a==null){m.set(k,a=V.length);V.push([p.getX(i),p.getY(i),p.getZ(i)])}id.push(a)}const E=new Map;for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){const a=id[ix[i+j]],b=id[ix[i+(j+1)%3]];if(a==b)continue;const k=a<b?a+'_'+b:b+'_'+a;E.set(k,(E.get(k)||0)+1)}
  const K=new Map;for(const[k,c]of E)if(c==1){const[a,b]=k.split('_').map(Number);(K.get(a)||K.set(a,[]).get(a)).push(b);(K.get(b)||K.set(b,[]).get(b)).push(a)}for(let t=0;t<14;t++){const N=new Map;for(const[a,L]of K)if(L.length>1)N.set(a,[0,1,2].map(j=>V[a][j]*.45+L.reduce((s,b)=>s+V[b][j],0)/L.length*.55));for(const[a,v]of N)V[a]=v}const F=new Float32Array(p.count*3);id.forEach((a,i)=>F.set(V[a],i*3));g.setAttribute('position',new T.BufferAttribute(F,3))}
// Rahat el: yelpaze gibi açık parmaklar toplanır, başparmak avuca yaklaşır, küt parmaklar uzayıp incelir (geometri bir kez düzeltilir)
function elRahat(q,o={}){const g=q.geometry;if(g.userData.elR)return;g.userData.elR=1;const p=g.attributes.position,no=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,Bn=q.skeleton.bones,V=()=>new T.Vector3,ad=b=>b.name.replace(/_\d+$/,''),n=p.count,F=new Float32Array(n*3),FN=new Float32Array(n*3);for(let i=0;i<n;i++){F.set([p.getX(i),p.getY(i),p.getZ(i)],i*3);FN.set([no.getX(i),no.getY(i),no.getZ(i)],i*3)}
  q.updateMatrixWorld(true);q.skeleton.update();const BM=Bn.map((b,i)=>new T.Matrix4().multiplyMatrices(b.matrixWorld,q.skeleton.boneInverses[i])),ix=g.index?.array;
  for(const yan of['Left','Right']){const h=Bn.findIndex(b=>ad(b)==yan+'Hand');if(h<0)continue;const el=new Set;Bn.forEach((b,i)=>{if(ad(b).startsWith(yan+'Hand'))el.add(i)});const W=Bn[h].getWorldPosition(V()),L=[],Lx=new Map;
    for(let i=0;i<n;i++){let c=0;for(let j=0;j<4;j++)if(el.has(si.getComponent(i,j)))c+=sw.getComponent(i,j);if(c<.5)continue;const M=new T.Matrix4;M.elements.fill(0);for(let j=0;j<4;j++){const w=sw.getComponent(i,j),e=BM[si.getComponent(i,j)]?.elements;if(w&&e)for(let k=0;k<16;k++)M.elements[k]+=e[k]*w}M.premultiply(new T.Matrix4).multiply(q.bindMatrix);const v=V().fromArray(F,i*3).applyMatrix4(M),e={i,M,v:v.sub(W),nn:V().fromArray(FN,i*3).transformDirection(M)};Lx.set(i,e);L.push(e)}
    if(L.length<80)continue;const A=V();[...L].sort((a,b)=>b.v.lengthSq()-a.v.lengthSq()).slice(0,30).forEach(e=>A.add(e.v));A.normalize();const S=V().set(0,0,1);S.addScaledVector(A,-S.dot(A)).normalize();const N=V().crossVectors(A,S).normalize();if(N.y>0)N.negate();let U=0;for(const e of L){e.t=e.v.dot(A);e.s=e.v.dot(S);e.n=e.v.dot(N);U=Math.max(U,e.t)}const k=U/2.01;
    // başparmak: işaret parmağı tarafında, avuçtan taşan bölüm
    const bs=e=>e.s>(e.t<.9*k?.4:.53)*k&&e.t<1.25*k;
    // parmaklar: boğumdan sonrası bağlantıyla ayrılır
    const kn=new Map,par=new Map,bul=a=>{while(par.get(a)!==a)a=par.get(a);return a},key=e=>Math.round(e.v.x*4e3)+','+Math.round(e.v.y*4e3)+','+Math.round(e.v.z*4e3),uz=e=>e&&e.t>1.16*k&&!bs(e);for(const e of L)if(uz(e)){e.k=key(e);par.set(e.k,e.k)}
    if(ix)for(let i=0;i<ix.length;i+=3){const a=[Lx.get(ix[i]),Lx.get(ix[i+1]),Lx.get(ix[i+2])].filter(uz);for(let j=1;j<a.length;j++){const x=bul(a[0].k),y=bul(a[j].k);if(x!==y)par.set(y,x)}}
    for(const e of L)if(uz(e)){const r=bul(e.k);(kn.get(r)||kn.set(r,[]).get(r)).push(e)}const P=[...kn.values()].filter(a=>a.length>12&&Math.max(...a.map(e=>e.t))>1.4*k).map(a=>{let mt=0,ms=0,c=0,d=0;for(const e of a){mt+=e.t;ms+=e.s}mt/=a.length;ms/=a.length;for(const e of a){c+=(e.t-mt)*(e.s-ms);d+=(e.t-mt)**2}const m=c/d;return{m,s0:ms-m*(mt-.98*k),a:new Set(a)}}).sort((a,b)=>b.s0-a.s0);
    g.userData.elP=[...(g.userData.elP||[]),P.length];const mid=P.length?P.reduce((a,b)=>a+b.m,0)/P.length:0,uzat=o.uz||0,inc=o.in||0;
    const tb=V().set(.42*k,.42*k,.06*k),d0=V();{let m=0;const z=L.filter(bs).map(e=>[V().set(e.t,e.s,e.n).sub(tb),e]).sort((x,y)=>y[0].lengthSq()-x[0].lengthSq()).slice(0,14);for(const x of z)d0.add(x[0]);if(!z.length)d0.set(.83,.56,0);d0.normalize()}const d1=V().set(.95,.27,.14).normalize(),Q=new T.Quaternion().setFromUnitVectors(d0,d1),QI=new T.Quaternion,qq=new T.Quaternion,a=V(),b=V();
    for(const e of L){a.set(e.t,e.s,e.n);b.set(e.nn.dot(A),e.nn.dot(S),e.nn.dot(N));if(bs(e)){(g.userData.elB??=new Set).add(e.i);const w=sm(-.05*k,.3*k,a.clone().sub(tb).dot(d0));qq.copy(QI).slerp(Q,w*(o.bas??1));a.sub(tb).applyQuaternion(qq).add(tb);b.applyQuaternion(qq)}
      else if(e.t>.86*k&&P.length){let f=P.find(p=>p.a.has(e)),w=1;if(!f){let d=9;for(const p of P){const x=Math.abs(e.s-p.s0-p.m*(e.t-.98*k));if(x<d){d=x;f=p}}w=sm(.86*k,1.16*k,e.t)}const an=-(Math.atan(f.m)-Math.atan(mid))*.72*w,c=Math.cos(an),s=Math.sin(an),x=e.t-.98*k,y=e.s-f.s0;let X=x*c-y*s,Y=x*s+y*c;const ey=Math.tan(Math.atan(f.m)+an)*X;Y=ey+(Y-ey)*(1-inc*w);a.set(.98*k+X*(1+uzat*sm(0,.3*k,x)),f.s0+Y,e.n*(1));const bt=b.x;b.x=bt*c-b.y*s;b.y=bt*s+b.y*c}
      const v=V().copy(W).addScaledVector(A,a.x).addScaledVector(S,a.y).addScaledVector(N,a.z),I=e.M.clone().invert();v.applyMatrix4(I).toArray(F,e.i*3);V().addScaledVector(A,b.x).addScaledVector(S,b.y).addScaledVector(N,b.z).transformDirection(I).toArray(FN,e.i*3)}}
  g.setAttribute('position',new T.BufferAttribute(F,3));g.setAttribute('normal',new T.BufferAttribute(FN,3))}
const elHepsi=(k,o)=>k.traverse(q=>{if(q.isSkinnedMesh&&/_body$/.test(q.name))elRahat(q,o)});
// Parmak kemiği olmayan modellere yumruk biçimi: parmaklar boğumdan avuca sarılır, başparmak üstüne kapanır. Biçim 0 sol, 1 sağ el
function handMorph(m){m.updateMatrixWorld(true);let q;m.traverse(o=>{if(o.isSkinnedMesh&&/_body$/.test(o.name))q=o});if(!q)return;const g=q.geometry,p=g.attributes.position,no=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,Bn=q.skeleton.bones,V=()=>new T.Vector3,MP=[],MN=[];
  for(const yan of['Left','Right']){const D=new Float32Array(p.count*3),E=new Float32Array(p.count*3);MP.push(new T.BufferAttribute(D,3));MN.push(new T.BufferAttribute(E,3));const h=Bn.findIndex(b=>new RegExp('^'+yan+'Hand(_|$)').test(b.name));if(h<0)continue;const W=V();Bn[h].getWorldPosition(W);const L=[];
    for(let i=0;i<p.count;i++){let c=0;for(let j=0;j<4;j++)if(si.getComponent(i,j)==h)c+=sw.getComponent(i,j);if(c>.5){const v=V();q.getVertexPosition(i,v);L.push([i,c,v.applyMatrix4(q.matrixWorld).sub(W)])}}if(L.length<100)continue;
    const A=V();[...L].sort((a,b)=>b[2].lengthSq()-a[2].lengthSq()).slice(0,30).forEach(e=>A.add(e[2]));A.normalize();const S=V().set(0,0,1);S.addScaledVector(A,-S.dot(A)).normalize();const N=V().crossVectors(A,S).normalize();if(N.y>0)N.negate();
    let U=0;for(const e of L){e[3]=[e[2].dot(A),e[2].dot(S),e[2].dot(N)];U=Math.max(U,e[3][0])}const k=U/2.01;
    // parmakların orta çizgisi (dinlenirken hafif bükük)
    const bn=Array.from({length:12},()=>[0,0]);for(const e of L){const[t,s_,n]=e[3];if(t>.7*k&&s_<.5*k){const b=bn[Math.min(11,(t/U*12)|0)];b[0]+=n;b[1]++}}const mid=t=>{const x=clamp(t/U*12-.5,7,11),i=Math.floor(x),a=bn[i],b=bn[Math.min(11,i+1)];return lerp(a[1]?a[0]/a[1]:0,b[1]?b[0]/b[1]:0,x-i)};
    const lin=new T.Matrix4().multiplyMatrices(q.matrixWorld,q.bindMatrixInverse).multiply(Bn[h].matrixWorld).multiply(q.skeleton.boneInverses[h]).multiply(q.bindMatrix),iv=new T.Matrix3().setFromMatrix4(lin).invert(),nr=new T.Matrix3().setFromMatrix4(lin);
    const eB=g.userData.elB,d0=V().set(...(eB?[.95,.27,.14]:[.83,.56,0])).normalize(),d1=V().set(.44,-.2,.62).normalize(),Q=new T.Quaternion().setFromUnitVectors(d0,d1),QI=new T.Quaternion(),qq=new T.Quaternion(),tb=V().set(.42*k,.42*k,.06*k),a=V(),b=V(),nn=V();
    for(const[i,c,,[t,s_,n]]of L){a.set(t,s_,n);nn.fromBufferAttribute(no,i).applyMatrix3(nr).normalize();b.set(nn.dot(A),nn.dot(S),nn.dot(N));const th=eB?eB.has(i):s_>(t<.9*k?.4:.53)*k&&t<1.18*k;
      if(th){const u=a.clone().sub(tb).dot(d0),w=sm(-.05*k,.3*k,u);qq.copy(QI).slerp(Q,w);a.sub(tb).applyQuaternion(qq).add(tb);b.applyQuaternion(qq)}
      else{const t0=(.9+.16*Math.min(0,s_/k))*k,R=.25*k;if(t>t0){const n0=mid(t),f=(t-t0)/R,o=n-n0,b0=mid(t0),x=R-o,cs=Math.cos(f),sn=Math.sin(f);a.set(t0+x*sn,lerp(s_,s_*.8-.01,sm(0,.6,f)),b0+R-x*cs);const bt=b.x,bz=b.z;b.x=bt*cs-bz*sn;b.z=bt*sn+bz*cs}else continue}
      const dv=V().addScaledVector(A,a.x-t).addScaledVector(S,a.y-s_).addScaledVector(N,a.z-n).multiplyScalar(c).applyMatrix3(iv),n2=V().addScaledVector(A,b.x).addScaledVector(S,b.y).addScaledVector(N,b.z).sub(nn).applyMatrix3(iv).multiplyScalar(Math.cbrt(Math.abs(nr.determinant())));
      D.set([dv.x,dv.y,dv.z],i*3);E.set([n2.x,n2.y,n2.z],i*3)}}
  g.morphAttributes.position=MP;g.morphAttributes.normal=MN;g.morphTargetsRelative=true;q.morphTargetInfluences=[0,0];q.morphTargetDictionary={sol:0,sag:1}}
function faceMorph(h){h.updateMatrixWorld(true);const inv=h.matrixWorld.clone().invert(),V=new T.Vector3;const pts=m=>{const p=m.geometry.attributes.position,o=[],mm=inv.clone().multiply(m.matrixWorld);for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i);if(m.isSkinnedMesh)m.applyBoneTransform(i,V);V.applyMatrix4(mm);o.push([V.x,V.y,V.z])}return o};
  let skin,eye,brow;const extra=[];h.traverse(o=>{if(!o.isMesh)return;const n=o.name;if(/_skin/.test(n))skin=o;else if(/_eye/.test(n))eye=o;else if(/_brow/.test(n))brow=o;else if(/_(lash|beard)/.test(n))extra.push(o)});if(!skin||!eye)return;
  const E=pts(eye),ey=[1,-1].map(sd=>{const a=E.filter(p=>p[0]*sd>0),mn=[9e9,9e9,9e9],mx=[-9e9,-9e9,-9e9];for(const p of a)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p[k]);mx[k]=Math.max(mx[k],p[k])}return{c:mn.map((v,k)=>(v+mx[k])/2),r:(mx[0]-mn[0])/2}});
  const S=pts(skin),r0=ey[0].r,cx=ey[0].c,sp=Math.abs(cx[0])*2;
  // çatık kaşı yumuşat (Tilki hariç)
  if(brow&&h.name!='tilki'&&!h.userData.duz){const Q=pts(brow),A=brow.geometry.attributes.position,mx=Math.max(...Q.map(p=>Math.abs(p[0]))),i1=Q.reduce((b,p,i)=>Math.abs(p[0]-Q[0][0])>Math.abs(Q[b][0]-Q[0][0])?i:b,0),k=Math.abs((A.getX(i1)-A.getX(0))/(Q[i1][0]-Q[0][0]));const f=new Float32Array(A.count*3);for(let i=0;i<A.count;i++){const u=Math.abs(Q[i][0])/mx;f.set([A.getX(i),A.getY(i)+(sm(.75,.15,u)*.13-sm(.6,1,u)*.05)*sp*k,A.getZ(i)+sm(.75,.15,u)*.01*sp*k],i*3)}brow.geometry.setAttribute('position',new T.BufferAttribute(f,3))}
  // ağız çizgisi: burnun altında, ön yüzde, dudak içi normallerinden
  const N=skin.geometry.attributes.normal,fr=S.map((p,i)=>i).filter(i=>Math.abs(S[i][0])<sp*.16&&S[i][1]<cx[1]-sp*.8&&S[i][1]>cx[1]-sp*1.6);const zf=Math.max(...fr.map(i=>S[i][2]));let up=[],dn=[];for(const i of fr){if(S[i][2]<zf-sp*.32)continue;V.fromBufferAttribute(N,i).normalize();if(V.y<-.55)up.push(S[i][1]);if(V.y>.55)dn.push(S[i][1])}
  up.sort((a,b)=>a-b);dn.sort((a,b)=>a-b);const my=dn.length&&up.length?(up[up.length>>1]+dn[dn.length>>1])/2:cx[1]-sp*1.15;h.userData.my=my;h.userData.dbg={r:r0,sp,my,cy:cx[1],up:up.length,dn:dn.length};
  const hy=cx[1]-sp*.42,hz=cx[2]-sp*1.35; // çene ekseni
  for(const m of[skin,...extra]){const P0=m==skin?S:pts(m),n=P0.length,b=new Float32Array(n*3),j=new Float32Array(n*3),sl=new Float32Array(n*3),A=m.geometry.attributes.position,Nn=m.geometry.attributes.normal;let k=1;{let a=0,c=1,bd=0;for(let i=1;i<n;i++){const d=Math.hypot(P0[i][0]-P0[0][0],P0[i][1]-P0[0][1],P0[i][2]-P0[0][2]);if(d>bd){bd=d;c=i}}k=Math.hypot(A.getX(c)-A.getX(0),A.getY(c)-A.getY(0),A.getZ(c)-A.getZ(0))/bd}
    const lash=/_lash/.test(m.name);
    for(let i=0;i<n;i++){const p=P0[i];for(const e of ey){const x=p[0]-e.c[0],y=p[1]-e.c[1],z=p[2]-e.c[2],d=Math.hypot(x,y,z);if(d>e.r*2.3||z<0)continue;const el=Math.atan2(y,Math.hypot(z,x*.3)),az=Math.atan2(x,z);const wa=1-sm(.75,1.25,Math.abs(az)),wd=1-sm(1.32,1.75,d/e.r);let w=el>-.06?(1-sm(.4,.95,el)):0;let da=-w*.5*wa*wd*Math.min(1,(el+.3)/.45);if(el<=-.06)da=(1-sm(.1,.7,-el))*.1*wa*wd;const a=el+da,q=Math.hypot(z,y),rr=lash?q*1.02:q;b[i*3+1]+=(Math.sin(a)*rr-Math.sin(el)*q)*k;b[i*3+2]+=(Math.cos(a)*rr-Math.cos(el)*q)*k}
      // gülümseme: ağız köşeleri yukarı-dışa, yanak hafif
      if(p[2]>hz+sp*.6)for(const sd of[1,-1]){const x=p[0]*sd-sp*.36,y=p[1]-my,q=Math.exp(-(x*x+y*y*1.6)/(sp*sp*.045));sl[i*3]+=sd*q*sp*.05*k;sl[i*3+1]+=q*sp*.085*k;sl[i*3+2]-=q*sp*.03*k}
      // çene
      const f=sm(hz+sp*.35,hz+sp*1.5,p[2]);if(f>0&&p[1]<my+sp*.06){V.fromBufferAttribute(Nn,i).normalize();let low=p[1]<my-sp*.045?1:V.y>.1?1:V.y<-.25?0:p[1]<my?1:0;const cn=1-sm(sp*.32,sp*.62,Math.abs(p[0]));if(p[1]>my-sp*.05)low*=1-sm(sp*.2,sp*.34,Math.abs(p[0]));const nk=sm(cx[1]-sp*2.35,cx[1]-sp*1.75,p[1]);const w=low*f*nk*lerp(.55,1,cn),an=.1*w,y=p[1]-hy,z=p[2]-hz;j[i*3+1]+=(-Math.sin(an)*z+Math.cos(an)*y-y)*k;j[i*3+2]+=(Math.cos(an)*z+Math.sin(an)*y-z)*k}}
    const g=m.geometry;g.morphAttributes.position=[new T.BufferAttribute(b,3),new T.BufferAttribute(j,3),new T.BufferAttribute(sl,3)];g.morphTargetsRelative=true;m.updateMorphTargets()}}
// --- Kadınlar: tek iskelette yüz + saç + kıyafet parçaları; kıyafet 'ad:#renk' ---
let KZ=null;const KP={},KM={};
const KDEF={gokce:'kot:#efe9df',ayla:'midi:#7b2434',defne:'cicek',melis:'takim:#59636f',selda:'mont',sevda:'ofis',alev:'midi:#7a1526',umay:'kot:#d98a9a',leyla:'ofis'};
const KHAVUZ=['kot:#efe9df','kot:#c08a3a','kot:#7d2430','kot:#33506e','kot:#8fa58a','mont','ofis','cicek','takim:#59636f','takim:#8a6f5a','midi:#2f5a55','midi:#7b2434'];let kzN=0;
const KBOY={gokce:.957,ayla:.945,defne:.95,melis:.962,selda:.955,sevda:.985,alev:.968,umay:.98,leyla:.955};
function kizKur(sc,gk){KZ={X:sc.userData,g:sc.getObjectByName('isk_g'),o:sc.getObjectByName('isk_o'),c:sc.getObjectByName('isk_c')};if(!KZ.X.kafa)sc.traverse(o=>{if(o.userData.kafa)KZ.X=o.userData});
  KZ.gk={};KZ.X.kafa.leyla={...KZ.X.kafa.defne};
  for(const k in KZ.X.kafa){if(GKTEN[k])continue;const p=proto(k,KDEF[k].split(':')[0],k);p.name=k;if(!GKTEN[k])faceMorph(p);lib.heads[k]=k=='sevda'?p:Object.assign(duzKafa(p,k),{})}}
// Takılıp çıkarılabilen kafa (kadın polis): bağlama pozundaki düz ağ
function duzKafa(p,k){const g=new T.Group();g.name=k;g.userData={...p.userData};p.updateMatrixWorld(true);const iv=p.matrixWorld.clone().invert();p.traverse(o=>{if(!o.isSkinnedMesh||!o.name.startsWith(k+'_')||/_body/.test(o.name))return;const m=new T.Mesh(o.geometry,o.material);m.name=o.name;const b=o.skeleton.bones[5];new T.Matrix4().multiplyMatrices(iv,b.matrixWorld).multiply(o.skeleton.boneInverses[5]).decompose(m.position,m.quaternion,m.scale);m.castShadow=o.castShadow;m.receiveShadow=true;m.frustumCulled=false;m.updateMorphTargets();g.add(m)});return g}
// Gökçe, Alev ve Leyla'nın başı: Microsoft Rocketbox (MIT). Yüz, göz, kirpik sabit; saç modeli kuaförde değişir
const GKSAC={gokce:'gs_uzun',ayla:'gs_kuyruk',defne:'gs_dalga',melis:'gs_bob',selda:'gs_topuz',sevda:'gs_topuz'},GKTEN={gokce:[.9,.72,.6],alev:[.95,.77,.64],leyla:[1,.82,.7]};
function gkBas(c,k,sac){const sk=(()=>{let q;c.traverse(o=>{if(o.isSkinnedMesh&&!q)q=o});return q})();c.updateMatrixWorld(true);const iv=c.matrixWorld.clone().invert(),S=new T.Skeleton(sk.skeleton.bones,sk.skeleton.bones.map(b=>iv.clone().multiply(b.matrixWorld).invert()));
  const s=k!='gokce'?k:KZ.gk[sac+'_hair']?sac:GKSAC[sac]||'gs_uzun';for(const[a,n]of[...['_skin','_eye','_lash'].map(e=>[k+e,k+e]),[s+'_hair',k+'_hair']]){const e=KZ.gk[a],m=new T.SkinnedMesh(e.geometry,e.material);m.name=n;m.castShadow=!/_(lash|eye)$/.test(a);m.receiveShadow=true;m.frustumCulled=false;c.add(m);m.bind(S,new T.Matrix4());if(a!=s+'_hair')m.updateMorphTargets();if(e.geometry.morphAttributes.position?.length==3)m.morphTargetInfluences=[0,0,0]}}
// saç boyası: saç dokusu boyanır, kafa derisi köşe renginden uyar
// Gökçe'nin sokak kıyafeti: [ceket, pantolon]
const GKKIY={kot:'#26345a',midi:'#1d1f28',abiye:'#17171b',mont:['#66684a','#2c3d5c'],cicek:['#b0566e','#e2ddd2'],ofis:['#4a5464','#23262e']};
function gkGiy(m,L){const[k,r]=(L?.body||'kot:#efe9df').split(':'),d=GKKIY[k]||GKKIY.kot,[a,b]=Array.isArray(d)?d:r=='#efe9df'||!r?['#b4532e',d]:[r,k=='takim'?r:d];m.traverse(o=>{if(!o.isMesh)return;if(/_ceket$/.test(o.name))o.material=kRenk(o.material,a,1.9);if(/_pantol$/.test(o.name))o.material=kRenk(o.material,b,1.9);if(/_hair$/.test(o.name))o.material=kRenk(o.material,L?.sacr||'#b08a62',L?.sacr?3.6:3.7)});return m}
function gkBoya(m,c){const r=new T.Color(c);m.traverse(o=>{if(!o.isMesh)return;if(o.name=='gokce_hair')o.material=kRenk(o.material,c,2.1);if(o.name=='gokce_skin'){const g0=o.geometry,k='gb'+c;o.geometry=KM[k]??=(()=>{const g=g0.clone(),a=g0.attributes._sac,n=a.count,f=new Float32Array(n*3),t=[r.r*6.5,r.g*9.5,r.b*12].map(v=>clamp(v,.25,7));for(let i=0;i<n;i++){const w=a.getX(i);for(let j=0;j<3;j++)f[i*3+j]=lerp(1,t[j],w)}g.setAttribute('color',new T.BufferAttribute(f,3));return g})();o.material=KM.gbm??=(()=>{const q=patch(o.material.clone());q.vertexColors=true;return q})()}})}
// Yetişkin kadın gövdesi: kol, el, bel ve baldır kemik eksenine doğru inceltilir (yüz, saç ve çocuklar hariç)
const KINCE={Arm:.85,ForeArm:.86,Hand:.9,Leg:.93,Spine:.93,Spine1:.95};
function kadinGovde(o,etek){const g0=o.geometry;if(g0.userData.kg)return g0.userData.kg;const g=g0.clone(),p=g.attributes.position.clone(),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=o.skeleton.bones,A=[],iv=o.bindMatrix.clone().invert(),bas=i=>new T.Vector3().setFromMatrixPosition(o.skeleton.boneInverses[i].clone().invert()).applyMatrix4(iv);
  const f=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){f[i*3]=p.getX(i);f[i*3+1]=p.getY(i);f[i*3+2]=p.getZ(i)}
  B.forEach((b,i)=>{const n=b.name.replace(/^(mixamorig:?)?(Left|Right)?/,'').replace(/_\d+$/,''),k=KINCE[n];if(!k||etek&&n=='Leg')return;const a=bas(i),c=b.children.find(q=>q.isBone&&B.includes(q)),e=c?bas(B.indexOf(c)):n=='Hand'&&B.includes(b.parent)?a.clone().multiplyScalar(2).sub(bas(B.indexOf(b.parent))):null;if(e&&e.distanceTo(a)>1e-4)A[i]={a,d:e.sub(a).normalize(),k,h:n=='Hand',s:/^Spine/.test(n)}});
  const v=new T.Vector3,q=new T.Vector3,t=new T.Vector3;for(let i=0;i<p.count;i++){t.set(0,0,0);v.fromArray(f,i*3);for(let j=0;j<4;j++){const r=A[si.getComponent(i,j)],w=sw.getComponent(i,j);if(!r||!w)continue;q.copy(v).sub(r.a);if(!r.h)q.addScaledVector(r.d,-q.dot(r.d));if(r.s)q.z=0;t.addScaledVector(q,(r.k-1)*w)}f[i*3]+=t.x;f[i*3+1]+=t.y;f[i*3+2]+=t.z}
  g.setAttribute('position',new T.BufferAttribute(f,3));g.userData={...g0.userData};return g0.userData.kg=g}
// Kumaş dokuması ve cilt gözeneği: ince kabartma
const KDOKU={};function kDoku(ten){return KDOKU[ten]??=(()=>{const t=canvasTex(256,256,q=>{const d=q.createImageData(256,256);let h=7;const r=()=>(h=(h*16807)%2147483647)/2147483647;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const v=ten?150+r()*70:128+((x>>1)+(y>>1)&1?38:-38)+Math.sin(x*Math.PI/4)*22+(r()-.5)*34,i=(y*256+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0)});t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;const n=ten?9:14;t.repeat.set(n,n);t.anisotropy=4;t.needsUpdate=true;return t})()}
function kadinDoku(m){if(!m||m.bumpMap||m.normalMap)return m;const ten=/^ten_/.test(m.name),a=ten||/^outfit/.test(m.name);if(!a)return m;m.bumpMap=kDoku(ten?1:0);m.bumpScale=ten?.5:1.1;m.needsUpdate=true;return m}
// Tek parça gerçekçi kadınlar (Rocketbox, MIT): baş, boyun ve gövde aynı modelden; parmaklar kemikli
let YK=null,GK2=null;const YP={},YKISI=(k,l)=>k=='gokce'?(/^(ev$|mayo)/.test(l?.body||'')?'egokce':'gokce'):/^mayo/.test(l?.body||'')?YK.getObjectByName('p_'+k+'_body')?'p_'+k:/^(alev|leyla)$/.test(k)?k:null:/^(alev|leyla)$/.test(k)?(l?.body=='forma'?'h'+k:l?.body=='ev'?'e'+k:k):null;
function yeniKiz(kind,ad){const p=YP[ad]??=(()=>{const src=kind=='gokce'?GK2:YK,c=SK.clone(src),rm=[];c.traverse(o=>{if(o.isMesh&&!o.name.startsWith(ad+'_'))rm.push(o)});rm.forEach(o=>o.removeFromParent());c.traverse(o=>{if(o.isSkinnedMesh)o.name=o.name.replace(ad+'_',kind+'_')});c.userData={eye:[.297,7.636,1.12],hc:KZ.X.kafa[kind].hc,foot:src.userData.foot,full:1,duz:1,k:kind,sex:'female',tek:1};return c})();
  const m=SK.clone(p);m.traverse(o=>{if(o.isMesh&&o.geometry.morphAttributes.position?.length==3)o.morphTargetInfluences=[0,0,0]});return m}
const GKDOGAL='#5e4334';
function proto(k,kiy,sac){const X=KZ.X,t=X.kafa[k].t,ko=X.kiy[kiy+'_'+t]?kiy+'_'+t:t=='o'?'ofis_o':t=='c'?'kot_c':'kot_g',id=k+ko+sac;if(KP[id])return KP[id];const src=KZ[t],c=SK.clone(src),rm=[];c.traverse(o=>{if(!o.isMesh)return;const n=o.name;const ok=GKTEN[k]&&(n.startsWith(k+'_')||/_hair$/.test(n))?false:/_hair$/.test(n)?n==sac+'_hair':n.startsWith(k+'_')||n.startsWith(ko+'_');if(!ok)rm.push(o)});
  if(GKTEN[k]){}else if(sac!=k){const f=KZ[X.kafa[sac].t].getObjectByName(sac+'_hair');if(X.kafa[sac].t!=t){const h=c.getObjectByName(k+'_hair')||null;rm.splice(rm.findIndex(o=>o.name==k+'_hair'),1)}}
  rm.forEach(o=>o.removeFromParent());if(GKTEN[k])gkBas(c,k,sac);c.userData={eye:X.kafa[k].eye,hc:X.kafa[k].hc,foot:src.userData.foot,full:1,duz:1,k,sex:'female'};if(GKTEN[k])c.userData.eye=[.297,7.636,1.12];
  c.traverse(o=>{if(o.isMesh&&/_body$/.test(o.name)){o.name=k+'_body';o.material=KM['t'+k]??=(()=>{const m=patch(o.material.clone());m.color.setRGB(...(GKTEN[k]||X.kafa[k].ten));return m})()}});
  if(k!='umay'&&t!='c')c.traverse(o=>{if(!o.isSkinnedMesh||!/_body$|_female_\d$/.test(o.name))return;o.geometry=kadinGovde(o,/_female_/.test(o.name)&&!/^(kot|takim)/.test(o.name));kadinDoku(o.material)});
  let q;c.traverse(o=>{if(o.isMesh&&/_body$/.test(o.name))q=o});if(q){if(!q.geometry.morphAttributes.position?.length)handMorph(c);q.morphTargetInfluences=[0,0];q.morphTargetDictionary={sol:0,sag:1}}
  c.traverse(o=>{if(o.isMesh&&o.geometry.morphAttributes.position?.length==3)o.morphTargetInfluences=[0,0,0]});return KP[id]=c}
const kRenk=(m,c,carp=1)=>KM[m.name+c]??=(()=>{const a=patch(m.clone());a.side=T.DoubleSide;if(Array.isArray(c))a.color.setRGB(...c);else a.color.set(c);a.color.multiplyScalar(carp);return a})();
function kiz(kind,look){const s=look?.body||(/^(gokce|sevda|alev|umay|leyla)$/.test(kind)||look?.sabit?KDEF[kind]:KHAVUZ[(kzN++*5+(kzN>>2))%KHAVUZ.length]),[kiy,renk]=s.split(':'),m=SK.clone(proto(kind,kiy,look?.sac||kind));
  if(kind=='gokce')gkBoya(m,look?.sacr||GKDOGAL);
  m.traverse(o=>{if(!o.isMesh)return;if(renk&&/_female_0$/.test(o.name))o.material=kRenk(o.material,renk);if(!GKTEN[kind]&&look?.sacr&&/_hair$/.test(o.name))o.material=kRenk(o.material,look.sacr,Array.isArray(look.sacr)?1:2.1)});return m}
// Fular: iki kıvrımlı, dokuma yüzeyli
let scG;
function scarf(c){if(!scG){scG=new T.TorusGeometry(.064,.021,14,48);const p=scG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,x),k=1+Math.sin(a*3+z*90)*.05+Math.sin(a*9+z*160)*.025;p.setXYZ(i,x*k*1.02,z*1.25+(y<0?y*.22:0)+Math.sin(a*5)*.004,-y*k*.98)}scG.computeVertexNormals()}
  const g=new T.Group(),m=patch(new T.MeshStandardMaterial({color:c||'#a3211b',roughness:.95,side:T.DoubleSide}));for(const[y,r,s]of[[-.02,.25,1.08],[.01,2.1,.94]]){const o=new T.Mesh(scG,m);o.position.y=y;o.rotation.y=(r-.25)*.12;o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;g.add(o)}return g}
export const lib_=()=>lib;
// çocuk gövdesi: göğüs düz, bel ve omuz düz iner
function cocukGovde(o){const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;if(o.geometry.userData.cg)return;o.geometry.userData.cg=1;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x);if(y<-.55||y>.72||ax>.6||z<.02)continue;const k=Math.min(1,(y+.55)/.35)*Math.min(1,(.72-y)/.2)*Math.min(1,(.6-ax)/.15),t=Math.min(1,ax/.5),on=(.335-.07*Math.max(0,y-.1)/.5)*Math.sqrt(1-t*t*.8);p.setZ(i,z+(Math.min(z,on)-z)*k);if(n&&k>0){const q=x*1.3,l=Math.hypot(q,1);n.setXYZ(i,n.getX(i)*(1-k)+q/l*k,n.getY(i)*(1-k*.85),n.getZ(i)*(1-k)+k/l)}}p.needsUpdate=true;if(n)n.needsUpdate=true}
// Çocuklar: Microsoft Rocketbox (MIT), genel çocuk modelleri; her birinin kendi iskeleti, kemikli parmakları var
let CK=null;const CP={},CBOY={umay:.0885,eymen:.0985,ogul:.0885,cinar1:.1,cinar2:.1,cinar3:.1,cinar4:.1};
export function yeniCocuk(kind,L){const isC=/^cinar[1-4]$/.test(kind),ad=isC?kind:kind=='eymen'||kind=='ogul'?kind:'umay',src0=isC?CK['c'+ad[5]]||CK.e:ad=='umay'?CK.u:CK.e,p=CP[ad]??=(()=>{const c=SK.clone(src0);if(!isC){const rm=[];c.traverse(o=>{if(o.isMesh&&!o.name.startsWith(ad+'_'))rm.push(o)});rm.forEach(o=>o.removeFromParent())}c.userData={eye:src0.userData.eye,foot:src0.userData.foot,hc:[.3,.2,.12],full:1,duz:1,k:ad,sex:ad=='umay'?'female':'male',tek:1};return c})(),m=SK.clone(p),k=CBOY[ad],r=isC?null:(L?.body||'').split(':')[1]||(ad=='umay'?'#d98a9a':ad=='ogul'?'#4a7ab0':null);
  m.traverse(o=>{if(!o.isMesh)return;if(o.geometry.morphAttributes.position?.length==3)o.morphTargetInfluences=[0,0,0];if(r&&ad!='eymen'&&/_ceket$/.test(o.name))o.material=kRenk(o.material,r,1.25);if(ad=='umay'&&L&&!L.sacr&&/_skin$/.test(o.name))o.material=CK.koyu});m.scale.setScalar(k);m.position.y=-m.userData.foot*k;return m}
// Halk: Microsoft Rocketbox (MIT) yetişkinleri; her birinin kendi iskeleti, yüz biçimleri ve kemikli parmakları var
const HK={},HKB=/^(pol\d|polk|ozel|jan|guv|itf|sag|s3|s7)$/,HKS=/^(pol\d|polk|ozel|jan|guv|itf|sag|doktor|sevda|nine|dede|ramazan|berkay|tilki)$/,HKF=/^(sevda|nine|polk|k\d)$/;
function halkKur(k){elHepsi(k,{bas:.3});for(const c of[...k.children])if(/^isk_/.test(c.name)){const ad=c.name.slice(4),u=c.userData;c.userData={eye:u.eye,foot:u.foot,hc:u.hc,full:1,duz:1,tek:1,k:ad,hk:ad,sex:HKF.test(ad)?'female':'male',bas:HKB.test(ad)?1:0,sade:HKS.test(ad)?1:0};c.traverse(o=>{if(o.isMesh&&!o.material.userData.ac){o.material.userData.ac=1;o.material.color.setScalar(/_body$|_ek$|_bas$/.test(o.name)?ad=='jan'?1.75:1.32:/_hair$/.test(o.name)?1.3:1.1)}});c.removeFromParent();HK[ad]=c;if(ad=='s5')HK.kemal=kumral(c)}}
// Kemal kumral: saç, kaş ve sakal sarıya çalan açık kahve, ten açık
function kumral(s){const c=SK.clone(s);c.userData={...s.userData,k:'kemal'};c.traverse(o=>{if(!o.isMesh||!/_skin$/.test(o.name))return;const m=o.material.clone();m.userData={...o.material.userData};o.material=patch(m,{key:'kumral',f:{'#include <map_fragment>':`#include <map_fragment>
{vec3 h=diffuseColor.rgb;float l=dot(h,vec3(.3,.59,.11)),w=1.-smoothstep(.03,.13,l);vec3 t=mix(h,vec3(l)*vec3(1.16,.98,.86),.35)*1.28;diffuseColor.rgb=mix(t,vec3(.40,.25,.105)*(.45+l*9.),w);}`}})});return c}
const HD={sevda:'sevda',ramazan:'ramazan',berkay:'berkay',tilki:'tilki',polis:'pol1',esnaf:'s1',ciftci:'s3',sivil:'s5',plaj:'p1'};
const HV={esnaf:['s1','s2','s6','s12','s4','s11'],ciftci:['s3','s8','s7','s1','s2'],sivil:['s5','s4','s9','s10','s12','s11','s2'],kadin:['k1','k2','k3'],polis:['pol1','pol3','pol4','pol7'],sevda:['k2','k1','k3']};
const HA=[[/^(Kemal|Öğretmen Kemal)$/,'kemal'],[/^Kemal Ağa|KEMAL AĞA/,'dede'],[/^Elif Nine/,'nine'],[/^Sevda/,'sevda'],[/^Ramazan/,'ramazan'],[/İtfaiye/,'itf'],[/Sağlık gör|Paramedik/,'sag'],[/^Doktor|Başhekim|Diş hek|Veteriner/,'doktor'],[/Garson|Barmen|Komi$/,'garson'],[/Jandarma/,'jan'],[/Güvenlik/,'guv'],[/[Uu]stası|Usta|Tamirci|Kaportacı|Lastikçi|Elektrikçi/,'usta'],[/Başkan|Müdür|müdürü|Damat|Veznedar|Öğretmen|Memur|memuru|Kuyumcu|Osman Bey/,'takim'],[/Hüseyin|Yusuf/,'s8'],[/Çoban|Bekir|Oduncu/,'s7'],[/Hasan|Nuri/,'s6'],[/Cankurtaran/,'p1']];
const HGN=/^(Komşu|Hasta|Yatan|Bekleyen|Seyirci|Davetli|Cemaat|Rakip|Müşteri|Pistteki|Halay|Sıra|Mahalleli|Kursiyer|Ziyaretçi$|Kar küreyen|Takım|Köylü|Vatandaş|Kapkaççı|Saldırgan|Hırsız)/;let hkN=0;const hkS={},hkSira=L=>{let b=L[0];for(const a of L)if((hkS[a]||0)<(hkS[b]||0))b=a;hkS[b]=++hkN+Math.random()*2.5;return b},hkH=n=>{let h=7;for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return h},hkVar=a=>HK[a]?a:null;
// kişi türü + ad → model ('h:…'); korunan kişilere (Can, Gökçe, Leyla, Alev, Umay, Çınar) dokunmaz
export function halkSec(k,o={}){const n0=o.name||'',n=HGN.test(n0)?'':n0,erk=/^(esnaf|ciftci|sivil|tilki|hasan|yusuf)$/.test(k);if(!o.polis&&o.model&&!/^(polis|esnaf|sivil|ciftci|berkay|tilki)$/.test(o.model))return o.model;
  if(k=='polis'||k=='polisK'||o.polis){const a=o.kadin?'polk':o.ozel==2||o.guv==2||/Jandarma/.test(n)?'jan':o.ozel&&o.ozel!=3?'ozel':o.guv==3||o.ozel==3||/Güvenlik/.test(n)?'guv':null;if(hkVar(a))return'h:'+a;const L=HV.polis;return'h:'+(n&&n!='Polis'&&n.length>7?L[hkH(n)%4]:hkSira(L))}
  const kad=k=='sevda'||/^(ayla|defne|melis|selda)$/.test(k);
  if(k=='ramazan'&&/^Mehmet/.test(n))return hkVar('s6')?'h:s6':'h:s1';if(erk||/^(sevda|ramazan)$/.test(k))for(const[r,a]of HA)if(r.test(n)&&hkVar(a)&&HKF.test(a)==(k=='sevda'))return'h:'+a;
  if(k=='ramazan'||k=='berkay')return'h:'+k;if(k=='tilki'&&(o.boss||/Tilki/.test(n)||!n))return'h:tilki';
  if(kad){if(k!='sevda'&&(o.look||o.sing||o.giy||o.gise||o.kasa||o.story&&!n||(n?hkH(n):hkN++)%2))return k;const L=HV.sevda.filter(hkVar);return L.length?'h:'+(n?L[hkH(n)%L.length]:hkSira(L)):k=='sevda'&&hkVar('sevda')?'h:sevda':k}
  if(!erk)return o.model||k;const L=(HV[k]||HV.sivil).filter(hkVar);return'h:'+(n?L[hkH(n+k)%L.length]:hkSira(L))}
function halk(ad){const p=HK[ad]||HK.s1,m=SK.clone(p);m.traverse(o=>{if(o.isMesh&&o.geometry.morphAttributes.position?.length==3)o.morphTargetInfluences=[0,0,0]});const k=ad=='nine'?.093:ad=='dede'?.097:.1;m.scale.setScalar(k);m.position.y=-m.userData.foot*k;return m}
// giysi rengini değiştirir; ten, ayakkabı ve koyu kumaş olduğu gibi kalır
export function halkBoya(p,c,beyaz){if(p.rig.model.userData.sade)return;const C_=new T.Color(c);p.rig.root.traverse(o=>{if(!o.isSkinnedMesh||!/_body$/.test(o.name))return;o.material=KM['hb'+o.material.name+c]??=(()=>{const m=o.material.clone();m.userData={};return patch(m,{key:'hkb'+(beyaz?1:0)+c,f:{'#include <map_fragment>':`#include <map_fragment>
{vec3 h=diffuseColor.rgb;float l=dot(h,vec3(.3,.59,.11));float tn=smoothstep(1.25,1.6,h.r/max(h.b,.002))*smoothstep(.09,.16,h.r)*step(h.b,h.g*1.05);float w=${beyaz?'1.':'smoothstep(.02,.06,l)'}*(1.-tn)*smoothstep(-.1,0.,vYk-.52)*${beyaz?'1.':'.92'};diffuseColor.rgb=mix(h,vec3(${C_.r.toFixed(4)},${C_.g.toFixed(4)},${C_.b.toFixed(4)})*clamp(.55+l*${beyaz?'1.':'1.6'},.5,1.15),w);}`.replace('*smoothstep(-.1,0.,vYk-.52)','')}})})()})}
const KIDS=new Set(['umay','ogrenci','cocuk','eymen','ogul','cinar1','cinar2','cinar3','cinar4']);export const OZEL={},kiz_=(k,l)=>kiz(k,l);
let bakeA=0;
export function makePerson(kind,look){
  const g=new T.Group();let m;
  try{
  if(kind=='can')m=SK.clone(lib.can); // Can: kullanıcı modeli, olduğu gibi
  else if(OZEL[kind])m=OZEL[kind](look);
  else if(kind[1]==':'||HD[kind]){const a=kind[1]==':'?kind.slice(2):HD[kind];if(!HK[a]&&!HK.s1)throw Error('halk yok');m=halk(a);kind='h:'+a}
  else if(KIDS.has(kind))m=yeniCocuk(kind,look);
  else if(KDEF[kind]){const yn=YKISI(kind,look);m=yn?yeniKiz(kind,yn):kiz(kind,look);if(kind=='gokce')gkGiy(m,look);const k=.1*KBOY[kind];m.scale.setScalar(k);m.position.y=-m.userData.foot*k;
    if(look?.scarf){g.add(m);m.updateMatrixWorld(true);let nk;m.traverse(o=>{if(o.isBone&&/^Neck/.test(o.name))nk=o});const sc=scarf(look.scarf);nk.getWorldPosition(sc.position);sc.position.y+=.012;sc.position.z+=.012;sc.scale.set(1.12,1.1,1.12);g.add(sc);sc.updateMatrixWorld(true);nk.attach(sc)}}
  else m=halk('s5');
  if(!m)throw Error(kind+' modeli yok');
  if(!bakeA)dokuAc(m);g.add(m);const rig=new Rig(g,m,kind);
  if(!/^cinar/.test(kind)&&(/_c$/.test(m.userData.kiy||'')||KIDS.has(kind)))rig.b[5].scale.setScalar(kind=='eymen'?1.08:1.12); // çocuk oranı: baş gövdeye göre iri
  return OZEL[kind]?.son?OZEL[kind].son(rig):rig
  }catch(e){console.warn('kişi kurulamadı, yedek model',kind,e);const yedek=HK.s5||HK.s1||lib.can;if(!yedek)throw e;m=SK.clone(yedek);g.add(m);return new Rig(g,m,kind=='can'?'can':kind)}}

const P0=new T.Vector3,P1=new T.Vector3,P2=new T.Vector3,P3=new T.Vector3,P4=new T.Vector3,P5=new T.Vector3;const q1=new T.Quaternion,q2=new T.Quaternion,q3=new T.Quaternion,v1=new T.Vector3,e1=new T.Euler;
function sample(c,t,out){const n=c.n-1;let f=((t/c.dur)%1+1)%1*n;const i=Math.floor(f),u=f-i,a=i*22*4,b=((i+1)%c.n)*22*4,q=c.q;
  for(let k=0;k<88;k+=4){let s=0;for(let j=0;j<4;j++)s+=q[a+k+j]*q[b+k+j];const g=s<0?-1:1;let l=0;for(let j=0;j<4;j++){const v=q[a+k+j]*(1-u)+q[b+k+j]*u*g;out[k+j]=v;l+=v*v}l=1/Math.sqrt(l);for(let j=0;j<4;j++)out[k+j]*=l}
  return lerp(c.hy[i],c.hy[(i+1)%c.n],u)}
function mix(d,s,w,lo=0,hi=22){for(let k=lo*4;k<hi*4;k+=4){let o=0;for(let j=0;j<4;j++)o+=d[k+j]*s[k+j];const g=o<0?-1:1;let l=0;for(let j=0;j<4;j++){const v=d[k+j]*(1-w)+s[k+j]*w*g;d[k+j]=v;l+=v*v}l=1/Math.sqrt(l);for(let j=0;j<4;j++)d[k+j]*=l}}
// Poz: uzuv yönleri karakter uzayında verilir (+Z ileri, +X sol)
const L=(x,y,z)=>new T.Vector3(x,y,z).normalize();
export function mkPose(p){const o=new Float32Array(88),W={};const E=a=>new T.Quaternion().setFromEuler(e1.set(...(Array.isArray(a)?a:[0,0,0]),'YXZ'));const V=(v,d)=>v?.isVector3?v:Array.isArray(v)?L(...v):v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z)?new T.Vector3(v.x,v.y,v.z).normalize():d;const Q=q=>q?.isQuaternion?q:q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(q.z)&&Number.isFinite(q.w)?new T.Quaternion(q.x,q.y,q.z,q.w):E(q);const set=(b,q)=>{q=Q(q);W[b]=q.clone();o.set([q.x,q.y,q.z,q.w],IX[b]*4)};
  const hip=E(p.hip);set('Hips',hip);const third=(p.sp||[0,0,0]).map(v=>v/3);let c=hip.clone();for(const b of['Spine','Spine1','Spine2']){c.multiply(E(third));set(b,c)}set('Neck',c.clone().multiply(E((p.hd||[0,0,0]).map(v=>v/2))));set('Head',c.clone().multiply(E(p.hd)));
  const ar=(s,a,f,ax)=>{a=V(a,L(.25,-1,.02));f=V(f,L(.15,-1,.15));set(s+'Shoulder',c);const d1=a.clone().applyQuaternion(hip),d2=f.clone().applyQuaternion(hip);set(s+'Arm',q1.setFromUnitVectors(ax,d1));set(s+'ForeArm',q2.setFromUnitVectors(d1,d2).multiply(W[s+'Arm']));set(s+'Hand',W[s+'ForeArm'])};
  ar('Left',p.LA||L(.25,-1,.02),p.LF||L(.15,-1,.15),X);ar('Right',p.RA||L(-.25,-1,.02),p.RF||L(-.15,-1,.15),NX);
  const lg=(s,u,l,ft)=>{u=V(u,L(.08,-1,0));l=V(l,L(.04,-1,-.04));const a=u.clone().applyQuaternion(hip),b=l.clone().applyQuaternion(hip);set(s+'UpLeg',q1.setFromUnitVectors(DN,a));set(s+'Leg',q2.setFromUnitVectors(DN,b));const f=E(ft||p.hip);set(s+'Foot',f);set(s+'ToeBase',f)};
  lg('Left',p.LU||L(.08,-1,0),p.LL||L(.04,-1,-.04),p.LT);lg('Right',p.RU||L(-.08,-1,0),p.RL||L(-.04,-1,-.04),p.RT);
  return{d:o,hy:p.hy??1}}
let P=null;const EK={};const poseVec=p=>{const q={...p};for(const k of['LA','LF','RA','RF','LU','LL','RU','RL'])if(Array.isArray(q[k]))q[k]=L(...q[k]);return q};export const addPose=(k,p)=>{EK[k]=p;if(P)try{P[k]=mkPose(poseVec(p))}catch(e){console.warn('poz atlandı',k,e)}};
function poses(){if(P)return P;P={
  drive:mkPose({hy:.98,sp:[-.12,0,0],LA:L(.28,-.42,.75),LF:L(-.18,.28,1),RA:L(-.28,-.42,.75),RF:L(.18,.28,1),LU:L(.2,-.12,1),LL:L(.05,-.75,.62),RU:L(-.18,-.12,1),RL:L(-.02,-.75,.62)}),
  sit:mkPose({hy:.98,sp:[.12,0,0],LA:L(.22,-.9,.3),LF:L(-.1,-.35,1),RA:L(-.22,-.9,.3),RF:L(.1,-.35,1),LU:L(.22,-.05,1),LL:L(.03,-1,.02),RU:L(-.22,-.05,1),RL:L(-.03,-1,.02)}),
  saz:mkPose({hy:.98,sp:[.18,.1,0],hd:[.15,.25,0],LA:L(.75,-.6,.35),LF:L(.25,.42,.8),RA:L(-.5,-.75,.1),RF:L(.65,-.12,.75),LU:L(.22,-.05,1),LL:L(.03,-1,.02),RU:L(-.22,.0,1),RL:L(-.03,-1,.02)}),
  guard:mkPose({hy:.95,hip:[0,-.45,0],sp:[.18,0,0],hd:[-.04,.42,0],LA:L(.22,-.72,.62),LF:L(-.3,.78,.62),RA:L(-.3,-.92,.2),RF:L(.42,.86,.52),LU:L(.18,-1,.3),LL:L(.05,-1,-.2),RU:L(-.22,-1,-.05),RL:L(-.05,-1,-.35)}),
  jabL:mkPose({hy:.95,hip:[0,-.75,0],sp:[.2,-.15,0],hd:[-.1,.8,0],LA:L(.75,.02,.8),LF:L(.55,.05,.85),RA:L(-.45,-.8,.25),RF:L(.25,.75,.55),LU:L(.18,-1,.4),LL:L(.05,-1,-.15),RU:L(-.2,-1,-.2),RL:L(-.05,-1,-.45)}),
  jabR:mkPose({hy:.94,hip:[0,.55,0],sp:[.22,.25,0],hd:[-.1,-.6,0],LA:L(.45,-.75,.35),LF:L(-.2,.75,.5),RA:L(-.45,.0,.9),RF:L(-.35,.06,.95),LU:L(.18,-1,.35),LL:L(.05,-1,-.1),RU:L(-.2,-1,-.35),RL:L(-.05,-.9,-.6)}),
  kick:mkPose({hy:.98,sp:[-.3,0,0],LA:L(.8,-.6,.1),LF:L(.4,.4,.6),RA:L(-.8,-.6,-.1),RF:L(-.4,.4,.5),LU:L(.1,-1,.0),LL:L(.03,-1,-.1),RU:L(-.1,.0,1),RL:L(-.05,.12,1),RT:[-.9,0,0]}),
  hit:mkPose({hy:.93,sp:[-.45,.3,.1],hd:[-.4,.3,0],LA:L(.7,-.5,.5),LF:L(.4,.3,.7),RA:L(-.8,-.5,.3),RF:L(-.4,.3,.7),LU:L(.2,-1,.35),LL:L(.05,-1,-.1),RU:L(-.2,-1,-.25),RL:L(-.05,-1,-.4)}),
  down:mkPose({hy:.13,hip:[-1.5,0,0],LA:L(1,-.25,.0),LF:L(.8,.4,.1),RA:L(-1,-.5,.0),RF:L(-.9,.2,.1),LU:L(.25,-1,.12),LL:L(.05,-1,-.1),RU:L(-.3,-1,.05),RL:L(-.1,-1,-.05),LT:[-1.2,.3,0],RT:[-1.2,-.4,0]}),
  aim:mkPose({hy:.98,hip:[0,-.25,0],sp:[.05,.1,0],hd:[0,.15,0],LA:L(.12,-.08,.95),LF:L(-.42,.05,.9),RA:L(-.22,-.02,1),RF:L(.05,.04,1),LU:L(.15,-1,.18),LL:L(.04,-1,-.1),RU:L(-.18,-1,-.1),RL:L(-.05,-1,-.2)}),
  jump:mkPose({hy:1.02,sp:[.15,0,0],LA:L(.8,-.5,.25),LF:L(.6,.1,.8),RA:L(-.8,-.5,-.1),RF:L(-.6,.0,.7),LU:L(.12,-.75,.75),LL:L(.03,-1,-.5),RU:L(-.12,-1,-.1),RL:L(-.03,-.75,-.8),RT:[.6,0,0]}),
  tea:mkPose({hy:.98,sp:[.05,0,0],hd:[-.05,0,0],LA:L(.22,-.9,.3),LF:L(-.1,-.35,1),RA:L(-.4,-.55,.6),RF:L(.42,.75,.45),LU:L(.22,-.05,1),LL:L(.03,-1,.02),RU:L(-.22,-.05,1),RL:L(-.03,-1,.02)}),
  wave:mkPose({hy:1,sp:[0,0,.05],RA:L(-.75,.45,.2),RF:L(-.25,1,.15)}),
  talk:mkPose({hy:1,hd:[.05,0,.04],LA:L(.3,-1,.1),LF:L(-.05,-.2,1),RA:L(-.28,-1,.15),RF:L(-.12,.18,1)}),
  couch:mkPose({hy:.98,hip:[-.16,0,0],sp:[-.05,0,0],hd:[.12,0,0],LA:L(.5,-.75,.15),LF:L(.12,-.3,1),RA:L(-.5,-.75,.15),RF:L(-.12,-.3,1),LU:L(.24,.1,1),LL:L(.02,-1,.28),RU:L(-.2,.1,1),RL:L(.02,-1,.36)}),
  downF:mkPose({hy:.13,hip:[1.5,0,.03],sp:[-.04,0,0],hd:[-.12,.75,0],LA:L(.9,.5,.02),LF:L(.25,1,.0),RA:L(-.8,-.6,.0),RF:L(-.35,-1,.02),LU:L(.22,-1,.02),LL:L(.02,-1,-.06),RU:L(-.12,-1,.0),RL:L(-.12,-1,-.04),LT:[2.35,.25,0],RT:[2.35,-.25,0]}),
  diz:mkPose({hy:.5,hip:[.12,0,0],sp:[.35,.1,0],hd:[.35,.1,0],LA:L(.3,-.9,.25),LF:L(-.1,-.75,.6),RA:L(-.3,-.95,.1),RF:L(.05,-.8,.5),LU:L(.14,-.93,.34),LL:L(.03,-.12,-1),RU:L(-.16,-.95,.26),RL:L(-.03,-.1,-1),LT:[1.35,0,0],RT:[1.35,0,0]}),
  hitL:mkPose({hy:.95,hip:[0,.2,0],sp:[-.12,.5,.14],hd:[-.12,.65,.16],LA:L(.6,-.75,.25),LF:L(.1,.35,.9),RA:L(-.6,-.7,.3),RF:L(.1,.4,.8),LU:L(.2,-1,.2),LL:L(.05,-1,-.2),RU:L(-.22,-1,-.25),RL:L(-.05,-1,-.4)}),
  hitR:mkPose({hy:.95,hip:[0,-.2,0],sp:[-.12,-.5,-.14],hd:[-.12,-.65,-.16],LA:L(.6,-.7,.3),LF:L(-.1,.4,.8),RA:L(-.6,-.75,.25),RF:L(-.1,.35,.9),LU:L(.22,-1,-.2),LL:L(.05,-1,-.4),RU:L(-.2,-1,.25),RL:L(-.05,-1,-.2)}),
  hitB:mkPose({hy:.88,hip:[.12,0,0],sp:[.7,0,0],hd:[.1,0,0],LA:L(.35,-.85,.35),LF:L(-.75,-.1,.6),RA:L(-.35,-.85,.35),RF:L(.75,-.1,.6),LU:L(.2,-1,.42),LL:L(.05,-1,-.45),RU:L(-.22,-1,.1),RL:L(-.05,-1,-.62)}),
  lie:mkPose({hy:.14,hip:[-1.5,0,0],hd:[.1,0,0],LA:L(.35,-1,.05),LF:L(-.5,-.5,.55),RA:L(-.3,-1,.0),RF:L(-.1,-1,.06),LU:L(.1,-1,.03),LL:L(.03,-1,-.02),RU:L(-.1,-1,.05),RL:L(-.05,-1,-.05),LT:[-1.2,.2,0],RT:[-1.2,-.2,0]}),
  crouch:mkPose({hy:.6,sp:[.55,0,0],hd:[-.35,0,0],LA:L(.3,-.85,.5),LF:L(-.1,-.35,1),RA:L(-.3,-.85,.5),RF:L(.1,-.35,1),LU:L(.2,-.12,1),LL:L(.0,-.86,-.5),RU:L(-.22,-.45,.8),RL:L(-.02,-.62,-.8),RT:[.5,0,0]}),
  pet:mkPose({hy:.56,sp:[.6,0,0],hd:[-.2,0,0],LA:L(.3,-.85,.5),LF:L(-.1,-.35,1),RA:L(-.25,-.55,.85),RF:L(.0,-.35,1),LU:L(.2,-.05,1),LL:L(.0,-.9,-.42),RU:L(-.2,-.5,.8),RL:L(-.02,-.55,-.85),RT:[.6,0,0]}),
  dua:mkPose({hy:1,hd:[.22,0,0],LA:L(.3,-.9,.35),LF:L(-.12,.5,.85),RA:L(-.3,-.9,.35),RF:L(.12,.5,.85)}),
  bend:mkPose({hy:.97,sp:[.55,0,0],hd:[-.1,0,0],LA:L(.2,-.8,.6),LF:L(-.05,-.3,1),RA:L(-.2,-.8,.6),RF:L(.05,-.3,1),LU:L(.1,-1,.05),LL:L(.03,-1,-.06),RU:L(-.12,-1,-.05),RL:L(-.03,-1,-.1)}),
  dA:mkPose({hy:.95,hip:[0,.22,.03],sp:[.04,.12,-.1],hd:[0,-.2,.08],LA:L(.95,.42,.25),LF:L(.1,1,.25),RA:L(-.95,.1,.3),RF:L(-.25,1,.45),LU:L(.16,-.72,.75),LL:L(.03,-1,-.35),RU:L(-.1,-1,.12),RL:L(-.04,-1,-.25),LT:[.35,0,0]}),
  dB:mkPose({hy:.95,hip:[0,-.22,-.03],sp:[.04,-.12,.1],hd:[0,.2,-.08],LA:L(.95,.1,.3),LF:L(.25,1,.45),RA:L(-.95,.42,.25),RF:L(-.1,1,.25),LU:L(.1,-1,.12),LL:L(.04,-1,-.25),RU:L(-.16,-.72,.75),RL:L(-.03,-1,-.35),RT:[.35,0,0]}),
  dC:mkPose({hy:.8,hip:[0,.1,0],sp:[.16,0,.1],LA:L(1,.12,.35),LF:L(.45,.9,.5),RA:L(-1,.12,.35),RF:L(-.45,.9,.5),LU:L(.35,-.72,.72),LL:L(.02,-1,-.62),RU:L(-.35,-.72,.72),RL:L(-.02,-1,-.62)}),
  fA:mkPose({hy:.98,hip:[0,.14,.05],sp:[0,.06,-.09],hd:[0,-.12,.08],LA:L(.8,.55,.35),LF:L(-.15,1,.2),RA:L(-.7,-.35,.5),RF:L(-.5,.5,.8),LU:L(.1,-1,.18),LL:L(.03,-1,-.22),RU:L(-.08,-1,-.02),RL:L(-.03,-1,-.05)}),
  fB:mkPose({hy:.98,hip:[0,-.14,-.05],sp:[0,-.06,.09],hd:[0,.12,-.08],LA:L(.7,-.35,.5),LF:L(.5,.5,.8),RA:L(-.8,.55,.35),RF:L(.15,1,.2),LU:L(.08,-1,-.02),LL:L(.03,-1,-.05),RU:L(-.1,-1,.18),RL:L(-.03,-1,-.22)}),
  clapA:mkPose({hy:1,LA:L(.35,-.75,.6),LF:L(-.32,.45,.85),RA:L(-.35,-.75,.6),RF:L(.32,.45,.85)}),
  clapB:mkPose({hy:1,LA:L(.5,-.75,.5),LF:L(.05,.45,.85),RA:L(-.5,-.75,.5),RF:L(-.05,.45,.85)}),
  cheer:mkPose({hy:1.01,sp:[-.08,0,0],hd:[-.15,0,0],LA:L(.5,.8,.2),LF:L(.1,1,.15),RA:L(-.5,.8,.2),RF:L(-.1,1,.15)}),
  sing:mkPose({hy:.99,sp:[-.04,.08,.03],hd:[-.12,.1,0],LA:L(.65,-.55,.45),LF:L(.75,.25,.65),RA:L(-.35,-.85,.4),RF:L(.42,.8,.45)}),
  swA:mkPose({hy:.92,hip:[1.3,0,.12],hd:[-.7,0,0],LA:L(.25,1,.05),LF:L(.05,1,.05),RA:L(-.4,-.9,-.1),RF:L(-.2,-1,.05),LU:L(.1,-1,.1),LL:L(.03,-1,-.2),RU:L(-.1,-1,-.16),RL:L(-.03,-1,-.05),LT:[2.1,0,0],RT:[2.1,0,0]}),
  swB:mkPose({hy:.92,hip:[1.3,0,-.12],hd:[-.7,0,0],LA:L(.4,-.9,-.1),LF:L(.2,-1,.05),RA:L(-.25,1,.05),RF:L(-.05,1,.05),LU:L(.1,-1,-.16),LL:L(.03,-1,-.05),RU:L(-.1,-1,.1),RL:L(-.03,-1,-.2),LT:[2.1,0,0],RT:[2.1,0,0]}),
  yawn:mkPose({hy:1.01,sp:[-.14,0,0],hd:[-.2,0,0],LA:L(.75,.7,.0),LF:L(-.35,.8,-.2),RA:L(-.75,.7,0),RF:L(.35,.8,-.2)}),
  tel:mkPose({hy:1,hd:[.08,-.12,-.06],LA:L(.22,-1,.05),LF:L(.05,-1,.2),RA:L(-.42,-.85,.3),RF:L(.12,1,.1)}),
  tut:mkPose({hy:1,sp:[.03,0,0],LA:L(.22,-1,.04),LF:L(.1,-1,.18),RA:L(-.25,-.85,.35),RF:L(.08,.1,1)}),
  ozA:mkPose({hy:1,sp:[-.03,-.06,.02],hd:[-.04,-.16,.05],LA:L(.24,-1,.02),LF:L(.1,-1,.16),RA:L(-.5,-.22,.85),RF:L(-.2,.02,1)}),
  ozB:mkPose({hy:1,sp:[-.04,-.05,.02],hd:[-.05,-.16,.08],LA:L(.62,-.55,.35),LF:L(.18,1,.2),RA:L(-.5,-.22,.85),RF:L(-.2,.02,1)}),
  ozC:mkPose({hy:1,sp:[-.04,-.05,.02],hd:[-.05,-.16,.06],LA:L(.66,-.35,.5),LF:L(-.12,.8,.45),RA:L(-.5,-.22,.85),RF:L(-.2,.02,1)}),
  ozD:mkPose({hy:.99,sp:[-.05,-.04,-.05],hd:[-.02,-.16,-.12],LA:L(.4,-1,-.16),LF:L(-.12,-1,.3),RA:L(-.5,-.22,.85),RF:L(-.2,.02,1)}),
  ozKol:mkPose({hy:1,sp:[-.04,0,0],hd:[-.04,0,0],LA:L(.3,-1,.2),LF:L(-.95,.02,.46),RA:L(-.3,-1,.24),RF:L(.95,.16,.46)}),
  ozSelam:mkPose({hy:1,sp:[-.03,0,.02],hd:[-.04,0,.06],LA:L(.75,-.4,.25),LF:L(.22,1,.18),RA:L(-.24,-1,.02),RF:L(-.1,-1,.16)}),
  ozGuc:mkPose({hy:1,sp:[-.05,0,0],hd:[-.06,0,0],LA:L(.78,-.12,.3),LF:L(-.2,1,.25),RA:L(-.24,-1,.02),RF:L(-.1,-1,.16)}),
  ozCep:mkPose({hy:.995,hip:[0,.12,.03],sp:[-.03,-.08,-.02],hd:[-.03,-.04,-.06],LA:L(.42,-1,-.18),LF:L(-.12,-1,.32),RA:L(-.42,-1,-.18),RF:L(.12,-1,.32)}),
  tufek:mkPose({hy:.98,hip:[0,-.5,0],sp:[.08,.1,0],hd:[.05,.4,-.05],LA:L(.35,-.45,.85),LF:L(-.35,.3,.9),RA:L(-.75,-.45,.35),RF:L(.45,.5,.75),LU:L(.15,-1,.25),LL:L(.04,-1,-.12),RU:L(-.2,-1,-.15),RL:L(-.05,-1,-.25)}),
  sopaA:mkPose({hy:.97,hip:[0,-.5,0],sp:[.0,-.25,0],hd:[0,.6,0],LA:L(-.1,.2,.9),LF:L(-.7,.6,.2),RA:L(-.8,.35,-.1),RF:L(.1,1,-.1),LU:L(.18,-1,.3),LL:L(.05,-1,-.15),RU:L(-.2,-1,-.15),RL:L(-.05,-1,-.3)}),
  sopaB:mkPose({hy:.94,hip:[0,.45,0],sp:[.25,.35,0],hd:[-.1,-.6,0],LA:L(.5,-.35,.7),LF:L(.6,-.1,.7),RA:L(.1,-.25,.95),RF:L(.55,-.1,.8),LU:L(.18,-1,.35),LL:L(.05,-1,-.1),RU:L(-.2,-1,-.3),RL:L(-.05,-.95,-.5)}),
  arrest:mkPose({hy:1,LA:L(.75,.55,.1),LF:L(-.2,1,.05),RA:L(-.75,.55,.1),RF:L(.2,1,.05)})};for(const k in EK)try{P[k]=mkPose(poseVec(EK[k]))}catch(e){console.warn('poz atlandı',k,e)}return P}
// Ritimli pozlar: [[poz, süre], ...] döner
const DYN={dance:[['dA',.48],['dB',.48],['dA',.48],['dB',.48],['dC',.48],['dA',.48],['dC',.48],['dB',.48]],dansF:[['fA',.6],['fB',.6]],clap:[['clapA',.24],['clapB',.24]],swim:[['swA',.62],['swB',.62]],yuzHizli:[['yuzA',.2],['yuzB',.2]]};
const QBP=new T.Quaternion;
export class Rig{
  constructor(root,model,kind){this.root=root;this.model=model;this.kind=kind;this.fem=['gokce','ayla','defne','melis','selda','sevda','alev','umay','leyla','h:sevda','h:nine','h:polk','h:k1','h:k2','h:k3'].includes(kind);
    root.updateMatrixWorld(true);const inv=model.matrixWorld.clone().invert();this.b=[];this.rw=[];this.pr=[];this.fg=[];this.mo=[];this.grip=[.3,.3];this.gr=[.3,.3];this.ik=[null,null];this.roll=[0,0];this.ikw=[0,0];this.ikt=[new T.Vector3,new T.Vector3];this.smile=0;this.bl=2+Math.random()*4;const mm=new T.Matrix4;
    const all={};model.traverse(o=>{if(o.isBone||B.includes(o.name.replace(/_\d+$/,'')))all[o.name.replace(/_\d+$/,'')]??=o;
      const fm=o.isBone&&/^(Left|Right)Hand(Index|Middle|Ring|Pinky)([123])$/.exec(o.name.replace(/_\d+$/,''));if(fm){this.fg.push([o,o.rotation.x,fm[1]=='Left'?0:1,+fm[3]]);o.rotation.x+=.32}if(o.morphTargetInfluences&&o.morphTargetInfluences.length==3){o.morphTargetInfluences=[0,0,0];this.mo.push(o)}if(o.morphTargetInfluences?.length==2){o.morphTargetInfluences=[.16,.16];this.el=o}});
    const wq=o=>{const q=new T.Quaternion;mm.multiplyMatrices(inv,o.matrixWorld).decompose(v1,q,new T.Vector3);return q};
    B.forEach((n,i)=>{const o=all[n];this.b[i]=o;this.rw[i]=wq(o);this.pr[i]=PAR[n]?IX[PAR[n]]:-1});this.pw=wq(this.b[0].parent);
    this.hp=this.b[0].position.clone();this.fl=this.b[0].parent.worldToLocal(root.getWorldPosition(new T.Vector3)).y;this.cw=this.b.map(()=>new T.Quaternion);this.D=new Float32Array(88);this.S=new Float32Array(88);
    // Can'ın başparmağı: kavrarken parmakların üstüne kapanır
    this.bas=[];if(this.kind=='can'||this.fg.length)for(const[i,y]of[[0,'Left'],[1,'Right']]){const k={};model.traverse(o=>{if(o.isBone)k[o.name.replace(/_\d+$/,'')]=o});const p=n=>k[y+'Hand'+n]?.getWorldPosition(new T.Vector3);if(!p('Thumb3'))continue;const t1=p('Thumb1'),t3=p('Thumb3'),h=p('Index2').lerp(p('Middle1'),.5),ip=p('Index1'),pk=p('Pinky1'),el=p('');const nr=new T.Vector3().crossVectors(p('Middle1').sub(el),pk.sub(ip)).normalize();if(nr.dot(p('Index3').sub(ip))<0)nr.negate();h.addScaledVector(nr,.035);const w=new T.Vector3().crossVectors(t3.sub(t1),h.sub(t1)).normalize();for(const n of[1,2,3]){const o=k[y+'HandThumb'+n],q=o.parent.getWorldQuaternion(new T.Quaternion).invert();this.bas.push([o,o.quaternion.clone(),w.clone().applyQuaternion(q),i,n==1?.42:n==2?.62:.75])}}
    this.t=Math.random()*9;this.ph=Math.random();this.v=0;this.pose=null;this.pw_=0;this.poseW=0;this.poseLast=null;this.act=null;this.look=0;this.lookP=0;this.lookR=0;this.lean=0;this.ikPole=null;const wp=n=>all[n].getWorldPosition(new T.Vector3);this.al=[0,1].map(i=>{const q=i?'Right':'Left',a=wp(q+'Arm'),b=wp(q+'ForeArm'),c=wp(q+'Hand');return[a.distanceTo(b),b.distanceTo(c)]});this.talk=0;this.crouch=0}
  // Tek seferlik hareket: [[poz,süre],...]
  play(seq,up=false){this.act={seq,t:0,up}}
  setPose(n){if(n!==this.pose){this.pose=n;if(n)this.poseLast=n}}
  update(dt,v=0){
    const Q=poses();this.t+=dt;this.v=damp(this.v,v,9,dt);const f=this.fem,s=this.v;let hy=sample(AN[f?'idleF':'idleX'],this.t,this.D);
    const wW=clamp(s/1.1),rW=sm(2.1,4.4,s);
    if(wW>.01){const W=AN[f?'walkF':'walkM'],R=AN[f?'runF':'runM'];const cyc=lerp(s/(f?1.45:1.6)/W.dur,clamp(s/5.4,.75,1.35)/R.dur,rW);this.ph=(this.ph+dt*cyc)%1;
      if(rW<1){const h=sample(W,this.ph*W.dur,this.S);mix(this.D,this.S,wW);hy=lerp(hy,h,wW)}if(rW>0){const h=sample(R,this.ph*R.dur,this.S);mix(this.D,this.S,rW);hy=lerp(hy,h,rW)}}
    this.poseW=damp(this.poseW,this.pose?1:0,this.pose?10:7,dt);
    let pn=this.poseLast;const dy=DYN[pn];if(dy){const tot=dy.reduce((a,b)=>a+b[1],0);let tt=(this.t*(this.beat||1))%tot,i=0;while(tt>dy[i][1])tt-=dy[i++][1];pn=dy[i][0]}
    if(pn&&this.poseW>.01){const p=Q[pn];if(this.cur!==pn){this.cur=pn;this.cp??={d:p.d.slice(),hy:p.hy}}const pk=dy?7.5:/^down/.test(pn)?7:12;mix(this.cp.d,p.d,1-Math.exp(-pk*dt));this.cp.hy=damp(this.cp.hy,p.hy,pk,dt);const up=/^(aim|guard|nis|tut)/.test(this.poseLast)&&s>.6;mix(this.D,this.cp.d,this.poseW,up?1:0,up?14:22);if(!up)hy=lerp(hy,this.cp.hy,this.poseW)}else this.cp=this.cur=null;
    if(this.talk>0){this.talk-=dt;const w=Math.min(1,this.talk*2)*(.55+.45*Math.sin(this.t*2.3))*.75;mix(this.D,Q.talk.d,w,6,14)}
    const a=this.act;if(a){a.t+=dt;let t=a.t,i=0;while(i<a.seq.length&&t>a.seq[i][1])t-=a.seq[i++][1];if(i>=a.seq.length)this.act=null;else{const p=Q[a.seq[i][0]],u=sm(0,1,t/a.seq[i][1]);a.d??=this.D.slice();const from=i?Q[a.seq[i-1][0]].d:null;const tmp=this.S;tmp.set(from||this.D);if(p)mix(tmp,p.d,Math.min(1,u*1.6));else mix(tmp,this.D,u);const lo=a.up||s>1?1:0,hi=a.up||s>1?14:22;mix(this.D,tmp,1,lo,hi);if(!lo){const h0=i?Q[a.seq[i-1][0]]?.hy??hy:hy;hy=p?lerp(h0,p.hy,u):lerp(h0,hy,u)}}}
    this.canli(dt);this.apply(hy);this.face(dt);this.elOn?.(dt);
    for(let i=0;i<2;i++){const on=this.ik[i];this.ikw[i]=damp(this.ikw[i],on?1:0,on?9:7,dt);if(on)this.ikt[i].lerp(on,this.ikw[i]<.15?1:1-Math.exp(-16*dt));if(this.ikw[i]>.02)this.reach(i,this.ikt[i],this.ikw[i])}
    for(let i=0;i<2;i++){const g=this.gr[i]=damp(this.gr[i],this.grip[i],9,dt);if(Math.abs(g-(this.gl?.[i]??-1))>.004){(this.gl??=[])[i]=g;for(const[o,r,s,n]of this.fg)if(s==i)o.rotation.x=r+g*(n==1?1.05:1.3);for(const[o,q,x,s,n]of this.bas)if(s==i)o.quaternion.copy(q).premultiply(QBP.setFromAxisAngle(x,Math.max(0,g-.25)*n));if(this.el)this.el.morphTargetInfluences[i]=Math.max(.16,sm(.6,1.1,g))}}this.elSon?.(dt)}
  // Küçük canlılık: nefes, ağırlık değiştirme, etrafa bakınma; ritim varsa sallanma, baş ve ayakla tempo
  canli(dt){const y=!this.act&&!/^(down|lie|aim|guard|drive|sw|yuz|arrest|dA|fA)/.test(this.pose||'')?1:.4;const h=this.hyt=damp(this.hyt||0,(this.hayat||0)*y,4,dt),R=this.ritim,g=R?R.g*(R.k??1):0;if(h<.01&&g<.01){this.cn=0;return}
    const f=this.fz??=Math.random()*50,t=this.t+f;this.cn=1;if((this.bkT=(this.bkT??1)-dt)<0){this.bkT=1.6+Math.random()*3.6;const u=Math.random()<.35;this.bkY=u?0:(Math.random()-.5)*.95;this.bkX=u?0:(Math.random()-.4)*.22}this.bY=damp(this.bY||0,this.bkY||0,3.2,dt);this.bXx=damp(this.bXx||0,this.bkX||0,3.2,dt);
    const b=R?R.b:0,s1=Math.sin(b*Math.PI),n=Math.abs(s1),q=this.ql??=new T.Quaternion(),k=this.qk??=new T.Quaternion();
    q.setFromEuler(e1.set(h*(.016*Math.sin(t*1.7)+.035*Math.sin(t*.43)+.018*Math.sin(t*.97))+g*.075*n,h*(.055*Math.sin(t*.31)+.03*Math.sin(t*.77))+g*.09*Math.sin(b*Math.PI/2),h*.028*Math.sin(t*.53)+g*.055*s1,'YXZ'));
    const bh=h*(this.look?.3:1)*(1-.6*Math.min(1,g));k.setFromEuler(e1.set(bh*this.bXx+h*.02*Math.sin(t*1.1)+g*.15*n,bh*this.bY,g*.07*s1,'YXZ'));this.ay=g*.3*Math.max(0,Math.sin(b*Math.PI*2))}
  // Göz kırpma, konuşma, gülümseme (yalnız biçimi olan yüzlerde)
  face(dt){if(this.mm)mimikTick(this,this.mm,dt);if(!this.mo.length)return;this.bl-=dt;if(this.bl<-.16)this.bl=1.6+Math.random()*4.5;const b=this.shut?1:this.bl<0?Math.sin(clamp(-this.bl/.16)*Math.PI):0;const tk=this.talk>.1?clamp(.3+.34*Math.sin(this.t*17)+.26*Math.sin(this.t*29.3+1)):this.cig>0?clamp(.17+.17*Math.sin(this.t*9)):0;this.mt=damp(this.mt||0,tk*.8,22,dt);this.sm=damp(this.sm||0,this.kind=='gokce'||this.kind=='leyla'?Math.max(.4,this.smile):KIDS.has(this.kind)?Math.max(.45,this.smile):this.smile,3,dt);for(const m of this.mo){const q=m.morphTargetInfluences;q[0]=this.kind=='gokce'?Math.max(b,.13):b;q[1]=this.mt;q[2]=this.sm}}
  // İki kemikli kol çözümü: hedef karakter uzayında (+Z ileri, +X sol)
  reach(i,t,w){const S=i?'Right':'Left',k0=IX[S+'Arm'],k1=k0+1,k2=k0+2,[a,c]=this.al[i],ax=i?NX:X;this.b[k0].updateWorldMatrix(true,false);const s=this.root.worldToLocal(P0.setFromMatrixPosition(this.b[k0].matrixWorld));
    P1.subVectors(t,s);const d=clamp(P1.length(),.12,a+c-.004);P1.normalize();const x=(a*a-c*c+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));const kut=this.ikPole?.[i];if(kut)P2.copy(kut);else P2.set(i?-.55:.55,-1,-.35);P2.addScaledVector(P1,-P2.dot(P1)).normalize();P3.copy(P1).multiplyScalar(x).addScaledVector(P2,h);const d1=P4.copy(P3).normalize(),d2=P5.copy(P1).multiplyScalar(d).sub(P3).normalize();
    q1.setFromUnitVectors(ax,d1);q2.setFromUnitVectors(d1,d2);const qa=q1.clone(),qf=q2.clone().multiply(qa),rl=this.roll[i]*(i?1:-1)*Math.PI/2;if(rl){qf.premultiply(q3.setFromAxisAngle(d2,rl*.5))}const qh=qf.clone();if(rl)qh.premultiply(q3.setFromAxisAngle(d2,rl*.5));
    for(const[k,q]of[[k0,qa],[k1,qf],[k2,qh]]){q3.set(this.D[k*4],this.D[k*4+1],this.D[k*4+2],this.D[k*4+3]);q3.slerp(q,w);const W=this.cw[k].multiplyQuaternions(q3,this.rw[k]);q2.copy(this.cw[this.pr[k]]).invert();this.b[k].quaternion.copy(q2.multiply(W))}}
  // Avuç içi (dünya)
  palm(i,o=new T.Vector3,u=.085){const k=IX[(i?'Right':'Left')+'Hand'];this.b[k].updateWorldMatrix(true,false);this.b[k-1].updateWorldMatrix(true,false);o.setFromMatrixPosition(this.b[k].matrixWorld);P0.setFromMatrixPosition(this.b[k-1].matrixWorld);P1.subVectors(o,P0).normalize();return o.addScaledVector(P1,u)}
  // ağız: baş eğimiyle birlikte (kök uzayı)
  agiz(o=new T.Vector3){this.bone('Head',o);this.root.worldToLocal(o);q3.copy(this.rw[5]).invert().premultiply(this.cw[5]);return o.add(P5.set(0,-.024,.072).applyQuaternion(q3))}
  bone(n,o=new T.Vector3){const b=this.b[IX[n]];b.updateWorldMatrix(true,false);return o.setFromMatrixPosition(b.matrixWorld)}
  apply(hy){const D=this.D;
    for(let i=0;i<22;i++){const k=i*4;q1.set(D[k],D[k+1],D[k+2],D[k+3]);
      if(i==5||i==4){if(this.look||this.lookP||this.lookR){q3.setFromEuler(e1.set(this.lookP*(i==5?1:.5),this.look*(i==5?1:.45),(this.lookR||0)*(i==5?1:.4),'YXZ'));q1.premultiply(q3)}}
      if(this.cn){if(i>0&&i<14)q1.premultiply(this.ql);if(i==5)q1.premultiply(this.qk);else if(i==4)q1.premultiply(q3.identity().slerp(this.qk,.45));if(i==20&&this.ay>.004)q1.premultiply(q3.setFromAxisAngle(X,-this.ay))}
      const w=this.cw[i].multiplyQuaternions(q1,this.rw[i]);q2.copy(this.pr[i]<0?this.pw:this.parentQ(i)).invert();this.b[i].quaternion.copy(q2.multiply(w))}
    const H=this.hp;this.b[0].position.set(H.x,this.fl+(H.y-this.fl)*hy,H.z)}
  parentQ(i){return this.cw[this.pr[i]]}
  dispose(){this.root.removeFromParent()}
}
// Vücut kemiğine nesne tak (silah, saz, bardak)
export function hold(rig,obj,bone,pos,rot){const b=rig.b[IX[bone]];const s=new T.Vector3;b.updateWorldMatrix(true,false);b.getWorldScale(s);obj.scale.multiplyScalar(1/s.x);obj.position.set(...pos).multiplyScalar(1/s.x);obj.rotation.set(...rot);b.add(obj);return obj}

// Skinned kişiyi tek, köşe renkli sabit geometriye pişirir (trafik sürücüleri)
export function bakePerson(kind,pose){bakeA=1;let g;try{g=makePerson(kind)}catch(e){console.warn('pişirilecek kişi yok',kind,e);bakeA=0;return new T.BufferGeometry()}finally{bakeA=0}try{g.setPose(pose);for(let i=0;i<50;i++)g.update(.05,0);g.root.updateMatrixWorld(true)}catch(e){console.warn('kişi pozu pişirilemedi',kind,e)}const P=[],N=[],C=[],V=new T.Vector3,cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d',{willReadFrequently:true});
  g.root.traverse(m=>{if(!m.isSkinnedMesh||!m.visible||(g.model?.userData.hk?/_lash/:/_(lash|eye|shoes)/).test(m.name))return;m.skeleton.update();const G=m.geometry,p=G.attributes.position,u=G.attributes.uv,ix=G.index;let px=null;const mp=m.material.map,co=m.material.color;if(mp?.image&&u){try{x.clearRect(0,0,256,256);x.drawImage(mp.image,0,0,256,256);px=x.getImageData(0,0,256,256).data}catch{}}
    const W=[];for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i);m.applyBoneTransform(i,V);V.applyMatrix4(m.matrixWorld);W.push(V.clone())}const c=new T.Color;const n=ix?ix.count:p.count;for(let t=0;t<n;t+=3){const a=[0,1,2].map(k=>ix?ix.getX(t+k):t+k);const e=W[a[1]].clone().sub(W[a[0]]).cross(W[a[2]].clone().sub(W[a[0]])).normalize();for(const i of a){P.push(W[i].x,W[i].y,W[i].z);N.push(e.x,e.y,e.z);if(px){const X=((u.getX(i)%1+1)%1*255)|0,Y=((u.getY(i)%1+1)%1*255)|0,q=(Y*256+X)*4;if(px[q+3]<60){c.copy(co).multiplyScalar(.3)}else c.setRGB(px[q]/255,px[q+1]/255,px[q+2]/255,T.SRGBColorSpace).multiply(co)}else c.copy(co);C.push(c.r,c.g,c.b)}}});
  // köşe kümeleme: ~2,2 cm ızgara
  const M=new Map,vp=[],vc=[],cn=[],ix=[],key=i=>Math.round(P[i*3]/.022)+','+Math.round(P[i*3+1]/.022)+','+Math.round(P[i*3+2]/.022);const id=[];for(let i=0;i<P.length/3;i++){const k=key(i);let v=M.get(k);if(v===undefined){v=cn.length;M.set(k,v);cn.push(0);vp.push(0,0,0);vc.push(0,0,0)}cn[v]++;for(let q=0;q<3;q++){vp[v*3+q]+=P[i*3+q];vc[v*3+q]+=C[i*3+q]}id.push(v)}for(let v=0;v<cn.length;v++)for(let q=0;q<3;q++){vp[v*3+q]/=cn[v];vc[v*3+q]/=cn[v]}for(let i=0;i<id.length;i+=3)if(id[i]!=id[i+1]&&id[i+1]!=id[i+2]&&id[i]!=id[i+2])ix.push(id[i],id[i+1],id[i+2]);
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(vp,3));G.setAttribute('color',new T.Float32BufferAttribute(vc,3));G.setIndex(ix);G.computeVertexNormals();return G}
