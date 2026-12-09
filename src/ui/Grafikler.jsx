import { useMemo, useState } from 'react';
import { adamgun, isci, kirilim, nakit } from './grafikler.js';
import { Bilgi } from './Bilgi.jsx';

/* fare ipucu: svg üzerindeki [data-tip] öğeleri, sayfadaki #tip kutusunu kullanır */
const tipProps = {
  onMouseMove(e) {
    const tip = document.getElementById('tip'), t = e.target.closest('[data-tip]');
    if (!tip) return;
    if (!t) { tip.style.opacity = '0'; return; }
    tip.textContent = t.getAttribute('data-tip'); tip.style.opacity = '1';
    let x = e.clientX + 12; const w = tip.offsetWidth; if (x + w > window.innerWidth - 8) x = e.clientX - w - 12;
    tip.style.left = x + 'px'; tip.style.top = (e.clientY - 10) + 'px';
  },
  onMouseLeave() { const tip = document.getElementById('tip'); if (tip) tip.style.opacity = '0'; }
};
const Svg = ({ id, viewBox, html, par = 'xMidYMid meet' }) => <svg id={id} viewBox={viewBox} preserveAspectRatio={par} {...tipProps} dangerouslySetInnerHTML={{ __html: html }} />;

export function NakitKarti({ r }) {
  const [cf, setCf] = useState('toplam');
  const g = useMemo(() => nakit(r, cf), [r, cf]);
  return (
    <div className="card"><div className="ct"><h2>Nakit akış (aylık + kümülatif)</h2>
      <div className="mini"><button className={'mbtn' + (cf === 'toplam' ? ' on' : '')} id="cf-t" onClick={() => setCf('toplam')}>Toplam</button>
        <button className={'mbtn' + (cf === 'disiplin' ? ' on' : '')} id="cf-d" onClick={() => setCf('disiplin')}>Disiplin</button></div></div>
      <div className="leg" id="cfleg" dangerouslySetInnerHTML={{ __html: g.leg }} />
      <Svg id="cfsvg" viewBox="0 0 560 230" html={g.svg} />
    </div>
  );
}

export function KirilimKarti({ r }) {
  const html = useMemo(() => kirilim(r), [r]);
  return <div className="card"><h2>İnşaat maliyet kırılımı<Bilgi id="kirilim" /></h2><Svg id="insvg" viewBox="0 0 330 180" html={html} /></div>;
}

export function IsciKarti({ r }) {
  const g = useMemo(() => isci(r), [r]);
  return (
    <div className="card"><h2>Aylık işçi sayısı (disiplin)</h2>
      <div className="leg" id="wfleg" dangerouslySetInnerHTML={{ __html: g.leg }} />
      <Svg id="wfsvg" viewBox="0 0 330 180" html={g.svg} />
    </div>
  );
}

export function AdamGunKarti({ r }) {
  const html = useMemo(() => adamgun(r), [r]);
  return <div className="card detay"><h2>Adam-gün · disiplin bazlı</h2><Svg id="agsvg" viewBox="0 0 560 120" html={html} par="xMinYMid meet" /></div>;
}
