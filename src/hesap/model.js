/* =====================================================================================
 * MALİYET MODELİ — hesap çekirdeği (Faz 1)
 * Saf fonksiyon: calc(girdi, katsayilar) -> hesapla.php JSON şemasında çıktı.
 * Arayüzden bağımsızdır; React ve Netlify fonksiyonları aynı dosyayı kullanır.
 *
 * Katsayıların kökeni: Faz 0/1 ölçüm çalışması (test/kalibrasyon/faz0/RAPOR.md); bundan sonra model bağımsız geliştirilir.
 * Girdiler büyük ölçüde AYRILABİLİR çarpanlardır. Birimler ₺/m² (bölgesiz, İstanbul = 1):
 *
 *   R      = ölçek(alan)       ins ₺/m² = a + b·ln(alan), 500 m² .. tavan arası; tavan üstü sabit; 500 m² altı tablo. R = ölçek(alan)/ölçek(ref.alan)
 *   m      = kat tablosu(kat)  ins toplam ₺/m² oranı (kat 5 = 1);  mb = 1 + (min(bina,tavan)−1)·blokBasamağı(kat)   (basamak kat arttıkça küçülür: tablo)
 *   Fy     = 1 + katy.etki·(katy − ref.katy);   Fh = hız maliyet çarpanı;   Z = segment çarpanı (seçenek birimlerini ölçekler)
 *   Fku    = 1 + (m−1)/opsiyonOrani            ek kalemler (ilave, iksa, fiyat farkı) için kat çarpanı;  Fbu = 1 + (mb−1)/opsiyonOrani
 *   yapı   = taban.ins · seg.ins · Fk · Fb · Fnizam · Fotp      Fk, Fb: toplam oranın iksa payı ayrıldıktan sonraki yapı karşılığı
 *   ek     = Fku·Fbu · [ Z·Σ secenek.ins[k]·(seçim_k−1)  +  ilaveCarpan·(ilaveler + iksa + fiyat farkları) ]
 *   ins₺/m² = R·Fy·Fh · (yapı + ek)
 *   mek₺/m² = R·Fh · (taban.mek·seg.mek + Z·Σ secenek.mek[k]·(seçim_k−1) + ilaveCarpan·klima)      (kat/blok/kat yüksekliğinden bağımsız)
 *   elk₺/m² = R·Fh · (taban.elk·seg.elk + ilaveCarpan·(akıllı ev + GES·clamp(ref.kat/kat, ges.katMin, ges.katMax)))
 *   kırılım  = ins₺/m² bileşenleri 4 kaleme dağıtılır (toplam değişmez): taban = yapı + Fku·Fbu·ilaveCarpan·ref.iksa → insKir paylarıyla;
 *              seçenek ve ilave farkları (Z·secenek.ins·(seçim−1), ilaveCarpan·ilave, iksa/fiyat farkları) insKirEsle[kalem] ile ilgili kaleme eklenir; hepsi R·Fy·Fh·bolge·eff ile ölçeklenir
 *   peyzaj₺ = max(0, arsa − alan/kat) · peyzaj · kur            (₺ gibi etiketli ama kur çarpanlı; arsa taban alanından küçükse 0)
 *   disiplin₺ = bölge · (₺/m² · (alan − nondaireCarpan·daireDışı))   (+ peyzaj, inşaata)
 *   gg = imalat·GG% ; kdv = (imalat + gg·(1−ggKdvDisi))·KDV% ; toplam = imalat + gg + kdv    
 *   süre(ay) = yuvarla( (a + b·ln alan)·hız.sure·(1+(bn−1)·süre basamağı(kat))·(1+kat·min(max(kat−10,0), katTavan−10)) + seg.ay + otp.yokAy ), min..max
 *   adam-gün = alan · [ ag.ins·seg·(1+ag.katOrani·(m−1))·(1+(bn−1)·ag basamağı(kat)) + seçenek payları + iksa/demir payı ] + mek + elk   (alandan ve fiyattan bağımsız m² başına)
 *              seçenek payı = ag.<k>·(seçim_k − segment paketinin seçimi_k): seg.agIns/agMek paket seçimlerini zaten içerir (A paketinde hepsi 1)
 *   nakit akışı KDV DAHİL toplam üzerinden, disiplin (ins/mek/elk) imalat payına göre dağıtılır; aylık üretim = disiplinPayı·aylıkİşçi/Σprofil
 *   ödeme: p[i+1] = hakedisOrani·üretim[i]; p[ay+1] = teminatAy1·Σ; p[ay+2] = teminatAy2·Σ
 *
 * DIŞ MALİYETLER (kira/taşınma): DIS_MALIYET = true iken genel toplama eklenir (r.dis.genel = toplam + kira + taşınma); false iken hesaba/ekrana girmez.
 *   malik = form ?? yuvarla(alan/dis.malikM2); kiraAy = form ?? yuvarla(ay·dis.kiraSureOrani); kira = kiraBirim·malik·kiraAy; taşınma = tasinmaBirim·malik
 *
 * Yeni bir hesap mantığı eklenirken: formülü buraya, açıklamasını katsayi-etiketleri.js'e, düğümünü src/harita/harita.js'e, kaydını CLAUDE.md §5b'ye yazın.
 * ===================================================================================== */

export const DIS_MALIYET = true;   // kira yardımı + taşınma: inşaat toplamına (imalat+GG+KDV) EKLENİR, KDV/GG uygulanmaz; false → kapatır (kod ve katsayılar yerinde)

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

/* tablo[k-1] doğrusal ara değerli (k 1..tablo.length) */
const tablo = (t, k) => { const x = Math.min(t.length, Math.max(1, k)), i = Math.floor(x), f = x - i; return i >= t.length ? t[t.length - 1] : t[i - 1] + (t[i] - t[i - 1]) * f; };

/* (x[i], y[i]) noktaları arasında doğrusal ara değer, uçlarda sabit */
const ara = (x, y, v) => { if (v <= x[0]) return y[0]; for (let i = 1; i < x.length; i++) if (v <= x[i]) return y[i - 1] + (y[i] - y[i - 1]) * (v - x[i - 1]) / (x[i] - x[i - 1]); return y[y.length - 1]; };

/* alan ölçeği: A paketi, kat 5, ins ₺/m² (iksa dahil); 500 m² altında sert prim (tablo, ln(alan)'da doğrusal ara değer) */
export function olcekDegeri(alan, O) {
  const f = x => O.a + O.b * Math.log(x);
  if (alan >= O.tavan) return f(O.tavan);
  if (alan >= 500) return f(alan);
  const xs = [...O.kucukAlan, 500], ys = [...O.kucukDeger, f(500)], a = Math.max(xs[0], alan);
  let i = 0; while (i < xs.length - 2 && a > xs[i + 1]) i++;
  const t = (Math.log(a) - Math.log(xs[i])) / (Math.log(xs[i + 1]) - Math.log(xs[i]));
  return ys[i] + (ys[i + 1] - ys[i]) * t;
}

function calc(g, C) {
  const R0 = C.ref, bolge = g.bolge || 1, U0 = C.ilaveCarpan;
  const alan = Math.max(0, +g.alan || 0), kat = g.kat || R0.kat, bina = g.bina || 1, katy = g.katy || R0.katy;
  const nd = Math.min(alan, Math.max(0, +g.nondaire || 0)), daire = alan - nd, eff = alan - C.nondaireCarpan * nd;   // maliyette daire dışı alan yarım sayılır
  const otpVar = g.otp !== 'yok', sg = C.seg[g.seg] || C.seg.A, Z = sg.z, H = C.hiz[g.hiz] || C.hiz.normal;
  const secv = k => (g[k] || 1) - 1;   // seçenek çarpanı − 1 (0 ya da boş = varsayılan)

  // --- ölçek, kat, blok, kat yüksekliği ---
  const R = olcekDegeri(Math.max(alan, 1), C.olcek) / olcekDegeri(R0.alan, C.olcek);
  const m = tablo(C.kat.tablo, kat), bn = Math.min(bina, C.bina.tavan), B = C.bina, mb = 1 + (bn - 1) * ara(B.kat, B.ins, kat);
  const ko = C.kat.opsiyonOrani, Fku = 1 + (m - 1) / ko, Fbu = 1 + (mb - 1) / ko;
  const S0 = C.taban.ins, I0 = U0 * R0.iksa, mn = C.nizam[g.niz] || 1;
  const yapiOran = (toplamOran, Fu) => (toplamOran * (S0 + I0) - I0 * Fu) / S0;           // toplam ₺/m² oranından ek kalem (iksa) payını ayır
  const Fk = yapiOran(m, Fku), Fb = yapiOran(mb, Fbu), Fn = yapiOran(mn, 1);
  const Fy = 1 + C.katy.etki * (katy - R0.katy), Fh = H.maliyet, Fotp = otpVar ? 1 : C.otp.yokCarpan;

  // --- inşaat birimi ---
  const yapi = S0 * sg.ins * Fk * Fb * Fn * Fotp;
  const optIns = Z * Object.entries(C.secenek.ins).reduce((t, [k, v]) => t + v * secv(k), 0);
  const ilaveIns = (g.panjur || 0) + (g.ankastre || 0) + (g.tezgah || 0) + (g.kapidolap || 0) + (g.asmatavan || 0);
  const iksaNom = otpVar ? (g.iksa == null ? R0.iksa : g.iksa) : 0;
  const F = C.fiyat, fb = g.fbeton > 0 ? g.fbeton : F.beton0, fd = g.fdemir > 0 ? g.fdemir : F.demir0, demir = g.demir || R0.demir;
  const betonFark = F.betonM3 * (fb - F.beton0), demirFark = F.demirM3 * (demir * fd - R0.demir * F.demir0) / 1000;
  const hafriyatFark = g.fhafriyat > 0 && otpVar ? F.hafriyatM3 * (g.fhafriyat - F.hafriyat0) : 0;
  const ek = Fku * Fbu * (optIns + U0 * (ilaveIns + iksaNom + betonFark + demirFark + hafriyatFark));
  const insM2 = R * Fy * Fh * (yapi + ek);
  // kırılım (₺/m², ölçek öncesi): taban pay + farklar ilgili kaleme; Σ = yapi + ek
  const fk = Fku * Fbu, KE = C.insKirEsle, kal = C.insKir.map(([, p]) => p * (yapi + fk * U0 * R0.iksa));
  const kaleme = (k, v) => { kal[KE[k] ?? 0] += v; };
  for (const [k, v] of Object.entries(C.secenek.ins)) kaleme(k, fk * Z * v * secv(k));
  for (const k of ['panjur', 'ankastre', 'tezgah', 'kapidolap', 'asmatavan']) kaleme(k, fk * U0 * (g[k] || 0));
  kaleme('iksa', fk * U0 * (iksaNom - R0.iksa)); kaleme('fbeton', fk * U0 * betonFark); kaleme('fdemir', fk * U0 * demirFark); kaleme('fhafriyat', fk * U0 * hafriyatFark);

  // --- mekanik / elektrik birimi (kat, blok, kat yüksekliğinden bağımsız) ---
  const optMek = Z * Object.entries(C.secenek.mek).reduce((t, [k, v]) => t + v * secv(k), 0);
  const mekM2 = R * Fh * (C.taban.mek * sg.mek + optMek + U0 * (g.klima || 0));
  const gesKat = Math.min(C.ges.katMax, Math.max(C.ges.katMin, R0.kat / kat));   // GES çatı alanı: kat sayısıyla ters orantılı, sınırlı
  const elkM2 = R * Fh * (C.taban.elk * sg.elk + U0 * ((g.akilli || 0) + (g.ges || 0) * gesKat));

  // --- bedeller ---
  const peyzajTL = bolge * Math.max(0, (+g.arsa || 0) - alan / kat) * (g.peyzaj || 0) * C.peyzaj.kur;
  const insTL = bolge * insM2 * eff + peyzajTL, mekTL = bolge * mekM2 * eff, elkTL = bolge * elkM2 * eff;
  const imalat = insTL + mekTL + elkTL;
  const gg = imalat * (g.gg == null ? 11 : g.gg) / 100;
  const kdv = (imalat + gg * (1 - C.ggKdvDisi)) * (g.kdv == null ? 20 : g.kdv) / 100;
  const toplam = imalat + gg + kdv;

  // --- süre ---
  const S = C.sure, ayHam = (S.a + S.b * Math.log(Math.max(alan, 1))) * H.sure * (1 + (bn - 1) * ara(B.kat, B.ay, kat))
    * (1 + S.kat * Math.min(Math.max(kat - 10, 0), S.katTavan - 10)) + sg.ay + (otpVar ? 0 : C.otp.yokAy);
  const ay = Math.max(S.min, Math.min(S.max, Math.round(ayHam)));

  // --- dış maliyetler (DIS_MALIYET kapalıyken sıfır; form alanı boşsa katsayıdan otomatik) ---
  const D = C.dis, auto = (v, otomatik) => (v == null ? otomatik : Math.max(0, +v));
  const malik = auto(g.malik, Math.round(alan / D.malikM2)), kiraAy = auto(g.kiraAy, Math.round(ay * D.kiraSureOrani));
  const kiraBirim = auto(g.kira, D.kiraAylik), tasinmaBirim = auto(g.tasinma, D.tasinmaBirim);
  const kira = DIS_MALIYET ? kiraBirim * malik * kiraAy : 0, tasinma = DIS_MALIYET ? tasinmaBirim * malik : 0;
  const dis = { acik: DIS_MALIYET, malik, kiraAy, kiraBirim, tasinmaBirim, kira, tasinma, toplam: kira + tasinma, genel: toplam + kira + tasinma, malikM2: D.malikM2, sureOrani: D.kiraSureOrani };

  // --- adam-gün (alandan bağımsız m² başına; seçenekler sabit pay ekler) ---
  const A = C.ag, agK = (1 + (m - 1) * A.katOrani) * (1 + (bn - 1) * ara(B.kat, B.ag, kat));
  const sp = k => secv(k) - ((sg.paket || {})[k] ?? 1) + 1;   // seçim, segment paketinin kendi seçimine göre fark (agIns/agMek paket seçimlerini zaten içerir)
  const agInsM2 = (A.ins - A.iksa * R0.iksa) * sg.agIns * agK + A.cephe * sp('cephe') + A.parke * sp('parke') + A.islak * sp('islak') + A.beton * sp('beton')
    + A.demirKg * (demir - R0.demir) + A.iksa * iksaNom;
  const agMekM2 = A.mek * sg.agMek + A.mekIslak * sp('islak') + A.mekAsansor * sp('asansor'), agElkM2 = A.elk * sg.agElk;
  const md = { ins: agInsM2 * alan, mek: agMekM2 * alan, elk: agElkM2 * alan };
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
    ver: C.ver, toplam, m2: alan > 0 ? toplam / alan : 0, imalat, gg, kdv, ay, grand: toplam, kur: C.peyzaj.kur, peyzaj: peyzajTL,
    disiplin: { ins: insTL, mek: mekTL, elk: elkTL, ins_pct: pct.ins, mek_pct: pct.mek, elk_pct: pct.elk },
    adamgun: { ins: md.ins, mek: md.mek, elk: md.elk, top, isciAvg: Math.round(top / G / ay) },
    insKir: C.insKir.map(([ad], i) => { const tl = bolge * eff * R * Fy * Fh * kal[i] + (KE.peyzaj === i ? peyzajTL : 0); return { ad, tl, pct: insTL > 0 ? tl / insTL : 0 }; }),
    dis, cf, wf,
    ara: { bn, optMek, gesKat, agK, R, m, mb, Fku, Fbu, Fk, Fb, Fn, Fy, Fh, Fotp, Z, yapi, optIns, ek, insM2, mekM2, elkM2, eff, ayHam, agInsM2, agMekM2, agElkM2, peyzajTL, iksaNom, ilaveIns, betonFark, demirFark, hafriyatFark }
  };
}

export { calc, resample };
