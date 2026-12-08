/* Minimum hareket (GSAP): açılışta kartlar, sekme geçişinde içerik, kart rakamlarında sayı geçişi.
 * İşletim sistemi "hareketi azalt" diyorsa her şey anında yazılır; sayfa yine çalışır. */
import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const hareketAcik = () => !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
export const EASE = 'power4.out';

/* Rakam önceki değerden yenisine kayar; yazarken üst üste binmesin diye overwrite.
 * bicim modül düzeyinde sabit bir fonksiyon olmalı. */
export function useSayi(v, bicim) {
  const ref = useRef(null), o = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!hareketAcik() || !o.current) { o.current = { v }; el.textContent = bicim(v); return; }
    gsap.to(o.current, { v, duration: .35, ease: EASE, overwrite: true, onUpdate: () => { el.textContent = bicim(o.current.v); }, onComplete: () => { el.textContent = bicim(v); } });
  }, [v, bicim]);
  return ref;
}

export const giris = () => { if (hareketAcik()) gsap.from('.tile', { opacity: 0, y: 8, duration: .4, stagger: .05, ease: EASE, clearProps: 'opacity,transform' }); };
export const gecis = () => { if (hareketAcik()) gsap.from('.layout > div:last-child', { opacity: 0, y: 8, duration: .3, ease: EASE, clearProps: 'opacity,transform' }); };

export { gsap };

/* ---- AI doldurma anı ---- */
/* alan kısa süre vurgu zeminiyle parlar */
export function flash(el) {
  if (!el || !hareketAcik()) return;
  gsap.fromTo(el, { backgroundColor: '#e6f0e9', boxShadow: '0 0 0 3px rgba(2,95,29,.28)' }, { backgroundColor: 'rgba(0,0,0,0)', boxShadow: '0 0 0 0 rgba(2,95,29,0)', duration: .9, ease: EASE, clearProps: 'backgroundColor,boxShadow' });
}
/* adımları aralıklarla çalıştırır; hareket kapalıysa hepsi anında çalışır. Bitince çözülür. */
export function sirayla(adimlar, aralik = .07) {
  if (!hareketAcik()) { adimlar.forEach(f => f()); return Promise.resolve(); }
  return new Promise(res => {
    const tl = gsap.timeline({ onComplete: res });
    adimlar.forEach((f, i) => tl.call(f, null, i * aralik));
    tl.to({}, { duration: .4 });
  });
}
/* bekleme süpürmesi: dönen işlev animasyonu durdurur */
export function suprme(el) {
  if (!el || !hareketAcik()) return () => {};
  const t = gsap.fromTo(el, { xPercent: -100 }, { xPercent: 340, duration: 1.2, ease: 'power1.inOut', repeat: -1 });
  return () => t.kill();
}
export function kartlariKaldir() { if (hareketAcik()) gsap.fromTo('.tile', { y: 6, opacity: .5 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: EASE, clearProps: 'opacity,transform' }); }
