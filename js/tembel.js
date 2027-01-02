// Tembel doku: model resimleri açılışta yalnız minik hâliyle durur; model sahneye konunca asıl boyu açılır,
// ekran belleğine geçince açılmış kopyası silinir. Telefonun belleği böylece dolmaz.
import * as T from 'three';import {AYAR} from './util.js';
const OPT={premultiplyAlpha:'none',colorSpaceConversion:'none'},FI={9728:T.NearestFilter,9729:T.LinearFilter,9984:T.NearestMipmapNearestFilter,9985:T.LinearMipmapNearestFilter,9986:T.NearestMipmapLinearFilter,9987:T.LinearMipmapLinearFilter},WR={33071:T.ClampToEdgeWrapping,33648:T.MirroredRepeatWrapping,10497:T.RepeatWrapping};
const VAR=typeof createImageBitmap=='function',Y=new WeakMap; // doku → {blob, mini, d: 0 minik, 1 açılıyor, 2 açık}
const kucult=async b=>{try{const m=await createImageBitmap(b,{...OPT,resizeWidth:128,resizeHeight:128,resizeQuality:'medium'});if(m.width==128)return m;m.close()}catch{}
  const t=await createImageBitmap(b,OPT),c=document.createElement('canvas');c.width=c.height=128;c.getContext('2d').drawImage(t,0,0,128,128);t.close();return c};
// eş zamanlı en çok 3 resim açılır
let n=0;const S=[],sira=f=>new Promise((ok,no)=>{const is=()=>{n++;f().then(ok,no).finally(()=>{n--;S.shift()?.()})};n<3?is():S.push(is)});
// GLTFLoader eklentisi (webp eklentisinin yerine geçer)
export const eklenti=p=>({name:'EXT_texture_webp',loadTexture(i){const d=p.json.textures[i],si=d.extensions?.EXT_texture_webp?.source??d.source,im=p.json.images?.[si];if(!im||im.bufferView==null||!VAR)return null;
  return p.getDependency('bufferView',im.bufferView).then(bv=>sira(async()=>{const blob=new Blob([bv],{type:im.mimeType}),mini=await kucult(blob),t=new T.Texture(mini),s=p.json.samplers?.[d.sampler]||{};
    t.flipY=false;t.name=d.name||im.name||'';t.magFilter=FI[s.magFilter]||T.LinearFilter;t.minFilter=FI[s.minFilter]||T.LinearMipmapLinearFilter;t.wrapS=WR[s.wrapS]||T.RepeatWrapping;t.wrapT=WR[s.wrapT]||T.RepeatWrapping;t.needsUpdate=true;Y.set(t,{blob,mini,d:0});p.associations.set(t,{textures:i});return t}))}});
function tam(t){const y=Y.get(t);if(!y||y.d)return;y.d=1;const no=y.no=(y.no||0)+1;sira(async()=>{if(y.no!=no)return;let b=await createImageBitmap(y.blob,OPT);if(AYAR.hafif?b.width>=1000:(AYAR.kucuk&&b.width*b.height>9e5||AYAR.tel&&t.colorSpace!=T.SRGBColorSpace&&b.width>=1000)){const k=await createImageBitmap(b,{resizeWidth:b.width/2,resizeHeight:b.height/2}).catch(()=>null);if(k){b.close();b=k}}
  if(y.no!=no){b.close();return}t.dispose();t.source.data=b;y.d=2;t.onUpdate=()=>{t.onUpdate=null;t.source.data=y.mini;b.close()};t.needsUpdate=true}).catch(()=>{if(y.no==no)y.d=0})}
const dokular=(m,f)=>{for(const q of Array.isArray(m)?m:[m])for(const k in q)if(q[k]?.isTexture)f(q[k])};
export const ac=o=>o.traverse(q=>{if(q.material)dokular(q.material,tam)});
export const acM=m=>dokular(m,tam);
// ekran belleğinden at, minik hâline dön
export const kapat=t=>{const y=Y.get(t);t.dispose();if(!y||!y.d)return;y.no++;y.d=0;const b=t.source.data;t.onUpdate=null;t.source.data=y.mini;if(b!==y.mini)b?.close?.();t.needsUpdate=true};
// kişiler: görünür olunca açılır; hiç kimsede görünmeyen resim bir süre sonra yine minik hâline iner
const BEK=[],son=new Map;let bt=0,zm=0;export const bekle=o=>{BEK.push(new WeakRef(o))};
const gor=o=>{let q=o;while(q.visible&&q.parent)q=q.parent;return q.visible&&q.isScene};
const uzak=(o,c)=>{const e=o.matrixWorld.elements,k=c.matrixWorld.elements;return Math.hypot(e[12]-k[12],e[13]-k[13],e[14]-k[14])};
export function tik(dt,cam){zm+=dt;if((bt-=dt)>0||!BEK.length)return;bt=.4;for(let i=BEK.length;i--;){const o=BEK[i].deref();if(!o){BEK.splice(i,1);continue}if(gor(o)&&!(AYAR.tel&&cam&&uzak(o,cam)>26))o.traverse(q=>{if(q.material)dokular(q.material,t=>{if(Y.has(t)){son.set(t,zm);tam(t)}})})}for(const[t,z]of son)if(zm-z>AYAR.bekle){son.delete(t);kapat(t)}}
// Bellek bekçisi (telefon): ekran belleğindeki şehir payı sınırı aşınca en uzun süredir çizilmeyenleri atar; yeniden görününce kendiliğinden yüklenir
let SN=0,bk=0;const GB=new WeakMap;export const PAY={sinir:150,son:0,atilan:0};
export function bekciKur(){const f=function(){this.sg=SN};T.Object3D.prototype.onBeforeRender=f;T.Object3D.prototype.onBeforeShadow=f}
const boyG=g=>{let n=GB.get(g);if(n==null){n=g.index?.array.byteLength||0;for(const k in g.attributes){const a=g.attributes[k];n+=(a.array||a.data?.array)?.byteLength||0}for(const k in g.morphAttributes)for(const a of g.morphAttributes[k])n+=a.array?.byteLength||0;GB.set(g,n)}return n};
const boyT=t=>{const i=t.image;return(i?.width||0)*(i?.height||0)*(t.generateMipmaps?5.33:4)};
export function bekci(dt,r,sc,oz=0){SN+=dt;if((bk-=dt)>0)return;bk=oz?.25:2;const g=new Map,t=new Map;let top=0;
  sc.traverse(o=>{if(!o.material)return;const z=Object.hasOwn(o,'onBeforeRender')||o.isSprite?SN:o.sg;const G=o.geometry;if(G&&!o.isSkinnedMesh)g.set(G,Math.max(g.get(G)??-1,z??-1));dokular(o.material,x=>{if(!Y.has(x)&&x.image&&!x.isRenderTargetTexture&&!x.isDataTexture)t.set(x,Math.max(t.get(x)??-1,z??-1))})});
  const L=[];for(const[G,z]of g)if(z>=0&&z>(G.at??-1)){const n=boyG(G);top+=n;L.push([z,n,G])}for(const[x,z]of t)if(z>=0&&r.properties.get(x).__webglInit&&x.version>0){const n=boyT(x);top+=n;L.push([z,n,x])}
  PAY.son=top/1e6;const S=PAY.sinir*1e6;if(top<S)return;L.sort((a,b)=>a[0]-b[0]);for(const[z,n,x]of L){if(top<S*.82||SN-z<(oz?1.2:7))break;x.dispose();if(x.isBufferGeometry)x.at=SN;top-=n;PAY.atilan++}}
// kalabalık odaya girince: dışarıdaki şehir ekran belleğinden çıkar (çıkınca kendiliğinden geri yüklenir)
export function sehirBosalt(L,kalan){const kt=new Set,kg=new Set;for(const o of kalan)o?.traverse(q=>{if(q.geometry)kg.add(q.geometry);if(q.material)dokular(q.material,t=>kt.add(t))});const dt=new Set,dg=new Set;
  for(const o of L)o?.traverse(q=>{if(q.geometry&&!kg.has(q.geometry))dg.add(q.geometry);if(q.material)dokular(q.material,t=>{if(!kt.has(t)&&!t.isRenderTargetTexture)dt.add(t)});if(q.isInstancedMesh)q.dispose()});for(const g of dg)g.dispose();for(const t of dt)if(Y.has(t)){son.delete(t);kapat(t)}else if(t.image)t.dispose()}

// Telefon: kurulan dünyanın şekil verisi sıkıştırılır. Yön Int8, renk Uint16 olur; dizinsiz üçgenlerde art arda yinelenen köşeler birleşir.
// Görüntü değişmez; hem oyunun hem ekran kartının belleği azalır. atla: biçimi sonradan değişen nesneler (araçlar)
export function sikistir(sc,atla){const yap=new Set,say={once:0,sonra:0,n:0};
  const ince=(a,T_,k,b)=>{const n=a.count,A=a.array,o=new T_(n*4);for(let i=0;i<n;i++)for(let j=0;j<3;j++){const v=A[i*3+j];if(v>1.0001||v<b)return a;o[i*4+j]=Math.round(v*k)}return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(o,4),3,0,true)};
  const g_=g=>{if(yap.has(g)||g.type!='BufferGeometry')return;yap.add(g);const at=g.attributes,p=at.position;if(!p||p.count<240||g.userData.sikma)return;const ad=Object.keys(at);for(const k in g.morphAttributes)return;for(const k of ad)if(at[k].usage!=T.StaticDrawUsage&&!at[k].isInterleavedBufferAttribute||at[k].isInstancedBufferAttribute||at[k].onUploadCallback!==T.BufferAttribute.prototype.onUploadCallback&&!at[k].isInterleavedBufferAttribute)return;
    const top=()=>{let n=g.index?.array.byteLength||0;for(const k in g.attributes){const a=g.attributes[k];n+=(a.array||a.data.array).byteLength}return n};say.once+=top();say.n++;
    if(!g.index&&!g.groups.length&&g.drawRange.start==0&&g.drawRange.count==Infinity&&p.count%3==0&&ad.every(k=>!at[k].isInterleavedBufferAttribute&&at[k].array.length==p.count*at[k].itemSize)){
      const n=p.count,L=ad.map(k=>[at[k].array,at[k].itemSize]),ix=new Uint32Array(n),al=new Uint32Array(n);let m=0;for(let i=0;i<n;i++){let b=-1;for(let q=m-1;q>=0&&q>=m-8&&b<0;q--){const j=al[q];let es=1;for(const[A,s]of L){for(let c=0;c<s;c++)if(A[i*s+c]!==A[j*s+c]){es=0;break}if(!es)break}if(es)b=q}if(b<0){al[m]=i;b=m++}ix[i]=b}
      if(m<n*.86){for(const k of ad){const a=at[k],s=a.itemSize,A=a.array,o=new A.constructor(m*s);for(let i=0;i<m;i++)for(let c=0;c<s;c++)o[i*s+c]=A[al[i]*s+c];g.setAttribute(k,new T.BufferAttribute(o,s,a.normalized))}g.setIndex(new T.BufferAttribute(m<65536?Uint16Array.from(ix):ix,1))}}
    const no=g.attributes.normal,c=g.attributes.color;if(no?.array instanceof Float32Array&&no.itemSize==3)g.setAttribute('normal',ince(no,Int8Array,127,-1.0001));if(c?.array instanceof Float32Array&&c.itemSize==3)g.setAttribute('color',ince(c,Uint16Array,65535,0));say.sonra+=top()};
  const gez=o=>{if(atla.has(o))return;if(o.geometry&&!o.isSkinnedMesh&&(o.isMesh||o.isInstancedMesh))g_(o.geometry);for(const c of o.children)gez(c)};gez(sc);return say}
