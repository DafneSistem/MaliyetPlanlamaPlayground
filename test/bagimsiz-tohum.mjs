/* TEK SEFERLİK tohum betiği — YENİDEN ÇALIŞTIRMAYIN (varsayilan.json artık yeni yapıdadır; bu betik eski yapıyı okur).
 * Referansa bağlı eski yapıdan (taban/fark malzeme, ortak P-03 eki, küresel kalite oranı, ref.demir, adam-gün oranları) referanstan bağımsız yapıyı
 * geri hesapla ile üretir; sonuç referans koşulunda aynı kalır:
 *   malzeme.<grup> = { surucu, miktar (birim/sürücü), isc, ag:{seçenek}, fiyat:{seçenek} }  (tur/ref yok)
 *   fark gruplarının "gömülü taban payı" poz kalemlerinden ayrılıp malzemenin kendi tam bedeline taşınır
 *   kalite işaretli pozlar → poz.<id>.kademe {B, A, Aplus}; segment.*.kalite kalkar (B/A+ toplamı referansta eski sonuca kalibre edilir)
 *   adam-gün: seçenek başına ag/birim; segment agIns/agMek/agElk mutlak (paket dışı işler)
 * Kullanım: node test/bagimsiz-tohum.mjs <eski varsayilan.json> <eski referans özeti once.json> <çıktı varsayilan.json> */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const [, , GIRIS, HEDEF, CIKTI] = process.argv;
const set = JSON.parse(fs.readFileSync(GIRIS, 'utf8')), C = set.katsayilar, hedef = JSON.parse(fs.readFileSync(HEDEF, 'utf8'));
const r4 = x => Math.round(x * 1e4) / 1e4, p10 = x => +x.toPrecision(10), p8 = x => +x.toPrecision(8);
const EK = C.poz['P-03'].oran, A = C.ag, MALIK = C.dis.malikM2;
const DAIRE = new Set(['islak', 'islakTes', 'asansor', 'kapidolap', 'tezgah', 'asmatavan', 'klima', 'ankastre', 'akilli']);
const GOMULU = { kapidolap: C.poz['P-20'].fiyat, tezgah: 300, asmatavan: 150, klima: 90 };   // referans projede lump poz içinde gömülü, işçilik dahil ₺/m²
const NOT = {
  cephe: 'Cephe alanı ≈ inşaat alanının yarısı varsayıldı (m² cephe / m² inşaat). Projeye göre değişir; geometriden türetme eğri yeniden ifadesiyle (3. adım) gelecek.',
  dograma: 'Pencere + balkon kapısı alanı ≈ inşaat alanının %16\'sı varsayıldı. Projeye göre değişir.',
  korkuluk: 'Balkon/merdiven korkuluğu m² inşaat başına 0,10 mtül varsayıldı. Projeye göre değişir.',
  parke: 'Yaşam alanı zemini ≈ inşaat alanının %45\'i varsayıldı. Projeye göre değişir.',
  islak: 'Daire başına 2 ıslak hacim varsayıldı (daire sayısı formdan/alan ÷ daire başı alan). Büyük ıslak hacimler için çarpanı ya da fiyatı artırın. Tesisat kısmı "Islak hacim (tesisat)" grubunda.',
  islakTes: 'Daire başına 2 ıslak hacim varsayıldı. İnşaat kısmı "Islak hacim (inşaat)" grubunda.',
  cati: 'Çatı alanı ≈ taban alanı ≈ inşaat alanı ÷ kat (referans 5 kat) varsayıldı; kat etkisi kat eğrisindedir, geometriden türetme 3. adımda.',
  asansor: 'Daire başına 0,04 adet (25 daire / asansör) varsayıldı; büyük projede kat/blok sayısına göre adet projeye özel çarpanla ileride eklenecek.',
  beton: 'Beton hacmi (m³/m²) mevcut metraj değeridir; demir miktarı bununla türetilir. Formdaki "Beton ₺/m³" açık fiyat seçilen fiyatın yerine geçer.',
  iksa: 'İksa yüzeyi ≈ 0,12 m²/m² inşaat varsayıldı (çevre × derinlik). Geometriden türetme 3. adımda.',
  panjur: 'Panjur alanı ≈ 0,10 m²/m² inşaat varsayıldı. Projeye göre değişir.',
  kapidolap: 'Daire başına bir kapı + dolap takımı. Fiyatlar işçilik hariç malzeme birim fiyatıdır; eski "İç kapı ve dolap" kalemi bu gruba taşındı.',
  tezgah: 'Daire başına ≈6 mtül. Standart tezgâh payı (300 ₺/m²) varsayımdır; "Mutfak" kaleminden ayrıldı.',
  asmatavan: 'Daire başına bir paket. Standart asma tavan payı (150 ₺/m²) varsayımdır; "Diğer ince işler" kaleminden ayrıldı.',
  klima: 'Daire başına bir klima paketi ("2 adet" = iki klimalık paket). 1 adet payı (90 ₺/m²) varsayımdır; "Isıtma ve doğalgaz" kaleminden ayrıldı.',
  ankastre: 'Set fiyatı daire başına.',
  akilli: 'Paket fiyatı daire başına.',
  ges: 'Referans 3000 m² için ≈30 kWp varsayıldı; çatı alanı/kat sınırı (ges.*) ayrıca uygulanır.'
};
const AGANAHTAR = { cephe: 'cephe', parke: 'parke', islak: 'islak', beton: 'beton', islakTes: 'mekIslak', asansor: 'mekAsansor' };   // eski ag.* anahtarı
const GRUPDIS = { cephe: 'ins', parke: 'ins', islak: 'ins', beton: 'ins', islakTes: 'mek', asansor: 'mek' };
const eski = JSON.parse(JSON.stringify(C));
const oranPaket = (g, seg) => { const M = eski.malzeme[g]; return M.fiyat[eski.segment[seg].secimler[M.alan || g]] / M.fiyat[M.ref]; };
const iksaRef0 = eski.malzeme.iksa.fiyat[eski.malzeme.iksa.ref] * eski.malzeme.iksa.miktar;

// --- malzeme ---
const kalemOf = g => Object.values(eski.kalem).find(k => k.malzeme === g || k.ilave === g);
const yeniM = {};
for (const [g, M] of Object.entries(eski.malzeme)) {
  const isc = kalemOf(g)?.ek ? EK : 0, q0 = M.miktar;   // q0: m² inşaat başına miktar (referans)
  const N = { ad: M.ad, birim: M.birim.replace(/ \(.*\)$/, ''), surucu: DAIRE.has(g) ? 'daire' : 'alan', miktar: p10(DAIRE.has(g) ? q0 * MALIK : q0), isc };
  if (M.alan) N.alan = M.alan;
  N.not = NOT[g];
  const fiyat = {};
  if (M.tur === 'fark') {
    const pb = (GOMULU[g] || 0) / (q0 * (1 + isc)), f0 = M.fiyat[M.ref];   // taban seçimin işçilik hariç birim fiyatı
    for (const [s, f] of Object.entries(M.fiyat)) fiyat[s] = r4(Math.max(0, pb + (f - f0)));
  } else for (const [s, f] of Object.entries(M.fiyat)) fiyat[s] = r4(f);
  N.fiyat = fiyat;
  // adam-gün/birim: eski ag.<k> × oran / miktar ; iksa: ag.iksa × fiyat
  if (AGANAHTAR[g]) { N.ag = {}; for (const [s, f] of Object.entries(M.fiyat)) N.ag[s] = p8(A[AGANAHTAR[g]] * (f / M.fiyat[M.ref]) / q0); }
  if (g === 'iksa') { N.ag = {}; for (const [s, f] of Object.entries(M.fiyat)) N.ag[s] = p8(A.iksa * f); }
  if (g === 'iksa') N.agKatsiz = true;   // iksa adam-günü kat/blok çarpanı almaz (eski davranış)
  yeniM[g] = N;
}
// kapı-dolap merdiveni: B (mdf) ve A+ (lakeluks) segment toplamı eski sonuca birebir
{
  const k = yeniM.kapidolap, q0 = eski.malzeme.kapidolap.miktar, d = 1 + k.isc, Q = eski.segment;
  const mdfFark = (eski.malzeme.kapidolap.fiyat.mdf - eski.malzeme.kapidolap.fiyat.lake) * q0 * d;   // ₺/m² (ek dahil)
  const V = s => C.poz['P-20'].fiyat * Q[s].kalite.ins;
  k.fiyat.mdf = r4((V('B') + mdfFark) / (q0 * d));
  k.fiyat.lakeluks = r4(V('Aplus') / (q0 * d));
}
// --- poz ---
const P = {};
const kaliteli = new Set(Object.values(eski.kalem).filter(k => k.kalite && k.poz).map(k => k.poz));
const DUS = { 'P-21': 300, 'P-22': 150, 'P-33': 90 };   // gömülü payların ayrıldığı pozlar
for (const [id, p] of Object.entries(eski.poz)) {
  if (id === 'P-03' || id === 'P-20') continue;
  const N = { ...p };
  if (DUS[id]) N.fiyat = r4(p.fiyat - DUS[id]);
  P[id] = N;
}
const kalemDis = id => Object.values(eski.kalem).find(k => k.poz === id).dis;
for (const id of kaliteli) {
  if (!P[id]) continue;
  const f = P[id].fiyat, dis = kalemDis(id), Q = s => eski.segment[s].kalite[dis];
  P[id] = { ad: P[id].ad, birim: P[id].birim, tur: 'birim', kademe: { B: r4(f * Q('B')), A: f, Aplus: r4(f * Q('Aplus')) } };
}
// --- kalem ---
const K = {}, ID = { i_panjur: 'panjur', i_ankastre: 'ankastre', i_tezgah: 'tezgah', i_kapidolap: 'kapidolap', i_asmatavan: 'asmatavan', i_klima: 'klima', i_akilli: 'akilli', i_ges: 'ges' };
for (const [id, k0] of Object.entries(eski.kalem)) {
  if (id === 'icKapi') continue;
  const k = { ...k0 }, nid = ID[id] || id;
  if (k.ilave) { k.malzeme = k.ilave; delete k.ilave; }
  if (k.malzeme) { delete k.poz; delete k.miktar; }
  for (const x of ['secim', 'ek', 'olcek', 'kalite']) delete k[x];
  if (k.kat === 'opsiyon') k.kat = 'tam';
  if (k0.ek && !k.malzeme) k.isc = EK;
  const sirali = {};
  for (const x of ['ad', 'grup', 'dis', 'kat', 'poz', 'miktar', 'malzeme', 'isc', 'ov', 'otopark', 'ges']) if (x in k) sirali[x] = k[x];
  K[nid] = sirali;
}
{
  const d = K.demir, bm = eski.malzeme.beton.miktar;
  d.demirKg = eski.ref.demir; d.fire = p10(eski.kalem.demir.miktar / (bm * eski.ref.demir / 1000)); delete d.miktar;
  const s = {}; for (const x of ['ad', 'grup', 'dis', 'kat', 'poz', 'demirKg', 'fire', 'isc', 'ov']) if (x in d) s[x] = d[x]; K.demir = s;
}
// --- segment ---
const S = {};
for (const [id, sg] of Object.entries(eski.segment)) {
  const insG = Object.keys(GRUPDIS).filter(g => GRUPDIS[g] === 'ins'), mekG = Object.keys(GRUPDIS).filter(g => GRUPDIS[g] === 'mek');
  const c = g => -A[AGANAHTAR[g]] * oranPaket(g, id);   // paketin seçtiği malzemelerin payı paket dışı işlerden ayrılır
  const secimler = { ...sg.secimler }; secimler.iksa = 'mini'; secimler.kapidolap = id === 'B' ? 'mdf' : id === 'Aplus' ? 'lakeluks' : 'lake';
  S[id] = { ad: sg.ad, secimler, ay: sg.ay,
    agIns: p8((A.ins - A.iksa * iksaRef0) * sg.agIns + insG.reduce((t, g) => t + c(g), 0)),
    agMek: p8(A.mek * sg.agMek + mekG.reduce((t, g) => t + c(g), 0)), agElk: p8(A.elk * sg.agElk) };
}
const yeni = JSON.parse(JSON.stringify(C));
yeni.poz = P; yeni.kalem = K; yeni.malzeme = yeniM; yeni.segment = S;
delete yeni.ref.demir; delete yeni.kat.opsiyonOrani;
yeni.ag = { katOrani: A.katOrani, demirKg: A.demirKg };
yeni.ver = 'v6-bagimsiz';
// --- B / A+ kademe kalibrasyonu: referansta eski segment sonucuna (ins/mek/elk ₺/m²) birebir ---
const model = await import(pathToFileURL(process.cwd() + '/src/hesap/model.js').href + '?' + Date.now());
for (const seg of ['B', 'Aplus', 'A']) {
  const anahtar = `${seg}|3000|k5|b1|var|pro`, t = hedef[anahtar];
  const r = model.calc({ seg, alan: 3000, kat: 5, bina: 1, otp: 'var', niz: 'b1', hiz: 'normal', peyzaj: 0, bolge: 1, arsa: 0, nondaire: 0, gg: 11, kdv: 20 }, yeni);
  for (const [i, dis, ad] of [[1, 'ins', 'insM2'], [2, 'mek', 'mekM2'], [3, 'elk', 'elkM2']]) {
    const kademe = r.kalemler.filter(x => x.dis === dis && yeni.kalem[x.id].poz && yeni.poz[yeni.kalem[x.id].poz].kademe).reduce((s, x) => s + x.bedelM2, 0);
    const s = (t[i] - (r.ara[ad] - kademe)) / kademe;
    console.log(seg, dis, 'eski', t[i].toFixed(3), 'yeni', r.ara[ad].toFixed(3), 'kademe katsayısı', s.toFixed(5));
    if (seg === 'A') continue;
    for (const k of Object.values(yeni.kalem)) if (k.dis === dis && k.poz && yeni.poz[k.poz].kademe) yeni.poz[k.poz].kademe[seg] = r4(yeni.poz[k.poz].kademe[seg] * s);
  }
}
set.katsayilar = yeni;
fs.writeFileSync(CIKTI, JSON.stringify(set, null, 2) + '\n');
console.log('yazıldı:', CIKTI);
