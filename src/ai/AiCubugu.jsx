import { useEffect, useRef, useState } from 'react';
import { aiDoldur, belirtecOku, belirtecSil, belirtecYaz } from './ai.js';
import { suprme } from '../ui/hareket.js';
import { RobotKontrol } from './RobotKontrol.jsx';
import { DIS_MALIYET } from '../hesap/model.js';

const ORNEK = 'Örn. Kadıköy\'de 2.400 m² arsa, 7 katlı, otoparklı, orta-üst segment, hızlı bitsin';

// AI bu alanları kendiliğinden doldurmaz (varsayılan otomatik değerler kalır); her AI sonucunda kullanıcıya kontrol hatırlatılır.
const DIS_NOT = 'Kira yardımı (süre, malik sayısı) ve taşınma masrafı otomatik değerlerle hesaplandı; Detaylı Analiz › "Dış maliyetler" bölümünden kontrol edin.';

/* Projeyi serbest metinle anlat → Enter → AI bina bilgilerini seçer (katsayılara dokunmaz). uygula(alanlar): Promise */
export function AiCubugu({ mod, uygula }) {
  const [metin, setMetin] = useState(''), [bekle, setBekle] = useState(false), [hata, setHata] = useState(''), [notlar, setNotlar] = useState([]), [robot, setRobot] = useState(false);
  const bekleyen = useRef(''), yuk = useRef(null);
  useEffect(() => (bekle ? suprme(yuk.current) : undefined), [bekle]);

  async function calistir(prompt) {
    const b = belirtecOku();
    if (!b) { bekleyen.current = prompt; setRobot(true); return; }
    setBekle(true); setHata(''); setNotlar([]);
    let y;
    try { y = await aiDoldur(prompt, b, mod); } catch (e) { y = { ok: false, durum: 0 }; }
    if (y.durum === 401) { belirtecSil(); bekleyen.current = prompt; setBekle(false); setRobot(true); return; }
    if (!y.ok) {
      setBekle(false);
      setHata(y.hata || (y.durum === 404 || y.durum === 0 ? 'AI servisine ulaşılamadı. Uygulamayı "netlify dev" ile ya da yayındaki adresten açın.' : 'Bir sorun oluştu. Yeniden deneyin.'));
      return;
    }
    const bos = !y.alanlar || !Object.keys(y.alanlar).length;
    if (bos) setHata('Metinden doldurulacak bina bilgisi çıkarılamadı. Alan, kat ya da segment gibi bilgileri ekleyin.');
    else await uygula(y.alanlar);
    setNotlar([...(y.notlar || []), ...(bos || !DIS_MALIYET ? [] : [DIS_NOT])]); setBekle(false);
  }
  const gonder = () => { const p = metin.trim(); if (p && !bekle) calistir(p); };

  return (
    <div className={'card aibar' + (bekle ? ' bekle' : '')}>
      <label htmlFor="aiprompt" className="aietiket">Projeyi anlatın, bina bilgilerini sizin yerinize seçelim</label>
      <div className="aisatir">
        <textarea id="aiprompt" rows={2} maxLength={500} value={metin} placeholder={ORNEK} disabled={bekle}
          onChange={e => setMetin(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gonder(); } }} />
        <button className="act" id="aidoldur" onClick={gonder} disabled={bekle || !metin.trim()}>
          {bekle ? 'Hazırlanıyor…' : <>Doldur<svg className="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4v7a4 4 0 0 1-4 4H4M9 10l-5 5 5 5" /></svg></>}</button>
      </div>
      <div className="aisup" aria-hidden="true"><i ref={yuk} /></div>
      {hata && <div className="bad aimsg" role="alert">{hata}</div>}
      {notlar.length > 0 && <ul className="ainot">{notlar.map((n, i) => <li key={i}>{n}</li>)}</ul>}
      <div className="hint">Metin yapay zekâ servisine gönderilir ve kayıt altına alınır. Yalnızca bina bilgileri seçilir; katsayılara dokunulmaz.</div>
      {robot && <RobotKontrol iptal={() => setRobot(false)} gecti={(belirtec, sureSonu) => { belirtecYaz(belirtec, sureSonu); setRobot(false); calistir(bekleyen.current); }} />}
    </div>
  );
}
