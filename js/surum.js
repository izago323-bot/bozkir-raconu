// Yeni sürüm denetimi: telefon ana ekranından açılan oyun eski dosyalarda takılı kalmasın
export const SURUM='3.27.2';
let is=0;
// inerken oyuna girildiyse sayfa kendiliğinden yenilenmez, menüye düğme konur
const git=async(f,v,el)=>{if(is)return;is=1;try{const L=[...new Set([...(f||[]),'js/alev-kalca.js','js/mayo.js','js/bebek.js'])];await Promise.all(L.map(u=>fetch(u,{cache:'reload'}).catch(()=>{})))}finally{const g=window.__G;if(!el&&g&&g.mode!='title'){is=0;kutu(v,f)}else location.reload()}};
const kutu=(v,f)=>{if(document.getElementById('yeniS'))return;const b=document.createElement('button');b.id='yeniS';b.type='button';b.textContent='Yeni sürüm hazır ('+v+'). Dokun, güncelle';b.onclick=()=>{b.textContent='Güncelleniyor…';try{window.__G?.save?.()}catch{}git(f,v,1)};(document.getElementById('dun')||document.body).append(b)};
export async function bak(){try{const r=await fetch('surum.json?'+Date.now(),{cache:'no-store'});if(!r.ok)return;const{v,f}=await r.json();if(!v||v==SURUM)return;const g=window.__G;let d=0;try{d=sessionStorage.getItem('surumD')==v;sessionStorage.setItem('surumD',v)}catch{d=1}if(!d&&(!g||g.mode=='title'))git(f,v);else kutu(v,f)}catch{}}
bak();let son=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-son>6e4){son=Date.now();bak()}});
const t=document.getElementById('title');if(t){const s=document.createElement('small');s.id='srm';s.textContent='Sürüm '+SURUM;t.append(s)}
