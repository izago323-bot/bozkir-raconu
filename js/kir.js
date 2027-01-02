// Gerçekçi kirlenme: toz, çamur, göl tuzu ve kar çamuru ayrı ayrı birikir; etek, davlumbaz ve arka daha çok kirlenir.
// uKir: toz, çamur, tuz, kar · uKs: ön/sol/arka/sağ kir kalanı · uKo: aynı yanlarda köpük
import * as T from 'three';import {patch,U,clamp} from './util.js';import {icTak} from './ic.js';
export const KIRG=`uniform vec4 uKir,uKs,uKo,uKb;uniform vec2 uKw;
float kh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85);}float kb(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1.,0.)),f.x),mix(kh(i+vec2(0.,1.)),kh(i+1.),f.x),f.y);}
float kirT=0.,kopT=0.;
vec3 kirle(vec3 c,vec3 P,vec3 N,float mk){if(dot(uKir,vec4(1.))+dot(uKo,vec4(1.))<.004)return c;
 vec3 n2=N*N;vec4 s=vec4(N.z>0.?n2.z:0.,N.x>0.?n2.x:0.,N.z<0.?n2.z:0.,N.x<0.?n2.x:0.)+n2.y*.25;float tem=dot(s,uKs)*mk,kop=dot(s,uKo)*mk;
 vec2 q=n2.y>.55?P.xz:vec2(n2.x>.5?P.z:P.x,P.y);float ya=exp(-length(vViewPosition)*.07),a=kb(q*3.1+7.),b=kb(q*11.),d=mix(.5,kb(q*36.),ya),sp=a*.45+b*.33+d*.22;
 float h=clamp((P.y-.12)/(uKb.z-.12),0.,1.35),w0=length(vec2(P.z-uKw.x+uKb.w*.55,P.y-uKb.w)),w1=length(vec2(P.z-uKw.y+uKb.w*.55,P.y-uKb.w)),tk=exp(-max(min(w0,w1)-uKb.w,0.)*4.2),ark=smoothstep(.9,1.,-P.z/uKb.y);
 float al=(1.-min(h,1.))*.85+tk*.5+ark*.26,iz=.72+.5*kb(vec2(q.x*26.,q.y*1.7));
 float toz=clamp(uKir.x*tem*(.3+.36*al+.24*n2.y)*(.6+.75*a)*mix(iz,1.,n2.y),0.,.88);
 float cm=smoothstep(0.,.17,al+(sp-.5)*.95-(1.36-uKir.y*1.18))*smoothstep(0.,.07,uKir.y)*tem;
 float ks=uKir.w*smoothstep(.15,.85,al+(sp-.5)*.7)*.86*tem;
 float tz=clamp(uKir.z*(al*.95+.1)*smoothstep(.18,.8,sp)*1.1,0.,.72)*tem;
 c=mix(c,vec3(.44,.355,.245),toz);c=mix(c,vec3(.27,.262,.25)*(.8+.4*b),ks);c=mix(c,vec3(.115,.083,.055)*(.72+.6*d),cm*.97);c=mix(c,vec3(.66,.65,.62),tz);
 float kf=smoothstep(.0,.16,kop*1.25-.14-(kb(q*7.+vec2(0.,uTime*.25))*.62+d*.3)*.85);c=mix(c,vec3(.93,.95,.97)*(.86+.16*kb(q*58.)),kf);
 kirT=max(max(toz,cm),max(max(ks*.7,tz),kf));kopT=kf;return c;}
`;
const V={'#include <begin_vertex>':'#include <begin_vertex>\n bP=position;bN=normal;'},VP='varying vec3 bP,bN;\n',SON='\n roughnessFactor=mix(roughnessFactor,.93,kirT);metalnessFactor*=1.-kirT;';
// uygulanacağı yer maskeleri: iç döşeme kirlenmez
const DIS='clamp(smoothstep(uKb.x-.075,uKb.x-.035,abs(bP.x))+smoothstep(uKb.y-.34,uKb.y-.24,abs(bP.z))*step(bP.y,uKb.z-.03)+(1.-smoothstep(uKb.w-.14,uKb.w-.1,bP.y)),0.,1.)';
const KROM=' float kr=smoothstep(.27,.33,vColor.r)*step(vColor.r,vColor.b)*(1.-smoothstep(.8,.86,vColor.r));metalnessFactor=mix(metalnessFactor,1.,kr);roughnessFactor=mix(roughnessFactor,.16,kr);';
const TUR={trim:{key:'kromK',karsiz:1,f:{'#include <metalnessmap_fragment>':'#include <metalnessmap_fragment>\n'+KROM+` {float ic_=(1.-${DIS})*(1.-kr)*exp(-length(vViewPosition)*.5);vec3 an=abs(bN);vec2 fq=an.y>.6?bP.xz:an.x>.6?bP.zy:bP.xy;float gr=kb(fq*310.)*.5+kb(fq*vec2(620.,160.))*.3+kb(fq*60.)*.2;diffuseColor.rgb*=mix(1.,.55+.9*gr,ic_);roughnessFactor=mix(roughnessFactor,.96,ic_*.8);} diffuseColor.rgb=kirle(diffuseColor.rgb,bP,normalize(bN),${DIS});`+SON}},
 cam:{key:'camK',f:{'#include <metalnessmap_fragment>':'#include <metalnessmap_fragment>\n diffuseColor.rgb=kirle(diffuseColor.rgb,bP,normalize(bN+vec3(0.,0.,.0001)),.8);diffuseColor.a=max(diffuseColor.a,kirT*.9);'+SON}},
 icam:{key:'icamK',karsiz:1,f:{'#include <metalnessmap_fragment>':'#include <metalnessmap_fragment>\n diffuseColor.rgb=kirle(diffuseColor.rgb,bP,normalize(bN+vec3(0.,0.,.0001)),.8);diffuseColor.a=max(diffuseColor.a,min(kirT*1.3+kopT*.3,.62));'+SON}},
 // tekerlek kendi ekseninde döner: kir yarıçapa göre
 teker:{key:'tekK',f:{'#include <metalnessmap_fragment>':`#include <metalnessmap_fragment>
 {float km=dot(uKs,vec4(.25)),ko=dot(uKo,vec4(.25)),sp=kb(bP.yz*13.)*.55+kb(bP.yz*37.+bP.x*9.)*.45,y=length(bP.yz)/uKb.w;float cm=smoothstep(0.,.2,uKir.y*1.25-.22+(sp-.5)*.9+(y-.7)*.3)*smoothstep(0.,.07,uKir.y)*km,toz=clamp(uKir.x*(.34+.5*sp),0.,.85)*km,tz=uKir.z*.6*smoothstep(.15,.8,sp)*km,ks=uKir.w*.7*smoothstep(.2,.6,sp)*km,kf=smoothstep(.3,.5,ko*1.2-sp*.5);
 vec3 c=diffuseColor.rgb;c=mix(c,vec3(.44,.355,.245),toz);c=mix(c,vec3(.27,.262,.25),ks);c=mix(c,vec3(.115,.083,.055)*(.7+.6*sp),cm*.95);c=mix(c,vec3(.66,.65,.62),tz);c=mix(c,vec3(.93,.95,.97),kf);diffuseColor.rgb=c;kirT=max(max(cm,toz),max(max(tz,ks),kf));}`+SON}}};
const K0=s=>({uKir:{value:new T.Vector4()},uKs:{value:new T.Vector4(1,1,1,1)},uKo:{value:new T.Vector4()},uKb:{value:new T.Vector4(s.W/2,s.L/2,s.belt||1,s.wr||.3)},uKw:{value:new T.Vector2(s.wb?.[0]??1,s.wb?.[1]??-1)}});
export const kirU=s=>K0(s);
const yama=(m,t,u)=>{patch(m,{key:TUR[t].key,karsiz:TUR[t].karsiz,vp:VP,v:V,fp:VP+KIRG,f:TUR[t].f,u});m.needsUpdate=true;return m},bag=new WeakSet,kop=(m,t,u)=>{const k=yama(m.clone(),t,u);bag.add(k);return k};
// aracın tampon, cam ve tekerleklerini kendi kirli malzemesine geçirir (yalnız oyuncunun araçları)
export function hazir(c){if(!c.kU||c.s.boat||!c.mT)return;const u=c.kU;if(!c.kM){const M=c.mT.material,y=c.kM=kop(M,'trim',u);for(const e of c.body.children)if(e.isMesh&&e.material===M&&e!==c.si)e.material=y}
  if(c.mG&&!c.s.tractor){if(c.film&&!bag.has(c.film)){yama(c.film,'cam',u);bag.add(c.film)}if(!c.film&&!c.camK)c.camK=kop(c.cam0,'cam',u);if(!c.icK)c.icK=kop(c.cam1,'icam',u);const k=c.ck;c.ck=null;c.cockpit(k)}
  icTak(c);let w=null;for(const h of c.wh||[]){const q=h.children?.[0];if(!q?.isMesh||bag.has(q.material))continue;w??=kop(q.material,'teker',u);q.material=w}}
// ---------- birikme ----------
let G,H,sT=0,ev0=null,uy=0;const ad=c=>c===G.uno?'uno':c.kay?'a'+(G.ev.arac||[]).indexOf(c.kay):null;
export function initKir(g,c){G=g;H=c.H;G.kir={hazir,temizle,deger:c=>c.kU?.uKir.value}}
export function temizle(c){const u=c.kU;if(!u)return;u.uKir.value.set(0,0,0,0);u.uKs.value.set(1,1,1,1);u.uKo.value.set(0,0,0,0);const a=ad(c);if(a&&G.ev.kir)delete G.ev.kir[a]}
export const toplam=c=>{const v=c.kU?.uKir.value;return v?Math.min(1,v.x*.55+v.y+v.z*.7+v.w*.7):0};
function yukle(c){const a=ad(c),v=a&&G.ev.kir?.[a];c.kE=G.ev;if(!c.kU)return;if(v)c.kU.uKir.value.fromArray(v);else if(a)c.kU.uKir.value.set(.06,0,0,0);if(c===G.uno||c===G.P.car)hazir(c);else if(v&&c.kay)hazir(c)}
export function kirTick(dt,cars){const P=G.P,c=P.car;for(const q of cars)if(q.icD){if(q.asT)q.asT.visible=!!q.ck&&!(q.door>.02);q.icD.visible=q===c||q.door>.02||Math.abs(q.x-P.x)+Math.abs(q.z-P.z)<9}if(c?.buz>.35&&!G.ev.karU){G.ev.karU=1;H.toast('Yol buz gibi, erken fren yap. Sanayide kış lastiği var',4200)}
  if(c?.kU&&!c.s.boat&&!G.room){if(c.kE!==G.ev||!c.kM){yukle(c);hazir(c)}const v=c.kU.uKir.value,m=Math.min(40,Math.abs(c.vf||0))*dt,wet=U.uWet.value,kar=U.uKar.value,kuru=1-clamp(wet*1.6),hz=clamp(Math.abs(c.vf||0)/9,.35,1.3);
    if(m>0&&!c.hava){const ek=(k,r)=>{v[k]+=(1-v[k])*r*m*hz};if(c.salt){ek('z',.0016);if(wet>.3)ek('y',.0006)}else if(!c.road){ek('x',.00115*kuru);ek('y',.0019*clamp(wet*1.5));if(kar>.3)ek('w',.0013)}else{ek('x',.000045*kuru);ek('y',.00013*clamp(wet*1.5-.2));if(kar>.3)ek('w',.00075)}}
    if(c.kE===G.ev&&toplam(c)>.72&&!c.kUy&&(uy-=dt)<0){c.kUy=1;uy=240;H.toast('Araba çamur içinde kaldı, sanayideki oto yıkama temizler')}if(toplam(c)<.3)c.kUy=0}
  if((sT-=dt)<0){sT=1.5;if(ev0!==G.ev){ev0=G.ev;for(const c of cars)if(c===G.uno||c.kay)yukle(c)}const r=G.sky?.rain||0;for(const c of cars){if(!c.kU)continue;const a=ad(c);if(!a&&c!==P.car)continue;if(c.kE!==G.ev)yukle(c);const v=c.kU.uKir.value;if(r>.25&&!G.room){v.x=Math.max(0,v.x-.011*r);v.z=Math.max(0,v.z-.008*r)}if(U.uKar.value<.1)v.w=Math.max(0,v.w-.002);if(c.kM)hazir(c);if(a)(G.ev.kir??={})[a]=[v.x,v.y,v.z,v.w].map(x=>+x.toFixed(3))}}}
