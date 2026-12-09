/* =====================================================================================
 * MALİYET MODELİ — hesap çekirdeği (hesapla.php'nin yeniden yapımı)
 * Saf fonksiyon: calc(girdi, katsayilar) -> hesapla.php JSON şemasında çıktı.
 * Arayüzden bağımsızdır; React ve Netlify fonksiyonları aynı dosyayı kullanır.
 *
 * DOĞRULANMIŞ KURALLAR (eski JSON çıktısından birebir yeniden üretildi, hata < 1e-9):
 *   gg      = imalat * gg%
 *   kdv     = (imalat + gg*(1-ggKdvDisi)) * kdv%        (GG'nin %65'i KDV matrahı dışı)
 *   toplam  = imalat + gg + kdv
 *   nakit akışı KDV DAHİL toplam üzerinden, disiplin (ins/mek/elk) imalat payına göre dağıtılır
 *   aylık üretim = disiplinPayı * aylıkİşçi / ΣaylıkİşçiProfil
 *   ödeme: p[i+1] = hakedisOrani*üretim[i];  p[ay+1] = teminatAy1*Σ;  p[ay+2] = teminatAy2*Σ
 *   adam-gün = Σ(aylık işçi) * isGunuAy
 *
 * DIŞ MALİYETLER (varsayım; inşaat toplamına DAHİL DEĞİL, KDV/GG uygulanmaz, nakit akışına girmez):
 *   malik    = form değeri ?? yuvarla(alan / dis.malikM2)
 *   kiraAy   = form değeri ?? yuvarla(ay * dis.kiraSureOrani)          (ay = inşaat süresi)
 *   kira     = kiraBirim(₺/ay) * malik * kiraAy
 *   taşınma  = tasinmaBirim(₺) * malik                                  (tek seferlik)
 *   genel    = toplam + kira + taşınma
 * Yeni bir hesap mantığı eklenirken: formülü buraya, açıklamasını katsayi-etiketleri.js'e, düğümünü src/harita/harita.js'e, kaydını CLAUDE.md §5b'ye yazın.
 *
 * KALİBRE / VARSAYIM: girdi hassasiyetleri (kat, bölge, segment ağırlıkları...) orijinal
 * hesapla.php kayıp olduğu için VARSAYIMDIR; yalnızca varsayılan girdide örnek sayfaya kalibredir.
 * ===================================================================================== */
  /* profili N aya yeniden örnekle (parça-sabit yoğunluk, toplam 1 olur) */
  function resample(p, N) {
    const M = p.length, s = p.reduce((a, b) => a + b, 0) || 1, out = [];
    for (let j = 0; j < N; j++) {
      const a = j / N * M, b = (j + 1) / N * M; let acc = 0;
      for (let i = Math.floor(a); i < Math.ceil(b) && i < M; i++) acc += p[i] * (Math.min(b, i + 1) - Math.max(a, i));
      out.push(acc / s);
    }
    return out;
  }

  function calc(g, C) {
    const R = C.ref, w = C.w;
    const alan = Math.max(0, +g.alan || 0), kat = g.kat || R.kat, bina = g.bina || 1, katy = g.katy || R.katy;
    const nd = Math.min(alan, Math.max(0, +g.nondaire || 0)), daire = alan - nd;
    const otpVar = g.otp !== 'yok';
    const refInsM2 = (R.imalat - C.mekM2 * R.alan - C.elkM2 * R.alan) / R.alan;      // ref ins ₺/m² (iksa dahil)
    const baseStruct = refInsM2 - R.iksa;                                              // iksa hariç yapı

    // --- yapı çarpanı (ağırlıklı toplam; varsayılan seçimlerde 1.0) ---
    const yapi = w.betonarme * (g.beton || 1) + w.sabitInce + w.cephe * (g.cephe || 1) + w.dograma * (g.dograma || 1)
      + w.korkuluk * (g.korkuluk || 1) + w.parke * (g.parke || 1) + w.islak * (g.islak || 1)
      + w.cati * (g.cati || 1) + w.asansor * (g.asansor || 1) + w.genel;
    const fKat = C.katSabit + C.katYayilan * (R.kat / kat);
    const fKaty = 1 + C.katyEtki * (katy / R.katy - 1) * (w.sabitInce + w.cephe + w.dograma + w.korkuluk);
    const fBina = 1 + C.binaArtis * (bina - R.bina);
    const fNiz = C.nizam[g.niz] || 1;
    const fHiz = (C.hiz[g.hiz] || C.hiz.normal).maliyet;
    const fOlcek = alan > 0 ? Math.pow(alan / R.alan, C.olcekUs) : 1;
    const fOtp = otpVar ? 1 : C.otpYokCarpan;
    let insM2 = baseStruct * yapi * fKat * fKaty * fBina * fNiz * fHiz * fOlcek * fOtp;

    // --- fiyat / oran override'ları (varsayılana göre fark) ---
    const demirOran = g.demir || R.demir;
    const betonFiyat = g.fbeton > 0 ? g.fbeton : R.fbeton, demirFiyat = g.fdemir > 0 ? g.fdemir : R.fdemir;
    insM2 += C.betonM3M2 * (betonFiyat - R.fbeton) + C.betonM3M2 * (demirOran * demirFiyat - R.demir * R.fdemir) / 1000;
    if (g.fhafriyat > 0 && otpVar) insM2 += C.hafriyatM3M2 * (g.fhafriyat - R.fhafriyat);
    insM2 += otpVar ? (g.iksa == null ? R.iksa : g.iksa) : 0;

    // --- ilaveler (₺/m², daire alanı) ve peyzaj ---
    const ilave = (g.panjur || 0) + (g.ankastre || 0) + (g.akilli || 0) + (g.ges || 0) + (g.kapidolap || 0)
      + (g.tezgah || 0) + (g.asmatavan || 0) + (g.klima || 0);
    const peyzajTL = (+g.arsa > 0 ? g.arsa * (g.peyzaj || 0) : 0);
    const bolge = g.bolge || 1;

    const insTL = bolge * ((insM2 * daire + insM2 * C.nondaireCarpan * nd) + ilave * daire + peyzajTL);
    const mekTL = bolge * C.mekM2 * (daire + C.nondaireMekElk * nd);
    const elkTL = bolge * C.elkM2 * (daire + C.nondaireMekElk * nd);
    const imalat = insTL + mekTL + elkTL;
    const gg = imalat * (g.gg == null ? 11 : g.gg) / 100;
    const kdv = (imalat + gg * (1 - C.ggKdvDisi)) * (g.kdv == null ? 20 : g.kdv) / 100;
    const toplam = imalat + gg + kdv;

    // --- süre ---
    const S = C.sure, hizS = (C.hiz[g.hiz] || C.hiz.normal).sure;
    let ay = Math.round((S.sabit + S.kat * kat + S.alan * Math.pow(Math.max(alan, 1) / R.alan, S.alanUs)) * hizS);
    ay = Math.max(S.min, Math.min(S.max, ay));

    // --- dış maliyetler: inşaat toplamının dışında; KDV/GG yok, nakit akışına girmez. Form alanı boşsa (null/undefined) katsayıdan otomatik ---
    const D = C.dis, auto = (v, otomatik) => (v == null ? otomatik : Math.max(0, +v));
    const malik = auto(g.malik, Math.round(alan / D.malikM2)), kiraAy = auto(g.kiraAy, Math.round(ay * D.kiraSureOrani));
    const kiraBirim = auto(g.kira, D.kiraAylik), tasinmaBirim = auto(g.tasinma, D.tasinmaBirim);
    const kira = kiraBirim * malik * kiraAy, tasinma = tasinmaBirim * malik;   // taşınma tek seferlik: süreyle çarpılmaz
    const dis = { malik, kiraAy, kiraBirim, tasinmaBirim, kira, tasinma, toplam: kira + tasinma, genel: toplam + kira + tasinma, malikM2: D.malikM2, sureOrani: D.kiraSureOrani };

    // --- adam-gün & işçi ---
    const md = {
      ins: C.mdPerM2.ins * alan * Math.pow((insTL / bolge / Math.max(alan, 1)) / refInsM2, C.mdInsExp),
      mek: C.mdPerM2.mek * (daire + C.nondaireMekElk * nd),
      elk: C.mdPerM2.elk * (daire + C.nondaireMekElk * nd)
    };
    const top = md.ins + md.mek + md.elk, G = C.isGunuAy;
    const prof = { ins: resample(C.prof.ins, ay), mek: resample(C.prof.mek, ay), elk: resample(C.prof.elk, ay) };
    const wf = {};
    for (const k of ['ins', 'mek', 'elk']) wf[k] = prof[k].map(x => x * md[k] / G);

    // --- disiplin payları, aylık üretim ve ödeme ---
    const pct = { ins: insTL / imalat, mek: mekTL / imalat, elk: elkTL / imalat };
    const O = C.odeme, cf = {};
    for (const [k, dk, pk] of [['ins', 'dIns', 'pIns'], ['mek', 'dMek', 'pMek'], ['elk', 'dElk', 'pElk']]) {
      const Dt = toplam * pct[k], d = prof[k].map(x => Dt * x), p = new Array(ay + 3).fill(0);
      for (let i = 0; i < ay; i++) p[i + 1] = O.hakedisOrani * d[i];
      p[ay + 1] = O.teminatAy1 * Dt; p[ay + 2] = O.teminatAy2 * Dt;
      cf[dk] = d; cf[pk] = p;
    }
    return {
      ver: C.ver, toplam, m2: alan > 0 ? toplam / alan : 0, imalat, gg, kdv, ay, grand: toplam, kur: null, peyzaj: peyzajTL,
      disiplin: { ins: insTL, mek: mekTL, elk: elkTL, ins_pct: pct.ins, mek_pct: pct.mek, elk_pct: pct.elk },
      adamgun: { ins: md.ins, mek: md.mek, elk: md.elk, top, isciAvg: Math.round(top / G / ay) },
      insKir: C.insKir.map(([ad, p]) => ({ ad, tl: insTL * p, pct: p })),
      dis, cf, wf
    };
  }

  export { calc, resample };
