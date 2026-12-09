# MaliyetHesaplayici — proje özeti ve çalışma günlüğü

Bu dosya, projeye giren her kişi/asistan (Claude, VS Code asistanları vb.) için tek doğruluk kaynağıdır.
Değişiklik yaptıktan sonra **en alttaki "Çalışma günlüğü"ne** bir satır ekleyin.

## 1. Amaç

Kentsel dönüşüm (konut) projeleri için m² bazlı **inşaat maliyeti, süre, nakit akışı, işçi ve adam-gün** hesaplayan aracın
ekip içi kullanıma uygun yeniden yapımı (Vite + React, Netlify'da yayın). Teknik ofis **katsayılarla oynayıp** sonuçları görebilmeli; farklı kişiler
farklı katsayı setleri (varyasyonlar) kullanabilmeli.

Köken: RETACON'un yayındaki "Kentsel Dönüşüm Maliyet & İş Programı Hesaplama" aracı (`retacon.com.tr/insaatmaliyet/`).
Orijinalde hesap sunucu tarafında `hesapla.php` içindeydi; **bu dosya kayboldu** (hosting hesabına erişim yok).
Bu proje onun yerine geçen yeniden yapımdır. **Netlify'da yayınlanır** (sırlar yalnızca sunucu fonksiyonlarında; bkz. §9). İlk sürüm düz script + `file://` idi; artık derleme adımı var.

## 2. Durum (2026-12-08)

- ✅ Hesap çekirdeği çalışıyor (`src/hesap/model.js`), varsayılan girdide eski örneği veriyor (`npm test`).
- ✅ React'a taşındı (Vite + JS); görünüm/sonuçlar eski sürümle birebir doğrulandı.
- ✅ AI destekli bina bilgisi doldurma + robot (şekil çizme) kontrolü + GAS günlüğü kodu yazıldı ve sahte istemciyle uçtan uca test edildi. **Canlı Gemini/GAS/Netlify çağrısı henüz yapılmadı** (kurulum §9).
- ✅ Katsayı paneli (sağ kenar), set/varyasyon yönetimi, JSON içe/dışa aktarma çalışıyor.
- ⚠️ **Girdi hassasiyetleri (kat, bölge, segment, ağırlıklar…) VARSAYIMDIR.** Orijinal katsayılar yok; yalnızca
  varsayılan girdide eski sonuca kalibredir. Kendi eski proje sonuçlarınızla ayarlanmalıdır (bkz. §6).
- ⏳ Henüz yok: gerçek eski sonuçlarla kalibrasyon, çoklu kullanıcı/paylaşım altyapısı, canlı yayın doğrulaması.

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
src/harita/                   HESAP HARİTASI: harita.js (düğümler + oklar + statik örnek sayılar; TEK veri kaynağı), HesapHaritasi.jsx (tam ekran şema; başlıktaki "Hesap haritası" düğmesi)
src/ai/                       AI: ai.js (aiUygula saf, uç çağrıları), AiCubugu.jsx, RobotKontrol.jsx (şekil-çizme robot kontrolü)
src/ui/                       ARAYÜZ: GirdiFormu.jsx, Kartlar.jsx (4 ana kart, kontrol, aylık tablo, çıktı JSON), Grafikler.jsx + grafikler.js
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
  hesap segment paketinden (`PRESET`, `app.js`) ve varsayılanlardan (GG 11, KDV 20, iksa=`ref.iksa`) beslenir.
- Her katsayının rozeti: **✓ doğrulanmış**, **◐ kalibre**, **? varsayım** (üstüne gelince neyi etkilediği yazar, ≤50 karakter).
- Yeni katsayı eklerken: `model.js` içinde kullan → `src/katsayi/setler/varsayilan.json`'a ekle →
  `src/katsayi/katsayi-etiketleri.js`'e etiket ekle (varsayımsa etki metni ≤50 kr) → `npm test`
  (test, etiketlerin varlığını ve etki uzunluğunu denetler).

**Genel fiyat seviyesini** değiştirmek için `ref.imalat` (referans girdideki toplam imalat ₺) ölçeklenir.
`mekM2`/`elkM2` değişirse toplam sabit kalır, yalnız inşaat/mek/elk dağılımı kayar (referansta toplam `ref.imalat`'a sabitlenir).

## 5. Eski sistemden doğrulanan bilgiler

Kaynaklar: kayıtlı örnek sayfa (`Kentsel_Dönüşüm_Maliyet_…_örnek.htm`) ve bir `hesapla.php` JSON çıktısı (`ver: "v2-aplus23200"`).

**Mimari**: arayüz girdileri `POST hesapla.php` ile gönderir, JSON alır, yalnızca çizer. JS tarafında sadece segment
preset'leri, blok sayısı sınırı (alan/400), "±%8 aralık" (toplam×0.92–1.08) ve "~daire = alan/120" vardı.

**Birebir doğrulanan kurallar** (JSON'dan yeniden üretildi, hata < 1e-9) — `model.js` içinde:
- `gg = imalat × GG%`; `kdv = (imalat + gg×0.35) × KDV%` (GG'nin %65'i KDV matrahı dışı); `toplam = imalat + gg + kdv`.
- Nakit akışı **KDV dahil toplam** üzerinden, disiplin (inşaat/mek/elk) imalat payıyla dağıtılır; aylık üretim ∝ aylık işçi profili.
- Ödeme: bir sonraki ay üretimin %95'i; kalan %5 teminat → bitişten 1 ay sonra %3, 2 ay sonra %2 (dizi uzunluğu = ay+3).
- Adam-gün = Σ aylık işçi × 24; mek 0,2375 ve elk 0,225 adam-gün/m²; inşaat 1,6875 adam-gün/m² (örnek sayfa, 1500 m²).
- İnşaat kırılımı sabit oran: kaba %48 · kaba-ince %14 · ince %28 · cephe-doğrama %10.
- Mekanik 3.231,24 ₺/m², elektrik 1.845,05 ₺/m² (1500 m² örneğinde); örnek sayfa ve JSON'da aynı çıktılar.

**Referans çıktı** (varsayılan girdi: 1500 m², 5 kat, 1 blok, kat yük. 2,90, İstanbul, Standart, 1 bitişik, otopark var, normal hız, mini kazık, C30, GG %11, KDV %20):
toplam 62.925.017 ₺ · imalat 47.753.675 ₺ · GG 5.252.904 ₺ · KDV 9.918.438 ₺ · 41.950 ₺/m² · 13 ay · 3.225 adam-gün · ~10 işçi/gün.

**Çözülemeyenler**: JSON'daki `kur` (51,034303) değeri; fiyatların kura endeksli olup olmadığı bilinmiyor
(modelde `kur` kullanılmıyor, çıktıda `null`). `ver` etiketindeki "aplus23200" anlamı belirsiz.
Örnek sayfa ile JSON'un girdileri aynı değil (JSON girdileri bilinmiyor): imalat oranı 0,9791, inşaat adam-günü oranı 0,964.

## 5b. Hesap mantığı kaydı ve belgeleme kuralı (KALICI KURAL)

Her yeni hesap mantığı **dört yerde** belgelenir (yönetici "bu nasıl hesaplandı, nereden geldi" diye sorunca haritayı açıp gösterir; agentic oturumlarda karışıklık olmasın):
1. **`src/hesap/model.js` başlık yorumu** — formül, adım adım (aşağıdaki gibi).
2. **`src/katsayi/katsayi-etiketleri.js`** — her katsayının açıklaması formülü ve birimini yazar (katsayı panelinde görünür); varsayımsa ≤50 kr etki metni.
3. **`src/harita/harita.js` — Hesap haritası**: yeni hesap adımı = yeni düğüm (`kol`, `tur`, `durum`, `formul`, `ornek`, `girdi` okları). Yeni girdi/katsayı grubu da düğüm olur. Formül model.js ile birebir aynı olmalı; `ornek` referans girdi + varsayılan setle gömülür. `sayi: { deger, al }` verilen düğümleri `test/test.js` hesap çıktısıyla karşılaştırır; verilmeyenler model/katsayı değişince **elle** güncellenir. Düğüm `durum`u: ✓ eski çıktıdan doğrulanmış · ◐ kalibre · ? varsayım · + eski sistemde yok.
   **Değişkenler tıklanabilir**: `formul`/`ornek` satırlarında değişken adı `{ad}` biçiminde yazılır (ör. `{elkTL}`, `{ref.alan}`); haritada tıklanınca tüm kutularda vurgulanır, kutu seçimiyle birlikte de çalışır. Her `{ad}` için açıklama zorunlu: katsayılar `katsayi-etiketleri.js`'ten, girdi/ara hesaplar `harita.js` → `DEGISKEN` tablosundan (test eksiği yakalar). Ad model.js'teki değişken/katsayı yoludur; düz sözcüklere `{}` konmaz.
4. **Bu bölüm** — mantığın tek satırlık özeti + hangi girdi/katsayıdan beslendiği.

| Mantık | Formül | Girdi (form) → boşsa katsayı |
|---|---|---|
| **Dış maliyetler** (inşaat toplamı dışında; KDV/GG yok; nakit akışına girmez) | `kira = kira₺/ay × malik × kira süresi(ay)`; `taşınma = birim₺ × malik` (tek sefer); `genel toplam = toplam + kira + taşınma` | `malik` → `dis.malikM2` (alan ÷ 120, yuvarla) · `kiraAy` → `dis.kiraSureOrani` (inşaat süresi × 0,7, yuvarla) · `kira` → `dis.kiraAylik` (25.000) · `tasinma` → `dis.tasinmaBirim` (30.000) |

- Dış maliyet alanları `alanlar.js`'te `oto: true` (boş = otomatik, `0` yazılırsa gerçekten 0) ve `fiyat: true` (AI kendiliğinden doldurmaz). Her AI sonucunda `AiCubugu.jsx` sabit bir hatırlatma notu ekler: bu alanları kontrol edin.
- Başlıktaki "Toplam (KDV dahil)", ±%8 aralığı, nakit akışı ve kontrol kartı **yalnız inşaat** üzerindedir; dış maliyetler ayrı satırlarda ve "Dış maliyetler dahil toplam"da görünür.

## 6. Bilinen eksikler / sıradaki adımlar

1. **Kalibrasyon**: elde farklı girdilerle alınmış gerçek eski sonuçlar (kat/alan/segment/bölge değişimleri) toplanıp
   `w.*`, `katSabit/katYayilan`, `nizam.*`, `hiz.*`, `sure.*`, `nondaireCarpan` ayarlanmalı.
   (Eski sitenin canlı sürümü hâlâ çalışıyorsa, farklı girdilerle sorgulayıp sonuç tablosu çıkarmak en hızlı yol.)
2. `hesapla.php`'yi kurtarma girişimi (hosting yedekleri / sağlayıcı desteği) sürüyorsa bulunursa, **katsayılar oradan alınmalı**
   ve bu modelin varsayımları onunla değiştirilmeli.
3. Segment preset'leri (`src/hesap/alanlar.js` → `PRESET`) arayüzde sabit; katsayı setine taşınabilir.
4. Ödeme/vade, GG/KDV kuralları küçük ama gerçek iş kuralı: değiştirirken teknik ofisle teyit edin.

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
| 2026-12-08 | Eski örnek sayfa ve JSON incelendi; hesapların sunucu tarafında (hesapla.php) olduğu, Apps Script'in kullanım/lead logu için kullanıldığı belirlendi. |
| 2026-12-08 | JSON'dan GG/KDV/nakit akışı/ödeme/işçi kuralları çıkarıldı ve doğrulandı; örnek sayfa SVG'lerinden aylık profiller çıkarıldı. |
| 2026-12-08 | `model.js` yazıldı; varsayılan girdide örnek sayfayla birebir uyum sağlandı (`test/test.js`). |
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

## 9. Yayın, sırlar ve AI güvenliği

- **Sırlar** (`.env`, git'e girmez; örnek dosya bilerek yok): `GEMINI_API_KEY`, `GEMINI_MODELLER`, `ROBOT_SIRRI`, `GAS_URL`, `GAS_TOKEN`, `GUNLUK_KOTA`. Yalnız `netlify/functions` okur,
  tarayıcıya gitmez (`VITE_` önekli değişken kullanılmaz). `.env` Netlify'a yüklenmez: değerler Netlify ortam değişkenlerine elle girilir. Sohbete/koda yazılmaz.
- **Model zinciri**: kotası olan modeller **lite öncelikli** denenir (görev basit, şemalı alan doldurma; güçlü modeller 503/yavaşlık ve düşük kota sorunu çıkardı): gemini-3.5-flash-lite → 3.1-flash-lite → 2.5-flash-lite → 3.6-flash (son yedek) (kotası 0 olan Neon/Carbon/Argon/3.1 Pro/2 Flash/2 Flash Lite listede yok). Model başına 4 sn, toplam 9 sn bütçe (Netlify eşzamanlı fonksiyon süresi). Şema 400 ile reddedilirse aynı model şemasız bir kez denenir. Hepsi başarısızsa tek genel hata; hangi modelin yanıtladığı/denendiği yalnız günlükte (`model`, `denemeler`). Kimlikler web aramasıyla doğrulandı: `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen` (üçüncü taraf kaynak); `gemini-3-flash` API listesinde YOK (404; zincirden çıkarıldı, `gemini-3-flash-preview` ve `gemini-3.7-flash` var ama kotaları bilinmiyor); `gemini-2.5-flash-lite` listede var — yanlışsa 404 ile sessizce atlanır. Serbest katmanda güçlü modellerin günlük sınırı düşük (~20/gün); Lite modeller ~500/gün.
- **AI sınırı**: şema ve sistem istemi sunucuda; AI yalnız bina bilgisi alanlarını seçer; katsayı, fiyat, tutar üretmez; çıktı `aiDogrula` ile sunucuda ve `aiUygula` ile istemcide doğrulanır (bilinmeyen anahtar atılır, sayı aralığa sıkıştırılır). AI tahminleri de varsayımdır.
- **Kötüye kullanım**: AI ucu robot kontrolünden geçmiş oturum belirteci ister. Robot kontrolü **orta düzey caydırıcıdır** (kararlı biri çizimi betikleyebilir); asıl fatura sigortası: oturum başına 30 çağrı, günlük toplam `GUNLUK_KOTA`, 500 karakter prompt, küçük `max_tokens`. Netlify'da çağrı sayaçları Netlify Blobs'ta tutulur.
- **Günlük** (GAS_URL/GAS_TOKEN tanımlı değilse hiç yapılmaz, hata vermez): prompt, doldurulan alanlar, yanıtlayan model ve denemeler, jeton, süre, durum, oturum kimliği, tuzlu IP özeti (ham IP yok) → GAS web uygulaması → E-Tablo. Kullanıcılar bunun kaydedildiğini AI çubuğunun altındaki notla görür. Kurulum: `gas/README.md` (kullanıcı yapar; Google'a yazma izni ayrıca gerekir).
- **Herkese açık olan**: yayınlanınca katsayı setleri ve hesap mantığı herkese açık JS olur; gizli kalması gereken veri bu pakete konmamalı.
