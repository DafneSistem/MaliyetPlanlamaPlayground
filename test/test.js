/* Hızlı doğrulama: node test/test.js
 * Taban regresyonu, hesap tutarlılığı, form varsayılanı, dış maliyetler, harita tutarlılığı, etiketler. */
import fs from 'node:fs';
import { calc, DIS_MALIYET } from '../src/hesap/model.js';
import { KATSAYI_ETIKET } from '../src/katsayi/katsayi-etiketleri.js';
import { varsayilanForm, girdiyeCevir } from '../src/hesap/alanlar.js';
import { aciklama, DUGUMLER, HESAPLI_ORNEKLER, KULLANIM, OKLAR, ornekSatirlari, TANIM } from '../src/harita/harita.js';

const oku = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const set = oku('../src/katsayi/setler/varsayilan.json');
let hata = 0;
const dogru = (ad, ok, ek = '') => { if (!ok) hata++; console.log(ok ? 'OK  ' : 'HATA', ad, ek); };
const yakin = (m, h, bag = 1e-5) => Math.abs(m - h) <= Math.max(1, Math.abs(h) * bag);

// 1) taban girdi (3000 m², 5 kat, 1 blok, İstanbul, Standart) — modelin KENDİ regresyon referansı (model/katsayı bilinçli değişince güncellenir)
const gT = { alan: 3000, bolge: 1, seg: 'A', niz: 'b1', otp: 'var', hiz: 'normal', kat: 5, bina: 1, arsa: 0, katy: 2.9, nondaire: 0, beton: 1, demir: 116, fbeton: 0, fdemir: 0, cephe: 1, dograma: 1, korkuluk: 1,
  panjur: 0, parke: 1, islak: 1, cati: 1, asansor: 1, kapidolap: 0, tezgah: 0, asmatavan: 0, klima: 0, iksa: 450, fhafriyat: 0, peyzaj: 70, ankastre: 0, akilli: 0, ges: 0, gg: 11, kdv: 20 };
const r = calc(gT, set.katsayilar);
const hedef = [['toplam', r.toplam, 124105242], ['imalat', r.imalat, 94183230], ['gg', r.gg, 10360155], ['kdv', r.kdv, 19561857], ['ay', r.ay, 16], ['adamgun', r.adamgun.top, 6450]];
for (const [ad, m, h] of hedef) dogru(ad.padEnd(8), yakin(m, h), `${Math.round(m)} (referans ${h})`);

// 2) tutarlılık: nakit akışı toplamları = toplam, ödeme toplamları = toplam
const s = a => a.reduce((x, y) => x + y, 0);
dogru('Σ üretim = toplam', Math.abs(s(r.cf.dIns) + s(r.cf.dMek) + s(r.cf.dElk) - r.toplam) < 1e-3);
dogru('Σ ödeme = toplam', Math.abs(s(r.cf.pIns) + s(r.cf.pMek) + s(r.cf.pElk) - r.toplam) < 1e-3);
dogru('imalat = ins+mek+elk; gg/kdv/toplam kuralı', Math.abs(r.imalat - (r.disiplin.ins + r.disiplin.mek + r.disiplin.elk)) < 1e-6 && Math.abs(r.kdv - (r.imalat + r.gg * 0.35) * 0.2) < 1e-6);

// 3) form varsayılanı (React girdisi) taban girdiyle aynı sonucu veriyor (detaylı ve hızlı sekme)
for (const mod of ['pro', 'hak']) dogru('form varsayılanı = taban (' + mod + ')', yakin(calc(girdiyeCevir(varsayilanForm(), mod), set.katsayilar).toplam, r.toplam));

// 4) dış maliyetler (kira/taşınma): açıkken genel toplama eklenir (KDV/GG yok), kapalıyken hesaba girmez
if (!DIS_MALIYET) {
  dogru('dış maliyet kapalı: kira/taşınma 0, genel = toplam', r.dis.kira === 0 && r.dis.tasinma === 0 && r.dis.genel === r.toplam);
} else {
  const d = r.dis;
  dogru('dış: kira = birim×malik×ay, taşınma = birim×malik (tek sefer)', d.kira === d.kiraBirim * d.malik * d.kiraAy && d.tasinma === d.tasinmaBirim * d.malik && d.genel === r.toplam + d.kira + d.tasinma);
  dogru('dış: otomatik malik = alan÷malikM2, kira süresi = ay×oran; kira+taşınma > 0', d.malik === Math.round(3000 / set.katsayilar.dis.malikM2) && d.kiraAy === Math.round(r.ay * set.katsayilar.dis.kiraSureOrani) && d.kira > 0 && d.tasinma > 0);
  const rh = calc(girdiyeCevir({ ...varsayilanForm(), malik: '99', kira: '1' }, 'hak'), set.katsayilar).dis;
  dogru('dış: hızlı tahminde gizli alanlar hesaba girmez', rh.malik === d.malik && rh.kiraBirim === d.kiraBirim);
  const ro = calc({ ...gT, malik: 10, kiraAy: 0, kira: 20000, tasinma: 0 }, set.katsayilar).dis;
  dogru('dış: açık değer (0 dahil) otomatiği ezer', ro.kira === 0 && ro.tasinma === 0 && ro.malik === 10);
}

// 5) hesap haritası: oklar var olan düğümlere gider ve soldan sağa akar; 3 örnek; satırlarda NaN yok
const kol = Object.fromEntries(DUGUMLER.map(d => [d.id, d.kol]));
const kotuOk = OKLAR.filter(([a, b]) => !(a in kol) || !(b in kol) || kol[a] >= kol[b]);
dogru('harita: oklar geçerli ve soldan sağa', kotuOk.length === 0 && new Set(DUGUMLER.map(d => d.id)).size === DUGUMLER.length, JSON.stringify(kotuOk));
const ornekler = HESAPLI_ORNEKLER;
dogru('harita: 3 örnek girdi var', ornekler.length === 3);
for (const e of ornekler) {
  const kotu = DUGUMLER.filter(d => { const L = ornekSatirlari(d, e); return !L.length || L.some(l => /NaN|undefined|Infinity/.test(l)); });
  dogru(`harita: örnek "${e.ad}" satırları dolu (NaN/undefined yok)`, kotu.length === 0, kotu.map(d => d.id).join());
}
const aciklamasiz = Object.keys(KULLANIM).filter(a => !aciklama(a)), tekKullanim = Object.keys(KULLANIM).filter(a => KULLANIM[a].size < 2);
dogru('harita: her {değişken}in açıklaması var', aciklamasiz.length === 0 && Object.keys(KULLANIM).length > 80, `${Object.keys(KULLANIM).length} değişken; açıklamasız: ${aciklamasiz.join()}`);
dogru('harita: tanım düğümü her değişken için bulunur', Object.keys(KULLANIM).every(a => DUGUMLER.some(d => d.id === TANIM[a])));
if (tekKullanim.length) console.log('BİLGİ  yalnız tek kutuda geçen değişkenler (takip edilecek yer yok):', tekKullanim.join());
dogru('harita: her düğümün formülü, örneği ve açıklaması var', DUGUMLER.every(d => d.formul?.length && typeof d.ornek === 'function' && d.ne));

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
