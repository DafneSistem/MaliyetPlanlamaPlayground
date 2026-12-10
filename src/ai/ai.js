/* Yapay zekâ çıktısını forma uygulama (saf) + sunucu uçları için istemci yardımcıları.
 * AI yalnız form alanlarını (alanlar.js) değiştirebilir; katsayılara dokunan bir yol yoktur. */
import { aiDogrula, kurallar, paketUygula, PILL, SAYI, SEC, SECIM_ALANLARI } from '../hesap/alanlar.js';

/* f: mevcut form durumu, alanlar: sunucudan gelen (aiDogrula'dan geçmiş) düz nesne.
 * Sıra: önce segment paketi, sonra ayrıntı alanları (kullanıcının açık isteği paketi ezer), en sonda kurallar. */
export function aiUygula(f, ham, mod, C) {
  const alanlar = aiDogrula(ham, mod), degisen = Object.keys(alanlar);
  let y = alanlar.seg ? paketUygula(f, alanlar.seg, C) : { ...f };
  for (const k of degisen) if (k !== 'seg') { y[k] = alanlar[k]; if (SECIM_ALANLARI.includes(k)) y.ozel = true; }
  return { form: kurallar(y), degisen };
}

/* Soru-cevap için formun mevcut girdileri düz metin olarak (yalnız girdi ve seçim etiketleri; hesap sonucu gönderilmez) */
export function durumMetni(f) {
  const s = [];
  for (const k in SAYI) if (f[k] !== '' && f[k] != null) s.push(`${SAYI[k].ad}: ${f[k]}`);
  for (const k in PILL) s.push(`${PILL[k].ad}: ${PILL[k].sec.find(x => x.k === f[k])?.ad ?? f[k]}`);
  for (const k in SEC) s.push(`${SEC[k].ad}: ${SEC[k].sec.find(x => x.k === String(f[k]))?.ad ?? f[k]}`);
  return s.join('\n');
}

/* AI yanıtı (soru-cevap) HTML olarak gelir; yalnız izinli biçim etiketleri (özniteliksiz) geçer, diğer her şey düz metne çevrilir. Model yine de **kalın** yazarsa o da <b>'ye çevrilir. */
const IZINLI = new Set(['p', 'br', 'ul', 'ol', 'li', 'b', 'strong', 'i', 'em', 'code']);
const KACIS = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
export function htmlTemizle(ham) {
  const s = String(ham ?? '').replace(/^```(?:html)?\s*|\s*```$/g, '').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
  return s.split(/(<\/?[a-zA-Z][^>]*>)/).map(p => {
    const m = /^<(\/?)([a-zA-Z0-9]+)[^>]*>$/.exec(p);
    if (!m) return p.replace(/&(amp|lt|gt|quot|#39);/g, (x, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[k]).replace(/[&<>]/g, c => KACIS[c]);
    const t = m[2].toLowerCase();
    return IZINLI.has(t) ? (t === 'br' ? '<br>' : `<${m[1]}${t}>`) : '';
  }).join('');
}

const ISTEK = { headers: { 'Content-Type': 'application/json' } };
async function post(url, govde) {
  const y = await fetch(url, { method: 'POST', ...ISTEK, body: JSON.stringify(govde) });
  const j = await y.json().catch(() => ({}));
  return { ok: y.ok, durum: y.status, ...j };
}
export const robotSor = () => fetch('/api/robot-sor').then(y => y.json());
export const robotDogrula = (imza, vuruslar) => post('/api/robot-dogrula', { imza, vuruslar });
export const aiSor = (soru, belirtec, durum) => post('/api/ai-sor', { soru, belirtec, durum });
export const aiDoldur = (prompt, belirtec, mod) => post('/api/ai-doldur', { prompt, belirtec, mod });

/* oturum belirteci (sessionStorage; süresi dolunca temizlenir) */
const BK = 'maliyet.oturum';
export function belirtecOku() {
  try { const o = JSON.parse(sessionStorage.getItem(BK)); return o && o.sureSonu > Date.now() + 5000 ? o.belirtec : null; } catch (e) { return null; }
}
export const belirtecYaz = (belirtec, sureSonu) => { try { sessionStorage.setItem(BK, JSON.stringify({ belirtec, sureSonu })); } catch (e) { /* sessiz */ } };
export const belirtecSil = () => { try { sessionStorage.removeItem(BK); } catch (e) { /* sessiz */ } };
