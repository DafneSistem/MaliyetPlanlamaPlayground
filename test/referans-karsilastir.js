/* Poz tabanlı modeli, geçiş öncesi modelin dondurulmuş çıktısıyla (test/referans-eski.json, 331 senaryo) karşılaştırır.
 * Eski form anahtarları (sayı metni: '1.7', '450') yeni seçim kimliklerine çevrilir. */
import fs from 'node:fs';
import { calc } from '../src/hesap/model.js';
import { girdiyeCevir, kurallar, SEC } from '../src/hesap/alanlar.js';

const ESKI = {   // seçim alanı → eski anahtarlar (SEC sırasıyla aynı sırada)
  iksa: ['0', '450', '750', '1100', '1500'], beton: ['1', '1.05', '1.1'], cephe: ['0.9', '1', '1.15', '1.7', '2'], dograma: ['0.73', '1'], korkuluk: ['0.55', '1'],
  parke: ['1', '1.3', '2', '3'], islak: ['0.8', '1', '1.4'], cati: ['1', '1.3', '1.5'], asansor: ['0.7', '1', '1.4'], panjur: ['0', '350'], kapidolap: ['0', '-150'],
  tezgah: ['0', '150'], asmatavan: ['-150', '0', '450'], klima: ['-90', '0', '90'], ankastre: ['0', '250', '600'], akilli: ['0', '250'], ges: ['0', '200']
};
const referans = JSON.parse(fs.readFileSync(new URL('./referans-eski.json', import.meta.url), 'utf8'));

export function karsilastir(C) {
  return referans.filter(s => s.f.seg !== 'E').map(s => {   // En Ekonomik (E) segmenti kaldırıldı
    const f = { ...s.f };
    for (const k in ESKI) f[k] = k === 'kapidolap' ? { 0: 'lake', '-150': 'mdf' }[f[k]] : SEC[k].sec[ESKI[k].indexOf(f[k])].k;   // kapı-dolap listesi artık 3 seçenekli (mdf, lake, lakeluks)
    const r = calc(girdiyeCevir(kurallar(f), 'pro', C), C), sap = (y, e) => (e ? (y - e) / e : 0);
    return { ad: s.ad, ins: sap(r.ara.insM2, s.ins), mek: sap(r.ara.mekM2, s.mek), elk: sap(r.ara.elkM2, s.elk), toplam: sap(r.toplam, s.toplam), ay: r.ay - s.ay, adamgun: sap(r.adamgun.top, s.adamgun), kirTop: r.insKir.reduce((x, k) => x + k.tl, 0) - r.disiplin.ins };
  });
}
export const enBuyuk = (L, k) => L.reduce((m, x) => (Math.abs(x[k]) > Math.abs(m[k]) ? x : m), L[0]);

if (process.argv[1] && process.argv[1].endsWith('referans-karsilastir.js')) {
  const C = JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar, L = karsilastir(C);
  for (const k of ['ins', 'mek', 'elk', 'toplam', 'adamgun']) { const m = enBuyuk(L, k); console.log(k.padEnd(8), (m[k] * 100).toFixed(3) + '%', m.ad); }
  console.log('ay farkı en çok', Math.max(...L.map(x => Math.abs(x.ay))));
  const asan = L.filter(x => Math.abs(x.toplam) > 0.01); console.log('toplam >%1:', asan.length); asan.slice(0, 15).forEach(x => console.log('  ', x.ad, (x.toplam * 100).toFixed(2) + '%'));
  console.log('Σkırılım−ins maks', Math.max(...L.map(x => Math.abs(x.kirTop))).toExponential(2));
}
