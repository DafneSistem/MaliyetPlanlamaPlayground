/* Katsayı setleri ve çalışma kopyası (React kancası).
 *
 *  - SET: bir JSON dosyası = { format, ad, varyasyon, yer, donem, yonetmelik, yazar, tarih, aciklama, katsayilar }
 *  - DOSYA SETLERİ: src/katsayi/setler/*.json — derlemede pakete gömülür (salt okunur).
 *  - YEREL SETLER: panelden "Yeni varyasyon" / "JSON yükle" ile eklenir, tarayıcıda (localStorage) saklanır.
 *  - ÇALIŞMA KOPYASI: seçili setin düzenlenebilir kopyası; hesap bunu kullanır. Kaydedilmedikçe set değişmez,
 *    ama sayfa yenilense de localStorage'da korunur.
 * Katsayılar globaldir: Hızlı Tahmin ve Detaylı Analiz aynı listeyi ve aynı değerleri kullanır. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export const FORMAT = 'maliyet-katsayi-seti/2', FORMAT_ON = 'maliyet-katsayi-seti/', KEY = 'maliyet.katsayi.v2';
export const META = ['ad', 'varyasyon', 'yer', 'donem', 'yonetmelik', 'yazar', 'tarih', 'aciklama'];

const dosyalar = import.meta.glob('./setler/*.json', { eager: true, import: 'default' });
const DOSYA_SETLERI = Object.keys(dosyalar).sort().map(yol => {
  const dosya = yol.split('/').pop();
  return { ...dosyalar[yol], dosya, id: 'dosya:' + dosya, kaynak: 'dosya' };
});
const VARSAYILAN = DOSYA_SETLERI.find(s => s.dosya === 'varsayilan.json') || DOSYA_SETLERI[0];

/* ---------- saf yardımcılar (testlerde de kullanılır) ---------- */
export const clone = o => JSON.parse(JSON.stringify(o));
export function deepMerge(base, ov) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return ov === undefined ? clone(base) : clone(ov);
  const out = {};
  for (const k of new Set([...Object.keys(base), ...Object.keys(ov || {})])) {
    out[k] = (k in (ov || {})) ? (typeof base[k] === 'object' && base[k] && !Array.isArray(base[k]) ? deepMerge(base[k], ov[k]) : clone(ov[k])) : clone(base[k]);
  }
  return out;
}
export const getP = (o, p) => p.split('.').reduce((a, k) => a == null ? undefined : a[k], o);
export function setP(o, p, v) { const a = p.split('.'), l = a.pop(); let c = o; for (const k of a) c = c[k]; c[l] = v; }
export function yapraklar(o, pre = '', out = []) {
  for (const k of Object.keys(o)) {
    const p = pre ? pre + '.' + k : k, v = o[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) yapraklar(v, p, out); else out.push(p);
  }
  return out;
}
export const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const etkin = set => deepMerge(VARSAYILAN.katsayilar, set.katsayilar);  // eksik anahtarlar varsayılandan gelir
export const varsayilanKatsayilar = () => clone(VARSAYILAN.katsayilar);
export const slug = s => String(s).toLowerCase().replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'katsayi-seti';

/* ---------- depolama (localStorage yoksa bellek) ---------- */
let mem = null;
function oku() { try { const t = localStorage.getItem(KEY); return t ? JSON.parse(t) : {}; } catch (e) { return mem || {}; } }
function yaz(o) { mem = o; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* sessiz */ } }

const bugun = () => new Date().toISOString().slice(0, 10);

export function useKatsayilar() {
  const [D, setD] = useState(() => {
    const d = oku(), yerel = d.yerel || {};
    const liste = DOSYA_SETLERI.concat(Object.keys(yerel).map(id => ({ ...yerel[id], id, kaynak: 'yerel' })));
    const s = liste.find(x => x.id === d.aktifId) || VARSAYILAN, taban = etkin(s);
    return { yerel, yazar: d.yazar || '', acik: !!d.acik, aktifId: s.id, calisma: d.calisma && d.aktifId === s.id ? deepMerge(taban, d.calisma) : taban };
  });
  const [mesaj, setMesaj] = useState(null);  // { t, kotu }
  const mesajZaman = useRef(0);
  const bildir = useCallback((t, kotu) => {
    setMesaj({ t, kotu }); const z = ++mesajZaman.current;
    setTimeout(() => { if (mesajZaman.current === z) setMesaj(null); }, 5000);
  }, []);

  useEffect(() => { yaz({ yerel: D.yerel, yazar: D.yazar, acik: D.acik, aktifId: D.aktifId, calisma: D.calisma }); }, [D]);

  const liste = useMemo(() => DOSYA_SETLERI.concat(Object.keys(D.yerel).map(id => ({ ...D.yerel[id], id, kaynak: 'yerel' }))), [D.yerel]);
  const set = liste.find(s => s.id === D.aktifId) || VARSAYILAN;
  const taban = useMemo(() => etkin(set), [set]);
  const degisenler = useMemo(() => yapraklar(D.calisma).filter(p => !esit(getP(D.calisma, p), getP(taban, p))), [D.calisma, taban]);
  const fark = useMemo(() => yapraklar(taban).filter(p => !esit(getP(taban, p), getP(VARSAYILAN.katsayilar, p))).length, [taban]);

  const setSec = useCallback((id, yerelOverride) => setD(d => {
    const yerel = yerelOverride || d.yerel, s = DOSYA_SETLERI.concat(Object.keys(yerel).map(i => ({ ...yerel[i], id: i, kaynak: 'yerel' }))).find(x => x.id === id) || VARSAYILAN;
    return { ...d, yerel, aktifId: s.id, calisma: etkin(s) };
  }), []);
  const duzenle = useCallback((p, v) => setD(d => { const c = clone(d.calisma); setP(c, p, v); return { ...d, calisma: c }; }), []);
  const geriAl = useCallback(p => setD(d => { const c = clone(d.calisma); setP(c, p, clone(getP(taban, p))); return { ...d, calisma: c }; }), [taban]);
  const sifirla = useCallback(() => { setD(d => ({ ...d, calisma: clone(taban) })); bildir('Setin değerlerine dönüldü.'); }, [taban, bildir]);
  const paketle = useCallback((meta, calisma) => { const o = { format: FORMAT }; META.forEach(k => o[k] = meta[k] || ''); o.katsayilar = clone(calisma); return o; }, []);

  const guncelle = useCallback(() => {
    if (set.kaynak !== 'yerel') return;
    setD(d => ({ ...d, yerel: { ...d.yerel, [set.id]: { ...paketle(set, d.calisma), tarih: bugun() } } }));
    bildir('Set güncellendi.');
  }, [set, paketle, bildir]);
  const yeniKaydet = useCallback(meta => {
    const id = 'yerel:' + Date.now();
    setD(d => {
      const yerel = { ...d.yerel, [id]: paketle(meta, d.calisma) };
      return { ...d, yerel, yazar: meta.yazar || '', aktifId: id, calisma: clone(d.calisma) };
    });
    bildir('Varyasyon kaydedildi. Kalıcı dosya için "JSON indir".');
  }, [paketle, bildir]);
  const sil = useCallback(() => {
    if (set.kaynak !== 'yerel' || !confirm('"' + set.ad + '" yerel seti silinsin mi? (İndirdiğiniz dosyalar etkilenmez.)')) return;
    setD(d => { const yerel = { ...d.yerel }; delete yerel[set.id]; return { ...d, yerel, aktifId: VARSAYILAN.id, calisma: etkin(VARSAYILAN) }; });
  }, [set]);
  const indir = useCallback(() => {
    const paket = paketle({ ...set, ad: set.ad + (degisenler.length ? ' (düzenlenmiş)' : ''), tarih: bugun() }, D.calisma);
    const blob = new Blob([JSON.stringify(paket, null, 2) + '\n'], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = slug(paket.ad + ' ' + paket.varyasyon) + '.json'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    bildir('İndirildi: ' + a.download + ' — kalıcı yapmak için src/katsayi/setler/ klasörüne koyup yeniden derleyin.');
  }, [set, degisenler, D.calisma, paketle, bildir]);
  const yukle = useCallback(async dosyalarListesi => {
    const yeni = {}; let son = null, n = 0;
    for (const f of dosyalarListesi) {
      try {
        const o = JSON.parse(await f.text());
        if (!String(o.format).startsWith(FORMAT_ON) || !o.katsayilar || typeof o.katsayilar !== 'object') throw new Error('format "' + FORMAT_ON + '…" değil');
        const id = 'yerel:' + Date.now() + '-' + (n++); yeni[id] = { ...paketle({ ...o, ad: o.ad || f.name }, o.katsayilar) }; son = id;
      } catch (err) { bildir(f.name + ': ' + err.message, true); }
    }
    if (son) { setD(d => { const yerel = { ...d.yerel, ...yeni }, s = { ...yerel[son], id: son, kaynak: 'yerel' }; return { ...d, yerel, aktifId: son, calisma: etkin(s) }; }); bildir(n + ' set yüklendi (yerel).'); }
  }, [paketle, bildir]);
  const acikYap = useCallback(v => setD(d => ({ ...d, acik: typeof v === 'function' ? v(d.acik) : v })), []);

  return { katsayilar: D.calisma, set, liste, taban, degisenler, fark, acik: D.acik, yazar: D.yazar, mesaj, bildir,
    setSec, duzenle, geriAl, sifirla, guncelle, yeniKaydet, sil, indir, yukle, acikYap };
}
