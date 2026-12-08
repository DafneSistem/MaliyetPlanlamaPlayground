/* GET /api/robot-sor → { anahtar, ad, imza }: çizilecek şekil + 5 dk geçerli imzalı soru */
import { randomBytes } from 'node:crypto';
import { imzala } from '../lib/imza.js';
import { SEKILLER } from '../lib/sekil.js';
import { hata, json, sir } from '../lib/ortak.js';

export default async () => {
  if (!sir()) return hata('Sunucu yapılandırılmamış (ROBOT_SIRRI).', 500);
  const anahtarlar = Object.keys(SEKILLER), anahtar = anahtarlar[Math.floor(Math.random() * anahtarlar.length)], iat = Date.now();
  return json({ anahtar, ad: SEKILLER[anahtar].ad, imza: imzala({ tip: 'sekil', anahtar, id: randomBytes(8).toString('hex'), iat, exp: iat + 5 * 60e3 }, sir()) });
};
export const config = { path: '/api/robot-sor' };
