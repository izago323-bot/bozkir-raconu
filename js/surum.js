// Yeni sürüm denetimi: telefon ana ekranından açılan oyun eski dosyalarda takılı kalmasın
export const SURUM='3.27.3';
let is=0;const HK='bozkir-dosya';
// yalnız değişen dosyalar iner (h: dosya → özet); gövdesi okunup bırakılır, bellekte birikmez
const indir=async(L,h,yaz)=>{let E={};try{E=JSON.parse(localStorage.getItem(HK))||{}}catch{}const Q=L.filter(u=>!h||!h[u]||E[u]!==h[u]),n=Q.length;let b=0;await Promise.all([0,1,2,3].map(async()=>{for(let u;u=Q.shift();){try{const r=await fetch(u,{cache:'reload'}),d=r.body?.getReader();if(d)for(;;){const{done}=await d.read();if(done)break}else await r.blob();if(r.ok&&h?.[u])E[u]=h[u]}catch{}yaz?.(++b,n)}}));try{localStorage.setItem(HK,JSON.stringify(E))}catch{}};
const git=async(f,v,h)=>{if(is)return;is=1;try{await indir(f||[],h)}finally{location.reload()}};
const kutu=(v,f,h)=>{if(document.getElementById('yeniS'))return;const b=document.createElement('button');b.id='yeniS';b.type='button';b.textContent='Yeni sürüm hazır ('+v+'). Dokun, güncelle';b.onclick=()=>{b.textContent='Güncelleniyor…';try{window.__G?.save?.()}catch{}git(f,v,h)};(document.getElementById('dun')||document.body).append(b)};
const sor=async()=>{const r=await fetch('surum.json?'+Date.now(),{cache:'no-store'});if(!r.ok)return null;return r.json()};
// Oyun dünyası kurulmadan önce bakılır: yeni sürüm varsa önce o iner, sayfa boşken yenilenir (iki oyun birden belleğe girmez)
export async function once(){try{const q=await Promise.race([sor(),new Promise(r=>setTimeout(r,3500,null))]);if(!q?.v)return;if(q.v==SURUM){try{if(q.h&&!localStorage.getItem(HK))localStorage.setItem(HK,JSON.stringify(q.h))}catch{}return}let d=1;try{d=sessionStorage.getItem('surumD')==q.v;sessionStorage.setItem('surumD',q.v)}catch{}if(d)return kutu(q.v,q.f,q.h);const e=document.getElementById('lt');is=1;await indir(q.f,q.h,(b,n)=>{if(e)e.textContent='Yeni sürüm iniyor, '+b+'/'+n});location.reload();await new Promise(()=>{})}catch{}}
export async function bak(){try{const q=await sor();if(q?.v&&q.v!=SURUM)kutu(q.v,q.f,q.h)}catch{}}
let son=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-son>6e4){son=Date.now();bak()}});
const t=document.getElementById('title');if(t){const s=document.createElement('small');s.id='srm';let k='';try{k=localStorage.getItem('bozkir-yuk')||(localStorage.getItem('bozkir-acik')?'Oyun açıkken':'')}catch{}s.textContent='Sürüm '+SURUM+(k?' · geçen sefer burada kapandı: '+(k=='1'?'açılış':k):'');t.append(s)}
