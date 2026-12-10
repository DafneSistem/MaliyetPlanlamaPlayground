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

## C. Yönetici gözüyle sorular ve sistemin yanıt verebilirliği (2026-12-10, tartışma için)

Ekrana yönetici gözüyle bakıp sorulan sorular. Durum: ✓ yanıtlıyor · ◐ kısmen · ✗ yanıtlamıyor. Bu liste tartışılıp önceliklendirilecek; kod değişikliği yapılmadı.

| # | Yönetici sorusu | Durum | Bugünkü yanıt / eksik |
|---|---|---|---|
| 1 | "Cephede ne kullanalım? Mantolamaya kaç para yazdın?" | ◐ | Form seçeneğinde birim fiyat görünür ("Mantolama (3.961 ₺/m² cephe)"); kalemin toplam ₺'si ve payı yalnız katsayı panelinde ("Şu an"). **Seçenekler arası toplam farkı** ("seramik seçersen +X ₺") ekranda yok; elle değiştirip bakılır. |
| 2 | "En pahalı kalemler hangileri?" | ◐ | Ana ekranda 4 kırılım grubu (%). Kalem sıralaması `r.kalemler`'de hesaplı ama ekranda gösterilmiyor. |
| 3 | "Bu projede ıslak hacimler fazla; hesaba kattın mı?" | ◐ | Islak hacim kalitesi (ekonomik/orta/lüks) formda var. **Adet** ise daire başı 2 sabit katsayıdır (`malzeme.islak.miktar`), projeye özel girdi yok; panelden global değişir, o proje için ayrı tutulamaz. |
| 4 | "Tüm katta aynı parke mi? Salonun parkesi farklı." | ✗ | Parke tek seçim, tüm alana tek miktar (0,45 m²/m²). Karma kullanım (salon %20 lamine + kalan laminat) ya da mekan bazlı seçim yok. "Salon lamine" tek başına bir seçenek, karışım değil. |
| 5 | "Zemin kat / lobi / ortak alanlar lüks olacak." | ✗ | Tek kalite tüm binaya. Daire dışı alan yalnız maliyet çarpanı (0,5) alır; alan türüne göre ayrı kalite yok. |
| 6 | "Daire tipi karması 1+1 / 2+1 / 3+1; ıslak hacim, mutfak sayısı buna göre değişir." | ✗ | Daire sayısı = alan ÷ ortalama daire alanı (120 m²) ya da girilen sayı; tip karması yok. Daire sayısı ıslak hacim, asansör, mutfak, klima miktarını yönetir. |
| 7 | "Süreyi kısaltırsam ne olur?" | ◐ | Hız seçimi (hızlı: maliyet ×1,04, süre ×0,81) çalışır. Genel gider ve şantiye giderlerinin süreyle ilişkisi yok (GG sabit %). |
| 8 | "Ne zaman ne kadar nakit lazım? Finansman maliyeti?" | ◐ | Aylık üretim ve ödeme (vade, teminat) var. Faiz/finansman, avans, fiyat artışı (eskalasyon) yok. |
| 9 | "Fiyatlar hangi tarihli? Sözleşme süresince artar mı?" | ◐ | Set bilgisinde dönem metni var. Fiyat tarihi ve aylık artış modeli yok. |
| 10 | "Bu sayı nereden geliyor?" | ✓ | Hesap haritası (canlı), kalem dökümü, her katsayıda açıklama ve "?" varsayım rozeti. |
| 11 | "Ne kadar güvenilir? Aralık nedir?" | ◐ | Sabit ±%8. Belirsizlik kalem bazında değil; varsayım rozetli kalemlerin payına göre hesaplanmıyor. |
| 12 | "Benzer geçmiş projeyle kıyasla; gerçekleşenle tuttu mu?" | ✗ | Gerçekleşme verisi ya da proje kaydı yok; kalibrasyon referans tohumlamayla yapıldı. |
| 13 | "Tepe işçi sayısı ne zaman, kaç? Taşeron bazında?" | ◐ | Aylık işçi sayısı (ins/mek/elk) tabloda; tepe değer kartta ayrı yok; taşeron kırılımı yok. |
| 14 | "Elektrik/mekanik kalitesini yükseltirsem?" | ✗ | Mek/elk için kalite seçimi yok (kalite etkisi malzeme seçiminden gelir); yalnız klima, ankastre, akıllı ev ayrı seçimler. |
| 15 | "Ruhsat, harç, proje, yapı denetimi, finansman toplamda ne?" | ✗ | Dış maliyet yalnız kira yardımı ve taşınma. |
| 16 | "Bütçem X; hangi seçimlerle sığarım?" | ✗ | Ters hesap yok; yalnız ileri hesap. |
| 17 | "Kat/blok/otopark/nizam değişince ne olur?" | ✓ | Canlı; değişen girdiyle sonuç anında güncellenir. |
| 18 | "Metinle anlatıp forma doldurabilir miyim?" | ✓ | AI çubuğu (yalnız form alanlarını seçer; fiyat/katsayıya dokunmaz). |

### Geliştirme fikirleri (bu sorulardan)
Küçükten büyüğe, bağımlılıklarıyla:
1. **Seçenek karşılaştırma (S1, S2 → #1):** her seçimin yanında "bu seçenek yerine X: ±₺" (aynı girdiyle `calc` iki kez). Yeni hesap mantığı gerekmez.
2. **Ana ekranda kalem dökümü (#2):** en pahalı 10 kalem, ₺/m², ₺ ve % pay (`r.kalemler` hazır). Tepe işçi sayısı kartı (#13).
3. **Proje bazlı çarpan girdileri (#3):** formda ayrıntı alanları: daire başı ıslak hacim, mutfak tezgâhı mtül, asansör adedi (`malzeme.*.miktar`'ı proje için ezen girdi). Miktar zaten sürücüden türediği için küçük iş; teknik ofis hangi alanların açılacağına karar verir.
4. **Karma seçim / alan payı (#4):** bir malzeme grubuna ikinci seçenek ve pay (%): parke salon %20 + kalan %80; bedel ağırlıklı ortalama. `g.sec[grup]` = liste `[{k, pay}]`; orta büyüklükte.
5. **Alan türüne göre kalite (#5):** zemin kat, ortak alan ve daire alanları için ayrı seçim ve alan payı. Mimari karar: alan bölümlemesi (kat tablosu/blok eğrileri ile uyumu A3 ile birlikte düşünülmeli). Büyük iş.
6. **Daire tipi karması (#6):** tip başına adet ve alan; ıslak hacim/mutfak/klima miktarları buradan türer. Büyük iş, #3 ve #5 ile birlikte tasarlanmalı.
7. **Süreye bağlı sabit giderler (#7):** genel gider/şantiye giderinin sabit-değişken ayrımı; A3 (sabit/değişken gider) ile aynı iş.
8. **Finansman ve eskalasyon (#8, #9):** aylık fiyat artışı, avans, kredi faizi; nakit akışı grafiğine kümülatif finansman çizgisi. İş kuralı: teknik ofis onayı.
9. **Ek dış maliyet kalemleri (#15):** ruhsat, harç, proje, denetim, finansman; `dis.*` genişler (varsayım rozetli, teknik ofis onayı).
10. **Mek/elk kalite seçenekleri (#14):** elektrik ve mekanik için seçilebilir malzeme grupları (A3 poz katalogu ile).
11. **Kalem bazlı belirsizlik aralığı (#11):** "?" rozetli kalemlerin payına göre ±% hesabı (B2 duyarlılık analizi ile birlikte).
12. **Hedef bütçe / ters hesap (#16):** "bütçem X; seçimleri öner". Karşılaştırma (1) ve duyarlılık (B2) üzerine kurulur.
13. **Gerçekleşme kaydı ve kalibrasyon (#12):** tamamlanmış projelerin girdi + gerçekleşen maliyeti saklanır; modelin sapması izlenir. Veri altyapısı gerektirir (çoklu kullanıcı/paylaşım ile birlikte).

Öneri sırası: 1 ve 2 (hızlı kazanım, hesap değişmez) → 3 (proje bazlı çarpan) → 4 (karma seçim) → 8/9 (teknik ofis kararlarıyla) → 5/6 (büyük mimari).
