# src/katsayi — katsayı sistemi

Kök kurallar: [../../CLAUDE.md](../../CLAUDE.md) (§4 set/varyasyon özeti).

| Dosya | Görev |
|---|---|
| `setler/varsayilan.json` | Varsayılan katsayı seti (pakete gömülür, salt okunur). Diğer `setler/*.json` dosyaları da `import.meta.glob` ile gömülür. |
| `katsayilar.js` | `useKatsayilar()`: set listesi, çalışma kopyası, localStorage (`maliyet.katsayi.v5`), JSON içe/dışa aktarma, eksik anahtarı `varsayilan.json`'dan tamamlama (`deepMerge`). |
| `katsayi-etiketleri.js` | Statik yol → `[ad, açıklama, rozet, etki]` (`KATSAYI_ETIKET`) + `etiketle(p, C)` (poz/kalem/seçim/segment etiketleri set verisinden türetilir) + `bolumOf(p, C)` (panel bölümü) + `gizliYaprak(p)` (yapısal alanlar panelde gizli). |
| `KatsayiPaneli.jsx` | Sağ kenar paneli (`K, r` prop): kompakt set bloğu, arama (tüm gruplarda), grup **sekmeleri** (**Pozlar (çarpan)**: `kalem.*.miktar` · **Malzemeler**: yalnız fiyat `fiyat.<seçenek>` + adam-gün `ag` · Ticari · Model; kilitsiz; `isc` ve sürücü gizli). Malzemeler sekmesi **malzeme kartı** (`MalzemeKarti`) gösterir: seçenek başına fiyat + adam-gün aynı kartta, grup içi **fiyat sırası uyarısı** (veri hatası; engellemez) ve adam-gün satırında grubun en düşük varyantına göre **oran** (×; yalnız gösterim, adam-günde sıra uyarısı yok). Başlıkta **canlı sınıf toplamları** (üç segment, referans proje). Poz `miktar` satırlarında canlı "Şu an: ₺/m² · %pay". Segment seçimleri ve süre farkı formdaki "Segment ayarları" penceresinde (`ui/SegmentAyarlari.jsx`); **paket dışı adam-gün** (`segment.<id>.agIns/agMek/agElk`, ag tanımsız işlerin ortak varsayılanı) Model katsayıları → "Adam-gün ve işçi profili" bölümünde. Harita ayrı tam ekran görünümdür; panelle aynı anda gösterilmez. |

## Hızlı yanıtlar
- Tek global katsayı listesi vardır; Hızlı Tahmin ve Detaylı Analiz aynı katsayıları kullanır.
- Panelde değişiklik sayfa yenilemede korunur (localStorage); "Sıfırla" set değerlerine döner. Başka bilgisayara taşınmaz.
- **Varsayılanı güncelleme akışı:** ekip panelde ayarlar → "JSON indir" → dosya `varsayilan.json` (veya yeni set dosyası) olarak `setler/`e konur → derle/yayınla. Yalnız JSON indirmek varsayılanı değiştirmez.
- Yapraklar sayı, metin ya da dizi olabilir (`prof.*`, `kat.tablo` dizi; panelde JSON olarak düzenlenir). Poz/kalem/segment yaprakları kimlikle adreslenir (`kalem.demir.demirKg`, `kalem.boya.miktar` (poz çarpanı), `kalem.islak.miktar` (adet/daire), `malzeme.cephe.fiyat.cam`, `malzeme.duvar.fiyat.tek` (tek seçenekli eski poz), `malzeme.cephe.ag.cam`).

## Kurallar
- **Yeni poz/kalem** eklemek: `varsayilan.json`'a ekle (kalem: `grup`, `dis`, `kat`, `malzeme`, `miktar`, `surucu`; malzeme grubu: `ad`/`birim`/`isc`: 0/`not`/`fiyat` (işçilik dahil; tek seçenekse `tek`)/`ag`; çok seçenekli grupsa `alanlar.js` `SEC` listesi + segment seçimleri + form düzeni) → etiket kendiliğinden türer (`etiketle`) → `node test/katalog-uret.mjs` → `npm test`.
- Yeni katsayı: `model.js`'te kullan → `varsayilan.json`'a ekle → etiket ekle → `npm test` (her yaprağın etiketi olmalı; `varsayim` rozeti için etki metni 1–50 karakter).
- Rozet yalnız `varsayim` ("?") gösterilir.
- Yapıyı bozan değişiklikte localStorage anahtarını yükseltin (eski çalışma kopyaları görünmez olur; kullanıcıya söyleyin).
- Katsayı değerlerini **teknik ofis onayıyla** değiştirin; `varsayim` olanlar teyit bekleyenlerdir.
