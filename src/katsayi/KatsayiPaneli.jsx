import { useMemo, useRef, useState } from 'react';
import { KATSAYI_ETIKET as E } from './katsayi-etiketleri.js';
import { esit, getP, yapraklar } from './katsayilar.js';

const ROZET = { dogrulanmis: ['✓', 'Eski çıktıdan doğrulandı'], kalibre: ['◐', 'Referans noktaya kalibre'] };
const BOS_FORM = { ad: '', varyasyon: '', yer: '', donem: '', yonetmelik: '', yazar: '', tarih: '', aciklama: '' };

/* Tek katsayı satırı: yazarken geçersiz değer kenarlığı kırmızı yapar, geçerliyse hesaba işler. */
function Satir({ p, v, taban, duzenle, geriAl }) {
  const et = E[p] || [p, '', 'varsayim', ''], dizi = Array.isArray(v), tv = getP(taban, p), degisti = !esit(v, tv);
  const r = ROZET[et[2]] || ['?', et[3] || 'Varsayım — teknik ofis ayarlamalı'];
  const [metin, setMetin] = useState(null), [kotu, setKotu] = useState(false);
  const gorunen = metin ?? (dizi ? JSON.stringify(v) : String(v));
  const yaz = t => {
    setMetin(t);
    if (dizi) { try { const j = JSON.parse(t); if (!Array.isArray(j)) throw 0; setKotu(false); duzenle(p, j); } catch (e) { setKotu(true); } }
    else if (typeof v === 'number') { const n = parseFloat(t); if (!isFinite(n)) { setKotu(true); return; } setKotu(false); duzenle(p, n); }
    else { setKotu(false); duzenle(p, t); }
  };
  return (
    <div className={'krow' + (degisti ? ' degisti' : '') + (dizi ? ' dizi' : '')} data-p={p}>
      <div className="ad">{et[0]}<span className={'rozet ' + et[2]} title={r[1]}>{r[0]}</span>
        <small>{et[1]}<br /><code>{p}</code>{degisti ? ' · set: ' + JSON.stringify(tv) : ''}</small></div>
      <input type={dizi ? 'text' : typeof v === 'number' ? 'number' : 'text'} step="any" value={gorunen} style={kotu ? { borderColor: 'var(--bad)' } : undefined}
        onChange={e => yaz(e.target.value)} onBlur={() => { setMetin(null); setKotu(false); }} />
      {!dizi && <button className="geri" title="Setteki değere dön" aria-label="Setteki değere dön" onClick={() => { setMetin(null); geriAl(p); }}>
        <svg className="ik" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg></button>}
    </div>
  );
}

export function KatsayiPaneli({ K }) {
  const [ara, setAra] = useState(''), [sadeceFark, setSadeceFark] = useState(false);
  const [kaydet, setKaydet] = useState(null);  // null | form alanları
  const dosya = useRef(null);
  const { set, liste, taban, katsayilar, degisenler, fark } = K, dg = degisenler.length;
  const satirlar = useMemo(() => {
    const a = ara.trim().toLowerCase();
    return yapraklar(katsayilar).filter(p => {
      const et = E[p] || [p, '', 'varsayim', ''];
      if (sadeceFark && esit(getP(katsayilar, p), getP(taban, p))) return false;
      return !a || p.toLowerCase().includes(a) || et[0].toLowerCase().includes(a) || (et[1] || '').toLowerCase().includes(a);
    });
  }, [katsayilar, taban, ara, sadeceFark]);
  const bugun = () => new Date().toISOString().slice(0, 10);
  const kesif = (k, v) => setKaydet(s => ({ ...s, [k]: v }));
  const setDegis = e => { if (dg && !confirm('Kaydedilmemiş değişiklikler var ve atılacak. Devam edilsin mi?')) return; K.setSec(e.target.value); };
  const yeniAc = () => setKaydet({ ...BOS_FORM, ad: set.ad.replace(/\s*·.*$/, ''), yazar: K.yazar, yer: set.yer || '', donem: set.donem || '', yonetmelik: set.yonetmelik || '', tarih: bugun() });
  const yeniOk = () => {
    if (!kaydet.ad.trim()) { K.bildir('Bir ad girin.', true); return; }
    K.yeniKaydet(Object.fromEntries(Object.entries(kaydet).map(([k, v]) => [k, v.trim()]))); setKaydet(null);
  };
  return (
    <aside id="kpanel" aria-label="Katsayılar">
      <div className="kbas">
        <h2><span>Katsayılar</span><button className="kx" id="kkapat" title="Kapat" onClick={() => K.acikYap(false)}>×</button></h2>
        <label style={{ marginTop: 0 }}>Katsayı seti (varyasyon)</label>
        <select id="kset" value={set.id} onChange={setDegis}>{liste.map(x => <option key={x.id} value={x.id}>{x.ad}{x.varyasyon ? ' · ' + x.varyasyon : ''}{x.kaynak === 'yerel' ? '  · yerel' : ''}</option>)}</select>
        <div className="kmeta" id="kmeta"><b>{set.ad}</b>{set.varyasyon ? ' · ' + set.varyasyon : ''}<br />
          Yer: {set.yer || '—'} · Dönem: {set.donem || '—'} · Yönetmelik: {set.yonetmelik || '—'}<br />
          Hazırlayan: {set.yazar || '—'} · Tarih: {set.tarih || '—'} · Kaynak: {set.kaynak === 'dosya' ? 'src/katsayi/setler/' + set.dosya : 'yerel (tarayıcı)'}<br />{set.aciklama || ''}
          <br /><span className="mut">Varsayılandan fark: {fark} katsayı{dg ? <> · <b>kaydedilmemiş değişiklik: {dg}</b></> : null}</span></div>
        <div className="karama"><input type="search" id="kara" placeholder="Katsayı ara…" value={ara} onChange={e => setAra(e.target.value)} />
          <label><input type="checkbox" id="kfark" checked={sadeceFark} onChange={e => setSadeceFark(e.target.checked)} /> yalnız değişenler</label></div>
        <div className="btnrow">
          <button className="act" id="kguncelle" disabled={set.kaynak !== 'yerel' || !dg} onClick={K.guncelle}>Seti güncelle</button>
          <button className="act ikincil" id="kyeni" onClick={yeniAc}>Yeni varyasyon…</button>
          <button className="act ikincil" id="kindir" onClick={K.indir}>JSON indir</button>
          <button className="act ikincil" id="kyukle" onClick={() => dosya.current.click()}>JSON yükle</button>
          <button className="act ikincil" id="ksifirla" disabled={!dg} onClick={K.sifirla}>Setin değerine dön</button>
          <button className="act ikincil" id="ksil" disabled={set.kaynak !== 'yerel'} onClick={K.sil}>Sil</button>
        </div>
        <input type="file" id="kdosya" ref={dosya} accept=".json,.txt,application/json,text/plain" multiple style={{ display: 'none' }}
          onChange={e => { K.yukle([...e.target.files]); e.target.value = ''; }} />
        {kaydet && <div id="kkaydet" style={{ display: 'block' }}>
          <label style={{ marginTop: 0 }}>Set adı</label><input type="text" id="kad" autoFocus value={kaydet.ad} onChange={e => kesif('ad', e.target.value)} placeholder="ör. Kentsel dönüşüm — konut" />
          <label>Varyasyon</label><input type="text" value={kaydet.varyasyon} onChange={e => kesif('varyasyon', e.target.value)} placeholder="ör. İyimser, Ekonomik segment" />
          <div className="r2"><div><label>Yer</label><input type="text" value={kaydet.yer} onChange={e => kesif('yer', e.target.value)} placeholder="ör. İstanbul" /></div>
            <div><label>Dönem</label><input type="text" value={kaydet.donem} onChange={e => kesif('donem', e.target.value)} placeholder="ör. 2027 Mart" /></div></div>
          <label>Yönetmelik</label><input type="text" value={kaydet.yonetmelik} onChange={e => kesif('yonetmelik', e.target.value)} placeholder="ör. 2018 Deprem Yönetmeliği" />
          <div className="r2"><div><label>Hazırlayan</label><input type="text" value={kaydet.yazar} onChange={e => kesif('yazar', e.target.value)} /></div>
            <div><label>Tarih</label><input type="text" value={kaydet.tarih} onChange={e => kesif('tarih', e.target.value)} /></div></div>
          <label>Açıklama</label><textarea style={{ minHeight: 54 }} value={kaydet.aciklama} onChange={e => kesif('aciklama', e.target.value)} placeholder="Hangi varsayımlar değişti, neden?" />
          <div className="btnrow"><button className="act" onClick={yeniOk}>Kaydet</button><button className="act ikincil" onClick={() => setKaydet(null)}>Vazgeç</button></div>
        </div>}
        <div id="kmsg" className={K.mesaj?.kotu ? 'bad' : 'ok'}>{K.mesaj?.t}</div>
      </div>
      <div className="kgovde" id="kgovde">
        <div className="mut ksay">{satirlar.length} katsayı</div>
        {satirlar.length ? satirlar.map(p => <Satir key={p} p={p} v={getP(katsayilar, p)} taban={taban} duzenle={K.duzenle} geriAl={K.geriAl} />)
          : <div className="mut" style={{ padding: '12px 0' }}>Eşleşen katsayı yok.</div>}
      </div>
    </aside>
  );
}
