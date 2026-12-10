import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/* `npm run dev` sırasında /api/* isteklerini netlify/functions içindeki gerçek işleyicilere yönlendirir (Netlify CLI gerekmez).
 * .env burada okunur ve yalnız sunucu sürecine verilir; tarayıcı paketine girmez. Yayında bunun yerine Netlify çalışır. */
function yerelApi(env) {
  const rotalar = { '/api/robot-sor': 'robot-sor', '/api/robot-dogrula': 'robot-dogrula', '/api/ai-doldur': 'ai-doldur', '/api/ai-sor': 'ai-sor' };
  return {
    name: 'yerel-api',
    configureServer(server) {
      Object.assign(process.env, env);
      server.middlewares.use(async (req, res, next) => {
        const ad = rotalar[req.url.split('?')[0]];
        if (!ad) return next();
        const govde = ['GET', 'HEAD'].includes(req.method) ? undefined : await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
        const modul = await server.ssrLoadModule(`/netlify/functions/${ad}.js`);  // dosya değişince yeniden yüklenir
        const y = await modul.default(new Request('http://localhost' + req.url, { method: req.method, body: govde }), { ip: req.socket.remoteAddress });
        res.writeHead(y.status, Object.fromEntries(y.headers));
        res.end(await y.text());
      });
    }
  };
}

export default defineConfig(({ mode }) => ({ plugins: [react(), yerelApi(loadEnv(mode, process.cwd(), ''))] }));
