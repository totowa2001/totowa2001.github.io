/**
 * Projects list — Figma "Website" 17:1334.
 *
 *   Projects (title)                     Category  All · Engineering · Design      (single)
 *                                        Topic     All · Computer Vision · … · Automotive (multi; All = every topic on)
 *   All Projects [07] ───────────────────────────────────────────────────────────
 *   3-column grid: image 533 × 300 · title (year) · subtitle · #keywords
 *
 * Content: src/content/projects/*.js (title, subtitle, year, category, tags = topics,
 * keywords = hashtags, grid = image). The 3D carousel module (features/carousel3d) is kept
 * in the codebase but no longer shown here — this design starts straight with the grid.
 */
import { createPage } from '../lib/page.js';
import { asset, esc, href, when } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { projects, categories, tags } from '../content/projects/index.js';
import { reveal } from '../lib/motion.js';
import '../styles/pages/projects.css';

// Filter state survives language re-renders. All topics start switched on.
const state = { category: 'all', topics: new Set(tags) };

const filtered = () =>
  projects.filter(
    (p) =>
      (state.category === 'all' || (p.category || []).includes(state.category)) &&
      (state.topics.size === tags.length || (p.tags || []).some((x) => state.topics.has(x))),
  );

const filtersHtml = () => `
  <div class="pfilter" role="group" aria-label="${esc(tr('filters.category'))}">
    <span class="pfilter__label">${esc(tr('filters.category'))}</span>
    <div class="pfilter__opts">
      ${[{ id: 'all', label: tr('common.all') }, ...categories]
        .map(
          (c) =>
            `<button type="button" class="pfilter__opt" data-cat="${esc(c.id)}" aria-pressed="${state.category === c.id}">${esc(t(c.label))}</button>`,
        )
        .join('')}
    </div>
  </div>
  <div class="pfilter" role="group" aria-label="${esc(tr('filters.topic'))}">
    <span class="pfilter__label">${esc(tr('filters.topic'))}</span>
    <div class="pfilter__opts">
      <button type="button" class="pfilter__opt" data-topic="all" aria-pressed="${state.topics.size === tags.length}">${esc(tr('common.all'))}</button>
      ${tags
        .map((x) => {
          const used = projects.some((p) => (p.tags || []).includes(x));
          return `<button type="button" class="pfilter__opt${used ? '' : ' is-unused'}" data-topic="${esc(x)}" aria-pressed="${state.topics.has(x)}">${esc(x)}</button>`;
        })
        .join('')}
    </div>
  </div>`;

const card = (p, i) => {
  const img = p.grid || p.card || p.thumbnail?.src;
  const long = t(p.title).length > 28; // long titles drop to 24px to stay on one line (Figma)
  return `
  <a class="pcard" href="${href('project.html', { slug: p.slug })}" style="--i:${i}">
    <div class="pcard__media">
      ${img ? `<img src="${asset(img)}" alt="" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" style="view-transition-name:proj-${esc(p.slug)};view-transition-class:proj" />` : `<span class="pcard__ph">${esc(t(p.title))}</span>`}
    </div>
    <div class="pcard__body">
      <h3 class="pcard__title${long ? ' is-long' : ''}">${esc(t(p.title))}${when(p.year, ` <span class="pcard__year">(${esc(p.year)})</span>`)}</h3>
      <p class="pcard__sub">${esc(t(p.subtitle))}</p>
      ${when(p.keywords?.length, () => `<ul class="pcard__tags">${p.keywords.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>`)}
    </div>
  </a>`;
};

/** "All Projects" → "Engineering Projects" / "Design Projects" with the Category filter */
const heading = () => {
  const cat = categories.find((c) => c.id === state.category);
  return cat ? tr('projects.byCategory').replace('{x}', t(cat.label)) : tr('projects.all');
};

const resultsHtml = () => {
  const list = filtered();
  return `
    <header class="plist__head">
      <h2 class="plist__label">${esc(heading())}<sup class="plist__count">[${String(list.length).padStart(2, '0')}]</sup></h2>
    </header>
    ${
      list.length
        ? `<div class="pgrid">${list.map(card).join('')}</div>`
        : `<div class="plist__empty"><p>${esc(tr('common.noResults'))}</p><button type="button" class="pill" data-action="reset">${esc(tr('common.resetFilters'))}</button></div>`
    }`;
};

createPage({
  id: 'projects',
  title: () => tr('nav.projects'),
  render: () => `
    <div class="top-grad" aria-hidden="true"></div>
    <div class="plist">
      <div class="plist__top">
        <h1 class="plist__title" data-reveal>${esc(tr('nav.projects'))}</h1>
        <div class="plist__filters" data-filters>${filtersHtml()}</div>
      </div>
      <div data-results>${resultsHtml()}</div>
    </div>`,

  mount: (main) => {
    const filters = main.querySelector('[data-filters]');
    const results = main.querySelector('[data-results]');
    const redraw = () => {
      filters.innerHTML = filtersHtml();
      results.innerHTML = resultsHtml();
    };
    filters.addEventListener('click', (e) => {
      const cat = e.target.closest('[data-cat]');
      const topic = e.target.closest('[data-topic]');
      if (cat) state.category = cat.dataset.cat;
      if (topic) {
        const x = topic.dataset.topic;
        // All → every topic on; all on → clicking one shows only that topic; otherwise toggle; never leave none on
        if (x === 'all') state.topics = new Set(tags);
        else if (state.topics.size === tags.length) state.topics = new Set([x]);
        else if (state.topics.has(x)) state.topics.delete(x);
        else state.topics.add(x);
        if (!state.topics.size) state.topics = new Set(tags);
      }
      if (cat || topic) redraw();
    });
    results.addEventListener('click', (e) => {
      if (!e.target.closest('[data-action="reset"]')) return;
      state.category = 'all';
      state.topics = new Set(tags);
      redraw();
    });
    return reveal(main);
  },
});
