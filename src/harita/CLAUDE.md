# src/harita — hesap haritası

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md) (§5b belgeleme kuralı).

| Dosya | Görev |
|---|---|
| `harita.js` | TEK veri kaynağı: düğümler (`DUGUMLER`), oklar (`girdi` listelerinden), `DEGISKEN` tablosu, değişken dizini (`KULLANIM`, `TANIM`). Saf veri; arayüzden bağımsız. |
| `HesapHaritasi.jsx` | Tam ekran şema. `App.jsx`'ten güncel `g`, `r`, katsayılar `C`, set adı ve değişiklik sayısını prop alır. |

## Hızlı yanıtlar
- Harita **canlıdır**: kutulardaki sayılar formdaki güncel girdiyle ve panelin güncel katsayılarıyla `calc`'tan üretilir. Örnek seçici yoktur.
- `ORNEKLER` / `HESAPLI_ORNEKLER` yalnız dizin ve test senaryosudur (arayüzde gösterilmez).
- Düğüm: `{ id, kol, tur: girdi|katsayi|hesap, ad, formul[], girdi[] (oklar), ornek: ({g,r,C}) => [satırlar], ne, ekran?, dosya? }`. Ok her zaman soldan sağa (kaynağın `kol`u < hedefin `kol`u).
- `{ad}` biçimindeki her değişken tıklanabilir; her ad için açıklama zorunlu (katsayılar `katsayi-etiketleri.js`, diğerleri `DEGISKEN`).

- Poz modeli düğümleri: `k-poz` (poz/kalem), `k-malzeme` (malzeme fiyat/çarpan/sürücü/işçilik), `k-seg` (segment), `h-kalem` (kalem dökümü: miktar × fiyat × (1+isc), canlı), `h-kir` (kalem grupları). `h-yapi`/`h-ek` (taban/opsiyon) **kalktı**. Harita tam ekran ayrı görünümdür (panelle birlikte gösterilmez); açıldığı anda güncel `g`/`r`/katsayıları okur.

## Kurallar
- Formül metni `model.js` ile birebir aynı olmalı. Sayıları satırlara **elle yazmayın**: `ornek` fonksiyonu `r`/`C`'den üretsin (elle yazılan sayı katsayı değişince eskir).
- Yeni hesap adımı = yeni düğüm (+ ok). `test/test.js` ok yönünü, satırlarda NaN olmamasını ve değişken açıklamalarını denetler.
- Düğümlerde durum/uyum rozeti yoktur.
