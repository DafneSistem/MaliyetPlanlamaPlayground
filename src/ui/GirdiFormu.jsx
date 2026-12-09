import { PILL, SAYI, SEC, SEGAD } from '../hesap/alanlar.js';
import { fmt } from './Kartlar.jsx';
import { DIS_MALIYET } from '../hesap/model.js';

/* f: form durumu (metin), ayarla(yama): kuralları uygulayıp günceller, paket(seg): segment paketini yükler */
// dış maliyet alanları boşken kullanılan varsayılan (calc çıktısındaki dis.*): placeholder olarak gösterilir
const DIS_VARSAYILAN = { malik: 'malik', kiraAy: 'kiraAy', kira: 'kiraBirim', tasinma: 'tasinmaBirim' };

export function GirdiFormu({ f, mod, ayarla, paket, dis }) {
  const ozelDegisti = id => e => ayarla({ [id]: e.target.value, ...(id in PAKET_ALANLARI ? { ozel: true } : {}) });
  const sayi = (id, etiket) => (
    <div><label htmlFor={id}>{etiket || SAYI[id].ad}</label>
      <input type="number" id={id} value={f[id]} onChange={ozelDegisti(id)} className={id === 'nondaire' && uyar ? 'uyar' : ''} {...SAYI[id].attr} placeholder={DIS_VARSAYILAN[id] && dis ? String(dis[DIS_VARSAYILAN[id]]) : SAYI[id].attr.placeholder} /></div>
  );
  const sec = (id, etiket, disabled) => (
    <div><label htmlFor={id}>{etiket || SEC[id].ad}</label>
      <select id={id} value={f[id]} disabled={disabled} onChange={ozelDegisti(id)}>{SEC[id].sec.map(s => <option key={s.k} value={s.k}>{s.ad}</option>)}</select></div>
  );
  const pills = (id, kilit) => (
    <div className="pills" id={id}>{PILL[id].sec.map(s => {
      const dis = kilit ? kilit(s.k) : false;
      return <button key={s.k} className={'pill' + (f[id] === s.k ? ' on' : '')} disabled={dis} style={dis ? { opacity: .4 } : undefined}
        onClick={() => (id === 'seg' ? paket(s.k) : ayarla({ [id]: s.k }))}>{s.ad}</button>;
    })}</div>
  );
  const nd = parseFloat(f.nondaire) || 0, uyar = nd === 0 && f.otp === 'var', alan = parseFloat(f.alan) || 0;
  const hak = mod === 'hak';
  return (
    <div className="card"><h2>Bina bilgileri</h2>
      {sayi('alan')}
      <div className="hint">Otopark ve tüm bodrumlar dahil. Bilmiyorsanız: daire sayısı × ~120 m².</div>
      <div className="r3">{sayi('kat', 'Kat')}{sayi('bina', 'Blok')}{sayi('katy', 'Kat yük. (m)')}</div>
      <div className="hint" id="katbinaHint">{f.kis ? `${fmt(alan)} m² için en çok ${f.maxBina} blok mantıklı — blok ${f.maxBina}'e sınırlandı.` : 'Kat arttıkça temel+çatı yayılır → m² birim düşer. Blok arttıkça artar.'}</div>
      <div className="r2">{sayi('arsa', 'Arsa (m², ops.)')}{sec('peyzaj')}</div>
      {sec('bolge')}
      <label>Segment (seçenekleri doldurur)</label>{pills('seg')}
      <div className="hint" id="segstat">{f.ozel && !hak
        ? <>Paket: {SEGAD[f.seg]} · <b>özelleştirildi</b> — <a href="#" id="pakedon" onClick={e => { e.preventDefault(); paket(f.seg); }}>pakete dön</a></>
        : `Paket: ${SEGAD[f.seg]} · ${hak ? 'seçimler pakete göre' : 'varsayılan seçimler yansıtıldı'}`}</div>
      <label>Nizam</label>{pills('niz')}
      <label>Bodrum + otopark</label>{pills('otp', k => nd > 0 && k === 'yok')}
      <label htmlFor="nondaire">Daire niteliğinde olmayan alan (m²)</label>
      <input type="number" id="nondaire" value={f.nondaire} onChange={ozelDegisti('nondaire')} className={uyar ? 'uyar' : ''} {...SAYI.nondaire.attr} />
      <div className={'hint' + (uyar ? ' uyar' : '')} id="nondaireHint">{uyar ? 'Bodrum katı daire tipinde DEĞİLSE (otopark/depo/sığınak) alanını buraya girin. Daire tipindeyse boş bırakın.'
        : 'Üstteki toplam alana dahildir; bu alanlar daha düşük m² maliyetiyle hesaplanır.'}</div>
      <label>İnşaat hızı</label>{pills('hiz')}
      {f.hiz === 'yavas' && <div className="hint uyar" id="hizNote">Ekonomik/yavaş programda uzun süre nedeniyle oluşabilecek geçici enflasyon payı hesaba katılmamıştır.</div>}
      <div className="pro">
        <details open><summary>Temel / betonarme</summary>
          {sec('iksa', undefined, f.otp === 'yok')}
          <div className="r2">{sec('beton')}{sayi('demir')}</div>
          <div className="r3">{sayi('fbeton', 'Beton ₺/m³')}{sayi('fdemir', 'Demir ₺/ton')}{sayi('fhafriyat', 'Hafriyat ₺/m³')}</div></details>
        <details><summary>Cephe, doğrama, iç imalat</summary>
          <div className="r2">{sec('cephe')}{sec('dograma')}</div>
          <div className="r2">{sec('korkuluk')}{sec('parke')}</div>
          <div className="r2">{sec('islak')}{sec('cati')}</div>
          {sec('asansor')}</details>
        <details><summary>İlaveler (₺/m²)</summary>
          <div className="r2">{sec('panjur')}{sec('kapidolap')}</div>
          <div className="r2">{sec('tezgah')}{sec('asmatavan')}</div>
          <div className="r2">{sec('klima')}{sec('ankastre')}</div>
          <div className="r2">{sec('akilli')}{sec('ges', 'GES')}</div></details>
        <div className="r2">{sayi('gg', 'GG %')}{sayi('kdv', 'KDV %')}</div>
        <div className="hint">KDV %20; ancak genel giderin %65'i (stopaj/tevkifat) KDV matrahından hariç tutulur.</div>
        {DIS_MALIYET && <details open><summary>Dış maliyetler (kira yardımı, taşınma)</summary>
          <div className="r3">{sayi('malik', 'Malik sayısı')}{sayi('kiraAy', 'Kira süresi (ay)')}{sayi('kira', 'Kira ₺/ay (malik başı)')}</div>
          {sayi('tasinma', 'Taşınma ₺ (malik başı, tek sefer)')}
          {dis && <div className="hint" id="disHint">
            Kira yardımı = {fmt(dis.kiraBirim)} ₺ × {dis.malik} malik × {dis.kiraAy} ay = <b>{fmt(dis.kira)} ₺</b><br />
            Taşınma = {fmt(dis.tasinmaBirim)} ₺ × {dis.malik} malik (tek sefer) = <b>{fmt(dis.tasinma)} ₺</b><br />
            Boş alan otomatiktir: malik ≈ alan ÷ {dis.malikM2} m², kira süresi = inşaat süresinin %{Math.round(dis.sureOrani * 100)}'i. Bu tutarlar KDV'siz girilir ve inşaat toplamına dahil edilmez; "Dış maliyetler dahil toplam" satırında ayrıca görünür.</div>}
        </details>}
      </div>
    </div>
  );
}

// paket alanlarından biri elle değişirse "özelleştirildi" (örnek sayfadaki gibi; fiyat/oran/mali alanlar hariç)
const PAKET_ALANLARI = { cephe: 1, dograma: 1, korkuluk: 1, parke: 1, islak: 1, cati: 1, asansor: 1, panjur: 1, ankastre: 1, akilli: 1, ges: 1, beton: 1, kapidolap: 1, tezgah: 1, asmatavan: 1, klima: 1 };
