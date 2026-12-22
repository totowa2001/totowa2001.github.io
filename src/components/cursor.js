/**
 * Site cursor — "detection" cursor.
 *
 *   · at rest: a small white dot with mix-blend-mode: difference (reads dark on the light
 *     pages, inverts over images)
 *   · over anything clickable: four corner brackets lock onto the element like an
 *     object-detection box (a nod to the computer-vision work) and the dot shrinks
 *   · targets with data-detect="…" (landing thumbnails) also get a YOLO-style class label
 *     on the box's top-left corner (inside the box when there is no room above it)
 *   · over text fields the native I-beam comes back
 *
 * Only on devices with a fine pointer that can hover (mouse / trackpad); touch devices and
 * prefers-reduced-motion keep the system cursor. Started once from lib/page.js; survives
 * page re-renders because it lives on <body>, outside #app.
 */
const INTERACTIVE = 'a[href], button, [role="button"], summary, label[for], select, .depth-card';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';
const PAD = 6; // box breathing room around the target (px)
const MAX_BOX = 720; // larger targets (big cards) get a box around the pointer instead
const TAG_TOP = 72; // keep the label clear of the header band (px)
const TAG_GAP = 4; // label sits 4px above the box's top-left bracket (Figma 2:230)

let started = false;

export function initCursor() {
  if (started) return;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;
  started = true;

  const root = document.createElement('div');
  root.className = 'cursor';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<span class="cursor__dot"></span><span class="cursor__box"><i></i><i></i><i></i><i></i></span>';
  // the label lives outside the blended layer so it sits cleanly on top of the image
  const tag = document.createElement('div');
  tag.className = 'cursor-tag';
  tag.setAttribute('aria-hidden', 'true');
  document.body.append(root, tag);
  document.documentElement.classList.add('has-cursor');
  const dot = root.children[0];
  const box = root.children[1];
  let tagFor = null; // element the label currently describes

  const m = { x: -100, y: -100 }; // pointer
  const d = { x: -100, y: -100 }; // dot (eased)
  const b = { x: -100, y: -100, w: 0, h: 0 }; // box (eased)
  let target = null;
  let visible = false;
  let down = false;
  let last = performance.now();
  let ds = 1; // dot scale (eased)

  const pick = (el) => {
    if (!el || !el.closest) return null;
    if (el.closest(TEXT)) return 'text';
    return el.closest(INTERACTIVE);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      m.x = e.clientX;
      m.y = e.clientY;
      if (!visible) {
        visible = true;
        d.x = m.x;
        d.y = m.y;
        root.classList.add('is-visible');
      }
      const t = pick(e.target);
      root.classList.toggle('is-text', t === 'text');
      target = t === 'text' ? null : t;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    visible = false;
    root.classList.remove('is-visible');
  });
  window.addEventListener('blur', () => root.classList.remove('is-visible'));
  window.addEventListener('pointerdown', () => {
    down = true;
    root.classList.add('is-down');
  });
  window.addEventListener('pointerup', () => {
    down = false;
    root.classList.remove('is-down');
  });

  const tick = (now) => {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = (rate) => 1 - Math.exp(-dt * rate);

    // target may have been removed by a re-render
    if (target && !target.isConnected) target = null;

    d.x += (m.x - d.x) * k(28);
    d.y += (m.y - d.y) * k(28);

    let tx;
    let ty;
    let tw;
    let th;
    let locked = false;
    if (target) {
      const r = target.getBoundingClientRect();
      if (r.width && r.width <= MAX_BOX && r.height <= MAX_BOX) {
        tx = r.left - PAD;
        ty = r.top - PAD;
        tw = r.width + PAD * 2;
        th = r.height + PAD * 2;
        locked = true;
      }
    }
    if (!locked) {
      // idle / big targets: a small square riding on the pointer, collapsed to the dot
      const s = target ? 44 : 0;
      tx = m.x - s / 2;
      ty = m.y - s / 2;
      tw = s;
      th = s;
    }
    const kb = k(target ? 16 : 22);
    b.x += (tx - b.x) * kb;
    b.y += (ty - b.y) * kb;
    b.w += (tw - b.w) * kb;
    b.h += (th - b.h) * kb;

    root.classList.toggle('is-active', !!target);

    // class label: appears once the box has locked on (CSS delays the wipe-in by ~80 ms)
    const label = locked ? target.dataset.detect : '';
    if ((label ? target : null) !== tagFor) {
      tagFor = label ? target : null;
      tag.classList.remove('is-on');
      if (label) {
        // "fita · 2026" → three tokens, 4px apart (Figma 2:230)
        tag.innerHTML = label
          .split(' · ')
          .flatMap((w, i) => (i ? ['·', w] : [w]))
          .map((w) => `<span>${w.replace(/[&<>]/g, '')}</span>`)
          .join('');
        void tag.offsetWidth; // restart the wipe
        tag.classList.add('is-on');
      }
    }
    tag.classList.toggle('is-hidden', !visible);
    if (tagFor) {
      const h = tag.offsetHeight;
      const inside = b.y - TAG_GAP - h < TAG_TOP; // no room above: draw it inside the box, like detectors do at the frame edge
      const x = inside ? b.x + TAG_GAP : b.x - 1;
      const y = inside ? b.y + TAG_GAP : b.y - TAG_GAP - h;
      tag.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }
    ds += ((target ? 0.3 : down ? 0.7 : 1) - ds) * k(18);
    dot.style.transform = `translate3d(${d.x.toFixed(2)}px, ${d.y.toFixed(2)}px, 0) scale(${ds.toFixed(3)})`;
    box.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0)`;
    box.style.width = `${Math.max(0, b.w).toFixed(2)}px`;
    box.style.height = `${Math.max(0, b.h).toFixed(2)}px`;
  };
  requestAnimationFrame(tick);
}
