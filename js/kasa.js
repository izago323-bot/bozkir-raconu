// Binek araç kasaları: tek parça kavisli yan yüzey, kaput, tavan, cam lastikleri, farlar, tamponlar
import * as T from 'three';import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';import {clamp,lerp,sm} from './util.js';
const BK='#141416',CH='#c9ccd0',RB='#0c0c0d';
const col=(g,c)=>{const C=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const ni=g=>{const h=g.index?g.toNonIndexed():g;if(!h.attributes.uv)h.setAttribute('uv',new T.BufferAttribute(new Float32Array(h.attributes.position.count*2),2));for(const k of Object.keys(h.attributes))if(!['position','normal','uv','color'].includes(k))h.deleteAttribute(k);return h};
// i,j ızgarası: yumuşak normal + hücre seçme; ref: iç nokta (yüz yönü ona göre döner)
function grid(nu,nv,fn,ref){const P=new Float32Array(nu*nv*3);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)P.set(fn(i,j),(i*nv+j)*3);
  const tri=(i,j,f)=>{const a=i*nv+j,b=a+nv,c=b+1,d=a+1;return f?[a,c,b,a,d,c]:[a,b,c,a,c,d]},V=k=>new T.Vector3(P[k*3],P[k*3+1],P[k*3+2]);let s=0;const R=new T.Vector3(...ref);
  for(let i=0;i<nu-1;i++)for(let j=0;j<nv-1;j++){const t=tri(i,j),A=V(t[0]),B=V(t[1]),C=V(t[2]);s+=B.clone().sub(A).cross(C.clone().sub(A)).dot(A.sub(R))}
  const f=s<0,all=[];for(let i=0;i<nu-1;i++)for(let j=0;j<nv-1;j++)all.push(...tri(i,j,f));const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(all);g.computeVertexNormals();
  return{pick(q){const ix=[];for(let i=0;i<nu-1;i++)for(let j=0;j<nv-1;j++)if(!q||q(i,j))ix.push(...tri(i,j,f));const h=g.clone();h.setIndex(ix);return ni(h)}}}
// iki eş noktalı halka arası şerit; noktalar 3B
const strip=(A,B,ref,shut=true)=>grid(A.length+(shut?1:0),2,(i,j)=>(j?B:A)[i%A.length],ref).pick();
const box=(w,h,d,x,y,z,c)=>ni(col(new T.BoxGeometry(w,h,d).translate(x,y,z),c));
const rnd=(w,h,d,c,r=.02,b=.008,s=1)=>{if(Math.min(w,h)<.014)return box(w,h,d,0,0,0,c);const S=new T.Shape(),a=w/2-b,e=h/2-b;r=Math.min(r,a,e);S.moveTo(-a+r,-e);S.lineTo(a-r,-e);S.quadraticCurveTo(a,-e,a,-e+r);S.lineTo(a,e-r);S.quadraticCurveTo(a,e,a-r,e);S.lineTo(-a+r,e);S.quadraticCurveTo(-a,e,-a,e-r);S.lineTo(-a,-e+r);S.quadraticCurveTo(-a,-e,-a+r,-e);return ni(toCreasedNormals(ni(col(new T.ExtrudeGeometry(S,{depth:Math.max(.001,d-b*2),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:s,curveSegments:2}).translate(0,0,b-d/2),c)),.8))};
// ortası boş çerçeve (z ileri)
const frame=(w,h,t,d,c,r=.02)=>{const mk=(S,w,h,r)=>{const a=w/2,e=h/2;r=Math.min(r,a,e);S.moveTo(-a+r,-e);S.lineTo(a-r,-e);S.quadraticCurveTo(a,-e,a,-e+r);S.lineTo(a,e-r);S.quadraticCurveTo(a,e,a-r,e);S.lineTo(-a+r,e);S.quadraticCurveTo(-a,e,-a,e-r);S.lineTo(-a,-e+r);S.quadraticCurveTo(-a,-e,-a+r,-e);return S};const S=mk(new T.Shape,w,h,r);S.holes.push(mk(new T.Path,w-t*2,h-t*2,Math.max(.002,r-t)));return ni(col(new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:false,curveSegments:4}).translate(0,0,-d/2),c))};
const disc=(r,l,c,s=16,r2=r)=>ni(col(new T.CylinderGeometry(r,r2,l,s).rotateX(Math.PI/2),c));
const tor=(r,t,c,s=22)=>ni(col(new T.TorusGeometry(r,t,5,s),c));
const cap=(r,d,c='#fff',s=18)=>ni(col(new T.SphereGeometry(1,s,4,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2).scale(r,r,d),c));
const rod=(a,b,r,c,n=7)=>{a=new T.Vector3(...a);b=new T.Vector3(...b);const d=b.clone().sub(a),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return ni(col(g,c))};
// dişli far/lamba camı
const lens=(w,h,rib=10,bul=.012,c='#fff')=>{const n=rib*3+1;return col(grid(n,5,(i,j)=>{const u=i/(n-1)*2-1,v=j/2-1;return[u*w/2,v*h/2,bul*(1-u*u*u*u)*(1-v*v*v*v)+.0035*Math.abs(Math.sin(i/3*Math.PI))]},[0,0,-1]).pick(),c)};
const mid2=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
// dışbükey çokgeni d kadar içeri al
const inset=(p,d)=>{const n=p.length;let A=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const s=A>0?1:-1,L=p.map((a,i)=>{const b=p[(i+1)%n],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[a[0]-y/l*d*s,a[1]+x/l*d*s,x/l,y/l]});return p.map((_,i)=>{const a=L[(i+n-1)%n],b=L[i],k=a[2]*b[3]-a[3]*b[2],t=((b[0]-a[0])*b[3]-(b[1]-a[1])*b[2])/k;return[a[0]+a[2]*t,a[1]+a[3]*t]})};
// köşeleri yuvarlat; kenar başına e ara nokta
const round=(p,r,n=4,e=3)=>{const o=[],N=p.length;for(let i=0;i<N;i++){const a=p[(i+N-1)%N],b=p[i],c=p[(i+1)%N],la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),q=Math.min(r,la*.45,lc*.45),A=[b[0]+(a[0]-b[0])*q/la,b[1]+(a[1]-b[1])*q/la],C=[b[0]+(c[0]-b[0])*q/lc,b[1]+(c[1]-b[1])*q/lc];for(let j=0;j<=n;j++){const t=j/n,u=1-t;o.push([u*u*A[0]+2*u*t*b[0]+t*t*C[0],u*u*A[1]+2*u*t*b[1]+t*t*C[1]])}
  const ln=Math.hypot(c[0]-b[0],c[1]-b[1]),dd=p[(i+2)%N],lq=Math.min(r,ln*.45,Math.hypot(dd[0]-c[0],dd[1]-c[1])*.45),E=[c[0]+(b[0]-c[0])*lq/ln,c[1]+(b[1]-c[1])*lq/ln];for(let j=1;j<=e;j++)o.push([lerp(C[0],E[0],j/(e+1)),lerp(C[1],E[1],j/(e+1))])}return o};

export const EK={};
// Model ayrıntıları. ön/arka köşe derinliği D, dolgunluk n
export const M={
  uno:{Df:.24,Db:.13,n:4.4,yc:.15,krom:0,bump:'plastik',izg:'uno',rl:'dik',mould:[.33,.07]},
  sahin:{Df:.2,Db:.2,n:4.6,yc:.1,krom:1,bump:'krom',izg:'genis',rl:'yatay',mould:[.36,.035]},
  toros:{Df:.26,Db:.12,n:3.8,yc:.17,krom:1,bump:'ince',izg:'yatay',rl:'kare',mould:[.4,.022]},
  dogan:{Df:.2,Db:.2,n:4.6,yc:.1,krom:0,bump:'boya',izg:'spor',rl:'yatay',mould:[.33,.05],lamp:'rect',spo:1}};
// modern lüks kasalar: cift = ikili dik ızgara, saray = geniş yatay çıtalı, spor2 = alçak hava ağızlı
M.bavyera={Df:.34,Db:.24,n:3.2,yc:.12,krom:0,bump:'modern',izg:'cift',lamp:'led',rl:'led',mould:[.1,.012],spo:1};M.makam={Df:.2,Db:.16,n:4.6,yc:.12,krom:1,bump:'modern',izg:'saray',lamp:'rect',rl:'dik',mould:[.2,.085]};
M.cip={Df:.26,Db:.16,n:4,yc:.14,krom:0,bump:'modern',izg:'cift',lamp:'led',rl:'led',mould:[.12,.06]};M.togan={Df:.24,Db:.18,n:3.8,yc:.13,krom:0,bump:'modern',izg:'elek',lamp:'led',rl:'led',mould:[.1,.09]};M.poyraz={Df:.42,Db:.32,n:2.8,yc:.1,krom:0,bump:'modern',izg:'spor2',lamp:'led',rl:'led',mould:[.09,.012],spo:1};
M.kartal={...M.sahin,Db:.12,rl:'dik'};M.taksi=M.sahin;M.polis={...M.sahin,krom:0,bump:'plastik',bar:1};

export function kasa(k,s,o){
  const m=M[k]||M.sahin,{gl,ar,f,b,sill,dz0,dz1,hx}=o,[A1,A2,A3,A4]=s.cab,wm=s.W/2,r=.02,lamp=m.lamp||s.lamp,trimC=m.krom?CH:BK;
  const paint=[],dP=[],dT=[],dG=[],glass=[],T0=[],lf=[],lr=[],sg=[[],[]];
  const nose=s.top[1][1],cow=s.top[2],tz=s.top[3],tail=s.top[4][1];
  const Ht=z=>z>cow[0]?lerp(cow[1],nose,(z-cow[0])/(f-cow[0]))+.014*Math.sin(clamp((z-cow[0])/(f-cow[0]))*Math.PI):z>tz[0]?lerp(tz[1],cow[1],(z-tz[0])/(cow[0]-tz[0])):lerp(tz[1],tail,(tz[0]-z)/(tz[0]-b||1));
  // gövde boyası: alt tarafta toz ve gölge
  const shade=g=>{const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i);let t=sm(gl-.02,gl+.36,y);for(const w of s.wb){const q=Math.hypot(z-w,y-s.wr);t*=lerp(.72,1,sm(ar-.02,ar+.14,q))}a.set([lerp(.44,1,t),lerp(.39,1,t),lerp(.32,1,t)],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
  const P=g=>{paint.push(shade(g))};
  // plan hattı durakları
  const En=[[f,m.Df,1],[b,m.Db,-1]];
  const stE=(x,e)=>{const[z0,D,d]=En[e],a=Math.min(1,Math.abs(x)/wm),q=Math.pow(1-Math.pow(a,m.n),1/m.n),nx=Math.pow(a,m.n-1)/wm,nz=Math.pow(q,m.n-1)/D,l=Math.hypot(nx,nz)||1;return{x,z:z0-d*D+d*D*q,nx:Math.sign(x)*nx/l,nz:d*nz/l}};
  const stS=(z,sd)=>z>f-m.Df?stE(sd*wm*Math.pow(1-Math.pow((z-f+m.Df)/m.Df,m.n),1/m.n),0):z<b+m.Db?stE(sd*wm*Math.pow(1-Math.pow((b+m.Db-z)/m.Db,m.n),1/m.n),1):{x:sd*wm,z,nx:sd,nz:0};
  const din=(q,y,top)=>{const t=(y-gl)/(top-gl),e=q.nz*q.nz,yc=top-m.yc;let d=lerp(.042*(1-sm(0,.42,t))+.015*sm(.5,1,t),.018*(1-sm(0,.4,t))+.03*sm(.5,1,t),e);d-=(1-e)*.008*Math.max(0,1-Math.abs(y-yc)/.045);
    if(e<.4)for(const w of s.wb){const ro=Math.hypot(q.z-w,y-s.wr);d-=.016*Math.exp(-(((ro-ar)/.045)**2))}return d};
  const topOf=q=>{const e=q.nz*q.nz;return Ht(q.z-q.nz*(lerp(.015,.03,e)+r))};
  const wP=(q,y,off=0)=>{const d=din(q,y,topOf(q))-off;return[q.x-q.nx*d,y,q.z-q.nz*d]};
  const As=[1,.994,.98,.955,.92,.87,.8,.7,.55,.36,.18,0];
  const zs=[b+m.Db,f-m.Df,dz0,dz1,A1[0]-.03,A4[0]+.03,cow[0],tz[0]];for(const w of s.wb){const x0=Math.sqrt(ar*ar-(s.wr-gl)**2);for(let i=0;i<=14;i++)zs.push(w-Math.cos(i/14*Math.PI)*x0)}
  let Z=[...new Set(zs.filter(z=>z>=b+m.Db-1e-6&&z<=f-m.Df+1e-6).map(z=>+z.toFixed(4)))].sort((a,c)=>a-c);Z=Z.filter((z,i)=>!i||z-Z[i-1]>.006||[dz0,dz1].some(q=>Math.abs(q-z)<1e-3));{const q=[Z[0]];for(let i=1;i<Z.length;i++){const n=Math.ceil((Z[i]-Z[i-1])/.16);for(let j=1;j<=n;j++)q.push(lerp(Z[i-1],Z[i],j/n))}Z=q}
  const yb=q=>{let y=gl;if(Math.abs(q.nz)<.5)for(const w of s.wb){const d=ar*ar-(q.z-w)**2;if(d>0){const h=s.wr+Math.sqrt(d);if(Math.abs(q.z-w)<=Math.sqrt(ar*ar-(s.wr-gl)**2)+1e-4)y=Math.max(y,h)}}return y};
  const rows=top=>{const yc=top-m.yc,h=top-r;return[gl,sill,gl+.13,lerp(gl+.13,yc-.045,.35),lerp(gl+.13,yc-.045,.7),yc-.045,yc,yc+.045,h-.012,h,h+r*.5,h+r*.866,top]};
  for(const sd of[1,-1]){const S=[...As.slice().reverse().map(a=>stE(sd*a*wm,1)),...Z.slice(1,-1).map(z=>stS(z,sd)),...As.map(a=>stE(sd*a*wm,0))],nr=13;
    const G=grid(S.length,nr,(i,j)=>{const q=S[i],top=topOf(q),R=rows(top),y=Math.max(yb(q),R[j]),p=wP(q,Math.min(y,top-r));if(j>9){const c=[0,.134,.5,1][j-9]*r;p[0]-=q.nx*c;p[2]-=q.nz*c;p[1]=y}return p},[0,.6,sd*0]);
    const inD=(i,j)=>sd>0&&j>=1&&S[i].z>=dz1-1e-3&&S[i+1].z<=dz0+1e-3&&Math.abs(S[i].nz)<.01;P(G.pick((i,j)=>!inD(i,j)));if(sd>0)dP.push(shade(G.pick(inD)));
    // çamurluk ağzı: içe dönen dudak
    for(const w of s.wb){const c=S.filter(q=>Math.abs(q.nz)<.5&&yb(q)>gl+.001),e=c.filter(q=>Math.abs(q.z-w)<ar+.01).map(q=>wP(q,yb(q)));P(strip(e,e.map(p=>[p[0]-sd*.06,p[1],p[2]]),[sd*wm,9,w],false))}
    if(sd>0){const ys=[sill,lerp(sill,s.belt,.3),lerp(sill,s.belt,.6),s.belt-m.yc,topOf(stS(0,1))-.01];for(const[z,rf]of[[dz0,-1],[dz1,1]]){const e=ys.map(y=>wP(stS(z,1),y));dP.push(shade(strip(e,e.map(p=>[p[0]-.055,p[1],p[2]]),[wm-.03,.6,z+rf],false)));T0.push(col(strip(e.map(p=>[p[0]-.004,p[1],p[2]]),e.map(p=>[p[0]-.075,p[1],p[2]]),[wm-.03,.6,z-rf],false),'#1b1b1d'))}
      const e=[dz1,lerp(dz1,dz0,.5),dz0].map(z=>wP(stS(z,1),sill));dP.push(shade(strip(e,e.map(p=>[p[0]-.055,p[1],p[2]]),[wm,9,0],false)));T0.push(col(strip(e,e.map(p=>[p[0]-.09,p[1],p[2]]),[wm,-9,0],false),'#26262a'))}}
  // kaput ve bagaj yüzeyi: kenarları yan yüzeyle aynı noktalarda
  const deck=(e,zc)=>{const Zs=(e?Z.filter(z=>z<=zc+1e-3).reverse():Z.filter(z=>z>=zc-1e-3)),z1=e?b+m.Db:f-m.Df;let V=Zs.map(z=>clamp((z-zc)/(z1-zc)));if(V.length<4||e&&zc<z1+.05)V=[0,.25,.5,.75,1];V[0]=0;V[V.length-1]=1;const U=[...As.map(a=>-a),...As.slice(0,-1).reverse()];
    const at=(x,v,o=0)=>{const q=stE(x,e),d=lerp(.015,.03,q.nz*q.nz)+r,X=q.x-q.nx*d,zE=q.z-q.nz*d,z0=e?Math.max(zc,zE+.001):Math.min(zc,zE-.001),z=lerp(z0,zE,v),u=Math.abs(X)/wm;let y=Ht(z)+.026*(1-u*u)*(1-v*v*v);if(!e)y+=(m.krom?.007:.004)*sm(.62,.54,u)*(1-v**6);return[X,y+o,z]};
    P(grid(U.length,V.length,(i,j)=>at(U[i]*wm,V[j]),[0,-5,0]).pick());return at};
  const kp0=paint.length,hood=deck(0,A1[0]-.03),kp1=paint.length,boot=deck(1,A4[0]+.03);
  // panel aralığı: yüzey üstünde koyu ince şerit
  const seam=(pts,w=.008,c=RB)=>{const V=pts.map(p=>new T.Vector3(...p[0])),N=pts.map(p=>new T.Vector3(...p[1])),A=[],B=[];for(let i=0;i<V.length;i++){const t=V[Math.min(i+1,V.length-1)].clone().sub(V[Math.max(0,i-1)]).normalize(),x=t.cross(N[i]).normalize().multiplyScalar(w/2),p=V[i].clone().addScaledVector(N[i],.0022);A.push(p.clone().add(x).toArray());B.push(p.sub(x).toArray())}const c0=V[0].clone().sub(N[0]);return col(strip(A,B,c0.toArray(),false),c)};
  const wS=(q,y)=>[wP(q,y),[q.nx,0,q.nz]],vert=(z,sd,y0,y1,w)=>seam([0,.15,.3,.45,.6,.72,.8,.88,1].map(t=>wS(stS(z,sd),lerp(y0,y1,t))),w),hor=(y,z0,z1,sd,w,n=10)=>seam(Array.from({length:n+1},(_,i)=>wS(stS(lerp(z0,z1,i/n),sd),y)),w);
  const up=[0,1,0],hS=(at,x,v)=>[at(x,v),up];
  for(const sd of[-1,1]){const L=sd>0?dT:T0,tp=z=>topOf(stS(z,sd))-r*.6;
    if(sd<0){T0.push(vert(dz0,sd,sill,tp(dz0)),vert(dz1,sd,sill,tp(dz1)),hor(sill,dz1,dz0,sd))}
    {const z2=s.wb[1]+ar+.05;if(k=='uno'){// arka kapı: alt kenarı çamurluk ağzını dolanır
      const ro=ar+.045,zd=-1.13,w=s.wb[1],a0=Math.asin(clamp((sill-s.wr)/ro,-1,1)),a1=Math.acos(clamp((zd-w)/ro,-1,1)),L=[];for(let i=0;i<=8;i++){const a=lerp(a0,a1,i/8);L.push(wS(stS(w+Math.cos(a)*ro,sd),s.wr+Math.sin(a)*ro))}const y1=L[8][0][1];for(let i=1;i<=6;i++)L.push(wS(stS(zd,sd),lerp(y1,tp(zd),i/6)));T0.push(seam(L),hor(sill,w+Math.cos(a0)*ro,dz1,sd))}
      else if(z2<dz1-.2)T0.push(vert(z2,sd,Math.max(sill,yb(stS(z2,sd))+.01),tp(z2)),hor(sill,z2,dz1,sd))}
    // kaput kenarı ve ön çamurluk birleşimi
    T0.push(seam([0,.2,.4,.6,.8,.93].map(v=>hS(hood,sd*wm*.84,v))));
    if(k!='uno'&&!s.wag)T0.push(seam([0,.25,.5,.75,.97].map(v=>hS(boot,sd*wm*.85,v))));
    // kabin içi yan döşeme (dış sac tek yüzlü)
    {const z0=dz1+.06,z1=A4[0]-.02;T0.push(col(grid(6,2,(i,j)=>[sd*(wm-.072),j?s.belt+.012:gl+.05,lerp(z0,z1,i/5)],[sd*9,.6,-.5]).pick(),o.IC[3]))}
    // kapı kolu: çukur + çubuk; kilit göbeği
    const hy=s.belt-.115,dh=(z,A)=>{const q=stS(z,sd),p=wP(q,hy);A.push(rnd(.15,.045,.012,'#0a0a0b',.015,.003).rotateY(sd*Math.PI/2).translate(p[0],hy,z),rnd(.125,.022,.018,trimC,.01,.005).rotateY(sd*Math.PI/2).translate(p[0]+sd*.016,hy+.006,z),disc(.009,.008,CH,10).rotateY(Math.PI/2).translate(p[0]+sd*.004,hy-.036,z-.035))};dh(dz1+.13,L);if(s.pil.length>2){const z2=k=='uno'?-1.13:s.wb[1]+ar+.05;dh(z2+.12,T0)}
    // yan çıta + marşpiyel
    const[mh,mw]=m.mould,run=(z0,z1,A,y,h,d,c)=>{const n=6,sec=[[0,-h/2],[d*.8,-h/2],[d,-h*.3],[d,h*.3],[d*.8,h/2],[0,h/2]];A.push(col(ni(toCreasedNormals(grid(n+1,6,(i,j)=>wP(stS(lerp(z0,z1,i/n),sd),y+sec[j][1],sec[j][0]-.001),[sd*(wm-.1),y,0]).pick(),.6)),c))},my=gl+mh-.02,fa=s.wb[0]-ar-.035,ra=s.wb[1]+ar+.035;
    run(dz0+.006,fa,T0,my,mw,.014,m.krom?CH:BK);run(dz1+.006,dz0-.006,L,my,mw,.014,m.krom?CH:BK);run(ra,dz1-.006,T0,my,mw,.014,m.krom?CH:BK);run(ra+.02,fa-.02,T0,gl+.02,.055,.012,BK);
    // bel lastiği: cam ile kapı arasını kapatır
    const bel=(z0,z1,A)=>{const n=5,y=z=>topOf(stS(z,sd))+.002;A.push(col(ni(toCreasedNormals(grid(n+1,5,(i,j)=>{const z=lerp(z0,z1,i/n);return[[sd*(wm-.034),y(z)-.012,z],[sd*(wm-.03),y(z)+.008,z],[sd*(wm-.04),y(z)+.017,z],[sd*(wm-.06),y(z)+.017,z],[sd*(wm-.07),y(z)-.012,z]][j]},[sd*(wm-.05),y(0),0]).pick(),.7)),trimC))};bel(dz1,dz0,L);bel(dz0,Math.min(A1[0]-.01,f-m.Df),T0);bel(Math.max(A4[0]+.04,b+m.Db),dz1,T0);
    // ayna
    {const x=sd*(hx(s.belt)+.02),z=A1[0]-.2,y=s.belt+.095;L.push(rod([x-sd*.02,s.belt+.03,z],[x+sd*.07,y-.02,z],.012,BK),rnd(.17,.105,.075,m.bump=='krom'||m.krom?CH:BK,.03,.018).translate(x+sd*.115,y,z),ni(col(new T.PlaneGeometry(.142,.08).rotateY(Math.PI).translate(x+sd*.115,y,z-.0385),'#9fb4c0')))}
    // tavan oluğu ve paçalıklar
    T0.push(rod([sd*(hx(A2[1])+.006),A2[1]+.004,A2[0]+.01],[sd*(hx(A3[1])+.006),A3[1]+.004,A3[0]-.01],.0085,trimC,6));for(const w of s.wb)T0.push(box(.16,.13,.008,sd*(wm-.1),gl-.03,w-ar-.012,'#101011'));
    // yan sinyal
    {const p=wP(stS(s.wb[0]-ar-.075,sd),s.belt-.2);T0.push(rnd(.05,.026,.014,'#d9761b',.008,.004).rotateY(sd*Math.PI/2).translate(p[0]+sd*.003,p[1],p[2]))}}
  // depo kapağı, anten
  {const z=s.wb[1]-.06,q=stS(z,-1),y=Math.min(s.wr+ar+.1,s.belt-.13),p=wP(q,y);T0.push(tor(.062,.0035,RB).rotateY(Math.PI/2).translate(p[0]-.002,y,z),disc(.008,.006,CH,10).rotateY(Math.PI/2).translate(p[0]-.003,y,z+.045));const a=[-wm+.12,Ht(A1[0]+.15)+.01,A1[0]+.15];if(k!='uno')T0.push(rod(a,[a[0]-.05,a[1]+.62,a[2]-.24],.0032,'#1a1a1c',5),disc(.013,.02,BK,10).rotateX(Math.PI/2).translate(...a))}
  T0.push(seam([-.84,-.6,-.3,0,.3,.6,.84].map(x=>hS(hood,x*wm,.93))));if(k!='uno'&&!s.wag)T0.push(seam([-.85,-.5,0,.5,.85].map(x=>hS(boot,x*wm,.04))));
  if(k=='uno'){/* cam altındaki siyah basamaklı panel */T0.push(col(grid(13,5,(i,j)=>{const u=i/6-1;return hood(u*wm*(.66-.03*j),j/4*(.155-.03*u*u),.005)},[0,-5,0]).pick(),'#0b0b0d'));T0.push(rod(hood(-.4,.16,.006),hood(.4,.16,.006),.004,'#1f2022',5))}
  // ön cam altı ızgarası (kaput kökü)
  T0.push(col(grid(9,3,(i,j)=>hood((i/4-1)*wm*.9,j*.032,.004),[0,-5,0]).pick(),'#101012'));for(let i=-3;i<=3;i++)if(i)T0.push(rnd(.12,.006,.02,'#1f1f22',.003,.002).translate(i*.17,Ht(A1[0]+.0)+.031,hood(i*.17,.018)[2]));

  // --- camlı bölüm
  const cur=y=>.01*Math.sin(clamp((y-s.belt)/(A2[1]-s.belt))*Math.PI),sx=(y,o=0)=>hx(y)+cur(y)+o,flat=(L,sd,o)=>L.map(p=>[sd*sx(p[1],o),p[1],p[0]]);
  const roofY=z=>lerp(A3[1],A2[1],clamp((z-A3[0])/(A2[0]-A3[0]))),nW=s.pil.length-1,ops=[];
  for(let i=0;i<nW;i++){const p=s.pil[i],q=s.pil[i+1],g0=i?.036:.05,g1=i<nW-1?.036:.05,y0=s.belt+.012,yt=z=>roofY(z)-.045;ops.push([[p[0]-g0,y0],[p[1]-g0,yt(p[1])],[q[1]+g1,yt(q[1])],[q[0]+g1,y0]])}
  const v2=a=>a.map(p=>new T.Vector2(...p)),yB=s.belt-.035,ol=[[A1[0],yB],[A2[0],A2[1]+.004],[A3[0],A3[1]+.004],[A4[0],yB]],Sh={};
  // sol yanda ön kapı boşluğu aşağıya açık: kapı açılınca bel hizasında çubuk kalmaz
  {const O=ops[0],h=round(O,.05).filter(p=>p[1]>O[0][1]+.07),mk=(pts,i0)=>{const S=new T.Shape(v2(pts));for(const O of ops.slice(i0))S.holes.push(new T.Path(v2(round(O,.05))));return S};Sh[-1]=mk(round(ol,.05,4,2),0);Sh[1]=mk([ol[0],...round([[A1[0]-.3,1.1],ol[1],ol[2],[A4[0]+.4,1.1]],.05,4,0).slice(5,15),ol[3],[O[3][0],yB],...h.reverse(),[O[0][0],yB]],1)}
  const map2=(g,sd,o,flip)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i);p.setXYZ(i,sd*sx(y,o),y,z)}if((sd>0)!=flip){const q=g.index.array;for(let i=0;i<q.length;i+=3)[q[i],q[i+1]]=[q[i+1],q[i]]}g.computeVertexNormals();return ni(g)};
  const chk=(g,x)=>{const n=g.attributes.normal;let t=0;for(let i=0;i<n.count;i++)t+=n.getX(i);return Math.sign(t)==x};
  for(const sd of[1,-1]){let g=map2(new T.ShapeGeometry(Sh[sd],4),sd,0,false);if(!chk(g,sd))g=map2(new T.ShapeGeometry(Sh[sd],4),sd,0,true);P(g);let h=map2(new T.ShapeGeometry(Sh[sd],4),sd,-.04,false);if(!chk(h,-sd))h=map2(new T.ShapeGeometry(Sh[sd],4),sd,-.04,true);T0.push(col(h,o.IC[4]));
    ops.forEach((O,i)=>{const D=sd>0&&!i,A=D?dT:T0,o1=round(O,.05),o2=round(inset(O,.02),.04),o3=round(inset(O,.024),.036),c=[0,1.1,(O[0][0]+O[3][0])/2],out=[sd*-5,1.1,c[2]];
      A.push(col(strip(flat(o1,sd,.002),flat(o2,sd,.006),out),BK),col(strip(flat(o2,sd,.006),flat(o2,sd,-.03),[sd*.6,-1e3,c[2]*0]),BK),col(strip(flat(o1,sd,-.041),flat(o2,sd,-.038),[sd*5,1.1,c[2]]),BK));
      if(m.krom){const oc=round(inset(O,-.008),.056);A.push(col(strip(flat(oc,sd,.004),flat(o1,sd,.005),out),CH))}
      const n=o3.length,ce=o3.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0]);(D?dG:glass).push(grid(n+1,4,(a,j)=>{const p=o3[a%n],t=j/3,y=lerp(p[1],ce[1],t);return[sd*sx(y,-.008),y,lerp(p[0],ce[0],t)]},out).pick())});
    // cam kelebeği dikmesi
    if(k=='uno'){const O=ops[1],zk=-.98;T0.push(rod([sd*sx(O[0][1],-.004),O[0][1],zk],[sd*sx(O[1][1],-.004),O[1][1],zk+.03],.011,BK,6));/* kapı çerçevesi: B ve C direğinde aralık */for(const[z0,z1]of[[-.235,-.25],[-1.3,-1.16]])T0.push(rod([sd*sx(s.belt+.02,-.001),s.belt+.02,z0],[sd*sx(A2[1]-.05,-.001),A2[1]-.05,z1],.0045,RB,5))}
    if(nW>1&&k!='uno'){const O=ops[nW-1],z0=lerp(O[0][0],O[3][0],.72),z1=lerp(O[1][0],O[2][0],.72);if(s.wag)T0.push(rod([sd*sx(O[0][1],-.004),O[0][1],z0],[sd*sx(O[1][1],-.004),O[1][1],z1],.009,BK,6))}}
  // ön ve arka cam yüzeyi
  const scr=(A,B,d,bow)=>{const y0=A[1]-.012,y1=B[1],ny=Math.abs(A[0]-B[0]),nz=y1-y0,l=Math.hypot(ny,nz);return(u,v,o=0)=>{const y=lerp(y0,y1,v);return[u*(sx(y)+.0),y+o*ny/l,lerp(A[0],B[0],v)+d*(bow*(1-u*u)+o*nz/l)]}};
  const lp=(u,v0,v1,ru,rv)=>{const q=[];for(const[cu,cv,a0]of[[u-ru,v1-rv,0],[-u+ru,v1-rv,1],[-u+ru,v0+rv,2],[u-ru,v0+rv,3]]){for(let i=0;i<=4;i++){const a=(a0+i/4)*Math.PI/2;q.push([cu+Math.cos(a)*ru,cv+Math.sin(a)*rv])}if(a0%2==0){const s2=a0?1:-1;for(let i=1;i<6;i++)q.push([s2*lerp(-(u-ru),u-ru,i/6),a0?v0:v1])}}return q};
  const bow=.055;for(const[A,B,d]of[[A1,A2,1],[A4,A3,-1]]){const F=scr(A,B,d,bow),mp=(L,o)=>L.map(p=>F(p[0],p[1],o)),v0=d>0?.05:.1,L0=lp(1,0,1,.001,.001),L1=lp(.925,v0,.93,.07,.11),L2=lp(.9,v0+.025,.905,.06,.09),bk2=[0,1.05,A[0]-d*3],fr=[0,1.05,A[0]+d*3];
    P(strip(mp(L0,0),mp(L1,.002),bk2));T0.push(col(strip(mp(L1,.002),mp(L2,.007),bk2),BK),col(strip(mp(lp(1.03,-.03,1.06,.001,.001),-.035),mp(L2,-.03),fr),o.IC[4]),col(strip(mp(L2,.007),mp(L2,-.03),[0,1e3,A[0]]),BK));if(m.krom)T0.push(col(strip(mp(lp(.935,v0-.008,.938,.075,.12),.004),mp(L1,.0045),bk2),CH));
    const n=L2.length;glass.push(grid(n+1,5,(a,j)=>{const p=L2[a%n],t=1-j/4;return F(p[0]*t,lerp(.48,p[1],t),-.004)},bk2).pick());
    if(d<0)for(let i=0;i<7;i++){const v=lerp(.2,.82,i/6),q=[];for(let j=0;j<=6;j++)q.push([F(lerp(-.78,.78,j/6),v,-.012),[0,.6,-.8]]);T0.push(seam(q,.003,'#4a2a18'))}}
  // tavan
  const UU=[-1,-.985,-.95,-.88,-.75,-.5,-.25,0,.25,.5,.75,.88,.95,.985,1],VV=[0,.015,.05,.12,.25,.4,.55,.7,.82,.9,.955,.985,1];
  const roof=(u,v,o=0)=>{const y=lerp(A2[1],A3[1],v),q=1-u*u;return[u*sx(y),y+.05*Math.pow(1-Math.abs(u)**5,.6)*Math.pow(1-Math.abs(2*v-1)**12,.55)*.9+.012*q*(1-(2*v-1)**2)+o,lerp(A2[0]+bow*q,A3[0]-bow*q,v)]};P(grid(15,13,(i,j)=>roof(UU[i],VV[j]),[0,0,-.5]).pick());T0.push(col(grid(7,7,(i,j)=>roof(lerp(-.985,.985,i/6),lerp(.004,.996,j/6),-.018),[0,9,-.5]).pick(),o.IC[4]));

  // --- tamponlar: plan hattı boyunca kesit süpürme
  const sweep=(e,zE,sec,y,c,cre=.55,lim=1)=>{const X=[];const[z0,D,d]=En[e],q=[];const zc=z0-d*D;for(const t of[1,.5])if((zE-zc)*d<0)q.push(stS(lerp(zc,zE,t),1));for(const a of As)if(a<=lim)q.push(stE(a*wm,e));for(const p of q)X.push(p);for(let i=q.length-2;i>=0;i--)X.push({...q[i],x:-q[i].x,nx:-q[i].nx});const g=grid(X.length,sec.length,(i,j)=>{const p=X[i],ed=Math.min(i,X.length-1-i),t=ed?1:.5;return[p.x+p.nx*sec[j][0]*t,y+sec[j][1],p.z+p.nz*sec[j][0]*t]},[0,y,z0-d*.8]).pick();return c?ni(toCreasedNormals(col(g,c),cre)):ni(toCreasedNormals(g,cre))};
  const by=gl+.215,fE=s.wb[0]+ar+.02,rE=s.wb[1]-ar-.02;const ob=(d,h,rr=.02)=>[[-.03,-h/2],[d-rr,-h/2],[d-rr*.3,-h/2+rr*.3],[d,-h/2+rr],[d,h/2-rr],[d-rr*.3,h/2-rr*.3],[d-rr,h/2],[-.03,h/2]];let bo=.07;
  const at=(g,x,y,e,off=0,yaw=1)=>{const q=stE(x,e),p=wP(q,y,off);return g.rotateY(yaw?Math.atan2(q.nx,q.nz):(e?Math.PI:0)).translate(...p)},put=(A,g,...a)=>A.push(at(g,...a)),TP=[];
  for(const e of[0,1]){const n0=T0.length,m0=paint.length;TP[e]=[T0,n0,0,paint,m0,0];const zE=e?rE:fE,Q=(sec,y,c,cr,l)=>{const g=sweep(e,zE,sec,y,c,cr,l);c?T0.push(g):P(g)};
    if(k=='uno'){bo=.046;Q(ob(.046,.195,.03),by,'#17181a');Q(ob(.05,.01,.004),by+.05,'#08080a');Q(ob(.05,.01,.004),by-.055,'#08080a');Q(ob(.03,.11,.02),by-.145,0)}else if(m.bump=='plastik'){Q(ob(.075,.19,.035),by,'#1c1d20');Q(ob(.079,.012,.004),by+.03,'#0b0b0c');Q(ob(.05,.1,.02),by-.14,'#151517')}
    else if(m.bump=='krom'){Q(ob(.075,.12,.03),by+.01,CH);Q(ob(.088,.045,.012),by+.01,'#121214');for(const x of[-.42,.42]){const q=stE(x*s.W/1.62,e);T0.push(rnd(.05,.17,.05,'#121214',.015,.012).rotateY(Math.atan2(q.nx,q.nz)).translate(q.x+q.nx*.08,by+.01,q.z+q.nz*.08))}Q(ob(.02,.12,.02),by-.13,'#18181a')}
    else if(m.bump=='ince'){bo=.066;Q(ob(.07,.085,.028),by+.02,CH);for(const x of[-.38,.38]){const q=stE(x,e);T0.push(rnd(.045,.15,.05,CH,.018,.014).translate(q.x+q.nx*.07,by+.02,q.z+q.nz*.07))}Q(ob(.016,.12,.016),by-.12,'#18181a')}
    else if(m.bump=='modern'){Q(ob(.07,.25,.07),by-.005,0);Q(ob(.08,.045,.014),by-.15,'#101012');put(T0,rnd(e?.95:.72,.07,.02,'#0b0b0d',.02,.006),0,by-.075,e,.066,0);if(e)for(const x of[-.52,.52]){put(T0,rnd(.17,.05,.05,CH,.02,.008),x,by-.125,1,.07,0);put(T0,rnd(.14,.032,.01,'#060607',.014,.003),x,by-.125,1,.093,0)}else for(const x of[-1,1]){put(T0,rnd(.2,.1,.02,'#0b0b0d',.03,.006),x*s.W*.36,by-.055,0,.062);put(T0,rnd(.2,.01,.02,trimC,.004,.003),x*s.W*.36,by-.1,0,.072)}}
    else{Q(ob(.075,.2,.04),by+.01,0);Q(ob(.079,.028,.008),by+.045,'#101012');Q(ob(.085,.06,.02),by-.12,'#111113');if(!e)Q([[.0,-.012],[.12,-.012],[.125,0],[.12,.01],[0,.012]],by-.15,'#0c0c0e',.3)}TP[e][2]=T0.length;TP[e][5]=paint.length}

  // --- ön yüz
  const gt=by+(m.bump=='plastik'||m.bump=='boya'?.115:.085),ht=nose-.035,gyc=(gt+ht)/2,gh=ht-gt;
  const badge=(x,y,e,c='#7d1a1a')=>{put(T0,disc(.034,.012,CH,22),x,y,e,.022,0);put(T0,disc(.027,.006,c,20),x,y,e,.029,0);put(T0,rnd(.03,.008,.004,'#e8eaec',.003,.001).rotateZ(.7),x,y,e,.033,0)};
  if(m.izg=='uno'){// siyah çerçeve, ortada beş eğik çubuk, iki yanda gövde renginde üçer panjur
    const w=.68,gr='#77747a';put(T0,rnd(w,gh*.92,.05,'#0b0b0c',.02,.006),0,gyc,0,-.012,0);P(at(frame(w+.024,gh*.99,.013,.034,'#fff',.02),0,gyc,0,.012,0));for(const q of[-1,1])for(let i=0;i<4;i++)put(T0,rnd(.252,gh*.1,.03,'#9a9ca0',.005,.004).rotateX(.3),q*.196,gt+gh*(.2+i*.2),0,.01,0);for(let i=0;i<5;i++)P(at(rnd(.0165,gh*.74,.026,'#fff',.004,.003).rotateZ(-.13),-.05+i*.025,gyc,0,.024,0));put(T0,rnd(.09,.022,.006,'#2f62a8',.003,.002),.24,ht-.012,0,.034,0);
    // buzluk altı hava ağzı, çeki halkası, tavan anteni, arka rüzgârlık ve silecek
    put(T0,rnd(.62,.03,.012,'#050506',.01,.003),0,by-.062,0,.042,0);put(T0,tor(.028,.007,'#26272a',16),-.4,by-.14,1,.05,0);T0.push(rod([.0,A2[1]+.05,A2[0]-.12],[.0,A2[1]+.42,A2[0]-.5],.004,'#101012',5),rnd(.035,.02,.06,'#101012',.008,.004).translate(0,A2[1]+.05,A2[0]-.12));
    {const y=A3[1]+.012,z=A3[0]-.085,w=hx(A3[1])*2-.02;P(rnd(w,.03,.2,'#fff',.012,.01).rotateX(-.1).translate(0,y,z));for(const q of[-1,1])P(rnd(.045,.22,.07,'#fff',.012,.01).rotateX(-.5).rotateZ(q*.2).translate(q*(w/2-.006),y-.1,z-.03));T0.push(rnd(w*.42,.017,.016,'#6a1218',.005,.004).translate(0,y-.004,z-.1))}
    const cz=(u,v,o)=>{const y=lerp(A4[1],A3[1],v);return[-u*hx(y),y,lerp(A4[0],A3[0],v)-.055*(1-u*u)-o]};T0.push(rod(cz(-.02,.1,.03),cz(-.66,.13,.025),.008,BK,6),rod(cz(-.02,.1,.03),cz(-.02,.1,-.01),.018,BK,10));
    for(const q of[-1,1]){const e=stS(s.wb[0]-ar-.1,q),p=wP(e,s.belt-.2);T0.push(rnd(.05,.028,.014,'#e07a1c',.008,.003).rotateY(q*Math.PI/2).translate(p[0],p[1],p[2]))}}
  else if(m.izg=='cift'){const h=gh+.13,y=ht-h/2+.005;for(const q of[-1,1]){put(T0,rnd(.25,h,.05,'#070708',.06,.008),q*.142,y,0,.048,0);put(T0,frame(.27,h+.02,.017,.05,'#d4d8dc',.065),q*.142,y,0,.062,0);for(let i=-3;i<=3;i++)put(T0,rnd(.009,h*.86,.02,'#4a4d52',.003,.003),q*.142+i*.031,y,0,.068,0)}badge(0,ht+.03,0,'#1c4a7a')}
  else if(m.izg=='saray'){const h=gh+.12,y=ht-h/2,w=s.W*.44;put(T0,rnd(w,h,.05,'#08080a',.05,.008),0,y,0,.046,0);put(T0,frame(w+.035,h+.03,.022,.055,'#d4d8dc',.06),0,y,0,.06,0);for(let i=0;i<4;i++)put(T0,rnd(w-.03,.016,.03,'#c9ccd0',.005,.004),0,y-h*.36+i*h*.24,0,.066,0);put(T0,rnd(.014,h*.9,.02,'#c9ccd0',.004,.003),0,y,0,.062,0);T0.push(rod([0,Ht(f-.12)+.01,f-.14],[0,Ht(f-.12)+.075,f-.14],.005,CH),disc(.02,.006,CH,16).translate(0,Ht(f-.12)+.085,f-.14))}
  else if(m.izg=='elek'){put(T0,rnd(s.W*.56,.15,.05,'#0a0b0d',.05,.008),0,ht-.1,0,.03,0);put(T0,rnd(s.W*.66,.09,.05,'#0a0b0d',.03,.008),0,by+.03,0,.055,0);put(lf,rnd(s.W*.5,.012,.012,'#fff',.004,.003),0,ht-.045,0,.062,0);for(let i=-4;i<=4;i++)put(T0,rnd(.05,.012,.012,'#8d9499',.004,.003).rotateZ(i%2?.6:-.6),i*.1,ht-.12,0,.058,0)}
  else if(m.izg=='spor2'){put(T0,rnd(.8,.06,.03,'#08080a',.02,.006),0,by+.005,0,.062,0);badge(0,ht+.0,0,'#c8a21a')}
  else if(m.izg=='genis'||m.izg=='spor'){const w=s.W*.9,c=m.izg=='genis'?CH:BK;put(T0,rnd(w*.97,gh*.96,.05,'#0a0a0b',.02,.006),0,gyc,0,-.022,0);put(T0,frame(w*.985,gh,.012,.03,c,.02),0,gyc,0,.008,0);const iw=s.W*.4;for(let i=0;i<7;i++)put(T0,rnd(iw,.0075,.02,m.krom?'#b7babf':'#2b2c30',.003,.002),0,gt+gh*(.13+i*.123),0,.012,0);for(const x of[-iw/2-.004,iw/2+.004])put(T0,rnd(.012,gh*.94,.03,c,.004,.003),x,gyc,0,.012,0);badge(0,gyc+.0,0)}
  else{const w=s.W*.48;put(T0,rnd(w,gh*.92,.05,'#0b0b0c',.015,.006),0,gyc,0,-.012,0);put(T0,frame(w+.02,gh*.98,.012,.03,CH,.02),0,gyc,0,.012,0);for(let i=0;i<6;i++)put(T0,rnd(w-.02,.012,.024,i%2?'#9da1a6':'#3a3c40',.004,.003),0,gt+gh*(.14+i*.145),0,.014,0);badge(0,gyc,0,'#1a2c5a')}
  for(const sd of[-1,1]){const S=sg[sd>0?0:1];
    if(lamp=='led'){const x=sd*s.W*.375,w=s.W*.2,h=Math.max(.085,Math.min(.14,gh*.62)),y=ht-h*.62,e=(g,dx,dy,o)=>put(lf,g.translate(dx*sd,dy,0),x,y,0,o);put(T0,rnd(w+.02,h+.02,.05,'#0d0e10',.035,.008).rotateZ(sd*.09),x,y,0,-.006);for(const q of[-.25,.22]){put(T0,disc(h*.36,.03,'#23262b',20),x+q*w*sd,y+q*w*.09,0,.016);put(lf,cap(h*.27,.018),x+q*w*sd,y+q*w*.09,0,.03)}
      e(rnd(w*.94,.011,.012,'#fff',.004,.003).rotateZ(sd*.09),0,-h*.44,.026);for(const q of[-.02,.45])e(rnd(.011,h*.6,.012,'#fff',.004,.003),w*q,-h*.12+w*q*.09,.026);put(S,rnd(w*.94,.013,.012,'#fff',.004,.003).rotateZ(sd*.09).translate(0,h*.47,0),x,y,0,.024)}
    else if(lamp=='rect'){const x=sd*s.W*.345,w=s.W*.195,h=Math.min(.155,gh*.98);put(T0,rnd(w+.03,h+.026,.07,'#0d0d0e',.02,.006),x,gyc,0,-.018);put(T0,k=='uno'?frame(w+.014,h+.012,.007,.018,'#141416',.012):frame(w+.026,h+.022,.014,.022,m.krom?CH:'#1a1a1c',.022),x,gyc,0,k=='uno'?.016:.022);put(lf,lens(w,h,12),x,gyc,0,.022);const x2=sd*s.W*.468;put(T0,rnd(k=='uno'?.098:.062,h+.016,.06,'#141416',.012,.005),x2,gyc,0,-.016);put(T0,lens(k=='uno'?.088:.05,h,k=='uno'?9:5,.008,k=='uno'?'#d8d6cc':'#d9761b'),x2,gyc,0,.017);put(S,lens(.052,h+.002,5,.01),x2,gyc,0,.018)}
    else if(lamp=='dual'){for(const[x,q]of[[sd*s.W*.4,.071],[sd*s.W*.278,.064]]){put(T0,disc(q+.012,.04,'#0a0a0b',22),x,gyc,0,-.012,0);put(T0,tor(q+.004,.0075,CH,26),x,gyc,0,.014,0);put(lf,cap(q,.026),x,gyc,0,.008,0);for(let i=-2;i<=2;i++)put(lf,rnd(.003,q*1.7*Math.sqrt(1-(i/3)**2),.01,'#fff',.001,.001),x+i*q*.3,gyc,0,.026-.0035*i*i,0)}
      const x2=sd*s.W*.4;put(T0,rnd(.17,.05,.03,'#141416',.012,.005),x2,by+.09,0,.045);put(T0,lens(.15,.036,9,.006,'#d9761b'),x2,by+.09,0,.062);put(S,lens(.152,.038,9,.008),x2,by+.09,0,.063)}
    else{const x=sd*s.W*.365,q=.094;put(T0,rnd(.27,gh*.98,.05,'#c2c5c9',.05,.01),x,gyc,0,-.014);put(T0,disc(q+.012,.03,'#1a1a1c',26),x,gyc,0,.008);put(T0,tor(q+.003,.009,CH,28),x,gyc,0,.022);put(lf,cap(q,.036),x,gyc,0,.014);for(let i=-3;i<=3;i++)put(lf,rnd(.003,q*1.7*Math.sqrt(1-(i/4)**2),.012,'#fff',.001,.001),x+i*q*.22,gyc,0,.041-.003*i*i);const x2=sd*s.W*.37;put(T0,rnd(.13,.045,.03,CH,.015,.005),x2,by+.092,0,.02);put(T0,lens(.115,.034,8,.008,'#d9761b'),x2,by+.092,0,.036);put(S,lens(.117,.036,8,.01),x2,by+.092,0,.037)}
    // sis farı, çeki halkası
    if(m.bump=='boya'){put(T0,disc(.045,.04,'#0a0a0b',18),sd*.5,by-.11,0,.075,0);put(lf,cap(.038,.014),sd*.5,by-.11,0,.092,0)}
    // --- arka lambalar: siyah yuva, kırmızı/sarı/beyaz bölümler
    const sec=(A,c,x,y,w,h,n=6)=>put(A,lens(w,h,n,.008,c),sd*x,y,1,.018);
    if(m.rl=='led'){const y=topOf(stE(0,1))-.115,h=s.wag?.2:.105,W=s.W;put(T0,rnd(W*.25,h+.025,.05,'#12090b',.03,.008),sd*W*.355,y,1,-.012);sec(lr,'#fff',W*.36,y+h*.22,W*.22,h*.36,9);sec(lr,'#fff',W*.36,y-h*.36,W*.22,.014,9);sec(T0,'#dfe3e6',W*.29,y-h*.1,W*.07,h*.2,4);sec(T0,'#d9761b',W*.41,y-h*.1,W*.1,h*.2,4);sec(S,'#fff',W*.41,y-h*.1,W*.102,h*.21,4);if(sd>0)put(lr,rnd(W*.5,.012,.012,'#fff',.004,.003),0,y+h*.22,1,.012,0)}
    else if(k=='uno'){const y0=by+.105,y1=topOf(stE(0,1))-.1,F=(a,b,u0,u1,o,nu=9,nv=7)=>grid(nu,nv,(i,j)=>{const v=lerp(a,b,j/(nv-1)),xi=lerp(.525,.585,sm(.35,1,v))*1,x=lerp(xi,wm*.992,lerp(u0,u1,i/(nu-1)));return wP(stE(sd*x,1),lerp(y0,y1,v),o)},[0,y0,0]).pick();T0.push(col(F(-.03,1.03,-.07,1,.004),'#070708'));lr.push(col(F(.05,.62,.34,.97,.011),'#fff'));T0.push(col(F(.05,.3,.06,.3,.011),'#8f9498'),col(F(.66,.95,.1,.97,.011),'#7a3c10'));S.push(col(F(.66,.95,.1,.97,.012),'#fff'));(EK.stop??=[]).push(F(0,1,0,1,.017,11,9));if(sd>0)EK.n=1}
    else if(m.rl=='dik'){const x=s.W*.415,y=lerp(by+.13,topOf(stE(0,1)),.5),h=topOf(stE(0,1))-by-.17;put(T0,rnd(.18,h,.06,'#0c0c0d',.02,.006),sd*x,y,1,-.012);sec(lr,'#fff',x,y+h*.16,.155,h*.56,8);sec(T0,'#d9761b',x,y-h*.215,.155,h*.17,8);sec(S,'#fff',x,y-h*.215,.157,h*.18,8);sec(T0,'#dfe3e6',x,y-h*.385,.155,h*.13,8)}
    else if(m.rl=='yatay'){const y=tail-.135,h=.155,W=s.W;put(T0,rnd(W*.27,h+.02,.05,'#0c0c0d',.018,.006),sd*W*.345,y,1,-.014);sec(T0,'#d9761b',W*.445,y,W*.055,h,4);sec(S,'#fff',W*.445,y,W*.057,h+.003,4);sec(lr,'#fff',W*.35,y+h*.0,W*.125,h,9);sec(T0,'#dfe3e6',W*.252,y+h*.24,W*.06,h*.48,4);sec(lr,'#fff',W*.252,y-h*.26,W*.06,h*.46,4)}
    else{const y=s.belt-.2,h=.25,x=s.W*.42;put(T0,rnd(.15,h+.02,.05,CH,.02,.008),sd*x,y,1,-.012);sec(lr,'#fff',x,y+h*.24,.125,h*.46,6);sec(T0,'#d9761b',x,y-h*.14,.125,h*.25,6);sec(S,'#fff',x,y-h*.14,.127,h*.26,6);sec(T0,'#dfe3e6',x,y-h*.385,.125,h*.2,6)}
    // reflektör, plaka lambası
    if(k!='uno')put(T0,rnd(.075,.028,.01,'#7c0d10',.006,.002),sd*s.W*.33,by-.02,1,bo+.01)}
  const yt2=m.rl=='yatay'||m.rl=='led';
  // --- arka yüz: bagaj/kapak aralığı, kilit, plaka yuvası, yazı
  const yl=by+.115,yh=topOf(stE(0,1)),hw=yt2?.215*s.W:.31*s.W,rs=(x,y)=>{const q=stE(x,1);return wS(q,y)};const wL=yt2?.44:.3;
  if(!yt2){T0.push(seam([yl,lerp(yl,yh,.5),yh-.02].map(y=>rs(hw,y))),seam([yl,lerp(yl,yh,.5),yh-.02].map(y=>rs(-hw,y))),seam([-hw,0,hw].map(x=>rs(x,yl))))}else T0.push(seam([-.45,-.3,0,.3,.45].map(x=>rs(x*s.W,yl))));
  const py=m.rl=='yatay'?tail-.135:m.rl=='led'?by+.13:lerp(yl,yh,.42);if(k=='uno')put(T0,rnd(.56,.05,.016,'#141416',.008,.004),0,py+.108,1,.002,0);put(T0,rnd(.54,.15,.02,'#17171a',.012,.004),0,py,1,-.002,0);put(T0,rnd(.2,.02,.03,trimC,.006,.004),0,py+.088,1,.012,0);put(T0,disc(.011,.014,CH,12),0,yt2?yh-.045:py+.13,1,.004,0);
  for(const[x,w]of[[-wL*s.W*.62,.1],[wL*s.W*.62,.075]])if(!yt2&&k!='uno')put(T0,rnd(w,.016,.006,CH,.003,.001),x,yh-.055,1,.004,0);
  const pp=wP(stE(0,1),py,.0125),fq=stE(0,0),pl=[[0,by+.012,fq.z+bo+.0245,0],[0,py,pp[2],Math.PI]];T0.push(rnd(.53,.14,.014,'#0f0f10',.01,.004).translate(0,by+.012,fq.z+bo+.014));
  // egzoz, alt gövde
  if(k=='uno')T0.push(ni(col(new T.CylinderGeometry(.03,.03,.3,16,1,true).rotateX(Math.PI/2).translate(.36,gl+.012,b-.02),'#8f9498')),disc(.029,.012,'#050505',16).translate(.36,gl+.012,b-.135),disc(.055,.03,'#060607',18).scale(1.15,1,1).translate(.36,gl+.012,b-.045));else T0.push(ni(col(new T.CylinderGeometry(.026,.026,.24,14,1,true).rotateX(Math.PI/2).translate(-wm*.55,gl+.02,b-.02),'#8d9196')),disc(.02,.01,'#050505',12).translate(-wm*.55,gl+.02,b-.12));
  if(m.spo){const y=yh+.075;P(rnd(s.W*.82,.022,.16,'#fff',.01,.008).rotateX(-.06).translate(0,y,b+.13));for(const x of[-.5,.5])P(rnd(.03,.075,.09,'#fff',.008,.006).translate(x,y-.04,b+.14));T0.push(rnd(.3,.014,.012,'#c21010',.004,.003).translate(0,y,b+.048));for(const sd of[-1,1])T0.push(disc(.03,.1,CH,16).translate(-wm*.55+sd*.04,gl+.02,b-.07))}
  const say=(A,n)=>{let t=0;for(let i=0;i<n;i++)t+=A[i].attributes.position.count;return t},tmp=[...TP.map(q=>[say(T0,q[1]),say(T0,q[2]),say(paint,q[4]),say(paint,q[5])]),[say(paint,kp0),say(paint,kp1)]];
  return{tmp,paint,dP,dT,dG,glass,T0,lf,lr,sg,pl,wP,stS,stE,roof,topOf,by,bo,wm}}
