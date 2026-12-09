import { BILGI } from './bilgi.js';

/* Kart başlığına konan küçük "i" rozeti. Metin bilgi.js'ten gelir; sayfadaki #tip kutusunda (fixed, en üst katman) gösterilir:
 * fare üstünde ve klavye odağında açılır, kartın kırpmasına takılmaz. */
const goster = e => {
  const tip = document.getElementById('tip'), b = e.currentTarget.getBoundingClientRect();
  if (!tip) return;
  tip.textContent = BILGI[e.currentTarget.dataset.bilgi]; tip.style.opacity = '1';
  const w = tip.offsetWidth;
  tip.style.left = Math.max(8, Math.min(b.left + b.width / 2 - w / 2, window.innerWidth - w - 8)) + 'px'; tip.style.top = b.bottom + 6 + 'px';
};
const gizle = () => { const tip = document.getElementById('tip'); if (tip) tip.style.opacity = '0'; };

export function Bilgi({ id }) {
  if (!BILGI[id]) return null;
  return <button type="button" className="bilgi" data-bilgi={id} aria-label={BILGI[id]} onMouseEnter={goster} onFocus={goster} onMouseLeave={gizle} onBlur={gizle}>i</button>;
}
