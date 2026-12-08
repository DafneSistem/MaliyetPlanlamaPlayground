import { useCallback, useEffect, useRef, useState } from 'react';
import { robotDogrula, robotSor } from './ai.js';

const BOYUT = 240, MAX_NOKTA = 300;

/* "Robot değilim" kontrolü: küçük karede istenen şekli çizin. Eşleştirme sunucuda yapılır (düşük doğruluk kabul). */
export function RobotKontrol({ gecti, iptal }) {
  const tuval = useRef(null), vuruslar = useRef([]), cizim = useRef(false), t0 = useRef(0);
  const [soru, setSoru] = useState(null), [mesaj, setMesaj] = useState(''), [yukleniyor, setYukleniyor] = useState(false), [cizildi, setCizildi] = useState(false);

  const temizle = useCallback(() => {
    vuruslar.current = []; setCizildi(false);
    const c = tuval.current; if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
  }, []);
  const yeniSoru = useCallback(async (m = '') => {
    temizle(); setSoru(null); setMesaj(m);
    try { setSoru(await robotSor()); } catch (e) { setMesaj('Sunucuya ulaşılamadı.'); }
  }, [temizle]);
  useEffect(() => { yeniSoru(); }, [yeniSoru]);
  useEffect(() => { const k = e => { if (e.key === 'Escape') iptal(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [iptal]);

  useEffect(() => {  // yüksek yoğunluklu ekranda keskin çizgi
    const c = tuval.current, d = window.devicePixelRatio || 1; c.width = c.height = BOYUT * d;
    const x = c.getContext('2d'); x.scale(d, d); x.lineWidth = 3; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#025f1d';
  }, []);

  const nokta = e => { const r = tuval.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const bas = e => {
    if (!soru || yukleniyor) return;
    tuval.current.setPointerCapture(e.pointerId); cizim.current = true;
    if (!vuruslar.current.length) t0.current = performance.now();
    const [x, y] = nokta(e); vuruslar.current.push([[x, y, Math.round(performance.now() - t0.current)]]);
    const c = tuval.current.getContext('2d'); c.beginPath(); c.moveTo(x * BOYUT, y * BOYUT);
  };
  const hareket = e => {
    if (!cizim.current) return;
    const [x, y] = nokta(e), v = vuruslar.current.at(-1); v.push([x, y, Math.round(performance.now() - t0.current)]);
    const c = tuval.current.getContext('2d'); c.lineTo(x * BOYUT, y * BOYUT); c.stroke(); setCizildi(true);
  };
  const birak = () => { cizim.current = false; };

  const gonder = async () => {
    const toplam = vuruslar.current.reduce((s, v) => s + v.length, 0), adim = Math.max(1, Math.ceil(toplam / MAX_NOKTA));
    const v = vuruslar.current.map(s => s.filter((_, i) => i % adim === 0 || i === s.length - 1));  // seyrelt, son noktayı koru
    setYukleniyor(true);
    try {
      const y = await robotDogrula(soru.imza, v);
      if (y.ok && y.belirtec) { gecti(y.belirtec, y.sureSonu); return; }
      await yeniSoru(y.gecti === false ? 'Çizim eşleşmedi. Yeni şekli deneyin.' : (y.hata || 'Doğrulanamadı. Yeni şekli deneyin.'));
    } catch (e) { await yeniSoru('Sunucuya ulaşılamadı.'); }
    setYukleniyor(false);
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="robot-baslik" onMouseDown={e => { if (e.target === e.currentTarget) iptal(); }}>
      <div className="modal-kutu">
        <h2 id="robot-baslik">Robot olmadığınızı doğrulayın</h2>
        <p className="mut">{soru ? <>Kutuya tek çizgiyle bir <b>{soru.ad}</b> çizin. Tam olması gerekmez.</> : 'Yükleniyor…'}</p>
        <canvas ref={tuval} className="robot-tuval" style={{ width: BOYUT, height: BOYUT }} aria-label="Çizim alanı"
          onPointerDown={bas} onPointerMove={hareket} onPointerUp={birak} onPointerCancel={birak} />
        <div className="bad robot-mesaj" role="status">{mesaj}</div>
        <div className="btnrow">
          <button className="act" onClick={gonder} disabled={!soru || !cizildi || yukleniyor}>{yukleniyor ? 'Kontrol ediliyor…' : 'Doğrula'}</button>
          <button className="act ikincil" onClick={temizle} disabled={yukleniyor}>Temizle</button>
          <button className="act ikincil" onClick={iptal}>Vazgeç</button>
        </div>
      </div>
    </div>
  );
}
