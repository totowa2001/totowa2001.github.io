/**
 * Landing page — depth-scroll intro: Bridging → Engineer → Designer.
 * Content (texts, card layout) lives in src/content/landing.js.
 */
import { createPage } from '../lib/page.js';
import { asset, esc, href } from '../lib/dom.js';
import { t } from '../lib/i18n.js';
import { steps, layout, tileProjects, tilePath, ratioOf } from '../content/landing.js';
import { DepthScroll } from '../features/depthScroll/DepthScroll.js';
import '../styles/pages/landing.css';

const cards = () =>
  layout
    .flatMap((list, step) =>
      list.map(([id, plane]) => {
        const p = tileProjects[id.split('-')[0]];
        return `<a class="depth-card" href="${href('project.html', { slug: p.slug })}" data-step="${step}" data-plane="${plane}" aria-label="${esc(p.name)}" tabindex="-1">
          <img src="${asset(tilePath(id))}" alt="" draggable="false" ${step === 0 ? '' : 'loading="lazy"'} />
        </a>`;
      }),
    )
    .join('');

const titles = () =>
  steps
    .map(
      (s, i) => `
    <div class="depth-title" data-step="${i}" ${i ? 'aria-hidden="true"' : ''}>
      ${i === 0 ? '<h1' : '<h2'} class="depth-title__heading">${t(s.title).map(esc).join('<br />')}${i === 0 ? '</h1>' : '</h2>'}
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
        <div class="depth-glow" aria-hidden="true"></div>
        <div class="depth-cards">${cards()}</div>
        <div class="depth-titles">${titles()}</div>
      </div>
      <div class="depth-spacer" style="--steps:${steps.length}"></div>
    </section>`,
  mount: (main) => {
    const stage = main.querySelector('.depth-stage');
    const els = [...main.querySelectorAll('.depth-card')];
    let k = 0;
    const cardData = layout.flatMap((list, step) =>
      list.map(([id, plane, x, y, size]) => ({ el: els[k++], step, plane, x, y, size, ratio: ratioOf(id) })),
    );
    const ds = new DepthScroll(stage, {
      steps: steps.length,
      cards: cardData,
      titles: [...main.querySelectorAll('.depth-title')],
    });
    return () => ds.destroy();
  },
});
