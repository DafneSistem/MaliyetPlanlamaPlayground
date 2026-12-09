# Faz 0 raporu — canlı siteden toplanan veri ve keşfedilen desenler (2026-12-09)

Kaynak: `https://www.retacon.com.tr/insaatmaliyet/` (headless Chrome; sayfanın kendi `inputs()` + `POST hesapla.php` isteği). Kullanım günlüğü/iletişim formu ağ seviyesinde engellendi (analitik kirlenmedi). Tek eşzamanlı istek, ~0,7 sn aralık, toplam ≈ 400 sorgu.

## Veri
| Dosya | İçerik |
|---|---|
| `canli-veri.json` | 300 senaryo, tam JSON çıktı (toplam, imalat, GG, KDV, ay, disiplin, adam-gün, kırılım, nakit akışı, aylık işçi, `kur`) + sayfanın kendi `inputs()` girdisi. Tek-girdi süpürmeleri + etkileşimler + 60 rastgele doğrulama senaryosu. |
| `dogrulama.json` | Kullanıcının 22 kayıtlı sayfası (`ornek/*.htm`) canlıdan yeniden üretildi: **22/22 birebir** (toplam, ay, adam-gün). Yani canlı site kayıtlı sayfalarla aynı; `ornek*.htm` girdi çıkarımı doğru. |
| `topla.js` | Toplayıcı (`dogrula`, `tara`, `ince`, `tamamla`, `kullanici` kipleri). `node topla.js <chrome-profil-dizini> <kip>` |
| `analiz.js`, `desen.js` | Kimlik kontrolü, süpürme tabloları, mevcut modelle sapma, kırılma noktaları. |

Ek: 8 Aralık'taki referans (1500 m², toplam 62.925.017 ₺) bugünkü canlı sonuçla **aynı**, oysa `kur` 51,0343 → 51,0787 değişti → **fiyatlar kura endeksli değil** (yalnız peyzaj kuru kullanıyor).

## Mevcut modelimizin sapması (250 senaryo)
Ortalama |Δtoplam| %3,7 · |Δsüre| 4,4 ay · |Δadam-gün| %6,8. Rastgele (60 karma) sette: **%7,7 · 7,9 ay · %14,2**, en kötü +%22. En kötü tekil: blok=20@8000 +%32,7, alan=200 −%20,4, peyzaj örneği −%20,6.

## Kesin kurallar (sapma < 1e-6, 300 senaryoda)
- `imalat = ins + mek + elk`; `GG = imalat×GG%`; `KDV = (imalat + GG×0,35)×KDV%`; `toplam = imalat+GG+KDV`; `m² = toplam/alan`; kırılım 48/14/28/10; Σ aylık işçi×24 = adam-gün; nakit akışı Σ = toplam. (Bizim modelde zaten var.)
- **Bölge** tüm imalata (ins+mek+elk) çarpan; süre ve adam-gün bölgeden bağımsız. (Çarpan değerleri tek örnekte doğrulandı: 0,97/0,91.)
- **Daire dışı alan:** ins, mek, elk için **hepsi 0,50** (bizde 0,45 / 0,60).
- **Hız:** maliyet ×1,04 / ×1,00 / **×0,98** (ins+mek+elk; bizde 0,97); süre ≈ ×0,81 / 1 / ×1,19 (bizde 0,85/1,25); adam-gün sabit, işçi sayısı kayar.

## Keşfedilen desenler (bizim modelde YOK ya da YANLIŞ)
Girdiler ayrılabilir çarpanlardır: `ins₺/m² = F_alan × F_kat × F_blok × F_katy × F_nizam × F_hız × F_seg + (seçenek/iksa/ilave ₺ × ölçek)`; F'ler birbirine bağlı değil (kat eğrisi 800/3000/8000/30000 m²'de aynı oran).

1. **Alan ölçeği (ins):** `ins₺/m² = 30.673 − 535,2·ln(alan)` — 500–18.274 m² arasında **tam** log-doğrusal (kalıntı 0). **18.274 m² üstünde sabit 25.422 ₺/m²** (300.000 m² = 20.000 m²). **500 m² altında sert prim:** 450 m² +548, 400 +1.236, 300 +3.315, 200 +7.516, 150 +11.757 (100 m²'de 40.741 ₺/m², plato). mek ve elk **aynı biçimde** ölçeklenir (mek/ins = 0,1208 sabit); bizde mek/elk sabit.
2. **Kat eğrisi (çarpan, kat 5 = 1):** parçalı ve süreksiz. ins ₺/m² (3000 m²): kat1 37.888 · 2 30.435 · 3 27.950 · 4 27.240 · 5 26.389 · 6 25.821 · 8 25.111 · 10 24.685 · 12 24.437 · **15 24.188 (en düşük)** · 20 24.449 · 30 25.167 · 40 25.982. 1/kat'a eğim: kat≤3 ve 11–15: 14.906; kat 4–10: 17.036; kat>15 artış ≈ +100 ₺/m²/kat. Basit `katSabit + katYayilan×ref/kat` bu şekle uymaz. **Çözüm: 40 değerlik tablo** (çarpan, kat 5'e oranla) — ayrılabilir olduğu için doğrudan kullanılabilir.
3. **Blok:** `F_blok = 1 + 0,0232×(min(blok,6)−1)`; **6 blok üstü etkisiz** (bizde 0,03 ve sınırsız → blok=20'de +%33 hata). Süre ≈ +0,5 ay/blok, o da 6'da kapanıyor.
4. **Kat yüksekliği:** `F_katy = 1 + 0,1138×(katy − 2,9)` (tüm ins; E segmentte de aynı oran). Süre ve adam-gün etkilenmez.
5. **Nizam:** ayrık ×1,0124 · köşe ×1,0053 · 1 bitişik ×1 · 2 bitişik ×0,9911 (bizde 1,04/1,02/1/0,97 → fazla büyük). Yalnız ins.
6. **Segment (ins çarpanı, A=1):** E 0,8300 · B 0,9012 · **A+ 1,2427**; alan ve kata göre sabit. Seçenek farklarının toplamı bunu açıklamıyor (E'de seçenekler −%5,4, segment −%17): segment ayrıca gizli bir çarpan taşıyor. mek: 0,7717/0,8223/1,2685, elk: 0,8894/0,9447/1,2695.
7. **Seçenek birim etkileri (3000 m², 5 kat, ₺/m² ins; doğrusal):** cephe 1.980/birim · doğrama 1.485 · korkuluk 660 · parke 457 · çatı 543 · **beton sınıfı 3.740/birim** (bizde ağırlık 0,28 → fazla büyük, 0,05 → parke fazla büyük). Islak hacim: ins 457 + **mek 796** /birim; asansör **yalnız mek** 382/birim; klima **yalnız mek**; **akıllı ev ve GES yalnız elektrik**; ankastre ve diğer ilaveler ins. Hepsi nominal ₺ × **1,4582** (3000 m²/5 kat). Bu çarpan alan ve kata göre ayarlanır: alan ölçeği ile aynı oranda, kat için ayrı (kat 10'da ×0,9457).
8. **İksa:** nominal ₺ × aynı çarpan (1,4582): 450→1500 (nominal +1.050) ins'e +1.531 ₺/m² (800 m²'de ×1,497, kat 10'da ×1,379). **Otopark yok** = iksa 0 + kalan ins ×0,9227; süre −2 ay (×0,875); adam-gün yalnız iksa payı kadar düşer.
9. **Fiyat override'ları:** varsayılanlar **fbeton 3.866**, **fdemir 34.379**, **fhafriyat 650** (bizde 4.500/26.000/600). Eğimler: beton 0,966 m³/m² (bizde 0,36), demir kg başına 33,9 ₺/m² (≈ 0,986 m³/m²; %2 fire), hafriyat 1,935 m³/m² (bizde 0,9). Yalnız tabanda ölçüldü.
10. **Peyzaj:** `peyzaj₺ = max(0, arsa − alan/kat) × peyzaj × kur` (8 noktada ₺'sine kadar). Yani arsa taban alanından küçükse **0**; "70/85/110" değerleri aslında **kur ile çarpılan $/m²** gibi davranıyor (etiket ₺/m²). ornek3'ün "etkisiz peyzaj" bilmecesi böyle çözüldü. `kur` günlük değişir → toplam hafifçe oynar.
11. **Süre (ay):** `ay ≈ 4,34·ln(alan) − 18,6` (alt sınır 6 ay: <400 m²), kat ≤10'da etkisiz, kat 11–25 yavaş artıyor (40 katta tavan: 3000 m²'de 16 → 21), `×hız`, blok +0,5 ay/blok (6'da kapanır). Bizim formül (alan^0,6, kat×1,1) ters yönde sapıyor.
12. **Adam-gün:** m² başına adam-gün **alandan bağımsız** (ins 1,6875 taban) ve **kat yüksekliğinden bağımsız**; doğrama/korkuluk/çatı/panjur/ilaveler adam-günü etkilemez; kat, blok, beton, cephe, parke, ıslak hacim, iksa (≈9,3e-5 adam-gün/₺), demir oranı etkiler. Bizde tek üstel formül (`mdInsExp`).

## Absürt / şüpheli (rapora istenen)
- **18.274 m² üstünde birim fiyat sabit** (300.000 m² = 20.000 m²) ve 500 m² altında 3 kata varan sert prim (100 m² = 1,6× 500 m²): ölçek eğrisi kırık, gerçek dünyada beklenmez.
- **Kat eğrisi süreksiz** (3→4 geçişinde eğim yarıya, 4'te yeniden sıçrama) ve 15 kat sonrası artış: tablo mantığı, formül değil.
- **6 blok üstü etkisiz**, ama arayüz alan/400 blok'a izin veriyor.
- **Süre kat 1–10 arası hiç artmıyor** (1 katlı 3000 m² ile 10 katlı aynı 16 ay).
- **Peyzaj değerleri ₺ gibi etiketli ama kur çarpanlı**; arsa < taban alanında sıfır (1 blok, geniş arsada bile).
- **Segment çarpanı gizli** (seçenek toplamından büyük): kullanıcı seçenekleri tek tek değiştirince paketle aynı sonucu vermez.
- **Doğrama/korkuluk/çatı/ilaveler adam-günü değiştirmiyor**; adam-gün alandan bağımsız (m² başına sabit).
- ornek11/12 (150.000 m², 10 kat, 1 blok = 15.000 m² kat alanı) mantıksız girdi; site engellemiyor.

## Doğrulama sınırı / bilinmeyenler
- Seçenek birim etkileri, iksa ve fiyat override'ları yalnız **3000 m², 5 kat tabanında** ölçüldü; kat/alan ile ölçeklenme biçimi (iksa/ilave çarpanı) 4 bağlamda tutarlı ama tam formül belirsiz.
- `bolge` çarpanı değerleri 7 seçenekte okundu; **diğer bölgeler çarpanın aynı bileşimi** varsayıldı.
- Seçeneklerin segment ile etkileşimi (E'de cephe farkı 1.762/birim ≠ 1.981) tam çözülmedi.
- `kur` zamanla değişir: peyzajlı senaryolar tarih/kur ile saklanmalı (`canli-veri.json`'da `cikti.kur` var).
