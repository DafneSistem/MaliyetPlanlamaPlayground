# netlify — sunucu fonksiyonları ve yardımcıları

Kök kurallar: [../CLAUDE.md](../CLAUDE.md) (§9). İstemci tarafı: [../src/ai/CLAUDE.md](../src/ai/CLAUDE.md).

| Dosya | Görev |
|---|---|
| `functions/robot-sor.js`, `robot-dogrula.js` | Robot kontrolü: tek kullanımlık soru, şekil eşleme, 20 dk oturum belirteci. |
| `functions/ai-doldur.js` | Bina bilgisi doldurma (Gemini, şema + doğrulama, model zinciri, kota, günlük). |
| `functions/ai-sor.js` | Soru-cevap modu (aynı belirteç/kota/günlük; `mod: 'sor'` olarak kaydedilir). |
| `lib/bilgi.js` | `SISTEM_BILGI`: soru-cevap için elle yazılmış, sayısız sistem açıklaması. **Hesap mantığı değişince burası da güncellenir** (model.js başlığı, CLAUDE.md §5 ile birlikte). |
| `lib/ai.js` | İstem + şema + doğrulama + model zinciri (`VARSAYILAN_MODELLER`). |
| `lib/sekil.js`, `imza.js`, `depo.js`, `gas.js`, `ortak.js` | Şekil eşleyici; HMAC imza; sayaçlar (Blobs/bellek); GAS günlüğü; ortak yardımcılar. |

## Kurallar
- Sırlar (`GEMINI_API_KEY`, `ROBOT_SIRRI`, `GAS_URL`, `GAS_TOKEN`, `GUNLUK_KOTA`) yalnız burada okunur, `.env`'de durur; tarayıcıya gitmez, koda/sohbete yazılmaz.
- Robot kontrolü orta düzey caydırıcıdır; asıl fatura sigortası kota (oturum başına 30, günlük `GUNLUK_KOTA`, 500 karakter prompt).
- Model zinciri 4 modeldir; `test/ai-test.js` 5 bekliyor (bilinen, eskiden beri kırık test).
- Yerelde `/api/*` isteklerini `vite.config.js` içindeki `yerelApi` eklentisi bu işleyicilere yönlendirir; Netlify CLI gerekmez.
