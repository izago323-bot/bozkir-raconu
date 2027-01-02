// Karakter sesleri: kayıtlı paketler (js/ses/*.js) + konumlu çalma + kısa bağırma sentezi
import {clamp,adiff} from './util.js';import {bus,A} from './audio.js';import {SPK,voiceOf,adSes} from './lines.js';import {hitap,ben as gkMi,ad as gkAd} from './gokce.js';
const PK=['ana','aile','esnaf','yaya1','yaya2','yaya3','radyo','anons','navi','eymen','muhabbet'],M=new Map,BUF=new Map;let st=0,cur=[],talkSrc=null,gate=0,kes=0,L={x:0,z:0,a:0};
// Paketler oyun açıldıktan sonra sırayla iner, oyun beklemez
export async function loadVoices(cb){if(st)return;st=1;for(const n of PK){try{const m=(await import('./ses/'+n+'.js')).default;for(const k in m)M.set(k,m[k])}catch(e){console.warn('ses paketi',n,e)}cb?.(M.size);await new Promise(r=>setTimeout(r,60))}st=2}
export const ready=()=>M.size;export const listener=(x,z,a)=>{L.x=x;L.z=z;L.a=a};
const enc=new TextEncoder,H=new Map,MS=(1n<<64n)-1n;const hash=s=>{let v=H.get(s);if(v)return v;let h=0xcbf29ce484222325n;for(const b of enc.encode(s))h=((h^BigInt(b))*0x100000001b3n)&MS;v=h.toString(16).padStart(16,'0');H.set(s,v);return v};
// Kişinin kendi kaydı yoksa aynı cinsten başka bir ses okur; çocukların yerine kimse okumaz.
const KS=['f2','f4','f3','aylin','nermin','sevda'],ES=['m2','m4','m1','m3','m5','m6','pompaci','garson','hasan','polis','bakkal','nuri','riza','osman'];
const bk=new Map,ara=(t,s)=>{const k=hash(s+'|'+t);if(M.has(k))return k;if(s){const y=hash('*|'+t);if(M.has(y))return y;const c=hash((/^(f\d|aylin|nermin|sevda|gokce|djk)$/.test(s)?'*f|':'*m|')+t);if(M.has(c)&&!/^(f1|eymen|can|gokce|anons|navi)$/.test(s))return c}if(!s||/^(f1|eymen|anons|can|gokce|navi|djk?)$/.test(s))return k;for(const v of /^(f\d|aylin|nermin|sevda|djk)$/.test(s)?KS:ES){const q=hash(v+'|'+t);if(M.has(q))return q}return k};
const bul=(t,s)=>{const a=s+'|'+t;let k=bk.get(a);if(k&&M.has(k))return k;k=ara(t,s);if(bk.size>400)bk.clear();bk.set(a,k);return k};
export const has=(t,spk)=>M.has(bul(t,spk));
async function buf(k){let b=BUF.get(k);if(b)return b;const s=atob(M.get(k)),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const C=bus()?.C;if(!C)return null;b=await new Promise((r,j)=>{const p=C.decodeAudioData(u.buffer,r,j);p?.catch?.(()=>{})});if(BUF.size>70)BUF.delete(BUF.keys().next().value);BUF.set(k,b);return b}
export const bufOf=(t,spk)=>{const k=bul(t,spk);return M.has(k)?buf(k):Promise.resolve(null)};
// pos: dünya konumu (yoksa kulağa yakın). {dur} hemen döner
let sonT='',sonZ=0,dolu=0;const simdi=()=>performance.now();
// altyazısı çıkan ama başka yerden seslendirilmeyen sözü okur
export function altSes(who,t){who=gkAd(who);t=hitap(t,who);const v=adSes(who);if(!who||t===sonT&&simdi()-sonZ<900||!has(t,v))return;say(t,v,null,{talk:1})}
// yakında biri konuşuyor mu (navigasyon söze girmez)
export const mesgul=()=>simdi()<dolu+700;
export function say(text,spk,pos,o={}){if(!o.nv)text=hitap(text,spk);if(spk=='can'&&!pos&&!o.talk&&gkMi())spk='gokce';sonT=text;sonZ=simdi();if(A.hizli?.())return{dur:.05,rec:false};const k=bul(text,spk),m=M.get(k);if(!m)return{dur:Math.min(6,.7+text.length*.062),rec:false};const dur=m.length*.75*8/32000,B=bus();if(!o.nv&&!o.radio&&(!pos||Math.hypot(pos.x-L.x,pos.z-L.z)<5))dolu=Math.max(dolu,simdi()+dur*1e3);if(!B||A.cvol<=0)return{dur,rec:true};
  let g=o.g??1,pan=0;if(pos){const dx=pos.x-L.x,dz=pos.z-L.z,d=Math.hypot(dx,dz);if(d>32)return{dur,rec:true};g*=clamp(1.15-d/30)**1.6;pan=d>1?-Math.sin(adiff(L.a,Math.atan2(dx,dz)))*Math.min(.8,d*.14):0}
  const id=++gate;buf(k).then(b=>{if(!b||o.talk&&(talkSrc?.id>id||kes>id))return;const C=B.C,s=C.createBufferSource(),q=C.createGain();s.buffer=b;q.gain.value=g*1.25;let n=q;if(C.createStereoPanner&&pan){const p=C.createStereoPanner();p.pan.value=pan;q.connect(p);n=p}s.connect(q);n.connect(o.nv?B.nav:o.radio?B.mus:pos?B.dvox:B.vox);s.start();cur.push(s);s.onended=()=>{cur=cur.filter(x=>x!==s)};if(o.talk){try{talkSrc?.s.stop()}catch{}talkSrc={s,id}}}).catch(()=>{});return{dur,rec:true}}
export const stopTalk=()=>{kes=++gate;try{talkSrc?.s.stop()}catch{}talkSrc=null};
export const talk=(name,text,kind)=>say(text,voiceOf(kind||'sivil',name),null,{talk:1});export const spkOf=(kind,name)=>voiceOf(kind,name);
// Bağırma / inleme: iki formantlı kısa sentez, kişinin perdesinde
const F0={can:112,gokce:195,sevda:185,ramazan:96,berkay:150,tilki:88,polis:122};
export function grunt(spk,k='ah',pos){const B=bus();if(!B||A.cvol<=0)return;const C=B.C,f=F0[spk]||(spk?.[0]=='f'?205:118)*(1+(spk?.charCodeAt(1)%7||3)*.025),n=C.currentTime,d=k=='uf'?.42:k=='hop'?.14:.24,o=C.createOscillator(),g=C.createGain(),out=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*1.35,n);o.frequency.exponentialRampToValueAtTime(f*(k=='uf'?.7:.95),n+d);const fr=k=='uf'?[380,900]:k=='hop'?[480,1050]:[760,1250],s=f>170?1.15:1;for(const[i,F]of fr.entries()){const b=C.createBiquadFilter();b.type='bandpass';b.frequency.value=F*s;b.Q.value=6;const w=C.createGain();w.gain.value=i?.7:1.2;o.connect(b);b.connect(w).connect(g)}g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.5,n+.03);g.gain.exponentialRampToValueAtTime(.001,n+d);let v=1;if(pos)v=clamp(1.1-Math.hypot(pos.x-L.x,pos.z-L.z)/26);out.gain.value=v;g.connect(out).connect(pos?B.dvox:B.vox);o.start(n);o.stop(n+d+.05)}
