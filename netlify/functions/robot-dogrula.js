/* POST /api/robot-dogrula { imza, vuruslar } → { belirtec } (20 dk geçerli oturum belirteci)
 * Her soru bir kez kullanılır (başarısız deneme de soruyu yakar); IP özeti başına saatte en çok 10 oturum. */
import { randomBytes } from 'node:crypto';
import { depo, sayac } from '../lib/depo.js';
import { dogrula, imzala } from '../lib/imza.js';
import { degerlendir } from '../lib/sekil.js';
import { hata, ipOzet, json, sir } from '../lib/ortak.js';

export default async (req, context) => {
  if (req.method !== 'POST') return hata('POST gerekli.', 405);
  if (!sir()) return hata('Sunucu yapılandırılmamış (ROBOT_SIRRI).', 500);
  let g; try { g = await req.json(); } catch (e) { return hata('Geçersiz istek.', 400); }
  const soru = dogrula(g?.imza, sir());
  if (!soru || soru.tip !== 'sekil') return hata('Soru geçersiz ya da süresi dolmuş. Yeni şekil isteyin.', 400);
  if (Date.now() - soru.iat < 1000) return hata('Çok hızlı. Yeniden deneyin.', 400);
  const d = depo('robot');
  if (await d.get('n-' + soru.id)) return hata('Bu soru zaten kullanıldı. Yeni şekil isteyin.', 400);
  await d.set('n-' + soru.id, '1');
  const s = degerlendir(soru.anahtar, g.vuruslar);
  if (!s.gecti) return json({ gecti: false, neden: s.neden }, 422);
  const ip = ipOzet(context?.ip), saat = new Date().toISOString().slice(0, 13);
  if (!(await sayac(d, `ip-${ip}-${saat}`, 10))) return hata('Bu saat için çok fazla doğrulama. Sonra deneyin.', 429);
  const iat = Date.now(), sure = 20 * 60e3;
  return json({ gecti: true, belirtec: imzala({ tip: 'oturum', id: randomBytes(8).toString('hex'), iat, exp: iat + sure }, sir()), sureSonu: iat + sure });
};
export const config = { path: '/api/robot-dogrula' };
