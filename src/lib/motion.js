/**
 * Small scroll-motion helpers shared by pages.
 *
 *   reveal(root)                  – elements with [data-reveal] fade/slide in once they enter the viewport.
 *                                   Optional style="--i:2" staggers siblings (×70ms).
 *   onScrollFrame(fn)             – calls fn() on every animation frame while the page scrolls; returns cleanup.
 *   progress(el, start, end)      – 0…1 as el's top moves from `start` to `end` (fractions of viewport height).
 *
 * Everything is skipped for prefers-reduced-motion: content simply shows.
 */
import { prefersReducedMotion } from './dom.js';

export const reveal = (root) => {
  const els = [...root.querySelectorAll('[data-reveal]')];
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return () => {};
  }
  root.classList.add('motion-ready');
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }),
    { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
};

export const onScrollFrame = (fn) => {
  let ticking = false;
  const run = () => {
    ticking = false;
    fn();
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(run);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  fn();
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
};

export const progress = (el, start = 0.9, end = 0.4) => {
  const top = el.getBoundingClientRect().top / window.innerHeight;
  return Math.max(0, Math.min(1, (start - top) / (start - end)));
};
