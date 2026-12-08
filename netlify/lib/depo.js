/* Sayaç/nonce deposu: Netlify'da Netlify Blobs, yerelde/testte bellek. get → string|null, set(anahtar, string). */
import { getStore } from '@netlify/blobs';

const bellek = new Map();
const netlifyte = () => !!(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || globalThis.netlifyBlobsContext);

export function depo(ad) {
  if (netlifyte()) { const s = getStore(ad); return { get: k => s.get(k), set: (k, v) => s.set(k, v) }; }
  return { get: async k => bellek.get(ad + '/' + k) ?? null, set: async (k, v) => { bellek.set(ad + '/' + k, String(v)); } };
}

/* anahtar sayacını 1 artırır; sınır aşıldıysa false (Blobs'ta atomik değil: kota için yeterince doğru) */
export async function sayac(d, anahtar, sinir) {
  const n = parseInt(await d.get(anahtar) || '0', 10);
  if (n >= sinir) return false;
  await d.set(anahtar, n + 1);
  return true;
}
