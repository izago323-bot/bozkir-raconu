// Alev'in gece mayosu: sahildeki Defne gövdesindeki bordo bikini, Alev'in iskeletine bağlanır.
// Ev kıyafeti gizlenir; mayo çıkınca eski gövde yeniden görünür. Üst biraz küçülür, göğüs yalnız mayodayken hafifçe dolar.
import * as T from 'three';
import {makePerson} from './people.js';

const BORDO=new T.Color('#8a2230');
const OLCEK=4;
let KAYNAK=null;

function kaynak(){
  if(KAYNAK)return KAYNAK;
  const rig=makePerson('defne',{body:'mayo:#8a2230'});
  rig.root.traverse(o=>{if(o.isSkinnedMesh&&/_body$/.test(o.name))KAYNAK=o});
  return KAYNAK;
}

function mayoMu(r,g,b){return r>68&&r>g+26&&r>b+16&&g<120&&b<110}
function tenMi(r,g,b){return r>108&&r>g+4&&g>b-10&&r-b>8&&r+g+b>240}

function ciltOrnek(p,w,h,x,y){
  for(let rad=2;rad<18;rad++)for(let a=0;a<10;a++){
    const xx=Math.max(0,Math.min(w-1,x+Math.round(Math.cos(a*0.63)*rad))),yy=Math.max(0,Math.min(h-1,y+Math.round(Math.sin(a*0.63)*rad)));
    const i=(yy*w+xx)*4,r=p[i],g=p[i+1],b=p[i+2];
    if(!mayoMu(r,g,b)&&r>120&&r>g&&g>b-4)return[r,g,b];
  }
  return[214,168,146];
}

function haritaOku(map,olcek=1){
  const im=map?.image;if(!im||!im.width)return null;
  const w=im.width*olcek,h=im.height*olcek;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(im,0,0,w,h);
  return{c,g,w,h,d:g.getImageData(0,0,w,h),flipY:!!map.flipY,renk:map};
}

function tenOrtHarita(map,mat){
  const a=haritaOku(map,1);if(!a)return null;
  const p=a.d.data,w=a.w,h=a.h,cr=mat?.color;
  let r=0,g=0,b=0,n=0;
  // Yüz / boyun üst bant + el kenarları: ev dokusunda ten piksellerini topla.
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
  const k=cr? [cr.r,cr.g,cr.b]:[1,1,1];
  return[r/n*k[0],g/n*k[1],b/n*k[2]];
}

function alevTenOrt(rig){
  let r=0,g=0,b=0,n=0;
  rig?.root?.traverse(o=>{
    if(!o.isMesh||!o.material?.map)return;
    if(!/(_skin|_skinb|_body|_bacak)$/.test(o.name))return;
    const t=tenOrtHarita(o.material.map,o.material);if(!t)return;
    const w=/_skin$/.test(o.name)?5:/_skinb$/.test(o.name)?4:1;
    r+=t[0]*w;g+=t[1]*w;b+=t[2]*w;n+=w;
  });
  return n?[r/n,g/n,b/n]:null;
}

function mayoTenOrt(p,w,h,is){
  let r=0,g=0,b=0,n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=y*w+x;if(is[k])continue;
    const i=k*4;if(!tenMi(p[i],p[i+1],p[i+2]))continue;
    r+=p[i];g+=p[i+1];b+=p[i+2];n++;
  }
  return n?[r/n,g/n,b/n]:[214,168,146];
}

function yumusat(m,w,h){
  const o=m.slice();
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const k=y*w+x;let s=m[k]*4,c=4;
    for(const d of[-1,1,-w,w,-w-1,-w+1,w-1,w+1]){s+=m[k+d];c++}
    o[k]=s/c;
  }
  return o;
}

function mayoDoku(src,rig){
  const im=src?.image;if(!im||!im.width)return src;
  const a=haritaOku(src,OLCEK);if(!a)return src;
  const {c,g,w,h}=a,p=a.d.data,is=new Uint8Array(w*h),ust=Math.floor(h*0.58),S=OLCEK;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(mayoMu(p[i],p[i+1],p[i+2]))is[y*w+x]=1}
  // Üst üçgenleri biraz küçült; ince askılar kalsın.
  const kal=new Uint8Array(is);
  const ic=2*S,ken=[[3,0],[-3,0],[0,3],[0,-3],[5,0],[-5,0],[0,5],[0,-5]].map(([dx,dy])=>[dx*S,dy*S]);
  for(let y=ic;y<ust-ic;y++)for(let x=ic;x<w-ic;x++){
    const k=y*w+x;if(!is[k])continue;
    let n=0;for(let dy=-ic;dy<=ic;dy++)for(let dx=-ic;dx<=ic;dx++)n+=is[(y+dy)*w+x+dx];
    if(n<16*S*S*.55)continue; // askı
    let kenar=0;for(const[dx,dy]of ken){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h||!is[yy*w+xx])kenar++}
    if(kenar>=2)kal[k]=0;
  }
  let mask=new Float32Array(w*h);
  for(let k=0;k<w*h;k++)mask[k]=kal[k]?1:0;
  mask=yumusat(mask,w,h);mask=yumusat(mask,w,h);mask=yumusat(mask,w,h);
  const hedef=alevTenOrt(rig)||[185,142,102];
  const hedefLum=(hedef[0]+hedef[1]+hedef[2])/3||1;
  const bordoK=1.42;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=y*w+x,i=k*4,m=mask[k];
    if(is[k]&&!kal[k]&&y<ust){const[r,g0,b]=ciltOrnek(p,w,h,x,y);p[i]=r;p[i+1]=g0;p[i+2]=b}
    if(!m||m<=.03){
      if(!tenMi(p[i],p[i+1],p[i+2])&&!(is[k]&&!kal[k]))continue;
      const lum=(p[i]*.3+p[i+1]*.5+p[i+2]*.2)||1,s=lum/hedefLum;
      const nr=hedef[0]*s,ng=hedef[1]*s,nb=hedef[2]*s,u=.88;
      p[i]=Math.max(0,Math.min(255,p[i]*(1-u)+nr*u));
      p[i+1]=Math.max(0,Math.min(255,p[i+1]*(1-u)+ng*u));
      p[i+2]=Math.max(0,Math.min(255,p[i+2]*(1-u)+nb*u));
      continue;
    }
    const lum=(p[i]+p[i+1]+p[i+2])/3/140,t=Math.max(1.02,Math.min(1.28,lum*1.12));
    const br=Math.min(255,BORDO.r*255*bordoK*t+10),bg=Math.min(255,BORDO.g*255*bordoK*t+6),bb=Math.min(255,BORDO.b*255*bordoK*t+8);
    const u=Math.min(1,m);
    const sr=p[i],sg=p[i+1],sb=p[i+2];
    p[i]=sr*(1-u)+br*u;p[i+1]=sg*(1-u)+bg*u;p[i+2]=sb*(1-u)+bb*u;
  }
  g.putImageData(a.d,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=src.colorSpace||T.SRGBColorSpace;t.flipY=src.flipY;t.needsUpdate=true;t.anisotropy=src.anisotropy||4;
  t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;return t;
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

export function mayoGiy(rig){
  if(!rig||rig.mayo)return rig?.mayo;
  const src=kaynak();if(!src)return null;
  let body=null,bacak=null;
  rig.root.traverse(o=>{if(!o.isSkinnedMesh)return;if(/_body$/.test(o.name))body=o;if(/_bacak$/.test(o.name))bacak=o});
  if(!body)return null;
  const geo=src.geometry.clone();
  gogus(geo,body);
  const mat=src.material.clone();mat.map=mayoDoku(src.material.map,rig);mat.needsUpdate=true;
  const mesh=new T.SkinnedMesh(geo,mat);
  mesh.name='alev_mayo';mesh.bind(body.skeleton,body.bindMatrix);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
  body.parent.add(mesh);mesh.position.copy(body.position);mesh.quaternion.copy(body.quaternion);mesh.scale.copy(body.scale);
  body.visible=false;if(bacak)bacak.visible=false;
  rig.mayo={mesh,body,bacak};return rig.mayo;
}

export function mayoCikar(rig){
  const m=rig?.mayo;if(!m)return;
  m.mesh.removeFromParent();m.mesh.geometry?.dispose();
  if(m.body)m.body.visible=true;if(m.bacak)m.bacak.visible=true;
  rig.mayo=null;
}

export function alevKiyafet(rig,kip){return kip==='bikini'?mayoGiy(rig):(mayoCikar(rig),null)}
export function mayoVar(rig){return!!rig?.mayo}
