import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calc } from './hesap/model.js';
import { girdiyeCevir, kurallar, paketUygula, varsayilanForm } from './hesap/alanlar.js';
import { useKatsayilar } from './katsayi/katsayilar.js';
import { flash, gecis, giris, kartlariKaldir, sirayla } from './ui/hareket.js';
import { aiUygula, durumMetni } from './ai/ai.js';
import { AiCubugu } from './ai/AiCubugu.jsx';
import { GirdiFormu } from './ui/GirdiFormu.jsx';
import { AdamGunKarti, IsciKarti, KirilimKarti, NakitKarti } from './ui/Grafikler.jsx';
import { AylikTablo, CiktiJson, Kartlar } from './ui/Kartlar.jsx';
import { KatsayiPaneli } from './katsayi/KatsayiPaneli.jsx';
import { HesapHaritasi } from './harita/HesapHaritasi.jsx';

export default function App() {
  const K = useKatsayilar();
  const [f, setF] = useState(() => kurallar(varsayilanForm(K.katsayilar)));
  const [harita, setHarita] = useState(false);  // hesap haritası (güncel girdi/katsayılarla canlı) açık mı
  const [mod, setMod] = useState('pro');  // iç adlar: 'hak' = Hızlı Tahmin, 'pro' = Detaylı Analiz
  const ayarla = useCallback(yama => setF(p => kurallar({ ...p, ...yama })), []);
  const paket = useCallback(seg => setF(p => kurallar(paketUygula(p, seg, K.katsayilar))), [K.katsayilar]);

  // AI sonucunu forma yazar: alanlar sırayla dolar (parlama + hesap anlık güncellenir), en sonda tam sonuç kesinleştirilir.
  const fRef = useRef(f), modRef = useRef(mod), katRef = useRef(K.katsayilar);
  fRef.current = f; modRef.current = mod; katRef.current = K.katsayilar;
  const aiUygulaAnimli = useCallback(async alanlar => {
    const { form, degisen } = aiUygula(fRef.current, alanlar, modRef.current, katRef.current);
    const sira = ['seg', 'alan', ...degisen.filter(k => k !== 'seg' && k !== 'alan')].filter(k => degisen.includes(k));
    const adimlar = sira.map(k => () => {
      setF(p => aiUygula(p, { [k]: form[k] }, modRef.current, katRef.current).form);
      requestAnimationFrame(() => flash(document.getElementById(k)));
    });
    await sirayla(adimlar);
    setF(form); kartlariKaldir();  // sıra/kural etkileşimlerinden bağımsız, tek seferde kesin durum
  }, []);

  useEffect(() => { document.body.classList.toggle('promode', mod === 'pro'); }, [mod]);
  useEffect(() => { document.body.classList.toggle('panel-acik', K.acik); }, [K.acik]);
  useEffect(() => { giris(); }, []);
  const modDegistir = m => { if (m === mod) return; setMod(m); gecis(); };

  // segment ayarı (pencere) değişince, form "Özel" değilse seçimler yeniden yüklenir
  useEffect(() => { setF(p => (p.ozel ? p : kurallar(paketUygula(p, p.seg, K.katsayilar)))); }, [K.katsayilar.segment]);

  const g = useMemo(() => girdiyeCevir(f, mod, K.katsayilar), [f, mod, K.katsayilar]);
  const sonuc = useMemo(() => { try { return { r: calc(g, K.katsayilar) }; } catch (e) { return { hata: e.message }; } }, [g, K.katsayilar]);
  const { r, hata } = sonuc;
  const set = K.set, dg = K.degisenler.length;

  return (
    <>
      <div id="tip" />
      <div className="wrap">
        <header className="ust">
          <div className="marka">
            <span className="logo"><img src="/logo kare.png" alt="Dafne" /></span>
            <div><h1>Kentsel Dönüşüm Maliyet Hesaplayıcı</h1>
              <div className={'setrozet' + (dg ? ' ozel' : '')} id="setrozet">Set: {set.ad}{set.varyasyon ? ' · ' + set.varyasyon : ''}{dg ? ` — özelleştirilmiş (${dg} değişiklik)` : ''}</div></div>
          </div>
          <div className="ustsag">
            <div className="sekme" role="tablist" aria-label="Görünüm">
              <button className={'tab' + (mod === 'hak' ? ' aktif' : '')} role="tab" id="tab-hak" aria-selected={mod === 'hak'} onClick={() => modDegistir('hak')}>Hızlı Tahmin</button>
              <button className={'tab' + (mod === 'pro' ? ' aktif' : '')} role="tab" id="tab-pro" aria-selected={mod === 'pro'} onClick={() => modDegistir('pro')}>Detaylı Analiz</button>
            </div>
            <button className="act ikincil" id="hac" onClick={() => setHarita(true)}>
              <svg className="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="6" r="2.5" /><circle cx="19" cy="18" r="2.5" /><path d="M7.5 6H13a4 4 0 0 1 4 4v5.5" /></svg>Hesap haritası</button>
            <button className="act ikincil" id="kac" onClick={() => K.acikYap(a => !a)}>
              <svg className="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4" /></svg>Katsayılar</button>
          </div>
        </header>

        <AiCubugu mod={mod} uygula={aiUygulaAnimli} durum={durumMetni(f)} />

        <div className="layout">
          <div><GirdiFormu f={f} mod={mod} ayarla={ayarla} paket={paket} dis={r?.dis} C={K.katsayilar} duzenle={K.duzenle} /></div>
          <div>
            {hata && <div className="card"><span className="bad">Hesap hatası: {hata}</span></div>}
            {r && <>
              <Kartlar r={r} g={g} />
              <NakitKarti r={r} />
              <div className="charts2"><KirilimKarti r={r} /><IsciKarti r={r} /></div>
              <AdamGunKarti r={r} />
              <AylikTablo r={r} />
              <CiktiJson r={r} />
            </>}
          </div>
        </div>
      </div>
      <KatsayiPaneli K={K} r={r} />
      {harita && r && <HesapHaritasi kapat={() => setHarita(false)} g={g} r={r} C={K.katsayilar} setAd={set.ad + (set.varyasyon ? ' · ' + set.varyasyon : '')} degisen={dg} />}
    </>
  );
}
