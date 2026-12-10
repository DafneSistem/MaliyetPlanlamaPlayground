/* TEK SEFERLİK tohumlama: eski çarpan tabanlı katsayı setini (taban, secenek, seg, ilaveCarpan, fiyat, insKir*) poz tabanlı
 * bloklara (poz, kalem, secim, segment, kirilim) çevirir; varsayılanlar bugünkü değerlerden geri hesapla türetilir.
 * Segment kalite oranları test/referans-eski.json'daki taban senaryolarından kalibre edilir. YENİDEN ÇALIŞTIRMAYIN:
 * varsayilan.json artık poz tabanlıdır; bu betik eski biçimi bekler. */
import fs from 'node:fs';
import { calc } from '../src/hesap/model.js';

const yol = new URL('../src/katsayi/setler/varsayilan.json', import.meta.url);
const set = JSON.parse(fs.readFileSync(yol, 'utf8')), C = set.katsayilar;
if (!C.taban) throw new Error('varsayilan.json zaten poz tabanlı; tohumlama yapıldı.');
const ref = JSON.parse(fs.readFileSync(new URL('./referans-eski.json', import.meta.url), 'utf8'));
const U = C.ilaveCarpan, ek = U - 1, F = C.fiyat, yuv = (x, n = 4) => +x.toFixed(n);

// ---- pozlar ----
const poz = {
  'P-01': { ad: 'Hazır beton C30', birim: 'm³', tur: 'birim', fiyat: F.beton0 },
  'P-02': { ad: 'İnşaat demiri (işlenmiş)', birim: 'ton', tur: 'birim', fiyat: F.demir0 },
  'P-03': { ad: 'Yerinde işçilik-makine-fire eki (malzeme bedeline)', tur: 'ek', oran: yuv(ek, 6) },
  'P-04': { ad: 'Hafriyat', birim: 'm³', tur: 'birim', fiyat: F.hafriyat0 }
};
const yer = (id, ad, fiyat) => { poz[id] = { ad, birim: 'm² inşaat alanı', tur: 'birim', fiyat: yuv(fiyat, 3) }; return id; };

// ---- kalemler ----
const kalem = {};
const normal = (id, ad, grup, dis, p, miktar, o = {}) => { kalem[id] = { ad, grup, dis, kat: dis === 'ins' ? 'tam' : 'yok', poz: p, miktar, ...o }; };
const ilave = (id, ad, grup, dis, il, o = {}) => { kalem[id] = { ad, grup, dis, kat: dis === 'ins' ? 'opsiyon' : 'yok', ilave: il, ek: 'P-03', ...o }; };
const hafriyatB = poz['P-04'].fiyat * F.hafriyatM3 * U;
const otoparkTop = (1 - C.otp.yokCarpan) * C.taban.ins;          // "otopark yok" yapıdan bu kadar düşürüyordu
// Kaba Yapı (0)
normal('beton', 'Beton (hazır, yerinde)', 0, 'ins', 'P-01', F.betonM3, { ek: 'P-03', secim: 'beton', ov: 'fbeton' });
normal('demir', 'Demir / donatı', 0, 'ins', 'P-02', yuv(F.demirM3 * C.ref.demir / 1000, 7), { ek: 'P-03', ov: 'fdemir', olcek: 'demir' });
normal('hafriyat', 'Hafriyat', 0, 'ins', 'P-04', F.hafriyatM3, { ek: 'P-03', ov: 'fhafriyat', otopark: true });
normal('bodrum', 'Bodrum/otopark ek işleri (rampa, yalıtım, drenaj)', 0, 'ins', yer('P-10', 'Bodrum/otopark ek işleri', otoparkTop - hafriyatB), 1, { otopark: true, kalite: true });
normal('temelYal', 'Temel/radye su yalıtımı', 0, 'ins', yer('P-11', 'Temel/radye su yalıtımı', 700), 1, { kalite: true });
// 'santiye' en sonda hesaplanır (taban toplamını tutturur)
ilave('iksa', 'İksa / temel', 0, 'ins', 'iksa', { otopark: true });
// Kaba İnce (1)
normal('cati', 'Çatı', 1, 'ins', yer('P-12', 'Çatı', C.secenek.ins.cati), 1, { secim: 'cati' });
normal('duvar', 'Duvar örgüsü', 1, 'ins', yer('P-13', 'Duvar örgüsü (tuğla/gazbeton)', 1300), 1, { kalite: true });
normal('siva', 'Sıva (iç + dış)', 1, 'ins', yer('P-14', 'Sıva (iç + dış)', 900), 1, { kalite: true });
normal('yalitim', 'Isı-ses yalıtımı ve şap', 1, 'ins', yer('P-15', 'Isı-ses yalıtımı ve şap', 719), 1, { kalite: true });
// İnce Yapı (2)
normal('parke', 'Parke', 2, 'ins', yer('P-16', 'Parke', C.secenek.ins.parke), 1, { secim: 'parke' });
normal('islak', 'Islak hacim (inşaat)', 2, 'ins', yer('P-17', 'Islak hacim (inşaat)', C.secenek.ins.islak), 1, { secim: 'islak' });
normal('seramik', 'Seramik / zemin kaplama', 2, 'ins', yer('P-18', 'Seramik / zemin kaplama', 1600), 1, { kalite: true });
normal('boya', 'Boya-badana', 2, 'ins', yer('P-19', 'Boya-badana', 1100), 1, { kalite: true });
normal('icKapi', 'İç kapı ve dolap', 2, 'ins', yer('P-20', 'İç kapı ve dolap', 1350), 1, { kalite: true });
normal('mutfak', 'Mutfak', 2, 'ins', yer('P-21', 'Mutfak', 900), 1, { kalite: true });
normal('digerInce', 'Diğer ince işler', 2, 'ins', yer('P-22', 'Diğer ince işler', 1064), 1, { kalite: true });
// Cephe & Doğrama (3)
normal('cephe', 'Cephe', 3, 'ins', yer('P-23', 'Cephe', C.secenek.ins.cephe), 1, { secim: 'cephe' });
normal('dograma', 'Doğrama', 3, 'ins', yer('P-24', 'Doğrama', C.secenek.ins.dograma), 1, { secim: 'dograma' });
normal('korkuluk', 'Korkuluk', 3, 'ins', yer('P-25', 'Korkuluk', C.secenek.ins.korkuluk), 1, { secim: 'korkuluk' });
// inşaat ilaveleri (ince yapı 2: ankastre, tezgah, kapı-dolap farkı, asma tavan; cephe 3: panjur)
ilave('i_panjur', 'Motorlu panjur', 3, 'ins', 'panjur'); ilave('i_ankastre', 'Ankastre', 2, 'ins', 'ankastre'); ilave('i_tezgah', 'Mutfak tezgâhı', 2, 'ins', 'tezgah');
ilave('i_kapidolap', 'Kapı & dolap farkı', 2, 'ins', 'kapidolap'); ilave('i_asmatavan', 'Asma tavan', 2, 'ins', 'asmatavan');
// Mekanik
normal('mekIslak', 'Islak hacim tesisatı', 2, 'mek', yer('P-30', 'Islak hacim tesisatı', C.secenek.mek.islak), 1, { secim: 'islak' });
normal('asansor', 'Asansör', 2, 'mek', yer('P-31', 'Asansör', C.secenek.mek.asansor), 1, { secim: 'asansor' });
normal('sihhi', 'Sıhhi tesisat', 2, 'mek', yer('P-32', 'Sıhhi tesisat', 700), 1, { kalite: true });
normal('isitma', 'Isıtma ve doğalgaz', 2, 'mek', yer('P-33', 'Isıtma ve doğalgaz', 650), 1, { kalite: true });
normal('yangin', 'Yangın tesisatı', 2, 'mek', yer('P-34', 'Yangın tesisatı', 350), 1, { kalite: true });
normal('havalandirma', 'Havalandırma / baca', 2, 'mek', yer('P-35', 'Havalandırma / baca', C.taban.mek - C.secenek.mek.islak - C.secenek.mek.asansor - 1700), 1, { kalite: true });
ilave('i_klima', 'Klima', 2, 'mek', 'klima');
// Elektrik
normal('kablo', 'Kablo, pano, ana dağıtım', 2, 'elk', yer('P-40', 'Kablo, pano, ana dağıtım', 650), 1, { kalite: true });
normal('aydinlatma', 'Aydınlatma, priz, anahtar', 2, 'elk', yer('P-41', 'Aydınlatma, priz, anahtar', 550), 1, { kalite: true });
normal('zayif', 'Zayıf akım (TV, data, diyafon)', 2, 'elk', yer('P-42', 'Zayıf akım (TV, data, diyafon)', 350), 1, { kalite: true });
normal('topraklama', 'Topraklama ve paratoner', 2, 'elk', yer('P-43', 'Topraklama ve paratoner', 150), 1, { kalite: true });
normal('digerElk', 'Diğer elektrik', 2, 'elk', yer('P-44', 'Diğer elektrik', C.taban.elk - 1700), 1, { kalite: true });
ilave('i_akilli', 'Akıllı ev', 2, 'elk', 'akilli'); ilave('i_ges', 'GES (güneş enerjisi)', 2, 'elk', 'ges', { ges: true });

// 'santiye': ins taban toplamını (taban.ins) tutturan kalan
const topIns = Object.values(kalem).filter(k => k.dis === 'ins' && !k.ilave).reduce((t, k) => t + poz[k.poz].fiyat * k.miktar * (k.ek ? U : 1), 0);
const kalan = C.taban.ins - topIns;
normal('santiye', 'Şantiye tesisi, vinç, iskele (ek dışı)', 0, 'ins', yer('P-26', 'Şantiye tesisi, vinç, iskele', kalan), 1, {});
const sirali = {}; for (const id of ['beton', 'demir', 'hafriyat', 'bodrum', 'temelYal', 'santiye', 'iksa', ...Object.keys(kalem).filter(i => !['beton', 'demir', 'hafriyat', 'bodrum', 'temelYal', 'santiye', 'iksa'].includes(i))]) sirali[id] = kalem[id];

// ---- seçimler (alternatif değerleri; oranlar = eski seçenek çarpanları, ₺ olanlar eski nominal ₺/m²) ----
const secim = {
  cephe: { boya: .9, mantolama: 1, seramik: 1.15, prekast: 1.7, cam: 2 }, dograma: { pvc: .73, aluminyum: 1 }, korkuluk: { metal: .55, cam: 1 },
  parke: { laminat: 1, salon: 1.3, lamine: 2, masif: 3 }, islak: { ekonomik: .8, orta: 1, luks: 1.4 }, cati: { teras: 1, kiremit: 1.3, kenet: 1.5 },
  asansor: { yerli: .7, kaliteli: 1, ithal: 1.4 }, beton: { c30: 1, c35: 1.05, c40: 1.1 },
  iksa: { radye: 0, mini: 450, fore: 750, kuyu: 1100, ankrajli: 1500 },
  panjur: { yok: 0, var: 350 }, kapidolap: { lake: 0, mdf: -150 }, tezgah: { standart: 0, porselen: 150 }, asmatavan: { yok: -150, standart: 0, tum: 450 },
  klima: { yok: -90, bir: 0, iki: 90 }, ankastre: { yok: 0, temel: 250, tam: 600 }, akilli: { yok: 0, var: 250 }, ges: { yok: 0, var: 200 }
};
const A_SEC = { cephe: 'mantolama', dograma: 'aluminyum', korkuluk: 'cam', parke: 'laminat', islak: 'orta', cati: 'teras', asansor: 'kaliteli', beton: 'c30', panjur: 'yok', kapidolap: 'lake', tezgah: 'standart', asmatavan: 'standart', klima: 'bir', ankastre: 'yok', akilli: 'yok', ges: 'yok' };
const segSec = {
  E: { ...A_SEC, cephe: 'boya', dograma: 'pvc', korkuluk: 'metal', islak: 'ekonomik', asansor: 'yerli', kapidolap: 'mdf', asmatavan: 'yok', klima: 'yok' },
  A: { ...A_SEC },
  Aplus: { ...A_SEC, cephe: 'prekast', parke: 'lamine', islak: 'luks', asansor: 'ithal', beton: 'c35', panjur: 'var', tezgah: 'porselen', asmatavan: 'tum', klima: 'iki', ankastre: 'tam', akilli: 'var' }
};
segSec.B = { ...segSec.E, cephe: 'mantolama' };
const segAd = { E: 'En Ekonomik', B: 'Ekonomik+', A: 'Standart', Aplus: 'A+ Lüks' };
const segment = {};
for (const s of ['E', 'B', 'A', 'Aplus']) {
  const o = C.seg[s];
  segment[s] = { ad: segAd[s], secimler: segSec[s], kalite: { ins: 1, mek: 1, elk: 1 }, ay: o.ay, agIns: o.agIns, agMek: o.agMek, agElk: o.agElk };
}

// ---- yeni set ----
const yeni = { ...C };
for (const k of ['taban', 'secenek', 'seg', 'ilaveCarpan', 'fiyat', 'insKir', 'insKirEsle']) delete yeni[k];
delete yeni.otp.yokCarpan;
Object.assign(yeni, { poz, kalem: sirali, secim, segment, kirilim: { gruplar: C.insKir.map(([ad]) => ad), peyzaj: C.insKirEsle.peyzaj } });
yeni.ver = 'v5-poz';

// ---- segment kalite kalibrasyonu: taban senaryosunda eski model çıktısına denk getir (doğrusal) ----
const form = { alan: 3000, bolge: 1, niz: 'b1', otp: 'var', hiz: 'normal', kat: 5, bina: 1, arsa: 0, katy: 2.9, nondaire: 0, demir: 116, iksa: 450, gg: 11, kdv: 20, peyzaj: 70 };
const degerler = s => { const g = { ...form, seg: s }; for (const [k, v] of Object.entries(segSec[s])) g[k] = secim[k][v]; return g; };
for (const s of ['E', 'B', 'A', 'Aplus']) {
  const r0 = ref.find(x => x.ad === `${s}|3000|k5|b1|var`);
  const g = degerler(s), cal = calc(g, { ...yeni, segment }), top = { ins: 0, mek: 0, elk: 0 };
  for (const k of Object.values(sirali)) if (k.kalite) top[k.dis] += poz[k.poz].fiyat * k.miktar * (k.ek ? U : 1);
  for (const d of ['ins', 'mek', 'elk']) segment[s].kalite[d] = yuv(1 + (r0[d] - cal.ara[d + 'M2']) / top[d], 5);
}
set.format = 'maliyet-katsayi-seti/2'; set.katsayilar = yeni;
fs.writeFileSync(yol, JSON.stringify(set, null, 2) + '\n');
console.log('poz', Object.keys(poz).length, 'kalem', Object.keys(sirali).length, 'kalite', JSON.stringify(Object.fromEntries(Object.entries(segment).map(([s, v]) => [s, v.kalite]))));
