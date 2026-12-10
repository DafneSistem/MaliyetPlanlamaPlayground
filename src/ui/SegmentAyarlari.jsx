import { useState } from 'react';
import { SEC, SECIM_ALANLARI, SEGAD, secimMetni } from '../hesap/alanlar.js';

const SURE = [['ay', 'Süre farkı (ay)'], ['agIns', 'Paket dışı adam-gün/m² · inşaat'], ['agMek', 'Paket dışı adam-gün/m² · mekanik'], ['agElk', 'Paket dışı adam-gün/m² · elektrik']];

/* Segment ön ayarlarının düzenlendiği pencere: segment = malzeme seçimleri + süre + paket dışı adam-gün (kalite kademesi poz fiyatlarında).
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
          {SECIM_ALANLARI.map(k => (
            <div className="segrow" key={k}><label>{SEC[k].ad}</label>
              <select value={sg.secimler[k]} onChange={e => duzenle(p('secimler.' + k), e.target.value)}>{SEC[k].sec.map(o => <option key={o.k} value={o.k}>{o.ad}{secimMetni(C, k, o.k)}</option>)}</select></div>))}
          </div>
          <div className="segiki segalt">
            <div className="mut">İnce işler, tesisat ve elektrik pozlarının kalite kademesi (Ekonomik+ / Standart / A+) katsayı panelinde, Pozlar sekmesinde pozun kendi fiyatıdır.</div>
            <div><div className="kalt">Süre ve paket dışı adam-gün</div>
              {SURE.map(([k, ad]) => <div className="segrow" key={k}><label>{ad}</label>{sayi(p(k), sg[k])}</div>)}</div>
          </div>
        </div>
        <div className="btnrow"><button className="act" onClick={kapat}>Tamam</button></div>
      </div>
    </div>
  );
}
