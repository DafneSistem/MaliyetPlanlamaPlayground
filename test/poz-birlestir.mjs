/* TEK SEFERLİK göç: varsayilan.json'u üç katmanlı yapıya taşır (Malzeme · Poz/kalem · Segment).
 *   malzeme.<grup>.miktar/surucu → kalem.<id>.miktar/surucu;  poz.P-xx → tek seçenekli malzeme grubu (fiyat.tek);
 *   isc fiyata katılır (fiyat × (1+isc), isc = 0);  6 yeni varyantlı grup (Excel "Kalite Karşılaştırma" oranlarıyla).
 * Çalıştırma: node test/poz-birlestir.mjs   (yazar: src/katsayi/setler/varsayilan.json; ikinci kez çalıştırılmaz) */
import fs from 'node:fs';

const yol = new URL('../src/katsayi/setler/varsayilan.json', import.meta.url);
const set = JSON.parse(fs.readFileSync(yol, 'utf8'));
const C = set.katsayilar;
if (!C.poz) throw new Error('poz bloğu yok: göç zaten yapılmış');
const r2 = x => Math.round(x * 100) / 100, r3 = x => +x.toPrecision(3);
const AG = C.malzeme;

// --- 1) mevcut malzeme grupları: miktar/surucu kaleme, isc fiyata ---
for (const k of Object.values(C.kalem)) {
  if (!k.malzeme) continue;
  const M = AG[k.malzeme];
  k.miktar = M.miktar; k.surucu = M.surucu;
  delete M.miktar; delete M.surucu;
}
for (const M of Object.values(AG)) {
  if (M.isc) for (const s in M.fiyat) M.fiyat[s] = r2(M.fiyat[s] * (1 + M.isc));
  M.isc = 0;
}

// --- 2) poz kalemleri: tek seçenekli malzeme grubu ---
const DAIRE_POZ = new Set(['sihhi', 'yangin', 'kablo', 'zayif']);   // Excel #16/#17/#21: daire başı poz → sürücü daire, fiyat ₺/daire (= ₺/m² × dis.malikM2)
for (const [id, k] of Object.entries(C.kalem)) {
  if (!k.poz) continue;
  const p = C.poz[k.poz];
  AG[id] = { ad: p.ad, birim: p.birim === 'm² inşaat alanı' ? 'm² inşaat' : p.birim, isc: 0, not: `Eski poz ${k.poz}; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde.`, fiyat: { tek: r2(p.fiyat * (1 + (k.isc || 0))) } };
  k.malzeme = id; k.surucu = 'alan';
  if (DAIRE_POZ.has(id)) { const M = AG[id]; M.fiyat.tek = r2(M.fiyat.tek * C.dis.malikM2); M.birim = 'daire'; k.surucu = 'daire'; k.miktar = 1; }
  delete k.poz; delete k.isc;
}
delete C.poz;

// --- 3) Excel varyantları: Std fiyat = kalem bedelini (₺/m², A paketi) koruyan fiyat; Eko/A = Std × Excel oranı ---
const Mref = 3000, DAIRE = 3000 / C.dis.malikM2;   // referans alan ve daire sayısı (25)
const bedel = id => { const k = C.kalem[id], M = AG[id], f = Object.values(M.fiyat)[0]; return f * k.miktar * (k.surucu === 'daire' ? DAIRE / Mref : 1); };
const YENI = {
  // id: { ad, birim, surucu, excel: [Eko, Std, A fiyat], excelStd çarpan hedefi, varyantlar: [ad...] , not }
  seramik: { ad: 'Seramik / zemin kaplama', birim: 'm² kaplama', surucu: 'alan', ex: [1857, 2857, 4714], v: [['yerli', 'Yerli seramik (30x60 / 60x60)'], ['granit', 'Rektifiyeli granit seramik (60x120)'], ['porselen', 'İthal porselen seramik / doğal mermer']], not: 'Islak hacim ve zemin kaplaması (Excel #2). Eko/Std/A fiyat oranı Excel "Kalite Karşılaştırma"dan (0,65 : 1 : 1,65), Std fiyatı mevcut ₺/m²\'yi koruyacak şekilde ayarlandı.' },
  mutfak: { ad: 'Mutfak dolapları', birim: 'mtül', surucu: 'daire', ex: [12500, 19318, 30682], v: [['melamin', 'MDFLAM / melamin kapak'], ['akrilik', 'Akrilik veya membran kapak'], ['lake', 'Lake boyalı veya doğal ahşap kaplama']], not: 'Daire başı mtül mutfak dolabı (Excel #6). Oran 0,65 : 1 : 1,59.' },
  boya: { ad: 'Duvar boyası ve kaplama', birim: 'm² boya', surucu: 'alan', ex: [205, 273, 386], v: [['plastik', 'Silikonlu plastik boya'], ['ipek', 'Silinebilir ipek mat boya'], ['ithal', 'İthal su bazlı boya + kısmi kaplama']], not: 'İç duvar alçı + boya alanı (Excel #12). Oran 0,75 : 1 : 1,41. Çarpan Excel\'den (2,2) büyüktür: bizim "Boya-badana" pozu dış boya ve tavanı da içerir.' },
  isitma: { ad: 'Isıtma ve doğalgaz', birim: 'm² ısıtılan', surucu: 'alan', ex: [1375, 2000, 3250], v: [['kombi', 'Yoğuşmalı kombi + panel radyatör'], ['merkezi', 'Merkezi pay ölçerli sistem / kombi + havlu radyatör'], ['yerden', 'Yerden ısıtma + dekoratif radyatör']], not: 'Isıtılan alan (Excel #14). Oran 0,69 : 1 : 1,63.' },
  aydinlatma: { ad: 'Aydınlatma, priz, anahtar', birim: 'daire', surucu: 'daire', ex: [162500, 237500, 375000], v: [['standart', 'Yerli standart seri (beyaz plastik çerçeve)'], ['tasarim', 'Yerli tasarım seri (metalik çerçeve)'], ['ithal', 'İthal cam/metal çerçeveli seri (USB-C dahil)']], not: 'Daire başı aydınlatma + priz + anahtar paketi (Excel #16\'nın anahtar-priz kısmı). Oran 0,68 : 1 : 1,58.' },
  ortakAlan: { ad: 'Ortak alanlar (hol, merdiven)', birim: 'm² ortak alan', surucu: 'alan', ex: [2250, 2750, 3500], v: [['mermer', 'Mermer basamak, demir korkuluk'], ['granit', 'Granit / 1. sınıf mermer basamak, alüminyum korkuluk'], ['ithal', 'İthal mermer / porselen kaplama, dekoratif panel']], not: 'Ortak hol, merdiven, lobi (Excel #20); alan çarpanı 0,2. "Diğer ince işler"den ayrıldı. Korkuluk ayrı kalemde kalmıştır: çift sayım olabilir, teyit gerekir.' }
};
// kalem hedefleri: mevcut kalem bedeli (₺/m²); ortakAlan "digerInce"den 550 ₺/m² ayrılır
const hedef = { seramik: bedel('seramik'), mutfak: bedel('mutfak'), boya: bedel('boya'), isitma: bedel('isitma'), aydinlatma: bedel('aydinlatma'), ortakAlan: 550 };
const exStd = { seramik: 2857, mutfak: 19318, boya: 273, isitma: 2000, aydinlatma: hedef.aydinlatma / (DAIRE / Mref), ortakAlan: 2750 };   // aydınlatma: Excel #16 tüm elektriği kapsar, yalnız ORAN alınır; çarpan 1 (daire başı paket)
// ortakAlan kalemi digerInce'nin içinden: digerInce küçülür
{ const d = AG.digerInce; d.fiyat.tek = r2(d.fiyat.tek - 550); }
C.kalem.ortakAlan = { ad: 'Ortak alanlar (hol, merdiven)', grup: 2, dis: 'ins', kat: 'tam', malzeme: 'ortakAlan', miktar: 0.2, surucu: 'alan' };
const SIRA = Object.keys(C.kalem);
for (const [id, Y] of Object.entries(YENI)) {
  const k = C.kalem[id], tip = Y.surucu === 'daire' ? DAIRE / Mref : 1;
  const [eko, std, a] = Y.ex, Sx = exStd[id];
  // çarpan = hedef ₺/m² ÷ (Excel Std fiyat × sürücü oranı), 3 anlamlı hane; Std fiyat çarpana göre tam ayarlanır
  const mult = id === 'ortakAlan' ? 0.2 : r3(hedef[id] / (Sx * tip)), stdF = r2(hedef[id] / (mult * tip));
  k.miktar = mult; k.surucu = Y.surucu; k.malzeme = id;
  AG[id] = { ad: Y.ad, birim: Y.birim, isc: 0, not: Y.not, fiyat: { [Y.v[0][0]]: r2(stdF * eko / std), [Y.v[1][0]]: stdF, [Y.v[2][0]]: r2(stdF * a / std) } };
  Y.std = Y.v[1][0];
}
// kalem sırasını koru: ortakAlan digerInce'nin hemen önüne
{ const yeni = {}; for (const id of Object.keys(C.kalem)) { if (id === 'ortakAlan') continue; if (id === 'digerInce') yeni.ortakAlan = C.kalem.ortakAlan; yeni[id] = C.kalem[id]; } C.kalem = yeni; }

// --- 4) segmentler: yeni gruplarda Std varyantı (üç segmentin toplamı değişmez) ---
for (const s of Object.values(C.segment)) for (const [id, Y] of Object.entries(YENI)) s.secimler[id] = Y.std;

// --- 5) kalem anahtar sırası ve malzeme anahtar sırası düzgün olsun ---
const KS = ['ad', 'grup', 'dis', 'kat', 'malzeme', 'miktar', 'surucu', 'demirKg', 'fire', 'ov', 'otopark', 'ges'];
for (const id in C.kalem) { const k = C.kalem[id], y = {}; for (const x of KS) if (x in k) y[x] = k[x]; for (const x in k) if (!(x in y)) y[x] = k[x]; C.kalem[id] = y; }
const MS = ['ad', 'birim', 'alan', 'isc', 'agKatsiz', 'not', 'fiyat', 'ag'];
for (const id in AG) { const m = AG[id], y = {}; for (const x of MS) if (x in m) y[x] = m[x]; for (const x in m) if (!(x in y)) y[x] = m[x]; AG[id] = y; }

fs.writeFileSync(yol, JSON.stringify(set, null, 2) + '\n');
console.log('göç tamam:', Object.keys(C.kalem).length, 'kalem,', Object.keys(AG).length, 'malzeme grubu');
for (const [id, Y] of Object.entries(YENI)) console.log(id.padEnd(11), 'çarpan', C.kalem[id].miktar, C.kalem[id].surucu, JSON.stringify(AG[id].fiyat));
console.log('digerInce', JSON.stringify(AG.digerInce.fiyat));
