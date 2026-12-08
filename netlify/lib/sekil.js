/* "Robot değilim" kontrolü: küçük karede istenen şekli çizmek. Eşleştirme sunucuda yapılır ($1 tanıyıcı benzeri:
 * yeniden örnekle → sınır kutusuna oturt → şablonla ortalama nokta uzaklığı). Eşik gevşektir: düşük doğrulukla
 * çizilse de geçer; amaç rastgele karalamayı ve çizim yapmayan betikleri elemektir (kararlı bir saldırgana karşı değil). */
const N = 48;
const dairePts = Array.from({ length: 97 }, (_, i) => { const a = -Math.PI / 2 + i / 96 * 2 * Math.PI; return [.5 + .5 * Math.cos(a), .5 + .5 * Math.sin(a)]; });
const yildizPts = [0, 2, 4, 1, 3, 0].map(k => { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; return [.5 + .5 * Math.cos(a), .5 + .5 * Math.sin(a)]; });
const sPts = Array.from({ length: 65 }, (_, i) => { const t = i / 64; return [.5 + .5 * Math.sin((t - .5) * 2 * Math.PI * .98) * -1, t]; });

/* kapali: şablonun başlangıç noktası serbest (çizim herhangi bir köşeden başlayabilir) */
export const SEKILLER = {
  daire: { ad: 'daire', kapali: true, nokta: dairePts },
  ucgen: { ad: 'üçgen', kapali: true, nokta: [[.5, 0], [1, 1], [0, 1], [.5, 0]] },
  yildiz: { ad: 'yıldız (tek çizgiyle, beş köşeli)', kapali: true, nokta: yildizPts },
  zikzak: { ad: 'zikzak', kapali: false, nokta: [[0, 1], [.25, 0], [.5, 1], [.75, 0], [1, 1]] },
  s: { ad: 'S harfi', kapali: false, nokta: sPts }
};

const uzak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function yenidenOrnekle(nokta, n = N) {
  let L = 0; for (let i = 1; i < nokta.length; i++) L += uzak(nokta[i - 1], nokta[i]);
  if (L === 0) return null;
  const aralik = L / (n - 1), cikti = [nokta[0]], p = nokta.map(x => [x[0], x[1]]); let D = 0;
  for (let i = 1; i < p.length; i++) {
    let d = uzak(p[i - 1], p[i]);
    while (D + d >= aralik && cikti.length < n) {
      const t = (aralik - D) / d, q = [p[i - 1][0] + t * (p[i][0] - p[i - 1][0]), p[i - 1][1] + t * (p[i][1] - p[i - 1][1])];
      cikti.push(q); p.splice(i, 0, q); d = uzak(q, p[i + 1]); D = 0; i++;
    }
    D += d;
  }
  while (cikti.length < n) cikti.push(p[p.length - 1]);
  return cikti.slice(0, n);
}

export function kutuyaOturt(nokta) {
  const xs = nokta.map(p => p[0]), ys = nokta.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  return { w, h, nokta: nokta.map(p => [(p[0] - x0) / (w || 1), (p[1] - y0) / (h || 1)]) };
}

const ort = (a, b) => a.reduce((s, p, i) => s + uzak(p, b[i]), 0) / a.length;

/* çizim (kutuya oturtulmuş, N nokta) ile şablon arasındaki en küçük ortalama uzaklık */
export function uzaklik(ciz, sekil) {
  const s = kutuyaOturt(yenidenOrnekle(sekil.nokta)).nokta;
  const sablon = sekil.kapali ? s.slice(0, -1).concat([s[0]]) : s;
  let en = Infinity;
  const dene = (c) => {
    if (!sekil.kapali) { en = Math.min(en, ort(c, sablon)); return; }
    const cekirdek = sablon.slice(0, -1);
    for (let k = 0; k < cekirdek.length; k++) en = Math.min(en, ort(c, Array.from({ length: N }, (_, i) => cekirdek[(i + k) % cekirdek.length])));
  };
  dene(ciz); dene([...ciz].reverse());
  return en;
}

export const ESIK = 0.16, MIN_KUTU = 0.25;

/* vuruslar: [[ [x,y,t_ms], ... ], ...] — x,y tuval oranı (0–1). Dönüş: { gecti, neden, mesafe } */
export function degerlendir(sekilAnahtar, vuruslar) {
  const sekil = SEKILLER[sekilAnahtar];
  if (!sekil || !Array.isArray(vuruslar) || vuruslar.length < 1 || vuruslar.length > 4) return { gecti: false, neden: 'gecersiz' };
  let toplam = 0;
  for (const v of vuruslar) {
    if (!Array.isArray(v)) return { gecti: false, neden: 'gecersiz' };
    toplam += v.length;
    for (const p of v) if (!Array.isArray(p) || p.length < 3 || !p.every(Number.isFinite) || p[0] < -.1 || p[0] > 1.1 || p[1] < -.1 || p[1] > 1.1) return { gecti: false, neden: 'gecersiz' };
  }
  if (toplam < 15 || toplam > 3000) return { gecti: false, neden: 'nokta-sayisi' };
  const tum = vuruslar.flat();
  for (let i = 1; i < tum.length; i++) if (tum[i][2] < tum[i - 1][2]) return { gecti: false, neden: 'zaman' };
  const sure = tum[tum.length - 1][2] - tum[0][2];
  if (sure < 400 || sure > 60000) return { gecti: false, neden: 'sure' };
  const yol = yenidenOrnekle(tum.map(p => [p[0], p[1]]));
  if (!yol) return { gecti: false, neden: 'hareketsiz' };
  const k = kutuyaOturt(yol);
  if (k.w < MIN_KUTU || k.h < MIN_KUTU) return { gecti: false, neden: 'kucuk' };
  const mesafe = uzaklik(k.nokta, sekil);
  const enIyi = Object.keys(SEKILLER).reduce((a, b) => uzaklik(k.nokta, SEKILLER[b]) < uzaklik(k.nokta, SEKILLER[a]) ? b : a);
  return { gecti: mesafe <= ESIK && enIyi === sekilAnahtar, neden: mesafe <= ESIK ? (enIyi === sekilAnahtar ? 'ok' : 'baska-sekil') : 'uzak', mesafe };
}
