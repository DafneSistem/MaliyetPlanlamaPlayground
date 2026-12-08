import { createHash } from 'node:crypto';

export const json = (govde, durum = 200) => new Response(JSON.stringify(govde), { status: durum, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
export const hata = (mesaj, durum) => json({ hata: mesaj }, durum);
export const sir = () => process.env.ROBOT_SIRRI || '';
// ham IP saklanmaz: sırla tuzlanmış kısa özet
export const ipOzet = (ip) => createHash('sha256').update(String(ip || '') + sir()).digest('hex').slice(0, 12);
export const gunAnahtari = (t = new Date()) => t.toISOString().slice(0, 10);
