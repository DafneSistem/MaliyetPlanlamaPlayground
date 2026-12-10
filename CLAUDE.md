# MaliyetHesaplayici — proje özeti ve çalışma günlüğü

Bu dosya, projeye giren her kişi/asistan (Claude, VS Code asistanları vb.) için tek doğruluk kaynağıdır.
Değişiklik yaptıktan sonra **en alttaki "Çalışma günlüğü"ne** bir satır ekleyin.

## 1. Amaç

Kentsel dönüşüm (konut) projeleri için m² bazlı **inşaat maliyeti, süre, nakit akışı, işçi ve adam-gün** hesaplayan aracın
ekip içi kullanıma uygun yeniden yapımı (Vite + React, Netlify'da yayın). Teknik ofis **katsayılarla oynayıp** sonuçları görebilmeli; farklı kişiler
farklı katsayı setleri (varyasyonlar) kullanabilmeli.

Proje bağımsız yürütülür; hesap mantığının tek kaynağı bu depo ve teknik ofis kararlarıdır. **Netlify'da yayınlanır** (sırlar yalnızca sunucu fonksiyonlarında; bkz. §9). İlk sürüm düz script + `file://` idi; artık derleme adımı var.

## 2. Durum (2026-12-09)

- ✅ Hesap çekirdeği **poz tabanlıdır** (ileri hesap; `src/hesap/model.js`): taban birimler sabit katsayı değil, kalemlerin toplamıdır (§5d). Geçiş öncesi modelin çıktısı `test/referans-eski.json`'da dondurulmuştur. `npm test`: taban regresyonu, poz/kalem testleri, eski modelle uyum (331 senaryo), tutarlılık, dış maliyet, harita, etiketler.
- ✅ React'a taşındı (Vite + JS);
- ✅ AI destekli bina bilgisi doldurma + robot (şekil çizme) kontrolü + GAS günlüğü kodu yazıldı ve sahte istemciyle uçtan uca test edildi. **Canlı Gemini/GAS/Netlify çağrısı henüz yapılmadı** (kurulum §9).
- ✅ Katsayı paneli (sağ kenar), set/varyasyon yönetimi, JSON içe/dışa aktarma çalışıyor.
- ✅ Katsayı panelinde yalnız "?" (varsayım) rozeti kalır; eski-sistem rozetleri (✓ ◐) ve haritadaki durum rozetleri/"kontrol" kartı kaldırıldı.
- ✅ **Kira yardımı ve taşınma AÇIK** (`DIS_MALIYET = true`, `model.js`): genel toplama eklenir (`r.dis.genel = toplam + kira + taşınma`; KDV/GG uygulanmaz). Ekrandaki ana "Toplam", ₺/m² ve ±%8 aralığı dış maliyet dahildir; GG/KDV, adam-gün ve nakit akışı yalnız inşaat üzerindedir. Bayrağı `false` yapmak hepsini gizler.
- ✅ **İnşaat kırılımı** kalem gruplarının doğrudan toplamıdır (`kirilim.gruplar`; toplam = inşaat bedeli) ve kartlarda **merkezi bilgi rozeti** (`src/ui/bilgi.js`, ≤50 kr; şimdilik yalnız kırılım kartında).
- ⏳ Henüz yok: çoklu kullanıcı/paylaşım altyapısı, canlı yayın doğrulaması.

## 2b. Teknik ofis süreci

Çalışma teknik ofisin direktifleri ve onaylarıyla yürür; yapılan işi bağımsız teknik ofis personeli kontrol eder ve revizyon ister. Bu yüzden: hesap formülü, katsayı değeri, GG/KDV/ödeme kuralı ve `dis.*` varsayımları gibi iş kuralı değişiklikleri teknik ofis onayına tabidir; kendiliğinden "düzeltilmez". Revizyon isteği ve kararı §8 çalışma günlüğüne yazılır. `varsayim` rozetli katsayılar teyit bekleyenlerdir. (Ayrıntılı direktif metni bu dosyada yoktur; eklenirse buraya yazın.)

**Alt klasörlerde kısa CLAUDE.md dosyaları vardır** (klasörün amacı, dosya görevleri, hızlı yanıtlar, kurallar). Basit sorularda tüm kodu okumadan önce ilgili klasörün CLAUDE.md'sine bakın: [src/hesap](src/hesap/CLAUDE.md) · [src/katsayi](src/katsayi/CLAUDE.md) · [src/harita](src/harita/CLAUDE.md) · [src/ui](src/ui/CLAUDE.md) · [src/ai](src/ai/CLAUDE.md) · [netlify](netlify/CLAUDE.md) · [test](test/CLAUDE.md). Yapılacak işler ve fikirler: [GELISTIRME-FIKIRLERI.md](GELISTIRME-FIKIRLERI.md).

## 3. Klasör yapısı

```
index.html                    Vite giriş sayfası
vite.config.js, package.json  Vite + React (JS); `npm test` = test/test.js + test/ai-test.js
netlify.toml                  build, functions dizini, dev ayarı
public/                       logo kare.png / logo kare.ico (header logosu: CSS yan boşluğu kırpar / favicon), fonts/ (Geist, yerel)
src/main.jsx, App.jsx         giriş + durum + sekmeler (Hızlı Tahmin/Detaylı Analiz) + AI sonucunu animasyonla forma yazma
src/hesap/                    HESAP: model.js (saf calc(girdi, katsayilar); tarayıcı ve testler aynı dosyayı kullanır),
                              alanlar.js (bina bilgisi girdilerinin TEK tanımı: form, hesap girdisi, AI şeması/doğrulama, segment paketi, arayüz kuralları)
src/katsayi/                  KATSAYI: katsayilar.js (set/çalışma kopyası kancası, localStorage, JSON içe/dışa aktarma),
                              katsayi-etiketleri.js (yol → [ad, açıklama, rozet, ? etki metni ≤50 kr]), KatsayiPaneli.jsx (sağ kenar paneli),
                              setler/*.json (katsayı setleri; import.meta.glob ile gömülür)
src/harita/                   HESAP HARİTASI: harita.js (düğümler + oklar; kutulardaki sayılar formun GÜNCEL girdisi ve katsayı panelinin GÜNCEL katsayılarıyla `calc`'tan canlı; TEK veri kaynağı), HesapHaritasi.jsx (tam ekran şema; başlıktaki "Hesap haritası" düğmesi)
src/ai/                       AI: ai.js (aiUygula saf, uç çağrıları), AiCubugu.jsx, RobotKontrol.jsx (şekil-çizme robot kontrolü)
src/ui/                       ARAYÜZ: GirdiFormu.jsx, Kartlar.jsx (4 ana kart, aylık tablo, çıktı JSON), Bilgi.jsx + bilgi.js (merkezi "i" rozeti, ≤50 kr), Grafikler.jsx + grafikler.js
                              (4 SVG grafik, saf çizim fonksiyonları + fare ipucu), hareket.js (minimum GSAP), stil.css (tema #025f1d, Geist)
netlify/functions/            robot-sor.js, robot-dogrula.js, ai-doldur.js  (/api/...)
netlify/lib/                  imza.js (HMAC), sekil.js (şekil eşleyici), ai.js (istem+şema+doğrulama), gas.js, depo.js (Blobs/bellek), ortak.js
gas/Kod.js, appsscript.json, README.md  Google Apps Script günlük web uygulaması (kurulumu kullanıcı yapar)
test/test.js, test/ai-test.js hesap/etiket testi; AI+robot+günlük testi (ağ yok, sahte istemci)
```


## 4. Katsayı sistemi (varyasyonlar)

Bir **set** = bir `.json` dosyası:

```json
{ "format": "maliyet-katsayi-seti/2", "ad": "...", "varyasyon": "...", "yer": "...", "donem": "...",
  "yonetmelik": "...", "yazar": "...", "tarih": "YYYY-AA-GG", "aciklama": "...", "katsayilar": { "ref": {...}, "w": {...}, ... } }
```

- Set adı + **yer / dönem / yönetmelik / varyasyon** alanları, aynı katsayıların yere, zamana ve yönetmeliğe göre farklı setlerini ayırt etmek içindir (serbest metin).
- `maliyet-katsayi-seti/1` (eski, `.txt`) dosyalar da içe aktarılır; eksik üst bilgi alanları boş kalır.
- Eksik anahtarlar `varsayilan.json`'dan tamamlanır (yeni katsayı eklenince eski setler bozulmaz).
- **Dosya setleri**: `src/katsayi/setler/*.json`. Derlemede `import.meta.glob` ile pakete gömülür (senkron script'i yok). Salt okunurdur.
- **Yerel setler**: panelden "Yeni varyasyon…" veya "JSON yükle" ile eklenir; tarayıcıda (localStorage) saklanır,
  başka bilgisayara taşınmaz.
- **Kalıcı paylaşım akışı**: panelde ayarla → "JSON indir" → dosyayı `src/katsayi/setler/` klasörüne koy → yeniden derle/yayınla.
- Panelde düzenleme anında hesaba yansır. Çalışma kopyası kaydedilmese de sayfa yenilemede korunur.
- Katsayılar **global tek düz liste**dir; Hızlı Tahmin ve Detaylı Analiz sekmeleri AYNI katsayıları kullanır, sekmeye göre süzme/ayrım yoktur.
- **Sekmeler** (Hızlı Tahmin / Detaylı Analiz; iç adlar `hak`/`pro`, `body.promode`) yalnızca girdi ve görünüm detayı farkıdır: Detaylı Analiz = tüm girdiler, tüm paneller, yoğun. Hızlı Tahmin = detay girdiler (iksa, beton, cephe, iç imalat, ilaveler, GG/KDV) gizli;
  hesap segment ön ayarından (`segment.*.secimler`) ve varsayılanlardan (GG 11, KDV 20, iksa=`ref.iksa`) beslenir.
- Her katsayının rozeti: **? varsayım** (diğer durumlar yalnız kayıt amaçlıdır) (üstüne gelince neyi etkilediği yazar, ≤50 karakter).
- Yeni katsayı eklerken: `model.js` içinde kullan → `src/katsayi/setler/varsayilan.json`'a ekle →
  `src/katsayi/katsayi-etiketleri.js`'e etiket ekle (varsayımsa etki metni ≤50 kr) → `npm test`
  (test, etiketlerin varlığını ve etki uzunluğunu denetler).

**Genel fiyat seviyesini** değiştirmek için `poz.*.fiyat` (birim fiyatlar) ve `kalem.*.miktar` kullanılır; taban ₺/m² kalemlerin toplamıdır (A paketi, 3000 m², 5 kat referansı); ölçek eğrisi `olcek.*`. Katsayı seti yapısı model.js başlığında. Eski (poz öncesi) setler yeni modelle uyumsuzdur: eksik blokları varsayılandan tamamlanır ama `taban/seg/secenek` anahtarları artık kullanılmaz; eski yerel setleri yeniden oluşturun.

## 5. Hesap kuralları (GG/KDV/ödeme/adam-gün)

Arayüzde yalnız: segment ön ayarı, blok sayısı sınırı (alan/400), "±%8 aralık" (toplam×0.92–1.08) ve "~daire = alan/120". Kurallar `model.js` içinde:
- `gg = imalat × GG%`; `kdv = (imalat + gg×0.35) × KDV%` (GG'nin %65'i KDV matrahı dışı); `toplam = imalat + gg + kdv`.
- Nakit akışı **KDV dahil toplam** üzerinden, disiplin (inşaat/mek/elk) imalat payıyla dağıtılır; aylık üretim ∝ aylık işçi profili.
- Ödeme: bir sonraki ay üretimin %95'i; kalan %5 teminat → bitişten 1 ay sonra %3, 2 ay sonra %2 (dizi uzunluğu = ay+3).
- Adam-gün = Σ aylık işçi × 24; mek 0,2375 ve elk 0,225 adam-gün/m²; inşaat 1,6875 adam-gün/m².
- Kırılım dinamiktir (kalem grupları toplamı), bkz. §5b/§5d.

## 5c. Model eğrilerinin davranışı (bilinen tuhaflıklar)

Ölçek, kat, blok, süre ve adam-gün eğrileri listesel/tablo mantıklardır ve kalır (bkz. §5d). Teknik ofisin gözden geçirebileceği tuhaflıklar (hepsi katsayıdır, panelden değiştirilir):
- Ölçek `ins ₺/m² = a + b·ln(alan)` (500 – `olcek.tavan` m²); tavandan sonra ₺/m² sabit; 500 m² altı sert prim tablosu.
- Kat eğrisi süreksizdir: 15 katta en düşük, sonra yükselir. Blok etkisi kata ters orantılıdır ve `bina.tavan` (6) blokta durur.
- Süre `a + b·ln(alan)`; kat 1–10 süreyi değiştirmez. Adam-gün m² başına sabittir (alan/fiyat/hızdan bağımsız). Bölge yalnız bedeli çarpar.
- Peyzaj ₺ etiketli olsa da `peyzaj.kur` ile çarpılır.

## 5b. Hesap mantığı kaydı ve belgeleme kuralı (KALICI KURAL)

Her yeni hesap mantığı **dört yerde** belgelenir (yönetici "bu nasıl hesaplandı, nereden geldi" diye sorunca haritayı açıp gösterir; agentic oturumlarda karışıklık olmasın):
1. **`src/hesap/model.js` başlık yorumu** — formül, adım adım (aşağıdaki gibi).
2. **`src/katsayi/katsayi-etiketleri.js`** — her katsayının açıklaması formülü ve birimini yazar (katsayı panelinde görünür); varsayımsa ≤50 kr etki metni.
3. **`src/harita/harita.js` — Hesap haritası**: yeni hesap adımı = yeni düğüm (`kol`, `tur`, `formul`, `ornek`, `girdi` okları). Yeni girdi/katsayı grubu da düğüm olur. Formül model.js ile birebir aynı olmalı; `ornek` artık fonksiyondur (`o => [...]`, o = {g, r, C}): 3 örnek girdinin (`ORNEKLER`) seçilen birinin sayılarını `calc` çıktısından üretir; Harita CANLIDIR: App'in o anki `g`/`r`/katsayılarını prop olarak alır (örnek seçici yok); `ORNEKLER` yalnız dizin/test senaryosudur; `test/test.js` örnek satırlarında NaN olmadığını denetler. Düğümlerde durum/uyum rozeti yoktur (kaldırıldı).
   **Değişkenler tıklanabilir**: `formul`/`ornek` satırlarında değişken adı `{ad}` biçiminde yazılır (ör. `{elkTL}`, `{ref.alan}`); haritada tıklanınca tüm kutularda vurgulanır, kutu seçimiyle birlikte de çalışır. Her `{ad}` için açıklama zorunlu: katsayılar `katsayi-etiketleri.js`'ten, girdi/ara hesaplar `harita.js` → `DEGISKEN` tablosundan (test eksiği yakalar). Ad model.js'teki değişken/katsayı yoludur; düz sözcüklere `{}` konmaz.
4. **Bu bölüm** — mantığın tek satırlık özeti + hangi girdi/katsayıdan beslendiği.

| Mantık | Formül | Girdi (form) → boşsa katsayı |
|---|---|---|
| **İnşaat kırılımı** (`r.insKir`; Σ = inşaat bedeli) | grup = Σ tam kalem·`Fk·Fb·Fn` + Σ opsiyon kalem·`Fku·Fbu`; hepsi `R·Fy·Fh·bölge·eff` ile ölçeklenir; peyzaj `kirilim.peyzaj` grubuna | `kalem.*.grup` (0 Kaba Yapı · 1 Kaba İnce · 2 İnce Yapı · 3 Cephe & Doğrama) · `kirilim.gruplar` |
| **Poz tabanlı taban birim** (`poz`, `kalem`, `secim`, `segment`) | kalem bedeli = poz fiyatı × miktar/m² × (1 + ek poz oranı); `S0` = Σ tam kalem; segment = seçim kombinasyonu + kalite oranı | `poz.*.fiyat/oran` (grup 3) · `kalem.*.miktar/ek` · `secim.*` (alternatif oran/₺) · `segment.*` (ön ayar); **C kalemleri ve kalite oranları varsayımdır** |
| **Dış maliyetler** (`DIS_MALIYET=true`; genel toplama eklenir; KDV/GG yok; nakit akışına girmez) | `kira = kira₺/ay × malik × kira süresi(ay)`; `taşınma = birim₺ × malik` (tek sefer); `genel toplam = toplam + kira + taşınma` | `malik` → `dis.malikM2` (alan ÷ 120, yuvarla) · `kiraAy` → `dis.kiraSureOrani` (inşaat süresi × 0,7, yuvarla) · `kira` → `dis.kiraAylik` (25.000) · `tasinma` → `dis.tasinmaBirim` (30.000) |

- Dış maliyet alanları `alanlar.js`'te `oto: true` (boş = otomatik, `0` yazılırsa gerçekten 0) ve `fiyat: true` (AI kendiliğinden doldurmaz). Her AI sonucunda `AiCubugu.jsx` sabit bir hatırlatma notu ekler: bu alanları kontrol edin.
- Başlıktaki "Toplam" = inşaat toplamı + dış maliyetler; ±%8 aralığı yalnız inşaat kısmına uygulanır (dış maliyetler sabit eklenir); nakit akışı grafiği ve aylık tablo yalnız inşaattır. Dış maliyetler ayrı satırlarda ve "Toplam (dış maliyetler dahil)" olarak görünür.

## 5d. Poz tabanlı model ve girdi grupları (2026-12-10)

**Neden:** taban inşaat birimi (26.389 ₺/m²) tek bir sabit sayıydı; artık bütçe/teknik birim pozların fiyatını güncelleyerek sistemi gerçeğe çeker. Sayılar bugünkü değerlerden **geri hesapla tohumlandı** (`test/tohum.mjs`, tek seferlik): yeni model eski modelden ≤ %0,2 sapar (`test/referans-eski.json`, 331 senaryo; mek/elk/adam-gün/süre birebir).

**Girdi grupları:** 1 Proje bilgisi (form) · 2 Kalite/malzeme seçimi (form; segment ön ayar) · 3 Birim fiyatlar (`poz.*`, `dis.kiraAylik/tasinmaBirim`) · 4 Ticari kurallar (`ggKdvDisi`, `odeme.*`, `dis.kiraSureOrani/malikM2`) · 5 Model katsayıları (`olcek`, `kat`, `bina`, `sure`, `ag`, `prof`… **kilitsiz**; panelde bölüm). Katsayı paneli bu bölümlerle gruplanır (`bolumOf` ← `katsayi-etiketleri.js`).

**Bloklar (`varsayilan.json`):**
- `poz`: `birim` (mutlak ₺), `oranli` (oran × `baz` poz; bütçe baz pozu günceller, bağlılar izler), `ek` (P-03 = yerinde işçilik-makine-fire eki; eski `ilaveCarpan − 1`). Örnek pozlar P-01 beton, P-02 demir, P-03 ek, P-04 hafriyat (gerçek fiyat); P-10…P-44 kalem tutarını taşıyan **taslak** pozlardır (teknik ofis detaylandıracak).
- `kalem`: `{ad, grup, dis (ins|mek|elk), kat (tam|opsiyon|yok), poz, miktar, ek, secim, ov, olcek, otopark, kalite | ilave }`. `tam` kalemler yapı çarpanlarını (Fk·Fb·Fn), `opsiyon` kalemler (iksa, ilaveler, seçim/fiyat farkları) sönümlü `Fku·Fbu`yu alır. `otopark` kalemleri "otopark yok"ta düşer (eski `otp.yokCarpan` kalktı). `kalite` kalemler segmentin kalite oranıyla çarpılır.
- `secim`: alternatif değerleri (oran ya da ₺/m²); form listeleri `alanlar.js`'te (kimlik + etiket), değerler buradan. `segment`: ön ayar = seçim kombinasyonu + kalite (ins/mek/elk) + süre/adam-gün. `kirilim`: grup adları, peyzajın yazıldığı grup.
- Kalkanlar: `taban`, `secenek`, `seg`, `ilaveCarpan`, `fiyat`, `insKir`, `insKirEsle`, `otp.yokCarpan`.

**Listesel/eğri mantıklar kalır** (kat tablosu, blok basamağı, ölçek, nizam, hız, GES çatı, süre, işçi profili): ölçülmüş girdi→çarpan eğrileridir; poz fiyatları referans projede (3000 m², 5 kat, A, İstanbul, otoparklı) geçerlidir, eğriler sapmayı verir. Ayrıntı: plan Bölüm C.

**Bilinçli farklar:** tam sayı yuvarlama yok (kalemler ondalıklı); `Z` (segment seçenek çarpanı) kalktı, etkisi kalite oranına dağıtıldı; segment kalite oranları taban senaryoda eski sonuca kalibre (E ins 0,705 · B 0,867 · A+ 1,186); beton sınıfı eğimi artık beton bedeli × (1 + ek) ile tutarlı (3.736).

## 6. Bilinen eksikler / sıradaki adımlar

1. **Poz katalogu (teknik ofis):** C kalemlerinin tutarları (duvar, sıva, seramik, boya, mekanik/elektrik alt kalemleri…), segment kalite oranları ve P-03 ek oranının (≈ işçilik-makine-fire) bileşenlere bölünmesi teknik ofis/bütçe birimi tarafından belirlenmeli (`MALZEME-KATALOGU.md`). Kira/taşınma yeniden açılırken `dis.*` da teyit ister.
2. Segment ön ayarı tek yerdedir: `segment.*` (seçimler `secim.*` anahtarlarıyla). `alanlar.js` yalnız seçenek listesi/etiketini tutar; değerleri katsayı setinden gelir.
3. Ödeme/vade, GG/KDV kuralları küçük ama gerçek iş kuralı: değiştirirken teknik ofisle teyit edin.

## 7. Geliştirme notları

- `src/hesap/model.js` saf fonksiyon olarak kalır; arayüz React bileşenleri. Katsayı seti formatı geriye uyumlu (`/1` ve `/2` okunur).
- Çalıştırma: `npm install` → `.env` oluştur (§9'daki değişkenler) → `npm run dev`. `vite.config.js` içindeki `yerelApi` eklentisi `/api/*` isteklerini `netlify/functions` işleyicilerine yönlendirir; **Netlify CLI gerekmez**. `.env` değişirse dev sunucusunu yeniden başlatın. Derleme: `npm run build` → `dist/`. Yayında aynı fonksiyonları Netlify çalıştırır.
- Test: `npm test` (Node 18+; ağ ve ücretli çağrı yok).
- Dosya adı ve metinler Türkçe; kod yorumları da Türkçe.
- Bina bilgisi girdisi eklerken/değiştirirken **yalnız `src/hesap/alanlar.js`** güncellenir: form, hesap girdisi ve AI şeması oradan beslenir.
- Grafikler `dangerouslySetInnerHTML` ile basılan SVG metnidir; metin yalnız sayılardan ve `esc`'lenmiş adlardan üretilir. Kullanıcı metnini oraya koymayın.

## 8. Çalışma günlüğü

| Tarih | Ne yapıldı |
|---|---|
| 2026-12-08 | `model.js` yazıldı (GG/KDV, nakit akışı, ödeme, işçi/adam-gün kuralları; `test/test.js`). |
| 2026-12-08 | Yerel proje oluşturuldu: arayüz, sağ kenar katsayı paneli, set/varyasyon yönetimi, TXT içe/dışa aktarma, bu dosya. |
| 2026-12-08 | Örnek sayfa mantığı eklendi: Hak Sahibi/Profesyonel sekmeleri, 4 ana kart (+imalat/GG/KDV/±%8 satırı), blok≤alan/400, daire dışı alan↔bodrum, iksa kilidi, hız uyarısı, paket özelleştirildi göstergesi. |
| 2026-12-08 | Katsayılar global düz liste; set formatı JSON (`maliyet-katsayi-seti/2`: ad, varyasyon, yer, dönem, yönetmelik); `?` rozetlerine ≤50 karakterlik etki metni; `varsayilan.txt` → `varsayilan.json`. |
| 2026-12-08 | unslop tasarımı: #025f1d vurgu + nötr yüzeyler (yalnız açık tema), Geist yazı tipi, logo + favicon, sekme adları Hızlı Tahmin/Detaylı Analiz (sade/yoğun görünüm), minimum GSAP (`js/hareket.js`), grafik renkleri tek vurgu. |
| 2026-12-08 | Örnekteki 4 grafik eklendi (`js/grafikler.js`): nakit akışı, inşaat maliyet kırılımı, aylık işçi sayısı, adam-gün. |
| 2026-12-08 | **React'a geçiş** (Vite + JS): `js/*` → `src/*`, katsayı setleri `import.meta.glob` ile gömülür (`senkronla.js` kalktı), testler ESM; eski ve yeni sürüm ekran görüntüsü + etkileşim (alan/segment/kural/katsayı paneli/yerel set/yenileme) karşılaştırıldı, sonuçlar birebir. Eski sürüm `_eski/`'de. |
| 2026-12-08 | **Dizin yeniden düzeni**: `src/` düz yapıdan `hesap/`, `katsayi/` (setler dahil, kökteki `katsayilar/` buraya taşındı), `ai/`, `ui/` klasörlerine ayrıldı; yalnız taşıma + import yolları, davranış değişmedi. |
| 2026-12-08 | **AI bina bilgisi doldurma**: AI çubuğu (Enter), sunucu tarafı şema+doğrulama (`netlify/functions/ai-doldur.js`, Google Gemini, JSON kipi + şema, model zinciri ve sessiz yedekleme), AI yalnız `alanlar.js` alanlarını seçer (katsayıya dokunamaz), GSAP dolum animasyonu. **Robot kontrolü**: küçük karede istenen şekli çiz (sunucuda eşleşir, tek kullanımlık soru, 20 dk oturum belirteci, oturum/günlük kota). **GAS günlüğü**: `gas/Kod.gs` + token'lı sunucudan sunucuya POST. Testler sahte istemciyle; canlı çağrı yapılmadı. |
| 2026-12-08 | GAS günlüğü: `gas/Kod.gs` → `gas/Kod.js` (git mv), `gas/appsscript.json` eklendi (web uygulaması, ANYONE_ANONYMOUS); `gas/.clasp.json` ve `gas/deploy.ps1` (elle çalıştırılan dağıtım betiği) .gitignore. |
| 2026-12-08 | Model zinciri lite öncelikli yapıldı (3.5-flash-lite → 3.1-flash-lite → 2.5-flash-lite → 3.6-flash), model başına süre 6→4 sn; var olmayan `gemini-3-flash` çıkarıldı; GAS günlüğüne `Kurulum.js` (kurulum) ve console günlükleri eklendi. |
| 2026-12-08 | AI sağlayıcısı Anthropic'ten **Google Gemini**'ye (`@google/genai`) geçti; model zinciri güçlüden güçsüze (`netlify/lib/ai.js` → `VARSAYILAN_MODELLER`, `GEMINI_MODELLER` ile değişir), kota/hata/zaman aşımı/boş-bozuk çıktıda kullanıcıya hissettirmeden sıradaki modele geçilir; GAS_URL/GAS_TOKEN yoksa günlük sessizce atlanır; `_eski/` ve kökteki logo kopyaları silindi. |
| 2026-12-08 | **Dış maliyetler** (GG/KDV'nin altında, Detaylı Analiz): kira yardımı (₺/ay × malik × ay; süre varsayılanı inşaat süresinin %70'i) ve taşınma (₺ × malik, tek sefer). Yeni `dis.*` katsayıları (varsayım), `calc` çıktısında `dis`, kartlarda ayrı satırlar + "dış maliyetler dahil toplam", AI sonrası sabit kontrol hatırlatması. Belgeleme kuralı §5b eklendi. Not: `test/ai-test.js` 5 model bekliyor, zincirde 4 var (önceden de kırıktı). |
| 2026-12-08 | **Hesap haritası** (`src/harita/`): hesap motorunun statik, tam ekran şeması (43 düğüm, 88 ok; girdi → katsayı → hesap adımları → ekran çıktısı), her düğümde formül + referans girdiyle gömülü örnek + eski çıktıyla uyum rozeti (✓ ◐ ? +). Düğüme tıklayınca kaynakları/etkilediği yerler vurgulanır; yakınlaştırma/sığdırma. Başlıkta "Katsayılar"ın yanında düğme. Örnek sayılar `test/test.js` ile hesap çıktısına karşı denetlenir. Belgeleme kuralı §5b dört yere çıktı. |
| 2026-12-09 | **Haritada tıklanabilir değişkenler**: formül/örnek satırlarındaki `{ad}` (140 değişken) tıklanınca her kutuda sarı vurgulanır; değişkeni içeren kutular ve aralarındaki oklar belirgin, diğerleri soluk; kutu zinciriyle birlikte katmanlı solma (zincir dışı ×0,35, değişkensiz ×0,45). Üstte açıklama çubuğu (tür, anlam, kaç kutuda geçtiği, "tanım" bağlantısı). Boşluğa tıklayınca ikisi de temizlenir. `harita.js`: `DEGISKEN` tablosu, `aciklama()`, `KULLANIM`, `TANIM`; test her değişkenin açıklamasını denetler. |
| 2026-12-09 | **Bağımsız geliştirme dönüşü**: proje dış araçtan bağımsız yürütülür; model baştan kuruldu (ölçek eğrisi, kat tablosu, kata bağlı blok basamağı, GES×kat, süre modeli), katsayı depolama anahtarı `maliyet.katsayi.v2`; "Kontrol" kartı ve ✓ ◐ rozetleri kaldırıldı; kendi regresyon referansı. Hesap haritası **statik**: 3 örnek girdi varsayılan katsayı setiyle, formdan/panelden bağımsız. **Kira/taşınma açıldı** (`DIS_MALIYET=true`), ana toplama, ₺/m²'ye ve aralığa dahil; haritada dış maliyet düğümleri görünür. |
| 2026-12-09 | **Durum raporu**: `MALIYET-MODELI-DURUM-RAPORU.html` (proje kökü; sade, yazılım terimsiz): temel inşaat birim bedelinin (ins 26.389 · mek 3.186 · elk 1.819 ₺/m²) kalemlere ayrıştırılıp "ileri hesap"a geçirilmesi önerisi, kanıt düzeyleri (A/B/C), örnek dağılım ve ekiple tartışılacak sorular. Teknik ofis tartışması sonrası plan geliştirilecek; kod değişmedi. |
| 2026-12-09 | **Dinamik inşaat kırılımı**: sabit %48/14/28/10 yerine taban paylar + seçim/ilave/iksa/fiyat farkları `insKirEsle` ile kalemlere dağıtılır (A+ → ince ve cephe payı artar, E → azalır, otopark yok → kaba yapı azalır); toplam değişmez. Yeni katsayı `insKirEsle.*` (varsayım). **Merkezi bilgi rozeti** (`src/ui/bilgi.js` + `Bilgi.jsx`, ≤50 kr; şimdilik yalnız kırılım kartında). Alt klasör CLAUDE.md dosyaları, `GELISTIRME-FIKIRLERI.md` ve "Teknik ofis süreci" bölümü eklendi. |
| 2026-12-09 | **Harita canlı**: örnek seçici ve statik 3 örnek kaldırıldı; `HesapHaritasi` App'ten güncel `g`, `r`, katsayıları ve set adını alır, form ya da katsayı paneli değişince harita sayıları da değişir (üstte set adı/değişiklik sayısı ve sonuç özeti). `ORNEKLER`/`HESAPLI_ORNEKLER` yalnız değişken dizini ve `test.js` senaryosu. |
| 2026-12-10 | **Canlı araç izleri temizlendi**: CLAUDE.md'den köken/eski sistem/kalibrasyon bölümleri, hafızadan canlı araç toplama notu, `Kartlar.jsx` ve `model.js` başlığındaki `hesapla.php` anıları kaldırıldı. |
| 2026-12-10 | **Segment penceresi + panel düzeni**: en ekonomik (E) segment kaldırıldı (Ekonomik+ · Standart · A+ Lüks · **Özel**); formdan herhangi bir seçim değişince segment "Özel"e geçer (taban segment kalite/süre için korunur). Segment ayarları (seçimler, kalite oranları, süre/adam-gün) formda segmentin köşesindeki dişli düğmesiyle açılan pencerede düzenlenir (`SegmentAyarlari.jsx`); katsayı panelinden segment bölümü kalktı. Panel %10 genişledi (458 px), set bloğu kompakt, arama altta (tüm gruplarda), gruplar sekme. |
| 2026-12-10 | **Poz tabanlı (ileri hesap) model**: taban inşaat/mek/elk birimi kalemlerin toplamı; yeni bloklar `poz`, `kalem`, `secim`, `segment`, `kirilim` (`test/tohum.mjs` ile bugünkü değerlerden geri hesapla tohumlandı); `ilaveCarpan` → P-03 ek pozu, `seg.*` çarpanları → seçim kombinasyonu + kalite oranı, `insKir/insKirEsle` → kalem grupları, `otp.yokCarpan` → otopark kalemleri. Eski modelle uyum ≤ %0,2 (331 senaryo; `test/referans-eski.json`). Katsayı paneli bölümlere ayrıldı (birim fiyatlar · kalemler · seçenekler · segmentler · ticari kurallar · model; kilitsiz), form seçimleri kimlikli (`cephe: prekast`), harita ve testler güncellendi, `ai-test.js` yedekleme testi 4 model zincirine uyarlandı. `MALZEME-KATALOGU.md` eklendi. **Teknik ofis onayı bekler:** C kalemleri, kalite oranları, P-03 bölünmesi. |


- **Sırlar** (`.env`, git'e girmez; örnek dosya bilerek yok): `GEMINI_API_KEY`, `GEMINI_MODELLER`, `ROBOT_SIRRI`, `GAS_URL`, `GAS_TOKEN`, `GUNLUK_KOTA`. Yalnız `netlify/functions` okur,
  tarayıcıya gitmez (`VITE_` önekli değişken kullanılmaz). `.env` Netlify'a yüklenmez: değerler Netlify ortam değişkenlerine elle girilir. Sohbete/koda yazılmaz.
- **Model zinciri**: kotası olan modeller **lite öncelikli** denenir (görev basit, şemalı alan doldurma; güçlü modeller 503/yavaşlık ve düşük kota sorunu çıkardı): gemini-3.5-flash-lite → 3.1-flash-lite → 2.5-flash-lite → 3.6-flash (son yedek) (kotası 0 olan Neon/Carbon/Argon/3.1 Pro/2 Flash/2 Flash Lite listede yok). Model başına 4 sn, toplam 9 sn bütçe (Netlify eşzamanlı fonksiyon süresi). Şema 400 ile reddedilirse aynı model şemasız bir kez denenir. Hepsi başarısızsa tek genel hata; hangi modelin yanıtladığı/denendiği yalnız günlükte (`model`, `denemeler`). Kimlikler web aramasıyla doğrulandı: `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen` (üçüncü taraf kaynak); `gemini-3-flash` API listesinde YOK (404; zincirden çıkarıldı, `gemini-3-flash-preview` ve `gemini-3.7-flash` var ama kotaları bilinmiyor); `gemini-2.5-flash-lite` listede var — yanlışsa 404 ile sessizce atlanır. Serbest katmanda güçlü modellerin günlük sınırı düşük (~20/gün); Lite modeller ~500/gün.
- **AI sınırı**: şema ve sistem istemi sunucuda; AI yalnız bina bilgisi alanlarını seçer; katsayı, fiyat, tutar üretmez; çıktı `aiDogrula` ile sunucuda ve `aiUygula` ile istemcide doğrulanır (bilinmeyen anahtar atılır, sayı aralığa sıkıştırılır). AI tahminleri de varsayımdır.
- **Kötüye kullanım**: AI ucu robot kontrolünden geçmiş oturum belirteci ister. Robot kontrolü **orta düzey caydırıcıdır** (kararlı biri çizimi betikleyebilir); asıl fatura sigortası: oturum başına 30 çağrı, günlük toplam `GUNLUK_KOTA`, 500 karakter prompt, küçük `max_tokens`. Netlify'da çağrı sayaçları Netlify Blobs'ta tutulur.
- **Günlük** (GAS_URL/GAS_TOKEN tanımlı değilse hiç yapılmaz, hata vermez): prompt, doldurulan alanlar, yanıtlayan model ve denemeler, jeton, süre, durum, oturum kimliği, tuzlu IP özeti (ham IP yok) → GAS web uygulaması → E-Tablo. Kullanıcılar bunun kaydedildiğini AI çubuğunun altındaki notla görür. Kurulum: `gas/README.md` (kullanıcı yapar; Google'a yazma izni ayrıca gerekir).
- **Herkese açık olan**: yayınlanınca katsayı setleri ve hesap mantığı herkese açık JS olur; gizli kalması gereken veri bu pakete konmamalı.
