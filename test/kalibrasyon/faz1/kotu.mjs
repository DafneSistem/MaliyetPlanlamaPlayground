/* en kötü senaryoların girdileri: node test/kalibrasyon/faz1/kotu.mjs [adlar,virgülle] */
import fs from 'node:fs';
import { calc } from '../../../src/hesap/model.js';
const oku = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const C = oku('../../../src/katsayi/setler/varsayilan.json').katsayilar;
const veri = [...oku('../faz0/canli-veri.json').sonuc, ...oku('../faz0/dogrulama.json').sonuc].filter(x => x.cikti);
const ad = (process.argv[2] || 'rastgele45,rastgele14,rastgele51,rastgele10,rastgele33,rastgele13,rastgele57,rastgele07,rastgele38').split(',');
for (const a of ad) { const x = veri.find(v => v.ad === a), g = x.girdi, r = calc(g, C), o = x.cikti;
  const d = ['alan', 'kat', 'bina', 'katy', 'seg', 'niz', 'otp', 'hiz', 'bolge', 'nondaire', 'arsa', 'peyzaj', 'iksa', 'gg'].map(k => k + '=' + g[k]).join(' ');
  const sec = ['cephe', 'dograma', 'korkuluk', 'parke', 'islak', 'cati', 'asansor', 'beton', 'panjur', 'kapidolap', 'tezgah', 'asmatavan', 'klima', 'ankastre', 'akilli', 'ges'].filter(k => g[k] !== undefined).map(k => k + '=' + g[k]).join(' ');
  console.log(a.padEnd(11), d, '\n   ', sec, '\n    ins m²:', (o.disiplin.ins / g.alan / g.bolge).toFixed(0), 'pred', (r.ara.insM2).toFixed(0), '| oran', (r.ara.insM2 / (o.disiplin.ins / g.alan / g.bolge)).toFixed(4), '| ay', o.ay, 'pred', r.ay, r.ara.ayHam.toFixed(2), '| ag/m²', (o.adamgun.top / g.alan).toFixed(3), 'pred', (r.adamgun.top / g.alan).toFixed(3), '| mek ay-elk ok?', Math.abs(r.disiplin.elk / o.disiplin.elk - 1) > .001 ? 'ELK FARK ' + (r.disiplin.elk / o.disiplin.elk).toFixed(3) : ''); }
