/* AI + robot kontrolü testleri — ağ ve ücretli çağrı YOK (sahte istemci/günlük). node test/ai-test.js */
import { imzala, dogrula } from '../netlify/lib/imza.js';
import { SEKILLER, degerlendir, yenidenOrnekle } from '../netlify/lib/sekil.js';
import { doldur, sor, MAX_SORU, katalog, sema, VARSAYILAN_MODELLER, modelListesi } from '../netlify/lib/ai.js';
import { gunlukle } from '../netlify/lib/gas.js';
import { hazirla } from '../netlify/functions/ai-doldur.js';
import { hazirla as hazirlaSor } from '../netlify/functions/ai-sor.js';
import robotSor from '../netlify/functions/robot-sor.js';
import robotDogrula from '../netlify/functions/robot-dogrula.js';
import { aiDogrula, kurallar, varsayilanForm, girdiyeCevir } from '../src/hesap/alanlar.js';
import { aiUygula, htmlTemizle } from '../src/ai/ai.js';
import { calc } from '../src/hesap/model.js';
import fs from 'node:fs';

process.env.ROBOT_SIRRI = 'test-sirri-test-sirri-test-sirri-123'; process.env.GEMINI_API_KEY = 'sahte';
let hata = 0;
const dogru = (ad, ok, ek = '') => { if (!ok) hata++; console.log(ok ? 'OK  ' : 'HATA', ad, ok ? '' : ek); };
const SIR = process.env.ROBOT_SIRRI;

/* ---- imza ---- */
const t = imzala({ tip: 'x', exp: Date.now() + 1000 }, SIR);
dogru('imza: geçerli', dogrula(t, SIR)?.tip === 'x');
dogru('imza: yanlış sır', dogrula(t, SIR + 'a') === null);
dogru('imza: kurcalanmış yük', dogrula(imzala({ exp: Date.now() + 1000, tip: 'a' }, SIR).replace(/^[^.]+/, t.split('.')[0]), SIR) === null);
dogru('imza: süresi dolmuş', dogrula(imzala({ exp: 5 }, SIR), SIR) === null);
dogru('imza: çöp girdi', dogrula('abc', SIR) === null && dogrula(undefined, SIR) === null && dogrula(t, '') === null);

/* ---- şekil eşleyici: sentetik el çizimi / karalama ---- */
let tohum = 11; const rnd = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
function el(k, gur = .06, don = .4) {
  const s = SEKILLER[k]; let p = yenidenOrnekle(s.nokta, 80);
  if (s.kapali) { const b = Math.floor(rnd() * 80); p = p.slice(b).concat(p.slice(0, b)); }
  const a = (rnd() - .5) * don, sx = .5 + rnd() * .4, sy = .5 + rnd() * .4;
  p = p.map(([x, y]) => { x -= .5; y -= .5; return [.5 + (x * Math.cos(a) - y * Math.sin(a)) * sx + (rnd() - .5) * gur, .5 + (x * Math.sin(a) + y * Math.cos(a)) * sy + (rnd() - .5) * gur]; });
  return [p.map((q, i) => [q[0], q[1], 100 + i * 20])];
}
for (const k of Object.keys(SEKILLER)) {
  let gec = 0; for (let i = 0; i < 40; i++) gec += degerlendir(k, el(k)).gecti ? 1 : 0;
  dogru(`şekil ${k}: düzgün çizim geçer (${gec}/40)`, gec >= 36);
  let yanlis = 0; for (const j of Object.keys(SEKILLER)) if (j !== k) for (let i = 0; i < 20; i++) yanlis += degerlendir(k, el(j)).gecti ? 1 : 0;
  dogru(`şekil ${k}: başka şekil geçmez (${yanlis})`, yanlis === 0);
}
let kara = 0;
for (let i = 0; i < 300; i++) { let x = rnd(), y = rnd(); const p = []; for (let n = 0; n < 120; n++) { x = Math.min(1, Math.max(0, x + (rnd() - .5) * .3)); y = Math.min(1, Math.max(0, y + (rnd() - .5) * .3)); p.push([x, y, 100 + n * 20]); } if (degerlendir(Object.keys(SEKILLER)[i % 5], [p]).gecti) kara++; }
dogru('karalama geçmez', kara === 0, kara);
const hizli = el('daire').map(v => v.map(([x, y], i) => [x, y, i]));
dogru('çok hızlı çizim reddedilir', degerlendir('daire', hizli).neden === 'sure');
dogru('küçük çizim reddedilir', degerlendir('daire', [el('daire')[0].map(([x, y, t2]) => [.5 + (x - .5) * .1, .5 + (y - .5) * .1, t2])]).neden === 'kucuk');
dogru('bozuk veri reddedilir', !degerlendir('daire', [[['a', 1, 2]]]).gecti && !degerlendir('daire', 'x').gecti && !degerlendir('yok', el('daire')).gecti);

/* ---- robot uçları (uçtan uca, bellek deposu) ---- */
const iste = (govde) => new Request('http://x/', { method: 'POST', body: JSON.stringify(govde) });
const bekle = ms => new Promise(r => setTimeout(r, ms));
const soru = await (await robotSor()).json();
dogru('robot-sor: şekil + imza', !!SEKILLER[soru.anahtar] && !!dogrula(soru.imza, SIR));
await bekle(1100);
const kotu = await robotDogrula(iste({ imza: soru.imza, vuruslar: el(soru.anahtar === 'daire' ? 'zikzak' : 'daire') }), { ip: '1.2.3.4' });
dogru('robot-dogrula: yanlış çizim 422', kotu.status === 422);
const tekrar = await robotDogrula(iste({ imza: soru.imza, vuruslar: el(soru.anahtar) }), { ip: '1.2.3.4' });
dogru('robot-dogrula: kullanılmış soru reddedilir', tekrar.status === 400);
const soru2 = await (await robotSor()).json(); await bekle(1100);
const iyi = await robotDogrula(iste({ imza: soru2.imza, vuruslar: el(soru2.anahtar) }), { ip: '1.2.3.4' });
const iyiJ = await iyi.json();
dogru('robot-dogrula: doğru çizim → oturum belirteci', iyi.status === 200 && dogrula(iyiJ.belirtec, SIR)?.tip === 'oturum');
const hizliSoru = await (await robotSor()).json();
dogru('robot-dogrula: çok erken gönderim reddedilir', (await robotDogrula(iste({ imza: hizliSoru.imza, vuruslar: el(hizliSoru.anahtar) }), {})).status === 400);

/* ---- AI: şema/katalog katsayı içermez, doğrulayıcı ---- */
const katsayiYolu = /(^|\W)(ref|w|mdPerM2|ggKdvDisi|olcekUs|katSabit)\./;
dogru('katalog katsayı alanı içermez', !katsayiYolu.test(katalog('pro')) && !katsayiYolu.test(JSON.stringify(sema('pro'))));
const d1 = aiDogrula({ alan: '2400', kat: 7.4, bina: 99, katy: 9, seg: 'Aplus', bolge: 'izmir', cephe: 'prekast', 'w.cephe': 5, 'ref.imalat': 1, katSabit: 3, hiz: 'yok-boyle', gg: '15', fbeton: -5 }, 'pro');
dogru('aiDogrula: sınırlama/enum/katsayı atma', d1.alan === '2400' && d1.kat === '7' && d1.bina === '20' && d1.katy === '4.5' && d1.seg === 'Aplus' && d1.bolge === 'izmir' && d1.cephe === 'prekast'
  && !('w.cephe' in d1) && !('ref.imalat' in d1) && !('katSabit' in d1) && !('hiz' in d1) && d1.gg === '15' && d1.fbeton === '1', JSON.stringify(d1));
const d2 = aiDogrula({ alan: 900, cephe: 'prekast', gg: 30, iksa: 'fore', peyzaj: '85' }, 'hak');
dogru('aiDogrula: Hızlı Tahmin\'de ayrıntı/fiyat alanları atılır', d2.alan === '900' && d2.peyzaj === '85' && !('cephe' in d2) && !('gg' in d2) && !('iksa' in d2), JSON.stringify(d2));

/* ---- AI: sahte Gemini istemcisiyle doldur ---- */
const govde = { alanlar: [{ alan: 'alan', deger: '3000' }, { alan: 'kat', deger: '8' }, { alan: 'seg', deger: 'Aplus' }, { alan: 'bolge', deger: 'izmir' }, { alan: 'w.cephe', deger: '9' }], notlar: ['Kat yüksekliği varsayılan bırakıldı.'] };
const yanitla = (o = govde, ek = {}) => ({ text: JSON.stringify(o), usageMetadata: { promptTokenCount: 800, candidatesTokenCount: 120 }, ...ek });
/* davranislar: model kimliği → yanıt nesnesi | Error (fırlatılır) | 'asili' (zaman aşımına kadar bekler) */
const sahte = (davranislar) => ({ models: { generateContent: async (p) => {
  (sahte.cagrilar ||= []).push(p); const d = davranislar[p.model];
  if (d === 'asili') return new Promise((_, red) => { const k = setInterval(() => {}, 50); p.config.abortSignal.addEventListener('abort', () => { clearInterval(k); red(Object.assign(new Error('zaman'), { name: 'TimeoutError' })); }); });
  if (d instanceof Error) throw d;
  if (!d) throw Object.assign(new Error('yok'), { status: 404 });
  return d;
} } });
const hataKodu = st => Object.assign(new Error('h'), { status: st });
const M = VARSAYILAN_MODELLER;
dogru('model zinciri lite öncelikli, 4 kullanılabilir model', M.length === 4 && M[0] === 'gemini-3.5-flash-lite' && M.at(-1) === 'gemini-3.6-flash' && !M.some(m => /neon|carbon|argon|3\.1-pro|gemini-2-flash/.test(m)));
dogru('GEMINI_MODELLER ile liste değişir', modelListesi('a, b').join() === 'a,b' && modelListesi('') === M);

const s1 = await doldur({ prompt: 'İzmir 3000 m2 8 katlı lüks', mod: 'pro' }, { istemci: sahte({ [M[0]]: yanitla() }) });
dogru('doldur: ilk model yanıtlar, alanlar doğrulanır, katsayı atılır', s1.model === M[0] && s1.alanlar.alan === '3000' && s1.alanlar.seg === 'Aplus' && s1.alanlar.bolge === 'izmir' && !('w.cephe' in s1.alanlar) && s1.notlar.length === 1 && s1.jeton.girdi === 800 && s1.denemeler.length === 1);
const c0 = sahte.cagrilar.at(-1);
dogru('doldur: JSON kipi + şema + sistem istemi, kullanıcı metni etiketli', c0.config.responseMimeType === 'application/json' && !!c0.config.responseJsonSchema && /Alan listesi/.test(c0.config.systemInstruction) && /<proje_tarifi>/.test(c0.contents[0].parts[0].text));

sahte.cagrilar = [];
const s2 = await doldur({ prompt: 'x', mod: 'pro' }, { istemci: sahte({ [M[0]]: hataKodu(429), [M[1]]: hataKodu(503), [M[2]]: yanitla({ alanlar: [{ alan: 'kat', deger: '4' }], notlar: [] }, { text: '{bozuk' }), [M[3]]: yanitla() }) });
dogru('yedekleme: hata/bozuk/boş çıktı → sessizce sıradaki modele geçer', s2.model === M[3] && s2.alanlar.alan === '3000' && s2.denemeler.join() === `${M[0]}:http-429,${M[1]}:http-503,${M[2]}:bicim,${M[3]}:ok`, s2.denemeler?.join());
dogru('yedekleme: yanıt veren modelden sonrakilere istek atılmaz', sahte.cagrilar.at(-1).model === M[3]);
const s3 = await doldur({ prompt: 'x', mod: 'pro' }, { istemci: sahte({ [M[0]]: yanitla(govde, { promptFeedback: { blockReason: 'SAFETY' } }), [M[1]]: yanitla() }) });
dogru('yedekleme: güvenlik engeli → sıradaki model', s3.model === M[1] && s3.denemeler[0] === `${M[0]}:engellendi`);
sahte.cagrilar = [];
const s4 = await doldur({ prompt: 'x', mod: 'pro' }, { istemci: sahte({ [M[0]]: Object.assign(hataKodu(400)), [M[1]]: yanitla() }) });
dogru('şema reddedilirse (400) aynı model şemasız bir kez denenir, olmazsa sıradakine geçer', s4.model === M[1] && sahte.cagrilar[0].model === M[0] && !!sahte.cagrilar[0].config.responseJsonSchema && sahte.cagrilar[1].model === M[0] && !sahte.cagrilar[1].config.responseJsonSchema && sahte.cagrilar[2].model === M[1]);
const s5 = await doldur({ prompt: 'x', mod: 'pro' }, { istemci: sahte({ [M[0]]: hataKodu(400), [M[0] + '#2']: 0, [M[1]]: yanitla() }), modeller: [M[0]] });
dogru('şemasız deneme de başarısızsa ve model kalmadıysa hata döner', s5.durum === 'tum-modeller-basarisiz' && !!s5.hata);
const t0 = Date.now();
const s6 = await doldur({ prompt: 'x', mod: 'pro' }, { istemci: sahte({ [M[0]]: 'asili', [M[1]]: yanitla() }), modelSure: 150 });
dogru('takılan model zaman aşımına uğrar, sıradaki yanıtlar', s6.model === M[1] && Date.now() - t0 < 2000 && /TimeoutError/.test(s6.denemeler[0]), s6.denemeler?.join());
let saat = 0; const s7 = await doldur({ prompt: 'x', mod: 'pro' }, { istemci: { models: { generateContent: async () => { saat += 6000; throw hataKodu(500); } } }, simdi: () => saat, toplamSure: 9000 });
dogru('toplam süre bütçesi aşılınca zincir durur', s7.durum === 'tum-modeller-basarisiz' && s7.denemeler.at(-1).endsWith('sure-asimi') && s7.denemeler.length < M.length + 1);
const s8 = await doldur({ prompt: 'x', mod: 'pro' }, { istemci: sahte({}) });
dogru('tüm modeller başarısız → tek genel hata (ayrıntı kullanıcıya gitmez)', s8.durum === 'tum-modeller-basarisiz' && s8.denemeler.length === M.length && !/404|gemini/.test(s8.hata));

/* ---- Soru-cevap: sistem bilgisi + form durumu, serbest metin ---- */
sahte.cagrilar = [];
const q1 = await sor({ soru: 'Cephe maliyeti nereden geliyor?', durum: 'Kat sayısı: 5' }, { istemci: sahte({ [M[0]]: { text: 'Cephe bedeli katsayı panelindeki malzeme kartından gelir.', usageMetadata: {} } }) });
const qc = sahte.cagrilar.at(-1);
dogru('sor: yanıt + sistem bilgisi ve form durumu istemde, JSON kipi yok', /malzeme kartı/.test(q1.cevap) && q1.model === M[0] && /Hiçbir tutar/.test(qc.config.systemInstruction) && /Kat sayısı: 5/.test(qc.config.systemInstruction) && !qc.config.responseMimeType && /<soru>/.test(qc.contents[0].parts[0].text));
const q2 = await sor({ soru: 'x', durum: '' }, { istemci: sahte({ [M[0]]: hataKodu(429), [M[1]]: { text: '  ', usageMetadata: {} }, [M[2]]: { text: 'tamam', usageMetadata: {} } }) });
dogru('sor: hata/boş yanıtta sıradaki modele geçer', q2.cevap === 'tamam' && q2.model === M[2]);
dogru('sor: tüm modeller başarısız → genel hata', (await sor({ soru: 'x' }, { istemci: sahte({}) })).durum === 'tum-modeller-basarisiz');

dogru('htmlTemizle: izinli etiketler kalır, öznitelik/script/bilinmeyen etiket atılır, **kalın** → <b>, metin kaçışlanır',
  htmlTemizle('<p onclick="x()">A **kalın** <script>alert(1)</script><a href="javascript:1">l</a> 1 < 2 &amp; <code>k</code></p><ul><li>b</li></ul>') === '<p>A <b>kalın</b> alert(1)l 1 &lt; 2 &amp; <code>k</code></p><ul><li>b</li></ul>'
  && htmlTemizle('```html\n<p>x</p>\n```') === '<p>x</p>');

/* ---- AI ucu: belirteç, kota, günlük ---- */
const kayitlar = []; const uc = hazirla({ istemci: () => sahte({ [M[0]]: hataKodu(429), [M[1]]: yanitla() }), gunluk: async k => { kayitlar.push(k); } });
const ai = (govde) => uc(iste(govde), { ip: '9.9.9.9' });
dogru('ai-doldur: belirteçsiz 401', (await ai({ prompt: 'x' })).status === 401);
dogru('ai-doldur: robot soru belirteci oturum yerine geçmez', (await ai({ prompt: 'x', belirtec: soru2.imza })).status === 401);
const ok = await ai({ prompt: 'İzmir 3000 m2', belirtec: iyiJ.belirtec, mod: 'pro' }), okJ = await ok.json();
dogru('ai-doldur: başarı + günlük kaydı', ok.status === 200 && okJ.alanlar.alan === '3000' && kayitlar.length === 1 && kayitlar[0].prompt === 'İzmir 3000 m2' && kayitlar[0].durum === 'ok' && kayitlar[0].girdi_jeton === 800 && kayitlar[0].model === M[1] && kayitlar[0].denemeler === `${M[0]}:http-429 > ${M[1]}:ok`);
dogru('ai-doldur: günlükte ham IP yok', !JSON.stringify(kayitlar[0]).includes('9.9.9.9') && kayitlar[0].ip.length === 12);
dogru('ai-doldur: uzun metin 400', (await ai({ prompt: 'a'.repeat(501), belirtec: iyiJ.belirtec })).status === 400);
dogru('ai-doldur: boş metin 400', (await ai({ prompt: '  ', belirtec: iyiJ.belirtec })).status === 400);
const qk = []; const qu = hazirlaSor({ istemci: () => sahte({ [M[0]]: { text: 'Hesap haritasına bakın.', usageMetadata: { promptTokenCount: 900, candidatesTokenCount: 30 } } }), gunluk: async k => { qk.push(k); } });
const qs = g => qu(iste(g), { ip: '9.9.9.9' });
dogru('ai-sor: belirteçsiz 401, boş 400, uzun 400', (await qs({ soru: 'x' })).status === 401 && (await qs({ soru: ' ', belirtec: iyiJ.belirtec })).status === 400 && (await qs({ soru: 'a'.repeat(MAX_SORU + 1), belirtec: iyiJ.belirtec })).status === 400);
const qo = await qs({ soru: 'Bu nasıl hesaplanıyor?', belirtec: iyiJ.belirtec, durum: 'Kat sayısı: 5' }), qoJ = await qo.json();
dogru('ai-sor: başarı + günlük (mod sor)', qo.status === 200 && qoJ.cevap === 'Hesap haritasına bakın.' && qk.length === 1 && qk[0].mod === 'sor' && qk[0].prompt === 'Bu nasıl hesaplanıyor?' && qk[0].durum === 'ok');
let son = 200; for (let i = 0; i < 40 && son !== 429; i++) son = (await ai({ prompt: 'x', belirtec: iyiJ.belirtec })).status;
dogru('ai-doldur: oturum sınırı 429', son === 429);
const ret = hazirla({ istemci: () => sahte({}), gunluk: async k => { kayitlar.push(k); } });
{
  const s3 = await (await robotSor()).json(); await bekle(1100);
  const b3 = await (await robotDogrula(iste({ imza: s3.imza, vuruslar: el(s3.anahtar) }), { ip: '5.5.5.5' })).json();
  const r = await ret(iste({ prompt: 'x', belirtec: b3.belirtec }), { ip: '5.5.5.5' });
  const rj = await r.json();
  dogru('tüm modeller başarısız → 502 genel mesaj + günlük durumu', r.status === 502 && kayitlar.at(-1).durum === 'tum-modeller-basarisiz' && kayitlar.at(-1).model === '-' && !/gemini|404/.test(rj.hata));
}

/* ---- GAS günlüğü ---- */
let gelen; const sahteFetch = async (u, o) => { gelen = { u, o }; return { ok: true }; };
dogru('gas: token gövdede, POST', (await gunlukle({ a: 1 }, { url: 'https://script/x', token: 'T', istek: sahteFetch })) && JSON.parse(gelen.o.body).token === 'T' && gelen.o.method === 'POST');
dogru('gas: URL yoksa sessizce atlar', (await gunlukle({ a: 1 }, { url: '', token: 'T', istek: sahteFetch })) === false);
dogru('gas: ağ hatası yutulur', (await gunlukle({ a: 1 }, { url: 'u', token: 'T', istek: async () => { throw new Error('x'); } })) === false);

/* ---- aiUygula: kurallar + katsayılar değişmez ---- */
const f0 = varsayilanForm(JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar), kat0 = JSON.stringify(JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar);
const u = aiUygula(kurallar(f0), { alan: '1000', bina: '5', nondaire: '200', otp: 'yok', seg: 'Aplus', cephe: 'cam' }, 'pro', JSON.parse(kat0));
dogru('aiUygula: paket + ayrıntı + kurallar', u.form.seg === 'Aplus' && u.form.cephe === 'cam' && u.form.panjur === 'var' && u.form.ozel === true && u.form.bina === '2' && u.form.otp === 'var', JSON.stringify(u.form));
const katSonra = JSON.stringify(JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar);
dogru('katsayılar dosyası değişmedi', kat0 === katSonra);
const r1 = calc(girdiyeCevir(u.form, 'pro', JSON.parse(kat0)), JSON.parse(kat0)); dogru('AI doldurmuş form hesaba girer', r1.toplam > 0 && isFinite(r1.toplam));
console.log(hata ? 'HATALAR VAR' : 'TAMAM');
process.exit(hata ? 1 : 0);
