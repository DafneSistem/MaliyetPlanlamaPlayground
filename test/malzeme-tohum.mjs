/* TEK SEFERLİK tohumlama — YENİDEN ÇALIŞTIRMAYIN (çalıştırıldıktan sonra varsayilan.json'da `secim` bloğu kalmaz).
 * Eski `secim.*` (baz poza oran / ₺/m² fark) ve dönüştürülen pozlardan `malzeme` bloğunu üretir:
 *   oran grupları : fiyat(seçenek) = oran × fiyat(taban);  fiyat(taban) = poz fiyatı × eski miktar ÷ yeni kullanım çarpanı (miktar)
 *   fark/mutlak   : fiyat = çıpa + (eski ₺/m² − çıpadaki eski değer) ÷ miktar   (çıpa: 'yok' = 0; kapıdolap/tezgâh çıpası aşağıda)
 * Hesap sonucu birebir aynı kalır (bkz. CLAUDE.md §5e). */
import fs from 'node:fs';
const yol = new URL('../src/katsayi/setler/varsayilan.json', import.meta.url);
const j = JSON.parse(fs.readFileSync(yol, 'utf8')), C = j.katsayilar;
const yuv = x => Math.round(x * 1e4) / 1e4;

// oran grupları: id, ad, birim, miktar (birim / m² inşaat alanı), taban, eski secim alanı, kalem, not
const ORAN = [
  ['cephe', 'Cephe', 'm² cephe', 0.5, 'mantolama', 'cephe', 'cephe', 'Cephe alanı ≈ inşaat alanının yarısı varsayıldı (m² cephe / m² inşaat). Projeye göre değişir.'],
  ['dograma', 'Doğrama', 'm² doğrama', 0.16, 'aluminyum', 'dograma', 'dograma', 'Pencere + balkon kapısı alanı ≈ inşaat alanının %16\'sı varsayıldı. Projeye göre değişir.'],
  ['korkuluk', 'Korkuluk', 'mtül', 0.1, 'cam', 'korkuluk', 'korkuluk', 'Balkon/merdiven korkuluğu m² inşaat başına 0,10 mtül varsayıldı. Projeye göre değişir.'],
  ['parke', 'Parke', 'm² parke', 0.45, 'laminat', 'parke', 'parke', 'Yaşam alanı zemini ≈ inşaat alanının %45\'i varsayıldı. Projeye göre değişir.'],
  ['islak', 'Islak hacim (inşaat)', 'adet ıslak hacim', 1 / 60, 'orta', 'islak', 'islak', 'Daire başına 2 ıslak hacim (≈120 m²) varsayıldı; adet projeye göre değişir. Tesisat kısmı "Islak hacim (tesisat)" grubunda.'],
  ['islakTes', 'Islak hacim (tesisat)', 'adet ıslak hacim', 1 / 60, 'orta', 'islak', 'mekIslak', 'Daire başına 2 ıslak hacim (≈120 m²) varsayıldı; adet projeye göre değişir. İnşaat kısmı "Islak hacim (inşaat)" grubunda.'],
  ['cati', 'Çatı', 'm² çatı', 0.2, 'teras', 'cati', 'cati', 'Çatı alanı ≈ taban alanı ≈ inşaat alanı ÷ kat (referans 5 kat) varsayıldı. Kat sayısına göre değişir.'],
  ['asansor', 'Asansör', 'adet', 1 / 3000, 'kaliteli', 'asansor', 'asansor', 'Referans 3000 m² için 1 adet varsayıldı; büyük projede 1–2+ adet gerekebilir (adet projeye özel çarpanla ileride eklenecek).'],
  ['beton', 'Beton sınıfı', 'm³ beton', null, 'c30', 'beton', 'beton', 'Beton hacmi (m³/m²) mevcut metraj değeridir. Formdaki "Beton ₺/m³" açık override taban (C30) fiyatının yerine geçer.']
];
// fark/mutlak grupları: id, ad, birim, miktar, tur, taban, çıpa seçeneği ve çıpa fiyatı (₺/birim; 'yok' = 0)
const FARK = [
  ['iksa', 'İksa / temel', 'm² iksa yüzeyi', 0.12, 'mutlak', 'mini', null, null, 'İksa yüzeyi ≈ 0,12 m²/m² inşaat varsayıldı (çevre × derinlik). Referans (mini kazık) bedeli taban eğrisine dahildir.'],
  ['panjur', 'Motorlu panjur', 'm² panjur', 0.1, 'fark', 'yok', 'yok', 0, 'Panjur alanı ≈ 0,10 m²/m² inşaat varsayıldı. Projeye göre değişir.'],
  ['kapidolap', 'Kapı & dolap', 'daire (kapı + dolap takımı)', 1 / 120, 'fark', 'lake', 'lake', 'KAPIDOLAP', 'Daire başına bir takım (≈120 m²). Taban seçim (lake) bedeli "İç kapı ve dolap" kaleminde gömülüdür.'],
  ['tezgah', 'Mutfak tezgahı', 'mtül', 0.05, 'fark', 'standart', 'standart', 'TEZGAH', 'Daire başına ≈6 mtül (≈120 m²). Taban seçim (standart) bedeli "Mutfak" kaleminde gömülüdür; taban payı (300 ₺/m²) varsayımdır.'],
  ['asmatavan', 'Asma tavan', 'daire (asma tavan paketi)', 1 / 120, 'fark', 'standart', 'yok', 0, 'Paket fiyatı daire başına (≈120 m²). Taban seçim (standart) bedeli ince işlerde gömülüdür.'],
  ['klima', 'Klima', 'daire (klima paketi)', 1 / 120, 'fark', 'bir', 'yok', 0, 'Paket fiyatı daire başına (≈120 m²); "2 adet" = iki klimalık paket. Taban seçim (1 adet) bedeli mekanik kalemlerde gömülüdür.'],
  ['ankastre', 'Ankastre', 'daire (ankastre set)', 1 / 120, 'fark', 'yok', 'yok', 0, 'Set fiyatı daire başına (≈120 m²).'],
  ['akilli', 'Akıllı ev', 'daire (akıllı ev paketi)', 1 / 120, 'fark', 'yok', 'yok', 0, 'Paket fiyatı daire başına (≈120 m²).'],
  ['ges', 'GES (güneş enerjisi)', 'kWp', 0.01, 'fark', 'yok', 'yok', 0, 'Referans 3000 m² için ≈30 kWp varsayıldı; çatı alanı/kat sınırı (ges.*) ayrıca uygulanır.']
];
const M = {};
for (const [id, ad, birim, miktar0, ref, secA, kalemId, not] of ORAN) {
  const k = C.kalem[kalemId], miktar = +(miktar0 ?? k.miktar).toPrecision(10), pref = C.poz[k.poz].fiyat * k.miktar / miktar, fiyat = {};
  for (const [s, oran] of Object.entries(C.secim[secA])) fiyat[s] = yuv(oran * pref);
  M[id] = { ad, birim, tur: 'oran', ref, ...(id === 'islakTes' ? { alan: 'islak' } : {}), miktar, not, fiyat };
  delete k.poz; delete k.miktar; k.malzeme = id; k.secim = id;
}
for (const [id, ad, birim, miktar1, tur, ref, capa, capaFiyat, not] of FARK) {
  const miktar = +miktar1.toPrecision(10);
  const eski = C.secim[id], fiyat = {};
  if (tur === 'mutlak') for (const s in eski) fiyat[s] = yuv(eski[s] / miktar);
  else {
    const f0 = capaFiyat === 'KAPIDOLAP' ? C.poz['P-20'].fiyat / miktar : capaFiyat === 'TEZGAH' ? 300 / miktar : capaFiyat;
    for (const s in eski) fiyat[s] = yuv(f0 + (eski[s] - eski[capa]) / miktar);
  }
  M[id] = { ad, birim, tur, ref, miktar, not, fiyat };
}
// miktarı kesirli (1/60, 1/120, 1/3000) gruplarda fiyatlar kuruşa yuvarlanır (toplamda etkisi < 1e-6)
for (const m of Object.values(M)) if (String(m.miktar).length > 8) for (const s in m.fiyat) m.fiyat[s] = Math.round(m.fiyat[s] * 100) / 100;

const ikSsa = C.ref.iksa; delete C.ref.iksa;
if (Math.abs(M.iksa.fiyat.mini * M.iksa.miktar - ikSsa) > 1e-6) throw new Error('iksa referansı tutmuyor');
C.malzeme = M; delete C.secim;
for (const p of ['P-01', 'P-12', 'P-16', 'P-17', 'P-23', 'P-24', 'P-25', 'P-30', 'P-31']) delete C.poz[p];
j.katsayilar = C;
fs.writeFileSync(yol, JSON.stringify(j, null, 2) + '\n');
console.log('malzeme grupları:', Object.keys(M).length);
