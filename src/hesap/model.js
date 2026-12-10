/* =====================================================================================
 * MALİYET MODELİ — hesap çekirdeği
 * Saf fonksiyon: calc(girdi, katsayilar) -> sonuç nesnesi (toplam, süre, nakit akışı, adam-gün, kırılım…).
 * Arayüzden bağımsızdır; React ve Netlify fonksiyonları aynı dosyayı kullanır.
 *
 * POZ + MALZEME TABANLI (ileri hesap): taban birimler kalemlerin toplamıdır. Katsayı setindeki bloklar:
 *   poz      fiyatlı temel birimler: 'birim' (mutlak ₺) ya da 'oranli' (oran × baz poz); kalite işaretli pozlarda `kademe: {B, A, Aplus}` (segmentin kademesi seçilir; küresel kalite oranı YOK)
 *   kalem    inşaat/mek/elk ₺/m² satırı: bedel = fiyat × miktar × (1 + işçilik-makine-fire oranı `isc`);  kat: 'tam' (ins: yapı çarpanı Yf) | 'yok' (mek/elk)
 *            poz kalemi: fiyat = pozFiyat(poz, segment), miktar = kalem.miktar (demir: beton m³/m² × demirKg/1000 × fire)
 *            malzeme kalemi: fiyat = SEÇİLEN malzemenin birim fiyatı (g.sec[grup], boşsa segment paketi), miktar = grup miktarı (birim / sürücü), isc = grubun isc'si
 *            ov: formdaki açık birim fiyat (fbeton…) seçilen fiyatın yerine geçer;  otopark: otopark yoksa kalem düşer;  ges: bedel × çatı/kat sınırı
 *   malzeme  seçilebilir malzemelerin BİRİM FİYATLARI: malzeme.<grup> = { birim, surucu ('alan' m² inşaat | 'daire' daire sayısı), miktar (birim / sürücü), isc, ag: {seçenek: adam-gün/birim}, fiyat: {seçenek: ₺/birim} }
 *            Taban/referans seçim YOK: her seçenek tam bedeliyle girer. Daire sayısı = girilen (malik) ya da alan ÷ dis.malikM2 (yuvarlanmaz); tek kaynak.
 *   segment  = malzeme seçimi kombinasyonu + süre (ay) + paket dışı adam-gün (agIns/agMek/agElk, mutlak adam-gün/m²)
 * Birimler ₺/m² (bölgesiz, İstanbul = 1):
 *
 *   R      = ölçek(alan)       ins ₺/m² = a + b·ln(alan), 500 m² .. tavan arası; tavan üstü sabit; 500 m² altı tablo. R = ölçek(alan)/ölçek(ref.alan)
 *   m      = kat tablosu(kat)  ins toplam ₺/m² oranı (kat 5 = 1);  mb = 1 + (min(bina,tavan)−1)·blokBasamağı(kat)   (basamak kat arttıkça küçülür: tablo);  mn = nizam
 *   Yf     = m · mb · mn       inşaat yapı çarpanı (tüm inşaat kalemleri; ref.* yalnız eğrilerin 1,0 kabul edildiği kalibrasyon noktasıdır)
 *   Fy     = 1 + katy.etki·(katy − ref.katy);   Fh = hız maliyet çarpanı
 *   ins₺/m² = R·Fy·Fh · Yf · Σ inşaat kalemleri
 *   mek₺/m² = R·Fh · Σ mek kalemleri        elk₺/m² = R·Fh · Σ elk kalemleri      (kat/blok/kat yüksekliğinden bağımsız)
 *   kırılım  = kalem grupları (kirilim.gruplar): grup = Σ kalem·Yf, R·Fy·Fh·bolge·eff ile ölçeklenir; Σ grup = inşaat bedeli.  kalemler[] = her kalemin fiyat, miktar, ₺/m², ₺ ve payı
 *   peyzaj₺ = max(0, arsa − alan/kat) · peyzaj · kur            (₺ gibi etiketli ama kur çarpanlı; arsa taban alanından küçükse 0)
 *   disiplin₺ = bölge · (₺/m² · (alan − nondaireCarpan·daireDışı))   (+ peyzaj, inşaata)
 *   gg = imalat·GG% ; kdv = (imalat + gg·(1−ggKdvDisi))·KDV% ; toplam = imalat + gg + kdv
 *   süre(ay) = yuvarla( (a + b·ln alan)·hız.sure·(1+(bn−1)·süre basamağı(kat))·(1+kat·min(max(kat−10,0), katTavan−10)) + seg.ay + otp.yokAy ), min..max
 *   adam-gün/m² (ins) = (seg.agIns + Σ seçilen malzemenin ag × miktar) · agK + (iksa: kat/blok çarpansız) + ag.demirKg·(demir − demirKg);  agK = (1+ag.katOrani·(m−1))·(1+(bn−1)·ag basamağı(kat))
 *   adam-gün/m² (mek, elk) = seg.agMek/agElk + Σ seçilen malzemenin ag × miktar      (adam-gün = alan · m² başına; alandan ve fiyattan bağımsız)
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

/* poz fiyatı: kademeli poz (kademe: {B, A, Aplus}) segmentin kademesini, diğerleri 'birim' = mutlak ₺, 'oranli' = oran × baz poz fiyatı (bütçe yalnız baz pozu günceller) */
export function pozFiyat(P, id, seg = 'A', derin = 0) {
  const p = P[id];
  if (!p || derin > 5) return 0;
  if (p.kademe) return p.kademe[seg] ?? p.kademe.A ?? 0;
  return p.tur === 'oranli' ? p.oran * pozFiyat(P, p.baz, seg, derin + 1) : p.fiyat || 0;
}
/* malzeme birim fiyatı (₺/birim) */
export const malzemeFiyat = (C, grup, anahtar) => C.malzeme?.[grup]?.fiyat?.[anahtar] ?? 0;
/* malzeme grubunun m² inşaat alanı başına miktarı: miktar (birim / sürücü) × sürücü oranı. Sürücü 'daire' ise daire sayısı / alan (daire sayısı: girilen ya da alan ÷ dis.malikM2, yuvarlanmaz) */
export function malzemeMiktari(C, grup, alan, daire) {
  const M = C.malzeme[grup];
  if (M.surucu !== 'daire') return M.miktar;
  return M.miktar * (alan > 0 ? (daire ?? alan / C.dis.malikM2) / alan : 1 / C.dis.malikM2);
}
/* seçim kimliğinin anahtarı: grubun bağlı olduğu form alanı (ıslak hacim inşaat + tesisat tek seçim) ya da grubun kendisi */
const secimAnahtari = (C, grup) => C.malzeme[grup].alan || grup;
/* işçilik-makine-fire oranı: malzeme bağlı kalemde grubun, poz kalemde kalemin kendi yaprağı (yoksa 0) */
const iscOrani = (C, k) => (k.malzeme ? C.malzeme[k.malzeme].isc : k.isc) || 0;
/* kalemin birim fiyatı ve m² inşaat başına miktarı. o = { sec: seçim kimlikleri, seg, alan, daire, demir } */
function kalemFM(C, k, o) {
  if (k.malzeme) return [malzemeFiyat(C, k.malzeme, o.sec[secimAnahtari(C, k.malzeme)]), malzemeMiktari(C, k.malzeme, o.alan, o.daire)];
  const f = pozFiyat(C.poz, k.poz, o.seg);
  return [f, k.demirKg != null ? C.malzeme.beton.miktar * (o.demir || k.demirKg) / 1000 * k.fire : k.miktar];   // demir: beton m³/m² × kg/m³ × fire
}
const taban = C => ({ sec: C.segment.A.secimler, seg: 'A', alan: C.ref.alan, daire: null, demir: 0 });

/* kalem bedeli (₺/m², A paketi, varsayılan seçimler, fiyat bazı projesi): fiyat × miktar × (1 + işçilik oranı) */
export function kalemBedeli(C, k, o = taban(C)) { const [f, m] = kalemFM(C, k, o); return f * m * (1 + iscOrani(C, k)); }

/* taban birimleri (₺/m²): A paketi kalemlerinin toplamı (iksa ve ilaveler seçimlere göre dahil) */
export function tabanBirimleri(C) {
  const t = { ins: 0, mek: 0, elk: 0 }, o = taban(C);
  for (const k of Object.values(C.kalem)) t[k.dis] += kalemBedeli(C, k, o);
  return t;
}

function calc(g, C) {
  const R0 = C.ref, bolge = g.bolge || 1, KL = Object.entries(C.kalem).map(([id, k]) => ({ ...k, id }));
  const alan = Math.max(0, +g.alan || 0), kat = g.kat || R0.kat, bina = g.bina || 1, katy = g.katy || R0.katy;
  const nd = Math.min(alan, Math.max(0, +g.nondaire || 0)), daire = alan - nd, eff = alan - C.nondaireCarpan * nd;   // maliyette daire dışı alan yarım sayılır
  const otpVar = g.otp !== 'yok', sg = C.segment[g.seg] || C.segment.A, H = C.hiz[g.hiz] || C.hiz.normal;
  const sec = { ...sg.secimler, ...g.sec };   // seçilen malzeme kimlikleri (formdan; boşsa segment paketi)
  const daireSay = g.malik != null ? Math.max(0, +g.malik) : alan / C.dis.malikM2;   // miktar sürücüsü: daire sayısı (yuvarlanmaz; dış maliyet yuvarlısını kullanır)
  const o = { sec, seg: g.seg in C.segment ? g.seg : 'A', alan, daire: daireSay, demir: g.demir };

  // --- ölçek, kat, blok, kat yüksekliği ---
  const R = olcekDegeri(Math.max(alan, 1), C.olcek) / olcekDegeri(R0.alan, C.olcek);
  const m = tablo(C.kat.tablo, kat), bn = Math.min(bina, C.bina.tavan), B = C.bina, mb = 1 + (bn - 1) * ara(B.kat, B.ins, kat);
  const mn = C.nizam[g.niz] || 1, Yf = m * mb * mn;   // inşaat yapı çarpanı: kat tablosu × blok × nizam
  const Fy = 1 + C.katy.etki * (katy - R0.katy), Fh = H.maliyet;
  const gesKat = Math.min(C.ges.katMax, Math.max(C.ges.katMin, R0.kat / kat));   // GES çatı alanı: kat sayısıyla ters orantılı, sınırlı

  // --- kalemler: bedel = seçilen fiyat × miktar × (1 + işçilik oranı); ins kalemleri Yf ile çarpılır ---
  const L = { ins: 0, mek: 0, elk: 0 }, gKal = C.kirilim.gruplar.map(() => 0), KB = [], agM = { ins: 0, insS: 0, mek: 0, elk: 0 };   // insS: kat/blok çarpanı almayan (iksa)
  let betonFark = 0, demirFark = 0, hafriyatFark = 0;
  for (const k of KL) {
    if (k.otopark && !otpVar) continue;
    const [f0, mk] = kalemFM(C, k, o), isc = 1 + iscOrani(C, k), f = k.ov && g[k.ov] > 0 ? g[k.ov] : f0;   // ov: formdaki açık birim fiyat seçilen fiyatın yerine geçer
    const b = f * mk * isc * (k.ges ? gesKat : 1);
    if (f !== f0) { const d = (f - f0) * mk * isc; if (k.id === 'beton') betonFark = d; else if (k.id === 'demir') demirFark = d; else hafriyatFark = d; }
    L[k.dis] += b;
    if (k.dis === 'ins') gKal[k.grup] += b;
    if (k.malzeme) agM[k.dis === 'ins' && C.malzeme[k.malzeme].agKatsiz ? 'insS' : k.dis] += (C.malzeme[k.malzeme].ag?.[sec[secimAnahtari(C, k.malzeme)]] || 0) * mk;   // adam-gün/m²
    KB.push({ k, b, f, mk });
  }

  // --- inşaat birimi ---
  const yapi = L.ins * Yf, insM2 = R * Fy * Fh * yapi;
  const kal = gKal.map(t => t * Yf);   // kırılım (₺/m², ölçek öncesi): kalem grupları; Σ = yapi

  // --- mekanik / elektrik birimi (kat, blok, kat yüksekliğinden bağımsız) ---
  const mekM2 = R * Fh * L.mek, elkM2 = R * Fh * L.elk;

  // --- bedeller ---
  const peyzajTL = bolge * Math.max(0, (+g.arsa || 0) - alan / kat) * (g.peyzaj || 0) * C.peyzaj.kur;
  const insTL = bolge * insM2 * eff + peyzajTL, mekTL = bolge * mekM2 * eff, elkTL = bolge * elkM2 * eff;
  const imalat = insTL + mekTL + elkTL;
  const gg = imalat * (g.gg == null ? 11 : g.gg) / 100;
  const kdv = (imalat + gg * (1 - C.ggKdvDisi)) * (g.kdv == null ? 20 : g.kdv) / 100;
  const toplam = imalat + gg + kdv;
  const kalemler = KB.map(({ k, b, f, mk }) => { const tl = bolge * eff * R * Fh * b * (k.dis === 'ins' ? Fy * Yf : 1); return { id: k.id, ad: k.ad, dis: k.dis, grup: k.grup, fiyat: f, miktar: mk, bedelM2: b, tl, pay: imalat > 0 ? tl / imalat : 0 }; });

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

  // --- adam-gün (alandan bağımsız m² başına): paket dışı işler (segment) × kat/blok + seçilen malzemelerin adam-gün/birim × miktar ---
  const A = C.ag, agK = (1 + (m - 1) * A.katOrani) * (1 + (bn - 1) * ara(B.kat, B.ag, kat));
  const kd = C.kalem.demir?.demirKg, demir = g.demir || kd;
  const agInsM2 = (sg.agIns + agM.ins) * agK + agM.insS + A.demirKg * (demir - kd), agMekM2 = sg.agMek + agM.mek, agElkM2 = sg.agElk + agM.elk;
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
    insKir: C.kirilim.gruplar.map((ad, i) => { const tl = bolge * eff * R * Fy * Fh * kal[i] + (C.kirilim.peyzaj === i ? peyzajTL : 0); return { ad, tl, pct: insTL > 0 ? tl / insTL : 0 }; }),
    kalemler, dis, cf, wf,
    ara: { bn, gesKat, tamIns: L.ins, tamMek: L.mek, tamElk: L.elk, agK, R, m, mb, mn, Yf, Fy, Fh, yapi, insM2, mekM2, elkM2, eff, ayHam, agInsM2, agMekM2, agElkM2, peyzajTL, daireSay, betonFark, demirFark, hafriyatFark }
  };
}

export { calc, resample };
