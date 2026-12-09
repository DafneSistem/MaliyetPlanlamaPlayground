# src/katsayi — katsayı sistemi

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md) (§4 set/varyasyon özeti).

| Dosya | Görev |
|---|---|
| `setler/varsayilan.json` | Varsayılan katsayı seti (pakete gömülür, salt okunur). Diğer `setler/*.json` dosyaları da `import.meta.glob` ile gömülür. |
| `katsayilar.js` | `useKatsayilar()`: set listesi, çalışma kopyası, localStorage (`maliyet.katsayi.v2`), JSON içe/dışa aktarma, eksik anahtarı `varsayilan.json`'dan tamamlama (`deepMerge`). |
| `katsayi-etiketleri.js` | Yol → `[ad, açıklama, rozet, etki]`. Panel, test ve haritadaki değişken açıklamaları buradan okur. |
| `KatsayiPaneli.jsx` | Sağ kenar paneli: düzenleme, "Sıfırla", set yönetimi. |

## Hızlı yanıtlar
- Tek global katsayı listesi vardır; Hızlı Tahmin ve Detaylı Analiz aynı katsayıları kullanır.
- Panelde değişiklik sayfa yenilemede korunur (localStorage); "Sıfırla" set değerlerine döner. Başka bilgisayara taşınmaz.
- **Varsayılanı güncelleme akışı:** ekip panelde ayarlar → "JSON indir" → dosya `varsayilan.json` (veya yeni set dosyası) olarak `setler/`e konur → derle/yayınla. Yalnız JSON indirmek varsayılanı değiştirmez.
- Yapraklar sayı ya da dizi olabilir (`insKir`, `prof.*`, `kat.tablo` dizi; panelde JSON olarak düzenlenir).

## Kurallar
- Yeni katsayı: `model.js`'te kullan → `varsayilan.json`'a ekle → etiket ekle → `npm test` (her yaprağın etiketi olmalı; `varsayim` rozeti için etki metni 1–50 karakter).
- Rozet yalnız `varsayim` ("?") gösterilir; eski sistemle uyum rozetleri (✓ ◐) kaldırıldı.
- Yapıyı bozan değişiklikte localStorage anahtarını yükseltin (eski çalışma kopyaları görünmez olur; kullanıcıya söyleyin).
- Katsayı değerlerini **teknik ofis onayıyla** değiştirin; `varsayim` olanlar teyit bekleyenlerdir.
