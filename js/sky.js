// Gökyüzü, güneş/ay, bulut, ortam yansıması, sis, gece-gündüz ve hava
import * as T from 'three';import {U,clamp,lerp,sm} from './util.js';
const C=h=>new T.Color(h);
// Güneş yüksekliğine göre anahtar kareler
const K=[
 {e:-.28,z:C('#050915'),h:C('#101a30'),g:C('#16213c'),s:C('#8fa8dc'),si:.85,hi:1.5,x:1.75},
 {e:-.08,z:C('#142348'),h:C('#5a4668'),g:C('#c0543c'),s:C('#8fa0d0'),si:.6,hi:1.7,x:1.55},
 {e:.02,z:C('#2c4680'),h:C('#d58a6a'),g:C('#ff8038'),s:C('#ff7a38'),si:2,hi:1.7,x:1.25},
 {e:.18,z:C('#3769ad'),h:C('#e2bf9a'),g:C('#ffb870'),s:C('#ffb672'),si:4.2,hi:1.8,x:1.02},
 {e:.5,z:C('#2f70bf'),h:C('#b9d2e4'),g:C('#fff0d4'),s:C('#fff0da'),si:4.6,hi:1.7,x:.84},
 {e:1,z:C('#2a68ba'),h:C('#b4d0e6'),g:C('#fff6e4'),s:C('#fff6ea'),si:4.8,hi:1.7,x:.8}];
export class Sky{
  constructor(scene,renderer,q){
    this.scene=scene;this.r=renderer;this.hour=17.6;this.cloud=.42;this.cloudT=.42;this.rain=0;this.rainT=0;this.speed=1/180;this.lastEnv=-9;
    this.zen=C('#000');this.hor=C('#000');this.exposure=1;
    this.u={zen:{value:this.zen},hor:{value:this.hor},glow:U.uGlow,sun:U.uSun,sunC:{value:C('#fff')},moon:{value:new T.Vector3()},t:U.uTime,night:U.uNight,cov:{value:.4},env:{value:0}};
    const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false,uniforms:this.u,
      vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p;}',
      fragmentShader:`varying vec3 d;uniform vec3 zen,hor,glow,sun,sunC,moon;uniform float t,night,cov,env;
      float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*n2(p);p=m*p;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);float sd=max(dot(v,sun),0.);
        vec3 c=mix(hor,zen,pow(clamp(y*1.15,0.,1.),.52));
        float low=exp(-y*5.5);
        c+=glow*(pow(sd,6.)*.42*low+pow(sd,48.)*.45+pow(sd,3.)*.13*low)*(1.-night*.8);
        c+=sunC*smoothstep(.99955,.9998,sd)*28.*step(-.02,sun.y)*(1.-env);
        if(night>.05&&env<.5){vec2 g=vec2(atan(v.x,v.z)*70.,v.y*90.);vec2 id=floor(g);float s=h2(id);vec2 o=fract(g)-.5;
          c+=vec3(.8,.88,1.)*step(.972,s)*smoothstep(.17,.0,length(o))*(.6+.4*sin(t*2.+s*900.))*night*smoothstep(.02,.3,y)*1.3;
          float mw=fb(v.xz*3.+v.y*2.);c+=vec3(.16,.18,.3)*pow(mw,3.)*smoothstep(.35,.0,abs(dot(v,normalize(vec3(.6,.35,-.7)))))*night*.9;}
        float md=dot(v,moon);c+=vec3(1.,.97,.88)*smoothstep(.99965,.99985,md)*night*2.4*(.75+.25*n2(v.xy*160.));c+=vec3(.25,.32,.5)*pow(max(md,0.),160.)*night*.6;
        if(v.y>.0){vec2 p=v.xz/(v.y+.16)*1.25+t*.0045;float n=fb(p);float a=smoothstep(1.-cov-.12,1.-cov+.34,n+.12*fb(p*3.1));
          float sh=fb(p+sun.xz*.16);float li=clamp((n-sh)*2.6+.55,0.,1.);
          vec3 cl=mix(hor*.5+zen*.22,mix(sunC,vec3(1.),.35)*(.42+.62*(1.-night))+glow*.18,li);cl+=glow*pow(sd,10.)*.6*(1.-a)*(1.-night);
          c=mix(c,cl*(1.-night*.82),a*smoothstep(.0,.16,v.y)*.9);}
        if(v.y<0.)c=mix(c,hor*vec3(.62,.54,.44),smoothstep(0.,-.12,v.y));
        gl_FragColor=vec4(c,1.);}`});
    this.mesh=new T.Mesh(new T.SphereGeometry(10,32,20),mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=-100;scene.add(this.mesh);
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
    this.u.sunC.value.lerpColors(A.s,B.s,t);this.u.cov.value=this.cloud;
    const mo=night>.75;const L=mo?this.u.moon.value:dir;
    this.sun.color.copy(this.u.sunC.value);this.sun.intensity=lerp(A.si,B.si,t)*(1-ov*.75);
    this.exposure=lerp(A.x,B.x,t);
    this.hemi.color.copy(this.zen).lerp(this.hor,.55);this.hemi.groundColor.set('#a48a66').multiplyScalar(lerp(1,.3,night));this.hemi.intensity=lerp(A.hi,B.hi,t)*.9*(1+night*1.1);
    if(this.in){const d=this.in.dark;this.hemi.intensity=d?2.3:this.hemi.intensity*.42;if(d)this.hemi.color.set('#a29ab4');this.exposure=d?1.35:this.exposure*lerp(1.45,.9,night);this.hemi.groundColor.set(d?'#8a7078':'#a08a70')}this.scene.fog.color.copy(this.hor);this.scene.fog.density=lerp(.00115,.0034,Math.max(ov*.55,this.rain*.7));if(this.in)this.scene.fog.density=0;
    // Gölge kamerası: titremesin diye doku adımına yasla
    const d=this.sun,ld=new T.Vector3(L.x,Math.max(L.y,.16),L.z).normalize(),st=this.R*2/d.shadow.mapSize.x*4;
    d.target.position.set(Math.round(focus.x/st)*st,focus.y,Math.round(focus.z/st)*st);d.position.copy(d.target.position).addScaledVector(ld,200);
    this.rainU.a.value=this.rain;this.rainM.visible=this.rain>.02&&!this.in;
    if(Math.abs(this.hour-this.lastEnv)>.09||Math.abs(ov-(this.lastOv||0))>.12){this.lastEnv=this.hour;this.lastOv=ov;this.u.env.value=1;const old=this.rt;this.rt=this.pm.fromScene(this.envScene,0,.1,50);this.scene.environment=this.rt.texture;this.u.env.value=0;old?.dispose();this.scene.environmentIntensity=this.in?(this.in.dark?.22:.42):.85}
  }
}
