# Malzeme / poz kataloğu (otomatik üretilir)

Üreten: `node test/katalog-uret.mjs` · kaynak: `src/katsayi/setler/varsayilan.json` (kalem, malzeme, segment). Fiyat bazı (kalibrasyon noktası): 3000 m², 5 kat, A paketi, İstanbul, otoparklı. Referansa karşılaştırma yapılmaz; çarpanlar bu koşul için kalibre edilir.

**Üç katman:** *Malzeme* = yalnız bitmiş (işçilik dahil) birim fiyat + adam-gün (kalite = seçenek/varyant) · *Poz* (kalem) = çarpan × sürücü (alan m² | daire sayısı) + hangi malzeme grubu · *Segment* = varyant sepeti + süre + paket dışı adam-gün. Poz bedeli = seçilen malzeme fiyatı × çarpan × sürücü.

**Taban birimler (A paketi kalem toplamı):** inşaat 26.391,2 · mekanik 3.186,4 · elektrik 1.819,5 ₺/m².

## Pozlar — İnşaat

| Poz (kalem) | Grup | Malzeme grubu | Çarpan | Sürücü | Bedel ₺/m² (A) | % | Excel karşılığı | Not |
|---|---|---|---:|---|---:|---:|---|---|
| Beton (hazır, yerinde) (beton) | Kaba Yapı | beton (3 seçenek) | 0,6630 m³ beton | alan | 3.736,9 | 14,16 | Excel dışı |  |
| Demir / donatı (demir) | Kaba Yapı | demir | 116 kg/m³ × beton | alan | 3.932,0 | 14,90 | Excel dışı |  |
| Hafriyat (hafriyat) | Kaba Yapı | hafriyat | 1,3300 m³ | alan | 1.260,4 | 4,78 | Excel dışı | otopark |
| Bodrum/otopark ek işleri (rampa, yalıtım, drenaj) (bodrum) | Kaba Yapı | bodrum | 1,0000 m² inşaat | alan | 730,6 | 2,77 | Excel dışı | otopark |
| Temel/radye su yalıtımı (temelYal) | Kaba Yapı | temelYal | 1,0000 m² inşaat | alan | 700,0 | 2,65 | Excel dışı |  |
| Şantiye tesisi, vinç, iskele (ek dışı) (santiye) | Kaba Yapı | santiye | 1,0000 m² inşaat | alan | 858,2 | 3,25 | Excel dışı |  |
| İksa / temel (iksa) | Kaba Yapı | iksa (5 seçenek) | 0,1200 m² iksa yüzeyi | alan | 656,1 | 2,49 | Excel dışı | otopark |
| Çatı (cati) | Kaba İnce | cati (3 seçenek) | 0,2000 m² çatı | alan | 544,3 | 2,06 | Excel dışı |  |
| Duvar örgüsü (duvar) | Kaba İnce | duvar | 1,0000 m² inşaat | alan | 1.300,0 | 4,93 | Excel dışı |  |
| Sıva (iç + dış) (siva) | Kaba İnce | siva | 1,0000 m² inşaat | alan | 900,0 | 3,41 | Excel dışı |  |
| Isı-ses yalıtımı ve şap (yalitim) | Kaba İnce | yalitim | 1,0000 m² inşaat | alan | 719,0 | 2,72 | Excel dışı |  |
| Parke (parke) | İnce Yapı | parke (4 seçenek) | 0,4500 m² parke | alan | 457,1 | 1,73 | 1 Zemin (parke & şap) — 0,65 · alan |  |
| Islak hacim (inşaat) (islak) | İnce Yapı | islak (3 seçenek) | 2,0000 adet ıslak hacim | daire | 457,1 | 1,73 | Excel dışı |  |
| Seramik / zemin kaplama (seramik) | İnce Yapı | seramik (3 seçenek) | 0,5600 m² kaplama | alan | 1.600,0 | 6,06 | 2 Islak hacim kaplama — 0,35 · alan (bizde zemin kaplamayı da kapsar) |  |
| Boya-badana (boya) | İnce Yapı | boya (3 seçenek) | 4,0300 m² boya | alan | 1.100,0 | 4,17 | 12 Duvar boyası — 2,2 · alan |  |
| Mutfak (mutfak) | İnce Yapı | mutfak (3 seçenek) | 3,7300 mtül | daire | 600,0 | 2,27 | 6 Mutfak dolapları — 5,5 mtül/daire |  |
| Ortak alanlar (hol, merdiven) (ortakAlan) | İnce Yapı | ortakAlan (3 seçenek) | 0,2000 m² ortak alan | alan | 550,0 | 2,08 | 20 Ortak alanlar (hol, merdiven) — 0,2 · alan |  |
| Diğer ince işler (digerInce) | İnce Yapı | digerInce | 1,0000 m² inşaat | alan | 364,0 | 1,38 | Excel dışı |  |
| Cephe (cephe) | Cephe & Doğrama | cephe (5 seçenek) | 0,5000 m² cephe | alan | 1.980,5 | 7,50 | 18 Dış cephe — 0,85 · alan |  |
| Doğrama (dograma) | Cephe & Doğrama | dograma (2 seçenek) | 0,1600 m² doğrama | alan | 1.484,2 | 5,62 | 5 Pencere & balkon doğrama — 0,2 · alan (orta kademe ertelendi) |  |
| Korkuluk (korkuluk) | Cephe & Doğrama | korkuluk (2 seçenek) | 0,1000 mtül | alan | 661,0 | 2,50 | 20 Ortak alanlar (korkuluk kısmı) — çift sayım olabilir, teyit |  |
| Motorlu panjur (panjur) | Cephe & Doğrama | panjur (2 seçenek) | 0,1000 m² panjur | alan | 0,0 | 0,00 | Excel dışı |  |
| Ankastre (ankastre) | İnce Yapı | ankastre (3 seçenek) | 1,0000 daire | daire | 0,0 | 0,00 | 8 Ankastre set — 1/daire |  |
| Mutfak tezgâhı (tezgah) | İnce Yapı | tezgah (2 seçenek) | 6,0000 mtül | daire | 300,0 | 1,14 | 7 Mutfak tezgâhı — 4,5 mtül/daire (kuvars kademesi ertelendi) |  |
| Kapı & dolap farkı (kapidolap) | İnce Yapı | kapidolap (3 seçenek) | 1,0000 daire | daire | 1.349,8 | 5,11 | 3 Giriş kapısı + 4 İç kapılar — bütün grup (yalnız eşleme) |  |
| Asma tavan (asmatavan) | İnce Yapı | asmatavan (3 seçenek) | 1,0000 daire | daire | 150,0 | 0,57 | 13 Tavan / asma tavan — 0,85 · alan |  |

## Pozlar — Mekanik

| Poz (kalem) | Grup | Malzeme grubu | Çarpan | Sürücü | Bedel ₺/m² (A) | % | Excel karşılığı | Not |
|---|---|---|---:|---|---:|---:|---|---|
| Islak hacim tesisatı (mekIslak) | İnce Yapı | islakTes (3 seçenek) | 2,0000 adet ıslak hacim | daire | 796,6 | 25,00 | 9 Vitrifiye + 10 Armatür + 11 Duş — bütün grup (yalnız eşleme) |  |
| Asansör (asansor) | İnce Yapı | asansor (3 seçenek) | 0,0400 adet | daire | 382,4 | 12,00 | 19 Asansör — 2 sabit adet (bizde daire sürücülü) |  |
| Sıhhi tesisat (sihhi) | İnce Yapı | sihhi | 1,0000 daire | daire | 700,0 | 21,97 | 21 Sıhhi + yangın + hidrofor — 1/daire |  |
| Isıtma ve doğalgaz (isitma) | İnce Yapı | isitma (3 seçenek) | 0,2800 m² ısıtılan | alan | 560,0 | 17,57 | 14 Isıtma sistemi — 0,8 · alan |  |
| Yangın tesisatı (yangin) | İnce Yapı | yangin | 1,0000 daire | daire | 350,0 | 10,98 | 21 Sıhhi + yangın + hidrofor — 1/daire |  |
| Havalandırma / baca (havalandirma) | İnce Yapı | havalandirma | 1,0000 m² inşaat | alan | 307,5 | 9,65 | Excel dışı |  |
| Klima (klima) | İnce Yapı | klima (3 seçenek) | 1,0000 daire | daire | 90,0 | 2,82 | 15 Klima — 1/daire |  |

## Pozlar — Elektrik

| Poz (kalem) | Grup | Malzeme grubu | Çarpan | Sürücü | Bedel ₺/m² (A) | % | Excel karşılığı | Not |
|---|---|---|---:|---|---:|---:|---|---|
| Kablo, pano, ana dağıtım (kablo) | İnce Yapı | kablo | 1,0000 daire | daire | 650,0 | 35,72 | 16 Elektrik (pano/tesisat kısmı) — 1/daire |  |
| Aydınlatma, priz, anahtar (aydinlatma) | İnce Yapı | aydinlatma (3 seçenek) | 1,0000 daire | daire | 550,0 | 30,23 | 16 Elektrik (anahtar & priz kısmı) — 1/daire |  |
| Zayıf akım (TV, data, diyafon) (zayif) | İnce Yapı | zayif | 1,0000 daire | daire | 350,0 | 19,24 | 17 Akıllı ev / interkom — 1/daire |  |
| Topraklama ve paratoner (topraklama) | İnce Yapı | topraklama | 1,0000 m² inşaat | alan | 150,0 | 8,24 | Excel dışı |  |
| Diğer elektrik (digerElk) | İnce Yapı | digerElk | 1,0000 m² inşaat | alan | 119,5 | 6,57 | Excel dışı |  |
| Akıllı ev (akilli) | İnce Yapı | akilli (2 seçenek) | 1,0000 daire | daire | 0,0 | 0,00 | 17 Akıllı ev — 1/daire |  |
| GES (güneş enerjisi) (ges) | İnce Yapı | ges (2 seçenek) | 0,0100 kWp | alan | 0,0 | 0,00 | Excel dışı |  |

## Malzemeler (birim fiyatlar)

Fiyat = ₺/birim (**işçilik dahil, bitmiş**); [adam-gün/birim] köşeli parantezde. Çarpan ve sürücü pozdadır (yukarıda). Taban/fark ayrımı yoktur; her seçenek tam bedeliyle girer. Son sütun: segment A seçiminin ₺/m² karşılığı (makullük kontrolü). Seçenekler kalite sırasındadır; fiyat sırasının bozulması veri hatasıdır (panel uyarır).

| Grup | Birim | Fiyatlar [adam-gün] | A seçimi ₺/m² | Not |
|---|---|---|---:|---|
| Cephe (cephe) | m² cephe | boya 3.564,95 [0,182] · **mantolama** 3.961,06 [0,203] · seramik 4.555,22 [0,233] · prekast 6.733,80 [0,344] · cam 7.922,12 [0,405] | 1.980,5 | Cephe alanı ≈ inşaat alanının yarısı varsayıldı (m² cephe / m² inşaat). Projeye göre değişir; geometriden türetme eğri yeniden ifadesiyle (3. adım) gelecek. |
| Doğrama (dograma) | m² doğrama | pvc 6.771,53 [0,429] · **aluminyum** 9.276,06 [0,429] | 1.484,2 | Pencere + balkon kapısı alanı ≈ inşaat alanının %16'sı varsayıldı. Projeye göre değişir. |
| Korkuluk (korkuluk) | mtül | metal 3.635,48 · **cam** 6.609,96 | 661,0 | Balkon/merdiven korkuluğu m² inşaat başına 0,10 mtül varsayıldı. Projeye göre değişir. |
| Parke (parke) | m² parke | **laminat** 1.015,77 [0,075] · salon 1.320,51 [0,098] · lamine 2.031,55 [0,150] · masif 3.047,32 [0,225] | 457,1 | Yaşam alanı zemini ≈ inşaat alanının %45'i varsayıldı. Projeye göre değişir. |
| Islak hacim (inşaat) (islak) | adet ıslak hacim | ekonomik 21.940,70 [4,860] · **orta** 27.425,88 [6,080] · luks 38.396,23 [8,500] | 457,1 | Daire başına 2 ıslak hacim varsayıldı (daire sayısı formdan/alan ÷ daire başı alan). Büyük ıslak hacimler için çarpanı ya da fiyatı artırın. Tesisat kısmı "Islak hacim (tesisat)" grubunda. |
| Islak hacim (tesisat) (islakTes) | adet ıslak hacim | ekonomik 38.237,33 [0,570] · **orta** 47.796,66 [0,713] · luks 66.915,32 [0,997] | 796,6 | Daire başına 2 ıslak hacim varsayıldı. İnşaat kısmı "Islak hacim (inşaat)" grubunda. |
| Çatı (cati) | m² çatı | **teras** 2.721,45 · kiremit 3.537,89 · kenet 4.082,18 | 544,3 | Çatı alanı ≈ taban alanı ≈ inşaat alanı ÷ kat (referans 5 kat) varsayıldı; kat etkisi kat eğrisindedir, geometriden türetme 3. adımda. |
| Asansör (asansor) | adet | yerli 802.985,40 [39,900] · **kaliteli** 1.147.122,00 [57,000] · ithal 1.605.970,80 [79,800] | 382,4 | Daire başına 0,04 adet (25 daire / asansör) varsayıldı; büyük projede kat/blok sayısına göre adet projeye özel çarpanla ileride eklenecek. |
| Beton sınıfı (beton) | m³ beton | **c30** 5.636,39 [0,764] · c35 5.918,21 [0,802] · c40 6.200,03 [0,840] | 3.736,9 | Beton hacmi (m³/m²) mevcut metraj değeridir; demir miktarı bununla türetilir. Formdaki "Beton ₺/m³" açık fiyat seçilen fiyatın yerine geçer. |
| İksa / temel (iksa) | m² iksa yüzeyi | radye 0,00 [0,000] · **mini** 5.467,50 [0,506] · fore 9.112,50 [0,844] · kuyu 13.365,00 [1,240] · ankrajli 18.225,00 [1,690] | 656,1 | İksa yüzeyi ≈ 0,12 m²/m² inşaat varsayıldı (çevre × derinlik). Geometriden türetme 3. adımda. |
| Motorlu panjur (panjur) | m² panjur | **yok** 0,00 · var 5.103,00 | 0,0 | Panjur alanı ≈ 0,10 m²/m² inşaat varsayıldı. Projeye göre değişir. |
| Kapı & dolap (kapidolap) | daire | **lake** 161.977,78 [7,495] · mdf 114.176,15 [7,495] · lakeluks 192.167,20 [7,495] | 1.349,8 | Daire başına bir kapı + dolap takımı. Fiyatlar işçilik DAHİL bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı); eski "İç kapı ve dolap" kalemi bu gruba taşındı. |
| Mutfak tezgahı (tezgah) | mtül | **standart** 5.999,17 [0,278] · porselen 10.373,17 [0,278] | 300,0 | Daire başına ≈6 mtül. Standart tezgâh payı (300 ₺/m²) varsayımdır; "Mutfak" kaleminden ayrıldı. |
| Asma tavan (asmatavan) | daire | yok 0,00 · **standart** 17.997,54 · tum 96.729,54 | 150,0 | Daire başına bir paket. Standart asma tavan payı (150 ₺/m²) varsayımdır; "Diğer ince işler" kaleminden ayrıldı. |
| Klima (klima) | daire | yok 0,00 · **bir** 10.798,52 · iki 26.544,92 | 90,0 | Daire başına bir klima paketi ("2 adet" = iki klimalık paket). 1 adet payı (90 ₺/m²) varsayımdır; "Isıtma ve doğalgaz" kaleminden ayrıldı. |
| Ankastre (ankastre) | daire | **yok** 0,00 · temel 43.740,00 · tam 104.976,00 | 0,0 | Set fiyatı daire başına. |
| Akıllı ev (akilli) | daire | **yok** 0,00 · var 43.740,00 | 0,0 | Paket fiyatı daire başına. |
| GES (güneş enerjisi) (ges) | kWp | **yok** 0,00 · var 29.160,00 | 0,0 | Referans 3000 m² için ≈30 kWp varsayıldı; çatı alanı/kat sınırı (ges.*) ayrıca uygulanır. |
| İnşaat demiri (işlenmiş) (demir) | ton | **tek** 50.124,00 | 3.932,0 | Eski poz P-02; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Hafriyat (hafriyat) | m³ | **tek** 947,70 | 1.260,4 | Eski poz P-04; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Bodrum/otopark ek işleri (bodrum) | m² inşaat | **tek** 730,63 | 730,6 | Eski poz P-10; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Temel/radye su yalıtımı (temelYal) | m² inşaat | **tek** 700,00 | 700,0 | Eski poz P-11; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Şantiye tesisi, vinç, iskele (santiye) | m² inşaat | **tek** 858,18 | 858,2 | Eski poz P-26; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Duvar örgüsü (tuğla/gazbeton) (duvar) | m² inşaat | **tek** 1.300,00 | 1.300,0 | Eski poz P-13; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Sıva (iç + dış) (siva) | m² inşaat | **tek** 900,00 | 900,0 | Eski poz P-14; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Isı-ses yalıtımı ve şap (yalitim) | m² inşaat | **tek** 719,00 | 719,0 | Eski poz P-15; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Seramik / zemin kaplama (seramik) | m² kaplama | yerli 1.857,09 [0,132] · **granit** 2.857,14 [0,132] · porselen 4.714,23 [0,132] | 1.600,0 | Islak hacim ve zemin kaplaması (Excel #2). Eko/Std/A fiyat oranı Excel "Kalite Karşılaştırma"dan (0,65 : 1 : 1,65), Std fiyatı mevcut ₺/m²'yi koruyacak şekilde ayarlandı. |
| Duvar boyası ve kaplama (boya) | m² boya | plastik 204,96 [0,013] · **ipek** 272,95 [0,013] · ithal 385,93 [0,013] | 1.100,0 | İç duvar alçı + boya alanı (Excel #12). Oran 0,75 : 1 : 1,41. Çarpan Excel'den (2,2) büyüktür: bizim "Boya-badana" pozu dış boya ve tavanı da içerir. |
| Mutfak dolapları (mutfak) | mtül | melamin 12.490,26 [0,893] · **akrilik** 19.302,95 [0,893] · lake 30.658,10 [0,893] | 600,0 | Daire başı mtül mutfak dolabı (Excel #6). Oran 0,65 : 1 : 1,59. |
| Diğer ince işler (digerInce) | m² inşaat | **tek** 364,00 | 364,0 | Eski poz P-22; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Sıhhi tesisat (sihhi) | daire | **tek** 84.000,00 | 700,0 | Eski poz P-32; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Isıtma ve doğalgaz (isitma) | m² ısıtılan | kombi 1.375,00 [0,206] · **merkezi** 2.000,00 [0,206] · yerden 3.250,00 [0,206] | 560,0 | Isıtılan alan (Excel #14). Oran 0,69 : 1 : 1,63. |
| Yangın tesisatı (yangin) | daire | **tek** 42.000,00 | 350,0 | Eski poz P-34; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Havalandırma / baca (havalandirma) | m² inşaat | **tek** 307,46 | 307,5 | Eski poz P-35; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Kablo, pano, ana dağıtım (kablo) | daire | **tek** 78.000,00 | 650,0 | Eski poz P-40; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Aydınlatma, priz, anahtar (aydinlatma) | daire | standart 45.157,89 [8,162] · **tasarim** 66.000,00 [8,162] · ithal 104.210,53 [8,162] | 550,0 | Daire başı aydınlatma + priz + anahtar paketi (Excel #16'nın anahtar-priz kısmı). Oran 0,68 : 1 : 1,58. |
| Zayıf akım (TV, data, diyafon) (zayif) | daire | **tek** 42.000,00 | 350,0 | Eski poz P-42; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Topraklama ve paratoner (topraklama) | m² inşaat | **tek** 150,00 | 150,0 | Eski poz P-43; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Diğer elektrik (digerElk) | m² inşaat | **tek** 119,47 | 119,5 | Eski poz P-44; fiyat işçilik dahil bitmiş birim fiyattır (eski ek gider oranı fiyata katıldı). Çarpan kalemde. |
| Ortak alanlar (hol, merdiven) (ortakAlan) | m² ortak alan | mermer 2.250,00 [0,127] · **granit** 2.750,00 [0,127] · ithal 3.500,00 [0,127] | 550,0 | Ortak hol, merdiven, lobi (Excel #20); alan çarpanı 0,2. "Diğer ince işler"den ayrıldı. Korkuluk ayrı kalemde kalmıştır: çift sayım olabilir, teyit gerekir. |

**İnşaat grup toplamları (₺/m², A paketi):** Kaba Yapı 11.874 · Kaba İnce 3.463 · İnce Yapı 6.928 · Cephe & Doğrama 4.126

## Segmentler (ön ayar)

| Segment | süre (ay) | paket dışı adam-gün ins / mek / elk (m²) | Seçimler |
|---|---:|---|---|
| B Ekonomik+ | 0 | 0,383 / 0,112 / 0,132 | cephe:mantolama dograma:pvc korkuluk:metal parke:laminat islak:ekonomik cati:teras asansor:yerli beton:c30 panjur:yok kapidolap:mdf tezgah:standart asmatavan:yok klima:yok ankastre:yok akilli:yok ges:yok iksa:mini seramik:granit mutfak:akrilik boya:ipek isitma:merkezi aydinlatma:tasarim ortakAlan:granit |
| A Standart | 0 | 0,561 / 0,149 / 0,157 | cephe:mantolama dograma:aluminyum korkuluk:cam parke:laminat islak:orta cati:teras asansor:kaliteli beton:c30 panjur:yok kapidolap:lake tezgah:standart asmatavan:standart klima:bir ankastre:yok akilli:yok ges:yok iksa:mini seramik:granit mutfak:akrilik boya:ipek isitma:merkezi aydinlatma:tasarim ortakAlan:granit |
| Aplus A+ Lüks | 1 | 0,817 / 0,188 / 0,182 | cephe:prekast dograma:aluminyum korkuluk:cam parke:lamine islak:luks cati:teras asansor:ithal beton:c35 panjur:var kapidolap:lakeluks tezgah:porselen asmatavan:tum klima:iki ankastre:tam akilli:var ges:yok iksa:mini seramik:granit mutfak:akrilik boya:ipek isitma:merkezi aydinlatma:tasarim ortakAlan:granit |

_Segmentin kalite etkisi yalnız malzeme (varyant) seçimlerinden gelir. Yeni varyantlı gruplarda (seramik, mutfak, boya, ısıtma, aydınlatma, ortak alan) Ekonomik+ ve A+ şimdilik **standart varyantı** seçer (toplamlar korunur); Eko/A varyantlarına geçiş teknik ofis kararıdır._

## Excel (İnce İşler Birim Fiyat Analizi) ile eşleme notları

- Varyant fiyat oranları Excel'in Eko/Std/A kolonlarından alınmıştır (Std = 1): seramik 0,65 : 1 : 1,65 · mutfak 0,65 : 1 : 1,59 · boya 0,75 : 1 : 1,41 · ısıtma 0,69 : 1 : 1,63 · priz serisi 0,68 : 1 : 1,58 · ortak alan 0,82 : 1 : 1,27. Std fiyatı mevcut ₺/m² bedelini koruyacak şekilde, çarpan 3 anlamlı haneye ayarlıdır; Excel'in mutlak fiyatları ters hesaplı göründüğü için kullanılmamıştır.
- Excel #21 (sıhhi + yangın + hidrofor) kalite tanımı yoktur: tek varyant, daire sürücü. Hidrofor ayrı kalem değildir.
- Ertelenenler: doğrama orta kademe (ısı yalıtımlı PVC), tezgâh kuvars (Excel fiyat ölçeği bizimkiyle uyuşmuyor); asansör sabit adet sürücüsü.
- Excel dışı pozlar (bodrum, şantiye, çatı, ısı-ses yalıtımı, havalandırma, panjur, GES, kaba yapı kalemleri) olduğu gibi kalır.
