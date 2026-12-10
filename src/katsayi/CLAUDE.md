# src/katsayi — katsayı sistemi

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md) (§4 set/varyasyon özeti).

| Dosya | Görev |
|---|---|
| `setler/varsayilan.json` | Varsayılan katsayı seti (pakete gömülür, salt okunur). Diğer `setler/*.json` dosyaları da `import.meta.glob` ile gömülür. |
| `katsayilar.js` | `useKatsayilar()`: set listesi, çalışma kopyası, localStorage (`maliyet.katsayi.v4`), JSON içe/dışa aktarma, eksik anahtarı `varsayilan.json`'dan tamamlama (`deepMerge`). |
| `katsayi-etiketleri.js` | Statik yol → `[ad, açıklama, rozet, etki]` (`KATSAYI_ETIKET`) + `etiketle(p, C)` (poz/kalem/seçim/segment etiketleri set verisinden türetilir) + `bolumOf(p, C)` (panel bölümü) + `gizliYaprak(p)` (yapısal alanlar panelde gizli). |
| `KatsayiPaneli.jsx` | Sağ kenar paneli (`K, g, r` prop): kompakt set bloğu, üstte **Canlı özet** (toplam, imalat, ins/mek/elk ₺/m², kırılım % — set varsayılanına göre ±Δ; kıyas yalnız kalibrasyon içindir), arama (tüm gruplarda), grup **sekmeleri** (Pozlar · Kalemler · **Malzemeler** (fiyat, kullanım çarpanı `miktar`, işçilik `isc`, adam-gün `ag`) · Ticari · Model; kilitsiz). Kalem/malzeme `miktar|isc` satırlarında canlı "Şu an: ₺/m² · %pay". Segment ön ayarları formdaki "Segment ayarları" penceresinde (`ui/SegmentAyarlari.jsx`). Harita ayrı tam ekran görünümdür; panelle aynı anda gösterilmez. |

## Hızlı yanıtlar
- Tek global katsayı listesi vardır; Hızlı Tahmin ve Detaylı Analiz aynı katsayıları kullanır.
- Panelde değişiklik sayfa yenilemede korunur (localStorage); "Sıfırla" set değerlerine döner. Başka bilgisayara taşınmaz.
- **Varsayılanı güncelleme akışı:** ekip panelde ayarlar → "JSON indir" → dosya `varsayilan.json` (veya yeni set dosyası) olarak `setler/`e konur → derle/yayınla. Yalnız JSON indirmek varsayılanı değiştirmez.
- Yapraklar sayı, metin ya da dizi olabilir (`prof.*`, `kat.tablo` dizi; panelde JSON olarak düzenlenir). Poz/kalem/segment yaprakları kimlikle adreslenir (`poz.P-02.fiyat`, `poz.P-20.kademe.B`, `kalem.demir.demirKg`, `kalem.cephe.isc`, `malzeme.cephe.fiyat.cam`, `malzeme.islak.miktar` (adet/daire), `malzeme.cephe.ag.cam`).

## Kurallar
- **Yeni poz/kalem** eklemek: `varsayilan.json`'a ekle (poz: `tur`+`fiyat` (kaliteli ise `kademe`); kalem: `grup`, `dis`, `kat`, `poz`, `miktar`, `isc`; malzemeli kalemde `malzeme` + grupta `surucu`/`miktar`/`isc`/`fiyat`/`ag`) → etiket kendiliğinden türer (`etiketle`) → `node test/katalog-uret.mjs` → `npm test`.
- Yeni katsayı: `model.js`'te kullan → `varsayilan.json`'a ekle → etiket ekle → `npm test` (her yaprağın etiketi olmalı; `varsayim` rozeti için etki metni 1–50 karakter).
- Rozet yalnız `varsayim` ("?") gösterilir.
- Yapıyı bozan değişiklikte localStorage anahtarını yükseltin (eski çalışma kopyaları görünmez olur; kullanıcıya söyleyin).
- Katsayı değerlerini **teknik ofis onayıyla** değiştirin; `varsayim` olanlar teyit bekleyenlerdir.
