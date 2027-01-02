// Açılış: önce sürüm denetimi, sonra oyun (önbellekte eski surum.js kaldıysa doğrudan oyun)
try{const S=await import('./surum.js');await S.once?.()}catch(e){console.warn('sürüm denetimi',e)}
await import('./game.js');
