# Günlük (Google Apps Script) kurulumu

AI çağrılarının (prompt, doldurulan alanlar, jeton, süre, durum) kaydı için küçük bir web uygulaması. Netlify fonksiyonu
bu adrese **sunucudan sunucuya** token'lı POST atar; tarayıcı hiç görmez, CORS gerekmez.
Bu klasörü ve Google tarafını **siz** kurarsınız (otomatik oluşturulmaz).

1. Günlüğün yazılacağı boş bir Google E-Tablo oluşturun. Adres çubuğundaki `/d/` ile `/edit` arasındaki kimliği not edin.
2. script.google.com → Yeni proje → `Kod.gs` içeriğini bu klasördeki [Kod.gs](Kod.gs) ile değiştirin.
3. Proje Ayarları → Betik Özellikleri → ekleyin:
   - `TOKEN` = uzun rastgele bir metin (örn. `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`)
   - `SAYFA_ID` = 1. adımdaki E-Tablo kimliği
4. Dağıt → Yeni dağıtım → Tür: Web uygulaması → Çalıştıran: **Ben** → Erişim: **Herkes** → Dağıt (izinleri onaylayın).
5. Çıkan `https://script.google.com/macros/s/.../exec` adresi `.env` içinde `GAS_URL`, 3. adımdaki token `GAS_TOKEN` olur
   (Netlify ortam değişkenlerine de aynıları girilir).
6. Deneme: uygulamada bir AI isteği gönderin; E-Tabloda "Günlük" sayfasında satır görünmeli.

Güvenlik notları
- Adres tahmin edilemez ve token olmadan hiçbir şey yazılmaz; yine de adresi paylaşmayın. Token'ı değiştirmek için hem Script
  Özelliği'ni hem `GAS_TOKEN`'ı güncelleyin.
- Kayıtta **ham IP yok** (tuzlu kısa özet), ama kullanıcıların yazdığı metinler vardır: kimlerin göreceğine dikkat edin.
- `=`, `+`, `-`, `@` ile başlayan metinler formül sayılmasın diye başına `'` konur.
- Kodu değiştirirseniz "Dağıtımları yönet" ile yeni sürüm yayınlayın (adres aynı kalır).
