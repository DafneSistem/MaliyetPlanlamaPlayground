/* Hızlı doğrulama: node test/test.js
 * Varsayılan girdide eski örnek sayfadaki değerleri üretiyor mu? Etiketler tam mı? */
import fs from 'node:fs';
import { calc } from '../src/hesap/model.js';
import { KATSAYI_ETIKET } from '../src/katsayi/katsayi-etiketleri.js';
import { varsayilanForm, girdiyeCevir } from '../src/hesap/alanlar.js';

const set = JSON.parse(fs.readFileSync(new URL('../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8'));
const g = { alan: 1500, kat: 5, bina: 1, katy: 2.9, arsa: 0, peyzaj: 70, bolge: 1, niz: 'b1', otp: 'var', nondaire: 0, hiz: 'normal',
  beton: 1, demir: 116, cephe: 1, dograma: 1, korkuluk: 1, panjur: 0, parke: 1, islak: 1, cati: 1, asansor: 1, kapidolap: 0, tezgah: 0,
  asmatavan: 0, klima: 0, iksa: 450, ankastre: 0, akilli: 0, ges: 0, gg: 11, kdv: 20, fbeton: 0, fdemir: 0, fhafriyat: 0 };
const r = calc(g, set.katsayilar);
const hedef = [['toplam', r.toplam, 62925017], ['imalat', r.imalat, 47753675], ['gg', r.gg, 5252904], ['kdv', r.kdv, 9918438], ['ay', r.ay, 13], ['adamgun', r.adamgun.top, 3225]];
let hata = 0;
const dogru = (ad, ok, ek = '') => { if (!ok) hata++; console.log(ok ? 'OK  ' : 'HATA', ad, ek); };
for (const [ad, m, h] of hedef) dogru(ad.padEnd(8), Math.abs(m - h) <= 1, `${Math.round(m)} (hedef ${h})`);

// tutarlılık: nakit akışı toplamları = toplam, ödeme toplamları = toplam
const s = a => a.reduce((x, y) => x + y, 0);
const cfT = s(r.cf.dIns) + s(r.cf.dMek) + s(r.cf.dElk), pT = s(r.cf.pIns) + s(r.cf.pMek) + s(r.cf.pElk);
dogru('Σ üretim = toplam', Math.abs(cfT - r.toplam) < 1e-3);
dogru('Σ ödeme = toplam', Math.abs(pT - r.toplam) < 1e-3);

// form varsayılanı (React girdisi) eski varsayılan girdiyle aynı sonucu veriyor
const rf = calc(girdiyeCevir(varsayilanForm(), 'pro'), set.katsayilar);
dogru('form varsayılanı = eski girdi', Math.abs(rf.toplam - 62925017) <= 1 && rf.ay === 13);

// etiketler: her yaprak katsayının etiketi var; "?" rozetinin etki metni 1–50 karakter
const yaprak = (o, pre = '') => Object.keys(o).flatMap(k => { const p = pre + k, v = o[k]; return v && typeof v === 'object' && !Array.isArray(v) ? yaprak(v, p + '.') : [p]; });
let etiketHata = 0;
for (const p of yaprak(set.katsayilar)) {
  const e = KATSAYI_ETIKET[p];
  if (!(!!e && (e[2] !== 'varsayim' || (e[3].length >= 1 && e[3].length <= 50)))) { etiketHata++; console.log('HATA', 'etiket/etki:', p, e ? '(' + (e[3] || '').length + ' kr)' : 'etiket yok'); }
}
dogru('etiketler', etiketHata === 0);
console.log(hata ? 'HATALAR VAR' : 'TAMAM');
process.exit(hata ? 1 : 0);
