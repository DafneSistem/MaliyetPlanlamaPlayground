# src/katsayi — katsayı sistemi

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md) (§4 set/varyasyon özeti).

| Dosya | Görev |
|---|---|
| `setler/varsayilan.json` | Varsayılan katsayı seti (pakete gömülür, salt okunur). Diğer `setler/*.json` dosyaları da `import.meta.glob` ile gömülür. |
| `katsayilar.js` | `useKatsayilar()`: set listesi, çalışma kopyası, localStorage (`maliyet.katsayi.v2`), JSON içe/dışa aktarma, eksik anahtarı `varsayilan.json`'dan tamamlama (`deepMerge`). |
| `katsayi-etiketleri.js` | Statik yol → `[ad, açıklama, rozet, etki]` (`KATSAYI_ETIKET`) + `etiketle(p, C)` (poz/kalem/seçim/segment etiketleri set verisinden türetilir) + `bolumOf(p, C)` (panel bölümü) + `gizliYaprak(p)` (yapısal alanlar panelde gizli). |
| `KatsayiPaneli.jsx` | Sağ kenar paneli: kompakt set bloğu (özet + küçük JSON düğmeleri), altında arama (arama tüm gruplarda listeler), grup **sekmeleri** (Pozlar · Kalemler · Seçenekler · Ticari · Model; hepsi kilitsiz), taban birim özeti. Segment ön ayarları panelde DEĞİL, formdaki "Segment ayarları" penceresinde (`ui/SegmentAyarlari.jsx`) düzenlenir. |

## Hızlı yanıtlar
- Tek global katsayı listesi vardır; Hızlı Tahmin ve Detaylı Analiz aynı katsayıları kullanır.
- Panelde değişiklik sayfa yenilemede korunur (localStorage); "Sıfırla" set değerlerine döner. Başka bilgisayara taşınmaz.
- **Varsayılanı güncelleme akışı:** ekip panelde ayarlar → "JSON indir" → dosya `varsayilan.json` (veya yeni set dosyası) olarak `setler/`e konur → derle/yayınla. Yalnız JSON indirmek varsayılanı değiştirmez.
- Yapraklar sayı, metin ya da dizi olabilir (`prof.*`, `kat.tablo` dizi; panelde JSON olarak düzenlenir). Poz/kalem/segment yaprakları kimlikle adreslenir (`poz.P-01.fiyat`, `kalem.beton.miktar`, `segment.B.kalite.ins`).

## Kurallar
- **Yeni poz/kalem** eklemek: `varsayilan.json`'a ekle (poz: `tur`+`fiyat`; kalem: `grup`, `dis`, `kat`, `poz`, `miktar`) → etiket kendiliğinden türer (`etiketle`) → `node test/katalog-uret.mjs` → `npm test`.
- Yeni katsayı: `model.js`'te kullan → `varsayilan.json`'a ekle → etiket ekle → `npm test` (her yaprağın etiketi olmalı; `varsayim` rozeti için etki metni 1–50 karakter).
- Rozet yalnız `varsayim` ("?") gösterilir.
- Yapıyı bozan değişiklikte localStorage anahtarını yükseltin (eski çalışma kopyaları görünmez olur; kullanıcıya söyleyin).
- Katsayı değerlerini **teknik ofis onayıyla** değiştirin; `varsayim` olanlar teyit bekleyenlerdir.
