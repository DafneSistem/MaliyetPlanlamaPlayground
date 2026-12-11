/* HESAP HARİTASI — hesap motorunun (model.js) görsel haritasının TEK veri kaynağı. Saf veri, arayüzden bağımsızdır.
 *
 * Her düğüm: bir hesap adımı, girdi ya da katsayı grubu. Oklar `girdi` listesinden çizilir (kimden → kime).
 *   id      benzersiz anahtar            kol   sütun (0 = girdi, 1 = katsayı, 2.. = hesap; ok her zaman soldan sağa → kaynağın kolu < hedefin kolu)
 *   tur     'girdi' | 'katsayi' | 'hesap'  (rengi belirler)
 *   formul  satır satır formül (model.js ile birebir aynı)
 *   ornek   GÜNCEL girdi/katsayıların sayılarıyla satırlar: `o => [...]`, o = { g (girdi), r (calc çıktısı), C (katsayılar) }. Sayılar hesaptan canlı üretilir (statik metin yok).
 *   ekran   (ops.) bu değerin ekranda görüldüğü yer
 *
 * CANLI: harita arayüzde formdaki GÜNCEL girdiyle (g) ve katsayı panelindeki GÜNCEL katsayılarla (C) hesaplanmış r'yi alır; formu ya da paneli değiştirince harita da değişir.
 * ORNEKLER yalnız dizin/test senaryosudur (arayüzde gösterilmez): değişken dizini ve NaN denetimi için farklı girdi dallarını kapsar.
 *
 * DEĞİŞKENLER: formul/ornek satırlarında `{ad}` biçiminde yazılan her ad TIKLANABİLİR değişkendir; tıklanınca tüm kutularda vurgulanır.
 *   Ad, model.js'teki değişken/katsayı yoludur (ör. {elkTL}, {ref.alan}). Her ad için bir açıklama ZORUNLUDUR: katsayılar için katsayi-etiketleri.js,
 *   diğerleri (girdi / ara hesap) aşağıdaki DEGISKEN tablosu; test/test.js eksik açıklamayı yakalar. Düz sözcüklere ({} olmadan) tıklanmaz.
 *
 * KURAL (CLAUDE.md §5b): hesaba yeni bir mantık eklendiğinde buraya da düğüm eklenir; formül model.js'teki ile birebir aynı olmalı. */
import { KATSAYI_ETIKET } from '../katsayi/katsayi-etiketleri.js';
import { calc, DIS_MALIYET, olcekDegeri } from '../hesap/model.js';
import { girdiyeCevir, paketUygula, PILL, SEGAD, varsayilanForm } from '../hesap/alanlar.js';
import VARSAYILAN from '../katsayi/setler/varsayilan.json' with { type: 'json' };

/* ---------- dizin/test senaryoları (arayüzde gösterilmez) ---------- */
export const ORNEKLER = [
  { id: 'taban', ad: 'Taban', ozet: '3.000 m² · 5 kat · 1 blok · Standart · İstanbul', seg: 'A', ov: {},
    ne: 'Taban nokta: tüm seçimler varsayılan, tüm çarpanlar 1,00 civarındadır; diğer örnekler bu noktadan sapmayı gösterir.' },
  { id: 'buyuk', ad: 'Büyük, çok bloklu', ozet: '24.000 m² · 10 kat · 4 blok · Ekonomik+ · hızlı', seg: 'B', ov: { alan: '24000', kat: '10', bina: '4', hiz: 'hizli', gg: '12' },
    ne: 'Ölçek eğrisi (büyük alanda ₺/m² düşer), kat tablosu, blok basamağı (kata bağlı), hız ve süre modelini birlikte sınar. GG %12.' },
  { id: 'luks', ad: 'Lüks, derin iksa, daire dışı alan', ozet: '6.000 m² · 7 kat · 2 blok · A+ · ayrık · iksa 750 · Ankara', seg: 'Aplus',
    ov: { alan: '6000', kat: '7', bina: '2', niz: 'ayrik', arsa: '4000', nondaire: '800', iksa: 'fore', peyzaj: '85', bolge: 'ankara', ges: 'var' },
    ne: 'A+ paketi (seçim kombinasyonu), ayrık nizam, iksa farkı, GES (kata bağlı), daire dışı alan, arsa/peyzaj ve bölge çarpanını birlikte sınar.' }
];

/** Üç örneği verilen katsayı setiyle hesaplar → [{...örnek, g, r}] */
export function ornekHesapla(C) {
  return ORNEKLER.map(e => {
    const f = paketUygula(varsayilanForm(C), e.seg, C); Object.assign(f, e.ov);
    const g = girdiyeCevir(f, 'pro', C);
    return { ...e, g, r: calc(g, C), C };
  });
}

/* ---------- gösterim yardımcıları ---------- */
const t = (x, n = 0) => (+x).toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n });
const NIZAM = Object.fromEntries(PILL.niz.sec.map(s => [s.k, s.ad])), HIZ = Object.fromEntries(PILL.hiz.sec.map(s => [s.k, s.ad]));
const BOLGE = { 1: 'İstanbul', 0.99: 'İzmir', 0.98: 'Ankara', 0.97: 'Bursa/Marmara', 0.94: 'İç Anadolu', 0.95: 'Karadeniz', 0.91: 'Doğu/GD' };
const OPS = ['cephe', 'dograma', 'korkuluk', 'parke', 'islak', 'cati', 'asansor', 'beton'];

export const TUR = { girdi: 'Girdi (formdan)', katsayi: 'Katsayı (panelden)', hesap: 'Hesap adımı' };
export const KOLON_AD = ['Girdiler (form)', 'Katsayılar (panel)', 'Ön hesaplar', 'Yapı ve ek kalemler', 'İnşaat birimi (₺/m²)', 'Disiplin bedeli', 'İmalat · adam-gün', 'Genel gider · işçi', 'KDV', 'Toplam', 'Nakit akışı'];

/* Katsayı OLMAYAN değişkenlerin açıklaması: ad → [tür ('girdi' | 'hesap' | 'katsayi'), açıklama]. Katsayılar katsayi-etiketleri.js'ten gelir. */
export const DEGISKEN = {
  // girdiler (form)
  alan: ['girdi', 'Toplam inşaat alanı (m², brüt; otopark ve bodrum dahil)'], nondaire: ['girdi', 'Daire niteliğinde olmayan alan (m²): otopark, depo, sığınak'],
  kat: ['girdi', 'Kat sayısı'], bina: ['girdi', 'Blok sayısı'], katy: ['girdi', 'Kat yüksekliği (m)'],
  seg: ['girdi', 'Segment paketi: Ekonomik+ (B) / Standart (A) / A+ Lüks (Aplus); elle değiştirince "Özel" (taban segmenti korunur). Seçenekleri (cephe, parke…) doldurur'],
  niz: ['girdi', 'Nizam: ayrık / köşe / 1 bitişik / 2 bitişik'], otp: ['girdi', 'Bodrum + otopark var mı (var / yok)'], hiz: ['girdi', 'İnşaat hızı: hızlı / normal / ekonomik'],
  bolge: ['girdi', 'Bölge çarpanı (katsayı setinde bolge.<kimlik>; İstanbul = 1,00 … Doğu/GD = 0,91); tüm imalat bedelini çarpar, süreyi ve adam-günü değil'],
  beton: ['girdi', 'Seçilen beton sınıfı (kimlik: c30 / c35 / c40); birim fiyatı malzeme.beton.fiyat'], cephe: ['girdi', 'Seçilen cephe malzemesi (kimlik: boya, mantolama, seramik, prekast, cam)'], dograma: ['girdi', 'Seçilen doğrama (pvc / aluminyum)'],
  korkuluk: ['girdi', 'Seçilen korkuluk (metal / cam)'], parke: ['girdi', 'Seçilen parke (laminat … masif)'], islak: ['girdi', 'Seçilen ıslak hacim (ekonomik / orta / lüks); inşaat ve tesisat grupları aynı seçimi kullanır'],
  seramik: ['girdi', 'Seçilen seramik / kaplama varyantı (yerli / granit / porselen)'], mutfak: ['girdi', 'Seçilen mutfak dolabı varyantı (melamin / akrilik / lake)'], boya: ['girdi', 'Seçilen boya varyantı (plastik / ipek / ithal)'],
  isitma: ['girdi', 'Seçilen ısıtma varyantı (kombi / merkezi / yerden; mekanik)'], aydinlatma: ['girdi', 'Seçilen anahtar-priz serisi varyantı (standart / tasarım / ithal; elektrik)'], ortakAlan: ['girdi', 'Seçilen ortak alan varyantı (mermer / granit / ithal)'],
  cati: ['girdi', 'Seçilen çatı (teras / kiremit / kenet)'], asansor: ['girdi', 'Seçilen asansör (yerli / kaliteli / ithal)'],
  iksa: ['girdi', 'Seçilen iksa / temel (radye … ankrajlı); otopark yoksa uygulanmaz'], demir: ['girdi', 'Demir yoğunluğu (kg/m³ beton; boşsa kalem.demir.demirKg)'],
  fbeton: ['girdi', 'Açık beton fiyatı (₺/m³; boşsa seçilen malzeme fiyatı)'], fdemir: ['girdi', 'Açık demir fiyatı (₺/ton; boşsa seçilen malzeme fiyatı)'], fhafriyat: ['girdi', 'Açık hafriyat fiyatı (₺/m³; boşsa seçilen malzeme fiyatı)'],
  panjur: ['girdi', 'Seçilen motorlu panjur (yok / var)'], ankastre: ['girdi', 'Seçilen ankastre set (yok / temel / tam)'], akilli: ['girdi', 'Seçilen akıllı ev (yok / var; elektrik)'], ges: ['girdi', 'Seçilen GES (yok / var; elektrik; etkisi kata bağlı)'],
  kapidolap: ['girdi', 'Seçilen kapı & dolap (mdf / lake / lakeluks)'], tezgah: ['girdi', 'Seçilen mutfak tezgâhı (standart / porselen)'], asmatavan: ['girdi', 'Seçilen asma tavan (yok / standart / tüm mekanlar)'], klima: ['girdi', 'Seçilen klima (yok / 1 / 2 adet; mekanik)'],
  arsa: ['girdi', 'Arsa alanı (m², isteğe bağlı; peyzaj hesabı için)'], peyzaj: ['girdi', 'Peyzaj birimi (₺/m²)'],
  'GG%': ['girdi', 'Genel gider oranı (%)'], 'KDV%': ['girdi', 'KDV oranı (%)'],
  malik: ['girdi', 'Daire / malik sayısı. Boşsa alan ÷ dis.malikM2 (daire başına malzemelerde yuvarlanmaz, kira/taşınmada yuvarlanır)'], kiraAy: ['girdi', 'Kira yardımı süresi (ay). Boşsa inşaat süresi × dis.kiraSureOrani ile otomatik'],
  kiraBirim: ['girdi', 'Kira yardımı, malik başına aylık (₺). Formdaki "Kira ₺/ay"; boşsa dis.kiraAylik'], tasinmaBirim: ['girdi', 'Taşınma masrafı, malik başına tek sefer (₺). Formdaki "Taşınma ₺"; boşsa dis.tasinmaBirim'],
  kalem: ['katsayi', 'POZ listesi: her kalemin malzeme grubu, çarpanı (kalem.<id>.miktar, birim / sürücü) ve sürücüsü (alan | daire); bedel = seçilen malzeme fiyatı × çarpan × sürücü'],
  malzeme: ['katsayi', 'Malzemeler = yalnız bitmiş (işçilik dahil) birim fiyat: malzeme.<grup>.fiyat.<seçenek> (₺/birim) ve adam-gün/birim (.ag); kalite = seçenek (varyant); tek seçenekli grup (fiyat.tek) = eski poz; çarpan ve sürücü pozdadır (kalem.*)'],
  segment: ['katsayi', 'Segment ön ayarı: seçim kombinasyonu, süre, paket dışı adam-gün (segment.<paket>.*); kalite etkisi yalnız malzeme seçimlerinden gelir'],
  kirilim: ['katsayi', 'Kırılım grupları: Kaba Yapı · Kaba İnce · İnce Yapı · Cephe & Doğrama; kalem.*.grup bu sıraya göre dağıtır'],
  // katsayı tabloları (tek yoldan okunmayanlar)
  nizam: ['katsayi', 'Nizam çarpanı tablosu: ayrık 1,012 · köşe 1,005 · 1 bitişik 1,000 · 2 bitişik 0,991 (nizam.*)'],
  'hiz.maliyet': ['katsayi', 'Seçili hızın maliyet çarpanı: hızlı 1,04 · normal 1,00 · ekonomik 0,98 (hiz.*.maliyet)'],
  'hiz.sure': ['katsayi', 'Seçili hızın süre çarpanı: hızlı 0,81 · normal 1,00 · ekonomik 1,19 (hiz.*.sure)'],
  'seg.ay': ['katsayi', 'Seçili segmentin süre farkı, ay (segment.<paket>.ay)'],
  'seg.agIns': ['katsayi', 'Seçili segmentin paket dışı inşaat adam-günü (adam-gün/m²)'], 'seg.agMek': ['katsayi', 'Seçili segmentin paket dışı mekanik adam-günü (adam-gün/m²)'], 'seg.agElk': ['katsayi', 'Seçili segmentin elektrik adam-günü (adam-gün/m²)'],
  // hesap sonuçları
  nd: ['hesap', 'Daire dışı alan = min(alan, nondaire) (m²)'], daire: ['hesap', 'Daire alanı = alan − daire dışı alan (m²)'], eff: ['hesap', 'Maliyette sayılan alan = alan − nondaireCarpan × daire dışı alan (m²)'],
  R: ['hesap', 'Ölçek çarpanı = ölçek(alan) ÷ ölçek(ref.alan): büyük binada ₺/m² düşer; 500 m² altında sert yükselir'],
  m: ['hesap', 'Kat çarpanı: kat tablosundan toplam inşaat ₺/m² oranı (kat 5 = 1)'], mb: ['hesap', 'Blok çarpanı: 1 + (blok − 1) × blok basamağı(kat)'],
  Yf: ['hesap', 'İnşaat yapı çarpanı = kat çarpanı × blok çarpanı × nizam çarpanı (tüm inşaat kalemlerini çarpar)'], daireSay: ['hesap', 'Daire sayısı (miktar sürücüsü) = form değeri ya da alan ÷ dis.malikM2 (yuvarlanmaz)'],
  Fy: ['hesap', 'Kat yüksekliği çarpanı = 1 + katy.etki × (katy − ref.katy)'], Fh: ['hesap', 'Hız maliyet çarpanı (ins, mek, elk hepsini çarpar)'],
  kalemler: ['hesap', 'Kalem dökümü: her kalemin fiyatı, miktarı, ₺/m² bedeli ve imalat içindeki payı (r.kalemler)'],
  tamIns: ['hesap', 'İnşaat kalemlerinin toplamı (₺/m²): seçilen fiyat × miktar × (1 + ek gider oranı); otopark yoksa otopark kalemleri düşer'],
  tamMek: ['hesap', 'Mekanik kalemlerinin toplamı (₺/m²)'], tamElk: ['hesap', 'Elektrik kalemlerinin toplamı (₺/m²); GES kalemi çatı/kat sınırıyla çarpılır'],
  yapi: ['hesap', 'Yapı birimi (₺/m²) = inşaat kalemleri toplamı × Yf'],
  betonFark: ['hesap', 'Girilen beton fiyatının seçilen fiyattan farkı (₺/m², işçilik dahil)'], demirFark: ['hesap', 'Girilen demir fiyatının seçilen fiyattan farkı (₺/m², işçilik dahil)'], hafriyatFark: ['hesap', 'Girilen hafriyat fiyatının poz fiyatından farkı (₺/m², işçilik dahil; otopark varsa)'],
  insM2: ['hesap', 'İnşaat birimi, nihai (₺/m²) = R × Fy × Fh × yapı'], mekM2: ['hesap', 'Mekanik birimi (₺/m²)'], elkM2: ['hesap', 'Elektrik birimi (₺/m²)'],
  gesKat: ['hesap', 'GES etkisinin kat katsayısı = min(ges.katMax, max(ges.katMin, ref.kat ÷ kat))'],
  peyzajTL: ['hesap', 'Peyzaj bedeli (₺) = bölge × max(0, arsa − alan ÷ kat) × peyzaj × kur'],
  insTL: ['hesap', 'İnşaat bedeli (₺), peyzaj dahil'], mekTL: ['hesap', 'Mekanik bedeli (₺)'], elkTL: ['hesap', 'Elektrik bedeli (₺)'], imalat: ['hesap', 'İmalat (₺) = inşaat + mekanik + elektrik (GG ve KDV hariç)'],
  agK: ['hesap', 'İnşaat adam-günü kat × blok çarpanı'], agInsM2: ['hesap', 'İnşaat adam-günü (adam-gün/m²)'], agMekM2: ['hesap', 'Mekanik adam-günü (adam-gün/m²)'], agElkM2: ['hesap', 'Elektrik adam-günü (adam-gün/m²)'],
  'md.ins': ['hesap', 'İnşaat adam-günü'], 'md.mek': ['hesap', 'Mekanik adam-günü'], 'md.elk': ['hesap', 'Elektrik adam-günü'], 'md.top': ['hesap', 'Toplam adam-gün'],
  profil: ['hesap', 'Aylık işçi profili: 13 aylık eğri, proje süresine yeniden örneklenmiş (Σ = 1)'], isci: ['hesap', 'Aylık işçi sayısı (disiplin başına)'], ortIsci: ['hesap', 'Ortalama günlük işçi sayısı'],
  pay: ['hesap', 'Disiplin payı = disiplin bedeli ÷ imalat (inşaat, mek, elk)'], Dt: ['hesap', 'Disiplin başına KDV dahil bedel = toplam × pay'], uretim: ['hesap', 'Aylık üretim (KDV dahil hakediş)'], odeme: ['hesap', 'Aylık ödeme (hakediş gecikmesi + teminat dilimleri)'],
  gg: ['hesap', 'Genel gider (₺) = imalat × GG%'], kdvMatrah: ['hesap', 'KDV matrahı = imalat + GG\'nin KDV\'ye giren kısmı'], kdv: ['hesap', 'KDV (₺)'], toplam: ['hesap', 'Toplam, KDV dahil (₺): yalnız inşaat maliyeti'], birim: ['hesap', 'Birim maliyet (₺/m²) = toplam ÷ alan'],
  ayHam: ['hesap', 'Yuvarlanmamış süre (ay)'], ay: ['hesap', 'Yapım süresi (ay)'],
  kira: ['hesap', 'Kira yardımı toplamı (₺) = aylık tutar × malik × süre'], tasinma: ['hesap', 'Taşınma masrafı toplamı (₺) = birim × malik (tek sefer)'], genel: ['hesap', 'Dış maliyetler dahil toplam (₺) = toplam + kira + taşınma']
};

/* ad → { tur, ad, not } ya da null (açıklaması yok → test başarısız olur) */
export function aciklama(ad) {
  const d = DEGISKEN[ad];
  if (d) return { tur: d[0], ad: d[1], not: '' };
  const e = KATSAYI_ETIKET[ad];
  return e ? { tur: 'katsayi', ad: e[0], not: e[1] || '' } : null;
}

/* ---------- düğümler ---------- */
const DUGUMLER_TEMEL = [
  // ---------- KOL 0: girdiler ----------
  { id: 'g-alan', kol: 0, tur: 'girdi', ad: 'Alan', formul: ['{alan} = toplam inşaat alanı (m²)', '{nondaire} = daire niteliğinde olmayan alan (m²)'],
    ornek: ({ g }) => [`{alan} ${t(g.alan)} m² · {nondaire} ${t(g.nondaire)} m²`], ne: 'Bodrum/otopark dahil brüt alan. Daire dışı kısım yarı maliyetle sayılır; adam-günü etkilemez.' },
  { id: 'g-bina', kol: 0, tur: 'girdi', ad: 'Kat · blok · kat yüksekliği', formul: ['{kat} = kat sayısı', '{bina} = blok sayısı', '{katy} = kat yüksekliği (m)'],
    ornek: ({ g }) => [`{kat} ${g.kat} · {bina} ${g.bina} · {katy} ${t(g.katy, 2)} m`], ne: 'Blok sayısı alan/400 ile sınırlanır (arayüz kuralı). Blok etkisi 6 blokta durur.' },
  { id: 'g-kosul', kol: 0, tur: 'girdi', ad: 'Segment · nizam · otopark · hız · bölge', formul: ['{seg}: B / A / A+', '{niz}: ayrık / köşe / 1 / 2 bitişik', '{otp}: var / yok · {hiz}: hızlı / normal / ekonomik', '{bolge}: şehir çarpanı (İstanbul = 1,00 … Doğu = 0,91)'],
    ornek: ({ g }) => [`{seg} ${SEGAD[g.seg]} · {niz} ${NIZAM[g.niz]} · {otp} ${g.otp} · {hiz} ${HIZ[g.hiz]}`, `{bolge} ${t(g.bolge, 2)} (${BOLGE[g.bolge] || '—'})`], ne: 'Bölge yalnız imalat bedelini ölçekler (süre ve adam-günü değil).' },
  { id: 'g-secim', kol: 0, tur: 'girdi', ad: 'Segment paketi seçimleri', formul: ['{beton} · {cephe} · {dograma} · {korkuluk}', '{parke} · {islak} · {cati} · {asansor}', '{seramik} · {mutfak} · {boya} · {isitma} · {aydinlatma} · {ortakAlan}', 'her biri seçilen malzemenin (varyantın) kimliğidir (ör. cephe: mantolama); bitmiş birim fiyatı ve adam-günü malzeme.*, çarpanı kalem.* katsayılarından okunur'],
    ornek: ({ g }) => [`{beton} ${g.sec.beton} · {cephe} ${g.sec.cephe} · {dograma} ${g.sec.dograma} · {korkuluk} ${g.sec.korkuluk}`, `{parke} ${g.sec.parke} · {islak} ${g.sec.islak} · {cati} ${g.sec.cati} · {asansor} ${g.sec.asansor}`, `{seramik} ${g.sec.seramik} · {mutfak} ${g.sec.mutfak} · {boya} ${g.sec.boya} · {isitma} ${g.sec.isitma} · {aydinlatma} ${g.sec.aydinlatma} · {ortakAlan} ${g.sec.ortakAlan}`],
    ne: 'Segment seçilince paket doldurur; elle değiştirilebilir. Hızlı Tahmin\'de yalnız paket geçerlidir.' },
  { id: 'g-fiyat', kol: 0, tur: 'girdi', ad: 'İksa ve fiyat override\'ları', formul: ['{iksa} (seçilen iksa) · {demir} kg/m³', '{fbeton} ₺/m³ · {fdemir} ₺/ton · {fhafriyat} ₺/m³ (boşsa seçilen malzeme fiyatı)'],
    ornek: ({ g }) => [`{iksa} ${g.sec.iksa} · {demir} ${g.demir ? t(g.demir) : 'varsayılan'} · fiyatlar ${g.fbeton || g.fdemir || g.fhafriyat ? 'girildi' : 'boş = katsayı setindeki fiyat'} ({fbeton} ${t(g.fbeton)} · {fdemir} ${t(g.fdemir)} · {fhafriyat} ${t(g.fhafriyat)})`],
    ne: 'Kullanıcı kendi piyasa fiyatını girerse seçilen malzeme fiyatının yerine geçer.' },
  { id: 'g-ilave', kol: 0, tur: 'girdi', ad: 'İlaveler · arsa · peyzaj', formul: ['ilave seçimleri: {panjur}, {ankastre}, {kapidolap}, {tezgah}, {asmatavan} → inşaat · {klima} → mekanik · {akilli}, {ges} → elektrik', '{arsa} (m²) × {peyzaj} (₺/m²)'],
    ornek: ({ g }) => [`{panjur} ${g.sec.panjur} · {ankastre} ${g.sec.ankastre} · {kapidolap} ${g.sec.kapidolap} · {tezgah} ${g.sec.tezgah} · {asmatavan} ${g.sec.asmatavan}`, `{klima} ${g.sec.klima} · {akilli} ${g.sec.akilli} · {ges} ${g.sec.ges}`, `{arsa} ${t(g.arsa)} m² · {peyzaj} ${t(g.peyzaj)} ₺/m²`],
    ne: 'Her seçim kendi tam bedeliyle bir kalemdir (Yok = 0 ₺); taban/fark ayrımı yoktur.' },
  { id: 'g-mali', kol: 0, tur: 'girdi', ad: 'GG % · KDV %', formul: ['{GG%} = genel gider oranı', '{KDV%} = KDV oranı'], ornek: ({ g }) => [`{GG%} ${t(g.gg)} · {KDV%} ${t(g.kdv)}`], ne: 'Hızlı Tahmin\'de sabit 11 ve 20.' },

  // ---------- KOL 1: katsayılar ----------
  { id: 'k-ref', kol: 1, tur: 'katsayi', ad: 'ref.* fiyat bazı (kalibrasyon noktası)', formul: ['{ref.alan}, {ref.kat}, {ref.katy}: birim fiyatların geçerli olduğu proje koşulu; ölçek, kat ve kat yüksekliği eğrileri bu noktayı 1,0 kabul eder'],
    ornek: ({ C }) => [`{ref.alan} ${t(C.ref.alan)} · {ref.kat} ${C.ref.kat} · {ref.katy} ${t(C.ref.katy, 1)}`],
    ne: 'Hesap bu noktaya göre karşılaştırma yapmaz; yalnız eğrilerin normalizasyon noktasıdır. Fiyatlar bu koşul için kalibre edilir.' },
  { id: 'k-poz', kol: 1, tur: 'katsayi', ad: 'kalem.* pozlar (çarpan × sürücü)', formul: ['{kalem}: POZ = çarpan (birim / sürücü) × sürücü (alan m² | daire sayısı) + hangi malzeme grubu; bedel = seçilen fiyat × çarpan × sürücü', '{kirilim}: kalem grupları (kırılım grafiği)'],
    ornek: ({ C, r }) => [`${Object.keys(C.kalem).length} poz · ${Object.values(C.kalem).filter(k => k.surucu === 'daire').length} tanesi daire sürücülü · taban inşaat ${t(r.ara.tamIns, 1)} ₺/m² · {kirilim} ${C.kirilim.gruplar.join(' / ')}`, `boya: çarpan ${C.kalem.boya.miktar} ${C.malzeme.boya.birim} / ${C.kalem.boya.surucu} · mutfak: ${C.kalem.mutfak.miktar} ${C.malzeme.mutfak.birim} / ${C.kalem.mutfak.surucu}`],
    ne: 'Taban birimler sabit katsayı değil, kalemlerin toplamıdır. Net metraj bilinmez: operatör çarpanı sezgisel kalibre eder; fiyatı malzeme (varyant) verir.' },
  { id: 'k-malzeme', kol: 1, tur: 'katsayi', ad: 'malzeme.* seçilebilir malzemelerin birim fiyatları', formul: ['{malzeme}: her seçenek (varyant) kendi BİTMİŞ (işçilik dahil) birim fiyatı (₺/m² cephe, ₺/adet, ₺/daire…) ve adam-gün/birim ile; kalite sınıfı = seçilen varyantlar', 'kalem bedeli = fiyat(seçilen) × çarpan × sürücü   — taban/fark ayrımı yoktur; tek seçenekli grup seçim istemez', 'miktar/m² = poz çarpanı (sürücü "daire" ise × {daireSay} ÷ {alan})'],
    ornek: ({ C, r }) => { const M = C.malzeme, c = M.cephe, a = M.asansor, i = M.islak; const K = C.kalem; return [`cephe (${c.birim}): mantolama ${t(c.fiyat.mantolama)} ₺ · çarpan ${K.cephe.miktar} / ${K.cephe.surucu === 'daire' ? 'daire' : 'm²'}`, `ıslak hacim (${i.birim}): ${K.islak.miktar} adet / ${K.islak.surucu} · orta ${t(i.fiyat.orta)} ₺ → ${t(r.kalemler.find(k => k.id === 'islak')?.bedelM2 || 0, 1)} ₺/m²`, `asansör (${a.birim}): ${t(K.asansor.miktar, 3)} adet / ${K.asansor.surucu} · {daireSay} = ${t(r.ara.daireSay, 1)}`, `seramik varyantları: ${Object.entries(M.seramik.fiyat).map(([k, v]) => k + ' ' + t(v)).join(' · ')} ₺/m²`]; },
    ne: 'Her malzemenin (varyantın) kendi bitmiş birim fiyatı vardır; baz bir poza bağlı değildir. Çarpan ve sürücü pozdadır (kalem.*); kalite etkisi yalnız malzeme seçiminden gelir.' },
  { id: 'k-olcek', kol: 1, tur: 'katsayi', ad: 'olcek.* ölçek eğrisi', formul: ['{olcek.a}, {olcek.b}, {olcek.tavan}: ölçek(x) = a + b × ln(x), 500 m² .. tavan', '{olcek.kucukAlan} → {olcek.kucukDeger}: 500 m² altı tablo'],
    ornek: ({ C }) => [`{olcek.a} ${t(C.olcek.a, 1)} · {olcek.b} ${t(C.olcek.b, 2)} · {olcek.tavan} ${t(C.olcek.tavan)} m²`, `100 m² → ${t(C.olcek.kucukDeger[0])} ₺/m² · 450 m² → ${t(C.olcek.kucukDeger[7])} ₺/m²`],
    ne: 'Ölçek davranışı: log-doğrusal düşüş, 18.274 m² üstü sabit, 500 m² altı sert prim.' },
  { id: 'k-kat', kol: 1, tur: 'katsayi', ad: 'kat.* · bina.* · katy.etki', formul: ['{kat.tablo}[1..40] (kat 5 = 1)', '{bina.tavan}, {bina.kat} → {bina.ins}, {bina.ag}, {bina.ay}: blok basamakları (kata göre)', '{katy.etki}: kat yüksekliği duyarlılığı'],
    ornek: ({ C }) => [`{kat.tablo}: 1 kat ${t(C.kat.tablo[0], 3)} · 5 kat ${t(C.kat.tablo[4], 3)} · 15 kat ${t(C.kat.tablo[14], 3)} · 40 kat ${t(C.kat.tablo[39], 3)}`, `{bina.ins}: 1 kat ${t(C.bina.ins[0], 4)} · 5 kat ${t(C.bina.ins[3], 4)} · 30 kat ${t(C.bina.ins[6], 4)} (blok başına)`, `{katy.etki} ${t(C.katy.etki, 4)}`],
    ne: 'Kat eğrisi süreksizdir (15 katta en düşük); blok basamağı kat arttıkça küçülür (~1/kat).' },
  { id: 'k-carpan', kol: 1, tur: 'katsayi', ad: 'nizam · hız · otopark', formul: ['{nizam}: ayrık · köşe · b1 · b2', '{hiz.maliyet} · {hiz.sure}: hızlı / normal / ekonomik', '{otp.yokAy}: otopark yoksa süre farkı (otopark kalemleri bedelden düşer)'],
    ornek: ({ C }) => [`nizam: ayrık ${t(C.nizam.ayrik, 3)} · köşe ${t(C.nizam.kose, 3)} · b1 1,000 · b2 ${t(C.nizam.b2, 3)}`, `hız maliyet ${t(C.hiz.hizli.maliyet, 2)}/1,00/${t(C.hiz.yavas.maliyet, 2)} · süre ${t(C.hiz.hizli.sure, 2)}/1,00/${t(C.hiz.yavas.sure, 2)}`, `{otp.yokAy} ${C.otp.yokAy} ay`], ne: 'Küçük çarpanlar: nizam, hız; otopark yoksa süre kısalır ve otopark kalemleri bedelden düşer.' },
  { id: 'k-seg', kol: 1, tur: 'katsayi', ad: 'segment.* · ges.*', formul: ['{segment}: ön ayar = seçim kombinasyonu + süre + paket dışı adam-gün', '{seg.ay}, {seg.agIns}, {seg.agMek}, {seg.agElk}: süre farkı ve paket dışı adam-gün (m² başına)', 'kalite etkisi yalnız malzeme seçimlerinden gelir', '{ges.katMin}, {ges.katMax}: GES kat sınırları'],
    ornek: ({ C, g }) => { const s = C.segment[g.seg]; return [`seçili paket (${SEGAD[g.seg]}): {seg.ay} ${s.ay} ay`, `{seg.agIns} ${t(s.agIns, 3)} · {seg.agMek} ${t(s.agMek, 3)} · {seg.agElk} ${t(s.agElk, 3)}`, `{ges.katMin} ${C.ges.katMin} · {ges.katMax} ${C.ges.katMax}`]; },
    ne: 'Segment yalnız ön ayardır: seçimleri forma yazar, süre ve paket dışı adam-günü taşır.' },
  { id: 'k-fiyat', kol: 1, tur: 'katsayi', ad: 'peyzaj.kur · nondaireCarpan', formul: ['{peyzaj.kur}: peyzajı çarpan kur', '{nondaireCarpan}: daire dışı alan maliyet çarpanı'],
    ornek: ({ C }) => [`{peyzaj.kur} ${t(C.peyzaj.kur, 4)} · {nondaireCarpan} ${t(C.nondaireCarpan, 2)}`], ne: 'Peyzaj kurla çarpılıyor (bilinçli kural; gözden geçirilebilir).' },
  { id: 'k-sure', kol: 1, tur: 'katsayi', ad: 'sure.*', formul: ['{sure.a}, {sure.b}: süre = a + b × ln(alan)', '{sure.kat}, {sure.katTavan}: 10 kat üstü uzama', '{sure.min}, {sure.max}: sınırlar'],
    ornek: ({ C }) => [`{sure.a} ${t(C.sure.a, 1)} · {sure.b} ${t(C.sure.b, 2)} · {sure.kat} ${t(C.sure.kat, 4)} · {sure.katTavan} ${C.sure.katTavan}`, `{sure.min} ${C.sure.min} – {sure.max} ${C.sure.max} ay`], ne: 'Süre alanla logaritmik artar; kat 1–10 arası süreyi değiştirmez.' },
  { id: 'k-isci', kol: 1, tur: 'katsayi', ad: 'ag.* · işçi profili', formul: ['{ag.katOrani}: inşaat adam-günü kat duyarlılığı · {ag.demirKg}: varsayılandan fazla demir (kg/m³ başına)', 'adam-gün/birim malzeme.<grup>.ag.<seçenek> (malzeme bloğu); paket dışı işler segmentte', '{isGunuAy}', '{prof.ins} / {prof.mek} / {prof.elk}: 13 aylık işçi profili (Σ=1\'e normalize, başka süreye yeniden örneklenir)'],
    ornek: ({ C }) => [`{ag.katOrani} ${C.ag.katOrani} · {ag.demirKg} ${t(C.ag.demirKg, 6)} · {isGunuAy} ${C.isGunuAy} gün/ay`, `cephe mantolama ${t(C.malzeme.cephe.ag.mantolama, 3)} adam-gün/${C.malzeme.cephe.birim} · beton C30 ${t(C.malzeme.beton.ag.c30, 3)} adam-gün/${C.malzeme.beton.birim}`], ne: 'Adam-gün m² başınadır: alandan, kat yüksekliğinden, hızdan ve fiyattan bağımsız; seçilen malzeme ve miktarla değişir.' },
  { id: 'k-oran', kol: 1, tur: 'katsayi', ad: 'KDV dışı pay · ödeme', formul: ['{ggKdvDisi} 0,65', '{odeme.hakedisOrani} 0,95 · {odeme.teminatAy1} 0,03 · {odeme.teminatAy2} 0,02'],
    ornek: ({ C }) => [`${t(C.ggKdvDisi, 2)} · ${t(C.odeme.hakedisOrani, 2)}/${t(C.odeme.teminatAy1, 2)}/${t(C.odeme.teminatAy2, 2)}`, ], ne: 'KDV dışı pay ve ödeme vadesi sabit iş kurallarıdır.' },

  // ---------- KOL 2: ön hesaplar ----------
  { id: 'h-daire', kol: 2, tur: 'hesap', ad: 'Daire alanı', formul: ['{nd} = min({alan}, {nondaire})', '{daire} = {alan} − {nd}', '{eff} = {alan} − {nondaireCarpan} × {nd}'], girdi: ['g-alan', 'k-fiyat'],
    ornek: ({ g, r }) => [`{nd} ${t(g.nondaire)} · {daire} ${t(g.alan - g.nondaire)} m²`, `{eff} = ${t(g.alan)} − 0,5 × ${t(g.nondaire)} = ${t(r.ara.eff)} m²`], ne: 'Daire dışı alan yarı maliyetle (mek/elk dahil) sayılır.', dosya: 'model.js › nd, daire, eff' },
  { id: 'h-olcek', kol: 2, tur: 'hesap', ad: 'Ölçek çarpanı', formul: ['{R} = ölçek({alan}) ÷ ölçek({ref.alan})', 'ölçek(x) = {olcek.a} + {olcek.b} × ln(x)   (500 m² .. {olcek.tavan}; tavan üstü sabit; 500 altı tablo)'], girdi: ['g-alan', 'k-ref', 'k-olcek'],
    ornek: ({ g, r, C }) => [`ölçek(${t(g.alan)}) = ${t(olcekDegeri(g.alan, C.olcek), 1)} · ölçek(${t(C.ref.alan)}) = ${t(olcekDegeri(C.ref.alan, C.olcek), 1)}`, `{R} = ${t(r.ara.R, 4)}`], ne: 'Büyük binada ₺/m² düşer (5× alan ≈ −%29); mekanik ve elektrik aynı oranda ölçeklenir.', dosya: 'model.js › R, olcekDegeri' },
  { id: 'h-katblok', kol: 2, tur: 'hesap', ad: 'Kat, blok ve nizam çarpanları', formul: ['{m} = {kat.tablo}[{kat}]   (kat 5 = 1)', '{mb} = 1 + (min({bina}, {bina.tavan}) − 1) × {bina.ins}[{kat}]', '{Yf} = {m} × {mb} × {nizam}[{niz}]'], girdi: ['g-bina', 'g-kosul', 'k-kat', 'k-carpan'],
    ornek: ({ g, r }) => [`{m} = tablo[${g.kat}] = ${t(r.ara.m, 4)}`, `{mb} = 1 + (${Math.min(g.bina, 6)} − 1) × basamak(${g.kat} kat) = ${t(r.ara.mb, 4)}`, `{Yf} = ${t(r.ara.m, 4)} × ${t(r.ara.mb, 4)} × ${t(r.ara.mn, 4)} = ${t(r.ara.Yf, 4)}`], ne: 'Kat eğrisi parçalı/süreksizdir; blok basamağı kat sayısıyla küçülür. Yf tüm inşaat kalemlerini çarpar.', dosya: 'model.js › m, mb, Yf' },
  { id: 'h-kalem', kol: 2, tur: 'hesap', ad: 'Kalem bedelleri', formul: ['{daireSay} = {malik} ya da {alan} ÷ {dis.malikM2}   (yuvarlanmaz)', 'miktar/m² = poz çarpanı (sürücü "daire" ise × {daireSay} ÷ {alan})', 'bedel (₺/m²) = seçilen fiyat (işçilik dahil) × miktar   (otopark yoksa otopark kalemleri düşer; GES × {gesKat})', '{betonFark} = (fbeton − seçilen fiyat) × miktar   (fdemir, fhafriyat için aynı; açık fiyat işçilik dahildir)', '{kalemler}: her kalemin fiyatı, miktarı, ₺/m² bedeli ve imalat payı'], girdi: ['g-alan', 'g-secim', 'g-fiyat', 'g-ilave', 'k-poz', 'k-malzeme', 'k-seg', 'k-ref'],
    ornek: ({ r }) => { const k = [...r.kalemler].sort((a, b) => b.bedelM2 - a.bedelM2).slice(0, 3); return [`{daireSay} = ${t(r.ara.daireSay, 2)} daire · {kalemler}: ${r.kalemler.length} kalem`, ...k.map(x => `${x.ad}: ${t(x.fiyat)} ₺ × ${t(x.miktar, 4)} → ${t(x.bedelM2, 1)} ₺/m² (%${t(x.pay * 100, 1)} pay)`), `{betonFark} ${t(r.ara.betonFark, 1)} · {demirFark} ${t(r.ara.demirFark, 1)} · {hafriyatFark} ${t(r.ara.hafriyatFark, 1)}`]; },
    ne: 'Her kalem seçilen fiyatıyla tam bedelle girer; taban/fark ayrımı yoktur. Kalem dökümü katsayı panelinde canlı gösterilir.', dosya: 'model.js › kalemler' },
  { id: 'h-carp', kol: 2, tur: 'hesap', ad: 'Kat yüksekliği · hız', formul: ['{Fy} = 1 + {katy.etki} × ({katy} − {ref.katy})', '{Fh} = {hiz.maliyet}[{hiz}]'], girdi: ['g-bina', 'g-kosul', 'k-ref', 'k-kat', 'k-carpan'],
    ornek: ({ g, r, C }) => [`{Fy} = 1 + ${t(C.katy.etki, 4)} × (${t(g.katy, 2)} − 2,9) = ${t(r.ara.Fy, 4)}`, `{Fh} = ${t(r.ara.Fh, 2)} (${HIZ[g.hiz]})`], ne: 'Hız tüm ₺/m²yi (ins, mek, elk) çarpar; süreyi ayrıca etkiler.', dosya: 'model.js › Fy, Fh' },
  { id: 'h-sure', kol: 2, tur: 'hesap', ad: 'Yapım süresi (ay)', formul: ['{ayHam} = ({sure.a} + {sure.b} × ln({alan})) × {hiz.sure} × (1 + (min({bina}, {bina.tavan}) − 1) × {bina.ay}[{kat}]) × (1 + {sure.kat} × min(max({kat} − 10, 0), {sure.katTavan} − 10)) + {seg.ay} + ({otp} yoksa {otp.yokAy})', '{ay} = yuvarla({ayHam}), {sure.min}..{sure.max} aralığında'], girdi: ['g-alan', 'g-bina', 'g-kosul', 'k-sure', 'k-kat', 'k-carpan', 'k-seg'], ekran: 'Yapım süresi kartı',
    ornek: ({ r }) => [`{ayHam} = ${t(r.ara.ayHam, 2)}`, `{ay} = ${r.ay} ay`], ne: 'Süre alanla logaritmik artar, kat 1–10 etkisiz, blok kısa süre ekler.', dosya: 'model.js › ayHam, ay' },

  // ---------- KOL 3: yapı ve ek kalemler ----------
  { id: 'h-yapi', kol: 3, tur: 'hesap', ad: 'Yapı birimi', formul: ['{tamIns} = Σ inşaat kalem bedelleri   (otopark yoksa otopark kalemleri düşer)', '{yapi} = {tamIns} × {Yf}'], girdi: ['h-kalem', 'h-katblok'],
    ornek: ({ r }) => [`{tamIns} = ${t(r.ara.tamIns, 1)} ₺/m² × {Yf} ${t(r.ara.Yf, 4)}`, `{yapi} = ${t(r.ara.yapi, 1)} ₺/m²`], ne: 'Seçimler, ilaveler ve iksa dahil tüm inşaat kalemleri aynı yapı çarpanını alır.', dosya: 'model.js › yapi' },
  // (h-ek düğümü kaldırıldı: opsiyon/ek ayrımı yok)
  { id: 'h-mekelkm2', kol: 3, tur: 'hesap', ad: 'Mekanik ve elektrik birimi', formul: ['{gesKat} = min({ges.katMax}, max({ges.katMin}, {ref.kat} ÷ {kat}))', '{tamMek} = Σ mekanik kalem bedelleri (ıslak hacim tesisatı, asansör, klima dahil)', '{tamElk} = Σ elektrik kalem bedelleri (akıllı ev, GES × {gesKat} dahil)', '{mekM2} = {R} × {Fh} × {tamMek}', '{elkM2} = {R} × {Fh} × {tamElk}'], girdi: ['h-olcek', 'h-carp', 'h-kalem', 'k-ref'],
    ornek: ({ r }) => [`{gesKat} = ${t(r.ara.gesKat, 3)}`, `{tamMek} = ${t(r.ara.tamMek, 1)} · {tamElk} = ${t(r.ara.tamElk, 1)}`, `{mekM2} = ${t(r.ara.mekM2, 1)} ₺/m² · {elkM2} = ${t(r.ara.elkM2, 1)} ₺/m²`], ne: 'Mekanik/elektrik kat, blok ve kat yüksekliğinden bağımsızdır; yalnız ölçek, hız, segment kademesi ve seçimlere bağlı.', dosya: 'model.js › mekM2, elkM2' },

  // ---------- KOL 4 ----------
  { id: 'h-insm2', kol: 4, tur: 'hesap', ad: 'İnşaat ₺/m² (nihai)', formul: ['{insM2} = {R} × {Fy} × {Fh} × {yapi}'], girdi: ['h-olcek', 'h-carp', 'h-yapi'],
    ornek: ({ r }) => [`${t(r.ara.R, 4)} × ${t(r.ara.Fy, 4)} × ${t(r.ara.Fh, 2)} × ${t(r.ara.yapi, 1)}`, `{insM2} = ${t(r.ara.insM2, 1)} ₺/m²`], ne: 'Girdiler ayrılabilir (çarpımsal) çarpanlardır; birim maliyet bunların çarpımıdır.', dosya: 'model.js › insM2' },

  // ---------- KOL 5 ----------
  { id: 'h-instl', kol: 5, tur: 'hesap', ad: 'İnşaat bedeli (₺)', formul: ['{peyzajTL} = {bolge} × max(0, {arsa} − {alan} ÷ {kat}) × {peyzaj} × {peyzaj.kur}', '{insTL} = {bolge} × {insM2} × {eff} + {peyzajTL}'], girdi: ['h-insm2', 'h-daire', 'g-ilave', 'g-kosul', 'g-bina', 'k-fiyat'],
    ornek: ({ g, r }) => [`{peyzajTL} = ${t(r.ara.peyzajTL)} ₺`, `{insTL} = ${t(g.bolge, 2)} × ${t(r.ara.insM2, 1)} × ${t(r.ara.eff)} + ${t(r.ara.peyzajTL)} = ${t(r.disiplin.ins)} ₺`], ne: 'Peyzaj yalnız arsa taban alanından büyükse çıkar ve kurla çarpılır.', dosya: 'model.js › insTL, peyzajTL' },
  { id: 'h-mekelk', kol: 5, tur: 'hesap', ad: 'Mekanik ve elektrik bedeli', formul: ['{mekTL} = {bolge} × {mekM2} × {eff}', '{elkTL} = {bolge} × {elkM2} × {eff}'], girdi: ['h-mekelkm2', 'h-daire', 'g-kosul'],
    ornek: ({ r }) => [`{mekTL} = ${t(r.disiplin.mek)} ₺`, `{elkTL} = ${t(r.disiplin.elk)} ₺`], ne: 'Bölge ve daire dışı alan inşaatla aynı kuralla uygulanır.', dosya: 'model.js › mekTL, elkTL' },

  // ---------- KOL 6 ----------
  { id: 'h-imalat', kol: 6, tur: 'hesap', ad: 'İmalat (GG hariç)', formul: ['{imalat} = {insTL} + {mekTL} + {elkTL}'], girdi: ['h-instl', 'h-mekelk'], ekran: 'İmalat (GG hariç) satırı',
    ornek: ({ r }) => [`${t(r.disiplin.ins)} + ${t(r.disiplin.mek)} + ${t(r.disiplin.elk)}`, `{imalat} = ${t(r.imalat)} ₺`], ne: 'GG ve KDV\'nin hesaplandığı matrah.', dosya: 'model.js › imalat' },
  { id: 'h-kir', kol: 6, tur: 'hesap', ad: 'İnşaat kırılımı', formul: ['grup = Σ kalem bedeli × {Yf}   (kalem.*.grup → {kirilim})', 'grup bedeli = {bolge} × eff × {R} × {Fy} × {Fh} × grup₺/m²  (Σ grup = {insTL})'], girdi: ['h-instl', 'h-yapi', 'h-kalem'], ekran: 'İnşaat maliyet kırılımı grafiği',
    ornek: ({ r }) => r.insKir.map(k => `${k.ad}: ${t(k.tl)} ₺ (%${t(k.pct * 100, 1)})`), ne: 'Dağılım girdilere göre değişir (ör. A+ seçince ince yapı ve cephe payı artar); toplam değişmez. Kırılım doğrudan kalem gruplarının toplamıdır.', dosya: 'model.js › insKir' },
  { id: 'h-adamgun', kol: 6, tur: 'hesap', ad: 'Adam-gün', formul: ['{agK} = (1 + {ag.katOrani} × ({m} − 1)) × (1 + (min({bina}, {bina.tavan}) − 1) × {bina.ag}[{kat}])', '{agInsM2} = ({seg.agIns} + Σ seçilen malzemenin adam-gün/birim × miktar) × {agK} + (iksa: çarpansız) + {ag.demirKg} × ({demir} − varsayılan kg/m³)', '{agMekM2} = {seg.agMek} + Σ seçilen malzemenin adam-gün/birim × miktar', '{agElkM2} = {seg.agElk}', '{md.ins} = {agInsM2} × {alan} · {md.mek} = {agMekM2} × {alan} · {md.elk} = {agElkM2} × {alan}', '{md.top} = {md.ins} + {md.mek} + {md.elk}'], girdi: ['g-alan', 'g-secim', 'g-fiyat', 'h-katblok', 'h-kalem', 'k-isci', 'k-seg'], ekran: 'Toplam adam-gün kartı',
    ornek: ({ g, r }) => [`{agK} = ${t(r.ara.agK, 4)} · {agInsM2} = ${t(r.ara.agInsM2, 4)} · {agMekM2} = ${t(r.ara.agMekM2, 4)} · {agElkM2} = ${t(r.ara.agElkM2, 4)}`, `{md.ins} = ${t(r.adamgun.ins)} · {md.mek} = ${t(r.adamgun.mek)} · {md.elk} = ${t(r.adamgun.elk)}`, `{md.top} = ${t(r.adamgun.top)} adam-gün (${t(g.alan)} m² için)`], ne: 'Adam-gün m² başınadır: alan, kat yüksekliği, hız, fiyat ve daire dışı alandan bağımsız; seçilen malzemeler ve miktarları adam-günü değiştirir.', dosya: 'model.js › md' },

  // ---------- KOL 7 ----------
  { id: 'h-gg', kol: 7, tur: 'hesap', ad: 'Genel gider', formul: ['{gg} = {imalat} × {GG%}'], girdi: ['h-imalat', 'g-mali'], ekran: 'Genel gider satırı',
    ornek: ({ g, r }) => [`{gg} = ${t(r.imalat)} × %${t(g.gg)} = ${t(r.gg)} ₺`], ne: 'GG ve KDV kuralı sabit iş kuralıdır.', dosya: 'model.js › gg' },
  { id: 'h-pay', kol: 7, tur: 'hesap', ad: 'Disiplin payları', formul: ['{pay} = ({insTL} | {mekTL} | {elkTL}) ÷ {imalat}'], girdi: ['h-instl', 'h-mekelk', 'h-imalat'],
    ornek: ({ r }) => [`{pay}: inşaat %${t(r.disiplin.ins_pct * 100, 2)} · mek %${t(r.disiplin.mek_pct * 100, 2)} · elk %${t(r.disiplin.elk_pct * 100, 2)}`], ne: 'KDV dahil toplam bu paylarla disiplinlere dağıtılır (nakit akışı için).', dosya: 'model.js › pct' },
  { id: 'h-isci', kol: 7, tur: 'hesap', ad: 'Aylık işçi sayısı', formul: ['{profil} = yeniden_örnekle({prof.ins} | {prof.mek} | {prof.elk}, {ay})', '{isci} = {profil} × ({md.ins} | {md.mek} | {md.elk}) ÷ {isGunuAy}', '{ortIsci} = {md.top} ÷ {isGunuAy} ÷ {ay}'], girdi: ['h-adamgun', 'h-sure', 'k-isci'], ekran: 'Aylık işçi grafiği, "ort. ~N işçi/gün"',
    ornek: ({ r }) => [`{ortIsci} = ${t(r.adamgun.top)} ÷ 24 ÷ ${r.ay} = ${t(r.adamgun.top / 24 / r.ay, 1)} ≈ ${r.adamgun.isciAvg} işçi/gün`, `1. ay inşaat işçisi ${t(r.wf.ins[0], 1)} · en yoğun ay toplam ${t(Math.max(...r.wf.ins.map((x, i) => x + r.wf.mek[i] + r.wf.elk[i])), 1)}`], ne: 'İşçi sayısını süre belirler: aynı adam-gün daha kısa sürede daha çok işçi demektir.', dosya: 'model.js › wf' },

  // ---------- KOL 8 ----------
  { id: 'h-kdv', kol: 8, tur: 'hesap', ad: 'KDV', formul: ['{kdvMatrah} = {imalat} + {gg} × (1 − {ggKdvDisi})', '{kdv} = {kdvMatrah} × {KDV%}', '(GG\'nin %65\'i KDV matrahı dışı)'], girdi: ['h-imalat', 'h-gg', 'g-mali', 'k-oran'], ekran: 'KDV satırı',
    ornek: ({ g, r }) => [`{kdvMatrah} = ${t(r.imalat)} + ${t(r.gg)} × 0,35 = ${t(r.imalat + r.gg * 0.35)}`, `{kdv} = ${t(r.imalat + r.gg * 0.35)} × %${t(g.kdv)} = ${t(r.kdv)} ₺`], ne: 'GG ve KDV kuralı sabit iş kuralıdır.', dosya: 'model.js › kdv' },

  // ---------- KOL 9 ----------
  { id: 'h-toplam', kol: 9, tur: 'hesap', ad: 'Toplam (KDV dahil)', formul: ['{toplam} = {imalat} + {gg} + {kdv}', '{birim} = {toplam} ÷ {alan}', 'aralık = {toplam} × 0,92 … × 1,08'], girdi: ['h-imalat', 'h-gg', 'h-kdv', 'g-alan'], ekran: 'Toplam (KDV dahil) kartı',
    ornek: ({ g, r }) => [`{toplam} = ${t(r.imalat)} + ${t(r.gg)} + ${t(r.kdv)} = ${t(r.toplam)} ₺`, `{birim} = ${t(r.toplam)} ÷ ${t(g.alan)} = ${t(r.m2)} ₺/m²`, `aralık ±%8 = ${t(r.toplam * 0.92)} – ${t(r.toplam * 1.08)} ₺`], ne: 'İnşaat toplamı (imalat + GG + KDV). Ekrandaki ana toplam, buna dış maliyetler eklenerek gösterilir.', dosya: 'model.js › toplam' },

  // ---------- KOL 10 ----------
  { id: 'h-nakit', kol: 10, tur: 'hesap', ad: 'Nakit akışı (üretim ve ödeme)', formul: ['{Dt} = {toplam} × {pay}        (disiplin başına KDV dahil bedel)', '{uretim}[i] = {Dt} × {profil}[i]', '{odeme}[i+1] = {odeme.hakedisOrani} × {uretim}[i]   (1 ay gecikmeli)', '{odeme}[{ay}+1] = {odeme.teminatAy1} × {Dt} · {odeme}[{ay}+2] = {odeme.teminatAy2} × {Dt}'], girdi: ['h-toplam', 'h-pay', 'h-isci', 'k-oran'], ekran: 'Nakit akışı grafiği ve aylık tablo',
    ornek: ({ r }) => [`{Dt} (inşaat) = ${t(r.toplam * r.disiplin.ins_pct)} ₺ · ${r.ay} ay`, `1. ay üretim ${t(r.cf.dIns[0] + r.cf.dMek[0] + r.cf.dElk[0])} ₺ · ödeme 2. ayda ${t(r.cf.pIns[1] + r.cf.pMek[1] + r.cf.pElk[1])} ₺`], ne: 'Ödemeler 1 ay gecikir; kalan %5 teminat bitişten 1–2 ay sonra.', dosya: 'model.js › cf' }
];

/* DIŞ MALİYET düğümleri: yalnız DIS_MALIYET açıkken (kira/taşınma geçici kapalı; kod yerinde) */
const DUGUMLER_DIS = [
  { id: 'g-dis', kol: 0, tur: 'girdi', ad: 'Dış maliyet alanları', formul: ['{malik}, {kiraAy}, {kiraBirim} (₺/ay), {tasinmaBirim} (₺)', 'boş = otomatik; 0 yazılırsa gerçekten 0'], ornek: () => ['hepsi boş (otomatik)'], ne: 'Yalnız Detaylı Analiz\'de görünür. AI bunları kendiliğinden doldurmaz.' },
  { id: 'k-dis', kol: 1, tur: 'katsayi', ad: 'dis.* dış maliyet katsayıları', formul: ['{dis.kiraAylik} · {dis.kiraSureOrani}', '{dis.tasinmaBirim} · {dis.malikM2}'], ornek: ({ C }) => [`${t(C.dis.kiraAylik)} · ${C.dis.kiraSureOrani} · ${t(C.dis.tasinmaBirim)} · ${C.dis.malikM2}`], ne: 'Form alanı boşsa otomatik değer bunlardan üretilir. Teknik ofis teyit etmeli.' },
  { id: 'h-malik', kol: 2, tur: 'hesap', ad: 'Malik sayısı', formul: ['{malik} = form değeri ?? yuvarla({alan} ÷ {dis.malikM2})   (daire başına malzemelerde yuvarlanmamış {daireSay} kullanılır)'], girdi: ['g-alan', 'g-dis', 'k-dis'], ornek: ({ r }) => [`{malik} = ${r.dis.malik}`], ne: 'Ev sahibi sayısı; kira ve taşınmayı çarpar.', dosya: 'model.js › malik' },
  { id: 'h-kira', kol: 3, tur: 'hesap', ad: 'Kira yardımı', formul: ['{kiraAy} = form ?? yuvarla({ay} × {dis.kiraSureOrani})', '{kiraBirim} = form ?? {dis.kiraAylik}', '{kira} = {kiraBirim} (₺/ay) × {malik} × {kiraAy}'], girdi: ['h-sure', 'h-malik', 'g-dis', 'k-dis'], ornek: ({ r }) => [`{kira} = ${t(r.dis.kiraBirim)} × ${r.dis.malik} × ${r.dis.kiraAy} = ${t(r.dis.kira)} ₺`], ne: 'KDV ve GG uygulanmaz; genel toplama eklenir.', dosya: 'model.js › kira' },
  { id: 'h-tasinma', kol: 3, tur: 'hesap', ad: 'Taşınma masrafı', formul: ['{tasinmaBirim} = form ?? {dis.tasinmaBirim}', '{tasinma} = {tasinmaBirim} × {malik}', '(tek sefer: süreyle çarpılmaz)'], girdi: ['h-malik', 'g-dis', 'k-dis'], ornek: ({ r }) => [`{tasinma} = ${t(r.dis.tasinmaBirim)} × ${r.dis.malik} = ${t(r.dis.tasinma)} ₺`], ne: 'KDV ve GG uygulanmaz; tek sefer, genel toplama eklenir.', dosya: 'model.js › tasinma' },
  { id: 'h-genel', kol: 10, tur: 'hesap', ad: 'Toplam (dış maliyetler dahil)', formul: ['{genel} = {toplam} + {kira} + {tasinma}'], girdi: ['h-toplam', 'h-kira', 'h-tasinma', 'g-alan'], ekran: 'Toplam kartı ve "Toplam (dış maliyetler dahil)" satırı', ornek: ({ g, r }) => [`{genel} = ${t(r.toplam)} + ${t(r.dis.kira)} + ${t(r.dis.tasinma)} = ${t(r.dis.genel)} ₺`, `₺/m² = ${t(r.dis.genel)} ÷ ${t(g.alan)} = ${t(r.dis.genel / g.alan)}`], ne: 'Ekrandaki ana toplam kartı: inşaat toplamına kira ve taşınma eklenir (KDV/GG uygulanmaz); birim maliyet ₺/m² ve ±%8 aralığı da buna göre.', dosya: 'model.js › genel' }
];

export const DUGUMLER = DIS_MALIYET ? [...DUGUMLER_TEMEL, ...DUGUMLER_DIS] : DUGUMLER_TEMEL;
export const OKLAR = DUGUMLER.flatMap(d => (d.girdi || []).map(k => [k, d.id]));

/** Düğümün seçili örnekteki satırları */
export const ornekSatirlari = (d, o) => d.ornek(o);

/* ---------- değişken dizini (formul + referans örneğin ornek satırlarındaki {ad}'lardan türetilir) ---------- */
/** Dizin ve testler için 3 senaryo, varsayılan katsayı setiyle (arayüz haritası bunları kullanmaz; güncel g/r/C'yi alır) */
export const HESAPLI_ORNEKLER = ornekHesapla(VARSAYILAN.katsayilar);
const DEG_RE = /\{([^}]+)\}/g;
export const degiskenAdlari = d => [...new Set([...d.formul, ...HESAPLI_ORNEKLER.flatMap(o => ornekSatirlari(d, o))].flatMap(l => [...l.matchAll(DEG_RE)].map(m => m[1])))];
/** ad → bu değişkenin geçtiği düğüm id'leri */
export const KULLANIM = {};
for (const d of DUGUMLER) for (const a of degiskenAdlari(d)) (KULLANIM[a] ||= new Set()).add(d.id);
/** ad → tanımlandığı düğüm: önce "{ad} = …" ile başlayan formül satırı, yoksa ilk girdi/katsayı düğümü, yoksa ilk geçtiği düğüm */
export const TANIM = Object.fromEntries(Object.keys(KULLANIM).map(a => {
  const gec = [...KULLANIM[a]].map(id => DUGUMLER.find(d => d.id === id));
  const tn = gec.find(d => d.formul.some(l => l.startsWith('{' + a + '} ='))) || gec.find(d => d.tur !== 'hesap') || gec[0];
  return [a, tn.id];
}));
