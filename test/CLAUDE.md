# test — doğrulama ve kalibrasyon tarihçesi

Kök kurallar: [../CLAUDE.md](../CLAUDE.md).

| Dosya | Görev |
|---|---|
| `test.js` | `node test/test.js`: taban regresyonu, tutarlılık (Σ nakit akışı = toplam), form varsayılanı, dış maliyet, inşaat kırılımı, bilgi rozeti, harita (ok yönü, NaN yok, değişken açıklamaları), etiketler. |
| `ai-test.js` | AI + robot + günlük (ağsız, sahte istemci). **Bilinen kırık:** "yedekleme" testi 5 model bekliyor, zincirde 4 var. |
| `kalibrasyon/` | **Yalnız tarihçe** (Faz 0/1: canlı araçtan veri toplama ve katsayı üretimi). |

## Hızlı yanıtlar
- `npm test` = `test.js` + `ai-test.js`; `test.js` sonunda "TAMAM" yazar.
- Taban regresyon referansı (toplam 124.105.242 ₺, 16 ay, 6.450 adam-gün) modelin **kendi** referansıdır; model/katsayı bilinçli değişince güncellenir ve çalışma günlüğüne yazılır.
- `kalibrasyon/faz1/baslangic.mjs` ilk katsayı tohumudur: **yeniden çalıştırmayın** (sonradan elle ince ayar yapıldı). Eski sistemle uyum artık hedef değil.
- `kalibrasyon/faz0/topla.js` canlı siteden veri toplar; kurallar için hafızadaki "canlı araç toplama kuralları" notuna bakın (nazik hız, webhook engeli).
