# Geliştirme fikirleri

Henüz yapılmamış, değerlendirilecek işler. Hayata geçen fikir buradan çıkarılır ve `CLAUDE.md` §8 çalışma günlüğüne yazılır. Hesap mantığı içeren her fikir `CLAUDE.md` §5b'deki dört yerde belgelenir (model.js başlığı, katsayı etiketi, harita düğümü, §5b).

## A. Ürün sahibinin fikirleri (taslak, ayrıntılar sonra gelecek)

### A1. Satılabilir brüt alan ve başabaş (kâr sıfır) noktası
Özet akış:
1. `satılabilirBrütAlan = inşaat alanı × %60` (oran katsayı olacak, öneri adı `satis.brutOran`).
2. Girdi: tahmini satış fiyatı (₺/m²).
3. `netSatışTutarı = satılabilirBrütAlan × tahmini satış fiyatı`.
4. Bundan ana firma karı vb. kesintiler çıkarılır → başabaş noktası (maliyet = gelir).

Henüz belirsiz olanlar (sonra netleşecek):
- Satış KDV'si nasıl işlenecek (net satış KDV hariç mi?).
- Ana firma karı ve diğer kesintilerin türü ve oranı.
- Maliyet tarafı: bugünkü toplam inşaat bedelini mi, dış maliyetler dahil toplamı mı baz alacağız? Arsa, ruhsat, proje, yapı denetim, harç ve finansman bugün kapsam dışı (`Kartlar.jsx` notu).
- Satış takvimi/hızı gerekecek mi (nakit akışıyla birleşir mi)?
- Başabaş neyin cinsinden verilecek: gerekli satış ₺/m², gerekli satış alanı ya da satış oranı?

### A2. Malzeme fiyat kataloğu
Her malzemenin (beton, demir, hafriyat, cephe, doğrama, parke vb.) birim fiyatı katsayılar bölümünde belirlenebilecek.
Bugünkü durum: yalnız beton/demir/hafriyat için fiyat farkı (`fiyat.*`; formda `fbeton`, `fdemir`, `fhafriyat`) ve seçenek birimleri (`secenek.*`) var; ayrıntılı bir katalog yok.
**Durum (2026-12-10): büyük ölçüde yapıldı; seçilebilir malzemelerin birim fiyatları `malzeme.*` bloğunda (panelde "Malzemeler" sekmesi). Gelecek: projeye özel malzeme kullanım çarpanı (örn. asansör adedi büyük projede 1–2+; bugün yalnız not ve tahmini `miktar`).** Poz tabanlı model (`poz`, `kalem`, `secim`, `segment`; bkz. kök CLAUDE.md §5d, `MALZEME-KATALOGU.md`): fiyatlar panelde "Birim fiyatlar (pozlar)" bölümünde, kalemler kırılım gruplarına doğrudan bağlı, taban birim kalem toplamı. Kalanlar: pozlara fiyat **tarih/kaynak/onay** alanı, C kalemlerinin gerçek pozlara bölünmesi, P-03 ek oranının işçilik/makine/fire pozlarına açılması, kat/blok eğrilerinin kalem bazına taşınması (adam-günün poz işçilik-gününden türetilmesi).

### A3. Referanssız model — 3. adım (teknik ofis kararı bekler)
Referans bağı koparıldı (CLAUDE.md §5d); kalan referans bağımlılığı ölçek/kat/blok/nizam eğrileridir (`ref.alan/kat/katy` = kalibrasyon noktası). Sıradaki işler:
- **Sabit/değişken gider ayrımı:** ölçek eğrisini (`a + b·ln(alan)`) ve kat/blok tablolarını sabit gider (şantiye, asansör kuyusu, çatı) ile alana bağlı gider olarak yeniden ifade etmek.
- **Geometri sürücüleri:** çatı (0,20), iksa (0,12) ve cephe (çevre × kat) miktarlarını bina geometrisinden türetmek; kat/blok eğrisi bu etkileri zaten içerdiğinden eğri yeniden ifade edilmeden yapılırsa çift sayım olur.
- **Proje bazlı sabit adet:** asansör gibi gruplarda daire başı oran yerine proje bazlı adet (bugün 0,04 adet/daire).
- **Poz katalogu bölünmesi:** taslak pozların (P-10…P-44) ve kalem işçilik oranlarının (0,4582 tohum) bileşenlere ayrılması; gömülü taban payları (tezgâh 300, klima 90, asma tavan 150 ₺/m²) hangi pozdan düşüldüğünün teyidi.
- `MALIYET-MODELI-DURUM-RAPORU.html` eski anlatımı içeriyor: yenilensin mi, silinsin mi kararı.

## B. Claude'un 5 önerisi

1. **Senaryo/katsayı seti karşılaştırma.** İki girdiyi ya da iki katsayı setini yan yana koyup farkı (toplam, süre, kırılım) tabloda gösterir. Teknik ofis revizyonlarında "ne değişti" sorusunu tek bakışta yanıtlar. Mevcut `calc` iki kez çağrılır; yeni hesap mantığı gerekmez.
2. **Duyarlılık (tornado) analizi.** Her girdi ve katsayı ±%10 oynatılınca toplamın ne kadar değiştiğini sıralar. Hangi katsayının teyide öncelikli olduğunu gösterir; bugün sabit olan "±%8 aralık" bu analizden türetilebilir.
3. **Katsayı seti farkı (diff) ve onay damgası.** Seti `varsayilan.json` ile karşılaştırıp değişen katsayıları listeler. JSON'a ve başlık rozetine `taslak / onaylı`, kontrol eden kişi ve tarih alanı eklenir. Teknik ofis onayı ve bağımsız personel kontrolü sürecini sisteme taşır.
4. **Nakit akışında ödeme çizgisi ve profil yumuşatma.** `cf.pIns/pMek/pElk` (hakediş ödemeleri) hesaplanıyor ama grafikte yalnız üretim çiziliyor: kümülatif ödeme çizgisi eklenir. Ayrıca `resample` 13 noktalık profili süreye kutu ortalamasıyla gerdiği için 26 ayda her değer ikişer kez tekrarlıyor (merdiven); doğrusal enterpolasyon daha doğal görünür (toplam yine 1'e normalize kalır).
5. **Tek sayfa rapor (yazdırma/PDF).** Girdiler, kullanılan katsayı seti (ad, sürüm, değişiklik sayısı) ve sonuçlar tek sayfada, sürüm damgalı. Teknik ofis dosyalaması ve imza için; veri zaten ekranda, yalnız düzen gerekir.
