/* HMAC imzalı kısa ömürlü belirteçler (robot sorusu ve oturum belirteci). Durum tutmaz; sır yalnız sunucuda. */
import { createHmac, timingSafeEqual } from 'node:crypto';

const mac = (p, sir) => createHmac('sha256', sir).update(p).digest();

export function imzala(yuk, sir) {
  const p = Buffer.from(JSON.stringify(yuk)).toString('base64url');
  return p + '.' + mac(p, sir).toString('base64url');
}

/* geçerli ve süresi dolmamışsa yükü, aksi halde null döner */
export function dogrula(belirtec, sir, simdi = Date.now()) {
  if (typeof belirtec !== 'string' || !sir) return null;
  const [p, s] = belirtec.split('.');
  if (!p || !s) return null;
  const beklenen = mac(p, sir), gelen = Buffer.from(s, 'base64url');
  if (gelen.length !== beklenen.length || !timingSafeEqual(gelen, beklenen)) return null;
  try { const yuk = JSON.parse(Buffer.from(p, 'base64url').toString()); return yuk.exp > simdi ? yuk : null; } catch (e) { return null; }
}
