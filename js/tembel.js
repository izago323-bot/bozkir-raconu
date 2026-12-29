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
function tam(t){const y=Y.get(t);if(!y||y.d)return;y.d=1;const no=y.no=(y.no||0)+1;sira(async()=>{if(y.no!=no)return;let b=await createImageBitmap(y.blob,OPT);if(AYAR.hafif?b.width>=1000:AYAR.kucuk&&b.width*b.height>9e5){const k=await createImageBitmap(b,{resizeWidth:b.width/2,resizeHeight:b.height/2}).catch(()=>null);if(k){b.close();b=k}}
  if(y.no!=no){b.close();return}t.dispose();t.source.data=b;y.d=2;t.onUpdate=()=>{t.onUpdate=null;t.source.data=y.mini;b.close()};t.needsUpdate=true}).catch(()=>{if(y.no==no)y.d=0})}
const dokular=(m,f)=>{for(const q of Array.isArray(m)?m:[m])for(const k in q)if(q[k]?.isTexture)f(q[k])};
export const ac=o=>o.traverse(q=>{if(q.material)dokular(q.material,tam)});
export const acM=m=>dokular(m,tam);
// ekran belleğinden at, minik hâline dön
export const kapat=t=>{const y=Y.get(t);t.dispose();if(!y||!y.d)return;y.no++;y.d=0;const b=t.source.data;t.onUpdate=null;t.source.data=y.mini;if(b!==y.mini)b?.close?.();t.needsUpdate=true};
// kişiler: görünür olunca açılır; hiç kimsede görünmeyen resim bir süre sonra yine minik hâline iner
const BEK=[],son=new Map;let bt=0,zm=0;export const bekle=o=>{BEK.push(new WeakRef(o))};
const gor=o=>{let q=o;while(q.visible&&q.parent)q=q.parent;return q.visible&&q.isScene};
export function tik(dt){zm+=dt;if((bt-=dt)>0||!BEK.length)return;bt=.4;for(let i=BEK.length;i--;){const o=BEK[i].deref();if(!o){BEK.splice(i,1);continue}if(gor(o))o.traverse(q=>{if(q.material)dokular(q.material,t=>{if(Y.has(t)){son.set(t,zm);tam(t)}})})}for(const[t,z]of son)if(zm-z>AYAR.bekle){son.delete(t);kapat(t)}}
// kalabalık odaya girince: dışarıdaki şehir ekran belleğinden çıkar (çıkınca kendiliğinden geri yüklenir)
export function sehirBosalt(L,kalan){const kt=new Set,kg=new Set;for(const o of kalan)o?.traverse(q=>{if(q.geometry)kg.add(q.geometry);if(q.material)dokular(q.material,t=>kt.add(t))});const dt=new Set,dg=new Set;
  for(const o of L)o?.traverse(q=>{if(q.geometry&&!kg.has(q.geometry))dg.add(q.geometry);if(q.material)dokular(q.material,t=>{if(!kt.has(t)&&!t.isRenderTargetTexture)dt.add(t)});if(q.isInstancedMesh)q.dispose()});for(const g of dg)g.dispose();for(const t of dt)if(Y.has(t)){son.delete(t);kapat(t)}else if(t.image)t.dispose()}
