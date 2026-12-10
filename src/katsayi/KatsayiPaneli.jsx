import { useMemo, useRef, useState } from 'react';
import { bolumOf, etiketle, gizliYaprak } from './katsayi-etiketleri.js';
import { calc } from '../hesap/model.js';
import { esit, getP, yapraklar } from './katsayilar.js';

// segmentler panelde değil, formdaki "Segment ayarları" penceresinde düzenlenir
const BOLUM_SIRA = [['Birim fiyatlar (pozlar)', 'Pozlar'], ['Kalemler (metraj)', 'Kalemler'], ['Malzemeler (birim fiyatlar)', 'Malzemeler'], ['Ticari kurallar', 'Ticari'], ['Model katsayıları', 'Model']];
const fmtB = x => x.toLocaleString('tr-TR', { maximumFractionDigits: 0 });
const fmtY = (x, n = 1) => x.toLocaleString('tr-TR', { maximumFractionDigits: n });
const yuzde = (v, v0) => (v0 ? ((v / v0 - 1) * 100) : 0);   // bağıl değişim (%)
const delta = (d, birim = '%') => (Math.abs(d) < 0.005 ? '' : ' (' + (d > 0 ? '+' : '−') + fmtY(Math.abs(d), 2) + birim + ')');
const BOS_FORM = { ad: '', varyasyon: '', yer: '', donem: '', yonetmelik: '', yazar: '', tarih: '', aciklama: '' };

/* Tek katsayı satırı: yazarken geçersiz değer kenarlığı kırmızı yapar, geçerliyse hesaba işler. */
function Satir({ p, v, taban, duzenle, geriAl, C, kal }) {
  const et = etiketle(p, C) || [p, '', 'varsayim', ''], dizi = Array.isArray(v), tv = getP(taban, p), degisti = !esit(v, tv);
  const r = ['?', et[3] || 'Varsayım — teknik ofis ayarlamalı'];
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
      <div className="ad" title={et[1]}>{et[0]}{et[2] === 'varsayim' && <span className="rozet varsayim" title={r[1]}>{r[0]}</span>}
        <small>{et[1]}{kal ? <b> Şu an: {fmtY(kal.bedelM2)} ₺/m² · %{fmtY(kal.pay * 100)} pay</b> : null}<br /><code>{p}</code>{degisti ? ' · set: ' + JSON.stringify(tv) : ''}</small></div>
      <input type={dizi ? 'text' : typeof v === 'number' ? 'number' : 'text'} step="any" value={gorunen} style={kotu ? { borderColor: 'var(--bad)' } : undefined}
        onChange={e => yaz(e.target.value)} onBlur={() => { setMetin(null); setKotu(false); }} />
      {!dizi && <button className="geri" title="Setteki değere dön" aria-label="Setteki değere dön" onClick={() => { setMetin(null); geriAl(p); }}>
        <svg className="ik" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg></button>}
    </div>
  );
}

export function KatsayiPaneli({ K, g, r }) {
  const [ara, setAra] = useState(''), [sekme, setSekme] = useState(BOLUM_SIRA[0][0]), [sadeceFark, setSadeceFark] = useState(false);
  const [kaydet, setKaydet] = useState(null);  // null | form alanları
  const dosya = useRef(null);
  const { set, liste, taban, katsayilar, degisenler, fark } = K, dg = degisenler.length;
  const satirlar = useMemo(() => {
    const a = ara.trim().toLowerCase();
    return yapraklar(katsayilar).filter(p => {
      if (gizliYaprak(p)) return false;
      const et = etiketle(p, katsayilar) || [p, '', 'varsayim', ''];
      if (sadeceFark && esit(getP(katsayilar, p), getP(taban, p))) return false;
      return !a || p.toLowerCase().includes(a) || et[0].toLowerCase().includes(a) || (et[1] || '').toLowerCase().includes(a);
    });
  }, [katsayilar, taban, ara, sadeceFark]);
  const r0 = useMemo(() => (g && taban ? calc(g, taban) : null), [g, taban]);   // setin kayıtlı değerleriyle aynı girdi: kalibrasyon farkı için
  const kalemler = useMemo(() => Object.fromEntries((r?.kalemler || []).map(x => [x.id, x])), [r]);
  const kalemId = p => { const a = p.split('.'); if (a[0] === 'kalem') return a[1]; if (a[0] === 'malzeme') return Object.keys(katsayilar.kalem).find(id => katsayilar.kalem[id].malzeme === a[1]); return null; };
  const kalSatir = p => { const son = p.split('.').slice(2).join('.'); return /^(miktar|isc)$/.test(son) ? kalemler[kalemId(p)] : null; };
  // bölümlere ayır: bölüm sırası sabit; her bölümde alt başlıklara göre gruplanır
  const bolumler = useMemo(() => {
    const harita = new Map();
    // malzeme: önce çarpan (miktar, işçilik), sonra her seçenek için fiyat + adam-gün yan yana
    const sira = p => { const a = p.split('.'); if (a[0] !== 'malzeme') return 0; if (a[2] === 'miktar') return 0; if (a[2] === 'isc') return 1; const i = Object.keys(katsayilar.malzeme[a[1]]?.fiyat || {}).indexOf(a[3]); return 2 + 2 * i + (a[2] === 'ag' ? 1 : 0); };
    for (const p of [...satirlar].sort((x, y) => sira(x) - sira(y))) { const [b, a] = bolumOf(p, katsayilar); if (!harita.has(b)) harita.set(b, new Map()); const m = harita.get(b); if (!m.has(a)) m.set(a, []); m.get(a).push(p); }
    return BOLUM_SIRA.map(([b]) => [b, [...(harita.get(b) || [])], [...(harita.get(b)?.values() || [])].reduce((t, L) => t + L.length, 0)]);
  }, [satirlar, katsayilar]);
  const aramada = !!ara.trim();
  const gorunen = aramada ? bolumler.filter(b => b[2]) : bolumler.filter(b => b[0] === sekme);
  const meta = [set.yer, set.donem, set.yonetmelik].filter(Boolean).join(' · '), meta2 = [set.yazar, set.tarih, set.kaynak === 'dosya' ? 'dosya' : 'yerel'].filter(Boolean).join(' · ');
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
        <select id="kset" value={set.id} onChange={setDegis} aria-label="Katsayı seti">{liste.map(x => <option key={x.id} value={x.id}>{x.ad}{x.varyasyon ? ' · ' + x.varyasyon : ''}{x.kaynak === 'yerel' ? '  · yerel' : ''}</option>)}</select>
        <div className="kmeta" id="kmeta" title={set.aciklama || ''}>{meta || '—'}<br />{meta2} · <span className={dg ? 'bad' : ''}>fark: {fark}{dg ? ` (+${dg} kaydedilmedi)` : ''}</span></div>
        <div className="btnrow kucuk">
          <button className="act" id="kguncelle" disabled={set.kaynak !== 'yerel' || !dg} onClick={K.guncelle} title="Seti güncelle">Güncelle</button>
          <button className="act ikincil" id="kyeni" onClick={yeniAc} title="Yeni varyasyon olarak kaydet">Yeni…</button>
          <button className="act ikincil" id="kindir" onClick={K.indir} title="JSON indir">İndir</button>
          <button className="act ikincil" id="kyukle" onClick={() => dosya.current.click()} title="JSON yükle">Yükle</button>
          <button className="act ikincil" id="ksifirla" disabled={!dg} onClick={K.sifirla} title="Setin değerine dön">Geri al</button>
          <button className="act ikincil" id="ksil" disabled={set.kaynak !== 'yerel'} onClick={K.sil} title="Seti sil">Sil</button>
        </div>
        <input type="file" id="kdosya" ref={dosya} accept=".json,.txt,application/json,text/plain" multiple style={{ display: 'none' }}
          onChange={e => { K.yukle([...e.target.files]); e.target.value = ''; }} />
        {kaydet && <div id="kkaydet" style={{ display: 'block' }}><label style={{ marginTop: 0 }}>Set adı</label><input type="text" id="kad" autoFocus value={kaydet.ad} onChange={e => kesif('ad', e.target.value)} placeholder="ör. Kentsel dönüşüm — konut" />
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
      <div className="karama"><input type="search" id="kara" placeholder="Tüm katsayılarda ara…" value={ara} onChange={e => setAra(e.target.value)} />
        <label><input type="checkbox" id="kfark" checked={sadeceFark} onChange={e => setSadeceFark(e.target.checked)} /> değişenler</label></div>
      {!aramada && <div className="ksekme" role="tablist">{bolumler.map(([b, , n]) => <button key={b} role="tab" aria-selected={b === sekme} className={'ktab' + (b === sekme ? ' on' : '')} onClick={() => setSekme(b)}>{BOLUM_SIRA.find(x => x[0] === b)[1]} <span className="mut">{n}</span></button>)}</div>}
      <div className="kgovde" id="kgovde">
        {r && <div className="ozet" id="kozet">
          <div><b>Toplam</b> {fmtB(r.dis.genel)} ₺{r0 ? delta(yuzde(r.dis.genel, r0.dis.genel)) : ''} · <b>İmalat</b> {fmtB(r.imalat)} ₺{r0 ? delta(yuzde(r.imalat, r0.imalat)) : ''}</div>
          <div>İnşaat {fmtB(r.ara.insM2)}{r0 ? delta(yuzde(r.ara.insM2, r0.ara.insM2)) : ''} · Mek {fmtB(r.ara.mekM2)}{r0 ? delta(yuzde(r.ara.mekM2, r0.ara.mekM2)) : ''} · Elk {fmtB(r.ara.elkM2)}{r0 ? delta(yuzde(r.ara.elkM2, r0.ara.elkM2)) : ''} ₺/m²</div>
          <div>{r.insKir.map((k, i) => <span key={k.ad}>{i ? ' · ' : ''}{k.ad} %{fmtY(k.pct * 100)}{r0 ? delta((k.pct - r0.insKir[i].pct) * 100, ' puan') : ''}</span>)} <span className="mut">(inşaat içi pay)</span></div>
          <div className="mut">Parantez: setin kayıtlı değerlerine göre fark{r0 ? '' : ' (hesap yok)'}.</div>
        </div>}
        {aramada && <div className="mut ksay">{satirlar.length} sonuç (tüm gruplarda)</div>}
        {gorunen.length && gorunen.some(b => b[2]) ? gorunen.map(([ad, altlar, n]) => (
          <div key={ad} className="kbolum">{aramada && <div className="kbaslik">{ad} <span className="mut">({n})</span></div>}
            {altlar.map(([alt, L]) => <div key={alt}>{alt && <div className="kalt">{alt}</div>}
              <div className="kizgara">{L.map(p => <Satir key={p} p={p} v={getP(katsayilar, p)} taban={taban} duzenle={K.duzenle} geriAl={K.geriAl} C={katsayilar} kal={kalSatir(p)} />)}</div></div>)}
          </div>))
          : <div className="mut" style={{ padding: '12px 0' }}>Eşleşen katsayı yok.</div>}
      </div>
    </aside>
  );
}
