/**
 * Site-wide smooth scrolling (Lenis) — the same soft ease-in/out the landing page has,
 * on every page. Wheel and trackpad scrolling are eased; touch keeps the native feel.
 * Started once from lib/page.js. Off for prefers-reduced-motion.
 *
 *   scrollToY(0)                         // eased, e.g. "Move to Top"
 *   scrollToY(el, { offset: -96 })       // element / selector, with offset
 *   scrollToY(y, { immediate: true })    // jump (e.g. keep position on re-render)
 *
 * Inner scroll areas that should scroll on their own get `data-lenis-prevent`.
 */
// Lenis 1.3.32 (MIT, darkroom.engineering) is vendored in src/vendor/lenis so the site
// needs no extra npm install.
import Lenis from '../vendor/lenis/lenis.mjs';
import '../vendor/lenis/lenis.css';

let lenis = null;

export function initSmoothScroll() {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenis = new Lenis({
    lerp: 0.1, // ≈ the landing page's easing
    wheelMultiplier: 1,
    smoothWheel: true,
    anchors: true,
  });
  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  window.__lenis = lenis;
}

export const hasSmoothScroll = () => !!lenis;

export function scrollToY(target, { offset = 0, immediate = false } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset, immediate, force: true, duration: immediate ? 0 : undefined });
    return;
  }
  const y =
    typeof target === 'number'
      ? target
      : (typeof target === 'string' ? document.querySelector(target) : target).getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: y + offset, behavior: immediate ? 'auto' : 'smooth' });
}
