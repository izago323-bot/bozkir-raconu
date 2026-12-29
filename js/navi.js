// Sesli navigasyon: rotadaki dönüşleri önceden söyler, ekranda ok ve kalan mesafe gösterir
import {adiff,clamp} from './util.js';import * as VO from './voice.js';import * as AU from './audio.js';
export const SOZ=['Rota oluşturuldu.','Rota yeniden hesaplanıyor.','Hedefinize ulaştınız.','Düz devam edin.','Mümkünse geri dönün.','500 metre sonra sağa dönün.','500 metre sonra sola dönün.','200 metre sonra sağa dönün.','200 metre sonra sola dönün.','100 metre sonra sağa dönün.','100 metre sonra sola dönün.','Şimdi sağa dönün.','Şimdi sola dönün.','200 metre sonra hedefinize ulaşacaksınız.','Hedefiniz sağ tarafta.','Hedefiniz sol tarafta.','Sesli yönlendirme açık.'];
let G,H,O,el,ok,mt,yz,cz;const hyp=Math.hypot,N={t:0,h:null,k:'',de:{},son:-9,ys:-99,yh:-99,tr:0,dz:0,uz:0};
// rota çizgisi: yola inen ilk ve son küçük adım dönüş sayılmaz
function cizgi(p){let L=p.map(q=>[q[0],q[1]]);if(L.length>2&&hyp(L[1][0]-L[0][0],L[1][1]-L[0][1])<16)L.shift();if(L.length>2){const a=L.at(-2),b=L.at(-1);if(hyp(a[0]-b[0],a[1]-b[1])<16)L.pop()}const o=[L[0]];for(const q of L.slice(1))if(hyp(q[0]-o.at(-1)[0],q[1]-o.at(-1)[1])>2)o.push(q);return o}
// dönüşler: +x doğu, +z güney; çapraz çarpım artıysa sağ. 14 m içindeki köşeler tek dönüştür
export function donusler(L,x,z){let b=1e9,bi=0,bt=0,d0=0;const U=[0];for(let i=1;i<L.length;i++)U.push(U[i-1]+hyp(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));for(let i=1;i<L.length;i++){const[a,c]=L[i-1],l=U[i]-U[i-1],dx=(L[i][0]-a)/l,dz=(L[i][1]-c)/l,t=clamp((x-a)*dx+(z-c)*dz,0,l),d=hyp(a+dx*t-x,c+dz*t-z);if(d<b-.5){b=d;bi=i;bt=U[i-1]+t}}d0=bt;const D=[];
  for(let i=Math.max(1,bi);i<L.length-1;i++){const a=Math.atan2(L[i][1]-L[i-1][1],L[i][0]-L[i-1][0]),c=Math.atan2(L[i+1][1]-L[i][1],L[i+1][0]-L[i][0]),q=Math.atan2(Math.sin(c-a),Math.cos(c-a)),s=D.at(-1);if(s&&U[i]-s.u<14){s.a+=q;s.cik=Math.atan2(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1]);continue}D.push({u:U[i],a:q,cik:Math.atan2(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1]),x:L[i][0],z:L[i][1]})}
  const y=L[Math.min(bi,L.length-1)],o=L[bi-1]||L[0];return{D:D.filter(d=>Math.abs(d.a)>.56).map(d=>({...d,m:d.u-d0,yon:d.a>0?'sağ':'sol'})),kalan:U.at(-1)-d0,sap:b,ilk:Math.atan2(y[0]-o[0],y[1]-o[1])}}
const sus=()=>!O.navi||G.mode!='play'||G.LF?.scene?.()||VO.mesgul()||/^(chase|race|fight|escape)$/.test(G.story?.step?.t||'')||G.jobs?.c?.j?.race!==undefined;
function de(t,ara=3.4){if(sus()||G.time-N.son<ara)return false;const s=VO.say(t,'navi',null,{nv:1,g:1.1});N.son=G.time+s.dur;G.navi.L?.push([t,+G.time.toFixed(1),s.rec]);if(AU.station()>=0){AU.musicVol(.35);G.after(()=>AU.musicVol(1),s.dur*1000+150)}return true}
const yaz=m=>m>=950?(m/1000).toFixed(1).replace('.',',')+' km':(m>=100?Math.round(m/50)*50:Math.max(10,Math.round(m/10)*10))+' m';
const OK={duz:'M12 3 6 10h4v11h4V10h4z',sag:'M14 3v4H9a4 4 0 0 0-4 4v10h4V11h5v4l7-6z',geri:'M9 21V9a3 3 0 0 1 6 0v5h-3l5 6 5-6h-3V9A7 7 0 0 0 5 9v12z',var:'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 4.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z'};
let ek='';function kart(k,m,alt){const s=k+m+alt+O.navi;if(s==ek)return;ek=s;const g=!!k;el.hidden=!g;document.body.classList.toggle('nv',g);if(!g)return;ok.setAttribute('d',OK[k=='sol'?'sag':k]);ok.parentNode.style.scale=k=='sol'?'-1 1':'1 1';mt.textContent=m;yz.textContent=alt;cz.hidden=!!O.navi}
function bitti(){if(N.h&&!N.var){N.var=1;N.vt=G.time+6}N.k=''}
export function tick(dt){if(!G)return;const P=G.P,c=P.car,p=G.path;if((N.t-=dt)>0)return;N.t=.15;
  const kap=!c||c.s.boat||G.room;if(N.var){if(kap||G.time>N.vt)N.var=0;else if(N.var==1&&de('Hedefinize ulaştınız.',.6)){N.var=2;N.yh=G.time}}
  if(kap||G.mode=='menu'){kart('');if(kap&&!G.room){N.h=null;N.k='';N.kln=null}return}
  if(!p||p.length<2){if(N.h&&hyp(P.x-N.h[0],P.z-N.h[1])<34&&c)bitti();N.h=null;N.kln=null;kart('');return}
  const h=p.at(-1),uz=hyp(h[0]-P.x,h[1]-P.z);
  // hedef değişti mi
  if(!N.h||hyp(h[0]-N.h[0],h[1]-N.h[1])>30){if(N.h&&!N.varH&&hyp(P.x-N.h[0],P.z-N.h[1])<30)bitti();N.h=[...h];N.de={};N.k='';N.kln=null;N.sd=N.kc=null;N.kac=0;N.varH=0;N.yeni=uz>90&&G.time-N.yh>14?G.time+5:0;N.duz=0}else N.h=[...h];
  if(N.yeni){if(G.time>N.yeni)N.yeni=0;else if(de('Rota oluşturuldu.',.5)){N.yeni=0;N.yh=G.time;N.ys=G.time}}
  if(uz<20&&!N.varH){N.varH=1;bitti()}if(N.varH&&uz<30){kart('var',yaz(uz),'Hedef');return}
  const L=cizgi(p);if(L.length<2){kart('var',yaz(uz),'Hedef');return}
  const q=donusler(L,P.x,P.z),v=c.speed,d=q.D[0],geri=v>2.5&&c.vf>0&&Math.abs(adiff(c.a,q.ilk))>2.2&&q.sap<14;
  // rotadan sapma: kalan yol birden uzadıysa
  if(N.kln!=null&&q.kalan>N.kln+45&&G.time-N.ys>14&&v>3&&!geri){if(de('Rota yeniden hesaplanıyor.',.8)){N.ys=G.time;N.de={};N.duz=0}}N.kln=q.kalan;
  if(geri){N.tr+=.15;if(N.tr>1.6){kart('geri','','Geri dön');if(G.time-(N.gz??-99)>16&&de('Mümkünse geri dönün.',1))N.gz=N.ys=G.time;return}}else N.tr=0;
  // kaçırılan dönüş: ya rota önceden değişti ya da köşeyi dönmeden geçti
  const e=N.sd;if(e&&(!d||hyp(d.x-e.x,d.z-e.z)>3)&&!L.some(a=>hyp(a[0]-e.x,a[1]-e.z)<3&&hyp(P.x-e.x,P.z-e.z)>12)){if(e.m>40)N.kac=G.time;else N.kc={t:G.time+1.5,a:e.cik};N.sd=null}if(d)N.sd={x:d.x,z:d.z,m:d.m,cik:d.cik};
  if(N.kc&&G.time>N.kc.t){if(v>3&&Math.abs(adiff(c.a,N.kc.a))>1)N.kac=G.time;N.kc=null}
  if(N.kac){if(G.time-N.kac>3||G.time-N.ys<8)N.kac=0;else if(de('Rota yeniden hesaplanıyor.',.6)){N.kac=0;N.ys=G.time;N.de={};N.duz=0}}
  const k=d?Math.round(d.x)+','+Math.round(d.z):'son';
  if(k!=N.k){const on=N.k;N.k=k;if(on&&on!='son')N.duz=(d?d.m:q.kalan)>330?G.time+2.5:0}
  if(N.duz&&G.time>N.duz&&!N.yeni){if(G.time>N.duz+6)N.duz=0;else if(de('Düz devam edin.'))N.duz=0}
  if(d){const s=N.de[k]??={},y=d.yon=='sağ'?'sağa':'sola',yk=clamp(v*1.9,18,48);
    if(d.m<yk){if(!s.s&&de('Şimdi '+y+' dönün.',.5))s.s=1}
    else if(d.m<212&&d.m>165){if(!s.m&&de('200 metre sonra '+y+' dönün.'))s.m=200}
    else if(d.m<112&&d.m>72){if(!s.y&&!(s.m&&v>13)&&de('100 metre sonra '+y+' dönün.'))s.y=1}
    else if(d.m<520&&d.m>430&&v>14&&!s.b&&de('500 metre sonra '+y+' dönün.'))s.b=1;
    kart(d.m<900?d.yon=='sağ'?'sag':'sol':'duz',yaz(d.m),d.m<900?d.yon=='sağ'?'Sağa dön':'Sola dön':'Düz devam et')}
  else{const s=N.de.son??={};if(q.kalan<212&&q.kalan>150&&!s.m&&de('200 metre sonra hedefinize ulaşacaksınız.'))s.m=1;
    if(uz<60&&uz>22&&!s.y){const a=adiff(c.a,Math.atan2(h[0]-P.x,h[1]-P.z));if(Math.abs(a)>.5&&Math.abs(a)<2.4&&hyp(h[0]-L.at(-1)[0],h[1]-L.at(-1)[1])>3&&de(a<0?'Hedefiniz sağ tarafta.':'Hedefiniz sol tarafta.',1))s.y=1}
    kart(q.kalan>70?'duz':'var',yaz(q.kalan),q.kalan>70?'Hedefe düz':'Hedef')}}
export function initNavi(g,c){G=g;H=c.H;O=c.O;const S='http://www.w3.org/2000/svg';el=document.createElement('button');el.id='nav';el.type='button';el.hidden=true;el.setAttribute('aria-label','Navigasyon, sesi aç ya da kapat');const s=document.createElementNS(S,'svg');s.setAttribute('viewBox','0 0 24 24');ok=document.createElementNS(S,'path');s.append(ok);const d=document.createElement('span');mt=document.createElement('b');yz=document.createElement('small');cz=document.createElement('i');cz.textContent='Ses kapalı';cz.hidden=true;d.append(mt,yz,cz);el.append(s,d);H.$('hud').append(el);
  el.onclick=e=>{e.stopPropagation();const q=H.$('navi');q.click();ek='';if(O.navi)ses();H.toast(O.navi?'Navigasyon sesi açık':'Navigasyon sesi kapalı')};G.navi={N,donusler,cizgi}}
export const ses=()=>{if(O?.navi)de('Sesli yönlendirme açık.',0)};
