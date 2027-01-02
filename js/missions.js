// Hikâye motoru + yan işler; görev metinleri hikaye.js'te. Her adım küçük bir durum makinesi.
import {carpan,isBitti} from './olay.js';import * as TH from 'three';import {patch,adiff,clamp,damp,TAU} from './util.js';
import {PL,FIELD,height,doors,nearRoad,collide,route} from './world.js';import {MISSIONS,CALLS,SMS,sira,goc} from './hikaye.js';import {Car,chase,SPEC,cars} from './cars.js';import * as HU from './hud.js';import {speak} from './npc.js';import * as AU from './audio.js';
export{MISSIONS,CALLS,SMS,goc};const {toast,big}=HU,HWx=264;
const PI=Math.PI;
// Sonradan sahneye giren hikâye kişileri: G.npc'de yoksa ilk gerektiğinde G.ped ile kurulur
export const CAST={riza:{n:'Kaptan Rıza',m:'ciftci',p:[385,-422.4,0]},osman:{n:'Osman Bey',m:'esnaf',p:[234.6,94.6,PI/2]},
 // yalnız kendi görevlerinde dışarı çıkanlar
 kemal:{n:'Kemal',m:'sivil',p:[208.6,15.4,PI],g:1,o:{spk:'kemal'}},leyla:{n:'Leyla',m:'leyla',p:[216,-14.6,.2],g:1,o:{spk:'aylin',look:{sacr:[.42,.24,.13],body:'ofis'}}},alev:{n:'Alev',m:'alev',p:[207,-14.6,0],g:1,o:{spk:'f3',look:{body:'ofis'}}},selim:{n:'Tamirci Selim',m:'esnaf',p:[284.5,106,0],g:1}};
const WHO={sevda:'annen Sevda',berkay:'Berkay',gokce:'Gökçe',yusuf:'Çiftçi Yusuf',ramazan:'baban',riza:'Kaptan Rıza',osman:'Osman Bey',hasan:'Fırıncı Hasan',kemal:'kardeşin Kemal, okulun önünde',leyla:'kardeşin Leyla, hastanenin önünde',alev:'Alev, hastanenin önünde',selim:'Tamirci Selim'};
export class Story{
  constructor(G){this.G=G;this.i=0;this.s=-1;this.d={}}
  get m(){return MISSIONS[this.i]}get step(){return this.m?.steps[this.s]}
  // hikâyede bu görev geçildi mi
  gecti(id){return this.i>sira(id)}
  // telefon kayıtları görev olayı olur (Lunapark vb.)
  kanca(){const p=this.G.phone;if(!p||p.kn)return;p.kn=1;const f=p.log;p.log=(t,n)=>{f(t,n);this.event(t)}}
  saat(a){const h=this.G.sky.hour;if(a&&(h<a[0]||h>a[1])){this.G.setHour(a[2]);toast('Saat ilerledi: '+(a[2]|0)+':'+(a[2]%1?'30':'00'))}}
  begin(){const m=this.m;if(!m)return;this.kanca();this.saat(m.saat);this.tkp=null;this.s=0;this.G.say=null;big(m.n,'Bölüm '+(this.i+1));this.enter();const g=this.G;g.after(()=>{if(g.mode=='play'&&Math.random()<.5)g.mono?.('basla')},2600)}
  // kayıttan dönüş: bölüm başa sarmaz
  devam(s){const m=this.m;if(!m)return;this.kanca();this.s=Math.min(s,m.steps.length-1);this.G.say=null;this.enter()}
  enter(){const s=this.step,G=this.G,d=this.d={t:0};if(!s)return this.done();G.pathT=0;d.ev={};s.go?.(G);const P=G.P;if(s.yan&&!G.yoldas?.yaninda(s.yan)){const n=G.npc[s.yan];if(n&&!n.evde)G.yoldas?.al(s.yan,n)}if(s.who){const n=this.npc(s.who);if(n&&s.pos){n.ev0??=[n.hx,n.hz,n.ha];if(n.esl)G.yoldas?.birak(s.who);n.x=n.hx=s.pos[0];n.z=n.hz=s.pos[1];n.a=n.ha=s.pos[2]}}
    if(s.t=='herd')d.f=new Flock(G,s);if(s.t=='boat'&&!G.boats?.length)toast('Kaptan Rıza seni götürüyor');
    if(s.t=='say')G.dialog(s.l,null,()=>this.next());
    if(s.t=='fight'){d.dl=0;this.dalga(s.dalga?s.dalga[0]:s.n)}
    if(s.t=='enter'){d.c=s.spawn?new Car(G.scene,s.k,...s.spawn,{mode:'park',color:'#c8573a',fuel:100}):G.findCar(s.k);d.c.keep=true}
    if(s.t=='race'){const c=G.P.car;d.i=0;const q=s.st||[-376,8,-PI/2],me=s.me||[-376,20,-PI/2];d.r=new Car(G.scene,s.k||'dogan',...q,{mode:'ai',fuel:999});d.r.arm=0;d.ri=0;d.cd=3.6;if(c){[c.x,c.z,c.a]=me;c.vx=c.vz=0;c.w=0;c.fuel=Math.max(c.fuel,70);c.place(0)}G.cam.yaw=me[2]}
    if(s.t=='escape'){G.wanted=s.lv;G.seen=0;big('Aranıyorsun','Gözden kaybol, sokak aralarına gir')}
    if(s.t=='chase'){d.c=new Car(G.scene,s.k||'dogan',...(s.from||[HWx,-150,PI]),{mode:'ai',fuel:999});d.c.setDriver?.('sivil');d.c.hp=d.hp0=s.hp||130;d.c.arm=.75;d.wp=0;d.pts=s.pts||[[264,-300],[264,-600],[256,-600],[256,-160],[256,150],[256,560],[264,560],[264,150],[264,-160]]}
    if(s.t=='boss'){const c=d.c=this.bc;d.e=[G.enemy(s.m||'tilki',s.p?s.p[0]:(c?.x??P.x)+2,s.p?s.p[1]:(c?.z??P.z)+2.5,{hp:s.hp||150,dmg:11,boss:1,...(s.ad?{name:s.ad,spk:'m5'}:{})})]}
    if(s.t=='dagit'){let l=doors.filter(q=>new RegExp(s.kap).test(q.k)).sort((a,b)=>Math.hypot(a.x-s.c[0],a.z-s.c[1])-Math.hypot(b.x-s.c[0],b.z-s.c[1]));if(s.ara){const o=[];for(const q of l)if(o.every(e=>Math.hypot(e.x-q.x,e.z-q.z)>s.ara))o.push(q);l=o}d.pt=l.slice(0,s.n).map(q=>[q.x+Math.sin(q.a||0)*.9,q.z+Math.cos(q.a||0)*.9,q.a||0]);d.i=0}
    if(s.t=='foto')d.f0=G.stat.foto||0;if(s.t=='balik')d.f0=G.stat.balik||0;if(s.t=='is'){d.f0=G.jobs.done['n_'+s.id]||0;if(G.jobs.c&&G.jobs.c.id!=s.id)G.jobs.cancel()}
    if(s.t=='takip'){d.pts=route(s.from[0],s.from[1],s.to[0],s.to[1]);const q=this.tkp||[s.from[0],s.from[1],s.from[2],1];d.i=q[3];d.c=new Car(G.scene,s.k,q[0],q[1],q[2],{mode:'ai',fuel:999,color:s.k=='kamyon'?'#4a5a62':'#23262b'});d.c.setDriver?.('sivil');d.c.keep=true;d.bas=0;d.y=d.u=0}
    if(s.t=='final'){G.setHour(17.35)}}
  // hikâye kişisi: yoksa kur
  npc(k){const G=this.G,c=CAST[k];if(!G.npc[k]&&c&&G.ped){const n=G.npc[k]=G.ped(c.m,c.p[0],c.p[1],c.p[2],{story:true,name:c.n,...c.o});n.k=k}return G.npc[k]}
  event(e){const d=this.d;if(d.ev)d.ev[e]=(d.ev[e]||0)+1}
  // düşman dalgası
  dalga(n){const G=this.G,s=this.step,d=this.d;for(const e of d.e||[])if(e.hp<=0)G.after(()=>e.remove(),6000);d.e=[];for(let i=0;i<n;i++){const a=i/n*6.28,r=d.dl?9:2.6;d.e.push(G.enemy(['tilkiA','sivil','esnaf','ciftci'][i%4],s.p[0]+Math.cos(a)*r,s.p[1]+Math.sin(a)*r,{hp:52,dmg:6}))}}
  // adımın geçici araçları
  temiz(){const d=this.d;for(const c of d.k||[])if(c!==this.G.P.car)c.remove();d.k=null;if(this.step?.t=='takip'&&d.c&&d.c!==this.G.P.car)d.c.remove()}
  next(){this.temiz();if(this.step?.t=='takip')this.tkp=null;this.s++;this.G.save();this.enter()}
  // E düğmesine düşen görev eylemleri
  eylem(){const s=this.step,d=this.d,G=this.G,P=G.P;if(!s||P.id!='can'||G.room||P.car)return null;
    if(s.t=='dagit'&&d.pt?.[d.i]&&Math.hypot(P.x-d.pt[d.i][0],P.z-d.pt[d.i][1])<2.8)return[s.lab,()=>{P.rig.play([['talk',1],[null,.3]]);AU.fx.kapi?.();komsu(this.G,d.pt[d.i],s.s[d.i%s.s.length],d.i);AU.fx.pick();G.pathT=0;if(++d.i>=d.pt.length)this.next()}];
    if(s.t=='foto'&&Math.hypot(P.x-s.p[0],P.z-s.p[1])<s.r)return['Telefonla fotoğraf çek',()=>import('./phone.js').then(m=>m.photo())];return null}
  // görevi biten geçici kişiler ve yeri değişenler, uzaklaşınca toparlanır
  topla(dt){if((this.tT=(this.tT||0)-dt)>0)return;this.tT=1.5;const G=this.G,P=G.P,m=this.m,lz=k=>m&&(m.at==k||this.step&&m.steps.some(q=>q.who==k));
    for(const k in CAST){const n=G.npc[k];if(CAST[k].g&&n&&!lz(k)&&Math.hypot(n.x-P.x,n.z-P.z)>45){n.remove();delete G.npc[k]}}
    if(!this.step)for(const k of['gokce','osman']){const n=G.npc[k];if(n?.ev0&&!n.esl&&Math.hypot(n.x-P.x,n.z-P.z)>60){[n.hx,n.hz,n.ha]=n.ev0;n.x=n.hx;n.z=n.hz;n.a=n.ha;n.ev0=null}}}
  // peşe takılanlar: yandan sıkıştırır, uzaklaşan bırakır
  pes(dt,n){const G=this.G,P=G.P,d=this.d,c=P.car;d.k??=[];d.kn??=0;d.kt=(d.kt??5)-dt;if(d.kn<n&&d.kt<0&&c&&c.speed>6){d.kt=14;d.kn++;const q=nearRoad(P.x-Math.sin(c.a)*48,P.z-Math.cos(c.a)*48),o=q&&q.d<30?q:{x:P.x-Math.sin(c.a)*48,z:P.z-Math.cos(c.a)*48},e=new Car(G.scene,'sahin',o.x,o.z,c.a,{mode:'ai',fuel:999,color:'#23262b'});e.setDriver?.('sivil');e.vx=c.vx;e.vz=c.vz;e.hp=60;d.k.push(e);toast('Peşine Osman\'ın Şahin\'i takıldı'.replace('Osman\'ın',this.gecti('hesap')?'Osman\'ın':'Tilki\'nin'))}
    for(const e of[...d.k]){if(e.hp<=0||Math.hypot(e.x-P.x,e.z-P.z)>170){d.k.splice(d.k.indexOf(e),1);if(e.hp>0)e.remove();else{e.mode='park';e.loose=2}continue}e.tune=.95;chase(e,dt,P.x+Math.cos(P.a)*2.2,P.z-Math.sin(P.a)*2.2,{fx:G.fx.crash})}}
  done(){const m=this.m,G=this.G;G.money+=m.pay;AU.fx.ok();if(this.i<MISSIONS.length-1)HU.card?.('ok','Görev tamam',m.n+' · +₺'+m.pay.toLocaleString('tr-TR'))??big('Görev tamam','+₺'+m.pay.toLocaleString('tr-TR'));this.i++;this.s=-1;this.d={};const g=G.yoldas?.birak('gokce');if(g)g.fixed=0;G.yoldas?.birak('umay')?.remove?.();G.save();if(this.m?.auto)this.G.after(()=>{if(this.s<0)this.begin()},4200)}
  fail(why){const G=this.G,d=this.d,q=this.step;big('Olmadı',why);AU.fx.bad();if(q?.t=='takip'&&d.c)this.tkp=[d.c.x,d.c.z,d.c.a,d.i];this.temiz();for(const e of d.e||[])e.remove();d.r?.remove();d.f?.remove();if(this.step?.t=='chase'||this.step?.spawn&&d.c&&G.P.car!==d.c)d.c?.remove();this.d={t:0,hold:3};this.G.after(()=>this.enter(),2600)}
  target(){const s=this.step,d=this.d,G=this.G;if(s?.t=='is'){if(G.jobs.active)return null;const c=nearest(cars.filter(c=>c.k==s.id&&c.mode!='traffic'&&c.hp>0),G.P);return c&&c!==G.P.car?[c.x,c.z]:null}if(s?.t=='dagit')return d.pt?.[d.i]||null;if(s?.any)return G.uno?[G.uno.x,G.uno.z]:null;if(!s){const m=this.m;if(!m)return null;if(m.at){const n=this.npc(m.at);return n?[n.x,n.z]:null}return null}if(s.t=='talk'){const n=this.npc(s.who);return n?[n.x,n.z]:null}if(s.t=='boat'){const b=G.P.car?.k==s.k?null:nearest(G.boats?.filter(b=>b.k==s.k),G.P);return b?[b.x,b.z]:s.p}if(s.t=='room'||s.t=='wear'){if(G.room)return null;const q=nearest(doors.filter(q=>q.k==(s.k||s.door)),G.P);return q&&[q.x,q.z]}if(s.t=='herd')return d.f?.target();if(s.p&&!(d.e))return s.p;if(d.e){const e=d.e.find(e=>e.hp>0);return e&&[e.x,e.z]}if(s.t=='enter')return d.c&&[d.c.x,d.c.z];if(s.t=='race'&&s.pts[d.i])return s.pts[d.i];if((s.t=='chase'||s.t=='takip')&&d.c)return[d.c.x,d.c.z];if(s.t=='harvest')return[FIELD.x,FIELD.z];return null}
  text(){const s=this.step,d=this.d,G=this.G,m=this.m;if(!m)return null;if(!s){if(!m.at)return null;const nm=WHO[m.at];return[m.n,'Yeni görev: '+nm+' seni bekliyor','']}let x='';const t=this.target();const gp=G.room?G.room.d:G.P;if(t)x=G.room&&Math.hypot(t[0]-G.P.x,t[1]-G.P.z)<30?'Burada':Math.round(Math.hypot(t[0]-gp.x,t[1]-gp.z))+' m';if(s.time)x+=' · '+Math.max(0,Math.ceil(s.time-d.t))+' sn';if(d.e)x='Kalan '+d.e.filter(e=>e.hp>0).length;if(s.t=='herd')x=`Ağılda ${d.f?.in||0}/${s.n}`;if(s.t=='halay'&&d.hs)x='Ritim '+d.hs;if(s.t=='race')x=`Nokta ${Math.min(d.i+1,s.pts.length)}/${s.pts.length} · ${d.i>d.ri||d.i==d.ri&&this.ahead?'Birincisin':'İkincisin'}`;if(s.t=='harvest')x='Biçilen %'+Math.round(Math.min(1,G.world.cutRatio()/s.r)*100);if(s.t=='chase'&&d.c)x=(s.ad||'Doğan')+' hasarı %'+Math.round(100-d.c.hp/d.hp0*100)+' · '+x;if(s.dalga)x+=` · Dalga ${(d.dl||0)+1}/${s.dalga.length}`;if(s.t=='dagit')x=`${d.i}/${d.pt?.length} · `+x;if(s.t=='balik')x=`${(G.stat.balik||0)-d.f0}/${s.n} balık · `+x;if(s.t=='takip')x=(d.uy||'Mesafe iyi')+' · '+x;if(s.t=='escape')x=G.seen<2?'Görülüyorsun':'Kayboluyorsun…';return[m.n,s.x||'',x]}
  // görev aracı kalmadıysa bir önceki adıma (araca binme) dön
  yok(k){const P=this.G.P,A=this.arac?.k==k?this.arac:null;if(P.car?.k==k&&P.car.hp>0||(A?A.hp>0&&cars.includes(A):cars.some(c=>c.k==k&&c.mode!='traffic'&&c.hp>0)))return false;if(P.car?.k==k)this.G.exitCar(true);for(const c of cars.filter(c=>c.k==k&&c.mode!='traffic'&&c.hp<=0))c.remove();this.arac=null;this.s--;return true}
  update(dt){const G=this.G,P=G.P,s=this.step,d=this.d;this.topla(dt);if(!s||d.hold){return}d.t+=dt;const near=(p,r)=>Math.hypot(P.x-p[0],P.z-p[1])<r;
    if(s.time&&d.t>s.time)return this.fail(s.late||'Geç kaldın, baştan dene');
    if((s.t=='goto'||s.t=='final')&&near(s.p,s.r)){if(s.t=='final'){const g=G.npc.gokce;G.yoldas?.birak('gokce');g.ev0??=[g.hx,g.hz,g.ha];g.x=g.hx=-344;g.z=g.hz=1.2;g.a=-1.5}this.next()}
    else if(s.t=='drive'){if(s.kovala)this.pes(dt,s.kovala);if(s.frensiz&&P.car&&!near(s.p,42)){const c=P.car;if(c.brk&&!d.fu){d.fu=1;toast('Pedal boş! Direksiyonla kurtar')}if(c.speed>1||d.t>4){if(c.vf>-1&&c.vf<11){c.vx+=Math.sin(c.a)*dt*12;c.vz+=Math.cos(c.a)*dt*12}}}if(P.car&&!P.car.s.boat&&near(s.p,s.r)&&P.car.speed<(s.vmax||s.any&&99||7)&&(!s.veh||P.car.k==s.veh))this.next();else if(s.veh&&this.yok(s.veh))this.fail('Araç kullanılamaz oldu, yenisini al')}
    else if(s.t=='enter'){if(P.car&&P.car.k==s.k){this.arac=P.car;this.next()}else if(d.c.hp<=0)this.fail('Araç kullanılamaz hâlde')}
    else if(s.t=='fight'||s.t=='boss'){if(near([d.e[0].hx,d.e[0].hz],24)&&!d.w){d.w=1;if(s.taunt)toast(s.taunt);for(const e of d.e)e.agro=true}if(d.e.every(e=>e.hp<=0)){if(s.dalga&&d.dl<s.dalga.length-1){d.dl++;this.dalga(s.dalga[d.dl]);for(const e of d.e)e.agro=true;big('Dalga '+(d.dl+1),'Geliyorlar!',1500)}else this.next()}}
    else if(s.t=='race'){const c=P.car,r=d.r;if(d.cd>0){const o=Math.ceil(d.cd);d.cd-=dt;const n=Math.ceil(d.cd);if(n!=o){if(n>0){big(String(n),'',900);AU.fx.ui()}else{big('Bas gaza!','',1100);AU.fx.ok()}}if(c){c.vx=c.vz=0}return}
      const p=s.pts[d.i],q=s.pts[d.ri%s.pts.length];if(c&&near(p,14)){d.i++;AU.fx.pick();if(d.i>=s.pts.length){r.remove();return this.next()}}const lead=(d.ri-d.i)*110-(Math.hypot(r.x-q[0],r.z-q[1])-(p?Math.hypot(P.x-p[0],P.z-p[1]):0));this.ahead=lead<0;if(Math.hypot(r.x-q[0],r.z-q[1])<13)d.ri++;if(d.ri>=s.pts.length){r.remove();d.r=null;return this.fail((s.kim||'Tilki')+' senden önce bitirdi')}r.tune=(r.salt?lead>25?.9:lead<-45?1.75:lead<-12?1.45:1.2:lead>25?.8:lead<-45?1.25:1.05)*(s.zor||1);chase(r,dt,q[0],q[1],{});if(!c&&d.t>16)toast('Yarış araçla olur, bin!')}
    else if(s.t=='harvest'){if(this.yok('bicer'))return this.fail('Biçerdöver bozuldu, yenisine bin');if(P.car?.k=='bicer'&&P.car.dep>.95)P.car.dep=.5;if(G.world.cutRatio()>=s.r)this.next()}
    else if(s.t=='dal'){if(P.sw?.on&&P.sw.alt&&near(s.p,s.r))d.w=(d.w||0)+dt;if(d.w>.8){AU.fx.pick();this.next()}}
    else if(s.t=='foto'){if((G.stat.foto||0)>d.f0){if(near(s.p,s.r+4))this.next();else{d.f0=G.stat.foto;toast('Buradan görünmüyor, yaklaş')}}}
    else if(s.t=='balik'){if((G.stat.balik||0)-d.f0>=s.n&&G.mode=='play')this.next()}
    else if(s.t=='is'){const j=G.jobs;if((j.done['n_'+s.id]||0)>d.f0){j.cancel();return this.next()}if(!j.c&&P.car?.k==s.id&&P.car.speed<3)j.start(s.id);if(s.kovala&&j.c?.e>=3)this.pes(dt,s.kovala)}
    else if(s.t=='takip'){const c=d.c,D=Math.hypot(c.x-P.x,c.z-P.z),p=d.pts[Math.min(d.i,d.pts.length-1)];if(!d.bas){c.vx=c.vz=0;if(D<95||d.t>70)d.bas=1;else return}
      if(Math.hypot(c.x-p[0],c.z-p[1])<12)d.i++;if(d.i>=d.pts.length){c.vx=c.vz=0;return this.next()}c.tune=(s.k=='kamyon'?.52:.36)*(D>95?.6:1);chase(c,dt,p[0],p[1],{});d.st=c.speed<1.2?(d.st||0)+dt:0;if(c.hp<60)c.hp=100;if(d.st>6){d.st=0;const l=Math.hypot(p[0]-c.x,p[1]-c.z)||1,k=Math.min(9,l);c.x+=(p[0]-c.x)/l*k;c.z+=(p[1]-c.z)/l*k;c.a=Math.atan2(p[0]-c.x,p[1]-c.z);c.vx=c.vz=0;c.place(0)}
      d.y=D<13?d.y+dt:Math.max(0,d.y-dt);d.u=D>165?d.u+dt:0;d.uy=D<13?'Çok yakınsın!':D>120?'Uzaklaşıyor!':'';if(d.y>3.5)return this.fail('Fark edildin, biraz geriden gel');if(d.u>7)return this.fail('İzi kaybettin, tekrar yakala')}
    else if(s.t=='escape'){if(G.wanted<=0)this.next()}
    else if(s.t=='boat'){if(!G.boats?.length){if(d.t>3){P.x=s.p[0];P.z=s.p[1];this.next()}}else if(near(s.p,s.r)&&(!P.car||P.car.k==s.k&&P.car.speed<5))this.next()}
    else if(s.t=='room'){if(s.out?!G.room:G.room?.k==s.k)this.next()}
    else if(s.t=='wear'){if(d.ev[s.ev]||s.f?.(G))if(!G.room||G.mode=='play')this.next()}
    else if(s.t=='wait'){if(s.oy&&G.mode!='play')return;if(d.ev[s.ev])d.w=(d.w||0)+dt;if(d.w>(s.sec||0)||s.max&&d.t>s.max||s.f?.(G,d))this.next()}
    else if(s.t=='herd'){d.f.update(dt);if(d.f.in>=s.n){AU.fx.ok();this.next()}}
    else if(s.t=='halay'){if(!d.go&&near(s.p,6)&&!P.car){d.go=1;halay(G,s,d,()=>this.next())}}
    else if(s.t=='chase'){const c=d.c,p=d.pts[d.wp%d.pts.length];if(Math.hypot(c.x-p[0],c.z-p[1])<26)d.wp++;const D=Math.hypot(c.x-P.x,c.z-P.z);c.tune=D<25?.88:D>110?.42:.7;if(c.hp>0)chase(c,dt,p[0],p[1],{fx:G.fx.crash});else{c.vx=c.vz=0;c.mode='park';this.bc=c;return this.next()}if(D<400)d.yk=1;else if(D>420&&d.yk)return this.fail(s.lost||'Tilki Ankara yolunda kayboldu')}}
}

const nearest=(l,P)=>{let b=null,bd=1e9;for(const o of l||[]){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<bd){bd=d;b=o}}return b};
const pick=a=>a[Math.random()*a.length|0],D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// ---------- sürü: oyuncudan kaçan, birbirine sokulan koyunlar ----------
let shG;const sheepMesh=()=>{shG??=[new TH.SphereGeometry(.42,14,10).scale(.8,.78,1.25).translate(0,.72,0),new TH.SphereGeometry(.17,10,8).scale(.8,1,1.35).translate(0,.98,.62),patch(new TH.MeshStandardMaterial({color:'#e9e2d2',roughness:1})),patch(new TH.MeshStandardMaterial({color:'#2b2320',roughness:.9}))];const g=new TH.Group();for(let i=0;i<2;i++){const m=new TH.Mesh(shG[i],shG[i+2]);m.castShadow=true;g.add(m)}return g};
export class Flock{constructor(G,s){this.G=G;this.s=s;this.in=0;const[px,pz,pr]=s.pen;this.l=[];for(let i=0;i<s.n;i++){const a=2.6+i*.62,r=pr+17+i%3*4;let x=px+Math.cos(a)*r*1.05,z=pz+Math.sin(a)*r*.8;const o=G.animal?.('koyun',x,z)||{x,z,a:a,g:sheepMesh()};if(o.g&&!o.place)G.scene.add(o.g);Object.assign(o,{x,z,a:Math.random()*6,v:0,herd:1});this.l.push(o)}}
  update(dt){const P=this.G.P,[px,pz,pr]=this.s.pen,gt=this.s.gate;let n=0;for(const o of this.l){const ins=Math.hypot((o.x-px)/(pr+8),(o.z-pz)/(pr+2))<1;if(ins){o.ok=1}if(o.ok)n++;let vx=0,vz=0;const d=Math.hypot(o.x-P.x,o.z-P.z);
      if(o.ok){const e=Math.hypot(px-o.x,pz-o.z);if(e>pr*.45){vx=(px-o.x)/e*1.2;vz=(pz-o.z)/e*1.2}}
      else{if(d<9){const k=(9-d)*.55;vx+=(o.x-P.x)/d*k;vz+=(o.z-P.z)/d*k;const A=Math.atan2((o.z-pz)/19,(o.x-px)/25),da=adiff(A,Math.atan2((gt[1]-pz)/19,(gt[0]-px)/25)),on=Math.abs(da)<.17,B=on?A+da:A+Math.sign(da)*Math.min(.3,Math.abs(da)),f=on?.6:1.1,hx=px+Math.cos(B)*25*f-o.x,hz=pz+Math.sin(B)*19*f-o.z,g=Math.hypot(hx,hz)||1;vx+=hx/g*2.7;vz+=hz/g*2.7;if(Math.random()<dt*.35)AU.fx.sheep?.()}
        for(const q of this.l)if(q!==o&&!q.ok){const e=D(q,o);if(e<1.1&&e>.01){vx+=(o.x-q.x)/e*1.4;vz+=(o.z-q.z)/e*1.4}else if(e<12&&d<14){vx+=(q.x-o.x)/e*.35;vz+=(q.z-o.z)/e*.35}}
        if(height(o.x+vx,o.z+vz)<.3){vx+=(px-o.x)*.12;vz+=(pz-o.z)*.12}}
      if((o.sk=(o.sk||0)-dt)>0){const c=.26,q=.97*(o.sg||1),x=vx*c-vz*q;vz=vx*q+vz*c;vx=x}const sp=Math.min(3.4,Math.hypot(vx,vz));o.v=damp(o.v||0,sp,4,dt);if(sp>.15)o.a+=adiff(o.a,Math.atan2(vx,vz))*Math.min(1,dt*6);o.x+=Math.sin(o.a)*o.v*dt;o.z+=Math.cos(o.a)*o.v*dt;const h=collide(o.x,o.z,.4,height(o.x,o.z)+.3);if(h.hit){o.x=h.x;o.z=h.z;if(!o.ok&&d<11&&o.sk<=0){o.sk=1.4;o.hk=(o.hk||0)+1;if(!o.sg||o.hk%3==0)o.sg=-(o.sg||1)}}
      if(o.place)o.place(dt);else{o.t=(o.t||0)+o.v*dt*5;o.g.position.set(o.x,height(o.x,o.z)+Math.abs(Math.sin(o.t))*.05,o.z);o.g.rotation.set(0,o.a,Math.sin(o.t)*.05)}}
    if(n>this.in){AU.fx.pick();toast('Ağılda '+n+'/'+this.s.n)}this.in=n}
  target(){const o=this.l.find(o=>!o.ok);return o?[o.x,o.z]:null}
  remove(){for(const o of this.l)o.remove?o.remove():o.g?.removeFromParent();this.l=[]}}
// ---------- halay: ritim oyunu ----------
function halay(G,s,d,end){const P=G.P,L=[],dur=22,bt=.56;for(let i=0;i<6;i++){const p=G.ped?.(['sivil','defne','esnaf','melis','ciftci','ayla'][i],s.p[0]-1.1*(i+1),s.p[1],0,{story:true,scene:true});if(p)L.push(p)}d.hs=0;let t=0,last=-1,hit=0;G.isik=[s.p[0]-2,s.p[1]+3.4];AU.radio?.(1);
  const tick=dt=>{t+=dt;const b=t/bt,n=Math.floor(b),f=Math.abs(b-Math.round(b));const cx=s.p[0]+Math.sin(t*.35)*2.2,cz=s.p[1];[P,...L].forEach((p,i)=>{p.x=cx-i*1.02;p.z=cz+Math.sin(b*Math.PI/2+i*.25)*.22;p.a=0;if(p.hx!==undefined){p.hx=p.x;p.hz=p.z;p.ha=0}p.rig.setPose('dance');p.rig.smile=1});P.rig.root.position.set(P.x,P.y,P.z);P.rig.root.rotation.y=0;P.rig.update(dt,0);
    G.cam.yaw=Math.PI+Math.sin(t*.18)*.5;G.cam.pitch=.1;HU.bar?.('Vurduğunda '+(HU.I.touch?'dokun':'E ya da sol tık')+' · Ritim '+d.hs,1-Math.min(1,f*2));
    if(HU.tap('act')|HU.tap('hit')|HU.tap('jump')){if(f<.24&&n!=hit){hit=n;d.hs++;AU.fx.clap?.()??AU.fx.pick()}else d.hs=Math.max(0,d.hs-1)}return t<dur};
  const done=()=>{HU.bar?.(null);G.isik=null;for(const p of L)p.remove();P.rig.setPose(null);P.rig.smile=0;AU.radio?.(-1);const m=Math.min(1500,d.hs*60);G.money+=m;toast('Takı parası +₺'+m);G.fx.confetti?.(P.x,P.y+2,P.z);end()};
  if(G.act)G.act((function*(){let dt=yield;while(tick(dt))dt=yield;done()})(),{loop:1,noskip:1});else done()}
// ---------- yan işler ----------
export const RACES=[{n:'Çarşı turu',fee:100,pay:450,p:[80,-160,Math.PI],pts:[[80,-80],[160,-80],[160,110],[110,70],[25,16],[0,0],[-63,-100],[-125,-200],[0,-200],[80,-160]]},{n:'D750 sprinti',fee:200,pay:900,p:[256,120,0],pts:[[256,220],[256,330],[256,440],[256,560],[264,560],[264,400],[264,220],[264,90]]},{n:'Tuz çemberi',fee:300,pay:1400,p:[-376,20,-Math.PI/2],pts:[[-480,-60],[-620,-150],[-780,-80],[-820,90],[-700,240],[-520,230],[-400,90]]}];
export const SIDE=[
 {id:'taksi',n:'Taksicilik',x:'Bir taksiye bin, yolcu taşı. Hızlı ve hasarsız götürürsen bahşiş var.',p:[92,14],k:'taksi',lab:'Taksiciliğe başla'},
 {id:'dolmus',n:'Dolmuşçuluk',x:'Altı durak, sarsmadan sür. Konfor puanı parayı belirler.',p:[52,7],k:'dolmus',lab:'Dolmuş seferine başla'},
 {id:'paket',n:'Paket servis',x:'Lokantadan sıcak yemeği al, dört eve soğumadan yetiştir.',door:'lokanta',lab:'Paket servise başla'},
 {id:'hasat',n:'Biçerdöverle hasat',x:'Çiftlikte biçerdövere bin, tarlayı biç. Depo dolunca römorka boşalt, traktörle ofise sat.',p:[330,292],k:'bicer',lab:'Hasada başla'},
 ...RACES.map((r,i)=>({id:'yaris'+i,n:'Sokak yarışı: '+r.n,x:`Giriş ₺${r.fee}, birinciye ₺${r.pay}.`,p:[r.p[0],r.p[1]],race:i,lab:`${r.n} yarışına gir (₺${r.fee})`}))];
const TX=['firin','cami','meydan','petrol','ev','tuz','tarla','dugun','karakol','sahil','pavyon'],ST=['meydan','pazar','cami','karakol','kahve','taksi','firin','dugun','petrol'];
const onW=k=>{const q=nearRoad(PL[k].x,PL[k].z);return{x:q.x,z:q.z,n:PL[k].n}},FK=['sivil','ayla','esnaf','defne','ciftci','melis','selda'];
export class Jobs{
  constructor(G){this.G=G;this.c=null;this.done={}}
  get active(){return!!this.c}
  // yakındaki iş teklifi: [etiket, fn] ya da null
  offer(){const G=this.G,P=G.P;if(this.c||G.wanted>0)return null;for(const j of SIDE){if(j.k){if(P.car?.k==j.k&&P.car.speed<2&&P.car.mode!='traffic')return[j.lab,()=>this.start(j.id)]}else if(j.race!==undefined){if(P.car&&!P.car.s.boat&&P.car.speed<4&&Math.hypot(P.x-j.p[0],P.z-j.p[1])<9)return[j.lab,()=>this.start(j.id)]}else if(j.door){const q=!P.car&&!G.room&&G.kapi?.(j.door);if(q&&Math.hypot(P.x-q[0],P.z-q[1])<7)return[j.lab,()=>this.start(j.id)]}}return null}
  start(id){const G=this.G,j=SIDE.find(j=>j.id==id);if(!j)return;this.cancel();const c=this.c={j,id,t:0,s:0,n:0,sum:0};this['i_'+(j.race!==undefined?'yaris':id)](c);G.pathT=0;if(this.c)HU.popup?.(j.n,'Yan iş')}
  cancel(why){const c=this.c;if(!c)return;for(const p of c.peds||[])p.remove?.();for(const r of c.r||[])r.remove();this.G.P.car?.setPassenger?.(null);this.c=null;this.G.pathT=0;if(why)toast(why)}
  pay(n,t){n=Math.max(0,Math.round(n*(this.c.j.race===undefined?carpan(this.c.id):1)));this.G.money+=n;AU.fx.cash();this.G.phone?.log?.(t,n);toast(t+', +₺'+n);this.c.sum+=n}
  ped(p,k){const G=this.G,q=G.ped?.(k||pick(FK),p.x+2.6,p.z+2.6,0,{story:true});if(q)(this.c.peds??=[]).push(q);return q}
  update(dt){const c=this.c;if(!c)return;c.t+=dt;this['u_'+(c.j.race!==undefined?'yaris':c.id)](c,dt)}
  target(){return this.c?.p||null}
  marks(){const c=this.c,o=c?.p?[[...c.p,'#f2b60f',12]]:[];for(const r of c?.r||[])o.push([r.x,r.z,'#e2281a',9]);return o}
  text(){const c=this.c;if(!c)return null;const P=this.G.room?this.G.room.d:this.G.P,m=c.p?Math.round(Math.hypot(c.p[0]-P.x,c.p[1]-P.z))+' m':'';return[c.j.n,c.x||'',m+(c.lt!==undefined?' · '+Math.max(0,Math.ceil(c.lt))+' sn':'')+(c.i||'')]}
  stop(c,r=8){const P=this.G.P;return P.car&&Math.hypot(P.x-c.p[0],P.z-c.p[1])<r&&P.car.speed<1.5}
  // taksi
  i_taksi(c){const q=onW(pick(['kahve','meydan','dugun','petrol','karakol','firin']));c.p=[q.x,q.z];c.x='Yolcuyu al: '+q.n;c.w=this.ped(q);toast('Yolcu bekliyor: '+q.n)}
  u_taksi(c,dt){const G=this.G,P=G.P;if(P.car?.k!='taksi')return this.cancel('Taksi mesaisi bitti, toplam ₺'+c.sum);if(c.s)c.lt-=dt;if(!this.stop(c))return;if(!c.s){let q;do q=onW(pick(TX));while(Math.hypot(q.x-P.x,q.z-P.z)<130);c.d=Math.hypot(q.x-P.x,q.z-P.z);c.p=[q.x,q.z];c.s=1;c.x='Yolcuyu götür: '+q.n;c.lt=c.d/7+22;c.hp=P.car.hp;G.ax.bin(P.car,c.w,c.w?.k||'sivil');c.peds=[];AU.fx.door();HU.sub?.('Yolcu',q.n+' lütfen, acelem var.',3)}else{this.pay(Math.max(20,40+c.d*.42+Math.max(0,c.lt)*3-(c.hp-P.car.hp)*2),'Yolcu indi');isBitti('taksi');G.ax.insin(P.car);c.n++;c.s=0;delete c.lt;this.i_taksi(c)}G.pathT=0}
  // dolmuş: konfor = ani hız ve savrulma değişimi
  i_dolmus(c){c.k=100;c.in=0;c.r0=ST.slice().sort(()=>Math.random()-.5).slice(0,6);this.durak(c)}
  durak(c){const q=onW(c.r0[c.n]);c.p=[q.x,q.z];c.x=`Durak ${c.n+1}/6: ${q.n}`;c.lt=Math.hypot(q.x-this.G.P.x,q.z-this.G.P.z)/6+28;this.ped(q);c.b=0;this.G.pathT=0}
  u_dolmus(c,dt){const G=this.G,v=G.P.car;if(v?.k!='dolmus')return this.cancel('Dolmuş seferi yarıda kaldı');c.lt-=dt;const a=(v.vf-(c.v??v.vf))/Math.max(dt,.001),l=Math.abs(v.w*v.vf);c.v=v.vf;if(c.in&&(a<-9||l>6.5)){c.k=Math.max(0,c.k-dt*22);if((c.sh=(c.sh||0)-dt)<0){c.sh=6;HU.sub?.('Yolcu',pick(['Yavaş kaptan, yumurta var!','Kaptan, biz de insanız!','Oğlum düğüne mi yetişiyoruz?']),3)}}
    c.i=` · Konfor %${Math.round(c.k)} · ${c.in} yolcu`;if(!this.stop(c,9)){if(c.b){c.b=0;HU.bar?.(null)}return}c.b+=dt;HU.bar?.('Yolcu inip biniyor',c.b/2.6);if(c.b<2.6)return;HU.bar?.(null);AU.fx.door();for(const p of c.peds||[])p.remove?.();c.peds=[];const off=c.n?1+Math.random()*c.in*.6|0:0,on=1+Math.random()*4|0;c.in=Math.max(0,c.in-off)+on;v.setPassenger?.('ayla');this.pay(on*18+(c.lt>0?12:0),on+' yolcu bindi');HU.sub?.('Yolcu',pick(['Bir öğrenci uzatır mısın?','Müsait bir yerde inecek var.','Paranın üstü kalsın kaptan.']),3);if(++c.n<6)return this.durak(c);const t=c.k*6;this.pay(t,'Sefer tamam, konfor primi');isBitti('dolmus');HU.card?.('ok','Sefer tamam',`Konfor %${Math.round(c.k)} · toplam ₺${c.sum}`);this.done.dolmus=Math.max(this.done.dolmus||0,c.k|0);this.cancel()}
  // paket servis: kapıya kadar yaya
  i_hasat(c){if(this.G.world.cutRatio()>.5)this.G.world.regrow();c.kes=0;c.p=[FIELD.x,FIELD.z];c.x='Buğdayı biç'}
  bicti(n){if(this.c?.id=='hasat')this.c.kes+=n}
  u_hasat(c){if(this.G.P.car?.k!='bicer'){c.x='Biçerdövere geri bin';return}c.x='Biçilen: %'+Math.min(100,Math.round(c.kes/18));if(c.kes>=1800){this.pay(650,'Hasat yevmiyesi');HU.card?.('ok','Hasat tamam','Depoyu römorka boşaltıp ofise satabilirsin');this.done.hasat=1;isBitti('hasat');this.cancel()}}
  i_paket(c){const P=this.G.P,q=nearest(doors.filter(q=>q.k=='lokanta'),P);c.p=[q.x,q.z];c.x='Lokantadan paketleri al'}
  u_paket(c,dt){const G=this.G,P=G.P;if(c.lt!==undefined&&(c.lt-=dt)<0)return this.cancel('Yemek soğudu, müşteri almadı');if(P.car||Math.hypot(P.x-c.p[0],P.z-c.p[1])>2.4||G.room)return;if(c.s){this.pay(70+c.lt*2,'Paket teslim');HU.sub?.('Müşteri',pick(['Eline sağlık, turşu koydunuz mu?','Vallahi sıcacık. Bekle, üstünü vereyim.','Kapıya kadar getirmiş, sağ ol evladım.']),3);if(++c.n>=4){HU.card?.('ok','Servis bitti','4 paket · toplam ₺'+c.sum);this.done.paket=1;isBitti('paket');return this.cancel()}}else{c.s=1;AU.fx.pick();toast('4 paket sırtında. Soğutma!')}const l=doors.filter(q=>(q.k=='daire'||q.k=='koy')&&Math.hypot(q.x-P.x,q.z-P.z)>60&&Math.hypot(q.x-P.x,q.z-P.z)<320),q=pick(l);c.p=[q.x,q.z];c.x=`Teslimat ${c.n+1}/4: ${q.n}`;c.lt=Math.hypot(q.x-P.x,q.z-P.z)/5+30;G.pathT=0}
  // yarış: iki rakip
  i_yaris(c){const G=this.G,R=RACES[c.j.race],v=G.P.car;if(!v||G.money<R.fee){this.c=null;return toast(v?'Giriş parası yetmiyor':'Araçla gelmelisin')}G.money-=R.fee;const[x,z,a]=R.p,lx=Math.cos(a),lz=-Math.sin(a);Object.assign(v,{x,z,a,vx:0,vz:0,w:0});v.place(0);G.cam.yaw=a;c.R=R;c.cd=3.6;c.q=0;c.p=R.pts[0];c.r=[-1,1].map((s,i)=>{const r=new Car(G.scene,i?'dogan':'sahin',x+lx*s*4,z+lz*s*4,a,{mode:'ai',fuel:999});r.arm=0;r.i=0;return r});c.x='Rakipleri geç'}
  u_yaris(c,dt){const G=this.G,P=G.P,v=P.car,N=c.R.pts;if(c.cd>0){const o=Math.ceil(c.cd);c.cd-=dt;const n=Math.ceil(c.cd);if(n!=o){n>0?(big(String(n),'',900),AU.fx.ui()):(big('Bas gaza!','',1100),AU.fx.ok())}if(v)v.vx=v.vz=0;return}
    const rk=o=>o.i*1000-Math.hypot(o.x-N[Math.min(o.i,N.length-1)][0],o.z-N[Math.min(o.i,N.length-1)][1]),me=rk({i:c.q,x:P.x,z:P.z});let pos=1;for(const r of c.r){if(r.i<N.length){const q=N[r.i];chase(r,dt,q[0],q[1],{});if(Math.hypot(r.x-q[0],r.z-q[1])<13)r.i++;const g=rk(r)-me;r.tune=g>900?.36:g>150?.46:g>50?.56:g>8?.7:g<-60?1.08:.84}else r.vx=r.vz=0;if(r.i>=N.length||rk(r)>me)pos++}
    c.i=` · Nokta ${c.q+1}/${N.length} · ${pos}. sıradasın`;if(v&&Math.hypot(P.x-N[c.q][0],P.z-N[c.q][1])<14){c.q++;AU.fx.pick();G.pathT=0;if(c.q>=N.length){if(pos==1){this.done['r'+c.j.race]=1;this.pay(c.R.pay,'Birincilik ödülü');HU.card?.('ok','Birincisin',c.R.n)}else{if(pos==2)this.pay(c.R.fee,'İkincilik');big(pos+'. oldun','Bir daha dene')}return this.cancel()}c.p=N[c.q]}if(!v&&(c.off=(c.off||0)+dt)>12)this.cancel('Yarıştan çekildin')}
  save(){return this.done}load(o){this.done=o||{}}
}
// kapıyı açan komşu: çıkar, sözünü söyler, uzaklaşınca içeri girer
const KOMSU=['ciftci','defne','sivil','selda','esnaf'],KSES=['m5','f3','m2','f1','m4'];
function komsu(G,q,t,i){const P=G.P,a=q[2]||0,x=q[0]-Math.sin(a)*.5,z=q[1]-Math.cos(a)*.5,p=G.mkPed(KOMSU[i%5],x,z,Math.atan2(P.x-x,P.z-z),{story:true,fixed:1,name:'Komşu',spk:KSES[i%5],sohbet:['Allah kolaylık versin.']});p.rig.smile=.8;p.rig.play?.([['talk',2.4],[null,.3]]);speak(p,t,1);const s=setInterval(()=>{if(Math.hypot(P.x-p.x,P.z-p.z)<9&&G.mode!='down')return;clearInterval(s);p.remove()},700)}
