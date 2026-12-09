# src/ui — arayüz bileşenleri

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md).

| Dosya | Görev |
|---|---|
| `GirdiFormu.jsx` | Bina bilgisi formu (alan tanımları `../hesap/alanlar.js`'ten). Dış maliyet alanlarında boş = otomatik, placeholder varsayılan değeri gösterir. |
| `Kartlar.jsx` | Başlık kartları (toplam, ₺/m², süre, adam-gün), alt satırlar, aylık tablo, çıktı JSON. |
| `Grafikler.jsx` + `grafikler.js` | 4 SVG grafik: `grafikler.js` saf çizim fonksiyonları (sayı → SVG metni), `.jsx` bileşenler. |
| `Bilgi.jsx` + `bilgi.js` | Merkezi bilgi rozeti ("i"); metinler `bilgi.js`'te. |
| `hareket.js`, `stil.css` | Minimum GSAP; tema (#025f1d, Geist). |

## Hızlı yanıtlar
- Ana "Toplam" kartı = inşaat toplamı + dış maliyetler; ₺/m² ve ±%8 aralığı da buna göre (aralık yalnız inşaat kısmına uygulanır). Nakit akışı grafiği ve aylık tablo yalnız inşaattır.
- Kırılım kartı `r.insKir` (`tl`, `pct`) okur; oranlar hesaptan gelir.

## Bilgi rozeti nasıl eklenir
1. `bilgi.js` → `BILGI`'ye `kartid: 'metin'` ekle (**en çok 50 karakter**, yalnız kritik bilgi: neyin nereden geldiği / nasıl hesaplandığı).
2. Kartın `<h2>`'sine `<Bilgi id="kartid" />` koy. Gösterim ortak `#tip` kutusuyla, en üst katmanda yapılır.
3. `npm test` metin uzunluğunu ve kullanılan id'nin kayıtlı olmasını denetler (şimdilik yalnız `Grafikler.jsx` taranır; başka dosyaya eklerseniz testi genişletin).

## Kurallar
- Grafikler `dangerouslySetInnerHTML` ile SVG metni basar: metin yalnız sayılardan ve `esc`'lenmiş adlardan üretilir; kullanıcı metnini oraya koymayın.
- Kullanıcıya görünen metinler Türkçe, kısa ve düz.
