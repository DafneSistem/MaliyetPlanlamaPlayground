# test — doğrulama

Kök kurallar: [../CLAUDE.md](../CLAUDE.md).

| Dosya | Görev |
|---|---|
| `test.js` | `node test/test.js`: taban regresyonu, poz/kalem testleri (taban = Σ kalem, malzeme fiyatı ve poz çarpanı izler, otopark farkı, üç segmentin göç öncesi toplamları, varyant sırası), **eski modelle uyum (331 senaryo, ≤ %0,5)**, tutarlılık, form varsayılanı, dış maliyet, kırılım, bilgi rozeti, harita, etiketler, panel bölümleri. |
| `ai-test.js` | AI + robot + günlük (ağsız, sahte istemci). |
| `referans-eski.json` + `referans-karsilastir.js` | Poz öncesi (çarpan tabanlı) modelin dondurulmuş çıktısı (331 senaryo) ve yeni modelle karşılaştırma (`node test/referans-karsilastir.js` en büyük sapmaları yazar). |
| `referans-uret.mjs`, `tohum.mjs` | **Tek seferlik, yeniden çalıştırmayın:** referansı üretir; eski set biçiminden poz tabanlı blokları tohumlar. |
| `malzeme-tohum.mjs`, `bagimsiz-tohum.mjs` | **Tek seferlik, ESKİ şema için (artık çalışmaz), yeniden çalıştırmayın:** malzeme birim fiyatlarını tohumlar; referanstan bağımsız yapıyı (sürücü, `isc`, kademe, `ag`) mevcut `varsayilan.json`'dan üretir (`node test/bagimsiz-tohum.mjs <eski json> <ara json> <çıktı>`). |
| `katalog-uret.mjs` | `MALZEME-KATALOGU.md`'yi `varsayilan.json`'dan üretir (pozlar, malzemeler, segmentler, Excel eşleme notları). |
| `poz-birlestir.mjs` | **Tek seferlik (yapıldı, yeniden çalıştırmayın; `poz` bloğu yoksa hata verir):** 2026-12-11 üç katmanlı göç (poz → tek seçenekli malzeme, `miktar/surucu` kaleme, `isc` fiyata, 6 yeni varyantlı grup). |

## Hızlı yanıtlar
- `npm test` = `test.js` + `ai-test.js`; `test.js` sonunda "TAMAM" yazar.
- Taban regresyon referansı (toplam 124.116.080 ₺, 16 ay, 6.452 adam-gün) modelin **kendi** referansıdır; model/katsayı bilinçli değişince güncellenir ve çalışma günlüğüne yazılır.
