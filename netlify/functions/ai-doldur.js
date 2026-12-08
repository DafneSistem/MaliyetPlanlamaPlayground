/* POST /api/ai-doldur { prompt, belirtec, mod } → { alanlar, notlar }
 * Sıra: belirteç → uzunluk → kota (oturum + günlük) → Gemini model zinciri (güçlüden güçsüze, sessiz geçiş) → doğrulama → GAS günlüğü (GAS_URL/GAS_TOKEN yoksa sessizce atlanır).
 * Anahtarlar yalnız ortam değişkenlerinde. */
import { GoogleGenAI } from '@google/genai';
import { depo, sayac } from '../lib/depo.js';
import { dogrula } from '../lib/imza.js';
import { doldur, MAX_PROMPT } from '../lib/ai.js';
import { gunlukle } from '../lib/gas.js';
import { gunAnahtari, hata, ipOzet, json, sir } from '../lib/ortak.js';

const OTURUM_LIMIT = 30;

/* bağımlılıklar dışarıdan verilebilir (testte sahte istemci/günlük) */
export const hazirla = ({ istemci, gunluk }) => async (req, context) => {
  if (req.method !== 'POST') return hata('POST gerekli.', 405);
  if (!sir() || !process.env.GEMINI_API_KEY) return hata('Sunucu yapılandırılmamış.', 500);
  let g; try { g = await req.json(); } catch (e) { return hata('Geçersiz istek.', 400); }
  const oturum = dogrula(g?.belirtec, sir());
  if (!oturum || oturum.tip !== 'oturum') return json({ hata: 'Oturum geçersiz ya da süresi doldu.', robot: true }, 401);
  const prompt = typeof g.prompt === 'string' ? g.prompt.trim() : '';
  if (!prompt) return hata('Projeyi anlatan bir metin yazın.', 400);
  if (prompt.length > MAX_PROMPT) return hata(`Metin en çok ${MAX_PROMPT} karakter olabilir.`, 400);
  const mod = g.mod === 'hak' ? 'hak' : 'pro';

  const d = depo('kota'), kota = parseInt(process.env.GUNLUK_KOTA || '300', 10);
  if (!(await sayac(d, 'oturum-' + oturum.id, OTURUM_LIMIT))) return hata('Bu oturum için çağrı sınırına ulaşıldı. Sayfayı yenileyip yeniden doğrulayın.', 429);
  if (!(await sayac(d, 'gun-' + gunAnahtari(), kota))) return hata('Günlük kullanım sınırına ulaşıldı. Yarın yeniden deneyin.', 429);

  const t0 = Date.now();
  let sonuc;
  try { sonuc = await doldur({ prompt, mod }, { istemci: istemci() }); }
  catch (e) { sonuc = { hata: 'Yapay zekâ servisine ulaşılamadı.', durum: 'servis-hatasi', denemeler: [] }; console.error('AI hatası:', e?.status, e?.message); }

  await gunluk({ zaman: new Date().toISOString(), prompt, mod, model: sonuc.model || '-', denemeler: (sonuc.denemeler || []).join(' > '), alanlar: JSON.stringify(sonuc.alanlar || {}), notlar: (sonuc.notlar || []).join(' | '),
    girdi_jeton: sonuc.jeton?.girdi ?? 0, cikti_jeton: sonuc.jeton?.cikti ?? 0, sure_ms: Date.now() - t0, durum: sonuc.hata ? (sonuc.durum || 'hata') : 'ok', oturum: oturum.id, ip: ipOzet(context?.ip) });

  return sonuc.hata ? hata(sonuc.hata, 502) : json({ alanlar: sonuc.alanlar, notlar: sonuc.notlar });
};
export default hazirla({ istemci: () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), gunluk: gunlukle });
export const config = { path: '/api/ai-doldur' };
