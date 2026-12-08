/* Dört SVG grafiğin saf çizimi (örnek sayfadaki grafiklerin yeniden yapımı): Maliyet.calc çıktısı → SVG iç metni.
 * Üretilen metin yalnız sayılardan ve esc'lenmiş adlardan oluşur; bileşenler dangerouslySetInnerHTML ile basar.
 * Renkler CSS değişkenlerinden (--acc, --n1..--n3). */
const fmt = n => Math.round(n).toLocaleString('tr-TR');
const fmtM = n => (n / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + 'M';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const R = { ins: 'var(--acc)', mek: 'var(--n1)', elk: 'var(--n3)', kaba: 'var(--acc)', kabai: 'var(--n1)', ince: 'var(--n2)', cephe: 'var(--n3)', cubuk: 'var(--n3)', cizgi: 'var(--acc)' };

function eksen(svg, pl, pt, ch, W, pr, max, unit) {
  for (let g = 0; g <= 4; g++) {
    const y = pt + ch - ch * g / 4;
    svg.push(`<line class="grid" x1="${pl}" y1="${y}" x2="${W - pr}" y2="${y}"/><text class="tick" x="3" y="${y + 3}">${unit(max * g / 4)}</text>`);
  }
}

export function nakit(d, CF) {
  const cf = d.cf, ay = d.ay, grand = d.grand, W = 560, H = 230, pl = 44, pr = 14, pt = 16, pb = 28, cw = W - pl - pr, ch = H - pt - pb;
  const toplam = [], svg = [];
  for (let i = 0; i < ay; i++) toplam[i] = cf.dIns[i] + cf.dMek[i] + cf.dElk[i];
  const max = Math.max(...toplam, 1), X = i => pl + cw * i / ay, Y = v => pt + ch - ch * v / max, bw = cw / ay;
  eksen(svg, pl, pt, ch, W, pr, max, fmtM);
  for (let m = 0; m <= ay; m += Math.max(1, Math.round(ay / 7))) svg.push(`<text class="tick" x="${X(m)}" y="${H - 9}" text-anchor="middle">${m}.ay</text>`);
  if (CF === 'toplam') {
    toplam.forEach((v, i) => svg.push(`<rect x="${pl + i * bw + 1.5}" y="${Y(v)}" width="${Math.max(2, bw - 3)}" height="${Math.max(0, ch * v / max)}" rx="2" style="fill:${R.cubuk}" data-tip="${i + 1}. ay · üretim ${fmtM(v)}"/>`));
    const pk = toplam.indexOf(Math.max(...toplam));
    svg.push(`<text class="dlab" x="${pl + pk * bw + bw / 2}" y="${Y(toplam[pk]) - 3}" text-anchor="middle">${fmtM(toplam[pk])}</text>`);
  } else {
    for (let i = 0; i < ay; i++) {
      let taban = 0;
      [[cf.dIns[i], R.ins, 'İnşaat'], [cf.dMek[i], R.mek, 'Mekanik'], [cf.dElk[i], R.elk, 'Elektrik']].forEach(([v, c, ad]) => {
        taban += v; svg.push(`<rect x="${pl + i * bw + 1.5}" y="${Y(taban)}" width="${Math.max(2, bw - 3)}" height="${Math.max(0, ch * v / max)}" style="fill:${c}" data-tip="${i + 1}. ay · ${ad} ${fmtM(v)}"/>`);
      });
    }
  }
  let cum = 0, yol = `M ${X(0)} ${pt + ch}`; const nok = [];
  for (let i = 0; i < ay; i++) { cum += toplam[i]; const py = pt + ch - ch * cum / grand; yol += ` L ${X(i + 1)} ${py}`; nok.push([X(i + 1), py, cum]); }
  svg.push(`<path d="${yol}" fill="none" stroke-width="2" style="stroke:${R.cizgi}"/>`);
  nok.forEach(([px, py, cv], i) => svg.push(`<circle cx="${px}" cy="${py}" r="5" fill="transparent" data-tip="${i + 1}. ay · üretim kümülatif ${fmtM(cv)} (%${Math.round(cv / grand * 100)})"/>`));
  svg.push(`<text class="dlab" x="${pl + 4}" y="${pt + 9}">Toplam ${fmtM(grand)}</text>`);
  const leg = (CF === 'toplam' ? `<span><i style="background:${R.cubuk}"></i>Aylık üretim</span>`
    : `<span><i style="background:${R.ins}"></i>İnşaat</span><span><i style="background:${R.mek}"></i>Mek</span><span><i style="background:${R.elk}"></i>Elk</span>`)
    + `<span><i style="background:${R.cizgi}"></i>Üretim kümülatif</span>`;
  return { svg: svg.join(''), leg };
}

export function kirilim(d) {
  const W = 330, pl = 92, pr = 54, pt = 10, bh = 30, gap = 10, cw = W - pl - pr, toplam = d.disiplin.ins;
  const renk = { 'Kaba Yapı': R.kaba, 'Kaba İnce': R.kabai, 'İnce Yapı': R.ince, 'Cephe & Doğrama': R.cephe };
  const max = Math.max(...d.insKir.map(k => k.tl), 1), svg = [];
  d.insKir.forEach((k, i) => {
    const y = pt + i * (bh + gap), bw = cw * k.tl / max, pct = (k.tl / toplam * 100).toFixed(0);
    svg.push(`<text class="lab" x="${pl - 6}" y="${y + bh / 2 + 3}" text-anchor="end">${esc(k.ad)}</text>`
      + `<rect x="${pl}" y="${y}" width="${Math.max(1, bw)}" height="${bh}" rx="4" style="fill:${renk[k.ad] || R.ins}" data-tip="${esc(k.ad)} · ${fmtM(k.tl)} (%${pct})"/>`
      + `<text class="dlab" x="${pl + bw + 5}" y="${y + bh / 2 - 1}">${fmtM(k.tl)}</text><text class="tick" x="${pl + bw + 5}" y="${y + bh / 2 + 10}">%${pct}</text>`);
  });
  return svg.join('');
}

export function isci(d) {
  const ay = d.ay, W = 330, H = 180, pl = 30, pr = 10, pt = 12, pb = 22, cw = W - pl - pr, ch = H - pt - pb, { ins: I, mek: M, elk: E } = d.wf;
  const max = Math.max(...I.map((v, i) => v + M[i] + E[i]), 1), bw = cw / ay, Y = v => pt + ch - ch * v / max, svg = [];
  for (let g = 0; g <= 3; g++) { const y = pt + ch - ch * g / 3; svg.push(`<line class="grid" x1="${pl}" y1="${y}" x2="${W - pr}" y2="${y}"/><text class="tick" x="2" y="${y + 3}">${Math.round(max * g / 3)}</text>`); }
  for (let i = 0; i < ay; i++) {
    let taban = 0;
    [[I[i], R.ins, 'İnşaat'], [M[i], R.mek, 'Mekanik'], [E[i], R.elk, 'Elektrik']].forEach(([v, c, ad]) => {
      taban += v; svg.push(`<rect x="${pl + i * bw + 1}" y="${Y(taban)}" width="${Math.max(1.5, bw - 2)}" height="${Math.max(0, ch * v / max)}" style="fill:${c}" data-tip="${i + 1}. ay · ${ad} ~${Math.round(v)} işçi"/>`);
    });
  }
  svg.push(`<text class="dlab" x="${W - pr}" y="${pt + 8}" text-anchor="end">pik ~${Math.round(max)} işçi</text>`);
  for (let m = 0; m <= ay; m += Math.max(1, Math.round(ay / 5))) svg.push(`<text class="tick" x="${pl + m * bw}" y="${H - 8}" text-anchor="middle">${m}</text>`);
  const leg = `<span><i style="background:${R.ins}"></i>İnşaat</span><span><i style="background:${R.mek}"></i>Mek</span><span><i style="background:${R.elk}"></i>Elk</span>`;
  return { svg: svg.join(''), leg };
}

export function adamgun(d) {
  const W = 560, pl = 64, pr = 120, pt = 10, bh = 26, gap = 8, cw = W - pl - pr, a = d.adamgun, toplam = a.top || 1, svg = [];
  const max = Math.max(a.ins, a.mek, a.elk, 1);
  [['İnşaat', a.ins, R.ins], ['Mekanik', a.mek, R.mek], ['Elektrik', a.elk, R.elk]].forEach(([ad, v, c], i) => {
    const y = pt + i * (bh + gap), bw = cw * v / max;
    svg.push(`<text class="lab" x="${pl - 6}" y="${y + bh / 2 + 3}" text-anchor="end">${ad}</text>`
      + `<rect x="${pl}" y="${y}" width="${Math.max(1, bw)}" height="${bh}" rx="4" style="fill:${c}" data-tip="${ad} · ${fmt(v)} adam-gün (%${(v / toplam * 100).toFixed(0)})"/>`
      + `<text class="dlab" x="${pl + bw + 6}" y="${y + bh / 2 + 3}">${fmt(v)} ag · %${(v / toplam * 100).toFixed(0)}</text>`);
  });
  return svg.join('');
}
