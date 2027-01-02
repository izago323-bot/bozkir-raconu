// Gökyüzü, güneş/ay, bulut, ortam yansıması, sis, gece-gündüz ve hava
import * as T from 'three';import {U,clamp,lerp,sm,tx,TX} from './util.js';
const C=h=>new T.Color(h);
// Güneş yüksekliğine göre anahtar kareler
const K=[
 {e:-.28,z:C('#050915'),h:C('#101a30'),g:C('#16213c'),s:C('#8fa8dc'),si:1.5,hi:2.1,x:1.95},
 {e:-.08,z:C('#142348'),h:C('#5a4668'),g:C('#c0543c'),s:C('#8fa0d0'),si:.8,hi:1.95,x:1.66},
 {e:.02,z:C('#2c4680'),h:C('#d58a6a'),g:C('#ff8038'),s:C('#ff7a38'),si:2,hi:1.7,x:1.25},
 {e:.18,z:C('#406da8'),h:C('#e2bf9a'),g:C('#ffb870'),s:C('#ffb672'),si:4.2,hi:1.8,x:1.02},
 {e:.5,z:C('#4480bd'),h:C('#c3d2db'),g:C('#fff0d4'),s:C('#fff0da'),si:4.6,hi:1.7,x:.84},
 {e:1,z:C('#3f7ab8'),h:C('#bfd0dc'),g:C('#fff6e4'),s:C('#fff6ea'),si:4.8,hi:1.7,x:.8}];
export class Sky{
  constructor(scene,renderer,q){
    this.scene=scene;this.r=renderer;this.hour=17.6;this.cloud=.42;this.cloudT=.42;this.rain=0;this.rainT=0;this.speed=1/180;this.lastEnv=-9;
    this.zen=C('#000');this.hor=C('#000');this.exposure=1;
    this.u={zen:{value:this.zen},hor:{value:this.hor},glow:U.uGlow,sun:U.uSun,sunC:{value:C('#fff')},moon:{value:new T.Vector3()},t:U.uTime,night:U.uNight,cov:{value:.4},env:{value:0},bT:{value:tx('bulut',1,false)},aT:{value:tx('alev')},ba:{value:0}};for(const k of['bT','aT']){const t=this.u[k].value;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapT=T.ClampToEdgeWrapping;t.onUpdate=()=>{this.lastEnv=-9;t.onUpdate=null}}
    const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false,uniforms:this.u,
      vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p;}',
      fragmentShader:`varying vec3 d;uniform vec3 zen,hor,glow,sun,sunC,moon;uniform float t,night,cov,env,ba;uniform sampler2D bT,aT;
      float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*n2(p);p=m*p;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);float sd=max(dot(v,sun),0.);
        vec3 c=mix(hor,zen,pow(clamp(y*1.15,0.,1.),.52));
        float low=exp(-y*5.5);
        c+=glow*(pow(sd,6.)*.42*low+pow(sd,48.)*.45+pow(sd,3.)*.13*low)*(1.-night*.8);
        c+=sunC*smoothstep(.99955,.9998,sd)*28.*step(-.02,sun.y)*(1.-env);
        if(night>.05&&env<.5){vec2 g=vec2(atan(v.x,v.z)*70.,v.y*90.);vec2 id=floor(g);float s=h2(id);vec2 o=fract(g)-.5;c+=vec3(.8,.88,1.)*step(.93,s)*smoothstep(.09,.0,length(o))*night*smoothstep(.02,.3,y)*.35;
          float mb=dot(v,normalize(vec3(.6,.35,-.7)));float mw=fb(v.xz*3.+v.y*2.),mt=fb(v.zx*13.+v.y*9.+3.)*.7+fb(v.xz*31.+v.y*17.)*.3;float bnd=exp(-mb*mb*26.);float tz=smoothstep(.40,.60,mt)*exp(-mb*mb*230.);c+=(vec3(.15,.17,.26)*(.35+mw)+vec3(.20,.13,.10)*exp(-mb*mb*90.)*mw)*bnd*(1.-tz*.7)*smoothstep(.5,1.,night)*smoothstep(.02,.35,y)*.34;}
        float md=dot(v,moon);if(md>.9985&&night>.01){vec3 mr=normalize(cross(vec3(0.,1.,0.),moon)),mu=cross(moon,mr);vec2 mp=vec2(dot(v,mr),dot(v,mu))/.0195;float ml=length(mp);if(ml<1.06){float dz=smoothstep(1.03,.97,ml);float ma=smoothstep(.42,.62,fb(mp*1.5+4.2)*.8+n2(mp*2.1+9.)*.25);float kr=0.;for(int i=0;i<3;i++){float ks=3.+float(i)*4.;vec2 q=mp*ks,iq=floor(q),fq=fract(q)-.5-(vec2(h2(iq+3.),h2(iq+7.))-.5)*.5;float kd=length(fq),kz=.12+.2*h2(iq);kr+=(smoothstep(kz,kz*.8,kd)*-.10+smoothstep(kz*.35,.0,abs(kd-kz))*.16)*step(.45,h2(iq+1.));}float lm=sqrt(max(0.,1.-ml*ml));float ev=smoothstep(-.35,.5,mp.x*.75+mp.y*.25+lm*.8);c=mix(c,vec3(1.,.965,.89)*(1.-ma*.42+kr)*(.72+.4*lm)*ev*2.1+vec3(.02,.03,.05),dz*night);}}c+=vec3(.25,.32,.5)*pow(max(md,0.),160.)*night*.6;
        float saz=atan(sun.x,sun.z),vaz=atan(v.x,v.z),se=asin(clamp(v.y,-1.,1.))/1.5708;
        float ov=smoothstep(.55,.85,cov);
        // gün batımı fotoğrafı güneşin yönüne döner; ufuktaki binaların olduğu yerde sönümlenir
        float aw=smoothstep(-.17,-.02,sun.y)*(1.-smoothstep(.07,.24,sun.y))*(1.-ov);
        if(aw>.01&&v.y>0.){float du=fract((vaz-saz)/6.2832+.5);float ud=abs(du-.5);vec3 al=texture2D(aT,vec2(du,max(se,.004))).rgb;float mk=max(smoothstep(.15,.27,se),(1.-smoothstep(.09,.17,ud))*smoothstep(.0,.03,se));c=mix(c,al*vec3(1.42,1.28,1.2)*mix(.5,1.15,smoothstep(-.17,.03,sun.y)),aw*mk*.86);}
        // gerçek bulut fotoğrafı: örtü + aydınlık, güneşin o anki rengiyle boyanır
        if(v.y>0.){vec2 bb=texture2D(bT,vec2(fract(vaz/6.2832+ba),clamp(se,.004,.996))).rg;float az=bb.g*clamp(cov*2.3,0.,1.)*(1.-ov*.6)*(1.-aw*.75)*smoothstep(.0,.07,se);float bl=bb.r*bb.r;
          vec3 bs=hor*.42+zen*.34,bi=mix(sunC,vec3(1.),.45)*(1.02-.86*night)+glow*pow(sd,8.)*.35;vec3 cl=mix(bs,bi,smoothstep(.12,.95,bl));cl=mix(cl,hor,exp(-se*16.)*.7);c=mix(c,cl*(1.-night*.80),az);}
        if(v.y>.0&&ov>.01){vec2 p=v.xz/(v.y+.16)*1.25+t*.0045;float n=fb(p);float a=smoothstep(1.-cov-.12,1.-cov+.34,n+.12*fb(p*3.1));
          float sh=fb(p+sun.xz*.16);float li=clamp((n-sh)*2.6+.55,0.,1.);
          vec3 cl=mix(hor*.5+zen*.22,mix(sunC,vec3(1.),.35)*(.42+.62*(1.-night))+glow*.18,li);cl+=glow*pow(sd,10.)*.6*(1.-a)*(1.-night);
          c=mix(c,cl*(1.-night*.82),a*ov*smoothstep(.0,.16,v.y)*.9);}
        if(v.y<0.)c=mix(c,hor*vec3(.62,.54,.44),smoothstep(0.,-.12,v.y));
        gl_FragColor=vec4(c,1.);}`});
    this.mesh=new T.Mesh(new T.SphereGeometry(10,32,20),mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=-100;scene.add(this.mesh);
    // yıldızlar: gerçek gece fotoğrafından çıkarılmış yer, parlaklık ve renk
    fetch(TX.yol+'yildiz.bin').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(!b)return;const D=new DataView(b),n=b.byteLength/6|0,ps=new Float32Array(n*3),ks=new Float32Array(n*2);for(let i=0;i<n;i++){const a=D.getUint16(i*6,true)/65535*6.2832,e=Math.max(.06,D.getUint16(i*6+2,true)/65535*1.35-.22+.12*Math.sin(i));ps.set([Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],i*3);ks.set([D.getUint8(i*6+4)/255,(D.getUint8(i*6+5)-128)/127],i*2)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(ps,3));g.setAttribute('k',new T.BufferAttribute(ks,2));this.yU={...this.u,pr:{value:1}};const m=this.yil=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:this.yU,
        vertexShader:'attribute vec2 k;uniform float t,night,cov,ba,pr;uniform sampler2D bT;varying vec4 c;void main(){vec3 v=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(v,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);float e=asin(v.y)/1.5708;float b=texture2D(bT,vec2(fract(atan(v.x,v.z)/6.2832+ba),e)).g*clamp(cov*2.3,0.,1.);float h=fract(sin(dot(v.xz,vec2(41.3,289.1)))*4375.5);float tw=1.-(.12+.3*(1.-e))*(.5+.5*sin(t*(2.+h*5.)+h*60.));gl_PointSize=pr*(1.05+k.x*k.x*2.9);c=vec4(mix(vec3(.80,.89,1.),vec3(1.,.86,.68),clamp(k.y*1.6+.5,0.,1.)),(.14+k.x*1.1)*tw*smoothstep(.55,1.,night)*(1.-b)*(1.-smoothstep(.5,.75,cov))*smoothstep(.03,.22,v.y));}',
        fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*1.9,c.a*(1.-smoothstep(.15,1.,d)));}'}));m.frustumCulled=false;m.renderOrder=-99;scene.add(m)}).catch(()=>{});
    this.envScene=new T.Scene();this.envScene.add(new T.Mesh(this.mesh.geometry,mat));this.pm=new T.PMREMGenerator(renderer);
    this.sun=new T.DirectionalLight('#fff',3);this.sun.castShadow=q.shadow>0;const s=this.sun.shadow;s.mapSize.set(q.shadow||512,q.shadow||512);const R=this.R=q.shadowR;Object.assign(s.camera,{left:-R,right:R,top:R,bottom:-R,near:1,far:420});s.bias=-.0004;s.normalBias=.06;
    scene.add(this.sun,this.sun.target);this.hemi=new T.HemisphereLight('#fff','#a08a68',1);scene.add(this.hemi);
    scene.fog=new T.FogExp2('#ccc',.0013);
    // Yağmur
    const n=1400,p=new Float32Array(n*6),k=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random()*40,y=Math.random()*22,z=Math.random()*40;p.set([x,y,z,x,y,z],i*6);k[i*2+1]=1}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('k',new T.BufferAttribute(k,1));
    this.rainU={t:U.uTime,cam:U.uCam,a:{value:0}};this.rainM=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.rainU,
      vertexShader:'attribute float k;uniform float t;uniform vec3 cam;varying float f;void main(){vec3 p=position;p.y-=t*24.;p=mod(p-cam,vec3(40.,22.,40.))-vec3(20.,9.,20.)+cam;p.y+=k*.75;f=k;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:'uniform float a;varying float f;void main(){gl_FragColor=vec4(.72,.78,.86,a*.34*f);}'}));this.rainM.frustumCulled=false;this.rainM.visible=false;scene.add(this.rainM);
  }
  // İç mekân: gölge alanı daralır, ortam ışığı kısılır, sis kapanır
  setInside(R){this.in=R||null;const n=R?Math.min(R.dark?14:13,this.R0??=this.R):(this.R0??=this.R);this.R=n;const c=this.sun.shadow.camera;Object.assign(c,{left:-n,right:n,top:n,bottom:-n});c.updateProjectionMatrix();this.sun.shadow.normalBias=R?.02:.06;this.scene.environmentIntensity=R?(R.dark?.22:.42):.85}
  update(dt,focus){
    this.hour=(this.hour+dt*this.speed)%24;
    const a=(this.hour-6.2)/24*Math.PI*2; // 6.2'de doğuş
    const dir=new T.Vector3(Math.cos(a),Math.sin(a)*.86,.42).normalize(),e=dir.y;
    U.uSun.value.copy(dir);this.u.moon.value.set(-dir.x*.8,Math.max(.25,-dir.y),-.55).normalize();
    let i=0;while(i<K.length-2&&K[i+1].e<e)i++;const A=K[i],B=K[i+1],t=clamp((e-A.e)/(B.e-A.e));
    const night=1-sm(-.1,.08,e);U.uNight.value=night;
    this.cloud=lerp(this.cloud,this.cloudT,dt*.25);this.rain=lerp(this.rain,this.rainT,dt*.3);U.uWet.value=lerp(U.uWet.value,this.rainT,dt*.12);
    const ov=sm(.6,.95,this.cloud);
    this.zen.lerpColors(A.z,B.z,t);this.hor.lerpColors(A.h,B.h,t);U.uGlow.value.lerpColors(A.g,B.g,t);
    const gr=(this.hor.r+this.hor.g+this.hor.b)/3*.72;const g=C('#fff').setRGB(gr*.93,gr,gr*1.08);this.zen.lerp(g,ov*.8);this.hor.lerp(g,ov*.85);U.uGlow.value.lerp(g,ov*.9);
    this.u.ba.value=(U.uTime.value*.00022)%1;if(this.yil){this.yil.visible=night>.02&&!this.in;this.yU.pr.value=this.pr||1}this.u.sunC.value.lerpColors(A.s,B.s,t);this.u.cov.value=this.cloud;
    const mo=night>.75;const L=mo?this.u.moon.value:dir;
    this.sun.color.copy(this.u.sunC.value);this.sun.intensity=lerp(A.si,B.si,t)*(1-ov*.75)*lerp(1.14,1,night);
    this.exposure=lerp(A.x,B.x,t);
    this.hemi.color.copy(this.zen).lerp(this.hor,.55);this.hemi.groundColor.set('#a48a66').multiplyScalar(lerp(1,.3,night));this.hemi.intensity=lerp(A.hi,B.hi,t)*lerp(.68,.9,Math.max(night,ov*.7))*(1+night*1.1);
    if(this.in){const d=this.in.dark;this.hemi.intensity=d?2.3:this.hemi.intensity*.42;if(d)this.hemi.color.set('#a29ab4');this.exposure=d?1.35:this.exposure*lerp(1.45,.9,night);this.hemi.groundColor.set(d?'#8a7078':'#a08a70')}this.scene.fog.color.copy(this.hor);this.scene.fog.density=lerp(.00115,.0034,Math.max(ov*.55,this.rain*.7));if(this.in)this.scene.fog.density=0;this.yon=null;this.in?.isik?.(this);
    // Gölge kamerası: titremesin diye doku adımına yasla
    const d=this.sun,LY=this.yon||L,ld=new T.Vector3(LY.x,Math.max(LY.y,.16),LY.z).normalize(),st=this.R*2/d.shadow.mapSize.x*4;
    d.target.position.set(Math.round(focus.x/st)*st,focus.y,Math.round(focus.z/st)*st);d.position.copy(d.target.position).addScaledVector(ld,200);
    this.rainU.a.value=this.rain;this.rainM.visible=this.rain>.02&&!this.in;
    if(Math.abs(this.hour-this.lastEnv)>.09||Math.abs(ov-(this.lastOv||0))>.12){this.lastEnv=this.hour;this.lastOv=ov;this.u.env.value=1;const old=this.rt;this.rt=this.pm.fromScene(this.envScene,0,.1,50);this.scene.environment=this.rt.texture;this.u.env.value=0;old?.dispose();this.scene.environmentIntensity=this.in?(this.in.dark?.22:.42):.85}
  }
}
