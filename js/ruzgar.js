// Can Arslan'ın rüzgâr gülleri: her oyun sabahı 08:00'de türbin başı gelir
import {TURBIN} from './world.js';

let G,H;
export const BIRIM=100;
export const ADET=TURBIN.length;
export const GUNLUK=ADET*BIRIM;

const sonSabah=()=>{const g=G.ev.gun||0;return G.sky.hour>=8?g:g-1};

export function ruzgarTick(){
  if(!G?.ev||!G.sky||G.mode=='title')return;
  const son=sonSabah();
  if(G.ev.ruzgarGun==null){G.ev.ruzgarGun=son;return}
  if(son<=G.ev.ruzgarGun)return;
  const n=son-G.ev.ruzgarGun,tut=n*GUNLUK;
  G.money+=tut;G.ev.ruzgarGun=son;
  G.phone?.log?.('Rüzgar gülleri',tut);
  H.toast('Rüzgar gülleri: +'+tut+'₺',4200);
  try{G.save?.()}catch{}
}

export function initRuzgar(g,c){
  G=g;H=c.H;
  G.ruzgar={adet:ADET,birim:BIRIM,gunluk:GUNLUK,sahip:'Can Arslan'};
}
