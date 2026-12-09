/* FAZ 1 değerlendirme: yeni model ↔ canlı site (canli-veri.json + dogrulama.json). Eğitim = rastgele* dışı, doğrulama = rastgele*.
 *   node test/kalibrasyon/faz1/degerlendir.mjs [ayrintili]  — çıkış kodu: doğrulama sapması eşiği aşarsa 1 */
import fs from 'node:fs';
import { calc } from '../../../src/hesap/model.js';

const oku = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const C = oku('../../../src/katsayi/setler/varsayilan.json').katsayilar;
const veri = [...oku('../faz0/canli-veri.json').sonuc, ...oku('../faz0/dogrulama.json').sonuc].filter(x => x.cikti);
const rel = (p, o) => (p - o) / o, ort = a => a.reduce((s, x) => s + Math.abs(x), 0) / a.length, mx = a => Math.max(...a.map(Math.abs));
const pct = x => (x >= 0 ? '+' : '') + (x * 100).toFixed(2) + '%';
const sonuc = veri.map(x => { const r = calc(x.girdi, C), o = x.cikti; return {
  ad: x.ad, ins: rel(r.disiplin.ins, o.disiplin.ins), mek: rel(r.disiplin.mek, o.disiplin.mek), elk: rel(r.disiplin.elk, o.disiplin.elk), toplam: rel(r.toplam, o.toplam),
  ay: r.ay - o.ay, ag: rel(r.adamgun.top, o.adamgun.top), agi: rel(r.adamgun.ins, o.adamgun.ins), kullanici: /^ornek\d+$/.test(x.ad), dogrulama: x.ad.startsWith('rastgele') }; });
const ozet = (ad, L) => console.log(ad.padEnd(22), String(L.length).padStart(4), '|Δtoplam| ort', pct(ort(L.map(x => x.toplam))).padStart(8), 'maks', pct(mx(L.map(x => x.toplam))).padStart(8), '| ins', pct(ort(L.map(x => x.ins))).padStart(8), 'mek', pct(ort(L.map(x => x.mek))).padStart(8), 'elk', pct(ort(L.map(x => x.elk))).padStart(8), '| ay ort', ort(L.map(x => x.ay)).toFixed(2), 'maks', mx(L.map(x => x.ay)), '| ag ort', pct(ort(L.map(x => x.ag))).padStart(8), 'maks', pct(mx(L.map(x => x.ag))).padStart(8));
const egitim = sonuc.filter(x => !x.dogrulama);
ozet('EĞİTİM (rastgele hariç)', egitim); ozet('DOĞRULAMA (rastgele)', sonuc.filter(x => x.dogrulama)); ozet('kullanıcı 22 örnek', sonuc.filter(x => x.kullanici)); ozet('TÜMÜ', sonuc);
if (process.argv[2] === 'ayrintili') {
  const gruplar = {}; for (const x of sonuc) (gruplar[x.dogrulama ? 'rastgele' : x.ad.split(/[=@]/)[0]] ||= []).push(x);
  for (const [g, L] of Object.entries(gruplar)) ozet(g, L);
  console.log('\nEn kötü 15 (toplam):'); for (const x of [...sonuc].sort((a, b) => Math.abs(b.toplam) - Math.abs(a.toplam)).slice(0, 15)) console.log(' ', x.ad.padEnd(30), 'toplam', pct(x.toplam), 'ins', pct(x.ins), 'mek', pct(x.mek), 'elk', pct(x.elk), 'ay', x.ay, 'ag', pct(x.ag));
  console.log('En kötü 10 (süre):'); for (const x of [...sonuc].sort((a, b) => Math.abs(b.ay) - Math.abs(a.ay)).slice(0, 10)) console.log(' ', x.ad.padEnd(30), 'ay', x.ay);
  console.log('En kötü 10 (adam-gün):'); for (const x of [...sonuc].sort((a, b) => Math.abs(b.ag) - Math.abs(a.ag)).slice(0, 10)) console.log(' ', x.ad.padEnd(30), 'ag', pct(x.ag), 'ins-ag', pct(x.agi));
}
const dg = sonuc.filter(x => x.dogrulama);
process.exit(ort(dg.map(x => x.toplam)) < 0.02 && mx(dg.map(x => x.ay)) <= 2 ? 0 : 1);
