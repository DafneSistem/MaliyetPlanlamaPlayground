# src/hesap — hesap çekirdeği

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md). Burası "ne nasıl hesaplanıyor" sorularının ilk durağıdır.

| Dosya | Görev |
|---|---|
| `model.js` | `calc(girdi, katsayilar)`: SAF fonksiyon (React/Node/Netlify aynı dosyayı kullanır). **Başlık yorumu tüm formüllerin özetidir**: önce onu okuyun. |
| `alanlar.js` | Bina bilgisi girdilerinin TEK tanımı: form alanları, `girdiyeCevir` (form → calc girdisi), AI şeması/doğrulaması (`aiSemasi`, `aiDogrula`), segment paketleri (`PRESET`, `SEGAD`), arayüz kuralları (`kurallar`, blok ≤ alan/400 = `MIN_BINA_M2`). |

## Hızlı yanıtlar
- Toplam = `imalat + gg + kdv`; ekrandaki ana toplam = bu + dış maliyetler (`r.dis.genel`). GG/KDV dış maliyetlere uygulanmaz.
- İnşaat ₺/m² = `R·Fy·Fh·(yapı + ek)`; mek/elk kat-blok-kat yüksekliğinden bağımsızdır. Bölge yalnız bedeli çarpar (süreyi/adam-günü değil).
- **İnşaat kırılımı** (`r.insKir`) dinamiktir: taban payları (`insKir`) + seçim/ilave farkları `insKirEsle` ile kalemlere eklenir; Σ kalem = inşaat bedeli (toplam değişmez).
- Süre `a + b·ln(alan)` ile; adam-gün m² başına (alandan bağımsız); işçi sayısını süre belirler.
- Dış maliyetler `DIS_MALIYET` bayrağıyla açılır/kapanır; nakit akışı, adam-gün, GG/KDV yalnız inşaattır.
- Nakit akışı: aylık üretim şekli `prof.*` (13 noktalık sabit profil) süreye yeniden örneklenir (`resample`).

## Kurallar
- `calc` saf kalır (DOM/ağ/Date yok). Yeni girdi → yalnız `alanlar.js`; yeni katsayı → `varsayilan.json` + `katsayi-etiketleri.js` (bkz. `../katsayi/CLAUDE.md`).
- Yeni hesap mantığı **dört yerde** belgelenir (kök §5b): `model.js` başlık yorumu, katsayı etiketi, `../harita/harita.js` düğümü, kök CLAUDE.md §5b.
- GG/KDV/ödeme/vade ve `dis.*` gibi iş kurallarını değiştirmek **teknik ofis onayı** gerektirir; varsayımsa etikette `varsayim` rozeti kalır.
- Değişiklik sonrası: `npm test` (taban regresyonu bilinçli değişince `test/test.js` referansları güncellenir ve günlüğe yazılır).
