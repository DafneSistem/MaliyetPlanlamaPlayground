/* Yapay zekâ çıktısını forma uygulama (saf) + sunucu uçları için istemci yardımcıları.
 * AI yalnız form alanlarını (alanlar.js) değiştirebilir; katsayılara dokunan bir yol yoktur. */
import { aiDogrula, kurallar, paketUygula, SECIM_ALANLARI } from '../hesap/alanlar.js';

/* f: mevcut form durumu, alanlar: sunucudan gelen (aiDogrula'dan geçmiş) düz nesne.
 * Sıra: önce segment paketi, sonra ayrıntı alanları (kullanıcının açık isteği paketi ezer), en sonda kurallar. */
export function aiUygula(f, ham, mod, C) {
  const alanlar = aiDogrula(ham, mod), degisen = Object.keys(alanlar);
  let y = alanlar.seg ? paketUygula(f, alanlar.seg, C) : { ...f };
  for (const k of degisen) if (k !== 'seg') { y[k] = alanlar[k]; if (SECIM_ALANLARI.includes(k)) y.ozel = true; }
  return { form: kurallar(y), degisen };
}

const ISTEK = { headers: { 'Content-Type': 'application/json' } };
async function post(url, govde) {
  const y = await fetch(url, { method: 'POST', ...ISTEK, body: JSON.stringify(govde) });
  const j = await y.json().catch(() => ({}));
  return { ok: y.ok, durum: y.status, ...j };
}
export const robotSor = () => fetch('/api/robot-sor').then(y => y.json());
export const robotDogrula = (imza, vuruslar) => post('/api/robot-dogrula', { imza, vuruslar });
export const aiDoldur = (prompt, belirtec, mod) => post('/api/ai-doldur', { prompt, belirtec, mod });

/* oturum belirteci (sessionStorage; süresi dolunca temizlenir) */
const BK = 'maliyet.oturum';
export function belirtecOku() {
  try { const o = JSON.parse(sessionStorage.getItem(BK)); return o && o.sureSonu > Date.now() + 5000 ? o.belirtec : null; } catch (e) { return null; }
}
export const belirtecYaz = (belirtec, sureSonu) => { try { sessionStorage.setItem(BK, JSON.stringify({ belirtec, sureSonu })); } catch (e) { /* sessiz */ } };
export const belirtecSil = () => { try { sessionStorage.removeItem(BK); } catch (e) { /* sessiz */ } };
