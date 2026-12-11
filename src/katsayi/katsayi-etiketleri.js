/* Katsayı yolu -> [Türkçe ad, açıklama, durum, etki]
 * Katsayılar GLOBAL tek listedir: Hızlı Tahmin ve Detaylı Analiz sekmeleri aynı katsayıları kullanır (fark yalnız girdi detayıdır).
 * durum:   'varsayim' = makul tahmin — panelde "?" rozeti çıkar, teknik ofis ayarlamalı. Diğer değerler ('dogrulanmis', 'kalibre') yalnız kayıt amaçlıdır, arayüzde rozet göstermez.
 * etki:    "?" rozetinin ipucu metni, en çok 50 karakter (varsayim satırlarında zorunlu; test/test.js denetler).
 * Birimler: "₺/m²" = İstanbul (bölge 1), A paketi, kat 5, 1 blok tabanında; modelin tamamı model.js başlığında.
 * Burada olmayan yeni anahtarlar panelde yolu (ör. "w.yeniKalem") adıyla görünür. */
export const KATSAYI_ETIKET = {
  'ref.alan':      ['Fiyat bazı — alan (m²)', 'Kalibrasyon noktası: birim fiyatların geçerli olduğu proje koşulu. Ölçek eğrisi bu alanı 1,0 kabul eder; hesaplar bu noktaya göre karşılaştırma yapmaz.', 'kalibre', ''],
  'ref.kat':       ['Fiyat bazı — kat sayısı', 'Kalibrasyon noktası: kat tablosu ve GES çatı etkisi bu değeri 1,0 kabul eder.', 'kalibre', ''],
  'ref.katy':      ['Fiyat bazı — kat yüksekliği (m)', 'Kalibrasyon noktası: kat yüksekliği etkisi bu değeri 1,0 kabul eder.', 'kalibre', ''],
  'ref.bina':      ['Fiyat bazı — blok sayısı', 'Kalibrasyon noktası.', 'kalibre', ''],
  'olcek.a':       ['Ölçek eğrisi — sabit', 'İnşaat ₺/m² = a + b·ln(alan), 500 m² ile tavan arasında. Mek/elk aynı oranda ölçeklenir.', 'kalibre', ''],
  'olcek.b':       ['Ölçek eğrisi — ln(alan) katsayısı', 'Negatif: alan büyüdükçe ₺/m² düşer (5× alan ≈ −%29).', 'kalibre', ''],
  'olcek.tavan':   ['Ölçek eğrisi — tavan alan (m²)', 'Bu alandan sonra ₺/m² sabit kalır (kesme noktası; gözden geçirilebilir).', 'kalibre', ''],
  'olcek.kucukAlan': ['Küçük alan tablosu — alanlar (m²)', '500 m² altında ₺/m² tablodan ln(alan)\'da doğrusal ara değerlenir (sert prim).', 'kalibre', ''],
  'olcek.kucukDeger': ['Küçük alan tablosu — ₺/m²', 'Karşılık gelen inşaat ₺/m² (A paketi, kat 5).', 'kalibre', ''],
  'kat.tablo':     ['Kat etkisi tablosu (1..40 kat)', 'Toplam inşaat ₺/m² oranı; kat 5 = 1. 15 kata dek düşer, sonra yükselir (süreksiz bir eğri).', 'kalibre', ''],
  'bina.tavan':    ['Blok etkisi — üst sınır', 'Bu blok sayısından sonra blok maliyet etkisi artmaz (6).', 'kalibre', ''],
  'bina.kat':      ['Blok basamağı tablosu — kat noktaları', 'Aşağıdaki basamak dizilerinin tanımlı olduğu kat sayıları.', 'kalibre', ''],
  'bina.ins':      ['Blok basamağı — inşaat maliyeti', 'Her ek blokun inşaat ₺/m² artışı (oran); kat sayısı arttıkça küçülür (~1/kat).', 'kalibre', ''],
  'bina.ag':       ['Blok basamağı — adam-gün', 'Her ek blokun adam-gün artışı (oran), kata göre.', 'kalibre', ''],
  'bina.ay':       ['Blok basamağı — süre', 'Her ek blokun süreye eklediği oran, kata göre.', 'kalibre', ''],
  'katy.etki':     ['Kat yüksekliği duyarlılığı', 'Yapı ₺/m² çarpanı = 1 + etki × (kat yüksekliği − fiyat bazı kat yüksekliği).', 'kalibre', ''],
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
  'bolge.istanbul': ['Bölge çarpanı — İstanbul', 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.', 'varsayim', 'Bölge fiyat çarpanı (İstanbul)'],
  'bolge.izmir': ['Bölge çarpanı — İzmir', 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.', 'varsayim', 'Bölge fiyat çarpanı (İzmir)'],
  'bolge.ankara': ['Bölge çarpanı — Ankara', 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.', 'varsayim', 'Bölge fiyat çarpanı (Ankara)'],
  'bolge.marmara': ['Bölge çarpanı — Bursa / Marmara', 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.', 'varsayim', 'Bölge fiyat çarpanı (Bursa / Marmara)'],
  'bolge.ege': ['Bölge çarpanı — Ege–Akdeniz', 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.', 'varsayim', 'Bölge fiyat çarpanı (Ege–Akdeniz)'],
  'bolge.icanadolu': ['Bölge çarpanı — İç Anadolu', 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.', 'varsayim', 'Bölge fiyat çarpanı (İç Anadolu)'],
  'bolge.karadeniz': ['Bölge çarpanı — Karadeniz', 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.', 'varsayim', 'Bölge fiyat çarpanı (Karadeniz)'],
  'bolge.dogu': ['Bölge çarpanı — Doğu / GD', 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.', 'varsayim', 'Bölge fiyat çarpanı (Doğu / GD)'],
  'peyzaj.kur':    ['Peyzaj kur çarpanı', 'Peyzaj ₺ = max(0, arsa − alan/kat) × peyzaj ₺/m² × kur. Peyzaj kur ile çarpılır (bilinçli kural; gözden geçirilebilir).', 'kalibre', ''],
  'nondaireCarpan':['Daire dışı alan — maliyet çarpanı', 'Daire dışı alan maliyette bu katı kadar sayılır (0,5 = yarım). Mek/elk dahil.', 'kalibre', ''],
  'sure.a':        ['Süre — sabit (ay)', 'ay = (a + b·ln alan) × hız × blok × kat + segment + otopark farkı', 'kalibre', ''],
  'sure.b':        ['Süre — ln(alan) katsayısı', '', 'kalibre', ''],
  'sure.kat':      ['Süre — yüksek kat artışı', '10 kattan sonra her kat süreyi bu oranda uzatır.', 'kalibre', ''],
  'sure.katTavan': ['Süre — kat artışı tavanı', 'Kat artışı bu kata kadar sayılır.', 'kalibre', ''],
  'sure.min':      ['Süre — alt sınır (ay)', '', 'kalibre', ''],
  'sure.max':      ['Süre — üst sınır (ay)', 'Ekonomik hızda 36 ay üst sınır.', 'kalibre', ''],
  'ag.katOrani':   ['Adam-gün — kat duyarlılığı', 'İnşaat adam-günü (paket dışı işler + seçilen malzemelerin adam-günü) kat tablosunun bu oranı kadarını izler.', 'kalibre', ''],
  'ag.demirKg':    ['Adam-gün — demir (varsayılan kg/m³ üstü, kg başına)', 'Demir yoğunluğu (kalem.demir.demirKg) varsayılanı aştığında her fazla kg/m³ için eklenen adam-gün/m².', 'kalibre', ''],
  'ges.katMin':    ['GES etkisi — alt sınır', 'GES bedeli = fiyat × miktar × (1 + isc) × clamp(ref.kat / kat, alt, üst): çatı alanı kat sayısıyla ters orantılı.', 'kalibre', ''],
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
  'dis.malikM2':       ['Daire başı ortalama alan (m²)', 'Daire / malik sayısı = toplam inşaat alanı ÷ bu değer (formda "Daire / malik sayısı" boşsa). Kira/taşınma yuvarlanmış sayıyı, daire başına hesaplanan malzemeler (ıslak hacim, asansör, klima…) yuvarlanmamış sayıyı kullanır. Tüm "120"lerin tek kaynağı.', 'varsayim', 'Daire sayısı → daire başı malzemeler ve kira'],
  'prof.ins':     ['İşçi profili — inşaat (13 ay)', 'Aylık işçi ağırlıkları; başka sürelere yeniden örneklenir.', 'dogrulanmis', ''],
  'prof.mek':      ['İşçi profili — mekanik (13 ay)', '', 'dogrulanmis', ''],
  'prof.elk':      ['İşçi profili — elektrik (13 ay)', '', 'dogrulanmis', ''],
  'ver':           ['Sürüm etiketi', 'Çıktı JSON\'unda "ver" olarak görünür.', 'kalibre', '']
};

/* ---------- poz tabanlı bloklar: etiketler katsayı setinden (ad, birim) türetilir ---------- */
import { SEC } from '../hesap/alanlar.js';

const SEG_AD = { B: 'Ekonomik+', A: 'Standart', Aplus: 'A+ Lüks' };
const DIS_AD = { ins: 'inşaat', mek: 'mekanik', elk: 'elektrik' };
const SEG_ALAN = { ay: 'süre farkı (ay)', agIns: 'paket dışı inşaat adam-gün/m²', agMek: 'paket dışı mekanik adam-gün/m²', agElk: 'paket dışı elektrik adam-gün/m²' };

/** Yapısal (kimlik/bağ) alanları panelde gizlenir; yalnız fiyat/oran/miktar/ek ve değerler düzenlenir. */
export const gizliYaprak = p => {
  const a = p.split('.');
  if (a[0] === 'kalem') return !['miktar', 'demirKg', 'fire'].includes(a[2]);   // poz = çarpan (miktar); ad/grup/dis/kat/malzeme/surucu/ov/otopark/ges yapısaldır
  if (a[0] === 'malzeme') return !['fiyat', 'ag'].includes(a[2]);   // yalnız birim fiyat ve adam-gün; isc (0, fiyat bitmiş) ve ad/birim/alan/not/agKatsiz yapısal/gizli
  if (a[0] === 'segment') return !['agIns', 'agMek', 'agElk'].includes(a[2]);   // yalnız paket dışı adam-gün panelde (Model katsayıları); seçimler ve süre farkı "Segment ayarları" penceresinde
  return p === 'kirilim.gruplar';
};

/** Yol → [ad, açıklama, durum, etki]; poz/kalem/seçim/segment adları katsayı setinden (C) gelir. */
export function etiketle(p, C) {
  const e = KATSAYI_ETIKET[p];
  if (e) return e;
  const a = p.split('.'), T = (ad, ac, d = 'varsayim', et = '') => [ad, ac, d, et || (d === 'varsayim' ? 'Teknik ofis teyidi bekleyen taslak değer' : '')];
  if (a[0] === 'kalem') {
    const k = C?.kalem?.[a[1]] || {}, ad = (k.ad || a[1]) + ' (' + (DIS_AD[k.dis] || '') + ')';
    if (a[2] === 'miktar') { const M = C?.malzeme?.[k.malzeme] || {}, sur = k.surucu === 'daire' ? 'daire' : 'm² inşaat'; return T(ad + ' — çarpan (' + (M.birim || 'birim') + ' / ' + sur + ')', 'POZ ÇARPANI: ' + sur + ' başına ' + (M.birim || 'birim') + ' kullanım miktarı. Net metraj bilinmediği için operatörce sezgisel kalibre edilir. Bedel = seçilen malzeme fiyatı × çarpan × sürücü' + (k.surucu === 'daire' ? ' (daire sayısı)' : ' (m² inşaat)') + '. ' + (M.not || ''), 'varsayim', 'Tahmini metraj çarpanı (' + sur + ' başına)'); }
    if (a[2] === 'demirKg') return T(ad + ' — demir yoğunluğu (kg/m³ beton)', 'Demir miktarı = beton m³/m² × kg/m³ ÷ 1000 × fire. Formdaki "Demir (kg/m³)" boşsa bu kullanılır.', 'kalibre');
    if (a[2] === 'fire') return T(ad + ' — fire/bindirme çarpanı', 'Demir miktarına uygulanan fire/bindirme çarpanı (1,0204).', 'kalibre');
    return T(ad + ' — ' + a[2], 'Kalem tanım alanı.', 'kalibre');
  }
  if (a[0] === 'malzeme') {
    const M = C?.malzeme?.[a[1]] || {}, ad = M.ad || a[1], sec = SEC[M.alan || a[1]]?.sec.find(x => x.k === a[3]) || (a[3] === 'tek' ? { ad: 'birim fiyat' } : null);
    if (a[2] === 'isc') return T(ad + ' — ek gider oranı (fiyat bitmiş: 0)', 'Fiyatlar işçilik dahil bitmiş birim fiyattır; bu oran 0 kalır (ileride işçilik ayrıştırılırsa kullanılır). Kalem bedeli = fiyat × çarpan × (1 + oran).', 'varsayim', 'Grubun ek gider oranı');
    if (a[2] === 'ag') return T(ad + ' — ' + (sec?.ad || a[3]) + ' · adam-gün (adam-gün/' + (M.birim || 'birim') + ')', 'Birim malzeme başına adam-gün. Toplam adam-gün = Σ adam-gün/birim × kullanım çarpanı.', 'varsayim', 'Malzemenin birim başına adam-günü');
    return T(ad + ' — ' + (sec?.ad || a[3]) + ' · birim fiyat (₺/' + (M.birim || 'birim') + ')', 'Malzemenin işçilik DAHİL bitmiş birim fiyatı; kalite sınıfı seçilen varyantlardan gelir. Seçilirse kalem bedeli = fiyat × poz çarpanı × sürücü; taban/fark ayrımı yoktur.', ['demir', 'hafriyat'].includes(a[1]) ? 'kalibre' : 'varsayim', 'Malzeme birim fiyatı (teknik ofis teyidi)');
  }
  if (a[0] === 'segment') {
    const sg = SEG_AD[a[1]] || a[1];
    if (a[2] === 'secimler') return T('Segment ' + sg + ' — seçim: ' + (SEC[a[3]]?.ad || a[3]), 'Segment seçilince forma yazılan seçim (ön ayar).', 'kalibre');
    if (a[2] === 'ay') return T('Segment ' + sg + ' — ' + SEG_ALAN.ay, 'Segmentin inşaat süresi farkı (ay).', 'kalibre');
    return T('Segment ' + sg + ' — ' + SEG_ALAN[a[2]], 'ADAM-GÜN VARSAYILANI: malzeme grubunda adam-gün (ag) tanımı olmayan tüm işlerin disiplin başına ortak adam-günü (m² başına). Seçilen malzemelerin ag değeri bunun üstüne eklenir.', 'varsayim', 'ag tanımsız işlerin ortak adam-günü');
  }
  if (a[0] === 'kirilim') return T(p === 'kirilim.peyzaj' ? 'Kırılım — peyzajın yazıldığı grup' : 'Kırılım grupları', p === 'kirilim.peyzaj' ? 'Peyzaj bedeli hangi kırılım grubuna eklenir (0 Kaba Yapı … 3 Cephe & Doğrama).' : 'Kalem gruplarının adları (kalem.*.grup sırasıyla).', 'varsayim', 'Peyzajın kırılım grafiğindeki kalemi');
  return null;
}

/** Yol → [bölüm, alt başlık]: katsayı panelindeki gruplama (grup 3 birim fiyatlar · 4 ticari kurallar · 5 model katsayıları). */
export function bolumOf(p, C) {
  const a = p.split('.');
  if (p === 'dis.kiraAylik' || p === 'dis.tasinmaBirim') return ['Ticari kurallar', 'Kira ve taşınma'];
  if (a[0] === 'kalem') return ['Pozlar (çarpan)', { ins: 'İnşaat', mek: 'Mekanik', elk: 'Elektrik' }[C?.kalem?.[a[1]]?.dis] || 'Kalemler'];
  if (a[0] === 'malzeme') return ['Malzemeler (birim fiyatlar)', C?.malzeme?.[a[1]]?.ad || a[1]];
  if (a[0] === 'segment') return ['Model katsayıları', 'Adam-gün ve işçi profili'];
  if (a[0] === 'ggKdvDisi' || a[0] === 'odeme' || p === 'dis.kiraSureOrani' || p === 'dis.malikM2') return ['Ticari kurallar', a[0] === 'odeme' ? 'Ödeme' : 'GG / KDV / dış maliyet'];
  const alt = { ref: 'Fiyat bazı (kalibrasyon noktası)', olcek: 'Ölçek eğrisi', kat: 'Kat ve blok', bina: 'Kat ve blok', katy: 'Küçük çarpanlar', nizam: 'Küçük çarpanlar', hiz: 'Küçük çarpanlar', otp: 'Küçük çarpanlar', nondaireCarpan: 'Küçük çarpanlar',
    peyzaj: 'Küçük çarpanlar', bolge: 'Bölge çarpanları', sure: 'Süre', ag: 'Adam-gün ve işçi profili', prof: 'Adam-gün ve işçi profili', isGunuAy: 'Adam-gün ve işçi profili', ges: 'GES', kirilim: 'Kırılım ve sürüm', ver: 'Kırılım ve sürüm' }[a[0]] || 'Diğer';
  return ['Model katsayıları', alt];
}
