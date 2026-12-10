# src/ai — AI bina bilgisi doldurma (istemci tarafı)

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md) (§9 sırlar/kurulum, model zinciri). Sunucu tarafı: [../../netlify/CLAUDE.md](../../netlify/CLAUDE.md).

| Dosya | Görev |
|---|---|
| `ai.js` | `aiUygula(form, alanlar, mod)` SAF (alanları forma uygular, doğrular); uç çağrıları (`robotSor`, `robotDogrula`, doldurma). |
| `AiCubugu.jsx` | Metin kutusu + "Doldur" ve **Soru-cevap** modu ("Sor": sistem nasıl hesaplıyor/veri nereden geliyor; formun mevcut girdileri `durumMetni(f)` ile gider, hesap sonucu gitmez, yanıt sayı vermez); dış maliyet hatırlatma notu (yalnız `DIS_MALIYET` açıkken). |
| `RobotKontrol.jsx` | Şekil çizme robot kontrolü (küçük karede şekil çiz). |

## Kurallar
- AI **yalnız `alanlar.js` alanlarını** seçer; katsayı/fiyat/tutar üretmez. Fiyat alanları (`fiyat: true`) ve dış maliyet alanları (`oto`) AI tarafından kendiliğinden doldurulmaz.
- Çıktı hem sunucuda (`aiDogrula`) hem istemcide (`aiUygula`) doğrulanır; bilinmeyen anahtar atılır, sayı aralığa sıkıştırılır.
- Canlı Gemini/GAS/Netlify çağrısı bu depoda test edilmedi; testler sahte istemciyle çalışır.

- Soru-cevap yalnız açıklayıcıdır: sayı/tutar vermesi istenmez (halüsinasyon riski); sistemin yapamadıklarını `lib/bilgi.js` listeler. Katsayıya/forma dokunmaz.
