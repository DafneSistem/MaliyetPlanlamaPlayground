/* HESAP HARİTASI — hesap motorunun (model.js) görsel haritasının TEK veri kaynağı. Saf veri, arayüzden bağımsız.
 *
 * Her düğüm: bir hesap adımı, girdi ya da katsayı grubu. Oklar `girdi` listesinden çizilir (kimden → kime).
 *   id      benzersiz anahtar            kol   sütun (0 = girdi, 1 = katsayı, 2.. = hesap; ok her zaman soldan sağa → kaynağın kolu < hedefin kolu)
 *   tur     'girdi' | 'katsayi' | 'hesap'  (rengi belirler)
 *   durum   'dogrulanmis' ✓ eski çıktıdan birebir · 'kalibre' ◐ yalnız referans girdide eski sonuca uyar · 'varsayim' ? eski karşılığı bilinmiyor · 'yeni' + eski sistemde yok
 *   formul  satır satır formül            ornek  REFERANS girdi + varsayılan katsayılarla STATİK örnek (aşağıdaki ORNEK_BASLIK)
 *   ekran   (ops.) bu değerin ekranda görüldüğü yer
 *   sayi    (ops.) { deger, al } → test/test.js, `al(r)` hesap çıktısını `deger` ile karşılaştırır (örnekler bayatlamasın diye)
 *
 * DEĞİŞKENLER: formul/ornek satırlarında `{ad}` biçiminde yazılan her ad TIKLANABİLİR değişkendir; tıklanınca tüm kutularda vurgulanır.
 *   Ad, model.js'teki değişken/katsayı yoludur (ör. {elkTL}, {ref.alan}). Her ad için bir açıklama ZORUNLUDUR: katsayılar için katsayi-etiketleri.js,
 *   diğerleri (girdi / ara hesap) aşağıdaki DEGISKEN tablosu; test/test.js eksik açıklamayı yakalar. Düz sözcüklere ({} olmadan) tıklanmaz.
 *
 * KURAL (CLAUDE.md §5b): hesaba yeni bir mantık eklendiğinde buraya da düğüm eklenir; formül model.js'teki ile birebir aynı olmalı.
 * Örnek sayılar elle gömülüdür (statik); `sayi` alanı olan düğümler test ile korunur, diğerleri model/katsayı değişince elle güncellenmelidir. */
import { KATSAYI_ETIKET } from '../katsayi/katsayi-etiketleri.js';

export const ORNEK_BASLIK = 'Örnek: 1500 m² · 5 kat · 1 blok · kat yük. 2,90 m · İstanbul · Standart paket · 1 bitişik · otopark var · normal hız · mini kazık · GG %11 · KDV %20 — varsayılan katsayı seti. Eski sistemin çıktısı: toplam 62.925.017 ₺ · 13 ay · 3.225 adam-gün.';

export const DURUM = {
  dogrulanmis: ['✓', 'Eski çıktıdan birebir doğrulandı'],
  kalibre: ['◐', 'Yalnız referans girdide eski sonuca uyar'],
  varsayim: ['?', 'Eski karşılığı bilinmiyor, varsayım'],
  yeni: ['+', 'Eski sistemde yok, sonradan eklendi']
};
export const TUR = { girdi: 'Girdi (formdan)', katsayi: 'Katsayı (panelden)', hesap: 'Hesap adımı' };
export const KOLON_AD = ['Girdiler (form)', 'Katsayılar (panel)', 'Ön hesaplar', 'Birim maliyet · dış maliyet', 'Nihai birim', 'Disiplin bedeli', 'İmalat', 'Genel gider', 'KDV', 'Toplam', 'Nakit akışı · genel toplam'];

/* Katsayı OLMAYAN değişkenlerin açıklaması: ad → [tür ('girdi' | 'hesap' | 'katsayi'), açıklama]. Katsayılar katsayi-etiketleri.js'ten gelir. */
export const DEGISKEN = {
  // girdiler (form)
  alan: ['girdi', 'Toplam inşaat alanı (m², brüt; otopark ve bodrum dahil)'], nondaire: ['girdi', 'Daire niteliğinde olmayan alan (m²): otopark, depo, sığınak'],
  kat: ['girdi', 'Kat sayısı'], bina: ['girdi', 'Blok sayısı'], katy: ['girdi', 'Kat yüksekliği (m)'],
  niz: ['girdi', 'Nizam: ayrık / köşe / 1 bitişik / 2 bitişik'], otp: ['girdi', 'Bodrum + otopark var mı (var / yok)'], hiz: ['girdi', 'İnşaat hızı: hızlı / normal / ekonomik'],
  bolge: ['girdi', 'Bölge çarpanı (İstanbul = 1,00 … Doğu/GD = 0,91)'],
  beton: ['girdi', 'Beton sınıfı çarpanı (C30 = 1,0)'], cephe: ['girdi', 'Cephe çarpanı (boya 0,9 · mantolama 1,0 · prekast 1,7 …)'], dograma: ['girdi', 'Doğrama çarpanı (PVC 0,73 · alüminyum 1,0)'],
  korkuluk: ['girdi', 'Korkuluk çarpanı (metal 0,55 · cam 1,0)'], parke: ['girdi', 'Parke çarpanı (laminat 1,0 … masif 3,0)'], islak: ['girdi', 'Islak hacim çarpanı (ekonomik 0,8 … lüks 1,4)'],
  cati: ['girdi', 'Çatı çarpanı (teras 1,0 · kiremit 1,3 · kenet 1,5)'], asansor: ['girdi', 'Asansör çarpanı (yerli orta 0,7 … ithal 1,4)'],
  iksa: ['girdi', 'İksa / temel birimi (₺/m²; mini kazık 450). Otopark yoksa uygulanmaz'], demir: ['girdi', 'Demir oranı (kg/m³; boşsa referans)'],
  fbeton: ['girdi', 'Beton fiyatı (₺/m³; boşsa referans)'], fdemir: ['girdi', 'Demir fiyatı (₺/ton; boşsa referans)'], fhafriyat: ['girdi', 'Hafriyat fiyatı (₺/m³; boşsa referans)'],
  panjur: ['girdi', 'İlave: motorlu panjur (₺/m²)'], ankastre: ['girdi', 'İlave: ankastre (₺/m²)'], akilli: ['girdi', 'İlave: akıllı ev (₺/m²)'], ges: ['girdi', 'İlave: GES güneş enerjisi (₺/m²)'],
  kapidolap: ['girdi', 'İlave: kapı & dolap farkı (₺/m²; MDF PVC −150)'], tezgah: ['girdi', 'İlave: mutfak tezgâhı farkı (₺/m²)'], asmatavan: ['girdi', 'İlave: asma tavan farkı (₺/m²)'], klima: ['girdi', 'İlave: klima farkı (₺/m²)'],
  arsa: ['girdi', 'Arsa alanı (m², isteğe bağlı; peyzaj hesabı için)'], peyzaj: ['girdi', 'Peyzaj birimi (₺/m²)'],
  'GG%': ['girdi', 'Genel gider oranı (%)'], 'KDV%': ['girdi', 'KDV oranı (%)'],
  malik: ['girdi', 'Malik (ev sahibi) sayısı. Boşsa alan ÷ dis.malikM2 ile otomatik'], kiraAy: ['girdi', 'Kira yardımı süresi (ay). Boşsa inşaat süresi × dis.kiraSureOrani ile otomatik'],
  kiraBirim: ['girdi', 'Kira yardımı, malik başına aylık (₺). Formdaki "Kira ₺/ay"; boşsa dis.kiraAylik'], tasinmaBirim: ['girdi', 'Taşınma masrafı, malik başına tek sefer (₺). Formdaki "Taşınma ₺"; boşsa dis.tasinmaBirim'],
  // katsayı tabloları (tek yoldan okunmayanlar)
  nizam: ['katsayi', 'Nizam çarpanı tablosu: ayrık 1,04 · köşe 1,02 · 1 bitişik 1,00 · 2 bitişik 0,97 (nizam.*)'],
  'hiz.maliyet': ['katsayi', 'Seçili hızın maliyet çarpanı: hızlı 1,04 · normal 1,00 · ekonomik 0,97 (hiz.*.maliyet)'],
  'hiz.sure': ['katsayi', 'Seçili hızın süre çarpanı: hızlı 0,85 · normal 1,00 · ekonomik 1,25 (hiz.*.sure)'],
  // hesap sonuçları
  nd: ['hesap', 'Daire dışı alan = min(alan, nondaire) (m²)'], daire: ['hesap', 'Daire alanı = alan − daire dışı alan (m²)'],
  refInsM2: ['hesap', 'Referanstaki inşaat birimi (₺/m², iksa dahil): toplam imalattan mek/elk çıkarılarak bulunur'], baseStruct: ['hesap', 'Referans yapı birimi, iksa hariç (₺/m²). Tüm çarpanların taban değeri'],
  yapi: ['hesap', 'Yapı çarpanı: seçimlerin ağırlıklı toplamı (varsayılan seçimlerde 1,0)'], fKat: ['hesap', 'Kat etkisi çarpanı'], fKaty: ['hesap', 'Kat yüksekliği çarpanı'], fBina: ['hesap', 'Blok sayısı çarpanı'],
  fNiz: ['hesap', 'Nizam çarpanı'], fHiz: ['hesap', 'Hız (maliyet) çarpanı'], fOlcek: ['hesap', 'Ölçek çarpanı (büyük binada m² maliyeti düşer)'], fOtp: ['hesap', 'Otopark çarpanı (otopark yoksa düşer)'],
  insM2: ['hesap', 'İnşaat birimi, yapı kısmı (₺/m²; iksa ve fiyat farkları hariç)'], betonFark: ['hesap', 'Girilen beton fiyatının referanstan farkı (₺/m²)'], demirFark: ['hesap', 'Girilen demir oranı/fiyatının referanstan farkı (₺/m²)'],
  hafriyatFark: ['hesap', 'Girilen hafriyat fiyatının referanstan farkı (₺/m²; otopark varsa)'], insM2son: ['hesap', 'İnşaat birimi, nihai (₺/m²) = yapı + fiyat farkları + iksa'],
  ilave: ['hesap', 'İlaveler toplamı (₺/m², daire alanına uygulanır)'], peyzajTL: ['hesap', 'Peyzaj bedeli (₺) = arsa × peyzaj'],
  insTL: ['hesap', 'İnşaat bedeli (₺)'], mekTL: ['hesap', 'Mekanik bedeli (₺)'], elkTL: ['hesap', 'Elektrik bedeli (₺)'], imalat: ['hesap', 'İmalat (₺) = inşaat + mekanik + elektrik (GG ve KDV hariç)'],
  'md.ins': ['hesap', 'İnşaat adam-günü'], 'md.mek': ['hesap', 'Mekanik adam-günü'], 'md.elk': ['hesap', 'Elektrik adam-günü'], 'md.top': ['hesap', 'Toplam adam-gün'],
  profil: ['hesap', 'Aylık işçi profili: 13 aylık eğri, proje süresine yeniden örneklenmiş (Σ = 1)'], isci: ['hesap', 'Aylık işçi sayısı (disiplin başına)'], ortIsci: ['hesap', 'Ortalama günlük işçi sayısı'],
  pay: ['hesap', 'Disiplin payı = disiplin bedeli ÷ imalat (inşaat, mek, elk)'], Dt: ['hesap', 'Disiplin başına KDV dahil bedel = toplam × pay'], uretim: ['hesap', 'Aylık üretim (KDV dahil hakediş)'], odeme: ['hesap', 'Aylık ödeme (hakediş gecikmesi + teminat dilimleri)'],
  gg: ['hesap', 'Genel gider (₺) = imalat × GG%'], kdvMatrah: ['hesap', 'KDV matrahı = imalat + GG\'nin KDV\'ye giren kısmı'], kdv: ['hesap', 'KDV (₺)'], toplam: ['hesap', 'Toplam, KDV dahil (₺): yalnız inşaat maliyeti'], birim: ['hesap', 'Birim maliyet = toplam ÷ alan (₺/m²)'],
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

export const DUGUMLER = [
  // ---------- KOL 0: girdiler ----------
  { id: 'g-alan', kol: 0, tur: 'girdi', ad: 'Alan', formul: ['{alan} = toplam inşaat alanı (m²)', '{nondaire} = daire niteliğinde olmayan alan (m²)'], ornek: ['{alan} 1.500 m² · {nondaire} 0 m²'], ne: 'Bodrum/otopark dahil brüt alan. Daire dışı kısım (otopark, depo, sığınak) daha ucuz hesaplanır.' },
  { id: 'g-bina', kol: 0, tur: 'girdi', ad: 'Kat · blok · kat yüksekliği', formul: ['{kat} = kat sayısı', '{bina} = blok sayısı', '{katy} = kat yüksekliği (m)'], ornek: ['{kat} 5 · {bina} 1 · {katy} 2,90 m'], ne: 'Blok sayısı alan/400 ile sınırlanır (arayüz kuralı).' },
  { id: 'g-kosul', kol: 0, tur: 'girdi', ad: 'Nizam · otopark · hız · bölge', formul: ['{niz}: ayrık / köşe / 1 / 2 bitişik', '{otp}: var / yok · {hiz}: hızlı / normal / ekonomik', '{bolge}: şehir çarpanı (İstanbul = 1,00 … Doğu = 0,91)'], ornek: ['{niz} 1 bitişik · {otp} var · {hiz} normal · {bolge} 1,00 (İstanbul)'], ne: 'Bölge çarpanı yalnız inşaat ve mek/elk bedelini ölçekler.' },
  { id: 'g-secim', kol: 0, tur: 'girdi', ad: 'Segment paketi seçimleri', formul: ['{beton} · {cephe} · {dograma} · {korkuluk}', '{parke} · {islak} · {cati} · {asansor}', 'her biri bir çarpan (ör. cephe: boya 0,9 · mantolama 1,0 · prekast 1,7)'], ornek: ['Standart (A) paket: hepsi 1,0'], ne: 'Segment seçilince paket doldurur; elle değiştirilebilir. Hızlı Tahmin\'de yalnız paket geçerlidir.' },
  { id: 'g-fiyat', kol: 0, tur: 'girdi', ad: 'İksa ve fiyat override\'ları', formul: ['{iksa} (₺/m²) · {demir} kg/m³', '{fbeton} ₺/m³ · {fdemir} ₺/ton · {fhafriyat} ₺/m³ (boşsa referans)'], ornek: ['{iksa} 450 (mini kazık) · fiyatlar boş = referans'], ne: 'Kullanıcı kendi piyasa fiyatını girerse fark inşaat birimine eklenir.' },
  { id: 'g-ilave', kol: 0, tur: 'girdi', ad: 'İlaveler · arsa · peyzaj', formul: ['ilaveler (₺/m²): {panjur}, {ankastre}, {akilli}, {ges}, {kapidolap}, {tezgah}, {asmatavan}, {klima}', '{arsa} (m²) × {peyzaj} (₺/m²)'], ornek: ['ilaveler 0 · {arsa} 0 → peyzaj 0'], ne: 'Standart pakette ilave yok; A+ pakette 350+600+250+450+90+150 ₺/m² gelir.' },
  { id: 'g-mali', kol: 0, tur: 'girdi', ad: 'GG % · KDV %', formul: ['{GG%} = genel gider oranı', '{KDV%} = KDV oranı'], ornek: ['{GG%} 11 · {KDV%} 20'], ne: 'Hızlı Tahmin\'de sabit 11 ve 20.' },
  { id: 'g-dis', kol: 0, tur: 'girdi', ad: 'Dış maliyet alanları', formul: ['{malik}, {kiraAy}, {kiraBirim} (₺/ay), {tasinmaBirim} (₺)', 'boş = otomatik; 0 yazılırsa gerçekten 0'], ornek: ['hepsi boş (otomatik)'], ne: 'Yalnız Detaylı Analiz\'de görünür. AI bunları kendiliğinden doldurmaz; AI sonrası kontrol notu çıkar.' },

  // ---------- KOL 1: katsayılar ----------
  { id: 'k-ref', kol: 1, tur: 'katsayi', durum: 'kalibre', ad: 'ref.* · mekM2 · elkM2', formul: ['{ref.alan}, {ref.kat}, {ref.katy}, {ref.bina}', '{ref.imalat}, {ref.iksa}, {ref.demir}', '{mekM2}, {elkM2}: mekanik / elektrik ₺/m²'], ornek: ['{ref.alan} 1.500 · {ref.kat} 5 · {ref.katy} 2,9 · {ref.bina} 1', '{ref.imalat} 47.753.675 ₺ · {ref.iksa} 450 · {ref.demir} 116', '{mekM2} 3.231,24 · {elkM2} 1.845,05 ₺/m²'], ne: 'Modelin "1,00" kabul ettiği referans nokta. Genel fiyat seviyesi ref.imalat ile ölçeklenir.' },
  { id: 'k-w', kol: 1, tur: 'katsayi', durum: 'varsayim', ad: 'w.* yapı ağırlıkları', formul: ['{w.betonarme} .28 · {w.sabitInce} .22 · {w.cephe} .07 · {w.dograma} .05 · {w.korkuluk} .02', '{w.parke} .05 · {w.islak} .08 · {w.cati} .04 · {w.asansor} .04 · {w.genel} .15 → Σ = 1,00'], ornek: ['Σ = 1,00'], ne: 'Seçimlerin (cephe, parke…) toplam maliyeti ne kadar oynattığını belirler.' },
  { id: 'k-carpan', kol: 1, tur: 'katsayi', durum: 'varsayim', ad: 'Kat · yükseklik · blok · nizam · hız · ölçek', formul: ['{katSabit} .88 · {katYayilan} .12', '{katyEtki} .6 · {binaArtis} .03', '{nizam}: ayrık 1,04 · köşe 1,02 · b1 1,00 · b2 0,97', '{hiz.maliyet}: hızlı 1,04 · normal 1,00 · yavaş 0,97', '{olcekUs} −0,03 · {otpYokCarpan} 0,96'], ornek: ['referansta hepsi 1,00'], ne: 'Referanstan uzaklaşan girdinin birim maliyeti ne yönde, ne kadar etkilediği.' },
  { id: 'k-fiyat', kol: 1, tur: 'katsayi', durum: 'varsayim', ad: 'Referans fiyat · miktar', formul: ['{ref.fbeton} 4.500 ₺/m³ · {ref.fdemir} 26.000 ₺/ton · {ref.fhafriyat} 600 ₺/m³', '{betonM3M2} 0,36 m³/m² · {hafriyatM3M2} 0,9 m³/m²'], ornek: ['4.500 · 26.000 · 600 · 0,36 · 0,9'], ne: 'Girilen fiyatın referanstan farkı bu miktarlarla ₺/m²\'ye çevrilir.' },
  { id: 'k-nd', kol: 1, tur: 'katsayi', durum: 'varsayim', ad: 'Daire dışı alan katsayıları', formul: ['{nondaireCarpan} 0,45 (inşaat)', '{nondaireMekElk} 0,6 (mek/elk)'], ornek: ['0,45 · 0,60'], ne: 'Otopark/depo m² bedeli, daire alanının bu katıdır.' },
  { id: 'k-sure', kol: 1, tur: 'katsayi', durum: 'varsayim', ad: 'sure.* · hiz.sure', formul: ['{sure.sabit} 6 · {sure.kat} 1,1 · {sure.alan} 1,5 · {sure.alanUs} 0,6 · {sure.min} 4 · {sure.max} 60', '{hiz.sure}: hızlı 0,85 · normal 1,00 · yavaş 1,25'], ornek: ['6 + 1,1×5 + 1,5×1 = 13 (referansta 13 ay\'a kalibre)'], ne: 'Süre kat ve alanla artar; hız seçimi çarpar.' },
  { id: 'k-isci', kol: 1, tur: 'katsayi', durum: 'dogrulanmis', ad: 'Adam-gün · işçi profili', formul: ['{mdPerM2.ins} 1,6875 · {mdPerM2.mek} 0,2375 · {mdPerM2.elk} 0,225 adam-gün/m²', '{mdInsExp} 1 · {isGunuAy} 24', '{prof.ins} / {prof.mek} / {prof.elk}: 13 aylık işçi profili (Σ=1\'e normalize, başka süreye yeniden örneklenir)'], ornek: ['1,6875 · 0,2375 · 0,225 · 24 gün/ay'], ne: 'Örnek sayfa (1500 m²) ve eski JSON\'dan doğrulandı.' },
  { id: 'k-oran', kol: 1, tur: 'katsayi', durum: 'dogrulanmis', ad: 'KDV dışı pay · ödeme · kırılım', formul: ['{ggKdvDisi} 0,65', '{odeme.hakedisOrani} 0,95 · {odeme.teminatAy1} 0,03 · {odeme.teminatAy2} 0,02', '{insKir}: kaba yapı .48 · kaba-ince .14 · ince .28 · cephe-doğrama .10'], ornek: ['0,65 · 0,95/0,03/0,02 · 48/14/28/10'], ne: 'Eski JSON çıktısından birebir yeniden üretildi (hata < 1e-9).' },
  { id: 'k-dis', kol: 1, tur: 'katsayi', durum: 'yeni', ad: 'dis.* dış maliyet katsayıları', formul: ['{dis.kiraAylik} 25.000 ₺ · {dis.kiraSureOrani} 0,7', '{dis.tasinmaBirim} 30.000 ₺ · {dis.malikM2} 120'], ornek: ['25.000 · 0,7 · 30.000 · 120'], ne: 'Form alanı boşsa otomatik değer bunlardan üretilir. Teknik ofis teyit etmeli.' },

  // ---------- KOL 2: ön hesaplar ----------
  { id: 'h-daire', kol: 2, tur: 'hesap', ad: 'Daire alanı', formul: ['{nd} = min({alan}, {nondaire})', '{daire} = {alan} − {nd}'], ornek: ['{nd} 0 · {daire} 1.500 m²'], girdi: ['g-alan'], ne: 'Daire dışı alan ayrı ve daha ucuz katsayıyla hesaplanır.', dosya: 'model.js › nd, daire' },
  { id: 'h-taban', kol: 2, tur: 'hesap', durum: 'kalibre', ad: 'Referans yapı birimi', formul: ['{refInsM2} = ({ref.imalat} − ({mekM2} + {elkM2}) × {ref.alan}) ÷ {ref.alan}', '{baseStruct} = {refInsM2} − {ref.iksa}'], ornek: ['{refInsM2} = 26.759,49 ₺/m²', '{baseStruct} = 26.759,49 − 450 = 26.309,49 ₺/m²'], girdi: ['k-ref'], ne: 'Referansta toplam imalattan mek/elk ve iksa çıkarılınca kalan, yapının birim maliyeti. Tüm çarpanlar bunun üzerine biner.', dosya: 'model.js › refInsM2, baseStruct' },
  { id: 'h-yapi', kol: 2, tur: 'hesap', durum: 'varsayim', ad: 'Yapı çarpanı', formul: ['{yapi} = {w.betonarme}×{beton} + {w.sabitInce} + {w.cephe}×{cephe} + {w.dograma}×{dograma} + {w.korkuluk}×{korkuluk} + {w.parke}×{parke} + {w.islak}×{islak} + {w.cati}×{cati} + {w.asansor}×{asansor} + {w.genel}'], ornek: ['tüm seçimler 1,0 → {yapi} = 1,0000', 'Değişirse: cephe prekast (1,7) → +0,07×0,7 = +0,049 → 1,049'], girdi: ['k-w', 'g-secim'], ne: 'Segment/seçim değişince birim maliyetin ne kadar kaydığı.', dosya: 'model.js › yapi' },
  { id: 'h-kat', kol: 2, tur: 'hesap', durum: 'varsayim', ad: 'Kat etkisi (fKat)', formul: ['{fKat} = {katSabit} + {katYayilan} × ({ref.kat} ÷ {kat})'], ornek: ['5 kat: 0,88 + 0,12 × 5/5 = 1,000', 'Değişirse: 8 kat → {fKat} = 0,88 + 0,12×5/8 = 0,955'], girdi: ['g-bina', 'k-carpan', 'k-ref'], ne: 'Temel+çatı gibi sabit giderler kata yayılır: kat arttıkça m² maliyeti düşer.', dosya: 'model.js › fKat' },
  { id: 'h-katy', kol: 2, tur: 'hesap', durum: 'varsayim', ad: 'Kat yüksekliği (fKaty)', formul: ['{fKaty} = 1 + {katyEtki} × ({katy} ÷ {ref.katy} − 1) × ({w.sabitInce} + {w.cephe} + {w.dograma} + {w.korkuluk})'], ornek: ['2,90 m: 1 + 0,6 × 0 × 0,36 = 1,000', 'Değişirse: 3,20 m → {fKaty} = 1,0223'], girdi: ['g-bina', 'k-carpan', 'k-ref', 'k-w'], ne: 'Yükseklik yalnız duvar/cephe/doğrama/korkuluk gibi alana bağlı kalemleri etkiler.', dosya: 'model.js › fKaty' },
  { id: 'h-bina', kol: 2, tur: 'hesap', durum: 'varsayim', ad: 'Blok etkisi (fBina)', formul: ['{fBina} = 1 + {binaArtis} × ({bina} − {ref.bina})'], ornek: ['1 blok: 1 + 0,03 × 0 = 1,000', 'Değişirse: 3 blok → {fBina} = 1,06'], girdi: ['g-bina', 'k-carpan', 'k-ref'], ne: 'Blok başına +%3.', dosya: 'model.js › fBina' },
  { id: 'h-diger', kol: 2, tur: 'hesap', durum: 'varsayim', ad: 'Nizam · hız · ölçek · otopark', formul: ['{fNiz} = {nizam}[{niz}]', '{fHiz} = {hiz.maliyet}[{hiz}]', '{fOlcek} = ({alan} ÷ {ref.alan}) ^ {olcekUs}', '{fOtp} = {otp} varsa 1, yoksa {otpYokCarpan}'], ornek: ['1 bitişik 1,00 · normal 1,00 · (1500/1500)^−0,03 = 1,000 · var 1,00', 'Değişirse: 3000 m² → {fOlcek} = 0,9794 · ayrık nizam {fNiz} = 1,04'], girdi: ['g-kosul', 'g-alan', 'k-carpan', 'k-ref'], ne: 'Büyük binada m² maliyeti hafif düşer; hızlı program maliyeti artırır.', dosya: 'model.js › fNiz, fHiz, fOlcek, fOtp' },
  { id: 'h-sure', kol: 2, tur: 'hesap', durum: 'varsayim', ad: 'Yapım süresi (ay)', formul: ['{ayHam} = {sure.sabit} + {sure.kat} × {kat} + {sure.alan} × ({alan} ÷ {ref.alan}) ^ {sure.alanUs}', '{ay} = yuvarla({ayHam} × {hiz.sure}), {sure.min}..{sure.max} aralığında'], ornek: ['{ayHam} = 6 + 1,1×5 + 1,5×1 = 13,0', '{ay} = 13 × 1,00 = 13 ay'], girdi: ['g-bina', 'g-alan', 'g-kosul', 'k-sure', 'k-ref'], ekran: 'Yapım süresi kartı · aylık tablo uzunluğu', sayi: { deger: 13, al: r => r.ay }, ne: 'Süre; işçi profilini, nakit akışını ve kira süresini belirler.', dosya: 'model.js › ay' },
  { id: 'h-malik', kol: 2, tur: 'hesap', durum: 'yeni', ad: 'Malik sayısı', formul: ['{malik} = form değeri ?? yuvarla({alan} ÷ {dis.malikM2})'], ornek: ['{malik} = 1.500 ÷ 120 = 12,5 → 13 malik'], girdi: ['g-alan', 'g-dis', 'k-dis'], ne: 'Ev sahibi sayısı; kira ve taşınmayı çarpar. Karttaki "~daire" ile aynı kural.', dosya: 'model.js › malik' },

  // ---------- KOL 3 ----------
  { id: 'h-insm2', kol: 3, tur: 'hesap', durum: 'kalibre', ad: 'İnşaat ₺/m² (yapı)', formul: ['{insM2} = {baseStruct} × {yapi} × {fKat} × {fKaty} × {fBina} × {fNiz} × {fHiz} × {fOlcek} × {fOtp}'], ornek: ['26.309,49 × 1,000 × 1,000 × 1,000 × 1,000 × 1,000 × 1,000 × 1,000 × 1,000', '{insM2} = 26.309,49 ₺/m² (iksa hariç)'], girdi: ['h-taban', 'h-yapi', 'h-kat', 'h-katy', 'h-bina', 'h-diger'], ne: 'Referans yapı birimi, tüm çarpanlarla çarpılır.', dosya: 'model.js › insM2' },
  { id: 'h-ilave', kol: 3, tur: 'hesap', durum: 'varsayim', ad: 'İlaveler ve peyzaj', formul: ['{ilave} = {panjur} + {ankastre} + {akilli} + {ges} + {kapidolap} + {tezgah} + {asmatavan} + {klima}  (₺/m²)', '{peyzajTL} = {arsa} × {peyzaj}  (arsa girildiyse)'], ornek: ['{ilave} 0 ₺/m² · {peyzajTL} 0 ₺ (arsa 0)'], girdi: ['g-ilave'], ne: 'İlaveler daire alanına uygulanır; peyzaj arsa alanına.', dosya: 'model.js › ilave, peyzajTL' },
  { id: 'h-kira', kol: 3, tur: 'hesap', durum: 'yeni', ad: 'Kira yardımı', formul: ['{kiraAy} = form ?? yuvarla({ay} × {dis.kiraSureOrani})', '{kiraBirim} = form ?? {dis.kiraAylik}', '{kira} = {kiraBirim} (₺/ay) × {malik} × {kiraAy}'], ornek: ['{kiraAy} = yuvarla(13 × 0,7 = 9,1) = 9 ay', '{kira} = 25.000 × 13 × 9 = 2.925.000 ₺'], girdi: ['h-sure', 'h-malik', 'g-dis', 'k-dis'], ekran: 'Kira yardımı satırı', sayi: { deger: 2925000, al: r => r.dis.kira }, ne: 'İnşaat toplamının DIŞINDA; KDV/GG uygulanmaz, nakit akışına girmez.', dosya: 'model.js › kira' },
  { id: 'h-tasinma', kol: 3, tur: 'hesap', durum: 'yeni', ad: 'Taşınma masrafı', formul: ['{tasinmaBirim} = form ?? {dis.tasinmaBirim}', '{tasinma} = {tasinmaBirim} × {malik}', '(tek sefer: süreyle çarpılmaz)'], ornek: ['{tasinma} = 30.000 × 13 = 390.000 ₺'], girdi: ['h-malik', 'g-dis', 'k-dis'], ekran: 'Taşınma masrafı satırı', sayi: { deger: 390000, al: r => r.dis.tasinma }, ne: 'İnşaat toplamının dışında, tek seferlik.', dosya: 'model.js › tasinma' },

  // ---------- KOL 4 ----------
  { id: 'h-insm2son', kol: 4, tur: 'hesap', durum: 'varsayim', ad: 'İnşaat ₺/m² (nihai)', formul: ['{betonFark} = {betonM3M2} × ({fbeton} − {ref.fbeton})', '{demirFark} = {betonM3M2} × ({demir} × {fdemir} − {ref.demir} × {ref.fdemir}) ÷ 1000', '{hafriyatFark} = {hafriyatM3M2} × ({fhafriyat} − {ref.fhafriyat})   ({otp} varsa)', '{insM2son} = {insM2} + {betonFark} + {demirFark} + {hafriyatFark} + {iksa}   ({iksa} yalnız {otp} varsa)'], ornek: ['fiyatlar boş → farklar 0', '{insM2son} = 26.309,49 + 450 ({iksa}) = 26.759,49 ₺/m²', 'Değişirse: beton 5.000 girilirse {betonFark} = 0,36 × 500 = +180 ₺/m²'], girdi: ['h-insm2', 'g-fiyat', 'g-kosul', 'k-fiyat', 'k-ref'], sayi: { deger: 26759.49495533334, al: r => r.disiplin.ins / 1500 }, ne: 'Kullanıcının fiyat override\'ları ve iksa seçimi buraya girer.', dosya: 'model.js › insM2 +=' },

  // ---------- KOL 5 ----------
  { id: 'h-instl', kol: 5, tur: 'hesap', durum: 'kalibre', ad: 'İnşaat bedeli (₺)', formul: ['{insTL} = {bolge} × ( {insM2son} × {daire} + {insM2son} × {nondaireCarpan} × {nd} + {ilave} × {daire} + {peyzajTL} )'], ornek: ['1,00 × (26.759,49 × 1.500 + 0 + 0 + 0)', '{insTL} = 40.139.242 ₺'], girdi: ['h-insm2son', 'h-daire', 'h-ilave', 'g-kosul', 'k-nd'], sayi: { deger: 40139242.433, al: r => r.disiplin.ins }, ne: 'Disiplin bedellerinin en büyüğü (imalatın %84\'ü).', dosya: 'model.js › insTL' },
  { id: 'h-mekelk', kol: 5, tur: 'hesap', durum: 'dogrulanmis', ad: 'Mekanik ve elektrik bedeli', formul: ['{mekTL} = {bolge} × {mekM2} × ({daire} + {nondaireMekElk} × {nd})', '{elkTL} = {bolge} × {elkM2} × ({daire} + {nondaireMekElk} × {nd})'], ornek: ['{mekTL} = 3.231,24 × 1.500 = 4.846.861 ₺', '{elkTL} = 1.845,05 × 1.500 = 2.767.572 ₺'], girdi: ['h-daire', 'k-ref', 'g-kosul', 'k-nd'], sayi: { deger: 4846860.6795, al: r => r.disiplin.mek }, ne: 'Eski JSON: mek 4.846.860,68 · elk 2.767.571,89 ₺.', dosya: 'model.js › mekTL, elkTL' },

  // ---------- KOL 6 ----------
  { id: 'h-imalat', kol: 6, tur: 'hesap', durum: 'dogrulanmis', ad: 'İmalat (GG hariç)', formul: ['{imalat} = {insTL} + {mekTL} + {elkTL}'], ornek: ['40.139.242 + 4.846.861 + 2.767.572', '{imalat} = 47.753.675 ₺ (eski çıktı: 47.753.675)'], girdi: ['h-instl', 'h-mekelk'], ekran: 'İmalat (GG hariç) satırı', sayi: { deger: 47753675, al: r => r.imalat }, ne: 'GG ve KDV\'nin hesaplandığı matrah.', dosya: 'model.js › imalat' },
  { id: 'h-kir', kol: 6, tur: 'hesap', durum: 'dogrulanmis', ad: 'İnşaat kırılımı', formul: ['kalem = {insTL} × {insKir}', 'kaba yapı .48 · kaba-ince .14 · ince .28 · cephe-doğrama .10'], ornek: ['Kaba yapı 19.266.836 · Kaba-ince 5.619.494', 'İnce yapı 11.238.988 · Cephe-doğrama 4.013.924 ₺'], girdi: ['h-instl', 'k-oran'], ekran: 'İnşaat maliyet kırılımı grafiği', ne: 'Yalnız gösterim; toplamı değiştirmez.', dosya: 'model.js › insKir' },
  { id: 'h-adamgun', kol: 6, tur: 'hesap', durum: 'dogrulanmis', ad: 'Adam-gün', formul: ['{md.ins} = {mdPerM2.ins} × {alan} × (({insTL} ÷ {bolge} ÷ {alan}) ÷ {refInsM2}) ^ {mdInsExp}', '{md.mek} = {mdPerM2.mek} × ({daire} + {nondaireMekElk} × {nd})', '{md.elk} = {mdPerM2.elk} × ({daire} + {nondaireMekElk} × {nd})', '{md.top} = {md.ins} + {md.mek} + {md.elk}'], ornek: ['{md.ins} = 1,6875 × 1.500 × (26.759,49 ÷ 26.759,49)^1 = 2.531,25', '{md.mek} = 0,2375 × 1.500 = 356,25 · {md.elk} = 0,225 × 1.500 = 337,5', '{md.top} = 3.225 adam-gün'], girdi: ['h-instl', 'h-taban', 'h-daire', 'g-alan', 'g-kosul', 'k-isci', 'k-nd'], ekran: 'Toplam adam-gün kartı', sayi: { deger: 3225, al: r => r.adamgun.top }, ne: 'İnşaat adam-günü, birim maliyetle orantılı büyür (üs 1).', dosya: 'model.js › md' },

  // ---------- KOL 7 ----------
  { id: 'h-gg', kol: 7, tur: 'hesap', durum: 'dogrulanmis', ad: 'Genel gider', formul: ['{gg} = {imalat} × {GG%}'], ornek: ['{gg} = 47.753.675 × %11 = 5.252.904 ₺'], girdi: ['h-imalat', 'g-mali'], ekran: 'Genel gider satırı', sayi: { deger: 5252904.25, al: r => r.gg }, ne: 'Eski JSON\'dan birebir doğrulandı.', dosya: 'model.js › gg' },
  { id: 'h-pay', kol: 7, tur: 'hesap', durum: 'dogrulanmis', ad: 'Disiplin payları', formul: ['{pay} = ({insTL} | {mekTL} | {elkTL}) ÷ {imalat}'], ornek: ['{pay}: inşaat %84,05 · mek %10,15 · elk %5,80'], girdi: ['h-instl', 'h-mekelk', 'h-imalat'], ne: 'KDV dahil toplam bu paylarla disiplinlere dağıtılır (nakit akışı için).', dosya: 'model.js › pct' },
  { id: 'h-isci', kol: 7, tur: 'hesap', durum: 'dogrulanmis', ad: 'Aylık işçi sayısı', formul: ['{profil} = yeniden_örnekle({prof.ins} | {prof.mek} | {prof.elk}, {ay})', '{isci} = {profil} × ({md.ins} | {md.mek} | {md.elk}) ÷ {isGunuAy}', '{ortIsci} = {md.top} ÷ {isGunuAy} ÷ {ay}'], ornek: ['{ortIsci} = 3.225 ÷ 24 ÷ 13 = 10,3 ≈ 10 işçi/gün', '1. ay inşaat işçisi 3,5 · en yoğun ay toplam 13,3'], girdi: ['h-adamgun', 'h-sure', 'k-isci'], ekran: 'Aylık işçi sayısı grafiği · ort. işçi/gün', sayi: { deger: 10, al: r => r.adamgun.isciAvg }, ne: 'Profil eğrisi eski sistemin işçi dağılımından alındı.', dosya: 'model.js › wf' },

  // ---------- KOL 8 ----------
  { id: 'h-kdv', kol: 8, tur: 'hesap', durum: 'dogrulanmis', ad: 'KDV', formul: ['{kdvMatrah} = {imalat} + {gg} × (1 − {ggKdvDisi})', '{kdv} = {kdvMatrah} × {KDV%}', '(GG\'nin %65\'i KDV matrahı dışı)'], ornek: ['{kdvMatrah} = 47.753.675 + 5.252.904 × 0,35 = 49.592.191', '{kdv} = 49.592.191 × %20 = 9.918.438 ₺'], girdi: ['h-imalat', 'h-gg', 'g-mali', 'k-oran'], ekran: 'KDV satırı', sayi: { deger: 9918438.2975, al: r => r.kdv }, ne: 'Eski JSON\'dan birebir doğrulandı.', dosya: 'model.js › kdv' },

  // ---------- KOL 9 ----------
  { id: 'h-toplam', kol: 9, tur: 'hesap', durum: 'dogrulanmis', ad: 'Toplam (KDV dahil)', formul: ['{toplam} = {imalat} + {gg} + {kdv}', '{birim} = {toplam} ÷ {alan}', 'aralık = {toplam} × 0,92 … × 1,08'], ornek: ['{toplam} = 47.753.675 + 5.252.904 + 9.918.438 = 62.925.017,55', '{birim} = 62.925.018 ÷ 1.500 = 41.950 ₺/m²', 'aralık ±%8 = 57.891.016 – 67.959.019 ₺'], girdi: ['h-imalat', 'h-gg', 'h-kdv', 'g-alan'], ekran: 'Toplam kartı · birim maliyet · ±%8 aralık', sayi: { deger: 62925017.5475, al: r => r.toplam }, ne: 'Yalnızca inşaat (yapım) maliyeti. Eski çıktı: 62.925.017 ₺.', dosya: 'model.js › toplam' },

  // ---------- KOL 10 ----------
  { id: 'h-nakit', kol: 10, tur: 'hesap', durum: 'dogrulanmis', ad: 'Nakit akışı (üretim ve ödeme)', formul: ['{Dt} = {toplam} × {pay}        (disiplin başına KDV dahil bedel)', '{uretim}[i] = {Dt} × {profil}[i]', '{odeme}[i+1] = {odeme.hakedisOrani} × {uretim}[i]   (1 ay gecikmeli)', '{odeme}[{ay}+1] = {odeme.teminatAy1} × {Dt} · {odeme}[{ay}+2] = {odeme.teminatAy2} × {Dt}'], ornek: ['{Dt} (inşaat) = 62.925.018 × 0,8405 = 52.891.480 ₺', '1. ay {uretim} 1.743.675 → 2. ay {odeme} 0,95 × = 1.656.491 ₺', '14. ay teminat 1.586.744 · 15. ay 1.057.830 ₺'], girdi: ['h-toplam', 'h-pay', 'h-sure', 'h-isci', 'k-oran'], ekran: 'Nakit akışı grafiği · aylık dağılım tablosu', sayi: { deger: 1656491.398887887, al: r => r.cf.pIns[1] }, ne: 'Toplamı değiştirmez; yalnız zamana yayar. Σ ödeme = toplam.', dosya: 'model.js › cf' },
  { id: 'h-genel', kol: 10, tur: 'hesap', durum: 'yeni', ad: 'Dış maliyetler dahil toplam', formul: ['{genel} = {toplam} + {kira} + {tasinma}'], ornek: ['{genel} = 62.925.018 + 2.925.000 + 390.000 = 66.240.018 ₺'], girdi: ['h-toplam', 'h-kira', 'h-tasinma'], ekran: 'Dış maliyetler dahil toplam satırı', sayi: { deger: 66240017.5475, al: r => r.dis.genel }, ne: 'Üstteki "Toplam" kartı yalnız inşaattır; bu satır dış maliyetleri de ekler.', dosya: 'model.js › dis.genel' }
];

export const OKLAR = DUGUMLER.flatMap(d => (d.girdi || []).map(k => [k, d.id]));

/* ---------- değişken dizini (formul + ornek satırlarındaki {ad}'lardan türetilir) ---------- */
const DEG_RE = /\{([^}]+)\}/g;
export const degiskenAdlari = d => [...new Set([...d.formul, ...d.ornek].flatMap(l => [...l.matchAll(DEG_RE)].map(m => m[1])))];
/** ad → bu değişkenin geçtiği düğüm id'leri */
export const KULLANIM = {};
for (const d of DUGUMLER) for (const a of degiskenAdlari(d)) (KULLANIM[a] ||= new Set()).add(d.id);
/** ad → tanımlandığı düğüm: önce "{ad} = …" ile başlayan formül satırı, yoksa ilk girdi/katsayı düğümü, yoksa ilk geçtiği düğüm */
export const TANIM = Object.fromEntries(Object.keys(KULLANIM).map(a => {
  const gec = [...KULLANIM[a]].map(id => DUGUMLER.find(d => d.id === id));
  const t = gec.find(d => d.formul.some(l => l.startsWith('{' + a + '} ='))) || gec.find(d => d.tur !== 'hesap') || gec[0];
  return [a, t.id];
}));
