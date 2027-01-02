// Görüntü zinciri: HDR sahne -> bloom -> renk/huzme/vinyet
import * as T from 'three';import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {U} from './util.js';import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
// Yarı çözünürlükte ortam gölgesi (SSAO): derinlikten normal, 9 örnek, derinliğe duyarlı bulanıklık
class AO extends Pass{constructor(cam,s){super();this.cam=cam;this.needsSwap=false;const o={type:T.UnsignedByteType,depthBuffer:false};this.a=new T.WebGLRenderTarget(s.x>>1,s.y>>1,o);this.b=this.a.clone();const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.u={d:{value:null},px:{value:new T.Vector2},pi:{value:new T.Matrix4},pr:{value:new T.Matrix4},rad:{value:.55}};
    this.q=new FullScreenQuad(new T.ShaderMaterial({uniforms:this.u,vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D d;uniform vec2 px;uniform mat4 pi,pr;uniform float rad;
      vec3 P(vec2 u){vec4 p=pi*vec4(vec3(u,texture2D(d,u).x)*2.-1.,1.);return p.xyz/p.w;}
      void main(){float z=texture2D(d,v).x;if(z>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=P(v);if(p.z<-90.){gl_FragColor=vec4(1.);return;}
        vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,e=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
        float h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;float r=clamp(rad*pr[1][1]*.5/-p.z,.006,.16),o=0.;float as=px.x/px.y;
        for(int i=0;i<9;i++){float f=(float(i)+.6)/9.,g=h+float(i)*2.399;vec2 u=v+vec2(cos(g)*as,sin(g))*r*f;vec3 q=P(u)-p;float l=length(q);o+=max(0.,dot(n,q)/(l+.02)-.09)*smoothstep(rad*1.9,rad*.4,l);}
        gl_FragColor=vec4(vec3(clamp(1.-o/9.*1.75,0.,1.)),1.);}`}));
    this.u2={t:{value:this.a.texture},d:this.u.d,px:this.u.px,nf:{value:new T.Vector2}};this.q2=new FullScreenQuad(new T.ShaderMaterial({uniforms:this.u2,vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t,d;uniform vec2 px,nf;float L(vec2 u){float z=texture2D(d,u).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
      void main(){float z=L(v),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=v+(vec2(float(i),float(j))+.5)*px;float k=max(.001,1.-abs(L(u)-z)/(.04*z+.05));s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`}))}
  setSize(w,h){w=Math.max(2,w>>1);h=Math.max(2,h>>1);this.a.setSize(w,h);this.b.setSize(w,h);this.u.px.value.set(1/w,1/h)}
  render(r,w,rd){this.u.d.value=rd.depthTexture;this.u.pi.value.copy(this.cam.projectionMatrixInverse);this.u.pr.value.copy(this.cam.projectionMatrix);this.u2.nf.value.set(this.cam.near,this.cam.far);r.setRenderTarget(this.a);this.q.render(r);r.setRenderTarget(this.b);this.q2.render(r)}}
export class Post{
  constructor(r,scene,cam,q){this.r=r;this.cam=cam;this.q=q;const s=r.getDrawingBufferSize(new T.Vector2);const rt=new T.WebGLRenderTarget(s.x,s.y,{type:T.HalfFloatType,samples:q.msaa});if(q.ao)rt.depthTexture=new T.DepthTexture(s.x,s.y,T.UnsignedIntType);this.c=new EffectComposer(r,rt);this.c.addPass(new RenderPass(scene,cam));if(q.ao){this.ao=new AO(cam,s);this.c.addPass(this.ao)}
    if(q.bloom){this.b=new UnrealBloomPass(new T.Vector2(s.x/2,s.y/2),.22,.7,1.0);const h=this.b.materialHighPassFilter;h.fragmentShader=h.fragmentShader.replace(/vec4 texel = texture2D\( tDiffuse, vUv \);/,'vec4 texel=texture2D(tDiffuse,vUv);texel.r=texel.r>=0.&&texel.r<6e4?texel.r:0.;texel.g=texel.g>=0.&&texel.g<6e4?texel.g:0.;texel.b=texel.b>=0.&&texel.b<6e4?texel.b:0.;');this.c.addPass(this.b)}
    this.f=new ShaderPass({uniforms:{tDiffuse:{value:null},ex:{value:1},sp:{value:0},sun:{value:new T.Vector3()},glow:U.uGlow,night:U.uNight,t:U.uTime,asp:{value:1},hurt:{value:0},fade:{value:0},rays:{value:q.rays?1:0},ao:{value:q.ao?1:0},tAO:{value:null},grey:{value:0},dof:{value:0},px:{value:new T.Vector2(.001,.001)},sic:{value:0},dml:{value:0},mrc:{value:0},yans:{value:0},yer:{value:0},ufk:{value:.5},tD:{value:null},pi:{value:new T.Matrix4},pr:{value:new T.Matrix4},vi:{value:new T.Matrix4},vw:{value:new T.Matrix4},kes:{value:q.tex<512?0:.35}},
      vertexShader:'varying vec2 vUv0;void main(){vUv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 vUv0;uniform sampler2D tDiffuse;uniform sampler2D tAO;uniform float ex,sp,night,t,asp,hurt,fade,rays,ao,grey;uniform vec3 sun,glow;uniform vec2 px;uniform float kes,sic,dml,mrc,yans,yer,ufk;uniform sampler2D tD;uniform mat4 pi,pr,vi,vw;
      float kH(vec2 p){return fract(sin(dot(p,vec2(27.17,91.33)))*4758.545);}float kN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kH(i),kH(i+vec2(1.,0.)),f.x),mix(kH(i+vec2(0.,1.)),kH(i+1.),f.x),f.y);}
      vec3 VP(vec2 u){vec4 p=pi*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return p.xyz/p.w;}
      // ıslak zeminde ekran içi yansıma: yalnız yere bakan pikseller, 18 adım
      vec3 yansi(vec2 u,vec3 c){float z=texture2D(tD,u).x;if(z>=.99995)return c;vec3 p=VP(u);if(p.z<-75.)return c;vec3 w=(vi*vec4(p,1.)).xyz;if(abs(w.y-yer)>.45)return c;vec3 a=VP(u+vec2(px.x*2.,0.))-p,b=VP(u+vec2(0.,px.y*2.))-p;vec3 n=normalize(cross(a,b));float ny=abs(dot(n,vw[1].xyz));if(ny<.9)return c;
        float q=kN(w.xz*.19+3.)*.62+kN(w.xz*.83+11.)*.28+kN(w.xz*3.1)*.1,su=smoothstep(.55,.60,q);vec3 N=vw[1].xyz;N=normalize(N+(vw*vec4(kN(w.xz*3.+t*1.3)-.5,0.,kN(w.zx*3.-t*1.1)-.5,0.)).xyz*mix(.10,.025,su));vec3 v=normalize(p),r=reflect(v,N);float F=(.05+.85*pow(1.-max(dot(-v,N),0.),3.))*mix(.34,1.,su)*yans*smoothstep(75.,45.,-p.z);
        float s=.16,l=.12+.2*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec2 h=vec2(-1.);for(int i=0;i<18;i++){vec3 k=p+r*l;vec4 o=pr*vec4(k,1.);vec2 g=o.xy/o.w*.5+.5;if(g.x<0.||g.x>1.||g.y>1.||g.y<0.||o.w<0.)break;float d=VP(g).z-k.z;if(d>0.&&d<s*1.6+.25){float lo=l-s,hi=l;for(int j=0;j<4;j++){float m=(lo+hi)*.5;vec3 y=p+r*m;vec4 e=pr*vec4(y,1.);vec2 f=e.xy/e.w*.5+.5;if(VP(f).z-y.z>0.){hi=m;h=f;}else lo=m;}if(h.x<0.)h=g;break;}s*=1.27;l+=s;}
        if(h.x<0.)return c;float ke=smoothstep(0.,.08,min(h.x,1.-h.x))*smoothstep(0.,.1,1.-h.y);vec3 R=min(texture2D(tDiffuse,h).rgb,vec3(5.));R=(R+min(texture2D(tDiffuse,h+vec2(0.,px.y*3.)).rgb,vec3(5.))+min(texture2D(tDiffuse,h-vec2(0.,px.y*3.)).rgb,vec3(5.)))/3.;return mix(c,R,clamp(F*ke,0.,.9));}
      vec3 aces(vec3 x){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      void main(){vec2 v=vUv0;
        // sıcak havada ufuk çizgisi titrer
        if(sic>.01){float b=exp(-pow((v.y-ufk+.022)/.030,2.))*sic;v.x+=(sin(v.y*900.+t*9.+sin(v.x*60.)*2.)+sin(v.y*520.-t*6.3))*.00055*b;v.y+=sin(v.x*210.+t*7.)*.0005*b;}
        // yağmurda merceğe düşen damlalar
        if(dml>.02){for(int i=0;i<2;i++){float fi=float(i);vec2 g=vec2(v.x*asp,v.y)*(5.5+fi*4.5);float ko=floor(g.x);g.y+=t*(.035+.05*kH(vec2(ko,fi)))*(1.+fi);vec2 ic=floor(g),f=fract(g)-.5;float h=kH(ic+fi*17.);if(h<.30*dml){vec2 o=(vec2(kH(ic+3.),kH(ic+5.))-.5)*.5;vec2 e=f-o;e.y*=.82;float l=length(e),ra=.07+.13*kH(ic+9.),om=.5+.5*sin(t*.5+h*60.);float m=smoothstep(ra,ra*.55,l)*om;v-=e*m*.16;}}}
        vec2 d=v-.5;vec3 c;
        if(sp>.02){c=vec3(0.);float r=dot(d,d);for(int i=0;i<6;i++)c+=texture2D(tDiffuse,v-d*r*sp*.22*float(i)/6.).rgb;c/=6.;}else{c=texture2D(tDiffuse,v).rgb;if(kes>.01){vec3 a1=texture2D(tDiffuse,v+vec2(px.x,0.)).rgb,a2=texture2D(tDiffuse,v-vec2(px.x,0.)).rgb,a3=texture2D(tDiffuse,v+vec2(0.,px.y)).rgb,a4=texture2D(tDiffuse,v-vec2(0.,px.y)).rgb;vec3 mn=min(c,min(min(a1,a2),min(a3,a4))),mx=max(c,max(max(a1,a2),max(a3,a4)));c=clamp(c+(c*4.-a1-a2-a3-a4)*kes*.5,mn*.9,mx*1.06);}}
        if(yans>.02)c=yansi(v,c);
        if(ao>.5){float a=texture2D(tAO,v).r;float lm=dot(c,vec3(.3,.6,.1));c*=mix(1.,a,.85*(1.-smoothstep(1.,4.,lm)));}
        if(rays>.5&&sun.z>.01){vec2 s=(sun.xy-v)/14.;vec2 p=v;float dc=1.;vec3 g=vec3(0.);for(int i=0;i<14;i++){p+=s;vec3 q=min(texture2D(tDiffuse,p).rgb,vec3(6.));g+=max(q-1.15,0.)*dc;dc*=.9;}c+=g*glow*.045*sun.z*smoothstep(1.3,.0,length((v-sun.xy)*vec2(asp,1.)));}
        // mercek parlaması: güneş görünüyorsa karşı tarafa renkli halkalar
        if(mrc>.5&&sun.z>.35&&night<.9){vec2 s=sun.xy;float g=0.;for(int i=0;i<4;i++){vec2 q=s+vec2(i<2?.004:-.004,(i==1||i==3)?.006:-.006);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)g+=.25*smoothstep(3.,9.,dot(texture2D(tDiffuse,q).rgb,vec3(.33)));}if(g>.01){vec2 A=vec2(asp,1.),e=(.5-s);vec3 m=vec3(0.);float l;
          l=length((v-s-e*.62)*A);m+=vec3(.9,.55,.25)*smoothstep(.055,.03,l)*.05;l=length((v-s-e*1.35)*A);m+=vec3(.3,.7,.5)*(smoothstep(.10,.085,l)-smoothstep(.085,.05,l)*.7)*.045;l=length((v-s-e*1.72)*A);m+=vec3(.5,.45,.9)*smoothstep(.03,.012,l)*.07;l=length((v-s-e*2.15)*A);m+=vec3(.9,.5,.3)*(smoothstep(.19,.17,l)-smoothstep(.17,.11,l)*.8)*.03;
          vec2 k=(v-s)*A;m+=vec3(1.,.75,.5)*exp(-abs(k.y)*95.)*exp(-abs(k.x)*3.6)*.16;c+=m*g*(1.+glow);}}
        c.r=c.r>=0.&&c.r<6e4?c.r:0.;c.g=c.g>=0.&&c.g<6e4?c.g:0.;c.b=c.b>=0.&&c.b<6e4?c.b:0.;c*=ex*1.1;c=aces(c);
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.97);c=mix(c,c*c*(3.-2.*c),.22);
        c=mix(c,c*vec3(1.035,1.0,.95)+vec3(.0,.004,.012)*(1.-l),.8*(1.-night));c=mix(c,c*vec3(.93,.98,1.08),night*.6);
        c*=1.-smoothstep(.25,.95,length(d*vec2(min(asp,1.4),1.1)))*.42;
        c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.04,1.,.94),grey);c=mix(c,vec3(.55,.02,.0),hurt*smoothstep(.2,.75,length(d))*.7);
        c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;gl_FragColor=vec4(c*(1.-fade),1.);}`});
    this.c.addPass(this.f);this.f.renderToScreen=true;{const y=this.c.renderTarget1;y.depthTexture?.dispose();y.depthTexture=null;y.depthBuffer=false;y.samples=0;y.setSize(1,1)} // ikinci tampona hiç yazılmaz: yer tutmasın
   this.u=this.f.uniforms;if(this.ao){this.u.tAO.value=this.ao.b.texture;this.u.tD.value=this.c.renderTarget2.depthTexture}}
  // ağır efektleri oyun sırasında kapat
  kis(n){if(this.b)this.b.enabled=false;this.u.rays.value=0;this.aoKapa();if(n>1)for(const t of[this.c.renderTarget1,this.c.renderTarget2])if(t.samples){t.samples=0;t.dispose()}}
  size(w,h,pr){this.c.setPixelRatio(pr);this.c.setSize(w,h);this.c.renderTarget1.setSize(1,1);this.u.asp.value=w/h;this.u.px.value.set(1/(w*pr),1/(h*pr))}
  // AO derinliği okuyamayan telefonda ekran kararmasın: orta parçayı oku, simsiyahsa kapat
  aoSina(){if(!this.ao||!this.ao.enabled)return;const t=this.ao.b,b=new Uint8Array(1024);try{this.r.readRenderTargetPixels(t,t.width/2-8|0,t.height/2-8|0,16,16,b)}catch{return}let m=0;for(let i=0;i<1024;i+=4)m=Math.max(m,b[i]);if(m<14)this.aoKapa()}
  aoKapa(){if(this.ao){this.ao.enabled=false;this.u.yans.value=0;this.u.ao.value=0}}
  render(ex){const v=this.v??=new T.Vector3;this.u.ex.value=ex;v.copy(this.cam.position).addScaledVector(U.uSun.value,900).project(this.cam);const f=this.f3??=new T.Vector3;this.cam.getWorldDirection(f);const d=f.dot(U.uSun.value);this.u.sun.value.set(v.x*.5+.5,v.y*.5+.5,U.uSun.value.y>-.03?Math.max(0,d)*Math.min(1,(U.uSun.value.y+.03)*8):0);if(this.u.yans.value>.02){const c=this.cam;this.u.pi.value.copy(c.projectionMatrixInverse);this.u.pr.value.copy(c.projectionMatrix);this.u.vi.value.copy(c.matrixWorld);this.u.vw.value.copy(c.matrixWorldInverse)}this.c.writeBuffer=this.c.renderTarget1;this.c.readBuffer=this.c.renderTarget2;this.c.render()}
}
