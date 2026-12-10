# Malzeme / poz kataloğu (otomatik üretilir)

Üreten: `node test/katalog-uret.mjs` · kaynak: `src/katsayi/setler/varsayilan.json` (poz, malzeme, kalem, segment). Fiyat bazı (kalibrasyon noktası): 3000 m², 5 kat, A paketi, İstanbul, otoparklı. Referansa karşılaştırma yapılmaz; birim fiyatlar bu koşul için kalibre edilir.

**Taban birimler (A paketi kalem toplamı):** inşaat 26.388,5 · mekanik 3.186,4 · elektrik 1.819,5 ₺/m².

Kanıt düzeyi: **A** gerçek fiyat×miktar×işçilik · **B** ölçülmüş seçenek eğimi · **C** örnek yargı (**teknik ofis düzeltir**). C kalemlerinin pozları "m² inşaat alanı" biriminde taslak tutardır. Kalem bedeli = fiyat × miktar × (1 + işçilik-makine-fire oranı).

## Pozlar

| Kod | Poz | Birim | Fiyat (kademeli: Ekonomik+ / Standart / A+) |
|---|---|---|---:|
| P-02 | İnşaat demiri (işlenmiş) | ton | 34.378,60 |
| P-04 | Hafriyat | m³ | 650,00 |
| P-10 | Bodrum/otopark ek işleri | m² inşaat alanı | 622,42 / 730,63 / 873,96 |
| P-11 | Temel/radye su yalıtımı | m² inşaat alanı | 596,32 / 700,00 / 837,32 |
| P-13 | Duvar örgüsü (tuğla/gazbeton) | m² inşaat alanı | 1.107,46 / 1.300,00 / 1.555,03 |
| P-14 | Sıva (iç + dış) | m² inşaat alanı | 766,70 / 900,00 / 1.076,56 |
| P-15 | Isı-ses yalıtımı ve şap | m² inşaat alanı | 612,51 / 719,00 / 860,05 |
| P-18 | Seramik / zemin kaplama | m² inşaat alanı | 1.363,03 / 1.600,00 / 1.913,88 |
| P-19 | Boya-badana | m² inşaat alanı | 937,08 / 1.100,00 / 1.315,79 |
| P-21 | Mutfak | m² inşaat alanı | 511,13 / 600,00 / 717,70 |
| P-22 | Diğer ince işler | m² inşaat alanı | 778,63 / 914,00 / 1.093,30 |
| P-32 | Sıhhi tesisat | m² inşaat alanı | 626,15 / 700,00 / 792,30 |
| P-33 | Isıtma ve doğalgaz | m² inşaat alanı | 500,92 / 560,00 / 633,84 |
| P-34 | Yangın tesisatı | m² inşaat alanı | 313,07 / 350,00 / 396,15 |
| P-35 | Havalandırma / baca | m² inşaat alanı | 275,03 / 307,47 / 348,01 |
| P-40 | Kablo, pano, ana dağıtım | m² inşaat alanı | 614,06 / 650,00 / 694,93 |
| P-41 | Aydınlatma, priz, anahtar | m² inşaat alanı | 519,59 / 550,00 / 588,02 |
| P-42 | Zayıf akım (TV, data, diyafon) | m² inşaat alanı | 330,65 / 350,00 / 374,19 |
| P-43 | Topraklama ve paratoner | m² inşaat alanı | 141,71 / 150,00 / 160,37 |
| P-44 | Diğer elektrik | m² inşaat alanı | 112,86 / 119,47 / 127,73 |
| P-26 | Şantiye tesisi, vinç, iskele | m² inşaat alanı | 858,18 |

## Kalemler — İnşaat

| Kalem | Grup | Kaynak | Miktar | İşçilik oranı | Bedel ₺/m² (A) | % | Kanıt | Not |
|---|---|---|---:|---:|---:|---:|:-:|---|
| Beton (hazır, yerinde) | Kaba Yapı | malzeme: beton | 0,6627 / m² | 45,82% | 3.736,0 | 14,16 | A |  |
| Demir / donatı | Kaba Yapı | P-02 | 116 kg/m³ × beton | 45,82% | 3.932,6 | 14,90 | A |  |
| Hafriyat | Kaba Yapı | P-04 | 1,3269 | 45,82% | 1.257,7 | 4,77 | A | otopark |
| Bodrum/otopark ek işleri (rampa, yalıtım, drenaj) | Kaba Yapı | P-10 | 1,0000 | 0,00% | 730,6 | 2,77 | C | otopark, kademeli |
| Temel/radye su yalıtımı | Kaba Yapı | P-11 | 1,0000 | 0,00% | 700,0 | 2,65 | C | kademeli |
| Şantiye tesisi, vinç, iskele (ek dışı) | Kaba Yapı | P-26 | 1,0000 | 0,00% | 858,2 | 3,25 | C |  |
| İksa / temel | Kaba Yapı | malzeme: iksa | 0,1200 / m² | 45,82% | 656,2 | 2,49 | A | otopark |
| Çatı | Kaba İnce | malzeme: cati | 0,2000 / m² | 0,00% | 544,3 | 2,06 | B |  |
| Duvar örgüsü | Kaba İnce | P-13 | 1,0000 | 0,00% | 1.300,0 | 4,93 | C | kademeli |
| Sıva (iç + dış) | Kaba İnce | P-14 | 1,0000 | 0,00% | 900,0 | 3,41 | C | kademeli |
| Isı-ses yalıtımı ve şap | Kaba İnce | P-15 | 1,0000 | 0,00% | 719,0 | 2,72 | C | kademeli |
| Parke | İnce Yapı | malzeme: parke | 0,4500 / m² | 0,00% | 457,1 | 1,73 | B |  |
| Islak hacim (inşaat) | İnce Yapı | malzeme: islak | 2,0000 / daire | 0,00% | 457,1 | 1,73 | B |  |
| Seramik / zemin kaplama | İnce Yapı | P-18 | 1,0000 | 0,00% | 1.600,0 | 6,06 | C | kademeli |
| Boya-badana | İnce Yapı | P-19 | 1,0000 | 0,00% | 1.100,0 | 4,17 | C | kademeli |
| Mutfak | İnce Yapı | P-21 | 1,0000 | 0,00% | 600,0 | 2,27 | C | kademeli |
| Diğer ince işler | İnce Yapı | P-22 | 1,0000 | 0,00% | 914,0 | 3,46 | C | kademeli |
| Cephe | Cephe & Doğrama | malzeme: cephe | 0,5000 / m² | 0,00% | 1.980,5 | 7,51 | B |  |
| Doğrama | Cephe & Doğrama | malzeme: dograma | 0,1600 / m² | 0,00% | 1.484,2 | 5,62 | B |  |
| Korkuluk | Cephe & Doğrama | malzeme: korkuluk | 0,1000 / m² | 0,00% | 661,0 | 2,50 | B |  |
| Motorlu panjur | Cephe & Doğrama | malzeme: panjur | 0,1000 / m² | 45,82% | 0,0 | 0,00 | — |  |
| Ankastre | İnce Yapı | malzeme: ankastre | 1,0000 / daire | 45,82% | 0,0 | 0,00 | — |  |
| Mutfak tezgâhı | İnce Yapı | malzeme: tezgah | 6,0000 / daire | 45,82% | 300,0 | 1,14 | — |  |
| Kapı & dolap farkı | İnce Yapı | malzeme: kapidolap | 1,0000 / daire | 45,82% | 1.350,0 | 5,12 | — |  |
| Asma tavan | İnce Yapı | malzeme: asmatavan | 1,0000 / daire | 45,82% | 150,0 | 0,57 | — |  |

## Kalemler — Mekanik

| Kalem | Grup | Kaynak | Miktar | İşçilik oranı | Bedel ₺/m² (A) | % | Kanıt | Not |
|---|---|---|---:|---:|---:|---:|:-:|---|
| Islak hacim tesisatı | İnce Yapı | malzeme: islakTes | 2,0000 / daire | 0,00% | 796,6 | 25,00 | B |  |
| Asansör | İnce Yapı | malzeme: asansor | 0,0400 / daire | 0,00% | 382,4 | 12,00 | B |  |
| Sıhhi tesisat | İnce Yapı | P-32 | 1,0000 | 0,00% | 700,0 | 21,97 | C | kademeli |
| Isıtma ve doğalgaz | İnce Yapı | P-33 | 1,0000 | 0,00% | 560,0 | 17,57 | C | kademeli |
| Yangın tesisatı | İnce Yapı | P-34 | 1,0000 | 0,00% | 350,0 | 10,98 | C | kademeli |
| Havalandırma / baca | İnce Yapı | P-35 | 1,0000 | 0,00% | 307,5 | 9,65 | C | kademeli |
| Klima | İnce Yapı | malzeme: klima | 1,0000 / daire | 45,82% | 90,0 | 2,82 | — |  |

## Kalemler — Elektrik

| Kalem | Grup | Kaynak | Miktar | İşçilik oranı | Bedel ₺/m² (A) | % | Kanıt | Not |
|---|---|---|---:|---:|---:|---:|:-:|---|
| Kablo, pano, ana dağıtım | İnce Yapı | P-40 | 1,0000 | 0,00% | 650,0 | 35,72 | C | kademeli |
| Aydınlatma, priz, anahtar | İnce Yapı | P-41 | 1,0000 | 0,00% | 550,0 | 30,23 | C | kademeli |
| Zayıf akım (TV, data, diyafon) | İnce Yapı | P-42 | 1,0000 | 0,00% | 350,0 | 19,24 | C | kademeli |
| Topraklama ve paratoner | İnce Yapı | P-43 | 1,0000 | 0,00% | 150,0 | 8,24 | C | kademeli |
| Diğer elektrik | İnce Yapı | P-44 | 1,0000 | 0,00% | 119,5 | 6,57 | C | kademeli |
| Akıllı ev | İnce Yapı | malzeme: akilli | 1,0000 / daire | 45,82% | 0,0 | 0,00 | — |  |
| GES (güneş enerjisi) | İnce Yapı | malzeme: ges | 0,0100 / m² | 45,82% | 0,0 | 0,00 | — |  |

## Malzemeler (birim fiyatlar)

Fiyat = ₺/birim (işçilik hariç); [adam-gün/birim] köşeli parantezde. Kullanım çarpanı = birim / sürücü (sürücü: m² inşaat alanı ya da daire sayısı = alan ÷ 120; tahmini, projeye göre değişir). Taban/fark ayrımı yoktur; her seçenek tam bedeliyle girer. Son sütun: segment A seçiminin ₺/m² karşılığı (makullük kontrolü).

| Grup | Birim | Sürücü | Kullanım çarpanı | İşçilik | Fiyatlar [adam-gün] | A seçimi ₺/m² | Not |
|---|---|---|---:|---:|---|---:|---|
| Cephe (cephe) | m² cephe | alan | 0,5000 | 0,0% | boya 3.565 [0,18] · **mantolama** 3.961 [0,20] · seramik 4.555 [0,23] · prekast 6.734 [0,34] · cam 7.922 [0,41] | 1.980,5 | Cephe alanı ≈ inşaat alanının yarısı varsayıldı (m² cephe / m² inşaat). Projeye göre değişir; geometriden türetme eğri yeniden ifadesiyle (3. adım) gelecek. |
| Doğrama (dograma) | m² doğrama | alan | 0,1600 | 0,0% | pvc 6.772 · **aluminyum** 9.276 | 1.484,2 | Pencere + balkon kapısı alanı ≈ inşaat alanının %16'sı varsayıldı. Projeye göre değişir. |
| Korkuluk (korkuluk) | mtül | alan | 0,1000 | 0,0% | metal 3.635 · **cam** 6.610 | 661,0 | Balkon/merdiven korkuluğu m² inşaat başına 0,10 mtül varsayıldı. Projeye göre değişir. |
| Parke (parke) | m² parke | alan | 0,4500 | 0,0% | **laminat** 1.016 [0,08] · salon 1.321 [0,10] · lamine 2.032 [0,15] · masif 3.047 [0,23] | 457,1 | Yaşam alanı zemini ≈ inşaat alanının %45'i varsayıldı. Projeye göre değişir. |
| Islak hacim (inşaat) (islak) | adet ıslak hacim | daire | 2,0000 | 0,0% | ekonomik 21.941 [4,86] · **orta** 27.426 [6,08] · luks 38.396 [8,50] | 457,1 | Daire başına 2 ıslak hacim varsayıldı (daire sayısı formdan/alan ÷ daire başı alan). Büyük ıslak hacimler için çarpanı ya da fiyatı artırın. Tesisat kısmı "Islak hacim (tesisat)" grubunda. |
| Islak hacim (tesisat) (islakTes) | adet ıslak hacim | daire | 2,0000 | 0,0% | ekonomik 38.237 [0,57] · **orta** 47.797 [0,71] · luks 66.915 [1,00] | 796,6 | Daire başına 2 ıslak hacim varsayıldı. İnşaat kısmı "Islak hacim (inşaat)" grubunda. |
| Çatı (cati) | m² çatı | alan | 0,2000 | 0,0% | **teras** 2.721 · kiremit 3.538 · kenet 4.082 | 544,3 | Çatı alanı ≈ taban alanı ≈ inşaat alanı ÷ kat (referans 5 kat) varsayıldı; kat etkisi kat eğrisindedir, geometriden türetme 3. adımda. |
| Asansör (asansor) | adet | daire | 0,0400 | 0,0% | yerli 802.985 [39,90] · **kaliteli** 1.147.122 [57,00] · ithal 1.605.971 [79,80] | 382,4 | Daire başına 0,04 adet (25 daire / asansör) varsayıldı; büyük projede kat/blok sayısına göre adet projeye özel çarpanla ileride eklenecek. |
| Beton sınıfı (beton) | m³ beton | alan | 0,6627 | 45,8% | **c30** 3.866 [0,76] · c35 4.059 [0,80] · c40 4.252 [0,84] | 3.736,0 | Beton hacmi (m³/m²) mevcut metraj değeridir; demir miktarı bununla türetilir. Formdaki "Beton ₺/m³" açık fiyat seçilen fiyatın yerine geçer. |
| İksa / temel (iksa) | m² iksa yüzeyi | alan | 0,1200 | 45,8% | radye 0 [0,00] · **mini** 3.750 [0,51] · fore 6.250 [0,84] · kuyu 9.167 [1,24] · ankrajli 12.500 [1,69] | 656,2 | İksa yüzeyi ≈ 0,12 m²/m² inşaat varsayıldı (çevre × derinlik). Geometriden türetme 3. adımda. |
| Motorlu panjur (panjur) | m² panjur | alan | 0,1000 | 45,8% | **yok** 0 · var 3.500 | 0,0 | Panjur alanı ≈ 0,10 m²/m² inşaat varsayıldı. Projeye göre değişir. |
| Kapı & dolap (kapidolap) | daire | daire | 1,0000 | 45,8% | **lake** 111.096 · mdf 78.310 · lakeluks 131.802 | 1.350,0 | Daire başına bir kapı + dolap takımı. Fiyatlar işçilik hariç malzeme birim fiyatıdır; eski "İç kapı ve dolap" kalemi bu gruba taşındı. |
| Mutfak tezgahı (tezgah) | mtül | daire | 6,0000 | 45,8% | **standart** 4.115 · porselen 7.115 | 300,0 | Daire başına ≈6 mtül. Standart tezgâh payı (300 ₺/m²) varsayımdır; "Mutfak" kaleminden ayrıldı. |
| Asma tavan (asmatavan) | daire | daire | 1,0000 | 45,8% | yok 0 · **standart** 12.344 · tum 66.344 | 150,0 | Daire başına bir paket. Standart asma tavan payı (150 ₺/m²) varsayımdır; "Diğer ince işler" kaleminden ayrıldı. |
| Klima (klima) | daire | daire | 1,0000 | 45,8% | yok 0 · **bir** 7.406 · iki 18.206 | 90,0 | Daire başına bir klima paketi ("2 adet" = iki klimalık paket). 1 adet payı (90 ₺/m²) varsayımdır; "Isıtma ve doğalgaz" kaleminden ayrıldı. |
| Ankastre (ankastre) | daire | daire | 1,0000 | 45,8% | **yok** 0 · temel 30.000 · tam 72.000 | 0,0 | Set fiyatı daire başına. |
| Akıllı ev (akilli) | daire | daire | 1,0000 | 45,8% | **yok** 0 · var 30.000 | 0,0 | Paket fiyatı daire başına. |
| GES (güneş enerjisi) (ges) | kWp | alan | 0,0100 | 45,8% | **yok** 0 · var 20.000 | 0,0 | Referans 3000 m² için ≈30 kWp varsayıldı; çatı alanı/kat sınırı (ges.*) ayrıca uygulanır. |

**İnşaat grup toplamları (₺/m², A paketi):** Kaba Yapı 11.871 · Kaba İnce 3.463 · İnce Yapı 6.928 · Cephe & Doğrama 4.126

## Segmentler (ön ayar)

| Segment | süre (ay) | paket dışı adam-gün ins / mek / elk (m²) | Seçimler |
|---|---:|---|---|
| B Ekonomik+ | 0 | 0,706 / 0,170 / 0,200 | cephe:mantolama dograma:pvc korkuluk:metal parke:laminat islak:ekonomik cati:teras asansor:yerli beton:c30 panjur:yok kapidolap:mdf tezgah:standart asmatavan:yok klima:yok ankastre:yok akilli:yok ges:yok iksa:mini |
| A Standart | 0 | 0,884 / 0,207 / 0,225 | cephe:mantolama dograma:aluminyum korkuluk:cam parke:laminat islak:orta cati:teras asansor:kaliteli beton:c30 panjur:yok kapidolap:lake tezgah:standart asmatavan:standart klima:bir ankastre:yok akilli:yok ges:yok iksa:mini |
| Aplus A+ Lüks | 1 | 1,143 / 0,246 / 0,250 | cephe:prekast dograma:aluminyum korkuluk:cam parke:lamine islak:luks cati:teras asansor:ithal beton:c35 panjur:var kapidolap:lakeluks tezgah:porselen asmatavan:tum klima:iki ankastre:tam akilli:var ges:yok iksa:mini |

_Kalite kademeleri (Ekonomik+/Standart/A+) kalite işaretli pozların kademe fiyatlarındadır; referansta eski (çarpan tabanlı) segment sonuçlarına kalibre edilmiştir. Teknik ofis hangi pozların kademe taşıyacağını ve fiyatları teyit eder._
