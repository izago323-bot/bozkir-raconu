// Ortak matematik, gürültü, prosedürel doku ve malzeme yardımcıları
import * as T from 'three';
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sm=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const TAU=Math.PI*2, adiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const P=new Uint8Array(512);{const r=rng(1998);for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){const j=r()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}for(let i=0;i<256;i++)P[i+256]=P[i]}
// per: döşenebilir gürültü için periyot
export function noise(x,y,per=256){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const m=n=>((n%per)+per)%per;const h=(a,b)=>P[P[m(a)&255]+(m(b)&255)]/255;return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)}
export function fbm(x,y,o=4,per=256){let a=.5,s=0,n=0;for(let i=0;i<o;i++){s+=a*noise(x,y,per);n+=a;a*=.5;x*=2;y*=2;per*=2}return s/n}

// Tüm malzemelerin paylaştığı uniform'lar
export const U={uTime:{value:0},uSun:{value:new T.Vector3(0,1,0)},uGlow:{value:new T.Color()},uNight:{value:0},uWet:{value:0},uKar:{value:0},uSis:{value:0},uYer:{value:0},uCam:{value:new T.Vector3()},uPl:{value:new T.Vector3()}};
// Malzemeyi güneş saçılmalı sis + isteğe bağlı eklerle yamalar
export function patch(m,o={}){
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U,o.u||{});
    s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\nuniform vec3 uSun,uGlow,uCam;uniform float uYer;uniform float uNight,uTime,uWet,uKar,uSis;float gSu=0.;\nfloat karH(vec2 p){return fract(sin(dot(p,vec2(27.17,91.33)))*4758.545);}float karN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(karH(i),karH(i+vec2(1.,0.)),f.x),mix(karH(i+vec2(0.,1.)),karH(i+1.),f.x),f.y);}\n'+(o.fp||''))
      // kış: yukarı bakan yüzeyler kar tutar
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+(o.karsiz||m.karsiz?'':`
if(uKar>.01){float kn=(vec4(normal,0.)*viewMatrix).y;vec3 kp=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;float k1=karN(kp.xz*.33+kp.y*.4),k2=karN(kp.xz*2.7+kp.y*2.),k3=karN(kp.xz*19.),ky=exp(-length(vViewPosition)*.05);
 ${o.kar=='yaprak'?'float ka=uKar*smoothstep(-.35,.55,max(kn,-kn*.7)+(k2-.5)*.7)*.8;':'float ka=uKar*smoothstep(.45,.8,kn+(k2-.5)*.22);'}${o.kar=='yol'?'ka*=mix(.16,.92,smoothstep(.42,.6,k1*.55+k2*.33+k3*.12));':o.kar=='kaldirim'?'ka*=mix(.55,1.,smoothstep(.3,.5,k1*.5+k2*.5));':''}
 vec3 kr=vec3(.70,.745,.82)*(.86+.18*k1+.1*k2+.14*(k3-.5)*ky);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.35*uKar),kr,ka);}`))
      .replace('#include <fog_fragment>',`{float fd=vFogDepth*fogDensity;float ff=1.-exp(-fd*fd);if(uSis>.01){float wy=(vec4(-vViewPosition,0.)*viewMatrix).y+min(cameraPosition.y-uYer,40.);ff=max(ff,uSis*(1.-exp(-vFogDepth*.017))*exp(-max(wy,0.)*.11));}
        vec3 vd=normalize(-vViewPosition);float sa=pow(max(dot(vd,normalize((viewMatrix*vec4(uSun,0.)).xyz)),0.),5.);
        float sb=max(dot(vd,normalize((viewMatrix*vec4(uSun,0.)).xyz)),0.);float yp=exp(-max((vec4(-vViewPosition,0.)*viewMatrix).y+cameraPosition.y-uYer,0.)*.045)*(1.-exp(-vFogDepth*.0021))*.11*(1.-uNight*.6);ff=max(ff,ff*.8+yp);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uGlow,clamp(sa*.75+sb*sb*.16*(1.-uNight),0.,.9)),ff);}`);
    if(o.vp!==undefined)s.vertexShader='uniform float uTime,uNight;uniform vec3 uCam,uPl;\n'+o.vp+'\n'+s.vertexShader;
    for(const [k,v] of Object.entries(o.v||{}))s.vertexShader=s.vertexShader.replace(k,v);
    for(const [k,v] of Object.entries(o.f||{}))s.fragmentShader=s.fragmentShader.replace(k,v);
  };
  const key=(o.key||'p')+(o.karsiz||m.karsiz?'k':'');m.customProgramCacheKey=()=>key;return m}

// fn(u,v) -> [r,g,b (0-255), yükseklik] ; renk + normal haritası üretir
export function pbr(size,fn,str=2,rep=1){
  const c=new Uint8Array(size*size*4),h=new Float32Array(size*size),n=new Uint8Array(size*size*4);
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const p=fn(x/size,y/size);c[i*4]=clamp(p[0],0,255);c[i*4+1]=clamp(p[1],0,255);c[i*4+2]=clamp(p[2],0,255);c[i*4+3]=255;h[i]=p[3]}
  const k=str*size/256;
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const l=h[y*size+(x+size-1)%size],r=h[y*size+(x+1)%size],u=h[((y+size-1)%size)*size+x],d=h[((y+1)%size)*size+x];let nx=(l-r)*k,ny=(u-d)*k;const q=1/Math.hypot(nx,ny,1);n[i*4]=nx*q*127+128;n[i*4+1]=ny*q*127+128;n[i*4+2]=q*127+128;n[i*4+3]=255}
  const mk=(a,srgb)=>{const t=new T.DataTexture(a,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.repeat.set(rep,rep);t.needsUpdate=true;return t};
  return{map:mk(c,true),normalMap:mk(n,false)}}
// hafif: zayıf telefonda büyük resimler yarı boy çizilir (bellek dolup oyun donmasın)
export const AYAR={hafif:0,tel:0,kucuk:0,bekle:60};
export function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas'),k=AYAR.hafif&&w*h>=131072&&!/ImageData|setTransform|\.canvas/.test(draw+'')?.5:AYAR.tel&&w*h>2e6?.64:AYAR.tel&&w*h>9e5&&!/ImageData|setTransform|\.canvas/.test(draw+'')?.8:1;c.width=w*k|0;c.height=h*k|0;const g=c.getContext('2d');if(k<1)g.scale(k,k);draw(g,w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Gerçek yüzey taramaları (assets/tx, Poly Haven ve ambientCG, CC0). hafif telefonda yarı boy küme yüklenir
export const TX={yol:'assets/tx/',k:0};const txl=new T.TextureLoader(),txk={},KCK=/^(duvar|mobilya|karo|mermer|havuz|kumas|beton|ahsap|kayac)$/;
export function tx(n,rep=1,srgb=true){const o=txk[n];let t;if(o){t=new T.Texture();t.source=o.source;if(o.hz)t.needsUpdate=true;else o.es.push(t)}else{t=txk[n]=txl.load(TX.yol+(TX.k||KCK.test(n)?'k/':'')+n+'.webp',()=>{t.hz=1;for(const e of t.es)e.needsUpdate=true});t.es=[]}t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.repeat.set(rep,rep);if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
export const dok=(n,rep=1,g=1)=>({map:tx(n,rep),normalMap:tx(n+'_n',rep,false),normalScale:new T.Vector2(g,g)});
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
