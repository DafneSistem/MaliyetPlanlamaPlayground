/* Kullanım günlüğü: Google Apps Script web uygulamasına token'lı POST. Sunucudan sunucuya olduğu için CORS gerekmez.
 * Günlük yazılamazsa kullanıcı etkilenmez (hata yutulur). GAS_URL tanımlı değilse hiçbir şey yapmaz. */
export async function gunlukle(kayit, { url = process.env.GAS_URL, token = process.env.GAS_TOKEN, istek = fetch } = {}) {
  if (!url || !token) return false;
  try {
    const y = await istek(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token, ...kayit }), redirect: 'follow', signal: AbortSignal.timeout(3000) });
    return y.ok;
  } catch (e) { return false; }
}
