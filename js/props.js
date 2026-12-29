// Elde tutulan eşyalar ve silahlar: tutma noktası orijinde, yukarı +Y, ileri +Z
import * as T from 'three';import {patch,canvasTex} from './util.js';
const mc={},M=(c,r=.6,o={})=>mc[c+r+JSON.stringify(o)]??=patch(new T.MeshStandardMaterial({color:c,roughness:r,...o}));
const A=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const e=new T.Mesh(geo,m);e.position.set(x,y,z);e.rotation.set(rx,ry,rz);e.castShadow=true;g.add(e);return e},cy=(a,b,h,s=16)=>new T.CylinderGeometry(a,b,h,s),bx=(a,b,c)=>new T.BoxGeometry(a,b,c),lathe=p=>new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),18),sp=(r,a=14,b=10)=>new T.SphereGeometry(r,a,b);
const lab=(t,c,f='#fff')=>M('#fff',.5,{map:canvasTex(256,64,g=>{g.fillStyle=c;g.fillRect(0,0,256,64);g.fillStyle=f;g.font='800 40px "Barlow Condensed",Arial';g.textAlign='center';g.fillText(t,64,47);g.fillText(t,192,47)})});
export const MK={
 raki(g){A(g,cy(.0235,.021,.12),M('#dfeaf0',.04,{transparent:true,opacity:.28,envMapIntensity:2}));A(g,cy(.0215,.0195,.092),M('#eef0ea',.2,{transparent:true,opacity:.9}),0,-.011)},
 bira(g){A(g,cy(.039,.036,.13,20),M('#e8f0f2',.04,{transparent:true,opacity:.3,envMapIntensity:2}));A(g,cy(.035,.033,.095,20),M('#e39a1c',.08,{transparent:true,opacity:.92}),0,-.012);A(g,cy(.036,.035,.018,20),M('#fff8ea',.9),0,.045);A(g,new T.TorusGeometry(.03,.006,8,18),M('#dfe9ec',.05,{transparent:true,opacity:.5}),.052,-.005)},
 sarap(g){A(g,lathe([[0,-.075],[.032,-.074],[.004,-.068],[.0035,-.008],[.018,.0],[.036,.03],[.032,.075]]),M('#e8f0f2',.04,{transparent:true,opacity:.3,envMapIntensity:2,side:2}));A(g,lathe([[0,.0],[.017,.002],[.0335,.03],[.0335,.04],[0,.04]]),M('#6e1226',.06,{transparent:true,opacity:.94}))},
 viski(g){A(g,cy(.038,.036,.085,8),M('#e8f0f2',.03,{transparent:true,opacity:.32,envMapIntensity:2.4}));A(g,cy(.034,.033,.032,8),M('#b8621a',.06,{transparent:true,opacity:.92}),0,-.022);for(const[x,z,r]of[[-.011,.006,.3],[.012,-.007,1]])A(g,bx(.02,.02,.02),M('#f2f8fb',.04,{transparent:true,opacity:.6}),x,-.004,z,.2,r)},
 su(g){A(g,lathe([[0,-.1],[.031,-.1],[.033,-.06],[.031,-.02],[.033,.04],[.026,.075],[.012,.1],[.012,.115]]),M('#bfe3f2',.05,{transparent:true,opacity:.55,envMapIntensity:2}));A(g,cy(.0325,.0325,.05,18),lab('BOZKIR SU','#1f6fb0'),0,-.005);A(g,cy(.0135,.0135,.016),M('#1f6fb0'),0,.118)},
 ayran(g){A(g,cy(.036,.027,.1),lab('AYRAN','#f4f6f8','#1f5fa8'));A(g,cy(.037,.037,.004),M('#d9dde0',.3,{metalness:.6}),0,.052)},
 cay(g){A(g,lathe([[0,-.045],[.021,-.045],[.024,-.02],[.018,.005],[.025,.045]]),M('#9c3a14',.06,{transparent:true,opacity:.86,envMapIntensity:2}));A(g,cy(.045,.03,.008,20),M('#f4efe6',.3),0,-.05)},
 kahve(g){A(g,cy(.031,.022,.045),M('#f2eadc',.25));A(g,cy(.028,.028,.002),M('#2a1509',.3),0,.022);A(g,new T.TorusGeometry(.014,.004,6,12),M('#f2eadc',.25),.036,0)},
 bardak(g){A(g,cy(.031,.026,.11),M('#f0a03a',.08,{transparent:true,opacity:.8}));A(g,cy(.004,.004,.17,6),M('#d23b2a'),.01,.05,0,0,0,.18)},
 limonata(g){A(g,cy(.031,.026,.11),M('#f2dc6a',.08,{transparent:true,opacity:.8}));A(g,cy(.004,.004,.17,6),M('#2a8a5a'),.01,.05,0,0,0,.18)},
 simit(g){const m=M('#b5702a',.8);A(g,new T.TorusGeometry(.055,.018,10,26),m,0,.045,0,Math.PI/2*.2);for(let i=0;i<34;i++){const a=i*2.4;A(g,sp(.0035,5,4),M('#f0dcae',.8),Math.cos(a)*.055+(i%3-1)*.008,.045+Math.sin(a)*.055,.017+(i%2)*.002)}},
 pide(g){A(g,sp(.1,18,10),M('#c98a43',.8),0,.02).scale.set(.75,.3,1.5);A(g,sp(.08,16,8),M('#e9cf8e',.7),0,.034).scale.set(.6,.28,1.4)},
 ekmek(g){A(g,sp(.1,18,10),M('#b9742f',.85),0,.02).scale.set(.55,.5,1.7);for(const z of[-.08,0,.08])A(g,bx(.07,.006,.012),M('#e5c48b',.9),0,.066,z,0,.5)},
 doner(g){A(g,cy(.032,.028,.17,14),M('#e2c08c',.85),0,.04);A(g,cy(.034,.03,.1,14),M('#f4f1ea',.9),0,-.01);A(g,sp(.029,12,8),M('#8a4a22',.9),0,.125)},
 dondurma(g){A(g,cy(.026,.004,.1),M('#c98f4d',.9),0,-.02);A(g,sp(.032),M('#f3e6cf',.6),0,.05);A(g,sp(.028),M('#d9788a',.6),0,.09)},
 tabak(g){A(g,cy(.11,.07,.015,26),M('#f7f5ee',.2));A(g,sp(.06,14,8),M('#b8442a',.6),-.02,.02).scale.y=.4;A(g,sp(.05,14,8),M('#f1e6c4',.7),.05,.018,.01).scale.y=.4;A(g,sp(.03,10,6),M('#4f8a3a',.7),.01,.022,-.055).scale.y=.5},
 catal(g){A(g,bx(.006,.13,.003),M('#d6dadd',.2,{metalness:1}));for(const x of[-.007,0,.007])A(g,bx(.003,.04,.003),M('#d6dadd',.2,{metalness:1}),x,.085)},
 telefon(g){A(g,bx(.072,.15,.009),M('#111216',.15));A(g,new T.PlaneGeometry(.064,.135),new T.MeshBasicMaterial({color:'#7fb2e8',toneMapped:false,fog:false}),0,0,-.0051,0,Math.PI)},
 kumanda(g){A(g,bx(.045,.018,.15),M('#17181a',.4));for(let i=0;i<6;i++)A(g,cy(.004,.004,.004,8),M(i?'#ddd':'#c22'),(i%2-.5)*.018,.011,-.04+(i>>1)*.03)},
 para(g){for(let i=0;i<6;i++)A(g,bx(.07,.0015,.14),M(['#7aa06a','#b88a4a','#8a7ab0'][i%3],.9),(i-3)*.004,i*.0016,0,0,(i-3)*.05)},
 makas(g){const m=M('#cfd4d8',.18,{metalness:1});for(const s of[-1,1]){A(g,bx(.007,.1,.003),m,s*.006,.06,0,0,0,s*.12);A(g,new T.TorusGeometry(.014,.004,6,14),M('#1a1a1c'),s*.013,-.005)}},
 tarak(g){A(g,bx(.02,.16,.004),M('#26262a',.4));for(let i=0;i<18;i++)A(g,bx(.016,.003,.003),M('#26262a',.4),.016,-.07+i*.008)},
 makine(g){A(g,bx(.045,.13,.035),M('#1b1c20',.35));A(g,bx(.04,.02,.03),M('#cfd4d8',.2,{metalness:1}),0,.075);A(g,bx(.046,.02,.036),M('#b3261a',.4),0,.02)},
 fon(g){A(g,cy(.03,.036,.15),M('#b03a5a',.3),0,.06,.03,Math.PI/2);A(g,bx(.03,.12,.035),M('#26262a',.4),0,-.01,-.02)},
 fircaD(g){A(g,cy(.004,.005,.16,8),M('#3a8ac0'));A(g,bx(.01,.022,.012),M('#fff'),0,.075,-.008)},
 tava(g){A(g,cy(.12,.1,.035,24),M('#1c1c1e',.4,{metalness:.5}),0,0,.24);A(g,cy(.1,.1,.01,22),M('#d8602a',.5),0,.012,.24);for(const[x,z]of[[-.03,.22],[.04,.27],[0,.18]])A(g,cy(.022,.022,.006,12),M('#f3c33a',.5),x,.018,z);A(g,bx(.025,.018,.2),M('#111',.5),0,0,.05)},
 tabanca(g){const m=M('#2c2e33',.34,{metalness:.75}),k=M('#17181a',.6);A(g,bx(.028,.034,.185),m,0,.052,.055);A(g,bx(.024,.02,.15),k,0,.028,.05);A(g,cy(.006,.006,.02,10),M('#000'),0,.055,.15,Math.PI/2);A(g,bx(.027,.1,.046),k,0,-.01,-.02,.22);A(g,new T.TorusGeometry(.018,.004,6,14,Math.PI),k,0,.016,.03,0,Math.PI/2,Math.PI);for(let i=0;i<5;i++)A(g,bx(.03,.026,.003),k,0,.054,-.03+i*.007);A(g,bx(.004,.008,.006),k,0,.073,.14)},
 tufek(g){const m=M('#25272b',.3,{metalness:.8}),w=M('#6e3f1f',.4);for(const y of[.045,.066])A(g,cy(.0115,.0115,.68,12),m,0,y,.5,Math.PI/2);A(g,bx(.034,.06,.17),m,0,.045,.08);A(g,bx(.032,.045,.24),w,0,.022,.3);A(g,bx(.032,.062,.15),w,0,.012,-.06,.32);A(g,bx(.036,.115,.25),w,0,-.045,-.23,.16);A(g,bx(.037,.12,.014),M('#1a1210',.8),0,-.064,-.355,.16);A(g,new T.TorusGeometry(.022,.0035,6,14,Math.PI),m,0,.012,.05,0,Math.PI/2,Math.PI);A(g,sp(.004,6,5),M('#d8c08a',.3),0,.082,.83)},
 sopa(g){const w=M('#b07a42',.55);A(g,lathe([[0,-.16],[.022,-.16],[.022,-.145],[.014,-.13],[.014,.1],[.026,.4],[.033,.58],[.03,.63],[0,.645]]),w);A(g,cy(.0165,.0165,.2,12),M('#1c1c1e',.95),0,-.03)},
 onluk(g){const p=[[.074,.03],[.09,.022],[.14,.012],[.205,-.008],[.268,-.05],[.312,-.14],[.345,-.28],[.385,-.44],[.42,-.56]];g.scale.set(1.06,1,.9);A(g,new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),28),M('#9fb4c4',.75,{side:T.DoubleSide}))},
 tabanca2(g){},nozul(g){const k=M('#1a1a1c',.5);A(g,bx(.035,.05,.15),M('#b3261a',.4),0,.02,.02);A(g,bx(.03,.1,.04),k,0,-.035,-.03,.2);A(g,cy(.011,.011,.2,10),M('#c9ced2',.2,{metalness:1}),0,.005,.17,1.9);A(g,new T.TorusGeometry(.03,.006,6,14),k,0,-.03,.01,0,Math.PI/2)},
 supurge(g){A(g,cy(.012,.012,1.2,8),M('#b98a4d',.8),0,.1);A(g,bx(.3,.22,.05),M('#d8b25a',1),0,-.55)}};
export function prop(k){const g=new T.Group();MK[k]?.(g);g.name=k;return g}
// Bükülebilir hortum/ip
export class Rope{constructor(scene,c='#141416',r=.018,n=18){this.n=n;this.r=r;const s=6;this.s=s;const g=this.g=new T.BufferGeometry();this.p=new Float32Array((n+1)*s*3);g.setAttribute('position',new T.BufferAttribute(this.p,3));const ix=[];for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i*s+j,b=i*s+(j+1)%s;ix.push(a,b,a+s,b,b+s,a+s)}g.setIndex(ix);this.m=new T.Mesh(g,M(c,.5));this.m.frustumCulled=false;this.m.castShadow=true;scene.add(this.m)}
 set(a,b,sag=.5){const{n,s,r,p}=this;for(let i=0;i<=n;i++){const u=i/n,x=a.x+(b.x-a.x)*u,y=Math.max(a.y+(b.y-a.y)*u-Math.sin(u*Math.PI)*sag,.05+Math.min(a.y,b.y)-1.2),z=a.z+(b.z-a.z)*u;for(let j=0;j<s;j++){const t=j/s*6.283;const k=(i*s+j)*3;p[k]=x+Math.cos(t)*r;p[k+1]=y+Math.sin(t)*r;p[k+2]=z+Math.sin(t+1)*r}}this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals()}
 remove(){this.m.removeFromParent();this.g.dispose()}}
