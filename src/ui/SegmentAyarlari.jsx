import { useState } from 'react';
import { SEC, SECIM_ALANLARI, SEGAD, secimMetni } from '../hesap/alanlar.js';

const KALITE = [['ins', 'İnşaat'], ['mek', 'Mekanik'], ['elk', 'Elektrik']];
const SURE = [['ay', 'Süre farkı (ay)'], ['agIns', 'Adam-gün çarpanı · inşaat'], ['agMek', 'Adam-gün çarpanı · mekanik'], ['agElk', 'Adam-gün çarpanı · elektrik']];

/* Segment ön ayarlarının düzenlendiği pencere: segment = malzeme seçimleri + kalite oranları + süre/adam-gün.
 * Değişiklik katsayı setine (segment.<id>.*) yazılır; "Özel" form durumu buraya bağlı değildir. */
export function SegmentAyarlari({ C, duzenle, ilk, kapat }) {
  const [s, setS] = useState(ilk);
  const sg = C.segment[s], p = a => `segment.${s}.${a}`;
  const sayi = (yol, v) => <input type="number" step="any" value={v} onChange={e => { const n = parseFloat(e.target.value); if (isFinite(n)) duzenle(yol, n); }} />;
  return (
    <div className="modal" onClick={kapat}>
      <div className="modal-kutu segkutu" role="dialog" aria-label="Segment ayarları" onClick={e => e.stopPropagation()}>
        <h2>Segment ayarları<button className="kx" onClick={kapat} title="Kapat">×</button></h2>
        <p className="mut">Segment, bir malzeme kombinasyonudur: seçtiğinizde formdaki seçimler buradaki değerlere ayarlanır. Formdan herhangi bir seçimi değiştirirseniz segment "Özel"e geçer.</p>
        <div className="pills">{Object.keys(C.segment).map(k => <button key={k} className={'pill' + (s === k ? ' on' : '')} onClick={() => setS(k)}>{SEGAD[k] || C.segment[k].ad}</button>)}</div>
        <div className="seggov">
          <div className="kalt">Malzeme seçimleri</div>
          <div className="segiki">
          {SECIM_ALANLARI.filter(k => k !== 'iksa').map(k => (
            <div className="segrow" key={k}><label>{SEC[k].ad}</label>
              <select value={sg.secimler[k]} onChange={e => duzenle(p('secimler.' + k), e.target.value)}>{SEC[k].sec.map(o => <option key={o.k} value={o.k}>{o.ad}{secimMetni(C, k, o.k)}</option>)}</select></div>))}
          </div>
          <div className="segiki segalt">
            <div><div className="kalt">Kalite oranı (kalite kalemlerinin çarpanı)</div>
              {KALITE.map(([k, ad]) => <div className="segrow" key={k}><label>{ad}</label>{sayi(p('kalite.' + k), sg.kalite[k])}</div>)}</div>
            <div><div className="kalt">Süre ve adam-gün</div>
              {SURE.map(([k, ad]) => <div className="segrow" key={k}><label>{ad}</label>{sayi(p(k), sg[k])}</div>)}</div>
          </div>
        </div>
        <div className="btnrow"><button className="act" onClick={kapat}>Tamam</button></div>
      </div>
    </div>
  );
}
