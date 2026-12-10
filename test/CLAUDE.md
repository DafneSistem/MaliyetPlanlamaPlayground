# test — doğrulama

Kök kurallar: [../CLAUDE.md](../CLAUDE.md).

| Dosya | Görev |
|---|---|
| `test.js` | `node test/test.js`: taban regresyonu, poz/kalem testleri (taban = Σ kalem, poz fiyatı/oranı izler, otopark farkı), **eski modelle uyum (331 senaryo, ≤ %0,5)**, tutarlılık, form varsayılanı, dış maliyet, kırılım, bilgi rozeti, harita, etiketler, panel bölümleri. |
| `ai-test.js` | AI + robot + günlük (ağsız, sahte istemci). |
| `referans-eski.json` + `referans-karsilastir.js` | Poz öncesi (çarpan tabanlı) modelin dondurulmuş çıktısı (331 senaryo) ve yeni modelle karşılaştırma (`node test/referans-karsilastir.js` en büyük sapmaları yazar). |
| `referans-uret.mjs`, `tohum.mjs` | **Tek seferlik, yeniden çalıştırmayın:** referansı üretir; eski set biçiminden poz tabanlı blokları tohumlar. |
| `katalog-uret.mjs` | `MALZEME-KATALOGU.md`'yi `varsayilan.json`'dan üretir. |

## Hızlı yanıtlar
- `npm test` = `test.js` + `ai-test.js`; `test.js` sonunda "TAMAM" yazar.
- Taban regresyon referansı (toplam 124.105.242 ₺, 16 ay, 6.450 adam-gün) modelin **kendi** referansıdır; model/katsayı bilinçli değişince güncellenir ve çalışma günlüğüne yazılır.
