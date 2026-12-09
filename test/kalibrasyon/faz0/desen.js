/* FAZ 0 desen keşfi: canli-veri.json üzerinde kırılma noktaları ve sabitler. Çıktı raporun kaynağıdır.   node test/kalibrasyon/faz0/desen.js */
import fs from 'node:fs';
const veri = JSON.parse(fs.readFileSync(new URL('canli-veri.json', import.meta.url), 'utf8')).sonuc.filter(x => x.cikti);
const by = Object.fromEntries(veri.map(x => [x.ad, x]));
const f = (x, d = 0) => x.toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: d });
const ins = x => x.cikti.disiplin.ins / x.girdi.alan / (x.girdi.bolge || 1);   // ₺/m², bölge çarpanından arındırılmış
const bas = b => console.log('\n=== ' + b + ' ===');

bas('1. Alan ölçeği: ins ₺/m² (A, 5 kat, 1 blok). Log-doğrusal bölgede Δins/Δln(alan) sabit mi?');
const al = veri.filter(x => /^alan=\d+$/.test(x.ad) || x.ad === 'taban').map(x => x).sort((a, b) => a.girdi.alan - b.girdi.alan);
let prev = null;
for (const x of al) { const v = ins(x); const sl = prev ? (v - prev.v) / (Math.log(x.girdi.alan) - Math.log(prev.a)) : NaN; console.log(String(x.girdi.alan).padStart(7), f(v).padStart(7), 'eğim/ln', isNaN(sl) ? '-' : f(sl).padStart(6), ' ay', String(x.cikti.ay).padStart(3)); prev = { v, a: x.girdi.alan }; }
{ // log-doğrusal bölgeyi 800–12000'e oturt, kalanı artık olarak göster
  const pts = al.filter(x => x.girdi.alan >= 800 && x.girdi.alan <= 12000); const xs = pts.map(x => Math.log(x.girdi.alan)), ys = pts.map(ins);
  const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; const b = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), a = my - b * mx;
  console.log(`\nlog-doğrusal oturum (800–12.000 m²): ins/m² = ${f(a)} ${b < 0 ? '−' : '+'} ${f(Math.abs(b), 1)}·ln(alan)   (kalıntı maks ${f(Math.max(...pts.map((x, i) => Math.abs(ys[i] - (a + b * xs[i])))), 1)} ₺)`);
  console.log('artık (gerçek − oturum): ' + al.map(x => `${x.girdi.alan}:${f(ins(x) - (a + b * Math.log(x.girdi.alan)))}`).join('  '));
  console.log('tavan: oturum değeri = ' + f(ins(by['alan=20000'])) + ' olduğu alan ≈ ' + f(Math.exp((ins(by['alan=20000']) - a) / b)) + ' m²');
}

bas('2. Kat eğrisi (3000 m²): ins ₺/m² ve 1/kat\'a göre eğim');
const kt = veri.filter(x => (/^kat=\d+$/.test(x.ad) || x.ad === 'taban')).sort((a, b) => a.girdi.kat - b.girdi.kat); prev = null;
for (const x of kt) { const v = ins(x), k = x.girdi.kat; console.log('kat', String(k).padStart(2), f(v).padStart(7), 'eğim/(1/kat)', prev ? f((v - prev.v) / (1 / k - 1 / prev.k)).padStart(8) : '       -', ' ay', x.cikti.ay, ' ag/m²', f(x.cikti.adamgun.top / 3000, 3)); prev = { v, k }; }

bas('3. Blok sayısı (basamak ₺/m² ve süre)');
for (const [e, al_] of [['@3000', 3000], ['@8000', 8000], ['@20000', 20000]]) { const L = veri.filter(x => x.ad.startsWith('bina=') && x.ad.endsWith(e)).sort((a, b) => a.girdi.bina - b.girdi.bina); console.log(e, L.map(x => `${x.girdi.bina}blok:${f(ins(x))}/${x.cikti.ay}ay`).join('  ')); }

bas('4. Süre (ay): alan × kat × hız × blok');
console.log('alan (kat5): ' + al.map(x => `${x.girdi.alan}:${x.cikti.ay}`).join(' '));
console.log('kat (3000): ' + kt.map(x => `${x.girdi.kat}:${x.cikti.ay}`).join(' '));
for (const a of [800, 3000, 8000, 30000]) { const t = a === 3000 ? by.taban : by['alan=' + a]; console.log(`hız @${a}: hızlı ${by['hiz=hizli' + (a === 3000 ? '' : '@' + a)]?.cikti.ay ?? '-'} / normal ${t.cikti.ay} / yavaş ${by['hiz=yavas' + (a === 3000 ? '' : '@' + a)]?.cikti.ay ?? '-'}`); }

bas('5. İlave / iksa birim çarpanı: Δins ₺/m² ÷ nominal ₺  (aynı ilave, farklı bağlam)');
const u = (adBase, ad, nom) => { const x = by[ad], b = by[adBase]; return f((ins(x) - ins(b)) / nom, 4); };
console.log('panjur 350: taban(3000/5kat)', u('taban', 'panjur=350', 350), '| @kat10', u('kat=10', 'panjur=350@kat10', 350), '| @800', u('alan=800', 'panjur=350@800', 350), '| @30000', u('alan=30000', 'panjur=350@30000', 350), '| E', (() => { const x = by['panjur=350@E'], b = by['seg=E']; return f((ins(x) - ins(b)) / 350, 4); })());
console.log('iksa(450→1100): taban', f((ins(by['iksa=1100']) - ins(by.taban)) / 650, 4), '| @800', f((ins(by['iksa=1100@800']) - ins(by['alan=800'])) / 650, 4), '| @kat10', f((ins(by['iksa=1100@kat10']) - ins(by['kat=10'])) / 650, 4));
console.log('ins/m² oranı (bağlam / taban):  kat10', f(ins(by['kat=10']) / ins(by.taban), 4), ' alan800', f(ins(by['alan=800']) / ins(by.taban), 4), ' alan30000', f(ins(by['alan=30000']) / ins(by.taban), 4));
console.log('cephe 2.0 Δ: taban', f(ins(by['cephe=2']) - ins(by.taban)), ' @kat10', f(ins(by['cephe=2@kat10']) - ins(by['kat=10'])), ' @E', f(ins(by['cephe=2@E']) - ins(by['seg=E'])));
console.log('katy 3.5 Δ: taban', f(ins(by['katy=3.5']) - ins(by.taban)), ' @kat10', f(ins(by['katy=3.5@kat10']) - ins(by['kat=10'])), ' @800', f(ins(by['katy=3.5@800']) - ins(by['alan=800'])), ' @E', f(ins(by['katy=3.5@E']) - ins(by['seg=E'])));

bas('6. Segment çarpanı (ins oranı, A\'ya göre) — alan ve kata göre sabit mi?');
for (const g of ['E', 'Aplus']) console.log(g, ['alan=500', 'alan=1500', 'alan=5000', 'alan=20000', 'alan=80000'].map(k => f(ins(by[k + '@' + g]) / ins(by[k]), 4)).join(' '), '| kat:', ['kat=2', 'kat=10', 'kat=20'].map(k => f(ins(by[k + '@' + g]) / ins(by[k]), 4)).join(' '), '| taban', f(ins(by['seg=' + g]) / ins(by.taban), 4));
console.log('B (taban)', f(ins(by['seg=B']) / ins(by.taban), 4), ' mek oranları E/B/A+:', ['E', 'B', 'Aplus'].map(g => f(by['seg=' + g].cikti.disiplin.mek / by.taban.cikti.disiplin.mek, 4)).join(' '), ' elk:', ['E', 'B', 'Aplus'].map(g => f(by['seg=' + g].cikti.disiplin.elk / by.taban.cikti.disiplin.elk, 4)).join(' '));

bas('7. Peyzaj = (arsa − alan/kat) × peyzaj × kur ?');
for (const x of veri.filter(v => v.girdi.arsa > 0 && v.girdi.peyzaj > 0 && v.ad.includes('arsa=')).slice(0, 12)) { const g = x.girdi, t = Math.max(0, g.arsa - g.alan / g.kat) * g.peyzaj * x.cikti.kur; console.log(x.ad.padEnd(26), 'site', f(x.cikti.peyzaj).padStart(11), ' formül', f(t).padStart(11), Math.abs(t - x.cikti.peyzaj) < 2 ? 'OK' : 'FARK'); }

bas('8. Daire dışı alan: doğrusal katsayı  (Δins_toplam / nd) / ins_ortalama(taban)');
for (const nd of [100, 300, 750, 1500, 2500]) { const x = by['nondaire=' + nd], t = by.taban; console.log(nd, 'ins', f((t.cikti.disiplin.ins - x.cikti.disiplin.ins) / nd / ins(t), 4), ' mek', f((t.cikti.disiplin.mek - x.cikti.disiplin.mek) / nd / (t.cikti.disiplin.mek / 3000), 4), ' elk', f((t.cikti.disiplin.elk - x.cikti.disiplin.elk) / nd / (t.cikti.disiplin.elk / 3000), 4)); }
console.log('otopark yok: ins oranı', f(ins(by['otp=yok']) / ins(by.taban), 4), ' (iksa 450 çıkarılınca:', f(ins(by['otp=yok']) / (ins(by.taban) - 450 * 1.4578), 4) + ')', ' ay', by['otp=yok'].cikti.ay, 'vs', by.taban.cikti.ay, ' ag/m²', f(by['otp=yok'].cikti.adamgun.top / 3000, 3));

bas('9. Fiyat override doğrusal eğimleri (Δimalat ₺/m² / Δfiyat)');
const sl = (a, b, key) => f((by[a].cikti.imalat - by[b].cikti.imalat) / 3000 / (by[a].girdi[key] - by[b].girdi[key]), 4);
console.log('fbeton eğim', sl('fbeton=6000', 'fbeton=3000', 'fbeton'), '₺/m² per ₺/m³ | fdemir eğim', sl('fdemir=40000', 'fdemir=20000', 'fdemir'), 'per ₺/ton | fhafriyat', sl('fhafriyat=1500', 'fhafriyat=300', 'fhafriyat'), 'per ₺/m³ | demir', sl('demir=200', 'demir=60', 'demir'), 'per kg/m³');
const fb0 = 3000 - (by['fbeton=3000'].cikti.imalat - by.taban.cikti.imalat) / 3000 / (6000 - 3000 > 0 ? ((by['fbeton=6000'].cikti.imalat - by['fbeton=3000'].cikti.imalat) / 3000 / 3000) : 1);
console.log('varsayılan fbeton ≈', f(fb0), '(imalat farkı 0 olan nokta); varsayılan fdemir ≈', f(20000 - (by['fdemir=20000'].cikti.imalat - by.taban.cikti.imalat) / 3000 / ((by['fdemir=40000'].cikti.imalat - by['fdemir=20000'].cikti.imalat) / 3000 / 20000)), '; varsayılan fhafriyat ≈', f(300 - (by['fhafriyat=300'].cikti.imalat - by.taban.cikti.imalat) / 3000 / ((by['fhafriyat=1500'].cikti.imalat - by['fhafriyat=300'].cikti.imalat) / 3000 / 1200)));
