/* Hızlı doğrulama: node test/test.js
 * Varsayılan girdide eski örnek sayfadaki değerleri üretiyor mu? Etiketler tam mı? */
import fs from 'node:fs';
import { calc } from '../src/hesap/model.js';
import { KATSAYI_ETIKET } from '../src/katsayi/katsayi-etiketleri.js';
import { varsayilanForm, girdiyeCevir } from '../src/hesap/alanlar.js';
import { aciklama, DUGUMLER, KULLANIM, OKLAR, TANIM } from '../src/harita/harita.js';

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

// dış maliyetler: varsayılan girdide 13 ay → malik 13 (1500/120=12,5→13), kira süresi 9 (13×0,7=9,1→9); inşaat toplamı değişmez
const d = r.dis;
dogru('dış: otomatik malik/süre', d.malik === 13 && d.kiraAy === 9, `${d.malik} malik, ${d.kiraAy} ay`);
dogru('dış: kira = 25000×13×9, taşınma = 30000×13 (tek sefer)', d.kira === 25000 * 13 * 9 && d.tasinma === 30000 * 13 && d.genel === r.toplam + d.kira + d.tasinma);
const ro = calc({ ...g, malik: 10, kiraAy: 0, kira: 20000, tasinma: 0 }, set.katsayilar).dis;  // açık değer (0 dahil) otomatiği ezer
dogru('dış: açık değer otomatiği ezer', ro.kira === 0 && ro.tasinma === 0 && ro.malik === 10);
const rh = calc(girdiyeCevir({ ...varsayilanForm(), malik: '99', kira: '1' }, 'hak'), set.katsayilar).dis;
dogru('dış: hızlı tahminde gizli alanlar hesaba girmez', rh.malik === 13 && rh.kiraBirim === 25000);

// hesap haritası: oklar var olan düğümlere gider ve soldan sağa akar; gömülü statik örnek sayılar hesap çıktısıyla uyuşur (bayatlamasın)
const kol = Object.fromEntries(DUGUMLER.map(d => [d.id, d.kol]));
const kotuOk = OKLAR.filter(([a, b]) => !(a in kol) || !(b in kol) || kol[a] >= kol[b]);
dogru('harita: oklar geçerli ve soldan sağa', kotuOk.length === 0 && new Set(DUGUMLER.map(d => d.id)).size === DUGUMLER.length, JSON.stringify(kotuOk));
const bayat = DUGUMLER.filter(d => d.sayi && !(Math.abs(d.sayi.al(r) - d.sayi.deger) <= 1));
dogru('harita: örnek sayılar = hesap çıktısı', bayat.length === 0, bayat.map(d => d.id).join());
const aciklamasiz = Object.keys(KULLANIM).filter(a => !aciklama(a)), tekKullanim = Object.keys(KULLANIM).filter(a => KULLANIM[a].size < 2);
dogru('harita: her {değişken}in açıklaması var', aciklamasiz.length === 0 && Object.keys(KULLANIM).length > 80, `${Object.keys(KULLANIM).length} değişken; açıklamasız: ${aciklamasiz.join()}`);
dogru('harita: tanım düğümü her değişken için bulunur', Object.keys(KULLANIM).every(a => DUGUMLER.some(d => d.id === TANIM[a])));
if (tekKullanim.length) console.log('BİLGİ  yalnız tek kutuda geçen değişkenler (takip edilecek yer yok):', tekKullanim.join());
dogru('harita: her düğümün formülü ve örneği var', DUGUMLER.every(d => d.formul?.length && d.ornek?.length && d.ne));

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
