// Gece kuralı: Umay 20:00 yatışı, Alev kıyafet geçişleri, kayıt/yükleme, eş adı
import {createRequire} from 'module';
import {mkdirSync, writeFileSync} from 'fs';
import {dirname, join} from 'path';
import {fileURLToPath} from 'url';

const require = createRequire('/tmp/gece-test/package.json');
const puppeteer = require('puppeteer-core');

const OUT = dirname(fileURLToPath(import.meta.url));
mkdirSync(OUT, {recursive: true});
const LOG = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); LOG.push(s); console.log(s); };
const fail = (m) => { log('FAIL', m); throw new Error(m); };
const ok = (m) => log('OK', m);

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--window-size=1280,720']
});
const page = await browser.newPage();
await page.setViewport({width: 1280, height: 720});
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => {
  if (m.type() !== 'error') return;
  const t = m.text();
  if (/favicon\.ico/.test(t) || /Failed to load resource: the server responded with a status of 404/.test(t)) return;
  errors.push('console.error: ' + t);
});
page.on('response', r => { if (r.status() >= 400 && !/favicon\.ico/.test(r.url())) errors.push('http ' + r.status() + ' ' + r.url()); });

  const shot = async (name) => { await page.screenshot({path: join(OUT, name), type: 'png'}); log('screenshot', name); };
  const bakUmay = async () => {
    await page.evaluate(() => {
      const G = window.__G, r = G.room?.R, u = r?.es?.u;
      if (!u) return;
      G.P.x = u.x + 1.3; G.P.z = u.z + 1.1; G.P.y = u.y || 3.3; G.P.a = Math.atan2(u.x - G.P.x, u.z - G.P.z);
      G.cam.yaw = G.P.a; G.cam.pitch = 0.18;
    });
    await new Promise(r => setTimeout(r, 400));
  };
const waitReady = async () => {
  await page.waitForFunction(() => window.__G?.ready, {timeout: 180000});
};
const skipTalk = async () => {
  for (let i = 0; i < 40; i++) {
    const m = await page.evaluate(() => window.__G?.mode);
    if (m === 'play') return;
    await page.evaluate(() => { window.__G.advance?.(); window.__G.LF?.atla?.(); });
    await page.keyboard.press('Enter').catch(() => {});
    await new Promise(r => setTimeout(r, 150));
  }
};
const startFresh = async () => {
  await page.evaluate(() => {
    const b = document.getElementById('fresh')?.hidden ? document.getElementById('play') : document.getElementById('fresh');
    b?.click();
  });
  await page.waitForFunction(() => window.__G?.mode && window.__G.mode !== 'title', {timeout: 30000});
  await skipTalk();
  await page.waitForFunction(() => window.__G?.mode === 'play', {timeout: 20000});
};

try {
  log('boot', new Date().toISOString());
  await page.goto('http://127.0.0.1:8765/index.html?q=low', {waitUntil: 'domcontentloaded', timeout: 60000});
  await waitReady();
  ok('oyun hazır');
  await startFresh();
  ok('oyun başladı, mode=' + await page.evaluate(() => window.__G.mode));

  const setup = await page.evaluate(() => {
    const G = window.__G;
    if (G.P.car) G.exitCar(true);
    G.ev.evl = {a: 2, k: 'alev'};
    G.ev.ev = {...(G.ev.ev || {}), ev4: {t: 'mulk', son: 0}};
    G.ev.koy2 = 1;
    G.ev.gun = 2; // hafta içi
    window.__kiyafetLog = [];
    window.alevKiyafet = (d) => { window.__kiyafetLog.push({d, t: G.sky.hour, room: G.room?.k || null, yan: !!G.yoldas?.yaninda?.('alev')}); };
    G.alevKiyafet = window.alevKiyafet;
    return {id: G.P.id, kapi: !!G.yuva?.kapi?.('ev4')};
  });
  if (setup.id !== 'can') fail('Can olarak başlanamadı');
  if (!setup.kapi) fail('ev4 kapısı yok');
  ok('Alev evliliği ve test kancası kuruldu');

  const enter = async () => {
    await page.evaluate(() => {
      const G = window.__G;
      if (G.room) G.LF.disari();
      const d = G.yuva.kapi('ev4');
      G.P.x = d.x; G.P.z = d.z;
      G.LF.iceri(d);
    });
    await new Promise(r => setTimeout(r, 400));
    await page.evaluate(() => { window.__G.yuva.geceKural(); const r = window.__G.room?.R; if (r?.es) window.__G.yuva.geceKural(); });
  };
  const leave = async () => {
    await page.evaluate(() => { if (window.__G.room) window.__G.LF.disari(); window.__G.yuva.geceKural(); });
    await new Promise(r => setTimeout(r, 200));
  };
  const setHour = async (h) => {
    await page.evaluate((hh) => { window.__G.setHour(hh); }, h);
    await leave();
    await enter();
    await new Promise(r => setTimeout(r, 800));
  };
  const durum = () => page.evaluate(() => {
    const G = window.__G, r = G.room?.R, u = r?.es?.u, p = r?.es?.p, hzm = r?.hzm;
    const spots = (r?.spots || []).map(s => typeof s.t === 'function' ? s.t() : s.t);
    return {
      saat: G.sky.hour,
      room: G.room?.k || null,
      durum: G.yuva.geceDurum(),
      umayUyur: !!u?.uyur,
      umayGorunur: !!u?.rig?.root?.visible,
      alevUyur: !!p?.uyur,
      personel: !!(hzm && hzm.rig.root.visible && G.peds.includes(hzm)),
      kiyafetLog: window.__kiyafetLog.slice(),
      sonKiyafet: window.__kiyafetLog.at(-1)?.d || G.ev.alevKiyafet,
      yatakYazi: spots.find(t => /yanına yat/.test(t || '')) || null,
      esAd: G.yuva.esAd(),
      esin: G.yuva.esin()
    };
  });

  await setHour(19);
  let d = await durum();
  log('19:00', d.durum, {umayUyur: d.umayUyur, personel: d.personel, son: d.sonKiyafet, yatak: d.yatakYazi});
  if (d.room !== 'ev4') fail('19:00 ev4 içinde değil');
  if (d.umayUyur) fail('19:00 Umay uyumamalı');
  if (d.sonKiyafet !== 'normal') fail('19:00 Alev normal olmalı, gelen ' + d.sonKiyafet);
  if (d.yatakYazi !== "Alev'in yanına yat, uyu ve kaydet") fail('yatak yazısı Alev değil: ' + d.yatakYazi);
  await bakUmay();
  await shot('saat_19_umay_uyanik.png');
  ok('19:00 Umay uyanık, kıyafet normal, yatak yazısı Alev');

  await setHour(20);
  d = await durum();
  log('20:00', d.durum, {umayUyur: d.umayUyur, personel: d.personel, son: d.sonKiyafet});
  if (!d.umayUyur) fail('20:00 Umay yatağında uyumalı');
  if (d.personel) fail('20:00 personel evde olmamalı');
  if (!d.durum.bikini) fail('20:00 bikini koşulları sağlanmalı');
  if (d.sonKiyafet !== 'bikini') fail('20:00 bikini beklenirdi, gelen ' + d.sonKiyafet);
  await bakUmay();
  await shot('saat_20_umay_uyuyor.png');
  ok('20:00 Umay uyuyor, personel yok, bikini');

  await setHour(18.2);
  d = await durum();
  log('18:12', d.durum, {personel: d.personel, son: d.sonKiyafet, umayUyur: d.umayUyur});
  if (!d.personel) log('uyarı: 18:12 personel görünmedi (misafir veya oda durumu)');
  if (d.sonKiyafet !== 'normal') fail('personel varken bikini olmamalı');
  ok('18:12 personel mesaisi, kıyafet normal');

  await setHour(21);
  d = await durum();
  if (d.sonKiyafet !== 'bikini') fail('21:00 bikini beklenirdi');
  ok('21:00 tekrar bikini');

  // Alev evden çıkınca hemen normal
  await page.evaluate(() => {
    const G = window.__G;
    G.LF.disari();
    G.yoldas.al('alev', G.room?.R?.es?.p || null);
    G.yuva.geceKural();
  });
  await new Promise(r => setTimeout(r, 300));
  d = await durum();
  log('disari-alev', d.durum, {son: d.sonKiyafet, yan: await page.evaluate(() => !!window.__G.yoldas.yaninda('alev'))});
  if (d.sonKiyafet !== 'normal') fail('Alev evden çıkınca normal olmalı');
  await shot('alev_evden_cikti_normal.png');
  ok('Alev evden çıkınca hemen normal');

  await page.evaluate(() => { window.__G.yuva.birlikte(); window.__G.yuva.geceKural(); });
  await enter();
  await setHour(21);
  d = await durum();
  if (d.sonKiyafet !== 'bikini') fail('eve dönünce 21:00 bikini beklenirdi, gelen ' + d.sonKiyafet);
  ok('eve dönünce bikini geri geldi');

  await setHour(6.4);
  d = await durum();
  log('06:24', d.durum, {umayUyur: d.umayUyur, son: d.sonKiyafet});
  if (!d.umayUyur) fail('06:24 Umay hâlâ uyumalı');
  if (d.sonKiyafet !== 'bikini') fail('06:24 hâlâ gece, bikini beklenirdi');
  ok('06:24 Umay uyuyor, bikini duruyor');

  await setHour(6.5);
  d = await durum();
  log('06:30', d.durum, {umayUyur: d.umayUyur, son: d.sonKiyafet, personel: d.personel});
  if (!d.umayUyur) fail('06:30 Umay henüz uyanmamalı');
  if (d.personel) fail('06:30 personel gelmemeli');
  if (d.sonKiyafet !== 'normal') fail('06:30 Alev normale dönmeli');
  await bakUmay();
  await shot('saat_0630_normal_umay_uyuyor.png');
  ok('06:30 Alev normal, Umay hâlâ uyuyor, personel yok');

  await setHour(6.8);
  d = await durum();
  log('06:48', d.durum, {umayUyur: d.umayUyur, son: d.sonKiyafet});
  if (d.umayUyur) fail('06:48 Umay uyanmalı');
  if (d.sonKiyafet !== 'normal') fail('06:48 kıyafet normal kalmalı');
  await bakUmay();
  await shot('saat_0648_umay_uyandi.png');
  ok('06:48 Umay uyandı, Alev normal');

  await setHour(8);
  d = await durum();
  log('08:00', {personel: d.personel, son: d.sonKiyafet, umayUyur: d.umayUyur});
  if (d.sonKiyafet !== 'normal') fail('08:00 normal olmalı');
  ok('08:00 personel saati, kıyafet normal');

  // kayıt / yükleme: gece durumunu kaydet, saat ve evliliği geri yükle, kuralları yeniden değerlendir
  await setHour(21.5);
  d = await durum();
  if (d.sonKiyafet !== 'bikini') fail('kayıt öncesi bikini yok');
  await page.evaluate(() => window.__G.save());
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('bozkir-raconu-v1')));
  log('kayit', {hour: saved.hour, evl: saved.ev?.evl, alevKiyafet: saved.ev?.alevKiyafet});
  if (saved.ev?.evl?.k !== 'alev' || saved.ev?.evl?.a !== 2) fail('kayıtta Alev evliliği yok');

  await page.reload({waitUntil: 'domcontentloaded'});
  errors.length = 0;
  await waitReady();
  await page.evaluate(() => document.getElementById('play')?.click());
  await page.waitForFunction(() => window.__G?.mode && window.__G.mode !== 'title', {timeout: 30000});
  await skipTalk();
  await page.waitForFunction(() => window.__G?.mode === 'play', {timeout: 20000});
  await new Promise(r => setTimeout(r, 800));
  await page.evaluate(() => {
    const G = window.__G;
    window.__kiyafetLog = [];
    window.alevKiyafet = (st) => { window.__kiyafetLog.push({d: st, t: G.sky.hour}); };
    G.alevKiyafet = window.alevKiyafet;
    G.yuva.geceKural();
  });
  await enter();
  await new Promise(r => setTimeout(r, 1200));
  d = await durum();
  log('yukleme', {saat: d.saat, durum: d.durum, son: d.sonKiyafet, umayUyur: d.umayUyur});
  if (Math.abs(d.saat - 21.5) > 0.2) fail('yüklemede saat korunmadı: ' + d.saat);
  if (!d.umayUyur) fail('yüklemede Umay uyur olmalı');
  if (!d.durum.bikini) fail('yüklemede kurallar bikini demeli');
  if (d.sonKiyafet !== 'bikini') fail('yüklemede kural yeniden bikini uygulamalı, gelen ' + d.sonKiyafet);
  await bakUmay();
  await shot('yukleme_gece_kural.png');
  ok('kayıt/yükleme sonrası kurallar yeniden değerlendirildi');

  // Gökçe adı: GOKCE_ASK kapalı olsa da metin üretimi doğru olmalı
  const gokceYazi = await page.evaluate(() => {
    const G = window.__G;
    const eski = G.ev.evl;
    G.ev.evl = {a: 2, k: 'gokce'};
    const y = {ad: G.yuva.esAd(), iyelik: G.yuva.esin(), yazi: (G.yuva.esin() || '') + ' yanına yat, uyu ve kaydet'};
    G.ev.evl = eski;
    return y;
  });
  log('gokce-yazi', gokceYazi);
  if (gokceYazi.ad !== 'Gökçe' || gokceYazi.iyelik !== "Gökçe'nin") fail('Gökçe iyelik hatalı');
  ok('eş adı Gökçe için Gökçe\'nin üretiliyor');

  const alevYazi = await page.evaluate(() => ({ad: window.__G.yuva.esAd(), iyelik: window.__G.yuva.esin()}));
  if (alevYazi.ad !== 'Alev' || alevYazi.iyelik !== "Alev'in") fail('Alev iyelik hatalı');
  ok('eş adı Alev için Alev\'in üretiliyor');

  // kanca yokken çökme olmamalı
  const yok = await page.evaluate(() => {
    const G = window.__G;
    const eskiW = window.alevKiyafet, eskiG = G.alevKiyafet;
    window.alevKiyafet = undefined; G.alevKiyafet = undefined;
    let r;
    try { r = G.yuva.kiyafetAyarla('bikini'); } catch (e) { return {err: String(e)}; }
    window.alevKiyafet = eskiW; G.alevKiyafet = eskiG;
    return {r};
  });
  if (yok.err) fail('kanca yokken hata: ' + yok.err);
  ok('alevKiyafet yokken kiyafetAyarla güvenli, dönüş ' + yok.r);

  if (errors.length) {
    log('konsol hataları', errors);
    fail('konsol hataları var');
  }
  ok('konsol hatası yok');
  log('BITTI');
} catch (e) {
  log('HATA', e.stack || e.message);
  try { await shot('hata.png'); } catch {}
  writeFileSync(join(OUT, 'log.txt'), LOG.join('\n') + '\n');
  await browser.close();
  process.exit(1);
}
writeFileSync(join(OUT, 'log.txt'), LOG.join('\n') + '\n');
await browser.close();
