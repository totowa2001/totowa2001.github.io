/**
 * Depth scroll (landing page).
 *
 * A fixed stage of image cards on three depth planes. Scrolling moves the cards up
 * with parallax (nearer planes travel further). Each step's near cards wait in the
 * back — small, pale, blurred — during the previous step, then grow linearly toward
 * the viewer while their title arrives. Farther = softer, paler, less saturated
 * (aerial perspective). While idle the cards breathe very slightly along the depth axis.
 *
 *   const ds = new DepthScroll(stageEl, { steps: N, cards, titles });
 *   ds.destroy();
 *
 * cards:  [{ el, step, plane: 'near'|'mid'|'far', x, y, size, ratio }]
 * titles: [HTMLElement] — one per step, cross-faded and lifted with the scroll
 */

const PLANE = {
  near: { scale: 1, speed: 1.25, n: 1, z: 80 },
  mid: { scale: 0.7, speed: 0.85, n: 0.45, z: 35 },
  far: { scale: 0.46, speed: 0.42, n: 0, z: 20 },
};
/** How a near card looks while it waits behind, one step before its title. */
const WAIT = { scale: 0.5, speed: 0.38, n: 0.08 };
const SIZE = { L: 1, M: 0.8, S: 0.64 };

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export class DepthScroll {
  constructor(stage, { steps, cards, titles }) {
    this.stage = stage;
    this.N = steps;
    this.titles = titles;
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.cards = cards.map((c) => ({
      ...c,
      plane: PLANE[c.plane],
      near: c.plane === 'near',
      size: SIZE[c.size] ?? 0.8,
      phase: Math.random() * Math.PI * 2,
    }));
    this.cur = window.scrollY;
    this.onResize = () => this.measure();
    window.addEventListener('resize', this.onResize);
    this.measure();
    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
  }

  measure() {
    this.W = this.stage.clientWidth;
    this.H = this.stage.clientHeight;
    this.seg = window.innerHeight; // one step per viewport of scroll
  }

  frame(now) {
    this.raf = requestAnimationFrame(this.frame);
    const { W, H, seg, N } = this;
    const time = now / 1000;
    this.cur += (window.scrollY - this.cur) * 0.12;
    const pf = this.cur / seg;

    // titles rise and cross-fade with the scroll; the last one stays once reached
    this.titles.forEach((el, i) => {
      const d = i === N - 1 ? Math.min(pf - i, 0) : pf - i;
      const o = clamp(1 - Math.abs(d) * 1.6);
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      el.style.transform = `translateY(calc(-50% - ${(d * H * 0.45).toFixed(1)}px))`;
    });

    const unit = Math.min(W, H) * 0.34;
    for (const c of this.cards) {
      const d = (this.cur - c.step * seg) / seg; // steps away from this card's own step (− = still coming)
      let sc;
      let n;
      let off; // how far the card has risen, in steps
      let z;
      let fade = 1;
      if (c.near) {
        const s0 = WAIT.speed;
        const s1 = c.plane.speed;
        const u = clamp(d + 1); // 0 one step before its title … 1 at its title — linear with the scroll
        sc = lerp(WAIT.scale, c.plane.scale, u);
        n = lerp(WAIT.n, c.plane.n, u);
        z = u > 0.55 ? 80 : Math.round(20 + u * 40);
        // speed also changes linearly → the rise stays continuous (no jump in velocity)
        const rise = (v) => s0 * v + ((s1 - s0) * v * v) / 2;
        off = d < -1 ? s0 * (d + 1) - rise(1) : d < 0 ? rise(u) - rise(1) : s1 * d;
        fade = clamp((d + 1.7) / 0.5); // appears two steps ahead
      } else {
        sc = c.plane.scale;
        n = c.plane.n;
        off = d * c.plane.speed;
        z = c.plane.z;
      }
      if (!this.reduce) sc *= 1 + 0.02 * Math.sin(time * 0.55 + c.phase); // breathing along the depth axis

      const base = unit * sc * c.size;
      const w = base * Math.sqrt(c.ratio);
      const h = base / Math.sqrt(c.ratio);
      const float = this.reduce ? 0 : Math.sin(time * 0.8 + c.phase * 1.3) * 5 * sc;
      const y = c.y * H - off * seg - h / 2 + float;
      // aerial perspective: the farther, the softer, paler and less saturated
      const al = (0.34 + 0.66 * n * n * (3 - 2 * n)) * fade;
      if (al < 0.01 || y > H + 40 || y < -h - 40) {
        c.el.style.visibility = 'hidden';
        continue;
      }
      const st = c.el.style;
      st.visibility = 'visible';
      st.width = `${w}px`;
      st.height = `${h}px`;
      st.transform = `translate3d(${c.x * W - w / 2}px, ${y}px, 0)`;
      st.filter = n > 0.98 ? 'none' : `blur(${((1 - n) * 5.5).toFixed(2)}px) saturate(${(0.4 + 0.6 * n).toFixed(2)})`;
      st.opacity = al.toFixed(3);
      st.zIndex = z;
      c.el.tabIndex = n > 0.9 ? 0 : -1; // only sharp cards are keyboard targets
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
  }
}
