/* FAZ 1 — canlı veriden (faz0/canli-veri.json) yeni katsayı setinin BAŞLANGIÇ değerlerini çıkarır (kapalı biçimli hesaplar; ince ayar uydur.mjs ile).
 *   node test/kalibrasyon/faz1/baslangic.mjs > src/katsayi/setler/varsayilan.json
 * Varsayım: tablo/çarpanlar yalnız "taban" (3000 m², 5 kat, 1 blok, kat yük. 2,9, İstanbul, A paketi, 1 bitişik, otopark var, normal hız) etrafındaki süpürmelerden okunur. */
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const ham = JSON.parse(fs.readFileSync(new URL('../faz0/canli-veri.json', import.meta.url), 'utf8')).sonuc.filter(x => x.cikti);
const by = Object.fromEntries(ham.map(x => [x.ad, x]));
const D = (ad, k) => by[ad].cikti.disiplin[k] / by[ad].girdi.alan / (by[ad].girdi.bolge || 1);   // ₺/m², bölgesiz
const AG = (ad, k) => by[ad].cikti.adamgun[k] / by[ad].girdi.alan;
const r = (x, n = 6) => +x.toPrecision(n);
const T = 'taban', insT = D(T, 'ins'), mekT = D(T, 'mek'), elkT = D(T, 'elk');

// ---- ortak birim çarpanı (ilave/iksa/fiyat farkları): nominal ₺ → ₺/m² (taban)
const U0 = (D('panjur=350', 'ins') - insT) / 350;
const iksa0 = 450, I0 = U0 * iksa0, S0 = insT - I0;   // S0: iksa hariç yapı birimi (₺/m²)

// ---- alan ölçeği: ins ₺/m² = a + b·ln(alan) (500–tavan); tavan üstü sabit; 500 altı tablo
const dogru = ham.filter(x => /^alan=\d+$/.test(x.ad) && x.girdi.alan >= 600 && x.girdi.alan <= 18000).map(x => [Math.log(x.girdi.alan), D(x.ad, 'ins')]);
const n = dogru.length, mx = dogru.reduce((s, p) => s + p[0], 0) / n, my = dogru.reduce((s, p) => s + p[1], 0) / n;
const b = dogru.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / dogru.reduce((s, p) => s + (p[0] - mx) ** 2, 0), a = my - b * mx;
const kucuk = [100, 150, 200, 250, 300, 350, 400, 450];
const tavan = Math.exp((D('alan=20000', 'ins') - a) / b);

// ---- kat tablosu: ins ₺/m² oranı (kat 5 = 1); ölçülmeyen katlar doğrusal ara değer
const katOlcum = {}; for (let k = 1; k <= 40; k++) { const ad = k === 5 ? T : 'kat=' + k; if (by[ad]) katOlcum[k] = D(ad, 'ins') / insT; }
const katTablo = []; for (let k = 1; k <= 40; k++) {
  if (katOlcum[k] != null) { katTablo.push(katOlcum[k]); continue; }
  let lo = k - 1; while (katOlcum[lo] == null) lo--; let hi = k + 1; while (katOlcum[hi] == null) hi++;
  katTablo.push(katOlcum[lo] + (katOlcum[hi] - katOlcum[lo]) * (k - lo) / (hi - lo));
}
// ek kalem (ilave/iksa) kat çarpanı: panjur farkından; yapı oranı ile bağı = opsiyonOrani
const orn = [1, 2, 3, 4, 8, 15, 20, 30, 40].map(k => { const fku = ((D(`panjur=350@kat${k}`, 'ins') - D(`kat=${k}`, 'ins')) / 350) / U0; return (katOlcum[k] - 1) / (fku - 1); });
const opsiyonOrani = orn.reduce((s, x) => s + x, 0) / orn.length;

// ---- blok, kat yüksekliği, nizam, hız, otopark
const bi = [2, 3, 4, 6].map(k => (D(`bina=${k}@8000`, 'ins') / D('bina=1@8000', 'ins') - 1) / (k - 1));
const binaArtis = bi.reduce((s, x) => s + x, 0) / bi.length;
const katyEtki = [2.4, 2.6, 2.8, 3, 3.2, 3.5, 4, 4.5].map(h => (D('katy=' + h, 'ins') / insT - 1) / (h - 2.9)).reduce((s, x) => s + x, 0) / 8;
const nizam = Object.fromEntries(['ayrik', 'kose', 'b2'].map(z => [z, D('niz=' + z, 'ins') / insT])); nizam.b1 = 1;
const hizM = { hizli: D('hiz=hizli', 'ins') / insT, normal: 1, yavas: D('hiz=yavas', 'ins') / insT };
const otpYok = D('otp=yok', 'ins') / S0;

// ---- seçenek birim fiyatları (taban, ₺/m² / birim); mek ve elk ayrı
const birim = (ad, o, k = 'ins') => (D(ad, k) - D(T, k)) / (o - 1);
const secIns = { cephe: birim('cephe=2', 2), dograma: birim('dograma=0.73', .73), korkuluk: birim('korkuluk=0.55', .55), parke: birim('parke=3', 3), islak: birim('islak=1.4', 1.4), cati: birim('cati=1.5', 1.5), beton: birim('beton=1.1', 1.1) };
const secMek = { islak: birim('islak=1.4', 1.4, 'mek'), asansor: birim('asansor=1.4', 1.4, 'mek') };

// ---- fiyat override'ları (nominal m³/m²; varsayılan fiyatlar sıfır-farkı noktasından)
const im = ad => by[ad].cikti.imalat / by[ad].girdi.alan, egim = (a1, a0, d) => (im(a1) - im(a0)) / d;
const eb = egim('fbeton=6000', 'fbeton=3000', 3000), ed = egim('fdemir=40000', 'fdemir=20000', 20000), eh = egim('fhafriyat=1500', 'fhafriyat=300', 1200);
const fbeton0 = 3000 - (im('fbeton=3000') - im(T)) / eb, fdemir0 = 20000 - (im('fdemir=20000') - im(T)) / ed, fhaf0 = 300 - (im('fhafriyat=300') - im(T)) / eh;
const betonM3 = eb / U0, hafriyatM3 = eh / U0, demirM3 = ed / U0 / 116 * 1000;   // demir: ed = U0·demirM3·116/1000

// ---- segmentler: taban noktasında (3000 m², 5 kat) disiplin oranlarından
const segAd = { E: 'seg=E', B: 'seg=B', A: T, Aplus: 'seg=Aplus' };
const ilaveIns = { E: -300, B: -300, A: 0, Aplus: 350 + 600 + 150 + 450 }, ilaveElk = { E: 0, B: 0, A: 0, Aplus: 250 };
const optS = { E: { cephe: .9, dograma: .73, korkuluk: .55, islak: .8 }, B: { dograma: .73, korkuluk: .55, islak: .8 }, A: {}, Aplus: { cephe: 1.7, parke: 2, islak: 1.4, beton: 1.05 } };
const optM = { E: { islak: .8, asansor: .7 }, B: { islak: .8, asansor: .7 }, A: {}, Aplus: { islak: 1.4, asansor: 1.4 } };
const klima = { E: -90, B: -90, A: 0, Aplus: 90 };
const seg = {};
for (const s of ['E', 'B', 'A', 'Aplus']) {
  const ad = segAd[s], z = (D(ad, 'elk') - U0 * ilaveElk[s]) / elkT;   // elk'te seçenek yok → Z doğrudan
  const insOpt = Object.entries(optS[s]).reduce((t, [k, o]) => t + secIns[k] * (o - 1), 0), mekOpt = Object.entries(optM[s]).reduce((t, [k, o]) => t + secMek[k] * (o - 1), 0);
  const mIns = (D(ad, 'ins') - z * insOpt - U0 * (ilaveIns[s] + iksa0)) / S0, mMek = (D(ad, 'mek') - z * mekOpt - U0 * klima[s]) / mekT;
  const agI = AG(ad, 'ins'), agM = AG(ad, 'mek'), agE = AG(ad, 'elk');
  seg[s] = { ins: r(mIns), mek: r(mMek), elk: r(z), z: r(z), ay: by[ad].cikti.ay - by[T].cikti.ay, agIns: r(agI / 1.6875), agMek: r(agM / .2375), agElk: r(agE / .225) };
}

const eski = JSON.parse(execSync('git show HEAD:src/katsayi/setler/varsayilan.json', { cwd: new URL('../../..', import.meta.url), encoding: 'utf8' }));   // prof/insKir/odeme/dis eski sette (git HEAD) kalır
const yeni = {
  format: 'maliyet-katsayi-seti/2', ad: 'Varsayılan (canlı siteye kalibre)', varyasyon: 'Temel', yer: 'İstanbul (referans)', donem: '2026 Aralık', yonetmelik: 'Belirtilmedi', yazar: 'Faz 1 — canlı sitenin 366 senaryosundan çıkarıldı',
  tarih: '2026-12-09', aciklama: 'Canlı araç (retacon.com.tr/insaatmaliyet) ile 366 senaryoda ölçülen desenlerden kurulmuş katsayılar. Taban: 3000 m², 5 kat, 1 blok, kat yük. 2,9 m, İstanbul, A paketi.',
  katsayilar: {
    ref: { alan: 3000, kat: 5, katy: 2.9, bina: 1, iksa: iksa0, demir: 116 },
    taban: { ins: r(S0), mek: r(mekT), elk: r(elkT) },
    olcek: { a: r(a), b: r(b), tavan: r(tavan), kucukAlan: kucuk, kucukDeger: kucuk.map(k => r(D('alan=' + k, 'ins'))) },
    kat: { tablo: katTablo.map(x => r(x)), opsiyonOrani: r(opsiyonOrani) },
    bina: { artis: r(binaArtis), tavan: 6 },
    katy: { etki: r(katyEtki) },
    nizam: Object.fromEntries(['ayrik', 'kose', 'b1', 'b2'].map(k => [k, r(nizam[k])])),
    hiz: { hizli: { maliyet: r(hizM.hizli), sure: 0.81 }, normal: { maliyet: 1, sure: 1 }, yavas: { maliyet: r(hizM.yavas), sure: 1.19 } },
    otp: { yokCarpan: r(otpYok), yokAy: -2 },
    seg, secenek: { ins: Object.fromEntries(Object.entries(secIns).map(([k, v]) => [k, r(v)])), mek: Object.fromEntries(Object.entries(secMek).map(([k, v]) => [k, r(v)])) },
    ilaveCarpan: r(U0),
    fiyat: { beton0: r(fbeton0), demir0: r(fdemir0), hafriyat0: r(fhaf0), betonM3: r(betonM3), demirM3: r(demirM3), hafriyatM3: r(hafriyatM3) },
    peyzaj: { kur: by[T].cikti.kur },
    nondaireCarpan: 0.5,
    sure: { a: -18.6, b: 4.34, bina: 0.026, kat: 0.0245, katTavan: 22.5, min: 6, max: 60 },
    ag: { ins: 1.6875, mek: 0.2375, elk: 0.225, katOrani: 0.7, cephe: 0.10125, parke: 0.03375, islak: 0.10125, beton: 0.50625, demirKg: 0.002619, iksa: 0.000135, mekIslak: 0.011875, mekAsansor: 0.019 },
    isGunuAy: 24, ggKdvDisi: 0.65, prof: eski.katsayilar.prof, insKir: eski.katsayilar.insKir, ver: 'v4-canli-faz1', odeme: eski.katsayilar.odeme, dis: eski.katsayilar.dis
  }
};
process.stdout.write(JSON.stringify(yeni, null, 2) + '\n');
console.error('U0', U0, 'S0', S0, 'a', a, 'b', b, 'tavan', tavan, 'opsiyonOrani', opsiyonOrani, 'binaArtis', binaArtis, 'katyEtki', katyEtki, 'otpYok', otpYok);
console.error('seg', JSON.stringify(seg), '\nfiyat', JSON.stringify({ fbeton0, fdemir0, fhaf0, betonM3, demirM3, hafriyatM3 }));
