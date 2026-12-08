/**
 * Tek seferlik kurulum: Apps Script düzenleyicisinde bu dosyayı açıp `kurulum` işlevini elle çalıştırın (Çalıştır).
 * Önce Proje Ayarları > Betik Özellikleri'ne SAYFA_ID (E-Tablo kimliği) ekleyin.
 * Yapar: TOKEN yoksa üretir (Yürütme günlüğüne (console.log) bir kez yazar: Netlify'daki GAS_TOKEN'a kopyalayın),
 * "Günlük" sayfasını ve başlık satırını yoksa oluşturur. Tekrar çalıştırmak zararsızdır.
 */
function kurulum() {
  var props = PropertiesService.getScriptProperties(), sayfaId = props.getProperty('SAYFA_ID');
  if (!sayfaId) throw new Error('Önce Betik Özellikleri\'ne SAYFA_ID ekleyin.');
  if (!props.getProperty('TOKEN')) {
    props.setProperty('TOKEN', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
    console.log('TOKEN üretildi (GAS_TOKEN olarak Netlify\'a girin): ' + props.getProperty('TOKEN'));
  } else console.log('TOKEN zaten var, değiştirilmedi.');
  var sayfa = sayfaHazirla_(sayfaId);
  console.log('Hazır: "' + sayfa.getName() + '" sayfası, ' + BASLIK.length + ' kolon.');
}
