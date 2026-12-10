/* Eski (çarpan tabanlı) modelin çıktısını donduran senaryo matrisi → test/referans-eski.json.
 * Poz tabanlı modele geçişte yeni modelin bu matristen sapmasını ölçmek içindir (test/test.js).
 * YENİDEN ÇALIŞTIRMAYIN: referans, geçiş öncesi modelin çıktısıdır; yeni modelle üretilirse anlamını yitirir. */
import fs from 'node:fs';
import { calc } from '../src/hesap/model.js';
import { girdiyeCevir, kurallar, paketUygula, SEC, varsayilanForm } from '../src/hesap/alanlar.js';

const C = JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar;
const taban = varsayilanForm(), out = [];
const ekle = (ad, f) => {
  const ff = kurallar(f), g = girdiyeCevir(ff, 'pro'), r = calc(g, C);
  out.push({ ad, f: ff, ins: r.ara.insM2, mek: r.ara.mekM2, elk: r.ara.elkM2, toplam: r.toplam, ay: r.ay, adamgun: r.adamgun.top, kir: r.insKir.map(k => k.tl) });
};
for (const seg of ['E', 'B', 'A', 'Aplus']) for (const alan of [500, 1500, 3000, 10000]) for (const kat of [1, 5, 15, 30])
  for (const bina of [1, 3]) for (const otp of ['var', 'yok'])
    ekle(`${seg}|${alan}|k${kat}|b${bina}|${otp}`, { ...paketUygula(taban, seg), alan: String(alan), kat: String(kat), bina: String(bina), otp });
const A = paketUygula(taban, 'A');
for (const k in SEC) for (const s of SEC[k].sec) ekle(`sec|${k}=${s.k}`, { ...A, [k]: s.k });
for (const [k, v] of [['fbeton', '4500'], ['fdemir', '40000'], ['fhafriyat', '800'], ['demir', '140'], ['katy', '3.2'], ['gg', '8'], ['arsa', '5000'], ['nondaire', '400'], ['hiz', 'hizli'], ['hiz', 'yavas'], ['niz', 'ayrik'], ['niz', 'b2']])
  ekle(`ov|${k}=${v}`, { ...A, [k]: v });
ekle('karma1', { ...paketUygula(taban, 'Aplus'), alan: '12000', kat: '8', bina: '2', iksa: '750', fbeton: '4200', fdemir: '36000', otp: 'var' });
ekle('karma2', { ...paketUygula(taban, 'E'), alan: '800', kat: '4', otp: 'yok', fbeton: '3500', demir: '100' });
fs.writeFileSync(new URL('./referans-eski.json', import.meta.url), JSON.stringify(out));
console.log(out.length, 'senaryo yazıldı');
