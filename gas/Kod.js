/**
 * Maliyet Hesaplayıcı — kullanım günlüğü (Google Apps Script web uygulaması)
 *
 * Kurulum (README.md'de adım adım): yeni bir Apps Script projesi → bu kodu yapıştır → Proje Ayarları > Betik Özellikleri:
 *   TOKEN = (uzun rastgele bir metin; Netlify'daki GAS_TOKEN ile AYNI)
 *   SAYFA_ID = (günlüğün yazılacağı Google E-Tablo kimliği, adres çubuğundaki /d/ ile /edit arası)
 * Dağıt > Yeni dağıtım > Web uygulaması: "Şu kullanıcı olarak çalıştır: Ben", "Erişim: Herkes".
 * Çıkan /exec adresi Netlify'daki GAS_URL olur. Token yoksa/yanlışsa kayıt yazılmaz.
 */
var BASLIK = ['zaman', 'prompt', 'mod', 'model', 'denemeler', 'alanlar', 'notlar', 'girdi_jeton', 'cikti_jeton', 'sure_ms', 'durum', 'oturum', 'ip'];

function doPost(e) {
  var cevap = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    var props = PropertiesService.getScriptProperties(), govde = JSON.parse(e.postData.contents);
    if (!props.getProperty('TOKEN') || govde.token !== props.getProperty('TOKEN')) { console.warn('Token eksik ya da yanlış, kayıt yazılmadı.'); return cevap({ ok: false }); }
    var lock = LockService.getScriptLock(); lock.waitLock(5000);
    try {
      var sayfa = sayfaHazirla_(props.getProperty('SAYFA_ID'));
      // Formül enjeksiyonuna karşı metin olarak yaz (= + - @ ile başlayan değerlerin önüne ' koy)
      sayfa.appendRow(BASLIK.map(function (k) { var v = govde[k] == null ? '' : String(govde[k]); return /^[=+\-@]/.test(v) ? "'" + v : v; }));
    } finally { lock.releaseLock(); }
    return cevap({ ok: true });
  } catch (err) { console.error('Günlük yazılamadı:', err && err.message); return cevap({ ok: false }); }
}

/* "Günlük" sayfası yoksa açar; 1. satır BASLIK değilse başlığı ekler (veri varsa üstüne satır ekler, hiçbir şeyi ezmez). */
function sayfaHazirla_(sayfaId) {
  var tablo = SpreadsheetApp.openById(sayfaId), sayfa = tablo.getSheetByName('Günlük') || tablo.insertSheet('Günlük');
  var ilk = sayfa.getLastRow() === 0 ? [] : sayfa.getRange(1, 1, 1, BASLIK.length).getValues()[0];
  if (ilk.join('|') !== BASLIK.join('|')) {
    if (sayfa.getLastRow() > 0) sayfa.insertRowBefore(1);
    sayfa.getRange(1, 1, 1, BASLIK.length).setValues([BASLIK]);
  }
  return sayfa;
}

// Tarayıcıdan elle açılırsa hiçbir bilgi vermez
function doGet() { return ContentService.createTextOutput('ok'); }
