/**
 * Landing page — depth-scroll intro: Bridging → Engineer → Designer.
 * Content (texts, card layout) lives in src/content/landing.js.
 */
import { createPage } from '../lib/page.js';
import { asset, esc, href } from '../lib/dom.js';
import { t } from '../lib/i18n.js';
import { steps, layout, tileProjects, tilePath, ratioOf } from '../content/landing.js';
import { getProject } from '../content/projects/index.js';
import { DepthScroll } from '../features/depthScroll/DepthScroll.js';
import '../styles/pages/landing.css';

/**
 * Rectangular title block: every line of a `--fit` heading is widened to the widest one by
 * adding letter-spacing (in em, so it holds at every fluid font size). Measured once the
 * fonts are ready; re-run on language change because the page re-renders.
 */
function fitLines(root) {
  root.querySelectorAll('.depth-title__heading--fit').forEach((h) => {
    const lines = [...h.querySelectorAll('.fit-line')];
    lines.forEach((l) => l.style.removeProperty('--fit-ls'));
    const fs = parseFloat(getComputedStyle(h).fontSize);
    const widths = lines.map((l) => l.getBoundingClientRect().width);
    const max = Math.max(...widths);
    lines.forEach((l, i) => {
      const chars = l.textContent.length; // letter-spacing is added after every character
      if (chars > 0 && widths[i] < max) l.style.setProperty('--fit-ls', `${(max - widths[i]) / chars / fs}em`);
    });
  });
}

const cards = () =>
  layout
    .flatMap((list, step) =>
      list.map(([id, plane]) => {
        const p = tileProjects[id.split('-')[0]];
        const year = getProject(p.slug)?.year;
        const label = [p.name.toLowerCase(), year].filter(Boolean).join(' · '); // YOLO-style class label for the detection cursor
        return `<a class="depth-card" href="${href('project.html', { slug: p.slug })}" data-step="${step}" data-plane="${plane}" data-detect="${esc(label)}" aria-label="${esc(p.name)}" tabindex="-1">
          <img src="${asset(tilePath(id))}" alt="" draggable="false" decoding="async" ${step === 0 ? 'fetchpriority="high"' : ''} />
        </a>`;
      }),
    )
    .join('');

const titles = () =>
  steps
    .map(
      (s, i) => `
    <div class="depth-title" data-step="${i}" ${i ? 'aria-hidden="true"' : ''}>
      ${i === 0 ? '<h1' : '<h2'} class="depth-title__heading${s.fit ? ' depth-title__heading--fit' : ''}">${
        s.fit
          ? t(s.title).map((l, li) => `<span class="fit-line" style="--li:${li}">${esc(l)}</span>`).join('')
          : t(s.title).map(esc).join('<br />')
      }${i === 0 ? '</h1>' : '</h2>'}
      <p class="depth-title__desc">${t(s.desc).map(esc).join(' <br />')}</p>
    </div>`,
    )
    .join('');

createPage({
  id: 'landing',
  title: '',
  render: () => `
    <section class="depth" aria-label="Introduction">
      <div class="depth-stage">
        <div class="hero-grid" aria-hidden="true"></div>
        <div class="top-grad" aria-hidden="true"></div>
        <div class="depth-cards">${cards()}</div>
        <div class="depth-titles">${titles()}</div>
      </div>
      <div class="depth-spacer" style="--steps:${steps.length}"></div>
    </section>`,
  mount: (main) => {
    const stage = main.querySelector('.depth-stage');
    // warm-up once per browser session, only when the visit starts at the top
    let intro = false;
    try {
      intro = !sessionStorage.getItem('jl-intro') && window.scrollY < 10;
      sessionStorage.setItem('jl-intro', '1');
    } catch {
      intro = window.scrollY < 10;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) intro = false;
    const depth = main.querySelector('.depth');
    let introTimer;
    if (intro) {
      depth.classList.add('is-intro');
      document.body.classList.add('is-intro');
      introTimer = setTimeout(() => {
        depth.classList.remove('is-intro');
        document.body.classList.remove('is-intro');
      }, 2600);
    }
    fitLines(main);
    document.fonts?.ready.then(() => fitLines(main));
    const els = [...main.querySelectorAll('.depth-card')];
    let k = 0;
    const cardData = layout.flatMap((list, step) =>
      list.map(([id, plane, x, y, size]) => ({ el: els[k++], id, step, plane, x, y, size, ratio: ratioOf(id) })),
    );
    const ds = new DepthScroll(stage, {
      steps: steps.length,
      cards: cardData,
      titles: [...main.querySelectorAll('.depth-title')],
      intro,
    });
    return () => {
      clearTimeout(introTimer);
      document.body.classList.remove('is-intro');
      ds.destroy();
    };
  },
});
