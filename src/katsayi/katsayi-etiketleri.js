/* Katsayı yolu -> [Türkçe ad, açıklama, durum, etki]
 * Katsayılar GLOBAL tek listedir: Hızlı Tahmin ve Detaylı Analiz sekmeleri aynı katsayıları kullanır (fark yalnız girdi detayıdır).
 * durum:   'varsayim' = makul tahmin — panelde "?" rozeti çıkar, teknik ofis ayarlamalı. Diğer değerler ('dogrulanmis', 'kalibre') yalnız kayıt amaçlıdır, arayüzde rozet göstermez.
 * etki:    "?" rozetinin ipucu metni, en çok 50 karakter (varsayim satırlarında zorunlu; test/test.js denetler).
 * Birimler: "₺/m²" = İstanbul (bölge 1), A paketi, kat 5, 1 blok tabanında; modelin tamamı model.js başlığında.
 * Burada olmayan yeni anahtarlar panelde yolu (ör. "w.yeniKalem") adıyla görünür. */
const SEGAD = { E: 'En Ekonomik', B: 'Ekonomik+', A: 'Standart', Aplus: 'A+ Lüks' };
const SEG_ALAN = { ins: 'inşaat ₺/m² çarpanı', mek: 'mekanik ₺/m² çarpanı', elk: 'elektrik ₺/m² çarpanı', z: 'seçenek birimlerinin çarpanı', ay: 'süre farkı (ay)',
  agIns: 'inşaat adam-gün çarpanı', agMek: 'mekanik adam-gün çarpanı', agElk: 'elektrik adam-gün çarpanı' };
const segEtiket = Object.fromEntries(Object.entries(SEGAD).flatMap(([s, ad]) => Object.entries(SEG_ALAN).map(([a, n]) => [
  'seg.' + s + '.' + a, ['Segment ' + ad + ' — ' + n, 'Paket başına çarpan (A = 1).', 'kalibre', '']])));
const SEC_AD = { cephe: 'Cephe', dograma: 'Doğrama', korkuluk: 'Korkuluk', parke: 'Parke', islak: 'Islak hacim', cati: 'Çatı', beton: 'Beton sınıfı', asansor: 'Asansör' };
const secEtiket = Object.fromEntries([['ins', Object.keys(SEC_AD).filter(k => k !== 'asansor')], ['mek', ['islak', 'asansor']]].flatMap(([d, L]) => L.map(k => [
  'secenek.' + d + '.' + k, [SEC_AD[k] + ' — ' + (d === 'ins' ? 'inşaat' : 'mekanik') + ' birimi (₺/m²)', 'Seçim çarpanı 1 artınca (ör. 1,0 → 2,0) eklenen ₺/m²; segment z çarpanı ve ölçek/hız ile çarpılır.', 'kalibre', '']])));

const PAKET = Object.fromEntries(Object.keys(SEGAD).flatMap(s => ['cephe', 'parke', 'islak', 'beton', 'asansor'].map(k => [
  'seg.' + s + '.paket.' + k, ['Segment ' + SEGAD[s] + ' — paket seçimi: ' + SEC_AD[k], 'Segmentin hazır paketindeki seçim çarpanı (alanlar.js › PRESET ile aynı). Adam-günde seçim farkı bu değere göre alınır.', 'kalibre', '']])));

const KIR_AD = { ...SEC_AD, panjur: 'Motorlu panjur', ankastre: 'Ankastre', tezgah: 'Mutfak tezgâhı', kapidolap: 'Kapı & dolap', asmatavan: 'Asma tavan', iksa: 'İksa / temel', fbeton: 'Beton fiyatı farkı', fdemir: 'Demir fiyat/oran farkı', fhafriyat: 'Hafriyat fiyatı farkı', peyzaj: 'Peyzaj' };
const kirEtiket = Object.fromEntries(Object.entries(KIR_AD).filter(([k]) => k !== 'asansor').map(([k, ad]) => [
  'insKirEsle.' + k, ['Kırılım kalemi — ' + ad, 'Bu girdinin taban değerinden farkı hangi kırılım kalemine yazılır: 0 Kaba Yapı · 1 Kaba İnce · 2 İnce Yapı · 3 Cephe & Doğrama.', 'varsayim', 'Bu kalemin kırılım grafiğindeki payı']]));

export const KATSAYI_ETIKET = {
  'ref.alan':      ['Referans alan (m²)', 'Ölçek eğrisinin 1,0 kabul ettiği alan (taban senaryo).', 'kalibre', ''],
  'ref.kat':       ['Referans kat sayısı', 'Kat tablosu ve GES etkisi bu değere göre ölçülür.', 'kalibre', ''],
  'ref.katy':      ['Referans kat yüksekliği (m)', 'Kat yüksekliği etkisi bu değere göre ölçülür.', 'kalibre', ''],
  'ref.bina':      ['Referans blok sayısı', '', 'kalibre', ''],
  'ref.iksa':      ['Referans iksa (₺/m²)', 'Taban senaryodaki iksa/temel birimi (Mini kazık = 450). Başka iksa seçimi ilaveCarpan ile fark olarak eklenir.', 'kalibre', ''],
  'ref.demir':     ['Referans demir oranı (kg/m³)', 'Demir farkı bu değere göre hesaplanır.', 'kalibre', ''],
  'taban.ins':     ['Taban inşaat yapı birimi (₺/m²)', 'İnşaat ₺/m²nin yapı kısmı (iksa ve seçenekler hariç); A paketi, referans girdide.', 'kalibre', ''],
  'taban.mek':     ['Taban mekanik (₺/m²)', 'Referans girdide mekanik ₺/m²; alan ölçeği ve hızla çarpılır. Kat/blok/kat yüksekliğinden bağımsız.', 'kalibre', ''],
  'taban.elk':     ['Taban elektrik (₺/m²)', 'Referans girdide elektrik ₺/m²; alan ölçeği ve hızla çarpılır.', 'kalibre', ''],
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
  'otp.yokCarpan': ['Bodrum/otopark yoksa — çarpan', 'Otopark yokken yapı ₺/m² çarpanı (iksa ayrıca sıfırlanır).', 'kalibre', ''],
  'otp.yokAy':     ['Bodrum/otopark yoksa — süre farkı (ay)', 'Negatif: bodrum yoksa süre kısalır.', 'kalibre', ''],
  ...segEtiket,
  ...PAKET,
  ...secEtiket,
  ...kirEtiket,
  'ilaveCarpan':   ['İlave/iksa/fiyat farkı birim çarpanı', 'Panjur, ankastre, tezgah, iksa farkı, beton/demir/hafriyat farkı gibi ₺/m² girişlerinin gerçek ₺/m² karşılığı (≈1,458; alan/kat/hızla ölçeklenir).', 'kalibre', ''],
  'fiyat.beton0':  ['Referans beton fiyatı (₺/m³)', 'Kullanıcı beton fiyatı girerse fark bu değere göre hesaplanır.', 'kalibre', ''],
  'fiyat.demir0':  ['Referans demir fiyatı (₺/ton)', '', 'kalibre', ''],
  'fiyat.hafriyat0': ['Referans hafriyat fiyatı (₺/m³)', '', 'kalibre', ''],
  'fiyat.betonM3': ['Beton miktarı (m³/m²)', 'Beton fiyat farkının ₺/m² karşılığı (ilaveCarpan birimiyle).', 'kalibre', ''],
  'fiyat.demirM3': ['Demir miktarı (ton/m³ beton eşdeğeri)', 'Demir fiyatı/oranı farkının ₺/m² karşılığı.', 'kalibre', ''],
  'fiyat.hafriyatM3': ['Hafriyat miktarı (m³/m²)', 'Hafriyat fiyat farkının ₺/m² karşılığı (yalnız bodrum varken).', 'kalibre', ''],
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
  'ges.katMin':    ['GES etkisi — alt sınır', 'GES ₺ etkisi = ilaveCarpan × clamp(ref.kat / kat, alt, üst): çatı alanı kat sayısıyla ters orantılı.', 'kalibre', ''],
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
  'insKir':        ['İnşaat kırılımı — taban payları', '[ad, oran] çiftleri: taban noktada (Standart paket, referans girdiler) inşaat bedelinin kalemlere dağılımı; toplam 1,00. Seçim ve ilave farkları insKirEsle ile kalemlere eklenir; toplam değişmez.', 'dogrulanmis', ''],
  'ver':           ['Sürüm etiketi', 'Çıktı JSON\'unda "ver" olarak görünür.', 'kalibre', '']
};
