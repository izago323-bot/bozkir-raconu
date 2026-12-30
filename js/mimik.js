// Can'ın mimikleri: göz kırpma, konuşma, çiğneme, gülümseme ve kavga izi. Kendi ten dokusunun önden görünüşü kaydırılır; durgun yüz hiç değişmez
import * as T from 'three';import {clamp,damp} from './util.js';
export const MU={yT:{value:null},yV:{value:0}};
export function yukle(){new T.TextureLoader().load('./assets/yuz.jpg',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;MU.yT.value=t;MU.yV.value=1})}
export const GLM=`uniform sampler2D yT;uniform float yV;uniform vec4 mm;
 vec3 yS(vec2 p){return texture2D(yT,vec2((p.x+.0704)/.1536,(p.y-1.5744)/.192)).rgb;}
 float yN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(27.1,91.3)),dot(i+vec2(1.,0.),vec2(27.1,91.3)),dot(i+vec2(0.,1.),vec2(27.1,91.3)),dot(i+1.,vec2(27.1,91.3))))*4758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
 float yG(vec2 p,vec2 c,vec2 r){vec2 q=(p-c)/r;return exp(-dot(q,q));}
 vec3 goz(vec3 c,vec2 p,vec2 e,float k){float u=(p.x-e.x)/.0165,a=1.-u*u;if(a<=0.||k<.02)return c;float up=e.y+.0052*a,lo=e.y-.0040*a,ub=up+.0055,L=mix(up,lo,k);if(p.y>ub||p.y<L-.0012)return c;
  float v=(p.y-L)/max(ub-L,.0005);vec3 s=yS(vec2(p.x,mix(up+.0022,ub,clamp(v,0.,1.))));s*=1.-.10*sin(clamp(v,0.,1.)*3.14)*k;float lash=1.-smoothstep(.0003,.0013,abs(p.y-L));s=mix(s,vec3(.018,.012,.010),lash*.85*smoothstep(0.,.25,a));return mix(c,s,smoothstep(.02,.2,a)*smoothstep(-.0012,-.0004,p.y-L)*smoothstep(.02,.12,k));}
 vec3 mimik(vec3 c,vec3 b){if(yV<.5||b.z<.03||b.y<1.576||b.y>1.765||abs(b.x-.009)>.068)return c;vec2 p=b.xy;
  c=goz(c,p,vec2(-.0262,1.6983),mm.x);c=goz(c,p,vec2(.0440,1.6980),mm.x);
  float x=p.x-.0100,sg=mm.z*.0032*smoothstep(.010,.026,abs(x))*(1.-smoothstep(.034,.046,abs(x)));float y=p.y-sg*exp(-pow((p.y-1.632)/.012,2.));
  float lip=1.6306-1.6*x*x,W=.0265+max(0.,lip-y)*1.1,u=x/W,o=mm.y*.0165*pow(max(0.,1.-u*u),.75);
  if((o>.0002||sg>.0002)&&y<lip+.004&&y>1.5815){float yl=lip-o,g=smoothstep(1.5815,1.586,y);vec3 s;
   if(y>=lip)s=yS(vec2(p.x,y));else if(y>yl){float d=(lip-y)/max(o,.0001),dis=smoothstep(.0045,.0075,o)*(1.-smoothstep(.0028,.0036,lip-y))*(1.-smoothstep(.55,.8,abs(u)));s=mix(vec3(.030,.008,.007),vec3(.19,.055,.05),smoothstep(.55,1.,d)*smoothstep(.006,.011,o));s=mix(s,vec3(.60,.55,.47)*(1.-.25*abs(u)),dis);s=mix(yS(vec2(p.x,lip-.0006))*.55,s,smoothstep(.0008,.0022,o));}
   else s=yS(vec2(p.x,mix(1.5815,lip-.0004,(y-1.5815)/max(yl-1.5815,.001))));
   c=mix(c,s,g);}
  else if(sg>.0002&&y>=lip)c=mix(c,yS(vec2(p.x,y)),smoothstep(1.650,1.644,p.y));
  float h=mm.w;if(h>.01){float n=yN(p*260.),n2=yN(p*900.);vec3 mor=mix(vec3(.80,.74,.42),vec3(.50,.27,.40),smoothstep(.15,.6,h));
   float a=yG(p,vec2(.0530,1.6845),vec2(.0125,.0085))*(.6+.6*n)*smoothstep(.02,.35,h);
   float gz=yG(p,vec2(-.0275,1.6935),vec2(.0175,.0085))*(.65+.5*n)*smoothstep(.35,.75,h)*(1.-.9*smoothstep(.0045,.0025,abs(p.y-1.6985))*step(abs(p.x+.026),.013));
   float ce=yG(p,vec2(-.036,1.625),vec2(.012,.009))*(.4+.8*n)*smoothstep(.55,.95,h);c*=mix(vec3(1.),mor,clamp((a+gz+ce)*.95,0.,.9));
   vec2 q=p-vec2(.0545,1.7165);q=vec2(q.x*.90+q.y*.43,-q.x*.43+q.y*.90);float ks=(1.-smoothstep(.0005,.0014,abs(q.y+.0004*sin(q.x*900.))))*(1.-smoothstep(.0045,.0065,abs(q.x)))*smoothstep(.2,.45,h);c=mix(c,vec3(.16,.022,.018),ks*.9);
   float sy=(1.-smoothstep(.35,.62,yN(vec2(p.x*330.+p.y*160.,p.y*1500.))))*yG(p,vec2(.0500,1.6800),vec2(.0095,.0055))*smoothstep(.12,.4,h);c=mix(c,vec3(.33,.07,.05),clamp(sy*.95,0.,.75));
   float dl=yG(p,vec2(.0185,1.6275),vec2(.0022,.0030))*smoothstep(.1,.3,h)+(1.-smoothstep(.0006,.0014,abs(p.x-.0190-.0004*sin(p.y*900.))))*step(p.y,1.6275)*smoothstep(1.6275-.010*h,1.6275-.008*h,p.y)*smoothstep(.45,.7,h);c=mix(c,vec3(.17,.015,.013)*(.8+.4*n2),clamp(dl,0.,.88));
   float br=yG(p,vec2(-.0010,1.6545),vec2(.0022,.0035))*smoothstep(.6,.85,h);c=mix(c,vec3(.20,.022,.018),br*.75);
   c=mix(c,c*vec3(1.08,.80,.76),yG(p,vec2(.0195,1.6275),vec2(.008,.006))*smoothstep(.05,.3,h)*.8);}
  return c;}
`;
// her karede: v=(göz, çene, gülüş, yara)
export function mimikTick(r,v,dt){r.bl-=dt;if(r.bl<-.17)r.bl=1.7+Math.random()*4.2;let b=r.shut?1:r.bl<0?Math.sin(clamp(-r.bl/.17)*Math.PI):0,j=0;
  // lokma ağza gelince açılır, çekilince çiğner
  let d=9;for(let i=0;i<2;i++)if(r.ik[i]&&r.ikw[i]>.5&&!r.fpEl)d=Math.min(d,r.ikt[i].distanceTo(r.agiz(r.mA??=new T.Vector3)));
  // uzun süre ağız yanında duran el lokma değildir (telefon, düşünme)
  if(d<.27){r.lok=(r.lok||0)+dt;if(r.lok<.9)j=clamp((.27-d)/.07)*.62}else{if(r.lok>.12&&r.lok<2.6)r.cig=2.6;r.lok=0}
  if(r.talk>.1)j=Math.max(j,clamp(.26+.30*Math.sin(r.t*15.3)+.22*Math.sin(r.t*26.1+1)+.1*Math.sin(r.t*7.1))*.72);else if(r.cig>0){r.cig-=dt;j=Math.max(j,.10+.10*Math.sin(r.t*10.5))}
  if(r.aci>.05){j=Math.max(j,Math.min(.6,r.aci));b=Math.max(b,Math.min(.8,r.aci*1.5))}
  v.x=b;v.y=damp(v.y,j,24,dt);v.z=damp(v.z,r.smile||0,4,dt)}
// yırtık ve sıyrık: yr=(yırtık, düşme sıyrığı, kurşun). d>0 deliğin içi
export const YR={value:new T.Vector4};
export const YGL=`uniform vec4 yr;
 float yH(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.)),l=mix(fract(sin(a)*43758.5),fract(sin(a+1.)*43758.5),f.x);vec2 m=mix(l.xz,l.yw,f.y);return mix(m.x,m.y,f.z);}
 float y1(vec3 p,vec3 c,vec3 r,float e){float k=smoothstep(e,e+.18,yr.x);return k<=0.?-1.:1.-length((p-c)/r)-(1.-k)*1.2;}
 float yD(vec3 p){if(yr.x<.1)return -1.;float d=y1(vec3(p.x+(p.y-1.3)*.55,p.yz),vec3(-.045,1.30,.13),vec3(.026,.085,.07),.12);d=max(d,y1(p,vec3(-.315,1.25,-.09),vec3(.06,.065,.06),.25));d=max(d,y1(p,vec3(.115,.57,.07),vec3(.052,.036,.07),.38));d=max(d,y1(p,vec3(.17,1.47,.01),vec3(.06,.03,.07),.5));d=max(d,y1(p,vec3(-.12,.60,.07),vec3(.055,.045,.07),.62));d=max(d,y1(p,vec3(.34,1.21,-.08),vec3(.05,.07,.06),.7));d=max(d,y1(p,vec3(-.10,.82,.09),vec3(.045,.02,.07),.8));return d<-.6?-1.:d+(yH(p*70.)-.5)*.55+(yH(p*210.)-.5)*.25;}
 // diz, dirsek, avuç içi çevresi sıyrığı
 float yS_(vec3 p){float d=max(1.-length((p-vec3(-.315,1.25,-.09))/vec3(.07)),max(1.-length((p-vec3(.115,.57,.07))/vec3(.07,.06,.08)),1.-length((p-vec3(-.12,.60,.07))/vec3(.06,.06,.08))));d=max(d,1.-length((p-vec3(.34,1.21,-.08))/vec3(.06,.08,.07)));return smoothstep(.0,.5,d)*smoothstep(.35,.6,yH(p*vec3(60.,260.,60.)))*max(yr.y,yr.x*.45);}
 float yK(vec3 p){float n=(yH(p*55.)-.5)*.5,a=1.-length((p-vec3(.215,1.42,.0))/vec3(.055,.06,.1))+n,b=1.-length((p-vec3(-.14,1.12,.08))/vec3(.045,.055,.08))+n;return max(smoothstep(0.,.35,a)*smoothstep(.02,.3,yr.z),smoothstep(0.,.35,b)*smoothstep(.4,.65,yr.z));}
 vec3 yirtik(vec3 c,vec3 p,vec3 ten){float d=yD(p);if(d>-.12){c=mix(c,c*.45,smoothstep(-.12,0.,d));vec3 t=ten*mix(.62,1.,smoothstep(.0,.3,d));t=mix(t,vec3(.36,.07,.05),yS_(p)*.8);float ip=step(.62,yH(p*vec3(30.,420.,30.)))*(1.-smoothstep(.1,.3,d));t=mix(t,c*1.5+.05,ip*.8);c=mix(c,t,smoothstep(0.,.03,d));}return mix(c,vec3(.13,.012,.01),yK(p)*.8);}
`;
