import { useEffect, useRef, useState } from 'react';
import { aiDoldur, aiSor, belirtecOku, belirtecSil, belirtecYaz, htmlTemizle } from './ai.js';
import { suprme } from '../ui/hareket.js';
import { RobotKontrol } from './RobotKontrol.jsx';
import { DIS_MALIYET } from '../hesap/model.js';

const ORNEK = 'Örn. Kadıköy\'de 2.400 m² arsa, 7 katlı, otoparklı, orta-üst segment, hızlı bitsin';
// hazır sorular: açılır listeden seçilince kutuya yazılır, kullanıcı değiştirebilir
const HAZIR_SORULAR = [
  'Cephe maliyeti nereden geliyor, nasıl hesaplanıyor?',
  'Islak hacim adedi nasıl belirleniyor? Proje için değiştirebilir miyim?',
  'Parkeyi salonda farklı seçebilir miyim?',
  'Toplam maliyet nelerden oluşuyor, GG ve KDV nasıl işleniyor?',
];
const ORNEK_SOR = 'Örn. ' + HAZIR_SORULAR[0];

// AI bu alanları kendiliğinden doldurmaz (varsayılan otomatik değerler kalır); her AI sonucunda kullanıcıya kontrol hatırlatılır.
const DIS_NOT = 'Kira yardımı (süre, malik sayısı) ve taşınma masrafı otomatik değerlerle hesaplandı; Detaylı Analiz › "Dış maliyetler" bölümünden kontrol edin.';

/* Her modun son metni ve yanıtı tarayıcıda (localStorage) saklanır; yalnız o modda yeni istek gelince üzerine yazılır. */
const DEPO = 'maliyet.ai.v1';
const oku = () => { try { const o = JSON.parse(localStorage.getItem(DEPO)); return { doldur: { metin: '', notlar: [], ...o?.doldur }, sor: { metin: '', cevap: '', ...o?.sor } }; } catch (e) { return { doldur: { metin: '', notlar: [] }, sor: { metin: '', cevap: '' } }; } };
const yaz = d => { try { localStorage.setItem(DEPO, JSON.stringify(d)); } catch (e) { /* sessiz */ } };

/* Doldur: projeyi serbest metinle anlat → AI bina bilgilerini seçer (katsayılara dokunmaz). Soru-cevap: sistem hakkında soru sor. uygula(alanlar): Promise */
export function AiCubugu({ mod, uygula, durum }) {
  const [d, setD] = useState(oku), [soruModu, setSoruModu] = useState(false), [bekle, setBekle] = useState(false), [hata, setHata] = useState(''), [robot, setRobot] = useState(false);
  const bekleyen = useRef(''), yuk = useRef(null), anahtar = soruModu ? 'sor' : 'doldur', ak = d[anahtar];
  useEffect(() => (bekle ? suprme(yuk.current) : undefined), [bekle]);
  const guncelle = (k, yama) => setD(p => { const y = { ...p, [k]: { ...p[k], ...yama } }; yaz(y); return y; });

  async function calistir(prompt) {
    const b = belirtecOku(), k = anahtar;   // istek hangi moddaysa yanıt oraya yazılır
    if (!b) { bekleyen.current = prompt; setRobot(true); return; }
    setBekle(true); setHata('');
    let y;
    try { y = k === 'sor' ? await aiSor(prompt, b, durum) : await aiDoldur(prompt, b, mod); } catch (e) { y = { ok: false, durum: 0 }; }
    if (y.durum === 401) { belirtecSil(); bekleyen.current = prompt; setBekle(false); setRobot(true); return; }
    if (!y.ok) {
      setBekle(false);
      setHata(y.hata || (y.durum === 404 || y.durum === 0 ? 'AI servisine ulaşılamadı. Uygulamayı "netlify dev" ile ya da yayındaki adresten açın.' : 'Bir sorun oluştu. Yeniden deneyin.'));
      return;
    }
    if (k === 'sor') { guncelle('sor', { cevap: y.cevap || '' }); setBekle(false); return; }
    const bos = !y.alanlar || !Object.keys(y.alanlar).length;
    if (bos) setHata('Metinden doldurulacak bina bilgisi çıkarılamadı. Alan, kat ya da segment gibi bilgileri ekleyin.');
    else await uygula(y.alanlar);
    guncelle('doldur', { notlar: [...(y.notlar || []), ...(bos || !DIS_MALIYET ? [] : [DIS_NOT])] }); setBekle(false);
  }
  const gonder = () => { const p = ak.metin.trim(); if (p && !bekle) calistir(p); };
  const modDegis = s => { setSoruModu(s); setHata(''); };
  const tus = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gonder(); }
    else if (e.key === 'Tab' && !e.shiftKey && !ak.metin) { e.preventDefault(); guncelle(anahtar, { metin: (soruModu ? ORNEK_SOR : ORNEK).replace(/^Örn\. /, '') }); }   // boş kutuda Tab örnek metni tamamlar
  };

  return (
    <div className={'card aibar ' + (soruModu ? 'm-sor' : 'm-doldur') + (bekle ? ' bekle' : '')}>
      <div className="aietiketsatir">
        <label htmlFor="aiprompt" className="aietiket">{soruModu ? 'Sistemin nasıl çalıştığını sorun' : 'Projeyi anlatın, bina bilgilerini sizin yerinize seçelim'}</label>
        <div className="aimod" role="tablist" aria-label="AI modu">
          <button role="tab" id="aimod-doldur" aria-selected={!soruModu} className={!soruModu ? 'on' : ''} onClick={() => modDegis(false)}>Doldur</button>
          <button role="tab" id="aimod-sor" aria-selected={soruModu} className={soruModu ? 'on' : ''} onClick={() => modDegis(true)}>Soru-cevap</button>
        </div>
      </div>
      {soruModu && <select id="aihazir" className="aihazir" value="" aria-label="Hazır sorular" onChange={e => { if (e.target.value) guncelle('sor', { metin: e.target.value }); }}>
        <option value="">Hazır sorulardan seçin…</option>{HAZIR_SORULAR.map(s => <option key={s} value={s}>{s}</option>)}</select>}
      <div className="aisatir">
        <textarea id="aiprompt" rows={2} maxLength={soruModu ? 300 : 500} value={ak.metin} placeholder={(soruModu ? ORNEK_SOR : ORNEK) + '   (Tab ile tamamla)'} disabled={bekle}
          onChange={e => guncelle(anahtar, { metin: e.target.value })} onKeyDown={tus} />
        <button className="act" id="aidoldur" onClick={gonder} disabled={bekle || !ak.metin.trim()}>
          {bekle ? 'Hazırlanıyor…' : <>{soruModu ? 'Sor' : 'Doldur'}<svg className="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4v7a4 4 0 0 1-4 4H4M9 10l-5 5 5 5" /></svg></>}</button>
      </div>
      <div className="aisup" aria-hidden="true"><i ref={yuk} /></div>
      {hata && <div className="bad aimsg" role="alert">{hata}</div>}
      {soruModu && ak.cevap && <div className="aicevap" id="aicevap"><div className="aihtml" dangerouslySetInnerHTML={{ __html: htmlTemizle(ak.cevap) }} /><div className="mut kucuk">Yapay zekâ yanıtı sistem tarifine dayanır; sayısal değer içermez. Sayılar için hesap haritası ve katsayı paneline bakın.</div></div>}
      {!soruModu && ak.notlar.length > 0 && <ul className="ainot">{ak.notlar.map((n, i) => <li key={i}>{n}</li>)}</ul>}
      <div className="hint">{soruModu ? 'Soru (ve formdaki mevcut girdileriniz) yapay zekâ servisine gönderilir ve kayıt altına alınır. Hesap sonuçları gönderilmez; yanıt sayı vermez.' : 'Metin yapay zekâ servisine gönderilir ve kayıt altına alınır. Yalnızca bina bilgileri seçilir; katsayılara dokunulmaz.'}</div>
      {robot && <RobotKontrol iptal={() => setRobot(false)} gecti={(belirtec, sureSonu) => { belirtecYaz(belirtec, sureSonu); setRobot(false); calistir(bekleyen.current); }} />}
    </div>
  );
}
