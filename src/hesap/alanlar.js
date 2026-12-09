/* Bina bilgisi girdilerinin TEK tanımı. Form (GirdiFormu), hesap girdisi (girdiyeCevir) ve yapay zekâ şeması
 * (netlify/functions) hepsi buradan beslenir; form değişirse AI şeması kendiliğinden değişir.
 * Katsayılara dair hiçbir şey burada yok: AI yalnız bu alanları seçebilir. */

import { DIS_MALIYET } from './model.js';

// seçenek: [anahtar, görünen ad, sayısal değer (verilmezse anahtar sayıdır)]
const o = (k, ad, v) => ({ k: String(k), ad, v: v === undefined ? parseFloat(k) : v });

export const SAYI = {   // sayı kutuları; ai: [alt, üst] yapay zekâ çıktısı için sınır, attr: <input> özellikleri
  alan:      { ad: 'Toplam inşaat alanı (m², brüt)', ai: [50, 100000], attr: { min: 50, step: 10 }, v: '3000', not: 'Otopark ve tüm bodrumlar dahil' },
  kat:       { ad: 'Kat sayısı', ai: [1, 40], attr: {}, v: '5' },
  bina:      { ad: 'Blok sayısı', ai: [1, 20], attr: {}, v: '1' },
  katy:      { ad: 'Kat yüksekliği (m)', ai: [2.4, 4.5], attr: { step: 0.1 }, v: '2.9' },
  arsa:      { ad: 'Arsa alanı (m², isteğe bağlı; peyzaj hesabı için)', ai: [0, 200000], attr: {}, v: '0' },
  nondaire:  { ad: 'Daire niteliğinde olmayan alan (m²; otopark/depo/sığınak)', ai: [0, 100000], attr: { min: 0, step: 10 }, v: '0' },
  demir:     { ad: 'Demir (kg/m³)', ai: [60, 200], attr: { placeholder: '116' }, v: '', pro: true },
  fbeton:    { ad: 'Beton ₺/m³ (açık override)', ai: [1, 100000], attr: { placeholder: 'ref' }, v: '', pro: true, fiyat: true },
  fdemir:    { ad: 'Demir ₺/ton (açık override)', ai: [1, 1000000], attr: { placeholder: 'ref' }, v: '', pro: true, fiyat: true },
  fhafriyat: { ad: 'Hafriyat ₺/m³ (açık override)', ai: [1, 100000], attr: { placeholder: 'ref' }, v: '', pro: true, fiyat: true },
  gg:        { ad: 'Genel gider %', ai: [0, 40], attr: { step: 0.5 }, v: '11', pro: true, fiyat: true },
  kdv:       { ad: 'KDV %', ai: [0, 40], attr: {}, v: '20', pro: true, fiyat: true },
  // dış maliyetler: boş = otomatik (katsayı: dis.*). fiyat:true → AI bunları kendiliğinden tahmin etmez; istemci hatırlatma notu ekler (AiCubugu).
  malik:     { ad: 'Malik sayısı (ev sahibi)', ai: [1, 2000], attr: { min: 1, step: 1, placeholder: 'oto' }, v: '', pro: true, fiyat: true, oto: true },
  kiraAy:    { ad: 'Kira yardımı süresi (ay)', ai: [0, 120], attr: { min: 0, step: 1, placeholder: 'oto' }, v: '', pro: true, fiyat: true, oto: true },
  kira:      { ad: 'Kira yardımı (₺/ay, malik başı)', ai: [0, 500000], attr: { min: 0, placeholder: 'oto' }, v: '', pro: true, fiyat: true, oto: true },
  tasinma:   { ad: 'Taşınma masrafı (₺, malik başı, tek sefer)', ai: [0, 500000], attr: { min: 0, placeholder: 'oto' }, v: '', pro: true, fiyat: true, oto: true }
};

export const SEC = {    // açılır listeler
  peyzaj:   { ad: 'Peyzaj ₺/m²', v: '70', sec: [o(0, 'Yok'), o(70, 'Standart 70'), o(85, 'İyi 85'), o(110, 'Kapsamlı 110')] },
  bolge:    { ad: 'Bölge', v: 'istanbul', sec: [o('istanbul', 'İstanbul', 1), o('izmir', 'İzmir', .99), o('ankara', 'Ankara', .98), o('marmara', 'Bursa / Marmara', .97),
    o('ege', 'Ege–Akdeniz', .98), o('icanadolu', 'İç Anadolu', .94), o('karadeniz', 'Karadeniz', .95), o('dogu', 'Doğu / GD', .91)] },
  iksa:     { ad: 'İksa / temel (₺/m²)', v: '450', pro: true, sec: [o(0, 'Radye (iksa yok) 0'), o(450, 'Mini kazık 450'), o(750, 'Fore kazık 750'), o(1100, 'Kuyu temel 1100'), o(1500, 'Ankrajlı derin iksa 1500')] },
  beton:    { ad: 'Beton sınıfı', v: '1', pro: true, sec: [o(1, 'C30'), o(1.05, 'C35'), o(1.1, 'C40')] },
  cephe:    { ad: 'Cephe', v: '1', pro: true, sec: [o(.9, 'Boya/sıva 0.9'), o(1, 'Mantolama 1.0'), o(1.15, 'Seramik 1.15'), o(1.7, 'Prekast 1.7'), o(2, 'Cam giydirme 2.0')] },
  dograma:  { ad: 'Doğrama', v: '1', pro: true, sec: [o(.73, 'PVC 0.73'), o(1, 'Alüminyum 1.0')] },
  korkuluk: { ad: 'Korkuluk', v: '1', pro: true, sec: [o(.55, 'Metal 0.55'), o(1, 'Cam 1.0')] },
  parke:    { ad: 'Parke', v: '1', pro: true, sec: [o(1, 'Laminat 1.0'), o(1.3, 'Salon lamine 1.3'), o(2, 'Lamine 2.0'), o(3, 'Masif 3.0')] },
  islak:    { ad: 'Islak hacim', v: '1', pro: true, sec: [o(.8, 'Ekonomik 0.8'), o(1, 'Orta 1.0'), o(1.4, 'Lüks 1.4')] },
  cati:     { ad: 'Çatı', v: '1', pro: true, sec: [o(1, 'Teras 1.0'), o(1.3, 'Kiremit 1.3'), o(1.5, 'Kenet 1.5')] },
  asansor:  { ad: 'Asansör', v: '1', pro: true, sec: [o(.7, 'Yerli orta 0.7'), o(1, 'Kaliteli yerli 1.0'), o(1.4, 'İthal 1.4')] },
  panjur:   { ad: 'Motorlu panjur', v: '0', pro: true, sec: [o(0, 'Yok'), o(350, 'Var 350')] },
  kapidolap:{ ad: 'Kapı & dolap', v: '0', pro: true, sec: [o(0, 'Lake 0'), o(-150, 'MDF PVC −150')] },
  tezgah:   { ad: 'Mutfak tezgahı', v: '0', pro: true, sec: [o(0, 'Standart 0'), o(150, 'Porselen 150')] },
  asmatavan:{ ad: 'Asma tavan', v: '0', pro: true, sec: [o(-150, 'Yok −150'), o(0, 'Standart 0'), o(450, 'Tüm mekanlar 450')] },
  klima:    { ad: 'Klima', v: '0', pro: true, sec: [o(-90, 'Yok −90'), o(0, '1 adet 0'), o(90, '2 adet 90')] },
  ankastre: { ad: 'Ankastre', v: '0', pro: true, sec: [o(0, 'Yok'), o(250, 'Temel 250'), o(600, 'Tam 600')] },
  akilli:   { ad: 'Akıllı ev', v: '0', pro: true, sec: [o(0, 'Yok'), o(250, 'Var 250')] },
  ges:      { ad: 'GES (güneş enerjisi)', v: '0', pro: true, sec: [o(0, 'Yok'), o(200, 'Var 200')] }
};

export const PILL = {   // tek seçimli düğme grupları
  seg: { ad: 'Segment', v: 'A', sec: [o('E', 'En Ekonomik', 0), o('B', 'Ekonomik+', 0), o('A', 'Standart', 0), o('Aplus', 'A+ Lüks', 0)] },
  niz: { ad: 'Nizam', v: 'b1', sec: [o('ayrik', 'Ayrık', 0), o('kose', 'Köşe', 0), o('b1', '1 bitişik', 0), o('b2', '2 bitişik', 0)] },
  otp: { ad: 'Bodrum + otopark', v: 'var', sec: [o('var', 'Var', 0), o('yok', 'Yok', 0)] },
  hiz: { ad: 'İnşaat hızı', v: 'normal', sec: [o('hizli', 'Hızlı', 0), o('normal', 'Normal', 0), o('yavas', 'Ekonomik', 0)] }
};

export const SEGAD = Object.fromEntries(PILL.seg.sec.map(s => [s.k, s.ad]));
export const MIN_BINA_M2 = 400;  // örnek sayfa: blok sayısı ≤ alan/400

/* segment paketi: seçili segmente göre detay seçimleri (sayısal değerler) */
export const PRESET = {
  E:    { cephe: .9, dograma: .73, korkuluk: .55, parke: 1, islak: .8, cati: 1, asansor: .7, panjur: 0, ankastre: 0, akilli: 0, ges: 0, beton: 1,    kapidolap: -150, tezgah: 0,   asmatavan: -150, klima: -90 },
  B:    { cephe: 1,  dograma: .73, korkuluk: .55, parke: 1, islak: .8, cati: 1, asansor: .7, panjur: 0, ankastre: 0, akilli: 0, ges: 0, beton: 1,    kapidolap: -150, tezgah: 0,   asmatavan: -150, klima: -90 },
  A:    { cephe: 1,  dograma: 1,   korkuluk: 1,   parke: 1, islak: 1,  cati: 1, asansor: 1,  panjur: 0, ankastre: 0, akilli: 0, ges: 0, beton: 1,    kapidolap: 0,    tezgah: 0,   asmatavan: 0,    klima: 0 },
  Aplus:{ cephe: 1.7, dograma: 1,  korkuluk: 1,   parke: 2, islak: 1.4, cati: 1, asansor: 1.4, panjur: 350, ankastre: 600, akilli: 250, ges: 0, beton: 1.05, kapidolap: 0,    tezgah: 150, asmatavan: 450,  klima: 90 }
};

/* sayısal değere en yakın seçenek anahtarı (paket → form değeri) */
export const seceneKey = (id, deger) => (SEC[id].sec.find(s => Math.abs(s.v - deger) < 1e-9) || SEC[id].sec[0]).k;

/* form durumu (hepsi metin) — başlangıç değerleri */
export function varsayilanForm() {
  const f = {};
  for (const k in SAYI) f[k] = SAYI[k].v;
  for (const k in SEC) f[k] = SEC[k].v;
  for (const k in PILL) f[k] = PILL[k].v;
  for (const k in PRESET.A) f[k] = seceneKey(k, PRESET.A[k]);
  f.ozel = false;  // paket elle özelleştirildi mi
  return f;
}
export function paketUygula(f, seg) {
  const y = { ...f, seg, ozel: false };
  for (const k in PRESET[seg]) y[k] = seceneKey(k, PRESET[seg][k]);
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

/* form durumu → Maliyet.calc girdisi. mod 'hak': gizli detay alanlar hesaba girmez (segment paketi + varsayılanlar). */
export function girdiyeCevir(f, mod) {
  const g = { seg: f.seg, niz: f.niz, otp: f.otp, hiz: f.hiz };
  for (const k in SAYI) g[k] = SAYI[k].oto && (f[k] === '' || isNaN(parseFloat(f[k]))) ? null : parseFloat(f[k]) || 0;  // oto alan boşsa null = otomatik
  for (const k in SEC) g[k] = SEC[k].sec.find(s => s.k === f[k])?.v ?? SEC[k].sec[0].v;
  g.demir = g.demir || 116;
  if (mod === 'hak') Object.assign(g, PRESET[f.seg], { fbeton: 0, fdemir: 0, fhafriyat: 0, demir: 116, iksa: null, gg: 11, kdv: 20, malik: null, kiraAy: null, kira: null, tasinma: null });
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
