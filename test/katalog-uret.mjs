/* MALZEME-KATALOGU.md'yi (proje kökü) varsayilan.json'daki kalem (poz) / malzeme / segment bloklarından üretir: node test/katalog-uret.mjs
 * Üç katman: MALZEME = yalnız bitmiş (işçilik dahil) birim fiyat · POZ (kalem) = çarpan × sürücü + malzeme grubu · SEGMENT = varyant sepeti. */
import fs from 'node:fs';
import { kalemBedeli, tabanBirimleri } from '../src/hesap/model.js';

const C = JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar;
const T = tabanBirimleri(C), f = (x, n = 1) => x.toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n }), DIS = { ins: 'İnşaat', mek: 'Mekanik', elk: 'Elektrik' };
const EXCEL = {   // Excel "İnce İşler Birim Fiyat Analizi" pozu → bizim kalem(ler)i · Excel çarpanı E · sürücü · not
  parke: ['1 Zemin (parke & şap)', '0,65 · alan'], seramik: ['2 Islak hacim kaplama', '0,35 · alan (bizde zemin kaplamayı da kapsar)'], kapidolap: ['3 Giriş kapısı + 4 İç kapılar', 'bütün grup (yalnız eşleme)'],
  dograma: ['5 Pencere & balkon doğrama', '0,2 · alan (orta kademe ertelendi)'], mutfak: ['6 Mutfak dolapları', '5,5 mtül/daire'], tezgah: ['7 Mutfak tezgâhı', '4,5 mtül/daire (kuvars kademesi ertelendi)'],
  ankastre: ['8 Ankastre set', '1/daire'], mekIslak: ['9 Vitrifiye + 10 Armatür + 11 Duş', 'bütün grup (yalnız eşleme)'], boya: ['12 Duvar boyası', '2,2 · alan'], asmatavan: ['13 Tavan / asma tavan', '0,85 · alan'],
  isitma: ['14 Isıtma sistemi', '0,8 · alan'], klima: ['15 Klima', '1/daire'], aydinlatma: ['16 Elektrik (anahtar & priz kısmı)', '1/daire'], kablo: ['16 Elektrik (pano/tesisat kısmı)', '1/daire'],
  zayif: ['17 Akıllı ev / interkom', '1/daire'], akilli: ['17 Akıllı ev', '1/daire'], cephe: ['18 Dış cephe', '0,85 · alan'], asansor: ['19 Asansör', '2 sabit adet (bizde daire sürücülü)'],
  ortakAlan: ['20 Ortak alanlar (hol, merdiven)', '0,2 · alan'], korkuluk: ['20 Ortak alanlar (korkuluk kısmı)', 'çift sayım olabilir, teyit'], sihhi: ['21 Sıhhi + yangın + hidrofor', '1/daire'], yangin: ['21 Sıhhi + yangın + hidrofor', '1/daire']
};
let o = `# Malzeme / poz kataloğu (otomatik üretilir)\n\nÜreten: \`node test/katalog-uret.mjs\` · kaynak: \`src/katsayi/setler/varsayilan.json\` (kalem, malzeme, segment). Fiyat bazı (kalibrasyon noktası): ${C.ref.alan} m², ${C.ref.kat} kat, A paketi, İstanbul, otoparklı. Referansa karşılaştırma yapılmaz; çarpanlar bu koşul için kalibre edilir.\n\n`
  + `**Üç katman:** *Malzeme* = yalnız bitmiş (işçilik dahil) birim fiyat + adam-gün (kalite = seçenek/varyant) · *Poz* (kalem) = çarpan × sürücü (alan m² | daire sayısı) + hangi malzeme grubu · *Segment* = varyant sepeti + süre + paket dışı adam-gün. Poz bedeli = seçilen malzeme fiyatı × çarpan × sürücü.\n\n`
  + `**Taban birimler (A paketi kalem toplamı):** inşaat ${f(T.ins)} · mekanik ${f(T.mek)} · elektrik ${f(T.elk)} ₺/m².\n`;
for (const dis of ['ins', 'mek', 'elk']) {
  o += `\n## Pozlar — ${DIS[dis]}\n\n| Poz (kalem) | Grup | Malzeme grubu | Çarpan | Sürücü | Bedel ₺/m² (A) | % | Excel karşılığı | Not |\n|---|---|---|---:|---|---:|---:|---|---|\n`;
  for (const [id, k] of Object.entries(C.kalem)) {
    if (k.dis !== dis) continue;
    const b = kalemBedeli(C, k), M = C.malzeme[k.malzeme], ex = EXCEL[id];
    o += `| ${k.ad} (${id}) | ${C.kirilim.gruplar[k.grup]} | ${k.malzeme}${Object.keys(M.fiyat).length > 1 ? ' (' + Object.keys(M.fiyat).length + ' seçenek)' : ''} | ${k.demirKg ? k.demirKg + ' kg/m³ × beton' : f(k.miktar, 4) + ' ' + M.birim} | ${k.surucu} | ${f(b)} | ${f(b / T[dis] * 100, 2)} | ${ex ? ex[0] + ' — ' + ex[1] : 'Excel dışı'} | ${k.otopark ? 'otopark' : ''} |\n`;
  }
}
o += `
## Malzemeler (birim fiyatlar)

Fiyat = ₺/birim (**işçilik dahil, bitmiş**); [adam-gün/birim] köşeli parantezde. Çarpan ve sürücü pozdadır (yukarıda). Taban/fark ayrımı yoktur; her seçenek tam bedeliyle girer. Son sütun: segment A seçiminin ₺/m² karşılığı (makullük kontrolü). Seçenekler kalite sırasındadır; fiyat sırasının bozulması veri hatasıdır (panel uyarır).

| Grup | Birim | Fiyatlar [adam-gün] | A seçimi ₺/m² | Not |
|---|---|---|---:|---|
`;
for (const [id, m] of Object.entries(C.malzeme)) {
  const k = Object.values(C.kalem).find(x => x.malzeme === id), secA = C.segment.A.secimler[m.alan || id] ?? Object.keys(m.fiyat)[0];
  o += `| ${m.ad} (${id}) | ${m.birim} | ${Object.entries(m.fiyat).map(([s, v]) => (s === secA ? '**' + s + '**' : s) + ' ' + f(v, 2) + (m.ag?.[s] != null ? ' [' + f(m.ag[s], 3) + ']' : '')).join(' · ')} | ${k ? f(kalemBedeli(C, k), 1) : '—'} | ${m.not} |\n`;
}
const grup = C.kirilim.gruplar.map((ad, i) => `${ad} ${f(Object.values(C.kalem).filter(k => k.dis === 'ins' && k.grup === i).reduce((t, k) => t + kalemBedeli(C, k), 0), 0)}`).join(' · ');
o += `\n**İnşaat grup toplamları (₺/m², A paketi):** ${grup}\n\n## Segmentler (ön ayar)\n\n| Segment | süre (ay) | paket dışı adam-gün ins / mek / elk (m²) | Seçimler |\n|---|---:|---|---|\n`;
for (const [id, s] of Object.entries(C.segment)) o += `| ${id} ${s.ad} | ${s.ay} | ${f(s.agIns, 3)} / ${f(s.agMek, 3)} / ${f(s.agElk, 3)} | ${Object.entries(s.secimler).map(([k, v]) => k + ':' + v).join(' ')} |\n`;
o += `\n_Segmentin kalite etkisi yalnız malzeme (varyant) seçimlerinden gelir. Yeni varyantlı gruplarda (seramik, mutfak, boya, ısıtma, aydınlatma, ortak alan) Ekonomik+ ve A+ şimdilik **standart varyantı** seçer (toplamlar korunur); Eko/A varyantlarına geçiş teknik ofis kararıdır._\n`
  + `\n## Excel (İnce İşler Birim Fiyat Analizi) ile eşleme notları\n\n- Varyant fiyat oranları Excel'in Eko/Std/A kolonlarından alınmıştır (Std = 1): seramik 0,65 : 1 : 1,65 · mutfak 0,65 : 1 : 1,59 · boya 0,75 : 1 : 1,41 · ısıtma 0,69 : 1 : 1,63 · priz serisi 0,68 : 1 : 1,58 · ortak alan 0,82 : 1 : 1,27. Std fiyatı mevcut ₺/m² bedelini koruyacak şekilde, çarpan 3 anlamlı haneye ayarlıdır; Excel'in mutlak fiyatları ters hesaplı göründüğü için kullanılmamıştır.\n`
  + `- Excel #21 (sıhhi + yangın + hidrofor) kalite tanımı yoktur: tek varyant, daire sürücü. Hidrofor ayrı kalem değildir.\n- Ertelenenler: doğrama orta kademe (ısı yalıtımlı PVC), tezgâh kuvars (Excel fiyat ölçeği bizimkiyle uyuşmuyor); asansör sabit adet sürücüsü.\n- Excel dışı pozlar (bodrum, şantiye, çatı, ısı-ses yalıtımı, havalandırma, panjur, GES, kaba yapı kalemleri) olduğu gibi kalır.\n`;
fs.writeFileSync(new URL('../MALZEME-KATALOGU.md', import.meta.url), o);
console.log('MALZEME-KATALOGU.md yazıldı');
