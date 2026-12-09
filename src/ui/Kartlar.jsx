import { useState } from 'react';
import { useSayi } from './hareket.js';
import { PRESET } from '../hesap/alanlar.js';

export const fmt = n => Math.round(n).toLocaleString('tr-TR');
const bicimTL = v => fmt(v) + ' ₺', bicimSayi = fmt;

const HEDEF = [['Toplam', r => r.toplam, 62925017], ['İmalat', r => r.imalat, 47753675], ['GG', r => r.gg, 5252904],
  ['KDV', r => r.kdv, 9918438], ['Süre (ay)', r => r.ay, 13], ['Adam-gün', r => r.adamgun.top, 3225]];

export function Kartlar({ r, g }) {
  const toplam = useSayi(r.toplam, bicimTL), birim = useSayi(r.m2, bicimTL), ag = useSayi(r.adamgun.top, bicimSayi);
  return (
    <>
      <div className="tiles">
        <div className="tile main"><div className="l">Toplam (KDV dahil)</div><div className="v" id="t-toplam" ref={toplam} /><div className="s" id="t-m2">{fmt(r.m2)} ₺/m²</div></div>
        <div className="tile"><div className="l">Birim maliyet</div><div className="v" id="t-birim" ref={birim} /><div className="s">₺/m² · KDV dahil</div></div>
        <div className="tile"><div className="l">Yapım süresi (saha)</div><div className="v" id="t-ay">{r.ay} ay</div><div className="s" id="t-daire">{g.alan > 0 ? '~' + Math.round(g.alan / 120) + ' daire' : ''}</div></div>
        <div className="tile"><div className="l">Toplam adam-gün</div><div className="v" id="t-ag" ref={ag} /><div className="s" id="t-isci">ort. ~{r.adamgun.isciAvg} işçi/gün</div></div>
      </div>
      <div className="card satirlar">
        <div><span>İmalat (GG hariç)</span><b id="t-imalat">{fmt(r.imalat)} ₺</b></div><div><span>Genel gider</span><b id="t-gg">{fmt(r.gg)} ₺</b></div>
        <div><span>KDV</span><b id="t-kdv">{fmt(r.kdv)} ₺</b></div><div><span>Aralık ±%8</span><b id="t-aralik">{fmt(r.toplam * 0.92)} – {fmt(r.toplam * 1.08)}</b><i className="olcu" aria-hidden="true" /></div>
        <div><span>Kira yardımı</span><b id="t-kira">{fmt(r.dis.kira)} ₺</b><span>{fmt(r.dis.kiraBirim)} ₺ × {r.dis.malik} malik × {r.dis.kiraAy} ay</span></div>
        <div><span>Taşınma masrafı</span><b id="t-tasinma">{fmt(r.dis.tasinma)} ₺</b><span>{fmt(r.dis.tasinmaBirim)} ₺ × {r.dis.malik} malik (tek sefer)</span></div>
        <div><span>Dış maliyetler dahil toplam</span><b id="t-genel">{fmt(r.dis.genel)} ₺</b><span>İnşaat toplamı + kira + taşınma</span></div>
        <div className="mut not-metin"><b>Üstteki toplam yalnızca inşaat (yapım) maliyetidir.</b> Kira yardımı ve taşınma masrafı ayrıca eklenir (KDV'siz, nakit akışı dışı). Ruhsat, proje, yapı denetim, arsa, harçlar ve resmî giderler ile yüklenici kârı hariçtir. Süre yalnızca sahadaki yapım süresidir. Ön tahmindir.</div>
      </div>
    </>
  );
}

export function KontrolKarti({ r, g, f, katsayilar }) {
  const gk = { ...g, iksa: g.iksa == null ? katsayilar.ref.iksa : g.iksa };  // hızlı tahmin: iksa = ref.iksa
  const refGirdi = { alan: 1500, kat: 5, bina: 1, katy: 2.9, arsa: 0, nondaire: 0, bolge: 1, gg: 11, kdv: 20, iksa: 450, demir: 116, fbeton: 0, fdemir: 0, fhafriyat: 0 };
  const isDef = Object.keys(refGirdi).every(k => gk[k] === refGirdi[k]) && f.seg === 'A' && f.niz === 'b1' && f.otp === 'var' && f.hiz === 'normal'
    && Object.keys(PRESET.A).every(k => g[k] === PRESET.A[k]);
  return (
    <div className="card detay"><h2>Kontrol — varsayılan girdide eski çıktıyla uyum</h2>
      <div id="ref" className="mut">{isDef
        ? HEDEF.map(([a, fn, h]) => { const m = fn(r), ok = Math.abs(m - h) <= 1; return <span key={a}>{a}: <b>{fmt(m)}</b> / eski {fmt(h)} <span className={ok ? 'ok' : 'bad'}>{ok ? '✓' : 'Δ ' + fmt(m - h)}</span><br /></span>; })
        : 'Varsayılan girdide (1500 m², 5 kat, İstanbul, Standart, 1 bitişik, normal hız) eski örnekle karşılaştırma gösterilir: 62.925.017 ₺ · 13 ay · 3.225 adam-gün.'}</div></div>
  );
}

export function AylikTablo({ r }) {
  const n = r.ay, satirlar = [];
  let cum = 0;
  for (let i = 0; i < n + 3; i++) {
    const d = i < n ? r.cf.dIns[i] + r.cf.dMek[i] + r.cf.dElk[i] : 0; cum += d;
    const p = r.cf.pIns[i] + r.cf.pMek[i] + r.cf.pElk[i], v = i < n;
    satirlar.push(<tr key={i}><td>{i + 1}</td><td>{v ? fmt(d) : ''}</td><td>{v ? fmt(cum) : ''}</td><td>{fmt(p)}</td><td>{v ? r.wf.ins[i].toFixed(1) : ''}</td><td>{v ? r.wf.mek[i].toFixed(1) : ''}</td><td>{v ? r.wf.elk[i].toFixed(1) : ''}</td></tr>);
  }
  return (
    <div className="card detay"><h2>Aylık dağılım</h2>
      <div className="scroll"><table id="tbl"><tbody><tr><th>Ay</th><th>Üretim ₺</th><th>Kümülatif</th><th>Ödeme ₺</th><th>İşçi ins</th><th>mek</th><th>elk</th></tr>{satirlar}</tbody></table></div>
      <div className="mut kucuk">Üretim = KDV dahil aylık hakediş. Ödeme sütunu ödeme vadesini (hakediş oranı + teminat dilimleri) yansıtır.</div></div>
  );
}

export function CiktiJson({ r }) {
  const [msg, setMsg] = useState(''), metin = JSON.stringify(r, null, 1);
  const kopyala = () => {
    const no = () => { document.getElementById('out').select(); setMsg('Seçildi, Ctrl+C ile kopyalayın.'); };
    try { navigator.clipboard.writeText(metin).then(() => setMsg('Kopyalandı.'), no); } catch (e) { no(); }
  };
  return (
    <div className="card detay"><h2>Çıktı JSON (hesapla.php şeması)</h2><textarea id="out" readOnly style={{ minHeight: 140 }} value={metin} />
      <div className="btnrow"><button className="act" id="copy" onClick={kopyala}>Kopyala</button><span id="copymsg" className="mut">{msg}</span></div></div>
  );
}
