/* Hızlı doğrulama: node test/test.js
 * Taban regresyonu, hesap tutarlılığı, form varsayılanı, dış maliyetler, harita tutarlılığı, etiketler. */
import fs from 'node:fs';
import { calc, DIS_MALIYET, kalemBedeli, malzemeFiyat, malzemeMiktari, pozFiyat, tabanBirimleri } from '../src/hesap/model.js';
import { bolumOf, etiketle, gizliYaprak } from '../src/katsayi/katsayi-etiketleri.js';
import { enBuyuk, karsilastir } from './referans-karsilastir.js';
import { varsayilanForm, girdiyeCevir, paketUygula, SEC, secimMetni } from '../src/hesap/alanlar.js';
import { BILGI, BILGI_MAX } from '../src/ui/bilgi.js';
import { aciklama, DUGUMLER, HESAPLI_ORNEKLER, KULLANIM, OKLAR, ornekSatirlari, TANIM } from '../src/harita/harita.js';

const oku = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const set = oku('../src/katsayi/setler/varsayilan.json');
let hata = 0;
const dogru = (ad, ok, ek = '') => { if (!ok) hata++; console.log(ok ? 'OK  ' : 'HATA', ad, ek); };
const yakin = (m, h, bag = 1e-5) => Math.abs(m - h) <= Math.max(1, Math.abs(h) * bag);

// 1) taban girdi (3000 m², 5 kat, 1 blok, İstanbul, Standart) — modelin KENDİ regresyon referansı (model/katsayı bilinçli değişince güncellenir)
const gT = { alan: 3000, bolge: 1, seg: 'A', niz: 'b1', otp: 'var', hiz: 'normal', kat: 5, bina: 1, arsa: 0, katy: 2.9, nondaire: 0, demir: 0, fbeton: 0, fdemir: 0, fhafriyat: 0, peyzaj: 70, gg: 11, kdv: 20 };   // seçimler (g.sec) boş = segment paketi
const r = calc(gT, set.katsayilar);
const hedef = [['toplam', r.toplam, 124116080], ['imalat', r.imalat, 94191455], ['gg', r.gg, 10361060], ['kdv', r.kdv, 19563565], ['ay', r.ay, 16], ['adamgun', r.adamgun.top, 6452]];
for (const [ad, m, h] of hedef) dogru(ad.padEnd(8), yakin(m, h), `${Math.round(m)} (referans ${h})`);

// 2) tutarlılık: nakit akışı toplamları = toplam, ödeme toplamları = toplam
const s = a => a.reduce((x, y) => x + y, 0);
dogru('Σ üretim = toplam', Math.abs(s(r.cf.dIns) + s(r.cf.dMek) + s(r.cf.dElk) - r.toplam) < 1e-3);
dogru('Σ ödeme = toplam', Math.abs(s(r.cf.pIns) + s(r.cf.pMek) + s(r.cf.pElk) - r.toplam) < 1e-3);
dogru('imalat = ins+mek+elk; gg/kdv/toplam kuralı', Math.abs(r.imalat - (r.disiplin.ins + r.disiplin.mek + r.disiplin.elk)) < 1e-6 && Math.abs(r.kdv - (r.imalat + r.gg * 0.35) * 0.2) < 1e-6);

// 3) form varsayılanı (React girdisi) taban girdiyle aynı sonucu veriyor (detaylı ve hızlı sekme)
for (const mod of ['pro', 'hak']) dogru('form varsayılanı = taban (' + mod + ')', yakin(calc(girdiyeCevir(varsayilanForm(set.katsayilar), mod, set.katsayilar), set.katsayilar).toplam, r.toplam));

// 4) dış maliyetler (kira/taşınma): açıkken genel toplama eklenir (KDV/GG yok), kapalıyken hesaba girmez
if (!DIS_MALIYET) {
  dogru('dış maliyet kapalı: kira/taşınma 0, genel = toplam', r.dis.kira === 0 && r.dis.tasinma === 0 && r.dis.genel === r.toplam);
} else {
  const d = r.dis;
  dogru('dış: kira = birim×malik×ay, taşınma = birim×malik (tek sefer)', d.kira === d.kiraBirim * d.malik * d.kiraAy && d.tasinma === d.tasinmaBirim * d.malik && d.genel === r.toplam + d.kira + d.tasinma);
  dogru('dış: otomatik malik = alan÷malikM2, kira süresi = ay×oran; kira+taşınma > 0', d.malik === Math.round(3000 / set.katsayilar.dis.malikM2) && d.kiraAy === Math.round(r.ay * set.katsayilar.dis.kiraSureOrani) && d.kira > 0 && d.tasinma > 0);
  const rh = calc(girdiyeCevir({ ...varsayilanForm(set.katsayilar), malik: '99', kira: '1' }, 'hak', set.katsayilar), set.katsayilar).dis;
  dogru('dış: hızlı tahminde gizli alanlar hesaba girmez', rh.malik === d.malik && rh.kiraBirim === d.kiraBirim);
  const ro = calc({ ...gT, malik: 10, kiraAy: 0, kira: 20000, tasinma: 0 }, set.katsayilar).dis;
  dogru('dış: açık değer (0 dahil) otomatiği ezer', ro.kira === 0 && ro.tasinma === 0 && ro.malik === 10);
}

// 4b) inşaat kırılımı: kalem grupları; Σkalem = inşaat bedeli; segment ve seçimlerle değişir
{
  const kir = rr => rr.insKir.map(k => k.pct), top = rr => rr.insKir.reduce((x, k) => x + k.tl, 0), C = set.katsayilar;
  const taban = kir(r);
  dogru('kırılım: taban noktada Σ pay = 1; grup sayısı = kirilim.gruplar', Math.abs(taban.reduce((x, y) => x + y, 0) - 1) < 1e-9 && taban.length === C.kirilim.gruplar.length, taban.map(p => p.toFixed(3)).join('/'));
  const gs = { ...varsayilanForm(C) };
  const seg = sk => calc(girdiyeCevir(paketUygula(gs, sk, C), 'pro', C), C), A = seg('A'), Ap = seg('Aplus'), E = seg('B');
  const ince = rr => rr.insKir[2].pct + rr.insKir[3].pct;
  dogru('kırılım: ince+cephe payı: B < A < A+', ince(Ap) > ince(A) && ince(E) < ince(A), [E, A, Ap].map(x => ince(x).toFixed(3)).join(' < '));
  const rx = calc({ ...gT, bolge: 0.95, alan: 12000, kat: 8, bina: 2, nondaire: 500, arsa: 4000, sec: { iksa: 'fore', cephe: 'prekast', parke: 'lamine', panjur: 'var' }, fbeton: 4200, hiz: 'hizli' }, C);
  dogru('kırılım: Σkalem = inşaat bedeli (karma girdi)', Math.abs(top(rx) - rx.disiplin.ins) < 1e-3 && Math.abs(kir(rx).reduce((x, y) => x + y, 0) - 1) < 1e-9);
  dogru('kırılım: otopark yok → kaba yapı payı düşer', calc({ ...gT, otp: 'yok' }, C).insKir[0].pct < taban[0]);
}

// 4d) POZ TABANI: taban birimler kalem toplamıdır; poz fiyatı/oranı değişince taban ve toplam izler; geçiş öncesi modelle uyum
{
  const C = set.katsayilar, T = tabanBirimleri(C), rt = calc(gT, C);
  dogru('poz: taban ins/mek/elk = kalem toplamı (A paketi, iksa ve ilaveler dahil)', yakin(T.ins, 26391.2, 1e-4) && yakin(rt.ara.insM2, T.ins, 1e-6) && yakin(rt.ara.mekM2, T.mek) && yakin(rt.ara.elkM2, T.elk));
  const C2 = JSON.parse(JSON.stringify(C)); C2.malzeme.beton.fiyat.c30 *= 1.1;
  const d = calc(gT, C2).ara.insM2 - rt.ara.insM2, beklenen = C.malzeme.beton.miktar * C.malzeme.beton.fiyat.c30 * 0.1 * (1 + C.malzeme.beton.isc);
  dogru('malzeme: beton (C30) birim fiyatı +%10 → inşaat ₺/m² beklenen kadar artar', yakin(d, beklenen, 1e-6), d.toFixed(2) + ' ₺/m²');
  const C3 = JSON.parse(JSON.stringify(C)); C3.poz['P-90'] = { ad: 'oranlı deneme', tur: 'oranli', baz: 'P-02', oran: 2 };
  dogru('poz: oranlı poz baz pozu izler', yakin(pozFiyat(C3.poz, 'P-90'), 2 * C.poz['P-02'].fiyat));
  const C4 = JSON.parse(JSON.stringify(C)); C4.malzeme.beton.isc = 0; C4.kalem.demir.isc = 0;
  dogru('işçilik: beton ve demir işçilik oranı 0 → bedel malzeme bedeline iner, tek kaynak kalem/grup yaprağı', calc(gT, C4).ara.insM2 < rt.ara.insM2 && kalemBedeli(C4, C4.kalem.beton) < kalemBedeli(C, C.kalem.beton) && !('P-03' in C.poz));
  dogru('poz: kalite kademesi / küresel kalite oranı yok; poz fiyatı segmentten bağımsız', Object.values(C.poz).every(p => !p.kademe) && Object.values(C.segment).every(x => !('kalite' in x)) && pozFiyat(C.poz, 'P-18', 'B') === pozFiyat(C.poz, 'P-18', 'Aplus'));
  dogru('poz: otopark kalemleri toplamı ≈ eski otopark yok farkı (−2.644 ₺/m²)', yakin(rt.ara.insM2 - calc({ ...gT, otp: 'yok' }, C).ara.insM2, 2644, 5e-3), (rt.ara.insM2 - calc({ ...gT, otp: 'yok' }, C).ara.insM2).toFixed(0));
  // Kalite etkisi bilinçli kaldırıldı (segment = yalnız malzeme seçimi): eski modelle uyum yalnız A (Standart) segmentinde aranır; B/A+/karma sapması beklenir
  const L = karsilastir(C).filter(x => x.ad.startsWith('A|')), m = k => enBuyuk(L, k);
  // Taban/fark ve kat sönümü kalktıktan sonra (referanstan bağımsız model) bilinçli sapma sınıfı: seçim×kat/blok kombinasyonları, B/A+ ve 'yok' seçenekleri (negatif fark yerine 0 ₺); A paketi referansta birebirdir
  dogru('geçiş öncesi modelle uyum (331 senaryo): ins ≤ %1,5 (referans dışı kombinasyonlarda bilinçli sapma)', Math.abs(m('ins').ins) <= 0.015, (m('ins').ins * 100).toFixed(3) + '% ' + m('ins').ad);
  dogru('geçiş öncesi modelle uyum: mek ≤ %1,5, elk ≤ %0,5', Math.abs(m('mek').mek) <= 0.015 && Math.abs(m('elk').elk) <= 0.005);
  dogru('geçiş öncesi modelle uyum: toplam ≤ %1,5, adam-gün ≤ %0,5, süre ±0 ay', Math.abs(m('toplam').toplam) <= 0.015 && Math.abs(m('adamgun').adamgun) <= 0.005 && L.every(x => x.ay === 0), (m('toplam').toplam * 100).toFixed(3) + '%');
  dogru('geçiş: Σ kırılım = inşaat bedeli (tüm senaryolar)', L.every(x => Math.abs(x.kirTop) < 1e-3));
}

// 4e) MALZEMELER: her seçenek birim fiyatlı; referans/taban yok; fiyat, çarpan ve sürücü tek kaynaktan izlenir; form etiketi birim fiyat gösterir
{
  const C = set.katsayilar, M = C.malzeme, rt = calc(gT, C);
  const eksik = [];
  for (const [gid, m] of Object.entries(M)) {
    const alan = SEC[m.alan || gid];
    if (!alan) { eksik.push(gid + ': form alanı yok'); continue; }
    for (const s of alan.sec) if (!(typeof m.fiyat[s.k] === 'number' && m.fiyat[s.k] >= 0)) eksik.push(gid + '.' + s.k);
    if (!['alan', 'daire'].includes(m.surucu) || !(m.miktar > 0) || !m.birim || !m.not || typeof m.isc !== 'number') eksik.push(gid + ': surucu/miktar/birim/not/isc');
    if ('ref' in m || 'tur' in m) eksik.push(gid + ': taban/fark alanı kalmış');
  }
  dogru('malzeme: her seçeneğin birim fiyatı var; sürücü, miktar, birim, not, isc tanımlı; taban/fark yok', eksik.length === 0, eksik.join());
  const C5 = JSON.parse(JSON.stringify(C)); C5.malzeme.cephe.fiyat.mantolama *= 1.1;
  dogru('malzeme: seçili cephe fiyatı +%10 → cephe kalemi tam bedeli +%10', yakin(kalemBedeli(C5, C5.kalem.cephe), kalemBedeli(C, C.kalem.cephe) * 1.1, 1e-9) && calc(gT, C5).ara.insM2 > rt.ara.insM2);
  const gC = { ...gT, sec: { cephe: 'cam' } }, C6 = JSON.parse(JSON.stringify(C)); C6.malzeme.cephe.fiyat.cam *= 1.2;
  dogru('malzeme: seçilen (cam) malzemenin fiyatı +%20 → toplam izler; seçilmeyen fiyat sonucu etkilemez', calc(gC, C6).ara.insM2 > calc(gC, C).ara.insM2 && calc(gT, C6).ara.insM2 === rt.ara.insM2);
  const C7 = JSON.parse(JSON.stringify(C)); C7.malzeme.cephe.miktar *= 2;
  dogru('malzeme: kullanım çarpanı ×2 → cephe kalemi tam bedeli ×2', yakin(kalemBedeli(C7, C7.kalem.cephe), 2 * kalemBedeli(C, C.kalem.cephe), 1e-9));
  const sirali = (g, anahtarlar) => anahtarlar.every((k, i) => i === 0 || M[g].fiyat[anahtarlar[i - 1]] <= M[g].fiyat[k]);
  dogru('malzeme: fiyat sıralaması makul (cephe, parke, klima, iksa, kapı-dolap)', sirali('cephe', ['boya', 'mantolama', 'seramik', 'prekast', 'cam']) && sirali('parke', ['laminat', 'salon', 'lamine', 'masif']) && sirali('klima', ['yok', 'bir', 'iki']) && sirali('iksa', ['radye', 'mini', 'fore', 'kuyu', 'ankrajli']) && sirali('kapidolap', ['mdf', 'lake', 'lakeluks']));
  dogru('malzeme: form etiketi birim fiyat gösterir (×oran değil)', secimMetni(C, 'cephe', 'mantolama').includes('₺/m² cephe') && !secimMetni(C, 'cephe', 'mantolama').includes('×') && secimMetni(C, 'islak', 'orta').includes('₺/adet') && secimMetni(C, 'panjur', 'yok') === '', secimMetni(C, 'cephe', 'mantolama') + secimMetni(C, 'klima', 'iki'));
  dogru('malzeme: eski secim bloğu, ref.iksa/ref.demir, kat.opsiyonOrani kalktı; malzeme kalemlerinde poz/miktar yok', !('secim' in C) && !('iksa' in C.ref) && !('demir' in C.ref) && !('opsiyonOrani' in C.kat) && Object.values(C.kalem).filter(k => k.malzeme).every(k => k.malzeme in M && !('poz' in k) && !('miktar' in k) && !('ilave' in k) && k.kat !== 'opsiyon'));
  // sürücü: daire sayısı tek kaynak
  const gD = { ...gT, malik: 50 }, rd = calc(gD, C);
  const daireGrup = Object.keys(M).filter(g => M[g].surucu === 'daire'), kb = (rr, id) => rr.kalemler.find(x => x.id === id).bedelM2;
  dogru('sürücü: daire sayısı ×2 (25 → 50) → daire başı malzeme kalemleri ×2, alan sürücülüler aynı', yakin(kb(rd, 'islak'), 2 * kb(rt, 'islak'), 1e-9) && yakin(kb(rd, 'asansor'), 2 * kb(rt, 'asansor'), 1e-9) && yakin(kb(rd, 'cephe'), kb(rt, 'cephe'), 1e-9), daireGrup.join());
  dogru('sürücü: daire sayısı otomatik = alan ÷ dis.malikM2 (yuvarlanmaz); malzemeMiktari ıslak hacim 2 adet/daire', yakin(rt.ara.daireSay, 3000 / C.dis.malikM2, 1e-12) && yakin(malzemeMiktari(C, 'islak', 3000, null), 2 * 25 / 3000, 1e-9) && yakin(calc({ ...gT, alan: 3100 }, C).ara.daireSay, 3100 / C.dis.malikM2, 1e-12));
  dogru('kalemler çıktısı: Σ tl = imalat − peyzaj; her kalem fiyat × miktar × (1 + isc)', Math.abs(rt.kalemler.reduce((x, k) => x + k.tl, 0) - (rt.imalat - rt.peyzaj)) < 1e-3 && rt.kalemler.every(k => k.fiyat * k.miktar <= k.bedelM2 + 1e-9) && Math.abs(rt.kalemler.reduce((x, k) => x + k.pay, 0) - (rt.imalat - rt.peyzaj) / rt.imalat) < 1e-9);
  dogru('demir: miktar beton m³/m² × kg/m³ ÷ 1000 × fire; formdaki kg/m³ ölçekler', yakin(rt.kalemler.find(k => k.id === 'demir').miktar, C.malzeme.beton.miktar * C.kalem.demir.demirKg / 1000 * C.kalem.demir.fire, 1e-12) && yakin(calc({ ...gT, demir: 2 * C.kalem.demir.demirKg }, C).kalemler.find(k => k.id === 'demir').miktar, 2 * rt.kalemler.find(k => k.id === 'demir').miktar, 1e-12));
  const ag = calc({ ...gT, sec: { cephe: 'cam' } }, C).adamgun.top - rt.adamgun.top;
  dogru('adam-gün: seçilen malzemenin adam-gün/birim değeri toplama girer (cephe cam > mantolama)', ag > 0 && yakin(ag, 3000 * C.malzeme.cephe.miktar * (C.malzeme.cephe.ag.cam - C.malzeme.cephe.ag.mantolama), 1e-9), ag.toFixed(1));
}

// 4c) bilgi rozeti metinleri: boş değil, en çok 50 karakter; kartlarda kullanılan her id kayıtlı
{
  const kotu = Object.entries(BILGI).filter(([, m]) => !m || m.length > BILGI_MAX);
  const kullanilan = [...fs.readFileSync(new URL('../src/ui/Grafikler.jsx', import.meta.url), 'utf8').matchAll(/<Bilgi id="([^"]+)"/g)].map(m => m[1]);
  dogru('bilgi rozeti: metinler 1–50 karakter, kullanılan id kayıtlı', kotu.length === 0 && kullanilan.every(i => i in BILGI), kotu.map(([i]) => i).join(','));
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
  const e = etiketle(p, set.katsayilar);
  if (!(!!e && (e[2] !== 'varsayim' || (e[3].length >= 1 && e[3].length <= 50)))) { etiketHata++; console.log('HATA', 'etiket/etki:', p, e ? '(' + (e[3] || '').length + ' kr)' : 'etiket yok'); }
}
dogru('etiketler', etiketHata === 0);
{ // bölge çarpanı katsayı setinden: bolge.ankara değişince Ankara'lı toplam orantılı değişir, İstanbul'unki değişmez
  const Cb = JSON.parse(JSON.stringify(set.katsayilar)); Cb.bolge.ankara = 0.49;
  const fa = { ...varsayilanForm(set.katsayilar), bolge: 'ankara' }, fi = { ...varsayilanForm(set.katsayilar), bolge: 'istanbul' };
  const ts = (F, C) => calc(girdiyeCevir(F, 'pro', C), C).imalat;
  dogru('bölge çarpanı katsayıdan: bolge.ankara 0,98 → 0,49 imalatı yarılar, İstanbul değişmez', yakin(ts(fa, Cb) / ts(fa, set.katsayilar), 0.5, 1e-9) && yakin(ts(fi, Cb), ts(fi, set.katsayilar), 1e-12));
}
const bolumsuz = yaprak(set.katsayilar).filter(p => bolumOf(p, set.katsayilar)[1] === 'Diğer');
dogru('katsayı paneli: her yaprak bir bölümde (Diğer yok)', bolumsuz.length === 0, bolumsuz.join());
const gizli = yaprak(set.katsayilar).filter(gizliYaprak), gorunen = yaprak(set.katsayilar).filter(p => !gizliYaprak(p));
dogru('katsayı paneli: poz fiyat, kalem miktar/isc, malzeme fiyat/miktar/isc/ag görünür; yapısal alanlar gizli', gorunen.includes('poz.P-02.fiyat') && gorunen.includes('poz.P-18.fiyat') && gorunen.includes('kalem.demir.demirKg') && gorunen.includes('kalem.hafriyat.isc') && gizli.includes('kalem.beton.malzeme') && gizli.includes('poz.P-02.ad') && gorunen.includes('malzeme.cephe.miktar') && gorunen.includes('malzeme.beton.isc') && gorunen.includes('malzeme.cephe.ag.cam') && gorunen.includes('malzeme.cephe.fiyat.cam') && gizli.includes('malzeme.cephe.birim') && gizli.includes('malzeme.cephe.surucu') && gizli.includes('malzeme.iksa.agKatsiz'), gizli.length + ' gizli / ' + gorunen.length + ' görünür');
console.log(hata ? 'HATALAR VAR' : 'TAMAM');
process.exit(hata ? 1 : 0);
