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

## 2. Durum (2026-12-09)

- ✅ Hesap çekirdeği Faz 1'de yeniden kuruldu (`src/hesap/model.js`). **Eski sistemle/canlı araçla uyum artık hedef değil: yapı bağımsız geliştirilir.** Faz 0/1 ölçüm çalışması yalnız tarihçedir (§5c, `test/kalibrasyon/`). `npm test`: taban regresyonu, tutarlılık, dış maliyet, harita, etiketler.
- ✅ React'a taşındı (Vite + JS); görünüm/sonuçlar eski sürümle birebir doğrulandı.
- ✅ AI destekli bina bilgisi doldurma + robot (şekil çizme) kontrolü + GAS günlüğü kodu yazıldı ve sahte istemciyle uçtan uca test edildi. **Canlı Gemini/GAS/Netlify çağrısı henüz yapılmadı** (kurulum §9).
- ✅ Katsayı paneli (sağ kenar), set/varyasyon yönetimi, JSON içe/dışa aktarma çalışıyor.
- ✅ Katsayı panelinde yalnız "?" (varsayım) rozeti kalır; eski-sistem rozetleri (✓ ◐) ve haritadaki durum rozetleri/"kontrol" kartı kaldırıldı.
- ✅ **Kira yardımı ve taşınma AÇIK** (`DIS_MALIYET = true`, `model.js`): genel toplama eklenir (`r.dis.genel = toplam + kira + taşınma`; KDV/GG uygulanmaz). Ekrandaki ana "Toplam", ₺/m² ve ±%8 aralığı dış maliyet dahildir; GG/KDV, adam-gün ve nakit akışı yalnız inşaat üzerindedir. Bayrağı `false` yapmak hepsini gizler.
- ✅ **İnşaat kırılımı dinamik** (`insKir` taban payı + `insKirEsle` farkları; toplam değişmez) ve kartlarda **merkezi bilgi rozeti** (`src/ui/bilgi.js`, ≤50 kr; şimdilik yalnız kırılım kartında).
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
  hesap segment paketinden (`PRESET`, `app.js`) ve varsayılanlardan (GG 11, KDV 20, iksa=`ref.iksa`) beslenir.
- Her katsayının rozeti: **✓ doğrulanmış**, **◐ kalibre**, **? varsayım** (üstüne gelince neyi etkilediği yazar, ≤50 karakter).
- Yeni katsayı eklerken: `model.js` içinde kullan → `src/katsayi/setler/varsayilan.json`'a ekle →
  `src/katsayi/katsayi-etiketleri.js`'e etiket ekle (varsayımsa etki metni ≤50 kr) → `npm test`
  (test, etiketlerin varlığını ve etki uzunluğunu denetler).

**Genel fiyat seviyesini** değiştirmek için `taban.ins`, `taban.mek`, `taban.elk` (taban ₺/m²; A paketi, 3000 m², 5 kat) ölçeklenir; ölçek eğrisi `olcek.*`. Katsayı seti yapısı model.js başlığında. Eski (Faz 0 öncesi) setler ve tarayıcıdaki eski çalışma kopyaları yeni modelle uyumsuzdur: localStorage anahtarı `maliyet.katsayi.v2`ye yükseltildi, eski yerel setler/çalışma kopyası görünmez (JSON dışa aktarılmışsa kullanılamaz).

## 5. Eski sistemden doğrulanan bilgiler

Kaynaklar: kayıtlı örnek sayfa (`Kentsel_Dönüşüm_Maliyet_…_örnek.htm`) ve bir `hesapla.php` JSON çıktısı (`ver: "v2-aplus23200"`).

**Mimari**: arayüz girdileri `POST hesapla.php` ile gönderir, JSON alır, yalnızca çizer. JS tarafında sadece segment
preset'leri, blok sayısı sınırı (alan/400), "±%8 aralık" (toplam×0.92–1.08) ve "~daire = alan/120" vardı.

**Birebir doğrulanan kurallar** (JSON'dan yeniden üretildi, hata < 1e-9) — `model.js` içinde:
- `gg = imalat × GG%`; `kdv = (imalat + gg×0.35) × KDV%` (GG'nin %65'i KDV matrahı dışı); `toplam = imalat + gg + kdv`.
- Nakit akışı **KDV dahil toplam** üzerinden, disiplin (inşaat/mek/elk) imalat payıyla dağıtılır; aylık üretim ∝ aylık işçi profili.
- Ödeme: bir sonraki ay üretimin %95'i; kalan %5 teminat → bitişten 1 ay sonra %3, 2 ay sonra %2 (dizi uzunluğu = ay+3).
- Adam-gün = Σ aylık işçi × 24; mek 0,2375 ve elk 0,225 adam-gün/m²; inşaat 1,6875 adam-gün/m² (örnek sayfa, 1500 m²).
- İnşaat kırılımı eski/canlı araçta sabit oran: kaba %48 · kaba-ince %14 · ince %28 · cephe-doğrama %10 (bizde artık yalnız taban nokta payıdır; kırılım dinamiktir, bkz. §5b).
- Mekanik 3.231,24 ₺/m², elektrik 1.845,05 ₺/m² (1500 m² örneğinde); örnek sayfa ve JSON'da aynı çıktılar.

**Eski referans çıktı** (eski örnek sayfa; artık canlı araç tabanı kullanılıyor, bkz. §5c) (girdi: 1500 m², 5 kat, 1 blok, kat yük. 2,90, İstanbul, Standart, 1 bitişik, otopark var, normal hız, mini kazık, C30, GG %11, KDV %20):
toplam 62.925.017 ₺ · imalat 47.753.675 ₺ · GG 5.252.904 ₺ · KDV 9.918.438 ₺ · 41.950 ₺/m² · 13 ay · 3.225 adam-gün · ~10 işçi/gün.

**Çözülemeyenler**: JSON'daki `kur` (51,034303) değeri; fiyatların kura endeksli olup olmadığı bilinmiyor
(modelde `kur` kullanılmıyor, çıktıda `null`). `ver` etiketindeki "aplus23200" anlamı belirsiz.
Örnek sayfa ile JSON'un girdileri aynı değil (JSON girdileri bilinmiyor): imalat oranı 0,9791, inşaat adam-günü oranı 0,964.

## 5c. Canlı araçtan kalibrasyon (Faz 0 + Faz 1) ve absürt bulgular

Kaynak: canlı sitenin headless Chrome ile toplanan 431 senaryosu (`test/kalibrasyon/faz0/`: `topla.js`, `canli-veri.json`, `dogrulama.json` (kullanıcının 22 örneği), `harita-canli.json`, `RAPOR.md`).
Taban: **3000 m², 5 kat, 1 blok, kat yük. 2,9, İstanbul, A paketi, 1 bitişik, otopark var, normal hız** → toplam 124.105.382 ₺ · 16 ay · 6.450 adam-gün.
Faz 1: `test/kalibrasyon/faz1/` (`baslangic.mjs` ilk katsayı tohumu — sonradan elle ince ayar yapıldı, **yeniden çalıştırmayın**; `degerlendir.mjs` ölçüm; `kotu.mjs`).
Ana bulgular (model bunları aynen taklit eder): girdiler çoğunlukla ayrılabilir çarpanlar; ölçek `ins ₺/m² = a + b·ln(alan)` (500–18.274 m²); 500 m² altı sert tablo; kat eğrisi süreksiz; blok etkisi kata ters orantılı ve 6'da durur; süre `a + b·ln(alan)` (kat 1–10 etkisiz); adam-gün m² başına sabit (alan/fiyat/hızdan bağımsız); bölge yalnız bedeli çarpar; peyzaj kurla çarpılır.
**Absürt (canlı araçta var, bizde taklit edildi, bilinçli):** 18.274 m² üstü ₺/m² sabit (tavan) · 500 m² altı sert prim · kat eğrisi 15'te en düşük, sonra yükselir · blok 6'dan sonra etkisiz · kat 1–10 süreyi değiştirmez · peyzaj ₺ etiketli ama `kur` (51,08) ile çarpılır · segment çarpanları gizli ve seçenek birimlerini ölçekler · adam-gün alandan bağımsız m² başına · 150.000 m² tek blok izin veriliyor.
Bilinen sapmalar: süre ±1–2 ay (yuvarlama sınırları), adam-gün bazı kombinasyonlarda ~%3, çok küçük alan ve uç değerler ölçülmedi.

## 5b. Hesap mantığı kaydı ve belgeleme kuralı (KALICI KURAL)

Her yeni hesap mantığı **dört yerde** belgelenir (yönetici "bu nasıl hesaplandı, nereden geldi" diye sorunca haritayı açıp gösterir; agentic oturumlarda karışıklık olmasın):
1. **`src/hesap/model.js` başlık yorumu** — formül, adım adım (aşağıdaki gibi).
2. **`src/katsayi/katsayi-etiketleri.js`** — her katsayının açıklaması formülü ve birimini yazar (katsayı panelinde görünür); varsayımsa ≤50 kr etki metni.
3. **`src/harita/harita.js` — Hesap haritası**: yeni hesap adımı = yeni düğüm (`kol`, `tur`, `formul`, `ornek`, `girdi` okları). Yeni girdi/katsayı grubu da düğüm olur. Formül model.js ile birebir aynı olmalı; `ornek` artık fonksiyondur (`o => [...]`, o = {g, r, C}): 3 örnek girdinin (`ORNEKLER`) seçilen birinin sayılarını `calc` çıktısından üretir; Harita CANLIDIR: App'in o anki `g`/`r`/katsayılarını prop olarak alır (örnek seçici yok); `ORNEKLER` yalnız dizin/test senaryosudur; `test/test.js` örnek satırlarında NaN olmadığını denetler. Düğümlerde durum/uyum rozeti yoktur (kaldırıldı).
   **Değişkenler tıklanabilir**: `formul`/`ornek` satırlarında değişken adı `{ad}` biçiminde yazılır (ör. `{elkTL}`, `{ref.alan}`); haritada tıklanınca tüm kutularda vurgulanır, kutu seçimiyle birlikte de çalışır. Her `{ad}` için açıklama zorunlu: katsayılar `katsayi-etiketleri.js`'ten, girdi/ara hesaplar `harita.js` → `DEGISKEN` tablosundan (test eksiği yakalar). Ad model.js'teki değişken/katsayı yoludur; düz sözcüklere `{}` konmaz.
4. **Bu bölüm** — mantığın tek satırlık özeti + hangi girdi/katsayıdan beslendiği.

| Mantık | Formül | Girdi (form) → boşsa katsayı |
|---|---|---|
| **İnşaat kırılımı** (`r.insKir`; toplam değişmez, yalnız dağılım) | `taban = yapı + Fku·Fbu·ilaveCarpan·ref.iksa` → `insKir` paylarıyla 4 kaleme; seçenek/ilave/iksa/fiyat farkları `insKirEsle[girdi]` ile ilgili kaleme eklenir; hepsi `R·Fy·Fh·bölge·eff` ile ölçeklenir; peyzaj `insKirEsle.peyzaj` kalemine | `insKir` = taban payları (0,48/0,14/0,28/0,10) · `insKirEsle` = girdi → kalem (0 Kaba Yapı · 1 Kaba İnce · 2 İnce Yapı · 3 Cephe & Doğrama; **varsayım**, teknik ofis teyidi bekler) |
| **Dış maliyetler** (`DIS_MALIYET=true`; genel toplama eklenir; KDV/GG yok; nakit akışına girmez) | `kira = kira₺/ay × malik × kira süresi(ay)`; `taşınma = birim₺ × malik` (tek sefer); `genel toplam = toplam + kira + taşınma` | `malik` → `dis.malikM2` (alan ÷ 120, yuvarla) · `kiraAy` → `dis.kiraSureOrani` (inşaat süresi × 0,7, yuvarla) · `kira` → `dis.kiraAylik` (25.000) · `tasinma` → `dis.tasinmaBirim` (30.000) |

- Dış maliyet alanları `alanlar.js`'te `oto: true` (boş = otomatik, `0` yazılırsa gerçekten 0) ve `fiyat: true` (AI kendiliğinden doldurmaz). Her AI sonucunda `AiCubugu.jsx` sabit bir hatırlatma notu ekler: bu alanları kontrol edin.
- Başlıktaki "Toplam" = inşaat toplamı + dış maliyetler; ±%8 aralığı yalnız inşaat kısmına uygulanır (dış maliyetler sabit eklenir); nakit akışı grafiği ve aylık tablo yalnız inşaattır. Dış maliyetler ayrı satırlarda ve "Toplam (dış maliyetler dahil)" olarak görünür.

## 6. Bilinen eksikler / sıradaki adımlar

1. **Kalibrasyon (Faz 1 yapıldı)**: kalan: çok küçük alan, bölge çarpanlarının ayrı doğrulaması, süre yuvarlama sınırları; kira/taşınma yeniden açılırken `dis.*` katsayıları teknik ofisle belirlenmeli. Canlı site değişirse `node test/kalibrasyon/faz0/topla.js <profil> dogrula` ile kontrol edin.
2. `hesapla.php`'yi kurtarma girişimi (hosting yedekleri / sağlayıcı desteği) sürüyorsa bulunursa, **katsayılar oradan alınmalı**
   ve bu modelin varsayımları onunla değiştirilmeli.
3. Segment preset'leri (`src/hesap/alanlar.js` → `PRESET`) arayüzde sabit; katsayı setinde `seg.*.paket` bunların kopyasıdır (adam-gün farkı için) — PRESET değişirse ikisi birlikte güncellenmeli.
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
| 2026-12-09 | **Faz 0 (kalibrasyon verisi)**: `ornek/ornek1..22.htm` (kullanıcının kaydettiği canlı site sayfaları) ve canlı siteden headless Chrome ile toplanan 300 senaryo (`test/kalibrasyon/faz0/`: `topla.js`, `canli-veri.json`, `analiz.js`, `desen.js`, `RAPOR.md`). 22 kayıtlı sayfa canlıdan 22/22 birebir yeniden üretildi. Desenler: ölçek log-doğrusal+tavan, kat/blok tabloları, peyzaj=(arsa−taban)×peyzaj×kur, seçenek birim etkileri. **Model henüz değişmedi** (mevcut model rastgele sette ort. %7,7 sapıyor); sıradaki faz: model/katsayı revizyonu. |
| 2026-12-09 | **Faz 1 (model yeniden kuruldu)**: `model.js` baştan yazıldı (ölçek eğrisi, kat tablosu, kata bağlı blok basamağı, segment/seçenek birimleri, GES×kat, süre modeli, adam-gün m² başına), `varsayilan.json` canlı araca göre yeniden üretildi (sürüm `v4-canli-faz1`), etiketler yenilendi, `test/test.js` yeniden yazıldı (taban canlıyla uyum + eşikler). Doğrulama (60 rastgele): toplam %0,43 · süre ±2 ay · adam-gün %0,85. **Kira/taşınma `DIS_MALIYET=false` ile kapatıldı.** Form varsayılan alanı 3000 m². **Hesap haritası yeniden yazıldı**: 3 örnek girdi (Taban / Büyük çok bloklu / Lüks-iksa-daire dışı) için sayılar seçili örnekten canlı hesaplanır, canlı araç sonucu ile karşılaştırma başlıkta; `harita-canli.json` canlı sitede çalıştırılarak alındı. Katsayı depolama anahtarı `maliyet.katsayi.v2`. Not: `test/ai-test.js` 5 model bekliyor, zincirde 4 var (önceden de kırıktı). |
| 2026-12-09 | **Bağımsız geliştirme dönüşü**: eski sistem/canlı araçla uyum kontrolleri kaldırıldı ("Kontrol" kartı, haritadaki canlı karşılaştırma ve ✓ ◐ + durum rozetleri, panelde ✓ ◐ rozetleri, `test.js` canlı karşılaştırmaları; yerine kendi regresyon referansı). Hesap haritası **statik**: 3 örnek girdi varsayılan katsayı setiyle, formdan/panelden bağımsız. **Kira/taşınma açıldı** (`DIS_MALIYET=true`), ana toplama, ₺/m²'ye ve aralığa dahil; haritada dış maliyet düğümleri görünür. |
| 2026-12-09 | **Durum raporu**: `MALIYET-MODELI-DURUM-RAPORU.html` (proje kökü; sade, yazılım terimsiz): temel inşaat birim bedelinin (ins 26.389 · mek 3.186 · elk 1.819 ₺/m²) kalemlere ayrıştırılıp "ileri hesap"a geçirilmesi önerisi, kanıt düzeyleri (A/B/C), örnek dağılım ve ekiple tartışılacak sorular. Teknik ofis tartışması sonrası plan geliştirilecek; kod değişmedi. |
| 2026-12-09 | **Dinamik inşaat kırılımı**: sabit %48/14/28/10 (canlı araçta 409 senaryoda sabitti, bilinçli taklitti) yerine taban paylar + seçim/ilave/iksa/fiyat farkları `insKirEsle` ile kalemlere dağıtılır (A+ → ince ve cephe payı artar, E → azalır, otopark yok → kaba yapı azalır); toplam değişmez. Yeni katsayı `insKirEsle.*` (varsayım). **Merkezi bilgi rozeti** (`src/ui/bilgi.js` + `Bilgi.jsx`, ≤50 kr; şimdilik yalnız kırılım kartında). Alt klasör CLAUDE.md dosyaları, `GELISTIRME-FIKIRLERI.md` ve "Teknik ofis süreci" bölümü eklendi. |
| 2026-12-09 | **Harita canlı**: örnek seçici ve statik 3 örnek kaldırıldı; `HesapHaritasi` App'ten güncel `g`, `r`, katsayıları ve set adını alır, form ya da katsayı paneli değişince harita sayıları da değişir (üstte set adı/değişiklik sayısı ve sonuç özeti). `ORNEKLER`/`HESAPLI_ORNEKLER` yalnız değişken dizini ve `test.js` senaryosu. |


- **Sırlar** (`.env`, git'e girmez; örnek dosya bilerek yok): `GEMINI_API_KEY`, `GEMINI_MODELLER`, `ROBOT_SIRRI`, `GAS_URL`, `GAS_TOKEN`, `GUNLUK_KOTA`. Yalnız `netlify/functions` okur,
  tarayıcıya gitmez (`VITE_` önekli değişken kullanılmaz). `.env` Netlify'a yüklenmez: değerler Netlify ortam değişkenlerine elle girilir. Sohbete/koda yazılmaz.
- **Model zinciri**: kotası olan modeller **lite öncelikli** denenir (görev basit, şemalı alan doldurma; güçlü modeller 503/yavaşlık ve düşük kota sorunu çıkardı): gemini-3.5-flash-lite → 3.1-flash-lite → 2.5-flash-lite → 3.6-flash (son yedek) (kotası 0 olan Neon/Carbon/Argon/3.1 Pro/2 Flash/2 Flash Lite listede yok). Model başına 4 sn, toplam 9 sn bütçe (Netlify eşzamanlı fonksiyon süresi). Şema 400 ile reddedilirse aynı model şemasız bir kez denenir. Hepsi başarısızsa tek genel hata; hangi modelin yanıtladığı/denendiği yalnız günlükte (`model`, `denemeler`). Kimlikler web aramasıyla doğrulandı: `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen` (üçüncü taraf kaynak); `gemini-3-flash` API listesinde YOK (404; zincirden çıkarıldı, `gemini-3-flash-preview` ve `gemini-3.7-flash` var ama kotaları bilinmiyor); `gemini-2.5-flash-lite` listede var — yanlışsa 404 ile sessizce atlanır. Serbest katmanda güçlü modellerin günlük sınırı düşük (~20/gün); Lite modeller ~500/gün.
- **AI sınırı**: şema ve sistem istemi sunucuda; AI yalnız bina bilgisi alanlarını seçer; katsayı, fiyat, tutar üretmez; çıktı `aiDogrula` ile sunucuda ve `aiUygula` ile istemcide doğrulanır (bilinmeyen anahtar atılır, sayı aralığa sıkıştırılır). AI tahminleri de varsayımdır.
- **Kötüye kullanım**: AI ucu robot kontrolünden geçmiş oturum belirteci ister. Robot kontrolü **orta düzey caydırıcıdır** (kararlı biri çizimi betikleyebilir); asıl fatura sigortası: oturum başına 30 çağrı, günlük toplam `GUNLUK_KOTA`, 500 karakter prompt, küçük `max_tokens`. Netlify'da çağrı sayaçları Netlify Blobs'ta tutulur.
- **Günlük** (GAS_URL/GAS_TOKEN tanımlı değilse hiç yapılmaz, hata vermez): prompt, doldurulan alanlar, yanıtlayan model ve denemeler, jeton, süre, durum, oturum kimliği, tuzlu IP özeti (ham IP yok) → GAS web uygulaması → E-Tablo. Kullanıcılar bunun kaydedildiğini AI çubuğunun altındaki notla görür. Kurulum: `gas/README.md` (kullanıcı yapar; Google'a yazma izni ayrıca gerekir).
- **Herkese açık olan**: yayınlanınca katsayı setleri ve hesap mantığı herkese açık JS olur; gizli kalması gereken veri bu pakete konmamalı.
