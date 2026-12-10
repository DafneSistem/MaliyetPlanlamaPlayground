/* POST /api/ai-sor { soru, belirtec, durum } → { cevap }
 * Soru-cevap modu: sistem bilgisi (lib/bilgi.js) + formun mevcut girdileri ile Gemini'ye sorar. Belirteç ve kota ai-doldur ile aynı. Sayısal sonuç verilmez/üretilmez. */
import { GoogleGenAI } from '@google/genai';
import { depo, sayac } from '../lib/depo.js';
import { dogrula } from '../lib/imza.js';
import { MAX_SORU, sor } from '../lib/ai.js';
import { gunlukle } from '../lib/gas.js';
import { gunAnahtari, hata, ipOzet, json, sir } from '../lib/ortak.js';

const OTURUM_LIMIT = 30;

export const hazirla = ({ istemci, gunluk }) => async (req, context) => {
  if (req.method !== 'POST') return hata('POST gerekli.', 405);
  if (!sir() || !process.env.GEMINI_API_KEY) return hata('Sunucu yapılandırılmamış.', 500);
  let g; try { g = await req.json(); } catch (e) { return hata('Geçersiz istek.', 400); }
  const oturum = dogrula(g?.belirtec, sir());
  if (!oturum || oturum.tip !== 'oturum') return json({ hata: 'Oturum geçersiz ya da süresi doldu.', robot: true }, 401);
  const soru = typeof g.soru === 'string' ? g.soru.trim() : '';
  if (!soru) return hata('Bir soru yazın.', 400);
  if (soru.length > MAX_SORU) return hata(`Soru en çok ${MAX_SORU} karakter olabilir.`, 400);
  const durum = typeof g.durum === 'string' ? g.durum.slice(0, 3000) : '';

  const d = depo('kota'), kota = parseInt(process.env.GUNLUK_KOTA || '300', 10);
  if (!(await sayac(d, 'oturum-' + oturum.id, OTURUM_LIMIT))) return hata('Bu oturum için çağrı sınırına ulaşıldı. Sayfayı yenileyip yeniden doğrulayın.', 429);
  if (!(await sayac(d, 'gun-' + gunAnahtari(), kota))) return hata('Günlük kullanım sınırına ulaşıldı. Yarın yeniden deneyin.', 429);

  const t0 = Date.now();
  let sonuc;
  try { sonuc = await sor({ soru, durum }, { istemci: istemci() }); }
  catch (e) { sonuc = { hata: 'Yapay zekâ servisine ulaşılamadı.', durum: 'servis-hatasi', denemeler: [] }; console.error('AI hatası:', e?.status, e?.message); }

  await gunluk({ zaman: new Date().toISOString(), prompt: soru, mod: 'sor', model: sonuc.model || '-', denemeler: (sonuc.denemeler || []).join(' > '), alanlar: '{}', notlar: (sonuc.cevap || '').slice(0, 300),
    girdi_jeton: sonuc.jeton?.girdi ?? 0, cikti_jeton: sonuc.jeton?.cikti ?? 0, sure_ms: Date.now() - t0, durum: sonuc.hata ? (sonuc.durum || 'hata') : 'ok', oturum: oturum.id, ip: ipOzet(context?.ip) });

  return sonuc.hata ? hata(sonuc.hata, 502) : json({ cevap: sonuc.cevap });
};
export default hazirla({ istemci: () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), gunluk: gunlukle });
export const config = { path: '/api/ai-sor' };
