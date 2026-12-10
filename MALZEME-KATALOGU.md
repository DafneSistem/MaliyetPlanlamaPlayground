# Malzeme / poz kataloğu (otomatik üretilir)

Üreten: `node test/katalog-uret.mjs` · kaynak: `src/katsayi/setler/varsayilan.json` (poz, kalem, segment). Referans proje: 3000 m², 5 kat, A paketi, İstanbul, otoparklı.

**Taban birimler (kalem toplamı):** inşaat yapı 25.732,3 + iksa 656,2 = 26.388,5 ₺/m² · mekanik 3.186,5 · elektrik 1.819,5 ₺/m².

Kanıt düzeyi: **A** gerçek fiyat×miktar×ek · **B** ölçülmüş seçenek eğimi · **C** örnek yargı (**teknik ofis düzeltir**). C kalemlerinin pozları "m² inşaat alanı" biriminde taslak tutardır.

## Pozlar

| Kod | Poz | Tür | Birim | Fiyat / oran |
|---|---|---|---|---:|
| P-01 | Hazır beton C30 | birim | m³ | 3.865,84 |
| P-02 | İnşaat demiri (işlenmiş) | birim | ton | 34.378,60 |
| P-03 | Yerinde işçilik-makine-fire eki (malzeme bedeline) | ek | — | %45,82 |
| P-04 | Hafriyat | birim | m³ | 650,00 |
| P-10 | Bodrum/otopark ek işleri | birim | m² inşaat alanı | 730,63 |
| P-11 | Temel/radye su yalıtımı | birim | m² inşaat alanı | 700,00 |
| P-12 | Çatı | birim | m² inşaat alanı | 544,29 |
| P-13 | Duvar örgüsü (tuğla/gazbeton) | birim | m² inşaat alanı | 1.300,00 |
| P-14 | Sıva (iç + dış) | birim | m² inşaat alanı | 900,00 |
| P-15 | Isı-ses yalıtımı ve şap | birim | m² inşaat alanı | 719,00 |
| P-16 | Parke | birim | m² inşaat alanı | 457,10 |
| P-17 | Islak hacim (inşaat) | birim | m² inşaat alanı | 457,10 |
| P-18 | Seramik / zemin kaplama | birim | m² inşaat alanı | 1.600,00 |
| P-19 | Boya-badana | birim | m² inşaat alanı | 1.100,00 |
| P-20 | İç kapı ve dolap | birim | m² inşaat alanı | 1.350,00 |
| P-21 | Mutfak | birim | m² inşaat alanı | 900,00 |
| P-22 | Diğer ince işler | birim | m² inşaat alanı | 1.064,00 |
| P-23 | Cephe | birim | m² inşaat alanı | 1.980,53 |
| P-24 | Doğrama | birim | m² inşaat alanı | 1.484,17 |
| P-25 | Korkuluk | birim | m² inşaat alanı | 661,00 |
| P-30 | Islak hacim tesisatı | birim | m² inşaat alanı | 796,61 |
| P-31 | Asansör | birim | m² inşaat alanı | 382,37 |
| P-32 | Sıhhi tesisat | birim | m² inşaat alanı | 700,00 |
| P-33 | Isıtma ve doğalgaz | birim | m² inşaat alanı | 650,00 |
| P-34 | Yangın tesisatı | birim | m² inşaat alanı | 350,00 |
| P-35 | Havalandırma / baca | birim | m² inşaat alanı | 307,47 |
| P-40 | Kablo, pano, ana dağıtım | birim | m² inşaat alanı | 650,00 |
| P-41 | Aydınlatma, priz, anahtar | birim | m² inşaat alanı | 550,00 |
| P-42 | Zayıf akım (TV, data, diyafon) | birim | m² inşaat alanı | 350,00 |
| P-43 | Topraklama ve paratoner | birim | m² inşaat alanı | 150,00 |
| P-44 | Diğer elektrik | birim | m² inşaat alanı | 119,47 |
| P-26 | Şantiye tesisi, vinç, iskele | birim | m² inşaat alanı | 858,18 |

## Kalemler — İnşaat

| Kalem | Grup | Poz | Miktar | Bedel ₺/m² | % | Kanıt | Not |
|---|---|---|---:|---:|---:|:-:|---|
| Beton (hazır, yerinde) | Kaba Yapı | P-01 | 0,6627 | 3.736,0 | 14,16 | A | seçim: beton |
| Demir / donatı | Kaba Yapı | P-02 | 0,0784 | 3.932,6 | 14,90 | A |  |
| Hafriyat | Kaba Yapı | P-04 | 1,3269 | 1.257,7 | 4,77 | A | otopark |
| Bodrum/otopark ek işleri (rampa, yalıtım, drenaj) | Kaba Yapı | P-10 | 1,0000 | 730,6 | 2,77 | C | otopark, kalite |
| Temel/radye su yalıtımı | Kaba Yapı | P-11 | 1,0000 | 700,0 | 2,65 | C | kalite |
| Şantiye tesisi, vinç, iskele (ek dışı) | Kaba Yapı | P-26 | 1,0000 | 858,2 | 3,25 | C |  |
| İksa / temel | Kaba Yapı | seçim: iksa | — | 656,2 | 2,49 | A | otopark |
| Çatı | Kaba İnce | P-12 | 1,0000 | 544,3 | 2,06 | B | seçim: cati |
| Duvar örgüsü | Kaba İnce | P-13 | 1,0000 | 1.300,0 | 4,93 | C | kalite |
| Sıva (iç + dış) | Kaba İnce | P-14 | 1,0000 | 900,0 | 3,41 | C | kalite |
| Isı-ses yalıtımı ve şap | Kaba İnce | P-15 | 1,0000 | 719,0 | 2,72 | C | kalite |
| Parke | İnce Yapı | P-16 | 1,0000 | 457,1 | 1,73 | B | seçim: parke |
| Islak hacim (inşaat) | İnce Yapı | P-17 | 1,0000 | 457,1 | 1,73 | B | seçim: islak |
| Seramik / zemin kaplama | İnce Yapı | P-18 | 1,0000 | 1.600,0 | 6,06 | C | kalite |
| Boya-badana | İnce Yapı | P-19 | 1,0000 | 1.100,0 | 4,17 | C | kalite |
| İç kapı ve dolap | İnce Yapı | P-20 | 1,0000 | 1.350,0 | 5,12 | C | kalite |
| Mutfak | İnce Yapı | P-21 | 1,0000 | 900,0 | 3,41 | C | kalite |
| Diğer ince işler | İnce Yapı | P-22 | 1,0000 | 1.064,0 | 4,03 | C | kalite |
| Cephe | Cephe & Doğrama | P-23 | 1,0000 | 1.980,5 | 7,51 | B | seçim: cephe |
| Doğrama | Cephe & Doğrama | P-24 | 1,0000 | 1.484,2 | 5,62 | B | seçim: dograma |
| Korkuluk | Cephe & Doğrama | P-25 | 1,0000 | 661,0 | 2,50 | B | seçim: korkuluk |
| Motorlu panjur | Cephe & Doğrama | seçim: panjur | — | 0 (seçimle) | — | — |  |
| Ankastre | İnce Yapı | seçim: ankastre | — | 0 (seçimle) | — | — |  |
| Mutfak tezgâhı | İnce Yapı | seçim: tezgah | — | 0 (seçimle) | — | — |  |
| Kapı & dolap farkı | İnce Yapı | seçim: kapidolap | — | 0 (seçimle) | — | — |  |
| Asma tavan | İnce Yapı | seçim: asmatavan | — | 0 (seçimle) | — | — |  |

## Kalemler — Mekanik

| Kalem | Grup | Poz | Miktar | Bedel ₺/m² | % | Kanıt | Not |
|---|---|---|---:|---:|---:|:-:|---|
| Islak hacim tesisatı | İnce Yapı | P-30 | 1,0000 | 796,6 | 25,00 | B | seçim: islak |
| Asansör | İnce Yapı | P-31 | 1,0000 | 382,4 | 12,00 | B | seçim: asansor |
| Sıhhi tesisat | İnce Yapı | P-32 | 1,0000 | 700,0 | 21,97 | C | kalite |
| Isıtma ve doğalgaz | İnce Yapı | P-33 | 1,0000 | 650,0 | 20,40 | C | kalite |
| Yangın tesisatı | İnce Yapı | P-34 | 1,0000 | 350,0 | 10,98 | C | kalite |
| Havalandırma / baca | İnce Yapı | P-35 | 1,0000 | 307,5 | 9,65 | C | kalite |
| Klima | İnce Yapı | seçim: klima | — | 0 (seçimle) | — | — |  |

## Kalemler — Elektrik

| Kalem | Grup | Poz | Miktar | Bedel ₺/m² | % | Kanıt | Not |
|---|---|---|---:|---:|---:|:-:|---|
| Kablo, pano, ana dağıtım | İnce Yapı | P-40 | 1,0000 | 650,0 | 35,72 | C | kalite |
| Aydınlatma, priz, anahtar | İnce Yapı | P-41 | 1,0000 | 550,0 | 30,23 | C | kalite |
| Zayıf akım (TV, data, diyafon) | İnce Yapı | P-42 | 1,0000 | 350,0 | 19,24 | C | kalite |
| Topraklama ve paratoner | İnce Yapı | P-43 | 1,0000 | 150,0 | 8,24 | C | kalite |
| Diğer elektrik | İnce Yapı | P-44 | 1,0000 | 119,5 | 6,57 | C | kalite |
| Akıllı ev | İnce Yapı | seçim: akilli | — | 0 (seçimle) | — | — |  |
| GES (güneş enerjisi) | İnce Yapı | seçim: ges | — | 0 (seçimle) | — | — |  |

**İnşaat grup toplamları (₺/m², iksa Kaba Yapı'da):** Kaba Yapı 11.871 · Kaba İnce 3.463 · İnce Yapı 6.928 · Cephe & Doğrama 4.126

## Segmentler (ön ayar)

| Segment | Kalite ins | mek | elk | süre (ay) | Seçimler |
|---|---:|---:|---:|---:|---|
| B Ekonomik+ | 0.86691 | 0.91977 | 0.9447 | 0 | cephe:mantolama dograma:pvc korkuluk:metal parke:laminat islak:ekonomik cati:teras asansor:yerli beton:c30 panjur:yok kapidolap:mdf tezgah:standart asmatavan:yok klima:yok ankastre:yok akilli:yok ges:yok |
| A Standart | 1 | 1 | 1 | 0 | cephe:mantolama dograma:aluminyum korkuluk:cam parke:laminat islak:orta cati:teras asansor:kaliteli beton:c30 panjur:yok kapidolap:lake tezgah:standart asmatavan:standart klima:bir ankastre:yok akilli:yok ges:yok |
| Aplus A+ Lüks | 1.18638 | 1.12595 | 1.06912 | 1 | cephe:prekast dograma:aluminyum korkuluk:cam parke:lamine islak:luks cati:teras asansor:ithal beton:c35 panjur:var kapidolap:lake tezgah:porselen asmatavan:tum klima:iki ankastre:tam akilli:var ges:yok |

_Kalite oranları taban senaryoda eski (çarpan tabanlı) modelin sonucuna kalibre edilmiştir; teknik ofis hangi kalemlerin kalite taşıyacağını ve oranları teyit eder._
