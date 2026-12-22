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
 *
 * Calm by design: cards only ever move vertically with the scroll — never sideways.
 * Far cards drift slowly, mid cards a little faster, and each step's own projects (the
 * near cards) come forward toward the viewer with their title. Where a card in front
 * passes over one behind, the one behind quietly fades out in proportion to how much of
 * it is covered (and comes back as it clears), so overlaps never read as collisions.
 * Everything depends only on the scroll position — no simulation, no trembling.
 *
 * Title stays clear: only far cards may sit behind a title. A near or mid card that drifts
 * over the visible title fades out in proportion to the overlap × the title's opacity.
 *
 * No look-alikes: the same image never shows twice at once. Among visible cards with the
 * same image, the more prominent one (sharper × more opaque) stays; the other fades out.
 * A heavily blurred far copy is tolerated unless it is close to the clear one.
 *
 * Warm-up (opts.intro): on the first visit of a session the cards emerge from the depth —
 * far plane first, then mid, then near — while the title lines rise in (CSS, .is-intro).
 *
 * Cards are sized once per resize and scaled with transform only (no layout per frame).
 *
 * Clear header: at the very top of the page (first screen) no card may reach into the nav
 * band — cards that would are eased down below it. The rule fades out as soon as the
 * visitor scrolls, so cards travel freely behind the header afterwards.
 */

const PLANE = {
  near: { scale: 1, speed: 1.25, n: 1, z: 80 },
  mid: { scale: 0.7, speed: 0.5, n: 0.45, z: 35 },
  far: { scale: 0.46, speed: 0.2, n: 0, z: 20 },
};
/** How a near card looks while it waits behind, one step before its title. */
const WAIT = { scale: 0.5, speed: 0.3, n: 0.08 };
const SIZE = { L: 1, M: 0.8, S: 0.64 };
/** Occlusion: a covered card fades by up to `max`, reaching it at `full` of its area covered;
 *  `gap` (px) counts near misses as touching. · glide: easing of the nav push (per second). */
const OCC = { max: 0.92, full: 0.35, gap: 16 };
const GLIDE = 6;
/** Title: gap around the title text that counts as overlap (px) · overlap share at which a
 *  near/mid card is fully gone. */
const TITLE = { gap: 24, full: 0.12 };
/** Duplicates: a blurred copy (n below `soft`) only yields when within `near` × stage width
 *  of the clear one; `blend` is the prominence gap over which the two cross-fade. */
const DUP = { soft: 0.3, near: 0.5, blend: 0.06 };
/** Clear header: gap kept under the nav (px) · scroll (in steps) over which the rule fades out. */
const NAV = { gap: 28, fade: 0.3 };
/** Warm-up timing (s): when each plane starts emerging · how long one card takes · spread. */
const INTRO = { far: 0.1, mid: 0.3, near: 0.5, dur: 1.25, spread: 0.35 };

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v) => v * v * (3 - 2 * v);
const easeOut = (v) => 1 - (1 - v) ** 3;

export class DepthScroll {
  constructor(stage, { steps, cards, titles, intro = false }) {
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
      oy: 0, // push below the nav band on the first screen (px)
      delay: INTRO[c.plane] + Math.random() * INTRO.spread,
    }));
    this.intro = intro && !this.reduce;
    this.t0 = performance.now();
    this.last = this.t0;
    this.cur = window.scrollY;
    this.onResize = () => this.measure();
    window.addEventListener('resize', this.onResize);
    this.measure();
    document.fonts?.ready.then(() => this.measure()); // title widths change once Geist is in
    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
  }

  measure() {
    this.W = this.stage.clientWidth;
    this.H = this.stage.clientHeight;
    this.seg = window.innerHeight; // one step per viewport of scroll
    this.unit = Math.min(this.W, this.H) * 0.34;
    const header = document.querySelector('.site-header');
    this.navBottom = header ? header.getBoundingClientRect().bottom + NAV.gap : 0;
    // title text boxes, relative to their (centred) title element — heading lines + description
    this.titleBoxes = this.titles.map((el) => {
      const er = el.getBoundingClientRect();
      const range = document.createRange();
      let l = Infinity;
      let r = -Infinity;
      let t = Infinity;
      let b = -Infinity;
      el.querySelectorAll('.depth-title__heading, .depth-title__desc').forEach((node) => {
        range.selectNodeContents(node);
        for (const q of range.getClientRects()) {
          if (!q.width) continue;
          l = Math.min(l, q.left);
          r = Math.max(r, q.right);
          t = Math.min(t, q.top);
          b = Math.max(b, q.bottom);
        }
      });
      // offsets from the element's own box, which is centred on the stage (top 50%, −50%)
      return { l: l - er.left, r: r - er.left, t: t - er.top, b: b - er.top, h: er.height };
    });
    // each card is laid out once at its largest size; frames only scale it down
    for (const c of this.cards) {
      const maxS = (c.near ? 1 : c.plane.scale) * 1.03; // + breathing headroom
      c.fw = this.unit * maxS * c.size * Math.sqrt(c.ratio);
      c.fh = (this.unit * maxS * c.size) / Math.sqrt(c.ratio);
      c.el.style.width = `${c.fw.toFixed(1)}px`;
      c.el.style.height = `${c.fh.toFixed(1)}px`;
    }
  }

  frame(now) {
    this.raf = requestAnimationFrame(this.frame);
    const { W, H, seg, N, unit } = this;
    const time = now / 1000;
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    const since = (now - this.t0) / 1000;
    // with site-wide smooth scrolling (lib/smoothScroll.js) the scroll itself is already
    // eased, so follow it closely; otherwise ease here (frame-rate independent)
    const rate = window.__lenis ? 24 : 7.5;
    this.cur += (window.scrollY - this.cur) * (1 - Math.exp(-dt * rate));
    const pf = this.cur / seg;

    // titles rise and cross-fade with the scroll; the last one stays once reached
    this.titleNow = [];
    this.titles.forEach((el, i) => {
      const d = i === N - 1 ? Math.min(pf - i, 0) : pf - i;
      const o = clamp(1 - Math.abs(d) * 1.6);
      const tb = this.titleBoxes?.[i];
      if (tb && o > 0.01) {
        const top = H / 2 - tb.h / 2 - d * H * 0.45;
        this.titleNow.push({ l: tb.l, r: tb.r, t: top + tb.t, b: top + tb.b, o });
      }
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      el.style.transform = `translateY(calc(-50% - ${(d * H * 0.45).toFixed(1)}px))`;
    });

    const live = [];
    for (const c of this.cards) {
      if (!c.live) c.oy = 0;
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
      // solid geometry (no breathing / float): what the separation solver works on
      const base = unit * sc * c.size;
      const w = base * Math.sqrt(c.ratio);
      const h = base / Math.sqrt(c.ratio);
      const y = c.y * H - off * seg - h / 2;
      const al = (0.34 + 0.66 * n * n * (3 - 2 * n)) * fade; // aerial perspective
      if (al < 0.01 || y > H + 60 || y < -h - 60) {
        c.el.style.visibility = 'hidden';
        c.live = false;
        continue;
      }
      // warm-up: emerge from the depth (smaller, lower, softer, transparent → in place)
      const e = this.intro ? easeOut(clamp((since - c.delay) / INTRO.dur)) : 1;
      c.live = true;
      c.r = { cx: c.x * W, y, w, h, n, al: al * e, z, sc, e, far: c.plane === PLANE.far, d };
      live.push(c);
    }
    if (this.intro && since > INTRO.near + INTRO.spread + INTRO.dur) this.intro = false;

    // first screen only: keep every card below the nav band (fades out with the scroll)
    const navW = 1 - smooth(clamp(pf / NAV.fade));
    const k = this.reduce ? 1 : 1 - Math.exp(-dt * GLIDE);
    for (const c of live) {
      const ty = navW > 0 ? Math.max(0, this.navBottom - c.r.y) * navW : 0;
      c.oy += (ty - c.oy) * (pf < 0.02 && !this.settled ? 1 : k); // in place from the first frame
      c.r.y += c.oy;
    }
    this.settled = true;

    this.clearTitle(live);
    this.dedupe(live, W);
    this.occlude(live);

    for (const c of live) {
      const { cx, y, w, h, n, al, z, sc, e } = c.r;
      // purely visual motion on top: breathing along the depth axis + a slow float
      const breathe = this.reduce ? 1 : 1 + 0.012 * Math.sin(time * 0.45 + c.phase);
      const float = this.reduce ? 0 : Math.sin(time * 0.6 + c.phase * 1.3) * 2.5 * sc;
      const s = (w / c.fw) * breathe * lerp(0.78, 1, e);
      const vw = c.fw * s;
      const vh = c.fh * s;
      const x = cx - vw / 2;
      const vy = y + h / 2 - vh / 2 + float + (1 - e) * 48;
      const blur = (1 - n) * 5.5 + (1 - e) * 8;
      const st = c.el.style;
      st.visibility = 'visible';
      st.transform = `translate3d(${x.toFixed(2)}px, ${vy.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      st.filter = blur < 0.05 ? 'none' : `blur(${blur.toFixed(2)}px) saturate(${(0.4 + 0.6 * n).toFixed(2)})`;
      st.opacity = al.toFixed(3);
      st.zIndex = z;
      c.el.tabIndex = n > 0.9 ? 0 : -1; // only sharp cards are keyboard targets
    }
  }

  /** Near / mid cards fade where they would cover the visible title (far cards may stay). */
  clearTitle(live) {
    if (!this.titleNow?.length) return;
    const g = TITLE.gap;
    for (const c of live) {
      if (c.r.far) continue;
      const R = c.r;
      let hide = 0;
      for (const T of this.titleNow) {
        const ox = Math.min(R.cx + R.w / 2, T.r + g) - Math.max(R.cx - R.w / 2, T.l - g);
        const oy = Math.min(R.y + R.h, T.b + g) - Math.max(R.y, T.t - g);
        if (ox <= 0 || oy <= 0) continue;
        const frac = (Math.min(ox, R.w) * Math.min(oy, R.h)) / (R.w * R.h);
        hide = Math.max(hide, smooth(clamp(frac / TITLE.full)) * smooth(clamp(T.o / 0.5)));
      }
      if (hide > 0) R.al *= 1 - hide;
    }
  }

  /**
   * One copy of an image at a time. For each pair showing the same image, the less prominent
   * card (prominence = sharpness × opacity) fades out — fully when it is itself fairly sharp,
   * only when close by when it is a blurred far copy. Cross-fades smoothly when the two are
   * about equally prominent, so the "winner" never switches abruptly.
   */
  dedupe(live, W) {
    const groups = new Map();
    for (const c of live) {
      if (!c.id) continue;
      if (!groups.has(c.id)) groups.set(c.id, []);
      groups.get(c.id).push(c);
    }
    for (const list of groups.values()) {
      if (list.length < 2) continue;
      const fade = new Map(list.map((c) => [c, 0]));
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const A = list[i].r;
          const B = list[j].r;
          // prominence; ties go to the card whose own step is current, then to layout order,
          // so the winner is always decided (no two half-faded copies)
          const pA = (0.25 + A.n) * A.al + 0.05 * (1 - Math.min(1, Math.abs(A.d))) + 0.01;
          const pB = (0.25 + B.n) * B.al + 0.05 * (1 - Math.min(1, Math.abs(B.d)));
          const wB = smooth(clamp(0.5 + (pA - pB) / DUP.blend)); // 1 → B yields, 0 → A yields
          const dist = Math.hypot(A.cx - B.cx, A.y + A.h / 2 - (B.y + B.h / 2));
          const close = 1 - smooth(clamp(dist / (W * DUP.near)));
          const yields = (K) => Math.max(smooth(clamp(K.n / DUP.soft)), close); // sharp copies always yield
          fade.set(list[j], Math.max(fade.get(list[j]), wB * yields(B)));
          fade.set(list[i], Math.max(fade.get(list[i]), (1 - wB) * yields(A)));
        }
      }
      for (const [c, f] of fade) if (f > 0) c.r.al *= 1 - f;
    }
  }

  /**
   * Cards in front win: for every pair, the card further back (lower z, or softer at equal z)
   * fades by how much of its area the front card covers. Smooth in the scroll position, so a
   * card behind dissolves as one passes over it and returns as it clears — no movement.
   */
  occlude(live) {
    const g = OCC.gap;
    for (const c of live) c.cover = 0;
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const A = live[i].r;
        const B = live[j].r;
        const aFront = A.z > B.z || (A.z === B.z && A.n >= B.n);
        const F = aFront ? A : B;
        const back = aFront ? live[j] : live[i];
        const K = back.r;
        const ox = Math.min(F.cx + F.w / 2, K.cx + K.w / 2) - Math.max(F.cx - F.w / 2, K.cx - K.w / 2) + g;
        const oy = Math.min(F.y + F.h, K.y + K.h) - Math.max(F.y, K.y) + g;
        if (ox <= 0 || oy <= 0) continue;
        const frac = Math.min(1, (Math.min(ox, K.w) * Math.min(oy, K.h)) / (K.w * K.h));
        back.cover = Math.max(back.cover, frac);
      }
    }
    for (const c of live) {
      if (c.cover > 0) c.r.al *= 1 - OCC.max * smooth(clamp(c.cover / OCC.full));
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
  }
}
