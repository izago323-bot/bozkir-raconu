// Alev'in gece mayosu: sahildeki Defne mayo gövdesi (klon) Alev iskeletine bağlanır.
// Diz köşesi UV lekeleri silinir; boyun yaka yaması yüz tenine çekilir.
import * as T from 'three';
import {makePerson} from './people.js';

const BORDO=new T.Color('#8a2230');
const OLCEK=4,MAX=1024;
let KAYNAK=null,DOKU=null,SKINB=null;

function kaynak(){
  if(KAYNAK)return KAYNAK;
  const rig=makePerson('defne',{body:'mayo:#8a2230'});
  rig.root.traverse(o=>{if(o.isSkinnedMesh&&/_body$/.test(o.name))KAYNAK=o});
  return KAYNAK;
}

function mayoMu(r,g,b){return r>68&&r>g+26&&r>b+16&&g<120&&b<110}
function mayoYakin(r,g,b){return r>78&&r>g+14&&r>b+8&&g<150&&b<135&&r-g>8}
function tenMi(r,g,b){return r>108&&r>g+4&&g>b-10&&r-b>8&&r+g+b>240}
function bosMu(r,g,b){return r+g+b<28}

function ciltOrnek(p,w,h,x,y,hedef){
  for(let rad=2;rad<18;rad++)for(let a=0;a<10;a++){
    const xx=Math.max(0,Math.min(w-1,x+Math.round(Math.cos(a*.63)*rad))),yy=Math.max(0,Math.min(h-1,y+Math.round(Math.sin(a*.63)*rad)));
    const i=(yy*w+xx)*4,r=p[i],g=p[i+1],b=p[i+2];
    if(!mayoYakin(r,g,b)&&!bosMu(r,g,b)&&r>120&&r>g&&g>b-4)return[r,g,b];
  }
  return hedef?hedef.slice(0,3):[214,168,146];
}

function haritaOku(map,olcek=1){
  const im=map?.image;if(!im||!im.width)return null;
  let w=im.width*olcek,h=im.height*olcek;
  const k=Math.min(1,MAX/Math.max(w,h,1));w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(im,0,0,w,h);
  return{c,g,w,h,d:g.getImageData(0,0,w,h)};
}

function tenOrtHarita(map,mat){
  const a=haritaOku(map,1);if(!a)return null;
  const p=a.d.data,w=a.w,h=a.h,cr=mat?.color;
  let r=0,g=0,b=0,n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,R=p[i],G=p[i+1],B=p[i+2];
    if(!tenMi(R,G,B))continue;
    const ust=y<h*.42,yan=x<w*.18||x>w*.82;
    if(!ust&&!yan&&y>h*.55)continue;
    r+=R;g+=G;b+=B;n++;
  }
  if(n<12){
    r=g=b=n=0;
    for(let i=0;i<p.length;i+=4){if(!tenMi(p[i],p[i+1],p[i+2]))continue;r+=p[i];g+=p[i+1];b+=p[i+2];n++}
  }
  if(!n)return null;
  const k=cr?[cr.r,cr.g,cr.b]:[1,1,1];
  return[r/n*k[0],g/n*k[1],b/n*k[2]];
}

function alevTenOrt(rig){
  let r=0,g=0,b=0,n=0;
  rig?.root?.traverse(o=>{
    if(!o.isMesh||!o.material?.map)return;
    if(!/(_skin)$/.test(o.name))return;
    const t=tenOrtHarita(o.material.map,o.material);if(!t)return;
    r+=t[0]*5;g+=t[1]*5;b+=t[2]*5;n+=5;
  });
  return n?[r/n,g/n,b/n]:[185,142,102];
}

function yumusat(m,w,h){
  const o=new Float32Array(m.length);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const k=y*w+x;let s=m[k]*4,c=4;
    for(const d of[-1,1,-w,w,-w-1,-w+1,w-1,w+1]){s+=m[k+d];c++}
    o[k]=s/c;
  }
  return o;
}

// Diz/bacak UV köşe lekelerini mayo tohumundan çıkar.
function dizKoseSil(is,w,h){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(!(x<w*.24||x>w*.76))continue;
    if(y<h*.62)continue;
    is[y*w+x]=0;
  }
}

function uvTara(geo,w,h,invertV){
  const xA=new Float32Array(w*h),yA=new Float32Array(w*h),zA=new Float32Array(w*h),cnt=new Float32Array(w*h);
  const neg=new Float32Array(w*h),pos=new Float32Array(w*h);
  if(!geo?.attributes?.uv||!geo.attributes.position||!geo.index)return{xA,yA,zA,cnt,neg,pos,invertV};
  const uv=geo.attributes.uv,posA=geo.attributes.position,idx=geo.index;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),n=new T.Vector3();
  const yOf=v=>Math.max(0,Math.min(h-1,Math.floor((invertV?1-v:v)*h)));
  for(let t=0;t<idx.count;t+=3){
    const ia=idx.getX(t),ib=idx.getX(t+1),ic=idx.getX(t+2);
    a.fromBufferAttribute(posA,ia);b.fromBufferAttribute(posA,ib);c.fromBufferAttribute(posA,ic);
    e1.subVectors(b,a);e2.subVectors(c,a);n.crossVectors(e1,e2);
    const buf=n.z<0?neg:pos;
    const ua=uv.getX(ia),va=uv.getY(ia),ub=uv.getX(ib),vb=uv.getY(ib),uc=uv.getX(ic),vc=uv.getY(ic);
    const steps=Math.max(2,Math.ceil(Math.max(Math.abs(ub-ua)*w,Math.abs(vb-va)*h,Math.abs(uc-ua)*w,Math.abs(vc-va)*h)));
    for(let i=0;i<=steps;i++)for(let j=0;j<=steps-i;j++){
      const s=i/steps,r=j/steps,q=1-s-r;
      const u=ua*q+ub*s+uc*r,v=va*q+vb*s+vc*r;
      const x=Math.max(0,Math.min(w-1,Math.floor(u*w))),y=yOf(v),k=y*w+x;
      buf[k]+=1;
      xA[k]+=a.x*q+b.x*s+c.x*r;yA[k]+=a.y*q+b.y*s+c.y*r;zA[k]+=a.z*q+b.z*s+c.z*r;cnt[k]+=1;
    }
  }
  return{xA,yA,zA,cnt,neg,pos,invertV};
}

function onBordo(p,w,h,yer){
  let r=0,g=0,b=0,n=0;
  for(let k=0;k<w*h;k++){
    if(!yer.cnt[k])continue;
    const Z=yer.zA[k]/yer.cnt[k],Y=yer.yA[k]/yer.cnt[k];
    if(Z<.85||Y<-.2||Y>1.45)continue;
    const i=k*4;if(!mayoMu(p[i],p[i+1],p[i+2]))continue;
    r+=p[i];g+=p[i+1];b+=p[i+2];n++;
  }
  if(n<8)return[113,12,20];
  return[Math.round(r/n),Math.round(g/n),Math.round(b/n)];
}

function hipYer(geo,w,h,ust){
  function kapla(Tara){
    let n=0;
    for(let y=ust;y<h;y++)for(let x=0;x<w;x++){
      const k=y*w+x;if(!Tara.cnt[k])continue;
      const Y=Tara.yA[k]/Tara.cnt[k],X=Tara.xA[k]/Tara.cnt[k];
      if(Y>=-.55&&Y<=2.05&&Math.abs(X)<=1.95)n++;
    }
    return n;
  }
  const t0=uvTara(geo,w,h,false),t1=uvTara(geo,w,h,true);
  return kapla(t1)>kapla(t0)?t1:t0;
}

function mayoDoku(src,rig,geo){
  if(DOKU)return DOKU;
  const im=src?.image;if(!im||!im.width)return src;
  const a=haritaOku(src,OLCEK);if(!a)return src;
  const {c,g,w,h}=a,p=a.d.data,is=new Uint8Array(w*h),ust=Math.floor(h*.58),S=OLCEK;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(mayoMu(p[i],p[i+1],p[i+2]))is[y*w+x]=1}
  dizKoseSil(is,w,h);
  // Üst üçgenleri biraz küçült; ince askılar kalsın.
  const kal=new Uint8Array(is);
  const ic=2*S,ken=[[3,0],[-3,0],[0,3],[0,-3],[5,0],[-5,0],[0,5],[0,-5]].map(([dx,dy])=>[dx*S,dy*S]);
  for(let y=ic;y<ust-ic;y++)for(let x=ic;x<w-ic;x++){
    const k=y*w+x;if(!is[k])continue;
    let n=0;for(let dy=-ic;dy<=ic;dy++)for(let dx=-ic;dx<=ic;dx++)n+=is[(y+dy)*w+x+dx];
    if(n<16*S*S*.55)continue;
    let kenar=0;for(const[dx,dy]of ken){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h||!is[yy*w+xx])kenar++}
    if(kenar>=2)kal[k]=0;
  }
  // Dantel deliklerini doldur (3× yumuşat) + dar smoothstep kenar.
  let mask=new Float32Array(w*h);
  for(let k=0;k<w*h;k++)mask[k]=kal[k]?1:0;
  mask=yumusat(mask,w,h);mask=yumusat(mask,w,h);mask=yumusat(mask,w,h);
  // Diz köşesine sızan soft maskeyi tekrar kes.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if((x<w*.24||x>w*.76)&&y>h*.62)mask[y*w+x]=0;
  }
  const hedef=alevTenOrt(rig);
  const hedefLum=(hedef[0]+hedef[1]+hedef[2])/3||1;
  const bordoK=1.48;
  const AA0=.22,AA1=.55;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=y*w+x,i=k*4,m=mask[k];
    if(is[k]&&!kal[k]&&y<ust){const[r,g0,b]=ciltOrnek(p,w,h,x,y,hedef);p[i]=r;p[i+1]=g0;p[i+2]=b}
    let u=0;
    if(m>AA0){
      if(m>=AA1)u=1;
      else{const t=(m-AA0)/(AA1-AA0);u=t*t*(3-2*t)}
    }
    const lum0=(p[i]*.3+p[i+1]*.5+p[i+2]*.2)||1,s0=Math.max(.92,Math.min(1.08,lum0/hedefLum));
    const sr=hedef[0]*s0,sg=hedef[1]*s0,sb=hedef[2]*s0;
    if(u<.02){
      if(!tenMi(p[i],p[i+1],p[i+2])&&!(is[k]&&!kal[k]))continue;
      p[i]=Math.max(0,Math.min(255,sr));
      p[i+1]=Math.max(0,Math.min(255,sg));
      p[i+2]=Math.max(0,Math.min(255,sb));
      continue;
    }
    // İçte opak bordo (dantel deliği ten göstermesin); kenarda dar smoothstep.
    const lum=(p[i]+p[i+1]+p[i+2])/3/140,t=Math.max(1.05,Math.min(1.22,lum*1.08));
    const br=Math.min(255,BORDO.r*255*bordoK*t+12),bg=Math.min(255,BORDO.g*255*bordoK*t+6),bb=Math.min(255,BORDO.b*255*bordoK*t+8);
    if(u>=.999){p[i]=br;p[i+1]=bg;p[i+2]=bb}
    else{p[i]=sr*(1-u)+br*u;p[i+1]=sg*(1-u)+bg*u;p[i+2]=sb*(1-u)+bb*u}
  }
  // Sırt: canlı kesimi koru. Kalça çizgisinin altına taşan kırmızıyı sil.
  if(geo){
    const yer=hipYer(geo,w,h,ust);
    const bordoMu=(r,g0,b)=>mayoMu(r,g0,b)||mayoYakin(r,g0,b);
    let merkezAlt=9;
    for(let y=ust;y<h;y++)for(let x=0;x<w;x++){
      const k=y*w+x;if(!yer.cnt[k])continue;
      const X=yer.xA[k]/yer.cnt[k],Y=yer.yA[k]/yer.cnt[k],Z=yer.zA[k]/yer.cnt[k];
      if(Z>=.42||Math.abs(X)>.38||Y<-.5||Y>1.2)continue;
      const i=k*4;if(!bordoMu(p[i],p[i+1],p[i+2]))continue;
      if(Y<merkezAlt)merkezAlt=Y;
    }
    if(merkezAlt>8)merkezAlt=-.02;
    // Yanlarda kalça kıvrımı yukarı çıkar; orta uç kalır.
    const altSinir=(X,Y)=>{
      const yan=Math.max(0,Math.abs(X)-.22);
      return merkezAlt-.01+yan*.42;
    };
    for(let y=ust;y<h;y++)for(let x=0;x<w;x++){
      const k=y*w+x;if(!yer.cnt[k])continue;
      const X=yer.xA[k]/yer.cnt[k],Y=yer.yA[k]/yer.cnt[k],Z=yer.zA[k]/yer.cnt[k];
      if(Z>=.48||Y>1.35||Math.abs(X)>1.85)continue;
      const i=k*4;if(!bordoMu(p[i],p[i+1],p[i+2]))continue;
      if(Y>=altSinir(X,Y))continue;
      const [sr,sg,sb]=ciltOrnek(p,w,h,x,y,hedef);
      p[i]=sr;p[i+1]=sg;p[i+2]=sb;p[i+3]=255;
    }
  }
  g.putImageData(a.d,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=src.colorSpace||T.SRGBColorSpace;t.flipY=src.flipY;t.needsUpdate=true;t.anisotropy=src.anisotropy||4;
  t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;return DOKU=t;
}

function dus(v,a,b){const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}

function gogus(geo,sk){
  const p=geo.attributes.position,n=geo.attributes.normal,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight;
  const hips=(()=>{const i=sk.skeleton.bones.findIndex(b=>/Hips$/.test(b.name.replace(/_\d+$/,'')));if(i<0)return new T.Vector3();return new T.Vector3().setFromMatrixPosition(sk.skeleton.boneInverses[i].clone().invert()).applyMatrix4(sk.bindMatrix.clone().invert())})();
  const kol=(i)=>{let w=0;for(let k=0;k<4;k++){const nm=sk.skeleton.bones[si.getComponent(i,k)]?.name||'';if(/Arm|Hand/.test(nm))w+=sw.getComponent(i,k)}return w};
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y<3.45||y>5.15||Math.abs(x)>1.35||z<hips.z+.05||kol(i)>.3)continue;
    const fy=dus(y,3.45,3.9)*(1-dus(y,4.75,5.15)),fx=1-dus(Math.abs(x),.7,1.35),fz=dus(z,hips.z+.05,hips.z+.4),k=fy*fx*fz;if(k<.03)continue;
    const lobe=Math.exp(-((Math.abs(x)-.38)**2)/.2),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),L=Math.hypot(nx,ny,nz)||1,o=.09*k*(.55+.45*lobe);
    p.setXYZ(i,x+nx/L*o+Math.sign(x||1)*.022*k*lobe,y+ny/L*o*.3,z+Math.max(nz/L,.22)*o);
  }
  p.needsUpdate=true;geo.computeVertexNormals();
}

function skinbTenCek(map,ten){
  if(SKINB)return SKINB;
  const a=haritaOku(map,3);if(!a)return map;
  const {c,g,w,h}=a,p=a.d.data;
  const hedefLum=(ten[0]+ten[1]+ten[2])/3||1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    if(bosMu(p[i],p[i+1],p[i+2]))continue;
    const lum=(p[i]*.3+p[i+1]*.5+p[i+2]*.2)||1;
    const s=Math.max(.96,Math.min(1.04,lum/hedefLum));
    p[i]=Math.max(0,Math.min(255,ten[0]*s));
    p[i+1]=Math.max(0,Math.min(255,ten[1]*s));
    p[i+2]=Math.max(0,Math.min(255,ten[2]*s));
  }
  g.putImageData(a.d,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=map.colorSpace||T.SRGBColorSpace;t.flipY=map.flipY;t.needsUpdate=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=map.anisotropy||4;
  return SKINB=t;
}

export function mayoGiy(rig){
  if(!rig||rig.mayo)return rig?.mayo;
  const src=kaynak();if(!src)return null;
  let body=null,bacak=null;const skinb=[],skins=[],eski=[];
  rig.root.traverse(o=>{
    if(!o.isMesh)return;
    if(o.isSkinnedMesh&&/_body$/.test(o.name))body=o;
    if(o.isSkinnedMesh&&/_bacak$/.test(o.name))bacak=o;
    if(/_skinb$/.test(o.name))skinb.push(o);
    if(/_skin$/.test(o.name))skins.push(o);
    if(o.name==='alev_mayo'||o.name==='alev_mayo_kabuk')eski.push(o);
  });
  for(const o of eski){o.removeFromParent();o.geometry?.dispose()}
  if(!body)return null;

  const geo=src.geometry.clone();
  gogus(geo,body);
  const faceMat=skins[0]?.material;
  const mat=src.material.clone();
  mat.map=mayoDoku(src.material.map,rig,geo);
  mat.color.setRGB(1,1,1);
  if(faceMat){mat.roughness=faceMat.roughness??.6;mat.metalness=faceMat.metalness??0}
  mat.needsUpdate=true;
  const mesh=new T.SkinnedMesh(geo,mat);
  mesh.name='alev_mayo';mesh.bind(body.skeleton,body.bindMatrix);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
  body.parent.add(mesh);mesh.position.copy(body.position);mesh.quaternion.copy(body.quaternion);mesh.scale.copy(body.scale);
  body.visible=false;if(bacak)bacak.visible=false;

  const ten=alevTenOrt(rig);
  for(const o of skinb){
    if(!o.material)continue;
    if(!o.userData._mayoMat){
      o.userData._mayoMat=o.material;
      o.material=o.material.clone();
      o.userData._mayoMap=o.material.map;
    }
    if(o.material.map)o.material.map=skinbTenCek(o.userData._mayoMap||o.material.map,ten);
    o.material.color.setRGB(1,1,1);
    if(faceMat){o.material.roughness=faceMat.roughness??.6;o.material.metalness=faceMat.metalness??0}
    o.material.needsUpdate=true;o.visible=true;
  }

  rig.mayo={mesh,body,bacak,skinb,skins};return rig.mayo;
}

export function mayoCikar(rig){
  const m=rig?.mayo;if(!m)return;
  m.mesh.removeFromParent();m.mesh.geometry?.dispose();
  if(m.body)m.body.visible=true;if(m.bacak)m.bacak.visible=true;
  if(m.skinb)for(const o of m.skinb){
    if(o.userData._mayoMat){o.material=o.userData._mayoMat;delete o.userData._mayoMat;delete o.userData._mayoMap}
    o.visible=true;
  }
  rig.mayo=null;
}

export function alevKiyafet(rig,kip){return kip==='bikini'?mayoGiy(rig):(mayoCikar(rig),null)}
export function mayoVar(rig){return!!rig?.mayo}
