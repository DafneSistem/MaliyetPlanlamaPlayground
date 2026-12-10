/* MALZEME-KATALOGU.md'yi (proje kökü) varsayilan.json'daki poz/kalem/segment bloklarından üretir: node test/katalog-uret.mjs
 * Kanıt düzeyi: A = gerçek fiyat × miktar, B = ölçülmüş seçenek eğimi, C = yargı (teknik ofis düzeltecek). */
import fs from 'node:fs';
import { kalemBedeli, pozFiyat, tabanBirimleri } from '../src/hesap/model.js';

const C = JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar;
const KANIT = { beton: 'A', demir: 'A', hafriyat: 'A', iksa: 'A', cati: 'B', parke: 'B', islak: 'B', cephe: 'B', dograma: 'B', korkuluk: 'B', mekIslak: 'B', asansor: 'B' };
const T = tabanBirimleri(C), f = (x, n = 1) => x.toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n }), DIS = { ins: 'İnşaat', mek: 'Mekanik', elk: 'Elektrik' };
const iksa = C.ref.iksa * (1 + C.poz['P-03'].oran);
let o = `# Malzeme / poz kataloğu (otomatik üretilir)\n\nÜreten: \`node test/katalog-uret.mjs\` · kaynak: \`src/katsayi/setler/varsayilan.json\` (poz, kalem, segment). Referans proje: ${C.ref.alan} m², ${C.ref.kat} kat, A paketi, İstanbul, otoparklı.\n\n`
  + `**Taban birimler (kalem toplamı):** inşaat yapı ${f(T.ins)} + iksa ${f(iksa)} = ${f(T.ins + iksa)} ₺/m² · mekanik ${f(T.mek)} · elektrik ${f(T.elk)} ₺/m².\n\n`
  + `Kanıt düzeyi: **A** gerçek fiyat×miktar×ek · **B** ölçülmüş seçenek eğimi · **C** örnek yargı (**teknik ofis düzeltir**). C kalemlerinin pozları "m² inşaat alanı" biriminde taslak tutardır.\n\n`
  + `## Pozlar\n\n| Kod | Poz | Tür | Birim | Fiyat / oran |\n|---|---|---|---|---:|\n`;
for (const [id, p] of Object.entries(C.poz)) o += `| ${id} | ${p.ad} | ${p.tur} | ${p.birim || '—'} | ${p.tur === 'ek' ? '%' + f(p.oran * 100, 2) : p.tur === 'oranli' ? p.oran + ' × ' + p.baz : f(pozFiyat(C.poz, id), 2)} |\n`;
for (const dis of ['ins', 'mek', 'elk']) {
  o += `\n## Kalemler — ${DIS[dis]}\n\n| Kalem | Grup | Poz | Miktar | Bedel ₺/m² | % | Kanıt | Not |\n|---|---|---|---:|---:|---:|:-:|---|\n`;
  const top = dis === 'ins' ? T.ins + iksa : T[dis];
  for (const [id, k] of Object.entries(C.kalem)) {
    if (k.dis !== dis) continue;
    const b = k.ilave === 'iksa' ? iksa : kalemBedeli(C, k);
    o += `| ${k.ad} | ${C.kirilim.gruplar[k.grup]} | ${k.ilave ? 'seçim: ' + k.ilave : k.poz} | ${k.ilave ? '—' : f(k.miktar, 4)} | ${k.ilave ? (k.ilave === 'iksa' ? f(b) : '0 (seçimle)') : f(b)} | ${k.ilave && k.ilave !== 'iksa' ? '—' : f(b / top * 100, 2)} | ${KANIT[id] || (k.ilave ? '—' : 'C')} | ${[k.otopark ? 'otopark' : '', k.kalite ? 'kalite' : '', k.secim ? 'seçim: ' + k.secim : ''].filter(Boolean).join(', ')} |\n`;
  }
}
const grup = C.kirilim.gruplar.map((ad, i) => `${ad} ${f(Object.values(C.kalem).filter(k => k.dis === 'ins' && k.grup === i && !k.ilave).reduce((t, k) => t + kalemBedeli(C, k), 0) + (i === 0 ? iksa : 0), 0)}`).join(' · ');
o += `\n**İnşaat grup toplamları (₺/m², iksa Kaba Yapı'da):** ${grup}\n\n## Segmentler (ön ayar)\n\n| Segment | Kalite ins | mek | elk | süre (ay) | Seçimler |\n|---|---:|---:|---:|---:|---|\n`;
for (const [id, s] of Object.entries(C.segment)) o += `| ${id} ${s.ad} | ${s.kalite.ins} | ${s.kalite.mek} | ${s.kalite.elk} | ${s.ay} | ${Object.entries(s.secimler).map(([k, v]) => k + ':' + v).join(' ')} |\n`;
o += `\n_Kalite oranları taban senaryoda eski (çarpan tabanlı) modelin sonucuna kalibre edilmiştir; teknik ofis hangi kalemlerin kalite taşıyacağını ve oranları teyit eder._\n`;
fs.writeFileSync(new URL('../MALZEME-KATALOGU.md', import.meta.url), o);
console.log('MALZEME-KATALOGU.md yazıldı');
