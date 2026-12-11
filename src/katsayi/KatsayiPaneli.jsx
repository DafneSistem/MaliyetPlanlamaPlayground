import { useMemo, useRef, useState } from 'react';
import { bolumOf, etiketle, gizliYaprak } from './katsayi-etiketleri.js';
import { esit, getP, yapraklar } from './katsayilar.js';
import { SEC, SEGAD, paketUygula, girdiyeCevir, varsayilanForm } from '../hesap/alanlar.js';
import { calc } from '../hesap/model.js';

// segment seçimleri ve süre farkı formdaki "Segment ayarları" penceresinde; paket dışı adam-gün (agIns/agMek/agElk) Model katsayıları → Adam-gün bölümünde
const BOLUM_SIRA = [['Pozlar (çarpan)', 'Pozlar'], ['Malzemeler (birim fiyatlar)', 'Malzemeler'], ['Ticari kurallar', 'Ticari'], ['Model katsayıları', 'Model']];
const fmtY = (x, n = 1) => x.toLocaleString('tr-TR', { maximumFractionDigits: n });
const BOS_FORM = { ad: '', varyasyon: '', yer: '', donem: '', yonetmelik: '', yazar: '', tarih: '', aciklama: '' };

/* Düzenlenebilir değer kutusu + "geri al" düğmesi: yazarken geçersiz değer kenarlığı kırmızı yapar, geçerliyse hesaba işler. */
function Girdi({ p, v, taban, duzenle, geriAl, c }) {
  const dizi = Array.isArray(v), tv = getP(taban, p), degisti = !esit(v, tv);
  const [metin, setMetin] = useState(null), [kotu, setKotu] = useState(false);
  const gorunen = metin ?? (dizi ? JSON.stringify(v) : String(v));
  const yaz = t => {
    setMetin(t);
    if (dizi) { try { const j = JSON.parse(t); if (!Array.isArray(j)) throw 0; setKotu(false); duzenle(p, j); } catch (e) { setKotu(true); } }
    else if (typeof v === 'number') { const n = parseFloat(t); if (!isFinite(n)) { setKotu(true); return; } setKotu(false); duzenle(p, n); }
    else { setKotu(false); duzenle(p, t); }
  };
  return (
    <div className={'kgirdi' + (degisti ? ' degisti' : '') + (c ? ' ' + c : '')} data-p={p} title={degisti ? 'Set değeri: ' + JSON.stringify(tv) : undefined}>
      <input type={dizi ? 'text' : typeof v === 'number' ? 'number' : 'text'} step="any" value={gorunen} style={kotu ? { borderColor: 'var(--bad)' } : undefined}
        onChange={e => yaz(e.target.value)} onBlur={() => { setMetin(null); setKotu(false); }} />
      {!dizi && <button className="geri" title="Setteki değere dön" aria-label="Setteki değere dön" onClick={() => { setMetin(null); geriAl(p); }}>
        <svg className="ik" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg></button>}
    </div>
  );
}

/* Tek katsayı satırı (kart) */
function Satir({ p, v, taban, duzenle, geriAl, C, kal }) {
  const et = etiketle(p, C) || [p, '', 'varsayim', ''], dizi = Array.isArray(v), tv = getP(taban, p), degisti = !esit(v, tv);
  const r = ['?', et[3] || 'Varsayım — teknik ofis ayarlamalı'];
  return (
    <div className={'krow' + (degisti ? ' degisti' : '') + (dizi ? ' dizi' : '')} data-p={p}>
      <div className="ad" title={et[1]}>{et[0]}{et[2] === 'varsayim' && <span className="rozet varsayim" title={r[1]}>{r[0]}</span>}
        <small>{et[1]}{kal ? <b> Şu an: {fmtY(kal.bedelM2)} ₺/m² · %{fmtY(kal.pay * 100)} pay</b> : null}<br /><code>{p}</code>{degisti ? ' · set: ' + JSON.stringify(tv) : ''}</small></div>
      <Girdi p={p} v={v} taban={taban} duzenle={duzenle} geriAl={geriAl} />
    </div>
  );
}

/* Malzeme kartı: yalnız birim fiyat cetveli — seçenek (varyant) başına bitmiş (işçilik dahil) birim fiyat ve adam-gün. Çarpan/sürücü pozdadır (Pozlar bölümü). */
function MalzemeKarti({ g, L, C, taban, duzenle, geriAl, kal }) {
  const M = C.malzeme[g], gi = p => <Girdi p={p} v={getP(C, p)} taban={taban} duzenle={duzenle} geriAl={geriAl} />;
  const var_ = p => L.includes(p), secimler = Object.keys(M.fiyat || {}).filter(s => var_(`malzeme.${g}.fiyat.${s}`) || var_(`malzeme.${g}.ag.${s}`));
  const sad = s => SEC[M.alan || g]?.sec.find(x => x.k === s)?.ad || (s === 'tek' ? 'Birim fiyat' : s);
  const sirali = SEC[M.alan || g]?.sec.map(x => x.k).filter(s => s in (M.fiyat || {}) && s !== 'yok' && s !== 'radye') || [];   // kalite sırası = form listesi sırası
  const agler = secimler.map(s => M.ag?.[s]).filter(v => v > 0), agMin = Math.min(...agler);   // adam-gün oranı: grubun en düşük varyantına göre (yalnız gösterim)
  const bozuk = sirali.filter((s, i) => i > 0 && M.fiyat[s] < M.fiyat[sirali[i - 1]]);
  return (
    <div className="mkart" data-g={g}>
      <div className="mbas"><b>{M.ad}</b><span className="mut"> · {M.birim}</span>{kal && <span className="mnow">Şu an: {fmtY(kal.bedelM2)} ₺/m² · %{fmtY(kal.pay * 100)} pay</span>}</div>
      {M.not && <div className="mnot" title={M.not}>{M.not}</div>}
      {bozuk.length > 0 && <div className="mnot" style={{ color: 'var(--bad)' }}>Fiyat sırası bozuk: {bozuk.map(s => `${sad(s)} < ${sad(sirali[sirali.indexOf(s) - 1])}`).join('; ')} (veri hatası olabilir; engellenmez)</div>}
      {secimler.length > 0 && <div className="mgrid m3">
        <span className="mh">Seçenek</span><span className="mh">Birim fiyat (₺/{M.birim})</span><span className="mh">Adam-gün/{M.birim}</span>
        {secimler.map(s => [<span key={s + 'a'} className="msec">{sad(s)}</span>,
          <div key={s + 'f'}>{var_(`malzeme.${g}.fiyat.${s}`) ? gi(`malzeme.${g}.fiyat.${s}`) : null}</div>,
          <div key={s + 'g'} className="magc">{var_(`malzeme.${g}.ag.${s}`) ? gi(`malzeme.${g}.ag.${s}`) : null}{agler.length > 1 && M.ag?.[s] > 0 && <small className="mut" title="Grubun en düşük adam-günlü seçeneğine göre oran">×{fmtY(M.ag[s] / agMin, 2)}</small>}</div>])}
      </div>}
    </div>
  );
}

/* Aileler: aynı konudaki yapraklar tek kartta; ortak açıklama bir kez yazılır (yalnız görsel gruplama, veri/hesap değişmez) */
const AILE = { ref: 'ref', olcek: 'olcek', kat: 'katblok', bina: 'katblok', nizam: 'nizam', hiz: 'hiz', bolge: 'bolge', sure: 'sure', prof: 'prof', odeme: 'odeme', ges: 'ges' };
const AILE_AD = { ref: 'Fiyat bazı (kalibrasyon noktası)', olcek: 'Ölçek eğrisi', katblok: 'Kat ve blok', nizam: 'Nizam', hiz: 'İnşaat hızı', bolge: 'Bölge çarpanları', sure: 'Süre', prof: 'İşçi profili', odeme: 'Ödeme', ges: 'GES' };
/* ortak açıklaması olan aileler: yaprak başına açıklama tekrarlanmaz */
const AILE_ACIK = {
  bolge: 'Seçilen bölgede tüm imalat bedelini (inşaat, mek, elk, peyzaj) çarpar; İstanbul = 1,00. Süreyi ve adam-günü değiştirmez.',
  nizam: 'İnşaat ₺/m² çarpanı; 1 bitişik nizam referanstır (1,00).',
  hiz: 'Maliyet çarpanı tüm ₺/m² bedelini (ins, mek, elk), süre çarpanı inşaat süresini çarpar.',
  prof: 'Aylık işçi ağırlıkları (13 aylık profil); başka sürelere yeniden örneklenir.',
};
const kisa = ad => (ad.includes(' — ') ? ad.split(' — ').slice(1).join(' — ') : ad);

function AileKarti({ a, L, C, taban, duzenle, geriAl, baslik }) {
  const gi = p => <Girdi p={p} v={getP(C, p)} taban={taban} duzenle={duzenle} geriAl={geriAl} />;
  const ortak = AILE_ACIK[a];
  const ust = <div className="abas">{baslik && <b>{AILE_AD[a]}</b>}{ortak && <span className="aacik">{ortak}</span>}</div>;
  if (a === 'hiz') {   // satır = hız seçeneği, sütun = maliyet / süre çarpanı
    const ids = [...new Set(L.map(p => p.split('.')[1]))];
    return <div className="akart" data-a={a}>{ust}<div className="mgrid m3">
      <span className="mh">Seçenek</span><span className="mh">Maliyet çarpanı</span><span className="mh">Süre çarpanı</span>
      {ids.map(s => [<span key={s} className="msec">{(etiketle('hiz.' + s + '.maliyet', C) || [s])[0].split(' — ')[0]}</span>,
        <div key={s + 'm'}>{L.includes('hiz.' + s + '.maliyet') ? gi('hiz.' + s + '.maliyet') : null}</div>,
        <div key={s + 's'}>{L.includes('hiz.' + s + '.sure') ? gi('hiz.' + s + '.sure') : null}</div>])}
    </div></div>;
  }
  return (
    <div className="akart" data-a={a}>{ust}
      <div className="agrid">{L.map(p => {
        const et = etiketle(p, C) || [p, ''], dizi = Array.isArray(getP(C, p));
        return <div key={p} className={'acell' + (dizi ? ' dizi' : '')}><label title={et[1]}>{kisa(et[0])}</label>
          {!ortak && et[1] && <small>{et[1]}</small>}{gi(p)}</div>;
      })}</div>
    </div>
  );
}

/* yaprak listesini sıra korunarak aile kartlarına ve tek satırlara ayırır */
function aileleriGrupla(L) {
  const out = [], idx = {};
  for (const p of L) {
    const a = AILE[p.split('.')[0]];
    if (!a) { out.push({ p }); continue; }
    if (idx[a] === undefined) { idx[a] = out.length; out.push({ aile: a, L: [] }); }
    out[idx[a]].L.push(p);
  }
  return out;
}

export function KatsayiPaneli({ K, r }) {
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
  const kalemler = useMemo(() => Object.fromEntries((r?.kalemler || []).map(x => [x.id, x])), [r]);
  const kalemId = p => { const a = p.split('.'); if (a[0] === 'kalem') return a[1]; if (a[0] === 'malzeme') return Object.keys(katsayilar.kalem).find(id => katsayilar.kalem[id].malzeme === a[1]); return null; };
  const kalSatir = p => (/^kalem\.[^.]+\.miktar$/.test(p) ? kalemler[kalemId(p)] : null);
  // canlı sınıf toplamları: bu katsayılarla, referans proje (varsayılan form: 3000 m², 5 kat) için üç segment paketi
  const sinif = useMemo(() => { try { const F = varsayilanForm(katsayilar); return Object.keys(SEGAD).map(sk => [sk, calc(girdiyeCevir(paketUygula(F, sk, katsayilar), 'pro', katsayilar), katsayilar).toplam]); } catch (e) { return []; } }, [katsayilar]);
  // bölümlere ayır: bölüm sırası sabit; her bölümde alt başlıklara göre gruplanır
  const bolumler = useMemo(() => {
    const harita = new Map();
    // malzeme: her seçenek için fiyat + adam-gün yan yana
    const sira = p => { const a = p.split('.'); if (a[0] !== 'malzeme') return 0; const i = Object.keys(katsayilar.malzeme[a[1]]?.fiyat || {}).indexOf(a[3]); return 2 * i + (a[2] === 'ag' ? 1 : 0); };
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
      {sinif.length > 0 && <div className="mut" id="ksinif" style={{ padding: '4px 12px', fontSize: 12 }} title="Bu katsayılarla, varsayılan referans proje için sınıf toplamları (inşaat + GG + KDV)">Sınıf toplamları (ref. proje): {sinif.map(([sk, t]) => `${SEGAD[sk]} ${fmtY(t / 1e6)} M₺`).join(' · ')}</div>}
      <div className="karama"><input type="search" id="kara" placeholder="Tüm katsayılarda ara…" value={ara} onChange={e => setAra(e.target.value)} />
        <label><input type="checkbox" id="kfark" checked={sadeceFark} onChange={e => setSadeceFark(e.target.checked)} /> değişenler</label></div>
      {!aramada && <div className="ksekme" role="tablist">{bolumler.map(([b, , n]) => <button key={b} role="tab" aria-selected={b === sekme} className={'ktab' + (b === sekme ? ' on' : '')} onClick={() => setSekme(b)}>{BOLUM_SIRA.find(x => x[0] === b)[1]} <span className="mut">{n}</span></button>)}</div>}
      <div className="kgovde" id="kgovde">
        {aramada && <div className="mut ksay">{satirlar.length} sonuç (tüm gruplarda)</div>}
        {gorunen.length && gorunen.some(b => b[2]) ? gorunen.map(([ad, altlar, n]) => (
          <div key={ad} className="kbolum">{aramada && <div className="kbaslik">{ad} <span className="mut">({n})</span></div>}
            {altlar.map(([alt, L]) => <div key={alt}>{alt && <div className="kalt">{alt}</div>}
              <div className={'kizgara' + (ad.startsWith('Malzemeler') ? ' mliste' : '')}>{!ad.startsWith('Malzemeler') && !/^(Model|Ticari)/.test(ad) ? L.map(p => <Satir key={p} p={p} v={getP(katsayilar, p)} taban={taban} duzenle={K.duzenle} geriAl={K.geriAl} C={katsayilar} kal={kalSatir(p)} />) : ad.startsWith('Malzemeler') ? [...new Set(L.filter(p => p.startsWith('malzeme.')).map(p => p.split('.')[1]))].map(g => <MalzemeKarti key={g} g={g} L={L} C={katsayilar} taban={taban} duzenle={K.duzenle} geriAl={K.geriAl} kal={kalemler[kalemId('malzeme.' + g)]} />) : aileleriGrupla(L).map(x => x.aile ? <AileKarti key={x.aile} a={x.aile} L={x.L} C={katsayilar} taban={taban} duzenle={K.duzenle} geriAl={K.geriAl} baslik={AILE_AD[x.aile] !== alt} /> : <Satir key={x.p} p={x.p} v={getP(katsayilar, x.p)} taban={taban} duzenle={K.duzenle} geriAl={K.geriAl} C={katsayilar} kal={kalSatir(x.p)} />)}</div></div>)}
          </div>))
          : <div className="mut" style={{ padding: '12px 0' }}>Eşleşen katsayı yok.</div>}
      </div>
    </aside>
  );
}
