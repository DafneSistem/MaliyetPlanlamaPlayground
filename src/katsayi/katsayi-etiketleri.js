/* Katsayı yolu -> [Türkçe ad, açıklama, durum, etki]
 * Katsayılar GLOBAL tek listedir: Hızlı Tahmin ve Detaylı Analiz sekmeleri aynı katsayıları kullanır (fark yalnız girdi detayıdır).
 * durum:   'varsayim' = makul tahmin — panelde "?" rozeti çıkar, teknik ofis ayarlamalı. Diğer değerler ('dogrulanmis', 'kalibre') yalnız kayıt amaçlıdır, arayüzde rozet göstermez.
 * etki:    "?" rozetinin ipucu metni, en çok 50 karakter (varsayim satırlarında zorunlu; test/test.js denetler).
 * Birimler: "₺/m²" = İstanbul (bölge 1), A paketi, kat 5, 1 blok tabanında; modelin tamamı model.js başlığında.
 * Burada olmayan yeni anahtarlar panelde yolu (ör. "w.yeniKalem") adıyla görünür. */
export const KATSAYI_ETIKET = {
  'ref.alan':      ['Referans alan (m²)', 'Ölçek eğrisinin 1,0 kabul ettiği alan (taban senaryo).', 'kalibre', ''],
  'ref.kat':       ['Referans kat sayısı', 'Kat tablosu ve GES etkisi bu değere göre ölçülür.', 'kalibre', ''],
  'ref.katy':      ['Referans kat yüksekliği (m)', 'Kat yüksekliği etkisi bu değere göre ölçülür.', 'kalibre', ''],
  'ref.bina':      ['Referans blok sayısı', '', 'kalibre', ''],
  'ref.iksa':      ['Referans iksa (₺/m²)', 'Taban senaryodaki iksa/temel birimi (Mini kazık = 450). İksa kalemi seçimle değişir; taban eğrisi bu referans iksayı içerir.', 'kalibre', ''],
  'ref.demir':     ['Referans demir oranı (kg/m³)', 'Demir farkı bu değere göre hesaplanır.', 'kalibre', ''],
  'olcek.a':       ['Ölçek eğrisi — sabit', 'İnşaat ₺/m² = a + b·ln(alan), 500 m² ile tavan arasında. Mek/elk aynı oranda ölçeklenir.', 'kalibre', ''],
  'olcek.b':       ['Ölçek eğrisi — ln(alan) katsayısı', 'Negatif: alan büyüdükçe ₺/m² düşer (5× alan ≈ −%29).', 'kalibre', ''],
  'olcek.tavan':   ['Ölçek eğrisi — tavan alan (m²)', 'Bu alandan sonra ₺/m² sabit kalır (kesme noktası; gözden geçirilebilir).', 'kalibre', ''],
  'olcek.kucukAlan': ['Küçük alan tablosu — alanlar (m²)', '500 m² altında ₺/m² tablodan ln(alan)\'da doğrusal ara değerlenir (sert prim).', 'kalibre', ''],
  'olcek.kucukDeger': ['Küçük alan tablosu — ₺/m²', 'Karşılık gelen inşaat ₺/m² (A paketi, kat 5).', 'kalibre', ''],
  'kat.tablo':     ['Kat etkisi tablosu (1..40 kat)', 'Toplam inşaat ₺/m² oranı; kat 5 = 1. 15 kata dek düşer, sonra yükselir (süreksiz bir eğri).', 'kalibre', ''],
  'kat.opsiyonOrani': ['Kat etkisi — ek kalemlere yansıma', 'Kat/blok oranının iksa ve ilave kalemlere yansıyan payı: Fku = 1 + (m−1)/oran.', 'varsayim', 'İksa ve ilavelerin kat/blok duyarlılığı'],
  'bina.tavan':    ['Blok etkisi — üst sınır', 'Bu blok sayısından sonra blok maliyet etkisi artmaz (6).', 'kalibre', ''],
  'bina.kat':      ['Blok basamağı tablosu — kat noktaları', 'Aşağıdaki basamak dizilerinin tanımlı olduğu kat sayıları.', 'kalibre', ''],
  'bina.ins':      ['Blok basamağı — inşaat maliyeti', 'Her ek blokun inşaat ₺/m² artışı (oran); kat sayısı arttıkça küçülür (~1/kat).', 'kalibre', ''],
  'bina.ag':       ['Blok basamağı — adam-gün', 'Her ek blokun adam-gün artışı (oran), kata göre.', 'kalibre', ''],
  'bina.ay':       ['Blok basamağı — süre', 'Her ek blokun süreye eklediği oran, kata göre.', 'kalibre', ''],
  'katy.etki':     ['Kat yüksekliği duyarlılığı', 'Yapı ₺/m² çarpanı = 1 + etki × (kat yüksekliği − 2,9 m).', 'kalibre', ''],
  'nizam.ayrik':   ['Nizam — ayrık (4 cephe)', 'İnşaat ₺/m² çarpanı', 'kalibre', ''],
  'nizam.kose':    ['Nizam — köşe (3 cephe)', 'İnşaat ₺/m² çarpanı', 'kalibre', ''],
  'nizam.b1':      ['Nizam — 1 bitişik', 'İnşaat ₺/m² çarpanı (referans = 1)', 'kalibre', ''],
  'nizam.b2':      ['Nizam — 2 bitişik', 'İnşaat ₺/m² çarpanı', 'kalibre', ''],
  'hiz.hizli.maliyet': ['Hızlı — maliyet çarpanı', 'Tüm ₺/m² (ins, mek, elk) bu çarpanla çarpılır.', 'kalibre', ''],
  'hiz.hizli.sure':    ['Hızlı — süre çarpanı', '', 'kalibre', ''],
  'hiz.normal.maliyet':['Normal — maliyet çarpanı', '', 'kalibre', ''],
  'hiz.normal.sure':   ['Normal — süre çarpanı', '', 'kalibre', ''],
  'hiz.yavas.maliyet': ['Ekonomik/yavaş — maliyet çarpanı', '', 'kalibre', ''],
  'hiz.yavas.sure':    ['Ekonomik/yavaş — süre çarpanı', '', 'kalibre', ''],
  'otp.yokAy':     ['Bodrum/otopark yoksa — süre farkı (ay)', 'Negatif: bodrum yoksa süre kısalır.', 'kalibre', ''],
  'peyzaj.kur':    ['Peyzaj kur çarpanı', 'Peyzaj ₺ = max(0, arsa − alan/kat) × peyzaj ₺/m² × kur. Peyzaj kur ile çarpılır (bilinçli kural; gözden geçirilebilir).', 'kalibre', ''],
  'nondaireCarpan':['Daire dışı alan — maliyet çarpanı', 'Daire dışı alan maliyette bu katı kadar sayılır (0,5 = yarım). Mek/elk dahil.', 'kalibre', ''],
  'sure.a':        ['Süre — sabit (ay)', 'ay = (a + b·ln alan) × hız × blok × kat + segment + otopark farkı', 'kalibre', ''],
  'sure.b':        ['Süre — ln(alan) katsayısı', '', 'kalibre', ''],
  'sure.kat':      ['Süre — yüksek kat artışı', '10 kattan sonra her kat süreyi bu oranda uzatır.', 'kalibre', ''],
  'sure.katTavan': ['Süre — kat artışı tavanı', 'Kat artışı bu kata kadar sayılır.', 'kalibre', ''],
  'sure.min':      ['Süre — alt sınır (ay)', '', 'kalibre', ''],
  'sure.max':      ['Süre — üst sınır (ay)', 'Ekonomik hızda 36 ay üst sınır.', 'kalibre', ''],
  'ag.ins':        ['Adam-gün/m² — inşaat', 'Referans girdide 1,6875 (alan ve fiyattan bağımsız m² başına).', 'dogrulanmis', ''],
  'ag.mek':        ['Adam-gün/m² — mekanik', '0,2375', 'dogrulanmis', ''],
  'ag.elk':        ['Adam-gün/m² — elektrik', '0,225', 'dogrulanmis', ''],
  'ag.katOrani':   ['Adam-gün — kat duyarlılığı', 'İnşaat adam-günü kat tablosunun bu oranı kadarını izler.', 'kalibre', ''],
  'ag.cephe':      ['Adam-gün — cephe (m² başına/seçim birimi)', '', 'kalibre', ''],
  'ag.parke':      ['Adam-gün — parke', '', 'kalibre', ''],
  'ag.islak':      ['Adam-gün — ıslak hacim (inşaat)', '', 'kalibre', ''],
  'ag.beton':      ['Adam-gün — beton sınıfı', '', 'kalibre', ''],
  'ag.demirKg':    ['Adam-gün — demir (kg/m³ başına)', '', 'kalibre', ''],
  'ag.iksa':       ['Adam-gün — iksa (₺/m² başına)', '', 'kalibre', ''],
  'ag.mekIslak':   ['Adam-gün — ıslak hacim (mekanik)', '', 'kalibre', ''],
  'ag.mekAsansor': ['Adam-gün — asansör (mekanik)', '', 'kalibre', ''],
  'ges.katMin':    ['GES etkisi — alt sınır', 'GES bedeli = fiyat × (1 + ek) × clamp(ref.kat / kat, alt, üst): çatı alanı kat sayısıyla ters orantılı.', 'kalibre', ''],
  'ges.katMax':    ['GES etkisi — üst sınır', 'Az katlı binada GES etkisinin en çok kaç katına çıkacağı.', 'kalibre', ''],
  'isGunuAy':      ['Aylık iş günü', 'Adam-gün = Σ aylık işçi × bu değer.', 'dogrulanmis', ''],
  'ggKdvDisi':     ['GG\'nin KDV matrahı dışı payı', '0,65 → GG\'nin %65\'i matrahtan düşer (stopaj/tevkifat).', 'dogrulanmis', ''],
  'odeme.hakedisOrani': ['Ödeme — hakediş oranı', 'Aylık üretimin bir ay sonra ödenen payı.', 'dogrulanmis', ''],
  'odeme.teminatAy1':   ['Ödeme — teminat 1. dilim', 'Üretim toplamının, bitişten 1 ay sonra ödenen payı.', 'dogrulanmis', ''],
  'odeme.teminatAy2':   ['Ödeme — teminat 2. dilim', 'Bitişten 2 ay sonra. Üç oran toplamı 1 olmalı.', 'dogrulanmis', ''],
  // DIŞ MALİYETLER: inşaat toplamının (imalat+GG+KDV) DIŞINDA, ayrıca eklenir; KDV/GG uygulanmaz, nakit akışına girmez.
  // Formdaki ilgili alan boşsa bu katsayılardan otomatik değer üretilir (açık değer her zaman önceliklidir).
  'dis.kiraAylik':     ['Kira yardımı — aylık tutar (₺/malik)', 'KİRA YARDIMI = aylık tutar × malik sayısı × süre (ay). Her malike her ay ödenen kira. Formda "Kira ₺/ay" boşsa bu kullanılır. KDV eklenmez.', 'varsayim', 'Kira yardımı toplamı (₺)'],
  'dis.kiraSureOrani': ['Kira yardımı — süre oranı', 'Kira süresi (ay) = yuvarla(inşaat süresi × oran). 0,7 → inşaatın %70\'i. Formda "Kira süresi" boşsa kullanılır.', 'varsayim', 'Kira süresi (ay) ve kira toplamı'],
  'dis.tasinmaBirim':  ['Taşınma masrafı — birim (₺/malik)', 'TAŞINMA = birim masraf × malik sayısı. TEK SEFERLİDİR (süreyle çarpılmaz). Formda "Taşınma ₺" boşsa kullanılır.', 'varsayim', 'Taşınma masrafı toplamı (₺)'],
  'dis.malikM2':       ['Malik sayısı — alan başına (m²)', 'Malik sayısı = yuvarla(toplam inşaat alanı ÷ bu değer). Formda "Malik sayısı" boşsa kullanılır (karttaki "~daire" ile aynı kural).', 'varsayim', 'Malik sayısı → kira ve taşınma toplamı'],
  'prof.ins':     ['İşçi profili — inşaat (13 ay)', 'Aylık işçi ağırlıkları; başka sürelere yeniden örneklenir.', 'dogrulanmis', ''],
  'prof.mek':      ['İşçi profili — mekanik (13 ay)', '', 'dogrulanmis', ''],
  'prof.elk':      ['İşçi profili — elektrik (13 ay)', '', 'dogrulanmis', ''],
  'ver':           ['Sürüm etiketi', 'Çıktı JSON\'unda "ver" olarak görünür.', 'kalibre', '']
};

/* ---------- poz tabanlı bloklar: etiketler katsayı setinden (ad, birim) türetilir ---------- */
import { SEC } from '../hesap/alanlar.js';

const DIS_AD = { ins: 'inşaat', mek: 'mekanik', elk: 'elektrik' };
const SEG_AD = { B: 'Ekonomik+', A: 'Standart', Aplus: 'A+ Lüks' };
const SEG_ALAN = { ay: 'süre farkı (ay)', agIns: 'inşaat adam-gün çarpanı', agMek: 'mekanik adam-gün çarpanı', agElk: 'elektrik adam-gün çarpanı' };
const YAPISAL = new Set(['ad', 'birim', 'tur', 'baz', 'grup', 'dis', 'kat', 'poz', 'ilave', 'otopark', 'kalite_', 'secim', 'ov', 'olcek', 'ges']);

/** Yapısal (kimlik/bağ) alanları panelde gizlenir; yalnız fiyat/oran/miktar/ek ve değerler düzenlenir. */
export const gizliYaprak = p => {
  const a = p.split('.');
  if (a[0] === 'poz') return a[2] !== 'fiyat' && a[2] !== 'oran';
  if (a[0] === 'kalem') return a[2] !== 'miktar' && a[2] !== 'ek';
  if (a[0] === 'segment') return true;   // segment ön ayarları katsayı panelinde değil, "Segment ayarları" penceresinde düzenlenir
  return p === 'kirilim.gruplar';
};

/** Yol → [ad, açıklama, durum, etki]; poz/kalem/seçim/segment adları katsayı setinden (C) gelir. */
export function etiketle(p, C) {
  const e = KATSAYI_ETIKET[p];
  if (e) return e;
  const a = p.split('.'), T = (ad, ac, d = 'varsayim', et = '') => [ad, ac, d, et || (d === 'varsayim' ? 'Teknik ofis teyidi bekleyen taslak değer' : '')];
  if (a[0] === 'poz') {
    const z = C?.poz?.[a[1]] || {}, ad = z.ad || a[1];
    if (a[2] === 'fiyat') return T(ad + ' — birim fiyat (₺/' + (z.birim || 'birim') + ')', 'Poz birim fiyatı. Bütçe birimi piyasaya göre günceller; kalemler fiyat × miktar × (1 + ek) olarak hesaplanır. Referans proje: 3000 m², 5 kat, A, İstanbul.', /^P-0[1-4]$/.test(a[1]) ? 'kalibre' : 'varsayim', 'Taslak kalem tutarı (₺/m²); teknik ofis teyidi');
    if (a[2] === 'oran') return T(ad + ' — oran', z.tur === 'ek' ? 'Malzeme bedeline eklenen yerinde işçilik-makine-fire oranı (0,4582 = %45,82).' : 'Baz pozun fiyatına oran.', 'kalibre');
    return T(ad + ' — ' + a[2], 'Poz tanım alanı.', 'kalibre');
  }
  if (a[0] === 'kalem') {
    const k = C?.kalem?.[a[1]] || {}, ad = (k.ad || a[1]) + ' (' + (DIS_AD[k.dis] || '') + ')';
    if (a[2] === 'miktar') return T(ad + ' — miktar (birim/m²)', 'Kalemin 1 m² inşaat alanı başına poz miktarı. Bedel = poz fiyatı × miktar × (1 + ek).', 'kalibre');
    if (a[2] === 'ek') return T(ad + ' — ek poz', 'Kalemin malzeme bedeline eklenen yerinde ek pozunun kodu (ör. P-03).', 'kalibre');
    return T(ad + ' — ' + a[2], 'Kalem tanım alanı.', 'kalibre');
  }
  if (a[0] === 'secim') {
    const alan = SEC[a[1]], s = alan?.sec.find(x => x.k === a[2]);
    return T((alan?.ad || a[1]) + ' — ' + (s?.ad || a[2]), alan?.fiyat ? 'Seçimin ₺/m² değeri (poz fiyatı; (1 + ek) ile bedele girer).' : 'Seçimin bağıl fiyat oranı (kalem baz bedeli × oran; 1 = taban seçim).', 'kalibre');
  }
  if (a[0] === 'segment') {
    const sg = SEG_AD[a[1]] || a[1];
    if (a[2] === 'secimler') return T('Segment ' + sg + ' — seçim: ' + (SEC[a[3]]?.ad || a[3]), 'Segment seçilince forma yazılan seçim (ön ayar).', 'kalibre');
    if (a[2] === 'kalite') return T('Segment ' + sg + ' — kalite oranı (' + DIS_AD[a[3]] + ')', 'Kalite işaretli kalemlerin (ince işler, tesisat…) bedelini çarpar; A = 1. Eski gizli segment çarpanının açık karşılığı.', 'varsayim', 'Segmentin ince iş kalitesi (kalem bedeli çarpanı)');
    return T('Segment ' + sg + ' — ' + (SEG_ALAN[a[2]] || a[2]), 'Segmentin süre/adam-gün ayarı.', 'kalibre');
  }
  if (a[0] === 'kirilim') return T(p === 'kirilim.peyzaj' ? 'Kırılım — peyzajın yazıldığı grup' : 'Kırılım grupları', p === 'kirilim.peyzaj' ? 'Peyzaj bedeli hangi kırılım grubuna eklenir (0 Kaba Yapı … 3 Cephe & Doğrama).' : 'Kalem gruplarının adları (kalem.*.grup sırasıyla).', 'varsayim', 'Peyzajın kırılım grafiğindeki kalemi');
  return null;
}

/** Yol → [bölüm, alt başlık]: katsayı panelindeki gruplama (grup 3 birim fiyatlar · 4 ticari kurallar · 5 model katsayıları). */
export function bolumOf(p, C) {
  const a = p.split('.');
  if (a[0] === 'poz') return ['Birim fiyatlar (pozlar)', 'İnşai pozlar'];
  if (p === 'dis.kiraAylik' || p === 'dis.tasinmaBirim') return ['Birim fiyatlar (pozlar)', 'Kira ve taşınma'];
  if (a[0] === 'kalem') return ['Kalemler (metraj)', { ins: 'İnşaat', mek: 'Mekanik', elk: 'Elektrik' }[C?.kalem?.[a[1]]?.dis] || 'Kalemler'];
  if (a[0] === 'secim') return ['Seçenekler (alternatif değerleri)', SEC[a[1]]?.ad || a[1]];
  if (a[0] === 'segment') return ['Segmentler (ön ayar)', C?.segment?.[a[1]]?.ad || a[1]];
  if (a[0] === 'ggKdvDisi' || a[0] === 'odeme' || p === 'dis.kiraSureOrani' || p === 'dis.malikM2') return ['Ticari kurallar', a[0] === 'odeme' ? 'Ödeme' : 'GG / KDV / dış maliyet'];
  const alt = { ref: 'Referans proje', olcek: 'Ölçek eğrisi', kat: 'Kat ve blok', bina: 'Kat ve blok', katy: 'Küçük çarpanlar', nizam: 'Küçük çarpanlar', hiz: 'Küçük çarpanlar', otp: 'Küçük çarpanlar', nondaireCarpan: 'Küçük çarpanlar',
    peyzaj: 'Küçük çarpanlar', sure: 'Süre', ag: 'Adam-gün ve işçi profili', prof: 'Adam-gün ve işçi profili', isGunuAy: 'Adam-gün ve işçi profili', ges: 'GES', kirilim: 'Kırılım ve sürüm', ver: 'Kırılım ve sürüm' }[a[0]] || 'Diğer';
  return ['Model katsayıları', alt];
}
