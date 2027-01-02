// Ses fabrikası: silindir vuruşundan motor, silaha özel atış, araca özel korna, gerçek kayıtlar
import {clamp,lerp,rng} from './util.js';
const S=(C,p,v,t=.06)=>p.setTargetAtTime(v,C.currentTime,t),TAU=Math.PI*2;
// ---------- araç profilleri ----------
// sl silindir sayısı, at ateşleme aralığı (düz değilse), r [rölanti, son devir], vt vites tepeleri (son hıza oran), fm egzoz tınısı [Hz, Q, dB]×3, dv kirlilik, pr pürüz, vu dizel vuruntu [güç, Hz], tu turbo ıslığı, ds dişli sesi, lp süzgeç [boş, tam gaz], g düzey, ko korna, ms marş hızı
const P={
 uno:{sl:4,r:[900,6300],vt:[.2,.36,.56,.78,1],fm:[[620,2.2,11],[1500,2,7],[2900,2,4]],dv:1.6,pr:.32,vu:[.1,3800],ds:.012,lp:[1500,4600],g:1.12,ko:[[466],'square',2600,.8],ms:13},
 sahin:{sl:4,at:[0,.23,.5,.77],r:[780,5800],vt:[.24,.44,.68,1],fm:[[370,3.2,15],[830,2.6,9],[1900,1.6,3]],dv:3.4,pr:.5,vu:[.05,2600],ds:.016,lp:[1100,3400],g:.95,ko:[[370,466],'sawtooth',2300,1],ms:10},
 dogan:{sl:4,at:[0,.19,.5,.69],r:[950,6600],vt:[.24,.44,.68,1],fm:[[430,4,17],[1050,3,12],[2300,2,6]],dv:5,pr:.8,vu:[0,2600],ds:.01,lp:[1500,4200],g:.85,pat:1,ko:[[523,659,784],'sawtooth',3200,1.05,[0,.11,.22]],ms:10},
 kartal:{sl:4,r:[760,5300],vt:[.24,.44,.68,1],fm:[[340,2.4,11],[720,2,8],[1500,1.6,4]],dv:2.4,pr:.4,vu:[.12,2200],ds:.03,lp:[900,2700],g:1.08,ko:[[349,440],'sawtooth',2000,1],ms:9},
 toros:{sl:4,at:[0,.26,.5,.75],r:[720,5000],vt:[.26,.48,.72,1],fm:[[560,3,7],[1180,3.4,15],[1750,2.4,8]],dv:2,pr:.62,vu:[.34,3100],ds:.04,lp:[1000,2900],g:1.02,ko:[[415],'sawtooth',1500,1.1],ms:8},
 taksi:{sl:4,r:[820,4700],vt:[.22,.4,.62,1],fm:[[450,2,8],[1200,2.2,8],[2400,2,5]],dv:2,pr:.34,vu:[.5,2500],ds:.012,lp:[1300,3200],g:1,ko:[[494,587],'square',2800,.9],ms:11},
 polis:{sl:5,r:[800,6200],vt:[.22,.4,.62,.82,1],fm:[[300,3,13],[760,2.4,10],[3100,1.6,8]],dv:2.6,pr:.36,vu:[.05,3000],tu:.012,lp:[1300,4300],g:1,ko:[[554,698],'square',3400,.9],ms:12},
 dolmus:{sl:4,r:[700,3900],vt:[.17,.34,.55,.78,1],fm:[[420,2.4,10],[880,2.2,9],[1700,2,7]],dv:2.8,pr:.6,vu:[.95,1900],tu:.007,ds:.03,lp:[1000,2600],g:.95,ko:[[330,415,494],'sawtooth',2500,1],ms:7},
 cevik:{sl:5,r:[660,3900],vt:[.17,.34,.55,.78,1],fm:[[470,2.4,10],[1150,2.1,10],[2300,2,7]],dv:2.8,pr:.6,vu:[.8,2000],tu:.022,lp:[1050,2700],g:1,ko:[[392,494],'square',2600,1],ms:8},
 ambulans:{sl:5,r:[720,4200],vt:[.17,.34,.55,.78,1],fm:[[560,2.2,9],[1400,2,10],[2700,2,8]],dv:2.4,pr:.45,vu:[.7,2300],tu:.02,lp:[1200,3000],g:.95,ko:[[587,740],'square',3000,.9],ms:9},
 kamyon:{sl:6,r:[560,2500],vt:[.12,.24,.4,.6,.8,1],fm:[[390,3,12],[700,2.4,11],[1350,2,8]],dv:3.6,pr:.7,vu:[1.1,1450],tu:.022,ds:.045,lp:[900,2200],g:1,hv:1,dz:.5,ko:[[185,233,277],'sawtooth',2400,1.25],ms:5},
 tir:{sl:8,at:[0,.11,.25,.36,.5,.61,.75,.86],r:[500,2050],vt:[.09,.17,.28,.42,.6,.8,1],fm:[[365,4,18],[560,3,13],[980,2,4]],dv:4.4,pr:.75,vu:[.85,1100],tu:.034,ds:.02,lp:[800,1900],g:1.05,hv:1,dz:.62,ko:[[147,185,220,294],'sawtooth',2700,1.35],ms:4},
 itfaiye:{sl:6,r:[600,2700],vt:[.12,.24,.4,.6,.8,1],fm:[[620,3,13],[1300,2.4,11],[2600,2,8]],dv:3.4,pr:.6,vu:[.9,1700],tu:.03,lp:[1000,2500],g:1,hv:1,dz:.4,ko:[[208,262,311],'sawtooth',3000,1.3],ms:5},
 kurtarici:{sl:4,r:[620,2900],vt:[.13,.27,.45,.7,1],fm:[[500,3.4,8],[1150,3,15],[1900,2.4,10]],dv:3.2,pr:.8,vu:[1.2,1650],tu:.018,ds:.06,lp:[950,2300],g:.98,hv:1,dz:.45,ko:[[262,330],'sawtooth',2200,1.2],ms:6},
 makam:{sl:8,r:[560,5600],vt:[.13,.24,.4,.6,.8,1],fm:[[360,1.4,8],[760,1.2,4],[1500,1,1]],dv:1.1,pr:.12,vu:[0,3000],ds:.004,lp:[700,2500],g:1.12,ko:[[311,392,466],'triangle',3200,1.7],ms:14},
 bavyera:{sl:6,r:[720,7000],vt:[.17,.31,.48,.68,.86,1],fm:[[520,2.4,12],[1150,2,9],[2500,1.8,7]],dv:2,pr:.18,vu:[0,3000],ds:.006,lp:[1100,5200],g:1,ko:[[415,523],'sawtooth',3400,1],ms:14},
 cip:{sl:8,at:[0,.08,.25,.41,.5,.58,.75,.91],r:[620,5700],vt:[.16,.3,.47,.68,.86,1],fm:[[350,4,17],[620,3,12],[1400,1.6,5]],dv:3.6,pr:.4,vu:[0,3000],ds:.004,lp:[900,3100],g:1,ko:[[370,440],'sawtooth',2800,1.1],ms:11},
 poyraz:{sl:6,at:[0,.15,.33,.5,.65,.83],r:[950,8800],vt:[.19,.33,.5,.68,.85,1],fm:[[700,3,13],[1700,2.6,13],[3400,2,10]],dv:2.8,pr:.26,vu:[.03,4200],ds:.012,lp:[1700,7500],g:.86,pat:1,ko:[[466,622],'sawtooth',4200,1],ms:15},
 motor:{sl:2,at:[0,.38],r:[1250,9200],vt:[.24,.42,.6,.8,1],fm:[[560,4,16],[1250,3,12],[2700,2,8]],dv:4,pr:.55,vu:[.12,4600],ds:.01,lp:[1700,5600],g:.86,ko:[[620,744],'square',4200,.7],ms:15},
 traktor:{sl:3,at:[0,.31,.66],r:[560,2300],vt:[.3,.6,1],fm:[[400,5,17],[760,4,13],[1250,2.4,8]],dv:4,pr:.9,vu:[1.1,1250],ds:.05,lp:[1000,1900],g:1,dz:.3,ko:[[277],'square',1500,1.2],ms:4},
 bicer:{sl:6,r:[800,2200],vt:[.5,1],fm:[[450,3,11],[950,2.6,10],[1800,2,8]],dv:3,pr:.7,vu:[.8,1750],ds:.03,lp:[1100,2500],g:.86,bc:1,ko:[[233,294],'square',1700,1.2],ms:5},
 jetski:{sl:3,r:[1700,8200],vt:[1],fm:[[800,3,14],[1900,2.6,12],[3300,2,8]],dv:3,pr:.5,vu:[0,3000],lp:[1500,5200],g:.9,su:1,ko:[[880],'square',4000,.7],ms:15},
 tekne:{sl:1,r:[420,1050],vt:[1],fm:[[420,6,18],[800,5,14],[1500,3,7]],dv:3,pr:.7,vu:[.9,1300],lp:[1100,1700],g:1.15,su:1,ko:[[139,175],'sawtooth',2000,1.5],ms:4},
 // tek silindir hava soğutmalı dizel: pat pat
 kayik:{sl:1,r:[520,1750],vt:[1],fm:[[300,5,15],[720,4,15],[1900,2.4,10]],dv:4,pr:.95,vu:[.95,2100],lp:[1500,3200],g:1.05,su:1,ko:[[139,175],'sawtooth',2000,1.5],ms:5}};
// telefonda eşit duyulsun: ölçülmüş düzey düzeltmesi [rölanti, tam gaz]
{const m=P.motor;Object.assign(P,{krosm:{...m,sl:1,at:undefined,r:[1500,8200],lp:[1500,5000]},sporm:{...m,sl:4,at:undefined,r:[1400,12500],pr:.25,lp:[1800,7600]},chopper:{...m,at:[0,.31],r:[720,4700],pr:.8,lp:[1000,3300]},atv:{...m,sl:1,at:undefined,r:[1250,6400],lp:[1300,3800]}});
// elektrikli: patlama yok, hızla incelen ıslık
const el={sl:6,r:[900,5200],vt:[1],fm:[[500,1,-8],[1100,1,-8],[2200,1,-6]],dv:1.1,pr:0,vu:[0,3000],ds:.3,lp:[90,150],g:.7,ko:[[466,587],'square',3600,.8],ms:12};P.togan=el;P.emotor={...el,ds:.2,df:1.9,g:.62,ko:[[698],'square',4000,.6]};P.eyuk={...el,ds:.42,df:.55,pr:.3,vu:[.05,900],lp:[140,320],ko:[[392],'square',2200,.8]}}
const DZ={krosm:[2.6,1.1],sporm:[2.8,1.1],chopper:[2.4,1.2],atv:[2.4,1.2],uno:[4.5,1.64],sahin:[3.71,0.86],dogan:[2.34,1.24],kartal:[4.5,1.07],toros:[3.02,1.8],taksi:[4.5,2.4],polis:[4.5,0.86],dolmus:[2.69,1.88],ambulans:[4.26,1.85],cevik:[3.1,1.6],kamyon:[2.17,1.31],tir:[1.76,0.8],itfaiye:[2.08,1.37],kurtarici:[1.69,1.45],makam:[4.5,0.41],bavyera:[4.5,0.9],cip:[2.82,0.41],poyraz:[4.5,0.88],motor:[2.79,1.12],traktor:[1.37,1.45],bicer:[1.68,1.6],jetski:[3.27,1.55],tekne:[1.34,1.85],kayik:[1.8,1.6]};for(const k in P)P[k].dz2=DZ[k]||[1,1];P.traktorK={...P.traktor,sl:4,at:undefined,r:[640,2500],fm:[[330,4,14],[640,3,11],[1100,2,7]],pr:.6,g:.9};DZ.traktorK=DZ.traktor;P.traktorK.dz2=DZ.traktor;
export const PROFIL=P,profil=k=>P[k]||P.sahin;
// ---------- motor: 12 çevrimlik vuruş dizisi, devir = çalma hızı ----------
const mb=new WeakMap();
function motorBuf(C,k){let m=mb.get(C);if(!m)mb.set(C,m={});if(m[k])return m[k];const p=P[k],r=rng(k.length*91+p.sl*7+(p.r[1]|0)),R0=Math.sqrt(p.r[0]*p.r[1])*1.05,cy=120/R0,N=12,sr=C.sampleRate,n=Math.round(cy*N*sr),A=C.createBuffer(1,n,sr),B=C.createBuffer(1,n,sr),a=A.getChannelData(0),b=B.getChannelData(0),at=p.at||Array.from({length:p.sl},(_,i)=>i/p.sl),am=at.map(()=>1-r()*.34*p.pr),pw=.42/p.sl+.03;
  for(let c=0;c<N;c++)for(let i=0;i<at.length;i++){const s=((c+at[i]+(r()-.5)*.012*p.pr)*cy*sr)|0,g=am[i]*(1-r()*.3*p.pr),L=pw*cy*sr*3|0,v=(.8+r()*.4)*(1+(i%2)*.25*p.pr);let q=0;for(let j=0;j<L;j++){const x=j/(pw*cy*sr),e=Math.exp(-x*2.4),w=r()*2-1;q=q*.5+w*.5;a[(s+j+n)%n]+=g*(Math.sin(Math.min(x*v,2)*Math.PI)*e*1.2+q*e*.55*p.pr);b[(s+j+n)%n]+=g*v*w*Math.exp(-x*7)}}
  for(const d of[a,b]){let o=0,e=0;for(const v of d)o+=v;o/=n;for(let i=0;i<n;i++){d[i]-=o;e+=d[i]*d[i]}e=.25/Math.sqrt(e/n);for(let i=0;i<n;i++)d[i]*=e}
  return m[k]={A,B,R0}}
const egri={};const kirli=d=>{if(egri[d])return egri[d];const c=new Float32Array(513);for(let i=0;i<513;i++){const x=i/256-1;c[i]=Math.tanh(x*d+.12*d*x*x)/Math.tanh(d*1.05)}return egri[d]=c};
let gur=null;export const gurultu=C=>{if(gur&&gur.sampleRate==C.sampleRate)return gur;gur=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=gur.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return gur};
export class Motor{
  // hafif: yoldan geçen araç (turbo, dişli yok)
  constructor(C,cik,hafif){this.C=C;this.hafif=hafif;const G=v=>{const g=C.createGain();g.gain.value=v;return g},F=(t,f,q=1)=>{const b=C.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};this.gi=G(1);this.ws=C.createWaveShaper();this.fm=[F('peaking',400),F('peaking',900),F('peaking',2000)];this.lp=F('lowpass',1200,.8);this.hp=F('highpass',45,.7);this.o=G(0);this.gi.connect(this.ws).connect(this.fm[0]).connect(this.fm[1]).connect(this.fm[2]).connect(this.lp).connect(this.hp).connect(this.o);this.kb=F('bandpass',2000,1.6);this.kg=G(0);this.kb.connect(this.kg).connect(this.o);
    this.uz=F('lowpass',20000,.5);this.o.connect(this.uz);if(hafif&&C.createStereoPanner){this.pn=C.createStereoPanner();this.uz.connect(this.pn).connect(cik)}else this.uz.connect(cik);
    if(!hafif){this.tu=C.createOscillator();this.tg=G(0);this.tu.type='sine';this.tu.connect(this.tg).connect(this.o);this.tu.start();this.ds=C.createOscillator();this.dg=G(0);this.ds.type='triangle';this.ds.connect(this.dg).connect(this.o);this.ds.start();const s=C.createBufferSource();s.buffer=gurultu(C);s.loop=true;this.hb=F('bandpass',700,.7);this.hg=G(0);s.connect(this.hb).connect(this.hg).connect(this.o);s.start()}
    this.k=null;this.vi=1;this.rp=0;this.bo=0;this.t=C.currentTime;this.ks=0}
  kur(k){if(!P[k])k='sahin';if(this.k==k)return;this.k=k;const C=this.C,p=this.p=P[k],m=motorBuf(C,k),n=C.currentTime;for(const s of this.src||[])s.stop();this.R0=m.R0;this.src=[m.A,m.B].map((b,i)=>{const s=C.createBufferSource();s.buffer=b;s.loop=true;s.connect(i?this.kb:this.gi);s.start(n,Math.random()*b.duration);return s});this.dz=null;if(p.dz&&kayit.dizel){const s=C.createBufferSource(),g=C.createGain();s.buffer=kayit.dizel;s.loop=true;s.loopStart=.1;s.loopEnd=.1+dongu.dizel;g.gain.value=p.dz*1.4;s.connect(g).connect(this.o);s.start(n,.1+Math.random());this.src.push(s);this.dz=s}
    this.ws.curve=kirli(p.dv);p.fm.forEach((f,i)=>{this.fm[i].frequency.value=f[0];this.fm[i].Q.value=f[1];this.fm[i].gain.value=f[2]});this.kb.frequency.value=p.vu[1];this.vi=1;this.rp=p.r[0]}
  // v m/sn, tepe hız mx, gaz 0..1; yk uzaklık çarpanı, dp doppler
  sur(on,v,thr,mx,nos,yk=1,dp=1){const C=this.C,p=this.p,t=C.currentTime,dt=clamp(t-this.t,.001,.2);this.t=t;if(!p)return;const[id,son]=p.r;let h=id;thr=clamp(Math.abs(thr||0));
    if(on&&!this.acik)this.tt=t-sonMars<2.6?t:-9;this.acik=on;if(on){if(p.su)h=lerp(id,son,clamp(v/mx*.72+thr*.28));else if(p.bc)h=lerp(1500,son,clamp(v/mx*.4+thr*.6));else{const T=p.vt,o=i=>v/(T[i-1]*mx),up=.6+.36*thr;if(t>this.ks+.35){if(this.vi<T.length&&o(this.vi)>up){this.vi++;this.ks=t;this.at=1}else if(this.vi>1&&o(this.vi-1)<up-.22){this.vi--;this.ks=t;this.at=-1}}h=Math.max(id+(son-id)*(v<2.5?thr*.42:thr*.1),son*clamp(o(this.vi),0,1.04))}}
    if(on&&!this.hafif&&t-this.tt<2){const u=t-this.tt;h=Math.max(h,id*(1+(p.hv?.45:.8)*Math.min(1,u/.12)*Math.exp(-Math.max(0,u-.12)/.42)));if(u<.05)this.rp=Math.min(this.rp,id*.8)}const ksT=t-this.ks,kes=!p.su&&ksT<.16&&this.vi>1,ha=clamp(1-Math.exp(-dt*(h>this.rp?9:6)));this.rp+=(h-this.rp)*ha;const x=clamp((this.rp-id)/(son-id)),yuk=on?(kes?.08:thr):0,r=this.rp/this.R0*dp;
    if(kes&&!this.kes&&!this.hafif&&this.at>0){if(p.hv)havaKes(C,this.o,.5);if(p.pat&&x>.4)pat(C,this.o)}this.kes=kes;
    S(C,this.src[0].playbackRate,r*(1+(Math.random()-.5)*.02*p.pr),.03);S(C,this.src[1].playbackRate,r,.03);if(this.dz)S(C,this.dz.playbackRate,clamp(.75+x*1.5)*dp+(x>.17?x*.6:0),.05);S(C,this.gi.gain,.55+yuk*.75+x*.35,.05);S(C,this.lp.frequency,lerp(p.lp[0]*1.7,p.lp[1],clamp(x*.62+yuk*.45))*(nos?1.3:1),.06);S(C,this.kg.gain,p.vu[0]*(.5+yuk*.55),.06);
    S(C,this.o.gain,on?p.g*(.075+yuk*.055+x*.05+(nos?.03:0))*lerp(p.dz2[0],p.dz2[1],clamp(x*1.3+yuk*.45))*yk:0,on?.05:.12);if(this.hafif)return;
    this.bo+=(clamp(yuk*1.2*(x*.8+.35))-this.bo)*clamp(dt*(yuk>this.bo?1.6:3));S(C,this.tu.frequency,(p.hv?1900:3200)+this.bo*(p.hv?3600:5200),.06);S(C,this.tg.gain,on&&p.tu?p.tu*this.bo*8:0,.08);S(C,this.ds.frequency,((p.hv?90:140)+v*(p.hv?46:38)*(1+(this.vi%2)*.18))*(p.df||1),.05);S(C,this.dg.gain,on&&p.ds?p.ds*clamp(v/8)*(.6+yuk*.6)*2.2:0,.08);S(C,this.hb.frequency,p.bc?620+Math.sin(t*9)*180:p.su?900:1100+this.bo*1800,.05);S(C,this.hg.gain,on?(p.bc?.5:p.su?clamp(v*.03,0,.4):p.tu?p.tu*this.bo*5:0):0,.1)}
  sus(){S(this.C,this.o.gain,0,.08)}}
function vur(C,o,f,t,g,q,ty,d=0,f2){const s=C.createBufferSource(),b=C.createBiquadFilter(),a=C.createGain(),n=C.currentTime+d;s.buffer=gurultu(C);b.type=ty;b.frequency.setValueAtTime(f,n);if(f2)b.frequency.exponentialRampToValueAtTime(f2,n+t);b.Q.value=q;a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(b).connect(a).connect(o);s.start(n,Math.random());s.stop(n+t+.03)}
const havaKes=(C,o,g)=>{vur(C,o,4200,.22,g*2.4,.7,'bandpass',.05,2600)},pat=(C,o)=>{for(let i=0;i<2+Math.random()*3;i++)vur(C,o,700+Math.random()*700,.06,7,1.2,'bandpass',.04+i*.07+Math.random()*.04)};
// ---------- korna ----------
export function kornaTel(C,cik,k,g){const p=profil(k).ko,o=C.createGain(),f=C.createBiquadFilter(),t=C.currentTime;f.type='lowpass';f.frequency.value=p[2];f.Q.value=2.2;o.gain.setValueAtTime(0,t);f.connect(o).connect(cik);const os=p[0].map((h,i)=>{const s=C.createOscillator();s.type=p[1];const d=p[4]?.[i]||0;s.frequency.setValueAtTime(h*(d?1:.94),t);s.frequency.linearRampToValueAtTime(h,t+.05+d);s.detune.value=i*4-3;const a=C.createGain();a.gain.setValueAtTime(d?0:1/Math.sqrt(p[0].length),t);if(d)a.gain.setValueAtTime(1/Math.sqrt(p[0].length),t+d);s.connect(a).connect(f);s.start(t);return s});o.gain.linearRampToValueAtTime(g*p[3],t+(p[0][0]<250?.07:.015));return{bit(s=0){const n=C.currentTime+s;o.gain.setTargetAtTime(0,n,p[0][0]<250?.06:.02);for(const x of os)x.stop(n+.5)}}}
// ---------- silahlar ----------
// ct çatlama sönüm sn, cg güç, cf parlaklık Hz; bt patlama sönümü, bf gövde Hz, bg güç; mk mekanik [sn, güç, Hz...]; ku kuyruk [sn, güç, koyuluk]; ya yankı [sn, güç]
const W={
 tabanca:{ct:.012,cg:1.1,cf:2600,bt:.045,bf:520,bg:.9,mk:[[.035,.34,2350,3900],[.075,.26,1850,3100]],ku:[.45,.12,1500],ya:[[.16,.16]],dv:2.2,g:.95},
 altipatlar:{ct:.014,cg:.9,cf:1500,bt:.075,bf:430,bg:1.5,mk:[],ku:[1.1,.2,900],ya:[[.21,.3],[.44,.16]],dv:3.4,g:1.15},
 mtabanca:{ct:.007,cg:.9,cf:3600,bt:.022,bf:880,bg:.6,mk:[[.028,.55,1450,2750],[.05,.4,3300,5200]],ku:[.22,.06,2200],ya:[],dv:1.8,g:.72},
 pompali:{ct:.012,cg:.6,cf:700,bt:.19,bf:165,bg:2.1,mk:[],ku:[1.3,.3,620],ya:[[.19,.36],[.41,.2]],dv:4.6,g:1.25},roketatar:{ct:.012,cg:.6,cf:700,bt:.19,bf:165,bg:2.1,mk:[],ku:[1.3,.3,620],ya:[[.19,.36],[.41,.2]],dv:4.6,g:1.25},
 tufek:{ct:.034,cg:1.2,cf:1150,bt:.13,bf:235,bg:1.6,mk:[[.02,.2,900,1700]],ku:[1.9,.24,760],ya:[[.3,.42],[.62,.28],[.98,.14]],dv:4,g:1.25},
 otomatik:{ct:.013,cg:1.5,cf:3000,bt:.05,bf:360,bg:1.1,mk:[[.04,.42,980,2100],[.07,.3,2600,4400]],ku:[.6,.14,1300],ya:[[.24,.2]],dv:3.2,g:1},
 nisanci:{ct:.03,cg:2,cf:2300,bt:.12,bf:190,bg:1.6,mk:[],ku:[2.8,.3,850],ya:[[.42,.5],[.86,.36],[1.35,.24],[1.9,.14]],dv:4.2,g:1.35}};
const wb={};
function silahBuf(C,k){const y=k+C.sampleRate;if(wb[y])return wb[y];const w=W[k],sr=C.sampleRate,r=rng(k.length*313+w.bf|0),al=(f)=>1-Math.exp(-TAU*f/sr),at=[];
  for(let q=0;q<3;q++){const T=Math.max(.16,w.bt*6),n=T*sr|0,b=C.createBuffer(1,n,sr),d=b.getChannelData(0),v=.95+r()*.1;let l1=0,l2=0,b1=0,b2=0,ph=0,mx=0;const ac=al(w.cf*.55),ab=al(w.bf*2.6);for(let i=0;i<n;i++){const t=i/sr,x=r()*2-1;l1+=(x-l1)*ac;const cr=(x-l1)*Math.exp(-t/w.ct)*w.cg+(t<.0009?(t<.00045?1.6:-1.4)*w.cg:0);b1+=(x-b1)*ab;b2+=(b1-b2)*ab;ph+=TAU*w.bf*v*(.38+.75*Math.exp(-t/(w.bt*.5)))/sr;const e=Math.min(1,t/.0012)*Math.exp(-t/w.bt);d[i]=Math.tanh((cr+(b2*2.6+Math.sin(ph)*.42)*e*w.bg)*w.dv*.5);}
    for(const[t0,g,...f]of w.mk)for(const h of[...f,f[0]*2.76]){const s=t0*(.95+r()*.1)*sr|0,ta=.012+r()*.012;for(let i=0;i<.09*sr&&s+i<n;i++)d[s+i]+=g*.5*Math.sin(TAU*h*v*i/sr)*Math.exp(-i/sr/ta)}
    for(const e of d)mx=Math.max(mx,Math.abs(e));for(let i=0;i<n;i++)d[i]*=.95/mx*Math.min(1,(n-i)/(.01*sr));at.push(b)}
  const n=(w.ku[0]+.1)*sr|0,ku=C.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=ku.getChannelData(c);let l=0,l2=0;for(let i=0;i<n;i++){const t=i/sr;l+=((r()*2-1)-l)*al(w.ku[2]*(.35+Math.exp(-t*2.2)));l2+=(l-l2)*.6;let e=w.ku[1]*Math.exp(-t*4/w.ku[0])*Math.min(1,t/.03);for(const[s,g]of w.ya){const u=t-s*(c?1.07:1);if(u>0)e+=g*.6*Math.exp(-u*13)*Math.min(1,u/.008)}d[i]=l2*e*2.6*Math.min(1,(n-i)/(.05*sr))}}
  return wb[y]={at,ku}}
export const silahHazir=(C,k)=>{if(W[k])silahBuf(C,k)};
export function silahAt(C,o,k,acik=true){const w=W[k];if(!w)return;const B=silahBuf(C,k),n=C.currentTime,s=C.createBufferSource(),g=C.createGain();s.buffer=B.at[Math.random()*3|0];s.playbackRate.value=.97+Math.random()*.06;g.gain.value=w.g*.95;s.connect(g).connect(o);s.start(n);if(acik){const q=C.createBufferSource(),h=C.createGain();q.buffer=B.ku;h.gain.value=w.g*1.3;q.connect(h).connect(o);q.start(n+.012)}}
// metal/plastik parça tıkırtısı: gövde rezonansları silaha göre
const MT={tabanca:[2300,1],altipatlar:[1500,1.25],mtabanca:[2900,.8],pompali:[950,1.4],tufek:[1150,1.3],otomatik:[1750,1.1],nisanci:[1320,1.35]};
export function parca(C,o,L,k,yum=1){const[m,u]=MT[k]||[2000,1],n=C.currentTime;for(const[f,t,g,d=0]of L){const h=f/2000*m;vur(C,o,h,t*u,g*yum,2,'bandpass',d);for(const[c,a]of[[1,.2],[2.31,.11],[3.87,.06]]){const s=C.createOscillator(),q=C.createGain();s.frequency.value=h*c;q.gain.setValueAtTime(g*a*yum,n+d);q.gain.exponentialRampToValueAtTime(.0001,n+d+t*u*1.5);s.connect(q).connect(o);s.start(n+d);s.stop(n+d+t*u*1.6)}}}
export function kovanSes(C,o,fis){const n=C.currentTime+.42+Math.random()*.12;for(let i=0;i<3;i++){const t=n+[0,.09,.15][i],g=[.09,.05,.025][i];if(fis){const s=C.createOscillator(),a=C.createGain();s.type='triangle';s.frequency.setValueAtTime(760-i*60,t);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+.035);s.connect(a).connect(o);s.start(t);s.stop(t+.05)}else for(const f of[4300,6700]){const s=C.createOscillator(),a=C.createGain();s.frequency.value=f*(1+i*.05);a.gain.setValueAtTime(g*.7,t);a.gain.exponentialRampToValueAtTime(.0001,t+.12);s.connect(a).connect(o);s.start(t);s.stop(t+.13)}}}
// yakın dövüş: tahta sopa, demir levye, cop, yumruk
// katmanlar: etin şaklaması, kemik tıkı, gövdenin tok sesi, kumaş
const rr=(a,b)=>a+Math.random()*(b-a),KD={y1:(C,o,T)=>{vur(C,o,rr(1500,1900),.022,.75,1.1,'bandpass');vur(C,o,rr(520,640),.07,.9,.9,'bandpass');T(rr(150,170),.09,.45,'sine',70)},
 y2:(C,o,T)=>{vur(C,o,rr(1250,1600),.03,1,1,'bandpass');vur(C,o,rr(420,520),.1,1.15,.8,'bandpass');vur(C,o,2900,.012,.5,2,'bandpass');T(rr(128,142),.15,.75,'sine',46)},
 y3:(C,o,T)=>{vur(C,o,rr(1050,1300),.036,1.2,.9,'bandpass');vur(C,o,rr(320,400),.15,1.4,.7,'bandpass');vur(C,o,3300,.014,.7,2.4,'bandpass');T(112,.26,1.05,'sine',34);T(380,.03,.3,'triangle',210);vur(C,o,900,.2,.16,.5,'lowpass',.04)},
 gov:(C,o,T)=>{vur(C,o,300,.13,1.3,.7,'lowpass');vur(C,o,rr(620,760),.05,.6,.8,'bandpass');T(104,.2,.9,'sine',42)},
 tekme:(C,o,T)=>{vur(C,o,360,.12,1.25,.7,'lowpass');vur(C,o,rr(1000,1250),.028,.7,1,'bandpass');T(118,.19,.9,'sine',44);vur(C,o,2100,.06,.14,.6,'bandpass')},
 blok:(C,o,T)=>{vur(C,o,rr(700,860),.045,.7,1,'bandpass');vur(C,o,300,.07,.6,.8,'lowpass');T(190,.06,.35,'sine',110)},
 savus:(C,o,T)=>{vur(C,o,1900,.03,.9,1.4,'bandpass');vur(C,o,760,.08,.8,.9,'bandpass');T(240,.09,.5,'triangle',120);vur(C,o,2600,.16,.16,.7,'bandpass',.02)},
 dus:(C,o,T)=>{vur(C,o,220,.2,1.5,.6,'lowpass');vur(C,o,820,.07,.4,.7,'bandpass',.02);T(84,.24,1,'sine',36);vur(C,o,300,.13,.7,.7,'lowpass',.11);vur(C,o,1900,.12,.1,.5,'bandpass',.08)},
 kap:(C,o)=>{vur(C,o,1700,.07,.3,.6,'bandpass');vur(C,o,700,.06,.3,.7,'bandpass',.05)},
 sav1:(C,o)=>{vur(C,o,1100,.09,.16,.9,'bandpass')},sav2:(C,o)=>{vur(C,o,620,.2,.34,.8,'bandpass');vur(C,o,1500,.11,.14,.8,'bandpass',.05)}};
export function darbe(C,o,k){const n=C.currentTime,T=(f,t,g,ty='sine',f2)=>{const s=C.createOscillator(),a=C.createGain();s.type=ty;s.frequency.setValueAtTime(f,n);if(f2)s.frequency.exponentialRampToValueAtTime(f2,n+t);a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(a).connect(o);s.start(n);s.stop(n+t+.02)};if(k=='sopa'){T(640,.07,.5,'triangle',420);T(1180,.045,.25,'triangle');vur(C,o,900,.05,.7,1.4,'bandpass');vur(C,o,300,.12,.6,.8,'lowpass')}else if(k=='levye'){for(const[f,t,g]of[[1240,.42,.2],[2870,.3,.13],[4610,.18,.08]])T(f,t,g);vur(C,o,2400,.03,.8,1,'bandpass');vur(C,o,380,.1,.5,.8,'lowpass')}else if(k=='jop'){T(410,.06,.5,'square',240);vur(C,o,620,.09,.8,1,'bandpass')}
  else if(KD[k])KD[k](C,o,T);else{vur(C,o,480+Math.random()*160,.09,.95,.9,'bandpass');vur(C,o,1500,.025,.5,1,'bandpass');T(150,.12,.4,'sine',55)}}
// çarpma: ezilen sac + kopan parça + büyükse cam
export function carp(C,o,p=5){const g=clamp(p/16,.12,.95),n=C.currentTime;vur(C,o,520,.09+g*.12,g*1.6,.7,'bandpass');vur(C,o,260,.3*g+.1,g*1.5,.7,'lowpass');for(let i=0;i<3+g*7;i++){const f=380+Math.random()**2*2400,t=n+Math.random()*.09*g,s=C.createOscillator(),a=C.createGain(),L=.08+Math.random()*.3*g;s.type=i%3?'triangle':'square';s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f*.86,t+L);a.gain.setValueAtTime(g*.13*Math.random()+.01,t);a.gain.exponentialRampToValueAtTime(.0001,t+L);s.connect(a).connect(o);s.start(t);s.stop(t+L+.02)}if(g>.45){for(let i=0;i<5;i++)vur(C,o,1500+Math.random()*2200,.04,g*.4,2.4,'bandpass',.12+Math.random()*.5);cal('cam',g*.5,.9+Math.random()*.25,o)}}
// marş: benzinli hızlı ve ince, dizel ağır ve kalın; sonunda motor yakalar
// kontak tıkı → dişli her sıkıştırmada zorlanıp boşalır → ilk patlamalar düzensiz → motor tutar, marş dişlisi boşa döner. tutmaz: yakıt yok ya da motor bitik
export function marsDizi(sr,p,tutmaz,r=Math.random){const agir=p.ms<8,hz=p.ms*(agir?1:.74)*(.95+r()*.1),L=tutmaz?1.35:(agir?1.02:.66)+r()*.12,T_=tutmaz?L+.25:L+(agir?.5:.42),n=T_*sr|0,o=new Float32Array(n),al=f=>1-Math.exp(-TAU*f/sr),ates=p.r[0]/120*p.sl,f0=agir?235:330;
  let fk=0,f1=0,f2=0,fm=0,b1=0,b2=0,b3=0,q1=0,q2=0,pr=0,son=-1,guc=0,ev=0;const ev0=[];let t0=L*.72;while(!tutmaz&&t0<T_){const u=clamp((t0-L*.72)/(T_-L*.72));ev0.push([t0,(u<.35?.45+r()*.75:.85+r()*.25)*Math.min(1,.55+u)]);t0+=(1/lerp(hz*1.5,ates*1.25,u**.8))*(u<.4?.7+r()*.8:.94+r()*.12)}let ei=0;
  const a1=al(260),a2=al(1500),a3=al(5200),c1=al(95),c2=al(620);
  for(let i=0;i<n;i++){const t=i/sr,w=r()*2-1,kal=Math.min(1,t/.09),yor=tutmaz?1-.45*clamp((t-.3)/1.05):1,bos=t>L?Math.exp(-(t-L)/.075):1;fk+=hz*kal*yor*(t>L*.72&&!tutmaz?1+.9*clamp((t-L*.72)/(L*.28)):1)/sr;
    // sıkıştırma: yavaşlar, üst ölü noktadan sonra fırlar
    const fz=fk%1,yuk=Math.exp(-((fz-.62)**2)/.032),hiz=(1-.3*yuk+.1*Math.sin(TAU*(fz-.1)))*(.55+.45*kal)*yor*(t>L?.75+.5*Math.exp(-(t-L)/.12):1);
    f1+=f0*hiz/sr;f2+=f0*2.72*hiz/sr;fm+=f0*7.1*hiz/sr;
    // dişli: testere + düzensiz diş vuruşu
    const s1=(f1%1)*2-1,s2=(f2%1)*2-1,dis=Math.max(0,1-((f1*2)%1)*5);b1+=(w-b1)*a1;b2+=(w-b2)*a2;b3+=(w-b3)*a3;
    let v=1.5*(s1*.2+s2*.13+Math.sin(TAU*fm)*.035+(b3-b2)*(.34+dis*.9)+(b2-b1)*.42)*(.5+.75*yuk)*Math.min(1,t/.02)*(t>L?bos*.8:1)*(tutmaz&&t>L?bos:1);
    // silindirin havayı sıkma soluğu
    v+=b1*2.3*yuk*(t<L?1:0);
    // kontak rölesi
    if(t<.05)v+=(Math.sin(TAU*1450*t)*.5+Math.sin(TAU*3100*t)*.3+w*.5)*Math.exp(-t*190)+Math.sin(TAU*92*t)*.5*Math.exp(-t*60);
    // ilk patlamalar: egzozdan tok vuruş
    while(ei<ev0.length&&t>=ev0[ei][0]){son=ev0[ei][0];guc=ev0[ei][1];ei++}
    if(son>=0){const x=t-son,e=Math.exp(-x*(agir?34:46))*Math.min(1,x/.0015);q1+=(w-q1)*c2;q2+=(q1-q2)*c1;v+=guc*(Math.sin(TAU*(agir?74:98)*x)*.85+Math.sin(TAU*(agir?170:236)*x)*.55+(q1-q2)*2.6)*e*(agir?1.15:1)}
    // parlaklık süzgeci ve yumuşak doyum
    pr+=(v-pr)*al(agir?3400:5200);o[i]=Math.tanh(pr*1.25)*Math.min(1,(n-i)/(.07*sr))}
  let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++)o[i]*=.9/m;return{o,L:tutmaz?T_:L+(agir?.22:.16)}}
let sonMars=-9;export function mars(C,o,k,tutmaz){if(!tutmaz)sonMars=C.currentTime;const{o:d,L}=marsDizi(C.sampleRate,profil(k),tutmaz),b=C.createBuffer(1,d.length,C.sampleRate),s=C.createBufferSource(),g=C.createGain();b.getChannelData(0).set(d);s.buffer=b;g.gain.value=.5;s.connect(g).connect(o);s.start();return L}
// ---------- gerçek kayıtlar ----------
export const kayit={};let dongu={},yk=null;const sonC={};
export function kayitYukle(C){return yk??=Promise.all([import('./ses/efekt.js'),import('./ses/doga.js').catch(()=>({DONGU:{},default:{}}))]).then(async([m,dg])=>{m={default:{...m.default,...dg.default}};dongu={...(await import('./ses/efekt.js')).DONGU,...dg.DONGU};for(const k in m.default){const b=atob(m.default[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);try{kayit[k]=await new Promise((r,j)=>{const q=C.decodeAudioData(u.buffer,r,j);q?.then?.(r,j)})}catch(e){console.warn('kayıt açılamadı',k)}}return Object.keys(kayit).length}).catch(e=>{console.warn('ses kayıtları yüklenemedi',e);yk=null;return 0})}
let cC=null,cO=null;export const cikis=(C,o)=>{cC=C;cO=o};
// ad sonunda numara varsa sırayla değil rastgele seçilir, art arda aynısı gelmez
export function cal(ad,g=1,hiz=1,o=cO){if(!cC)return false;let L=[1,2,3].map(i=>ad+i).filter(k=>kayit[k]);if(!L.length)L=kayit[ad]?[ad]:[];if(!L.length||g<=.004)return!!L.length;if(L.length>1)L=L.filter(k=>k!=sonC[ad]);const k=sonC[ad]=L[Math.random()*L.length|0],s=cC.createBufferSource(),a=cC.createGain();s.buffer=kayit[k];s.playbackRate.value=hiz*(.97+Math.random()*.06);a.gain.value=g;s.connect(a).connect(o);s.start();return true}
export function donguAc(C,ad,o){if(!kayit[ad])return null;const s=C.createBufferSource(),g=C.createGain();s.buffer=kayit[ad];s.loop=true;s.loopStart=.1;s.loopEnd=.1+dongu[ad];g.gain.value=0;s.connect(g).connect(o);s.start(0,.1+Math.random()*2);return{s,g:g.gain}}
