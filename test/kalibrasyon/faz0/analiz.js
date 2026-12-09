/* FAZ 0 analizi: canli-veri.json → (A) kimlik/özdeşlik kontrolleri, (B) tek-girdi süpürme tabloları, (C) mevcut modelimizle sapma.
 *   node test/kalibrasyon/faz0/analiz.js [bolum: A|B|C|hepsi] */
import fs from 'node:fs';
import { calc } from '../../../src/hesap/model.js';

const dir = new URL('.', import.meta.url);
const veri = JSON.parse(fs.readFileSync(new URL('canli-veri.json', dir), 'utf8')).sonuc.filter(x => x.cikti);
const C = JSON.parse(fs.readFileSync(new URL('../../../src/katsayi/setler/varsayilan.json', import.meta.url), 'utf8')).katsayilar;
const by = Object.fromEntries(veri.map(x => [x.ad, x]));
const bol = process.argv[2] || 'hepsi';
const f = (x, d = 0) => (x == null || !isFinite(x)) ? '-' : x.toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: d });
const pct = x => (x >= 0 ? '+' : '') + (x * 100).toFixed(1) + '%';
const sum = a => a.reduce((x, y) => x + y, 0);
const bas = (b) => console.log('\n=== ' + b + ' ===');
const W = 24;
const sat = x => { const o = x.cikti, g = x.girdi, a = g.alan; return { ad: x.ad, alan: a, kat: g.kat, bina: g.bina, ins: o.disiplin.ins, mek: o.disiplin.mek, elk: o.disiplin.elk, imalat: o.imalat, toplam: o.toplam, ay: o.ay, ag: o.adamgun.top, agi: o.adamgun.ins, agm: o.adamgun.mek, age: o.adamgun.elk, isci: o.adamgun.isciAvg, bolge: g.bolge || 1 }; };

if (bol === 'A' || bol === 'hepsi') {
  bas('A. Kimlik kontrolleri (tüm ' + veri.length + ' senaryo; maksimum mutlak sapma)');
  let m = { imalat: 0, gg: 0, kdv: 0, toplam: 0, m2: 0, kir: 0, agtop: 0, agwf: 0, aralik: 0, cf: 0, mek: 0, elk: 0 };
  for (const x of veri) {
    const o = x.cikti, g = x.girdi, d = o.disiplin;
    m.imalat = Math.max(m.imalat, Math.abs(o.imalat - (d.ins + d.mek + d.elk)));
    m.gg = Math.max(m.gg, Math.abs(o.gg - o.imalat * g.gg / 100));
    m.kdv = Math.max(m.kdv, Math.abs(o.kdv - (o.imalat + o.gg * .35) * g.kdv / 100));
    m.toplam = Math.max(m.toplam, Math.abs(o.toplam - (o.imalat + o.gg + o.kdv)));
    m.m2 = Math.max(m.m2, Math.abs(o.m2 - o.toplam / g.alan));
    m.kir = Math.max(m.kir, Math.abs(sum(o.insKir.map(k => k.tl)) - d.ins));
    m.agtop = Math.max(m.agtop, Math.abs(o.adamgun.top - (o.adamgun.ins + o.adamgun.mek + o.adamgun.elk)));
    m.agwf = Math.max(m.agwf, Math.abs(o.adamgun.top - 24 * sum(['ins', 'mek', 'elk'].map(k => sum(o.wf[k])))));
    m.cf = Math.max(m.cf, Math.abs(sum(o.cf.dIns) + sum(o.cf.dMek) + sum(o.cf.dElk) - o.toplam));
  }
  console.log(Object.entries(m).filter(([, v]) => v || true).map(([k, v]) => k + '=' + v.toPrecision(3)).join('  '));
  const ayK = [...new Set(veri.map(x => x.cikti.cf.dIns.length === x.cikti.ay))];
  console.log('cf uzunluğu = ay ?', ayK.join(','), '| kur:', [...new Set(veri.map(x => x.cikti.kur))].join(','), '| ver:', [...new Set(veri.map(x => x.cikti.ver))].join(','));
  // mek/elk ₺/m² : alana, bolgeye, kata, otoparka bağlı mı?
  const mk = veri.map(x => { const s = sat(x); return [x.ad, s.mek / s.alan / s.bolge, s.elk / s.alan / s.bolge]; });
  const uniq = (i) => [...new Set(mk.map(r => r[i].toFixed(2)))];
  console.log('mek ₺/m²/bölge farklı değer sayısı:', uniq(1).length, ' elk:', uniq(2).length);
  console.log('  mek örnekleri:', uniq(1).slice(0, 8).join(' | '));
  console.log('  elk örnekleri:', uniq(2).slice(0, 8).join(' | '));
  const sapkalar = mk.filter(r => Math.abs(r[1] - mk[0][1]) > 1).slice(0, 12).map(r => r[0] + ':' + r[1].toFixed(0)).join(' ');
  console.log('  mek taban dışı senaryolar:', sapkalar || 'yok');
}

if (bol === 'B' || bol === 'hepsi') {
  const tablo = (baslik, on, olc = 'alan') => {
    bas('B. ' + baslik);
    console.log('ad'.padEnd(W), 'alan'.padStart(8), 'kat'.padStart(4), 'ins₺/m²/b'.padStart(10), 'mek₺/m²/b'.padStart(10), 'imalat₺/m²/b'.padStart(13), 'ay'.padStart(4), 'ag/m²'.padStart(7), 'agI/m²'.padStart(7), 'işçi'.padStart(5));
    for (const x of veri.filter(v => on(v.ad))) { const s = sat(x); console.log(x.ad.padEnd(W), f(s.alan).padStart(8), String(s.kat).padStart(4), f(s.ins / s.alan / s.bolge).padStart(10), f(s.mek / s.alan / s.bolge).padStart(10), f(s.imalat / s.alan / s.bolge).padStart(13), String(s.ay).padStart(4), f(s.ag / s.alan, 3).padStart(7), f(s.agi / s.alan, 3).padStart(7), String(s.isci).padStart(5)); }
  };
  tablo('alan süpürmesi (taban: A, 5 kat, 1 blok)', n => n === 'taban' || /^alan=\d+$/.test(n));
  tablo('kat süpürmesi (3000 m²)', n => n === 'taban' || /^kat=\d+$/.test(n));
  tablo('blok süpürmesi (8000 m², 5 kat)', n => /^bina=/.test(n));
  tablo('kat yüksekliği', n => n === 'taban' || /^katy=/.test(n));
  tablo('nizam / otopark / daire dışı / hız / bölge / segment', n => /^(niz|otp|nondaire|hiz|bolge|seg)=/.test(n) || n === 'taban');
  tablo('alan × segment (E/Aplus)', n => /^alan=\d+@/.test(n));
  tablo('kat × alan', n => /^kat=\d+@/.test(n));
  bas('B2. Paket bileşenleri tek tek: etki = Δ(ins₺/m²) / taban ins₺/m²   (ay/ag değişimi de)');
  const t = sat(by.taban), tm = t.ins / t.alan;
  for (const x of veri.filter(v => /^(cephe|dograma|korkuluk|parke|islak|cati|asansor|beton|panjur|kapidolap|tezgah|asmatavan|klima|ankastre|akilli|ges)=/.test(v.ad))) { const s = sat(x); console.log(x.ad.padEnd(W), 'Δins ₺/m²', f((s.ins - t.ins) / s.alan).padStart(8), ' oran', pct(s.ins / t.ins - 1).padStart(8), ' Δmek', f(s.mek - t.mek).padStart(4), ' Δay', s.ay - t.ay, ' Δag/m²', f((s.ag - t.ag) / s.alan, 4)); }
  bas('B3. İksa / fiyat / demir / arsa / GG / KDV (Δ imalat ₺/m², tabana göre)');
  for (const x of veri.filter(v => /^(iksa|fbeton|fdemir|fhafriyat|demir|arsa|gg|kdv)=/.test(v.ad))) { const s = sat(x), g = x.girdi; const tb = x.ad.includes('@800') ? sat(by['alan=800']) : x.ad.includes('@kat10') ? sat(by['kat=10']) : t; console.log(x.ad.padEnd(W), 'Δimalat ₺/m²', f((s.imalat - tb.imalat) / s.alan).padStart(9), ' Δay', s.ay - tb.ay, ' Δag/m²', f((s.ag - tb.ag) / s.alan, 4), ' peyzaj₺', f(x.cikti.peyzaj), ' gg', f(x.cikti.gg), ' kdv', f(x.cikti.kdv)); }
}

if (bol === 'C' || bol === 'hepsi') {
  bas('C. Mevcut modelimiz (varsayilan.json) ↔ canlı site');
  const gruplar = {};
  const hesap = x => { try { return calc({ ...x.girdi, malik: null, kiraAy: null, kira: null, tasinma: null }, C); } catch (e) { return null; } };
  for (const x of veri) {
    const r = hesap(x); if (!r) continue; const o = x.cikti;
    const gr = x.ad.startsWith('rastgele') ? 'rastgele' : x.ad.split(/[=@]/)[0];
    (gruplar[gr] ||= []).push({ ad: x.ad, d: r.toplam / o.toplam - 1, di: r.imalat / o.imalat - 1, ay: r.ay - o.ay, dag: r.adamgun.top / o.adamgun.top - 1 });
  }
  const mape = a => a.reduce((s, v) => s + Math.abs(v), 0) / a.length;
  console.log('grup'.padEnd(14), 'n'.padStart(3), 'ort|Δtoplam|'.padStart(13), 'ort|Δimalat|'.padStart(13), 'ort|Δay|'.padStart(9), 'ort|Δag|'.padStart(9));
  const hepsi = [];
  for (const [g, a] of Object.entries(gruplar)) { hepsi.push(...a); console.log(g.padEnd(14), String(a.length).padStart(3), pct(mape(a.map(x => x.d))).padStart(13), pct(mape(a.map(x => x.di))).padStart(13), f(mape(a.map(x => x.ay)), 1).padStart(9), pct(mape(a.map(x => x.dag))).padStart(9)); }
  console.log('TÜMÜ'.padEnd(14), String(hepsi.length).padStart(3), pct(mape(hepsi.map(x => x.d))).padStart(13), pct(mape(hepsi.map(x => x.di))).padStart(13), f(mape(hepsi.map(x => x.ay)), 1).padStart(9), pct(mape(hepsi.map(x => x.dag))).padStart(9));
  const kotu = [...hepsi].sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 12);
  console.log('\nen büyük 12 toplam sapması:', kotu.map(k => `${k.ad} ${pct(k.d)}`).join(' · '));
}
