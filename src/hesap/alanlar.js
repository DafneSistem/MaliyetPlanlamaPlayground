/* Bina bilgisi girdilerinin TEK tanımı. Form (GirdiFormu), hesap girdisi (girdiyeCevir) ve yapay zekâ şeması
 * (netlify/functions) hepsi buradan beslenir; form değişirse AI şeması kendiliğinden değişir.
 * Katsayılara dair hiçbir şey burada yok: AI yalnız bu alanları seçebilir. */

import { DIS_MALIYET } from './model.js';

// seçenek: [anahtar, görünen ad, sayısal değer (verilmezse anahtar sayıdır)]
const o = (k, ad, v) => ({ k: String(k), ad, v: v === undefined ? parseFloat(k) : v });
const BOLGE_AD = { istanbul: 'İstanbul', izmir: 'İzmir', ankara: 'Ankara', marmara: 'Bursa / Marmara', ege: 'Ege–Akdeniz', icanadolu: 'İç Anadolu', karadeniz: 'Karadeniz', dogu: 'Doğu / GD' };

export const SAYI = {   // sayı kutuları; ai: [alt, üst] yapay zekâ çıktısı için sınır, attr: <input> özellikleri
  alan:      { ad: 'Toplam inşaat alanı (m², brüt)', ai: [50, 100000], attr: { min: 50, step: 10 }, v: '3000', not: 'Otopark ve tüm bodrumlar dahil' },
  kat:       { ad: 'Kat sayısı', ai: [1, 40], attr: {}, v: '5' },
  bina:      { ad: 'Blok sayısı', ai: [1, 20], attr: {}, v: '1' },
  katy:      { ad: 'Kat yüksekliği (m)', ai: [2.4, 4.5], attr: { step: 0.1 }, v: '2.9' },
  arsa:      { ad: 'Arsa alanı (m², isteğe bağlı; peyzaj hesabı için)', ai: [0, 200000], attr: {}, v: '0' },
  nondaire:  { ad: 'Daire niteliğinde olmayan alan (m²; otopark/depo/sığınak)', ai: [0, 100000], attr: { min: 0, step: 10 }, v: '0' },
  demir:     { ad: 'Demir (kg/m³)', ai: [60, 200], attr: { placeholder: 'oto' }, v: '', pro: true },
  fbeton:    { ad: 'Beton ₺/m³ (işçilik dahil, açık override)', ai: [1, 100000], attr: { placeholder: 'oto' }, v: '', pro: true, fiyat: true },
  fdemir:    { ad: 'Demir ₺/ton (işçilik dahil, açık override)', ai: [1, 1000000], attr: { placeholder: 'oto' }, v: '', pro: true, fiyat: true },
  fhafriyat: { ad: 'Hafriyat ₺/m³ (işçilik dahil, açık override)', ai: [1, 100000], attr: { placeholder: 'oto' }, v: '', pro: true, fiyat: true },
  gg:        { ad: 'Genel gider %', ai: [0, 40], attr: { step: 0.5 }, v: '11', pro: true, fiyat: true },
  kdv:       { ad: 'KDV %', ai: [0, 40], attr: {}, v: '20', pro: true, fiyat: true },
  // dış maliyetler: boş = otomatik (katsayı: dis.*). fiyat:true → AI bunları kendiliğinden tahmin etmez; istemci hatırlatma notu ekler (AiCubugu).
  malik:     { ad: 'Daire / malik sayısı', ai: [1, 2000], attr: { min: 1, step: 1, placeholder: 'oto' }, v: '', pro: true, fiyat: true, oto: true },
  kiraAy:    { ad: 'Kira yardımı süresi (ay)', ai: [0, 120], attr: { min: 0, step: 1, placeholder: 'oto' }, v: '', pro: true, fiyat: true, oto: true },
  kira:      { ad: 'Kira yardımı (₺/ay, malik başı)', ai: [0, 500000], attr: { min: 0, placeholder: 'oto' }, v: '', pro: true, fiyat: true, oto: true },
  tasinma:   { ad: 'Taşınma masrafı (₺, malik başı, tek sefer)', ai: [0, 500000], attr: { min: 0, placeholder: 'oto' }, v: '', pro: true, fiyat: true, oto: true }
};

export const SEC = {    // açılır listeler
  peyzaj:   { ad: 'Peyzaj ₺/m²', v: '70', sec: [o(0, 'Yok'), o(70, 'Standart 70'), o(85, 'İyi 85'), o(110, 'Kapsamlı 110')] },
  bolge:    { ad: 'Bölge', v: 'istanbul', sec: Object.entries(BOLGE_AD).map(([k, ad]) => o(k, ad)) },   // çarpanları katsayı setinde: bolge.<kimlik>
  // Aşağıdaki listelerin birim fiyatları katsayı setindedir (malzeme.<grup>.fiyat.<anahtar>); burada yalnız kimlik + etiket vardır.
  iksa:     { ad: 'İksa / temel', v: 'mini', pro: true, sec: [o('radye', 'Radye (iksa yok)'), o('mini', 'Mini kazık'), o('fore', 'Fore kazık'), o('kuyu', 'Kuyu temel'), o('ankrajli', 'Ankrajlı derin iksa')] },
  beton:    { ad: 'Beton sınıfı', v: 'c30', pro: true, sec: [o('c30', 'C30'), o('c35', 'C35'), o('c40', 'C40')] },
  cephe:    { ad: 'Cephe', v: 'mantolama', pro: true, sec: [o('boya', 'Boya/sıva'), o('mantolama', 'Mantolama'), o('seramik', 'Seramik'), o('prekast', 'Prekast'), o('cam', 'Cam giydirme')] },
  dograma:  { ad: 'Doğrama', v: 'aluminyum', pro: true, sec: [o('pvc', 'PVC'), o('aluminyum', 'Alüminyum')] },
  korkuluk: { ad: 'Korkuluk', v: 'cam', pro: true, sec: [o('metal', 'Metal'), o('cam', 'Cam')] },
  seramik:  { ad: 'Seramik / kaplama', v: 'granit', pro: true, sec: [o('yerli', 'Yerli seramik'), o('granit', 'Rektifiyeli granit'), o('porselen', 'İthal porselen / mermer')] },
  mutfak:   { ad: 'Mutfak dolapları', v: 'akrilik', pro: true, sec: [o('melamin', 'Melamin kapak'), o('akrilik', 'Akrilik / membran'), o('lake', 'Lake / ahşap kaplama')] },
  boya:     { ad: 'Boya', v: 'ipek', pro: true, sec: [o('plastik', 'Plastik boya'), o('ipek', 'İpek mat'), o('ithal', 'İthal su bazlı')] },
  isitma:   { ad: 'Isıtma', v: 'merkezi', pro: true, sec: [o('kombi', 'Kombi + panel'), o('merkezi', 'Merkezi / havlu radyatör'), o('yerden', 'Yerden ısıtma')] },
  aydinlatma:{ ad: 'Anahtar-priz serisi', v: 'tasarim', pro: true, sec: [o('standart', 'Yerli standart'), o('tasarim', 'Yerli tasarım'), o('ithal', 'İthal cam/metal')] },
  ortakAlan:{ ad: 'Ortak alanlar', v: 'granit', pro: true, sec: [o('mermer', 'Mermer, demir korkuluk'), o('granit', 'Granit, alüminyum korkuluk'), o('ithal', 'İthal mermer, dekoratif')] },
  parke:    { ad: 'Parke', v: 'laminat', pro: true, sec: [o('laminat', 'Laminat'), o('salon', 'Salon lamine'), o('lamine', 'Lamine'), o('masif', 'Masif')] },
  islak:    { ad: 'Islak hacim', v: 'orta', pro: true, sec: [o('ekonomik', 'Ekonomik'), o('orta', 'Orta'), o('luks', 'Lüks')] },
  cati:     { ad: 'Çatı', v: 'teras', pro: true, sec: [o('teras', 'Teras'), o('kiremit', 'Kiremit'), o('kenet', 'Kenet')] },
  asansor:  { ad: 'Asansör', v: 'kaliteli', pro: true, sec: [o('yerli', 'Yerli orta'), o('kaliteli', 'Kaliteli yerli'), o('ithal', 'İthal')] },
  panjur:   { ad: 'Motorlu panjur', v: 'yok', pro: true, sec: [o('yok', 'Yok'), o('var', 'Var')] },
  kapidolap:{ ad: 'Kapı & dolap', v: 'lake', pro: true, sec: [o('mdf', 'MDF PVC'), o('lake', 'Lake'), o('lakeluks', 'Lake (lüks)')] },
  tezgah:   { ad: 'Mutfak tezgahı', v: 'standart', pro: true, sec: [o('standart', 'Standart'), o('porselen', 'Porselen')] },
  asmatavan:{ ad: 'Asma tavan', v: 'standart', pro: true, sec: [o('yok', 'Yok'), o('standart', 'Standart'), o('tum', 'Tüm mekanlar')] },
  klima:    { ad: 'Klima', v: 'bir', pro: true, sec: [o('yok', 'Yok'), o('bir', '1 adet'), o('iki', '2 adet')] },
  ankastre: { ad: 'Ankastre', v: 'yok', pro: true, sec: [o('yok', 'Yok'), o('temel', 'Temel'), o('tam', 'Tam')] },
  akilli:   { ad: 'Akıllı ev', v: 'yok', pro: true, sec: [o('yok', 'Yok'), o('var', 'Var')] },
  ges:      { ad: 'GES (güneş enerjisi)', v: 'yok', pro: true, sec: [o('yok', 'Yok'), o('var', 'Var')] }
};

const STATIK = new Set(['peyzaj', 'bolge']);   // değeri kodda (form) olan listeler; diğerleri malzeme.* (katsayı seti)
export const SECIM_ALANLARI = Object.keys(SEC).filter(k => !STATIK.has(k));

export const PILL = {   // tek seçimli düğme grupları
  seg: { ad: 'Segment', v: 'A', sec: [o('B', 'Ekonomik+', 0), o('A', 'Standart', 0), o('Aplus', 'A+ Lüks', 0)] },
  niz: { ad: 'Nizam', v: 'b1', sec: [o('ayrik', 'Ayrık', 0), o('kose', 'Köşe', 0), o('b1', '1 bitişik', 0), o('b2', '2 bitişik', 0)] },
  otp: { ad: 'Bodrum + otopark', v: 'var', sec: [o('var', 'Var', 0), o('yok', 'Yok', 0)] },
  hiz: { ad: 'İnşaat hızı', v: 'normal', sec: [o('hizli', 'Hızlı', 0), o('normal', 'Normal', 0), o('yavas', 'Ekonomik', 0)] }
};

export const SEGAD = Object.fromEntries(PILL.seg.sec.map(s => [s.k, s.ad]));
export const MIN_BINA_M2 = 400;  // blok sayısı ≤ alan/400

/* Statik listelerin sayısal değeri (peyzaj/bölge: kodda). Malzeme seçimleri calc'a KİMLİK olarak gider (g.sec). Etiket sonuna eklenecek metin = BİRİM FİYAT: ' (3.961 ₺/m² cephe)'; form alanına bağlı grupların (ör. ıslak hacim inşaat + tesisat) fiyatı toplanır, 0 ise boş. */
export const secimDegeri = (id, k) => SEC[id].sec.find(s => s.k === k)?.v;   // yalnız statik listeler (peyzaj, bölge); malzeme fiyatları katsayı setindedir
const bicimTL = n => Math.round(n).toLocaleString('tr-TR');
export function secimMetni(C, id, k) {
  if (STATIK.has(id)) return '';
  const G = Object.entries(C.malzeme).filter(([g, M]) => (M.alan || g) === id);
  const top = G.reduce((t, [, M]) => t + (M.fiyat[k] ?? 0), 0);
  return top ? ` (${bicimTL(top)} ₺/${G[0][1].birim.replace(/ \(.*\)$/, '')})` : '';
}

/* form durumu (hepsi metin) — başlangıç değerleri; segment seçimleri katsayı setinden (C.segment.A.secimler) */
export function varsayilanForm(C) {
  const f = {};
  for (const k in SAYI) f[k] = SAYI[k].v;
  for (const k in SEC) f[k] = SEC[k].v;
  for (const k in PILL) f[k] = PILL[k].v;
  for (const k in C.segment.A.secimler) f[k] = C.segment.A.secimler[k];
  f.ozel = false;  // paket elle özelleştirildi mi
  return f;
}
export function paketUygula(f, seg, C) {
  const y = { ...f, seg, ozel: false };
  const { iksa, ...paket } = C.segment[seg].secimler;   // iksa sahaya özgüdür: segment tıklanınca formdaki seçim korunur (iksa yalnız Hızlı Tahmin'in varsayılanıdır)
  Object.assign(y, paket);
  return y;
}

/* Örnek sayfadaki arayüz kuralları: girdileri düzenler (hesabı değil). */
export function kurallar(f) {
  const y = { ...f }, alan = parseFloat(y.alan) || 0, maxBina = Math.max(1, Math.floor(alan / MIN_BINA_M2));
  y.kis = (parseFloat(y.bina) || 1) > maxBina;
  if (y.kis) y.bina = String(maxBina);
  if ((parseFloat(y.nondaire) || 0) > 0) y.otp = 'var';
  y.maxBina = maxBina;
  return y;
}

/* form durumu → Maliyet.calc girdisi. mod 'hak': gizli detay alanlar hesaba girmez (segment paketi + varsayılanlar).
 * Malzeme seçimleri kimlik olarak g.sec'e yazılır (fiyat/adam-gün/miktarı calc katsayı setinden okur). */
export function girdiyeCevir(f, mod, C) {
  const g = { seg: f.seg, niz: f.niz, otp: f.otp, hiz: f.hiz };
  for (const k in SAYI) g[k] = SAYI[k].oto && (f[k] === '' || isNaN(parseFloat(f[k]))) ? null : parseFloat(f[k]) || 0;  // oto alan boşsa null = otomatik
  g.peyzaj = secimDegeri('peyzaj', f.peyzaj);
  g.bolge = C.bolge?.[f.bolge] ?? 1;   // bölge çarpanı katsayı setinden (bolge.<kimlik>)
  const sm = mod === 'hak' ? C.segment[f.seg].secimler : f;   // hızlı kipte seçimler segment paketinden
  g.sec = Object.fromEntries(Object.keys(C.malzeme).filter(gid => sm[C.malzeme[gid].alan || gid] !== undefined).map(gid => [gid, sm[C.malzeme[gid].alan || gid]]));   // her malzeme grubu: seçilen malzemenin kimliği (form alanı olmayan tek seçenekli gruplar atlanır)
  if (mod === 'hak') Object.assign(g, { fbeton: 0, fdemir: 0, fhafriyat: 0, demir: 0, gg: 11, kdv: 20, malik: null, kiraAy: null, kira: null, tasinma: null });
  return g;
}

/* Yapay zekânın seçebileceği alanlar: açık fiyat/oran override'ları yalnız kullanıcı rakam verirse (pro). */
export function aiSemasi(mod) {
  const pro = mod === 'pro', ozellikler = {}, notlar = [];
  for (const k in SAYI) {
    const a = SAYI[k]; if ((a.pro && !pro) || (a.fiyat && !pro) || (a.oto && !DIS_MALIYET)) continue;
    ozellikler[k] = { type: 'number', description: a.ad + (a.fiyat ? ' — yalnız kullanıcı açıkça rakam verdiyse doldur, yoksa alanı hiç yazma' : '') };
    if (!a.fiyat) { ozellikler[k].description += ` (${a.ai[0]}–${a.ai[1]})`; }
  }
  for (const k in SEC) {
    const a = SEC[k]; if (a.pro && !pro) continue;
    ozellikler[k] = { type: 'string', enum: a.sec.map(s => s.k), description: `${a.ad}: ` + a.sec.map(s => `${s.k}=${s.ad}`).join(', ') };
  }
  for (const k in PILL) ozellikler[k] = { type: 'string', enum: PILL[k].sec.map(s => s.k), description: `${PILL[k].ad}: ` + PILL[k].sec.map(s => `${s.k}=${s.ad}`).join(', ') };
  return { ozellikler, notlar };
}

/* AI çıktısını doğrula/sıkıştır: bilinmeyen anahtar atılır, sayı aralığa çekilir, enum dışı atılır.
 * Dönüş yalnız form alanlarından oluşan düz nesne. Katsayı alanı gelirse (ör. "w.cephe") atılır. */
export function aiDogrula(ham, mod) {
  const cikti = {}, pro = mod === 'pro';
  if (!ham || typeof ham !== 'object') return cikti;
  for (const k of Object.keys(ham)) {
    const v = ham[k];
    if (k in SAYI) {
      const a = SAYI[k]; if ((a.pro && !pro) || (a.oto && !DIS_MALIYET)) continue;
      const n = typeof v === 'number' ? v : parseFloat(v); if (!isFinite(n)) continue;
      cikti[k] = String(Math.min(a.ai[1], Math.max(a.ai[0], k === 'kat' || k === 'bina' || k === 'malik' || k === 'kiraAy' ? Math.round(n) : n)));
    } else if (k in SEC) {
      if (SEC[k].pro && !pro) continue;
      if (SEC[k].sec.some(s => s.k === String(v))) cikti[k] = String(v);
    } else if (k in PILL) {
      if (PILL[k].sec.some(s => s.k === String(v))) cikti[k] = String(v);
    }
  }
  return cikti;
}
