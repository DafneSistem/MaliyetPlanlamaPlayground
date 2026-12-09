/* FAZ 0 — canlı siteden örnek toplama (RETACON aracı, headless Chrome + DevTools protokolü; bağımlılık yok).
 *
 *   node test/kalibrasyon/faz0/topla.js <chrome-profil-dizini> [dogrula|tara]
 *
 * Sayfayı gerçekten açar, formu sayfanın kendi fonksiyonlarıyla (pick, inputs) doldurur ve sayfanın yaptığı aynı isteği
 * (POST hesapla.php) atar. Kullanım günlüğünü (Google Sheet webhook) ve iletişim formunu AĞ SEVİYESİNDE ENGELLER: sizin analitiğinizi kirletmez.
 * Nazik: tek eşzamanlı istek, her istek arası ~0,7 sn; ilk hatada (HTTP≠200, JSON değil) durur. Çıktı: canli-veri.json (aynı klasör).
 *  dogrula: kayıtlı 4 örneği (ornek2/1/16/19) canlıdan yeniden üretip eşitliği kontrol eder (site değişmiş mi?).
 *  tara:    tek-girdi süpürmeleri + etkileşim + rastgele doğrulama seti. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const URL_ = 'https://www.retacon.com.tr/insaatmaliyet/', PORT = 9333, CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profil = process.argv[2], kip = process.argv[3] || 'dogrula';
if (!profil) { console.error('kullanım: node topla.js <profil-dizini> [dogrula|tara]'); process.exit(2); }
const cikis = path.join(path.dirname(fileURLToPath(import.meta.url)), 'canli-veri.json');
const uyku = ms => new Promise(r => setTimeout(r, ms));

// ---------------- senaryo tanımı ----------------
const TABAN = { seg: 'A', niz: 'b1', otp: 'var', hiz: 'normal',
  n: { alan: 3000, kat: 5, bina: 1, katy: 2.9, arsa: '', nondaire: '', demir: '', fbeton: '', fdemir: '', fhafriyat: '', gg: 11, kdv: 20 },
  s: { peyzaj: 70, bolge: 1, iksa: 450 } };
const sc = (ad, ...o) => { const r = { ad, ...structuredClone(TABAN) }; for (const x of o) { for (const k of ['seg', 'niz', 'otp', 'hiz']) if (k in x) r[k] = x[k]; Object.assign(r.n, x.n); Object.assign(r.s, x.s); } return r; };
const N = n => ({ n }), S = s => ({ s });

const DETAY = {  // seçenek değerleri (sayfadaki option value'ları)
  cephe: [.9, 1, 1.15, 1.7, 2], dograma: [.73, 1], korkuluk: [.55, 1], parke: [1, 1.3, 2, 3], islak: [.8, 1, 1.4], cati: [1, 1.3, 1.5], asansor: [.7, 1, 1.4],
  beton: [1, 1.05, 1.1], panjur: [0, 350], kapidolap: [0, -150], tezgah: [0, 150], asmatavan: [-150, 0, 450], klima: [-90, 0, 90], ankastre: [0, 250, 600], akilli: [0, 250], ges: [0, 200] };
const BOLGE = [1, .99, .98, .97, .94, .95, .91];

function dogrulaSenaryolari() {   // kayıtlı sayfalardaki girdilerin birebir karşılığı (beklenen: ornek*.htm çıktıları)
  const E = { toplam: 1405383668, ay: 29 };
  return [
    { ...sc('ornek2', { seg: 'B' }, N({ alan: 30000, kat: 2, bina: 5, katy: 3, arsa: 300 }), S({ peyzaj: 70 })), bekle: { toplam: 1405383668, ay: 29, ag: 67270 } },
    { ...sc('ornek1', { seg: 'A' }, N({ alan: 30000, kat: 5, bina: 1, katy: 3 })), bekle: { toplam: 1207010829, ay: 26, ag: 64500 } },
    { ...sc('ornek16', { seg: 'A' }, N({ alan: 8000, kat: 5, bina: 5, katy: 2.9, arsa: 200 }), S({ peyzaj: 85, bolge: .97 })), bekle: { toplam: 339218738, ay: 23, ag: 18078 } },
    { ...sc('ornek19', { seg: 'A' }, N({ alan: 800, kat: 5, bina: 1, katy: 2.9, arsa: 200 }), S({ peyzaj: 85, bolge: .91, iksa: 1100 })), bekle: { toplam: 32065418, ay: 10, ag: 1790 } }
  ];
}

function kullaniciSenaryolari() {   // ornek/*.htm (kullanıcının kaydettiği sayfalar) → senaryo + beklenen çıktı
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../ornek'), L = [];
  const num = ['alan', 'kat', 'bina', 'katy', 'arsa', 'nondaire', 'demir', 'fbeton', 'fdemir', 'fhafriyat', 'gg', 'kdv'];
  const sel = ['peyzaj', 'bolge', 'iksa', 'beton', 'cephe', 'dograma', 'korkuluk', 'panjur', 'parke', 'islak', 'cati', 'asansor', 'kapidolap', 'tezgah', 'asmatavan', 'klima', 'ankastre', 'akilli', 'ges'];
  const dosyalar = fs.readdirSync(dir).filter(x => /^ornek\d+\.htm$/.test(x)).sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5)));
  for (const d of dosyalar) {
    const h = fs.readFileSync(path.join(dir, d), 'utf8'), s = { ad: d.replace('.htm', ''), n: {}, s: {} };
    for (const k of num) { const j = h.indexOf('<input type="number" id="' + k + '"'); const m = h.slice(j, h.indexOf('>', j)).match(/value="([^"]*)"/); s.n[k] = m ? +m[1] : ''; }
    for (const k of sel) { const j = h.indexOf('<select id="' + k + '"'); const t = h.slice(j, h.indexOf('</select>', j)); const o = [...t.matchAll(/<option value="([^"]*)"([^>]*)>/g)].find(x => /selected/.test(x[2])); s.s[k] = o ? parseFloat(o[1]) : ''; }
    for (const k of ['seg', 'niz', 'otp', 'hiz']) { const j = h.indexOf('id="' + k + '"'); const m = h.slice(j, h.indexOf('</div></div>', j) + 12).match(/class="pill[^"]*\bsel\b[^"]*" data-v="([^"]*)"/); s[k] = m[1]; }
    const g = id => +(h.match(new RegExp('id="' + id + '">([^<]*)<'))[1].replace(/\./g, '').match(/\d+/)[0]);
    s.bekle = { toplam: g('toplam'), ay: g('sure'), ag: g('ag') }; L.push(s);
  }
  return L;
}

function taraSenaryolari() {
  const L = [], ekle = (...a) => L.push(sc(...a));
  ekle('taban');
  for (const a of [200, 400, 500, 800, 1000, 1500, 2000, 5000, 8000, 12000, 20000, 30000, 50000, 80000, 150000, 300000]) ekle('alan=' + a, N({ alan: a }));
  for (const k of [1, 2, 3, 4, 6, 8, 10, 12, 15, 20, 30, 40]) ekle('kat=' + k, N({ kat: k }));
  for (const b of [1, 2, 3, 4, 6, 8, 10, 20]) ekle('bina=' + b + '@8000', N({ alan: 8000, bina: b }));
  for (const y of [2.4, 2.6, 2.8, 3, 3.2, 3.5, 4, 4.5]) ekle('katy=' + y, N({ katy: y }));
  for (const z of ['ayrik', 'kose', 'b2']) ekle('niz=' + z, { niz: z });
  ekle('otp=yok', { otp: 'yok' }); ekle('otp=yok@8000', { otp: 'yok' }, N({ alan: 8000 }));
  for (const d of [100, 300, 750, 1500, 2500]) ekle('nondaire=' + d, N({ nondaire: d }));
  ekle('nondaire=2000@8000', N({ alan: 8000, nondaire: 2000 }));
  for (const h of ['hizli', 'yavas']) { ekle('hiz=' + h, { hiz: h }); ekle('hiz=' + h + '@30000', { hiz: h }, N({ alan: 30000 })); ekle('hiz=' + h + '@800', { hiz: h }, N({ alan: 800 })); }
  for (const b of BOLGE) ekle('bolge=' + b, S({ bolge: b }));
  for (const g of ['E', 'B', 'Aplus']) ekle('seg=' + g, { seg: g });
  for (const [k, v] of Object.entries(DETAY)) for (const x of v) ekle(`${k}=${x}`, S({ [k]: x }));
  for (const i of [0, 450, 750, 1100, 1500]) { ekle('iksa=' + i, S({ iksa: i })); ekle('iksa=' + i + '@800', S({ iksa: i }), N({ alan: 800 })); ekle('iksa=' + i + '@kat10', S({ iksa: i }), N({ kat: 10 })); }
  for (const f of [3000, 4500, 6000, 8000]) ekle('fbeton=' + f, N({ fbeton: f }));
  for (const f of [20000, 26000, 32000, 40000]) ekle('fdemir=' + f, N({ fdemir: f }));
  for (const f of [300, 600, 900, 1500]) ekle('fhafriyat=' + f, N({ fhafriyat: f }));
  for (const d of [60, 90, 116, 150, 200]) ekle('demir=' + d, N({ demir: d }));
  for (const [a, p] of [[0, 110], [500, 0], [500, 70], [500, 110], [1500, 0], [1500, 110], [5000, 110]]) ekle(`arsa=${a},peyzaj=${p}`, N({ arsa: a }), S({ peyzaj: p }));
  for (const g of [0, 5, 18, 30]) ekle('gg=' + g, N({ gg: g }));
  for (const k of [0, 10, 18]) ekle('kdv=' + k, N({ kdv: k }));
  // etkileşim: aynı süpürme farklı tabanlarda (ayrışabilirlik)
  for (const g of ['E', 'Aplus']) for (const a of [500, 1500, 5000, 20000, 80000]) ekle(`alan=${a}@${g}`, { seg: g }, N({ alan: a }));
  for (const a of [800, 8000, 30000]) for (const k of [2, 5, 10, 20]) ekle(`kat=${k}@alan${a}`, N({ alan: a, kat: k }));
  for (const g of ['E', 'Aplus']) for (const k of [2, 10, 20]) ekle(`kat=${k}@${g}`, { seg: g }, N({ kat: k }));
  // rastgele doğrulama seti (sabit tohum)
  let t = 20261209; const rnd = () => { t |= 0; t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  for (let i = 0; i < 60; i++) {
    const alan = Math.round(Math.exp(Math.log(300) + rnd() * (Math.log(100000) - Math.log(300))) / 10) * 10, maxB = Math.max(1, Math.min(8, Math.floor(alan / 400)));
    const o = [{ seg: pick(['E', 'B', 'A', 'Aplus']), niz: pick(['ayrik', 'kose', 'b1', 'b2']), otp: rnd() < .8 ? 'var' : 'yok', hiz: pick(['hizli', 'normal', 'yavas']) },
      N({ alan, kat: 1 + Math.floor(rnd() * 25), bina: 1 + Math.floor(rnd() * maxB), katy: +(2.6 + rnd() * .9).toFixed(1), gg: 5 + Math.floor(rnd() * 16), arsa: rnd() < .4 ? Math.round(alan * rnd() * .5 / 10) * 10 : '' }),
      S({ bolge: pick(BOLGE), peyzaj: pick([0, 70, 85, 110]), iksa: pick([0, 450, 750, 1100, 1500]) })];
    for (const k of Object.keys(DETAY)) if (rnd() < .2) o.push(S({ [k]: pick(DETAY[k]) }));
    ekle('rastgele' + String(i + 1).padStart(2, '0'), ...o);
  }
  return L;
}

function haritaSenaryolari() {   // faz1: Hesap haritasındaki 3 örnek girdi (src/harita/harita.js › ORNEKLER ile AYNI olmalı) → harita-canli.json
  return [
    sc('harita1'),
    sc('harita2', { seg: 'B', hiz: 'hizli' }, N({ alan: 24000, kat: 10, bina: 4, gg: 12 })),
    sc('harita3', { seg: 'Aplus', niz: 'ayrik' }, N({ alan: 6000, kat: 7, bina: 2, arsa: 4000, nondaire: 800 }), S({ iksa: 750, peyzaj: 85, bolge: 0.98, ges: 200 }))
  ];
}

function ince3Senaryolari() {   // faz1: blok×kat etkileşimi, GES/akıllı ev×kat, süre tavanı
  const L = [], ekle = (...a) => L.push(sc(...a));
  for (const k of [1, 2, 3, 10, 20, 30]) for (const b of [1, 2, 4, 6]) ekle(`bina=${b}@8000@kat${k}`, N({ alan: 8000, kat: k, bina: b }));
  for (const k of [1, 2, 10, 20]) { ekle('ges=200@kat' + k, N({ kat: k }), S({ ges: 200 })); ekle('akilli=250@kat' + k, N({ kat: k }), S({ akilli: 250 })); }
  ekle('ges=200@alan800', N({ alan: 800 }), S({ ges: 200 }));
  for (const h of ['hizli', 'yavas']) for (const a of [50000, 80000, 150000, 300000]) ekle(`hiz=${h}@${a}`, { hiz: h }, N({ alan: a }));
  for (const k of [2, 10, 20]) ekle('seg=Aplus@kat' + k, { seg: 'Aplus' }, N({ kat: k })); 
  return L;
}

function ince2Senaryolari() {   // faz1 ek tarama: seçenek/iksa/fiyat çarpanlarının kat, blok, hız, otopark, alan ile etkileşimi
  const L = [], ekle = (...a) => L.push(sc(...a));
  for (const k of [1, 2, 3, 4, 8, 15, 20, 30, 40]) ekle('panjur=350@kat' + k, N({ kat: k }), S({ panjur: 350 }));
  ekle('panjur=350@bina4', N({ alan: 8000, bina: 4 }), S({ panjur: 350 })); ekle('panjur=350@bina1@8000', N({ alan: 8000 }), S({ panjur: 350 }));
  ekle('panjur=350@katy3.5', N({ katy: 3.5 }), S({ panjur: 350 })); ekle('panjur=350@ayrik', { niz: 'ayrik' }, S({ panjur: 350 }));
  ekle('panjur=350@hizli', { hiz: 'hizli' }, S({ panjur: 350 })); ekle('panjur=350@otpyok', { otp: 'yok' }, S({ panjur: 350 })); ekle('panjur=350@nd750', N({ nondaire: 750 }), S({ panjur: 350 }));
  ekle('panjur=350@alan300', N({ alan: 300 }), S({ panjur: 350 })); ekle('panjur=350@alan100', N({ alan: 100 }), S({ panjur: 350 })); ekle('panjur=350@alan50000', N({ alan: 50000 }), S({ panjur: 350 }));
  ekle('ilave3', S({ panjur: 350, ankastre: 600, tezgah: 150 }));
  for (const [ad, n, s] of [['@800', N({ alan: 800 }), {}], ['@kat10', N({ kat: 10 }), {}], ['@hizli', {}, {}]]) {
    const o = ad === '@hizli' ? { hiz: 'hizli' } : {};
    ekle('fbeton=6000' + ad, o, n, S({}), N({ fbeton: 6000 })); ekle('fdemir=40000' + ad, o, n, N({ fdemir: 40000 })); ekle('demir=200' + ad, o, n, N({ demir: 200 })); ekle('fhafriyat=1500' + ad, o, n, N({ fhafriyat: 1500 }));
  }
  ekle('iksa=1500@hizli', { hiz: 'hizli' }, S({ iksa: 1500 })); ekle('iksa=1500@bina4', N({ alan: 8000, bina: 4 }), S({ iksa: 1500 })); ekle('iksa=1500@katy3.5', N({ katy: 3.5 }), S({ iksa: 1500 }));
  ekle('iksa=1500@E', { seg: 'E' }, S({ iksa: 1500 })); ekle('iksa=1500@nd750', N({ nondaire: 750 }), S({ iksa: 1500 })); ekle('iksa=1500@alan300', N({ alan: 300 }), S({ iksa: 1500 }));
  ekle('islak=1.4@E', { seg: 'E' }, S({ islak: 1.4 })); ekle('islak=1.4@kat10', N({ kat: 10 }), S({ islak: 1.4 })); ekle('islak=1.4@alan800', N({ alan: 800 }), S({ islak: 1.4 })); ekle('asansor=1.4@E', { seg: 'E' }, S({ asansor: 1.4 })); ekle('parke=3@E', { seg: 'E' }, S({ parke: 3 })); ekle('beton=1.1@E', { seg: 'E' }, S({ beton: 1.1 })); ekle('beton=1.1@kat10', N({ kat: 10 }), S({ beton: 1.1 })); ekle('beton=1.1@alan800', N({ alan: 800 }), S({ beton: 1.1 }));
  ekle('klima=90@alan800', N({ alan: 800 }), S({ klima: 90 })); ekle('akilli=250@alan800', N({ alan: 800 }), S({ akilli: 250 })); ekle('akilli=250@kat10', N({ kat: 10 }), S({ akilli: 250 }));
  ekle('arsa=3000,peyzaj=85@bolge.91', N({ arsa: 3000 }), S({ peyzaj: 85, bolge: .91 })); ekle('arsa=3000,peyzaj=85@hizli', { hiz: 'hizli' }, N({ arsa: 3000 }), S({ peyzaj: 85 }));
  ekle('arsa=3000,peyzaj=85@E', { seg: 'E' }, N({ arsa: 3000 }), S({ peyzaj: 85 }));
  for (const g of ['E', 'B', 'Aplus']) for (const b of [3, 6]) ekle(`bina=${b}@8000@${g}`, { seg: g }, N({ alan: 8000, bina: b }));
  for (const g of ['E', 'Aplus']) ekle(`katy=3.5@${g}`, { seg: g }, N({ katy: 3.5 }));
  ekle('hiz=hizli@E', { hiz: 'hizli', seg: 'E' }); ekle('hiz=yavas@Aplus', { hiz: 'yavas', seg: 'Aplus' }); ekle('otp=yok@E', { otp: 'yok', seg: 'E' }); ekle('otp=yok@kat10', { otp: 'yok' }, N({ kat: 10 })); ekle('otp=yok@alan800', { otp: 'yok' }, N({ alan: 800 }));
  ekle('nondaire=750@E', { seg: 'E' }, N({ nondaire: 750 })); ekle('nondaire=750@kat10', N({ kat: 10, nondaire: 750 }));
  return L;
}

function inceSenaryolari() {   // faz0 ek tarama: desenlerin kırılma noktalarını sıkıştır
  const L = [], ekle = (...a) => L.push(sc(...a));
  for (const a of [100, 150, 250, 300, 350, 450, 600, 700, 15000, 16000, 17000, 18000, 19000]) ekle('alan=' + a, N({ alan: a }));
  for (const k of [7, 9, 11, 13, 14, 16, 17, 18, 22, 25, 35]) ekle('kat=' + k, N({ kat: k }));
  for (const b of [1, 2, 3, 4, 5, 6, 7]) ekle('bina=' + b + '@3000', N({ bina: b }));
  for (const b of [1, 2, 6, 7]) ekle('bina=' + b + '@20000', N({ alan: 20000, bina: b }));
  ekle('bina=2@800', N({ alan: 800, bina: 2 })); ekle('bina=4@kat10', N({ alan: 8000, kat: 10, bina: 4 }));
  ekle('panjur=350@kat10', N({ kat: 10 }), S({ panjur: 350 })); ekle('panjur=350@800', N({ alan: 800 }), S({ panjur: 350 })); ekle('panjur=350@E', { seg: 'E' }, S({ panjur: 350 })); ekle('panjur=350@30000', N({ alan: 30000 }), S({ panjur: 350 }));
  ekle('katy=3.5@kat10', N({ kat: 10, katy: 3.5 })); ekle('katy=3.5@800', N({ alan: 800, katy: 3.5 })); ekle('katy=3.5@E', { seg: 'E' }, N({ katy: 3.5 }));
  ekle('cephe=2@E', { seg: 'E' }, S({ cephe: 2 })); ekle('cephe=2@kat10', N({ kat: 10 }), S({ cephe: 2 }));
  ekle('arsa=2000,peyzaj=70@kat3', N({ kat: 3, arsa: 2000 }), S({ peyzaj: 70 })); ekle('arsa=4000,peyzaj=85@6000', N({ alan: 6000, arsa: 4000 }), S({ peyzaj: 85 }));
  ekle('arsa=700,peyzaj=110', N({ arsa: 700 }), S({ peyzaj: 110 })); ekle('arsa=600,peyzaj=110', N({ arsa: 600 }), S({ peyzaj: 110 }));
  return L;
}

// ---------------- Chrome / CDP ----------------
async function chromeBaslat() {
  fs.mkdirSync(profil, { recursive: true });
  const p = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profil}`, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); const t = (await r.json()).find(x => x.type === 'page'); if (t) return { p, ws: t.webSocketDebuggerUrl }; } catch { /* henüz yok */ } await uyku(250); }
  p.kill(); throw new Error('Chrome açılamadı');
}
function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl); let id = 0; const bek = new Map(), olay = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && bek.has(m.id)) { const [ok, no] = bek.get(m.id); bek.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } else if (m.method) olay.forEach(f => f(m)); };
  const hazir = new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  return { hazir, kapat: () => ws.close(), dinle: f => olay.push(f), gonder: (method, params = {}) => new Promise((ok, no) => { const i = ++id; bek.set(i, [ok, no]); ws.send(JSON.stringify({ id: i, method, params })); }) };
}

// sayfa içinde çalışan: formu doldur → sayfanın kendi inputs()'u → sayfanın kendi istek biçimi
const SAYFA_JS = `(() => {
  window.go = () => {};                                   // sayfanın kendi gecikmeli istek/kayıt tetikleyicisini kapat; tek istek biz atarız
  const setNum = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === '' || v == null) ? '' : String(v); };
  const setSel = (id, v) => { const e = document.getElementById(id); if (!e) return 'yok:' + id; if (id === 'cephe' && v === 0.9) v = ''; if (id === 'asmatavan' && v === -150) v = '';
    if (v === '' && ![...e.options].some(x => x.value === '')) { e.value = ''; return null; }   // applyPreset'in E paketinde yaptığı: seçimi boşalt   // formda yok: boş seçenek = E paketinin gizli değeri (inputs(): '' → 0,9 / −150)
    const o = [...e.options].find(x => (v === '' ? x.value === '' : x.value !== '' && Math.abs(parseFloat(x.value) - v) < 1e-9)); if (!o) return 'secenek-yok:' + id + '=' + v; e.value = o.value; return null; };
  window.__q = async sc => {
    const hata = [];
    for (const g of ['seg', 'niz', 'otp', 'hiz']) { const el = [...document.querySelectorAll('#' + g + ' .pill')].find(p => p.dataset.v === sc[g]); if (!el) hata.push('pill-yok:' + g + '=' + sc[g]); else pick(g, el); }   // seg → paket seçimleri sayfanın kendi applyPreset'iyle
    for (const k in sc.n) setNum(k, sc.n[k]);
    for (const k in sc.s) { const r = setSel(k, sc.s[k]); if (r) hata.push(r); }
    const girdi = inputs();
    if (hata.length) return { hata };
    const r = await fetch('hesapla.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(girdi) });
    const txt = await r.text(); let cikti = null; try { cikti = JSON.parse(txt); } catch (e) { /* JSON değil */ }
    return { durum: r.status, girdi, cikti, ham: cikti ? undefined : txt.slice(0, 300) };
  };
  return typeof pick + typeof inputs + typeof applyPreset;
})()`;

async function main() {
  const { p, ws } = await chromeBaslat(), c = cdp(ws);
  const sonuc = []; let durdu = null;
  try {
    await c.hazir; await c.gonder('Network.enable'); await c.gonder('Page.enable');
    await c.gonder('Network.setBlockedURLs', { urls: ['*script.google.com*', '*iletisim.php*', '*google-analytics*', '*googletagmanager*'] });
    let yuklendi; const yk = new Promise(r => { yuklendi = r; }); c.dinle(m => { if (m.method === 'Page.loadEventFired') yuklendi(); });
    await c.gonder('Page.navigate', { url: URL_ }); await Promise.race([yk, uyku(30000)]); await uyku(1500);
    const ev = async js => { const r = await c.gonder('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
    console.log('sayfa fonksiyonları:', await ev(SAYFA_JS));
    let liste = kip === 'kullanici' ? kullaniciSenaryolari() : kip === 'ince' ? inceSenaryolari() : kip === 'ince2' ? ince2Senaryolari() : kip === 'ince3' ? ince3Senaryolari() : kip === 'harita' ? haritaSenaryolari() : kip === 'tamamla' ? taraSenaryolari() : kip === 'tara' ? taraSenaryolari() : dogrulaSenaryolari();
    let onceki = [];
    if (kip === 'tamamla' || kip === 'ince' || kip === 'ince2' || kip === 'ince3') { const d = JSON.parse(fs.readFileSync(cikis, 'utf8')); onceki = d.sonuc.filter(x => x.cikti); const var_ = new Set(onceki.map(x => x.ad)); liste = liste.filter(s => !var_.has(s.ad)); sonuc.push(...onceki); }
    console.log(`${liste.length} senaryo (${kip})`);
    for (let i = 0; i < liste.length; i++) {
      const s = liste[i]; const r = await ev(`window.__q(${JSON.stringify(s)})`);
      if (r.hata) { console.log('  ATLANDI', s.ad, r.hata.join(',')); sonuc.push({ ad: s.ad, senaryo: s, hata: r.hata }); continue; }
      if (r.durum !== 200 || !r.cikti) { durdu = `${s.ad}: HTTP ${r.durum} ${r.ham || ''}`; break; }
      sonuc.push({ ad: s.ad, senaryo: { seg: s.seg, niz: s.niz, otp: s.otp, hiz: s.hiz, n: s.n, s: s.s }, girdi: r.girdi, cikti: r.cikti, bekle: s.bekle });
      if (s.bekle) { const o = r.cikti, ok = Math.round(o.toplam) === s.bekle.toplam && o.ay === s.bekle.ay && Math.round(o.adamgun.top) === s.bekle.ag; console.log(ok ? '  OK  ' : '  FARK', s.ad, Math.round(o.toplam), o.ay, Math.round(o.adamgun.top), '| kayıtlı', s.bekle.toplam, s.bekle.ay, s.bekle.ag); }
      else if (i % 25 === 0) console.log(`  ${i + 1}/${liste.length} ${s.ad}`);
      await uyku(600 + Math.random() * 300);
    }
  } finally {
    c.kapat(); p.kill();
    if (kip === 'tara' || kip === 'tamamla' || kip === 'ince' || kip === 'ince2' || kip === 'ince3' || sonuc.length) fs.writeFileSync(kip === 'tara' || kip === 'tamamla' || kip === 'ince' || kip === 'ince2' || kip === 'ince3' ? cikis : cikis.replace('canli-veri', kip === 'harita' ? 'harita-canli' : 'dogrulama'), JSON.stringify({ kaynak: URL_, tarih: new Date().toISOString(), kip, sonuc }, null, 0));
  }
  if (durdu) { console.error('DURDU:', durdu); process.exit(1); }
  console.log('bitti:', sonuc.length, 'sonuç kaydedildi');
}
main().catch(e => { console.error(e); process.exit(1); });
