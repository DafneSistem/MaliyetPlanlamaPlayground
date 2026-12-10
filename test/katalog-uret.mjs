/* MALZEME-KATALOGU.md'yi (proje kökü) varsayilan.json'daki poz/kalem/malzeme/segment bloklarından üretir: node test/katalog-uret.mjs
 * Kanıt düzeyi: A = gerçek fiyat × miktar, B = ölçülmüş seçenek eğimi, C = yargı (teknik ofis düzeltecek). */
import fs from 'node:fs';
import { kalemBedeli, tabanBirimleri } from '../src/hesap/model.js';

const C = JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar;
const KANIT = { beton: 'A', demir: 'A', hafriyat: 'A', iksa: 'A', cati: 'B', parke: 'B', islak: 'B', cephe: 'B', dograma: 'B', korkuluk: 'B', mekIslak: 'B', asansor: 'B' };
const T = tabanBirimleri(C), f = (x, n = 1) => x.toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n }), DIS = { ins: 'İnşaat', mek: 'Mekanik', elk: 'Elektrik' };
const isc = k => (k.malzeme ? C.malzeme[k.malzeme].isc : k.isc) || 0;
let o = `# Malzeme / poz kataloğu (otomatik üretilir)\n\nÜreten: \`node test/katalog-uret.mjs\` · kaynak: \`src/katsayi/setler/varsayilan.json\` (poz, malzeme, kalem, segment). Fiyat bazı (kalibrasyon noktası): ${C.ref.alan} m², ${C.ref.kat} kat, A paketi, İstanbul, otoparklı. Referansa karşılaştırma yapılmaz; birim fiyatlar bu koşul için kalibre edilir.\n\n`
  + `**Taban birimler (A paketi kalem toplamı):** inşaat ${f(T.ins)} · mekanik ${f(T.mek)} · elektrik ${f(T.elk)} ₺/m².\n\n`
  + `Kanıt düzeyi: **A** gerçek fiyat×miktar×işçilik · **B** ölçülmüş seçenek eğimi · **C** örnek yargı (**teknik ofis düzeltir**). C kalemlerinin pozları "m² inşaat alanı" biriminde taslak tutardır. Kalem bedeli = fiyat × miktar × (1 + işçilik-makine-fire oranı).\n\n`
  + `## Pozlar\n\n| Kod | Poz | Birim | Fiyat (kademeli: Ekonomik+ / Standart / A+) |\n|---|---|---|---:|\n`;
for (const [id, p] of Object.entries(C.poz)) o += `| ${id} | ${p.ad} | ${p.birim || '—'} | ${p.kademe ? ['B', 'A', 'Aplus'].map(s => f(p.kademe[s], 2)).join(' / ') : p.tur === 'oranli' ? p.oran + ' × ' + p.baz : f(p.fiyat, 2)} |\n`;
for (const dis of ['ins', 'mek', 'elk']) {
  o += `\n## Kalemler — ${DIS[dis]}\n\n| Kalem | Grup | Kaynak | Miktar | İşçilik oranı | Bedel ₺/m² (A) | % | Kanıt | Not |\n|---|---|---|---:|---:|---:|---:|:-:|---|\n`;
  for (const [id, k] of Object.entries(C.kalem)) {
    if (k.dis !== dis) continue;
    const b = kalemBedeli(C, k);
    o += `| ${k.ad} | ${C.kirilim.gruplar[k.grup]} | ${k.malzeme ? 'malzeme: ' + k.malzeme : k.poz} | ${k.malzeme ? f(C.malzeme[k.malzeme].miktar, 4) + ' / ' + (C.malzeme[k.malzeme].surucu === 'daire' ? 'daire' : 'm²') : k.demirKg ? k.demirKg + ' kg/m³ × beton' : f(k.miktar, 4)} | ${f(isc(k) * 100, 2)}% | ${f(b)} | ${f(b / T[dis] * 100, 2)} | ${KANIT[id] || (k.malzeme ? '—' : 'C')} | ${[k.otopark ? 'otopark' : '', k.poz && C.poz[k.poz].kademe ? 'kademeli' : ''].filter(Boolean).join(', ')} |\n`;
  }
}
o += `
## Malzemeler (birim fiyatlar)

Fiyat = ₺/birim (işçilik hariç); [adam-gün/birim] köşeli parantezde. Kullanım çarpanı = birim / sürücü (sürücü: m² inşaat alanı ya da daire sayısı = alan ÷ ${C.dis.malikM2}; tahmini, projeye göre değişir). Taban/fark ayrımı yoktur; her seçenek tam bedeliyle girer. Son sütun: segment A seçiminin ₺/m² karşılığı (makullük kontrolü).

| Grup | Birim | Sürücü | Kullanım çarpanı | İşçilik | Fiyatlar [adam-gün] | A seçimi ₺/m² | Not |
|---|---|---|---:|---:|---|---:|---|
`;
for (const [id, m] of Object.entries(C.malzeme)) {
  const secA = C.segment.A.secimler[m.alan || id], q = m.miktar * (m.surucu === 'daire' ? 1 / C.dis.malikM2 : 1);
  o += `| ${m.ad} (${id}) | ${m.birim} | ${m.surucu} | ${f(m.miktar, 4)} | ${f(m.isc * 100, 1)}% | ${Object.entries(m.fiyat).map(([k, v]) => (k === secA ? '**' + k + '**' : k) + ' ' + f(v, 0) + (m.ag?.[k] != null ? ' [' + f(m.ag[k], 2) + ']' : '')).join(' · ')} | ${f(m.fiyat[secA] * q * (1 + m.isc), 1)} | ${m.not} |\n`;
}
const grup = C.kirilim.gruplar.map((ad, i) => `${ad} ${f(Object.values(C.kalem).filter(k => k.dis === 'ins' && k.grup === i).reduce((t, k) => t + kalemBedeli(C, k), 0), 0)}`).join(' · ');
o += `\n**İnşaat grup toplamları (₺/m², A paketi):** ${grup}\n\n## Segmentler (ön ayar)\n\n| Segment | süre (ay) | paket dışı adam-gün ins / mek / elk (m²) | Seçimler |\n|---|---:|---|---|\n`;
for (const [id, s] of Object.entries(C.segment)) o += `| ${id} ${s.ad} | ${s.ay} | ${f(s.agIns, 3)} / ${f(s.agMek, 3)} / ${f(s.agElk, 3)} | ${Object.entries(s.secimler).map(([k, v]) => k + ':' + v).join(' ')} |\n`;
o += `\n_Kalite kademeleri (Ekonomik+/Standart/A+) kalite işaretli pozların kademe fiyatlarındadır; referansta eski (çarpan tabanlı) segment sonuçlarına kalibre edilmiştir. Teknik ofis hangi pozların kademe taşıyacağını ve fiyatları teyit eder._\n`;
fs.writeFileSync(new URL('../MALZEME-KATALOGU.md', import.meta.url), o);
console.log('MALZEME-KATALOGU.md yazıldı');
