# src/hesap — hesap çekirdeği

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md). Burası "ne nasıl hesaplanıyor" sorularının ilk durağıdır.

| Dosya | Görev |
|---|---|
| `model.js` | `calc(girdi, katsayilar)`: SAF fonksiyon (React/Node/Netlify aynı dosyayı kullanır). **Başlık yorumu tüm formüllerin özetidir**: önce onu okuyun. |
| `alanlar.js` | Bina bilgisi girdilerinin TEK tanımı: form alanları, `girdiyeCevir(f, mod, C)` (form → calc girdisi; seçim kimlikleri katsayı setindeki değerlere çevrilir), AI şeması/doğrulaması, seçenek listeleri (`SEC`: kimlik + etiket; değerler `secim.*`'da), `varsayilanForm(C)`, `paketUygula(f, seg, C)`, arayüz kuralları (`kurallar`, blok ≤ alan/400). |

## Hızlı yanıtlar
- Toplam = `imalat + gg + kdv`; ekrandaki ana toplam = bu + dış maliyetler (`r.dis.genel`). GG/KDV dış maliyetlere uygulanmaz.
- İnşaat ₺/m² = `R·Fy·Fh·(yapı + ek)`; mek/elk kat-blok-kat yüksekliğinden bağımsızdır. Bölge yalnız bedeli çarpar (süreyi/adam-günü değil).
- **Poz tabanlı (ileri hesap):** `tabanBirimleri(C)` = kalemlerin toplamı; kalem bedeli = `pozFiyat × miktar × (1 + ek)`. `tam` kalemler `Fk·Fb·Fn`, `opsiyon` kalemler (iksa, ilaveler, seçim/fiyat farkı) `Fku·Fbu` alır. **İnşaat kırılımı** (`r.insKir`) kalem gruplarının toplamıdır (Σ = inşaat bedeli). `calc` girdisi hâlâ sayısaldır (`g.cephe` = oran, `g.iksa` = ₺/m²); kimlik → sayı çevirisi `alanlar.js`'te.
- Süre `a + b·ln(alan)` ile; adam-gün m² başına (alandan bağımsız); işçi sayısını süre belirler.
- Dış maliyetler `DIS_MALIYET` bayrağıyla açılır/kapanır; nakit akışı, adam-gün, GG/KDV yalnız inşaattır.
- Nakit akışı: aylık üretim şekli `prof.*` (13 noktalık sabit profil) süreye yeniden örneklenir (`resample`).

## Kurallar
- `calc` saf kalır (DOM/ağ/Date yok). Yeni girdi → yalnız `alanlar.js`; yeni katsayı → `varsayilan.json` + `katsayi-etiketleri.js` (bkz. `../katsayi/CLAUDE.md`).
- Yeni hesap mantığı **dört yerde** belgelenir (kök §5b): `model.js` başlık yorumu, katsayı etiketi, `../harita/harita.js` düğümü, kök CLAUDE.md §5b.
- GG/KDV/ödeme/vade ve `dis.*` gibi iş kurallarını değiştirmek **teknik ofis onayı** gerektirir; varsayımsa etikette `varsayim` rozeti kalır.
- Eski (poz öncesi) modelin çıktısı `test/referans-eski.json`'da dondurulmuştur; `test.js` yeni modeli buna karşı koşar (≤ %0,5). Kalite oranı veya kalem tutarı değişince bu uyum bozulabilir: bilinçli ise günlüğe yazın.
- Değişiklik sonrası: `npm test` (taban regresyonu bilinçli değişince `test/test.js` referansları güncellenir ve günlüğe yazılır).
