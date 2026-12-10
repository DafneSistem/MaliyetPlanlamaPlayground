import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { aciklama, DUGUMLER, KOLON_AD, KULLANIM, OKLAR, ornekSatirlari, TANIM, TUR } from './harita.js';

// uzun formül/açıklama içeren sütunlar daha geniş (kart yüksekliği aşırı artmasın); diğerleri 284 px
const KOL_GEN = { 1: 400, 2: 400, 6: 340 };
const KOLLAR = KOLON_AD.map((ad, i) => ({ ad, dugumler: DUGUMLER.filter(d => d.kol === i) }));
const DUGUM = Object.fromEntries(DUGUMLER.map(d => [d.id, d]));

/* Bir düğümün zinciri: nereden geliyor (atalar) ve neyi etkiliyor (torunlar). Oklar yalnız aynı yöndeki zincirde vurgulanır. */
function zincir(id) {
  const yay = yon => {
    const s = new Set([id]); let degisti = true;
    while (degisti) { degisti = false; for (const [a, b] of OKLAR) { const [k, h] = yon ? [a, b] : [b, a]; if (s.has(h) && !s.has(k)) { s.add(k); degisti = true; } } }
    return s;
  };
  const ata = yay(true), torun = yay(false);
  return { dugum: new Set([...ata, ...torun]), ok: ([a, b]) => (ata.has(a) && ata.has(b)) || (torun.has(a) && torun.has(b)) };
}
const yol = (a, b) => {
  const x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2, dx = Math.max(40, (x2 - x1) / 2);
  return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
};

/* Hesap motorunun haritası (veri: harita.js). Kutulardaki sayılar App'in o anki girdisi (g), hesabı (r) ve katsayılarıdır (C): form/panel değişince harita da değişir.
 * İki bağımsız seçim: KUTU (tıkla → zinciri: kaynakları ve etkilediği yerler) ve DEĞİŞKEN (formüldeki {ad}'a tıkla → her kutuda vurgulanır).
 * İkisi birlikte de çalışır: soluk kutuda değişken soluk, belirgin kutuda belirgin görünür. Boşluğa tıklayınca ikisi de temizlenir. */
export function HesapHaritasi({ kapat, g, r, C, setAd, degisen }) {
  const O = { g, r, C };
  const [sec, setSec] = useState(null), [dv, setDv] = useState(null), [z, setZ] = useState(null), [kutu, setKutu] = useState({}), [boyut, setBoyut] = useState({ w: 0, h: 0 });
  const kanvas = useRef(null), kaydir = useRef(null), dugumRef = useRef({});

  // düğüm konumlarını ölç (oklar için); yazı tipi yüklenince/yeniden boyutlanınca tekrar ölç
  useLayoutEffect(() => {
    const c = kanvas.current;
    const olc = () => {
      const k = {}, cr = c.getBoundingClientRect(), s = cr.width / c.offsetWidth || 1;  // s: o anki yakınlaştırma; konumlar tuvale göre, ölçeksiz
      for (const d of DUGUMLER) { const e = dugumRef.current[d.id]; if (e) { const r = e.getBoundingClientRect(); k[d.id] = { x: (r.left - cr.left) / s, y: (r.top - cr.top) / s, w: r.width / s, h: r.height / s }; } }
      setKutu(k); setBoyut({ w: c.offsetWidth, h: c.offsetHeight });
      setZ(p => p ?? .7);  // okunur başlangıç; "Sığdır" tüm haritayı genişliğe sığdırır
    };
    const ro = new ResizeObserver(olc);
    ro.observe(c); Object.values(dugumRef.current).forEach(e => e && ro.observe(e));
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const t = e => { if (e.key === 'Escape') kapat(); };
    window.addEventListener('keydown', t); return () => window.removeEventListener('keydown', t);
  }, [kapat]);

  const zz = z ?? 1, zin = sec ? zincir(sec) : null, kul = dv ? KULLANIM[dv] : null;
  const zoom = d => setZ(p => Math.max(.3, Math.min(1.6, +((p ?? 1) + d).toFixed(2))));
  const sigdir = () => setZ(Math.max(.3, Math.min(1, (kaydir.current.clientWidth - 16) / boyut.w)));
  const temizle = () => { setSec(null); setDv(null); };
  const git = id => document.getElementById('hd-' + id)?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
  const degSec = ad => setDv(p => (p === ad ? null : ad));
  const tikla = (f) => e => { e.stopPropagation(); f(); };
  const tus = f => e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); f(); } };

  // {ad} → tıklanabilir değişken; diğer metin olduğu gibi
  const metin = s => s.split(/(\{[^}]+\})/).map((p, i) => {
    if (i % 2 === 0) return p;
    const ad = p.slice(1, -1);
    return <span key={i} role="button" tabIndex={0} aria-pressed={dv === ad} data-v={ad} title={aciklama(ad)?.ad}
      className={'hv' + (dv === ad ? ' on' : '')} onClick={tikla(() => degSec(ad))} onKeyDown={tus(() => degSec(ad))}>{ad}</span>;
  });

  // kenar rengi: değişken seçiliyse değişkeni içeren iki kutuyu bağlayan oklar HER ZAMAN sarı (birincil; kart seçili olsa da); diğer oklar kart zincirine göre yeşil/silik
  const degKenar = o => !!dv && kul.has(o[0]) && kul.has(o[1]);
  const kenarSinif = o => {
    if (degKenar(o)) return ' aktif deg';
    if (zin) return zin.ok(o) ? ' aktif' : ' sol';
    return dv ? ' sol' : '';
  };
  // iki görünüm: normal / silik. Kutu seçiliyse silik = zincir dışı; yalnız değişken seçiliyse silik = değişkeni içermeyen. Değişken vurgusu bunun ÜSTÜNE biner (silik kutuda silik görünür).
  const silik = d => (zin ? !zin.dugum.has(d.id) : dv ? !kul.has(d.id) : false);
  const bilgi = dv && aciklama(dv), tanim = dv && DUGUM[TANIM[dv]];

  return (
    <div className="harita" role="dialog" aria-label="Hesap haritası">
      <div className="hbas">
        <div><h2>Hesap haritası</h2><div className="hint">Kutulardaki sayılar formdaki güncel girdiyle ve katsayı panelindeki güncel katsayılarla hesaplanır; ikisinden birini değiştirince harita da değişir.</div>
          <div className="hint horn-ozet"><b>Set: {setAd}{degisen ? ` — özelleştirilmiş (${degisen} değişiklik)` : ''}</b> · {O.g.alan.toLocaleString('tr-TR')} m² · {O.g.kat} kat · {O.g.bina} blok — Sonuç: <b>{Math.round(r.dis.genel).toLocaleString('tr-TR')} ₺</b> (inşaat {Math.round(r.toplam).toLocaleString('tr-TR')} ₺ + dış maliyetler {Math.round(r.dis.toplam).toLocaleString('tr-TR')} ₺) · {r.ay} ay · {Math.round(r.adamgun.top).toLocaleString('tr-TR')} adam-gün</div></div>
        <div className="hkontrol">
          <button className="act ikincil" aria-label="Uzaklaştır" onClick={() => zoom(-.1)}>−</button>
          <span className="mut hzoom">%{Math.round(zz * 100)}</span>
          <button className="act ikincil" aria-label="Yakınlaştır" onClick={() => zoom(.1)}>+</button>
          <button className="act ikincil" onClick={sigdir}>Sığdır</button>
          <button className="act ikincil" onClick={() => setZ(1)}>%100</button>
          <button className="act" id="hkapat" onClick={kapat}>Kapat</button>
        </div>
      </div>
      <div className="hlejant">
        <span><i className="hnok girdi" />Girdi</span><span><i className="hnok katsayi" />Katsayı</span><span><i className="hnok hesap" />Hesap adımı</span>
        <span className="mut">Kutuya tıklayın: kaynakları ve etkilediği yerler. Formüldeki{' '}<span className="hv" style={{ cursor: 'default' }}>alt çizgili</span>{' '}değişkene tıklayın: her kutuda vurgulanır. Boşluğa tıklayınca temizlenir.</span>
      </div>
      <div className="hgovde">
      {dv && <div className="hdeg" id="hdeg">
        <span className="hv on">{dv}</span>
        <span className="rozet">{{ girdi: 'girdi', hesap: 'hesap sonucu', katsayi: 'katsayı' }[bilgi?.tur] || ''}</span>
        <span>{bilgi?.ad}</span>
        <span className="mut">{kul.size} kutuda geçiyor · tanım: <a href="#" onClick={e => { e.preventDefault(); e.stopPropagation(); git(tanim.id); }}>{tanim.ad}</a></span>
        <button className="act ikincil" onClick={temizle}>Temizle</button>
      </div>}
      <div className="hkaydir" ref={kaydir} onClick={temizle}>
        <div className="hsahne" style={{ width: boyut.w * zz, height: boyut.h * zz }}>
          <div className="hkanvas" ref={kanvas} style={{ transform: `scale(${zz})` }}>
            <svg className="hoklar" width={boyut.w} height={boyut.h} aria-hidden="true">
              {OKLAR.filter(([a, b]) => kutu[a] && kutu[b]).sort((p, q) => degKenar(p) - degKenar(q)).map(o => <path key={o.join('>')} d={yol(kutu[o[0]], kutu[o[1]])} className={'hok' + kenarSinif(o)} />)}
            </svg>
            {KOLLAR.map((k, i) => (
              <div className="hkol" key={i} style={KOL_GEN[i] ? { width: KOL_GEN[i] } : undefined}>
                <div className="hkolbas">{k.ad}</div>
                {k.dugumler.map(d => (
                  <div key={d.id} ref={e => { dugumRef.current[d.id] = e; }} id={'hd-' + d.id} tabIndex={0} role="button" aria-pressed={sec === d.id}
                    className={'hd ' + d.tur + (sec === d.id ? ' secili' : '') + (silik(d) ? ' sol' : '')}
                    onClick={tikla(() => setSec(s => (s === d.id ? null : d.id)))} onKeyDown={tus(() => setSec(s => (s === d.id ? null : d.id)))}>
                    <div className="hd-ust"><span className="hd-tur">{TUR[d.tur]}</span></div>
                    <h3>{d.ad}</h3>
                    <p className="hd-ne">{d.ne}</p>
                    <div className="hd-formul">{d.formul.map((l, j) => <div key={j}>{metin(l)}</div>)}</div>
                    <div className="hd-ornek"><b>Örnek</b>{ornekSatirlari(d, O).map((l, j) => <div key={j}>{metin(l)}</div>)}</div>
                    {d.ekran && <div className="hd-alt">Ekranda: {d.ekran}</div>}
                    {d.dosya && <div className="hd-alt"><code>{d.dosya}</code></div>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
