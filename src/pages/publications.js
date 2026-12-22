/**
 * Publications — Figma "Website" 17:4458. Same frame as the Projects list (projects.css):
 *
 *   Publications (title)                 Year   All · 2026            (single)
 *                                        Topic  All · Computer Vision · …   (multi, as on Projects)
 *   All Publications [01] ──────────────────────────────────────────────────────
 *   row: 2 page tiles 315 × 394 · text column (date, title, Korean title │ authors, venue, keywords)
 *
 * Picking a year turns the heading into "Publications in 2026".
 * Content: src/content/publications.js
 */
import { createPage } from '../lib/page.js';
import { asset, esc, when } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { topics, publications } from '../content/publications.js';
import { reveal } from '../lib/motion.js';
import '../styles/pages/projects.css';
import '../styles/pages/publications.css';

const yearOf = (p) => String(p.date).slice(0, 4);
const sorted = [...publications].sort((a, b) => String(b.date).localeCompare(String(a.date)));
const years = [...new Set(sorted.map(yearOf))];

// Filter state survives language re-renders.
const state = { year: 'all', topics: new Set(topics) };
const allTopics = () => state.topics.size === topics.length;

const filtered = () =>
  sorted.filter(
    (p) => (state.year === 'all' || yearOf(p) === state.year) && (allTopics() || (p.topics || []).some((x) => state.topics.has(x))),
  );

const row = (key, label, options, pressed) => `
  <div class="pfilter" role="group" aria-label="${esc(label)}">
    <span class="pfilter__label">${esc(label)}</span>
    <div class="pfilter__opts">
      ${[{ id: 'all', label: tr('common.all') }, ...options]
        .map(
          (o) =>
            `<button type="button" class="pfilter__opt${o.unused ? ' is-unused' : ''}" data-${key}="${esc(o.id)}" aria-pressed="${pressed(o.id)}">${esc(o.label)}</button>`,
        )
        .join('')}
    </div>
  </div>`;

const filtersHtml = () =>
  row('year', tr('publications.year'), years.map((y) => ({ id: y, label: y })), (id) => state.year === id) +
  row(
    'topic',
    tr('filters.topic'),
    topics.map((x) => ({ id: x, label: x })),
    (id) => (id === 'all' ? allTopics() : state.topics.has(id)),
  );

const heading = () => (state.year === 'all' ? tr('publications.all') : tr('publications.byYear').replace('{x}', state.year));

const item = (p) => {
  const title = esc(t(p.title));
  return `
  <article class="pub">
    <div class="pub__media">
      ${[0, 1]
        .map((n) =>
          p.images?.[n]
            ? `<div class="pub__img"><img src="${asset(p.images[n])}" alt="" loading="lazy" decoding="async" /></div>`
            : n === 0
              ? '<div class="pub__img is-empty" aria-hidden="true"></div>'
              : '',
        )
        .join('')}
    </div>
    <div class="pub__text">
      <div class="pub__top">
        <time class="pub__date" datetime="${esc(String(p.date).replace(/\./g, '-'))}">${esc(p.date)}</time>
        <h3 class="pub__title">${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${title}</a>` : title}</h3>
        ${when(p.titleKo, () => `<p class="pub__title-ko" lang="ko">${esc(p.titleKo)}</p>`)}
      </div>
      <div class="pub__meta">
        <p>${esc(p.authors)}</p>
        <p>${esc(p.venue)}</p>
        ${when(p.keywords?.length, () => `<p class="pub__keywords">${esc(tr('publications.keywords'))}: ${esc(p.keywords.join(', '))}</p>`)}
      </div>
    </div>
  </article>`;
};

const resultsHtml = () => {
  const list = filtered();
  return `
    <header class="plist__head">
      <h2 class="plist__label">${esc(heading())}<sup class="plist__count">[${String(list.length).padStart(2, '0')}]</sup></h2>
    </header>
    ${
      list.length
        ? `<div class="pubs">${list.map(item).join('')}</div>`
        : `<div class="plist__empty"><p>${esc(tr('common.noResults'))}</p><button type="button" class="pill" data-action="reset">${esc(tr('common.resetFilters'))}</button></div>`
    }`;
};

createPage({
  id: 'publications',
  title: () => tr('nav.publications'),
  render: () => `
    <div class="top-grad" aria-hidden="true"></div>
    <div class="plist plist--pubs">
      <div class="plist__top">
        <h1 class="plist__title" data-reveal>${esc(tr('nav.publications'))}</h1>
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
      const y = e.target.closest('[data-year]');
      const tp = e.target.closest('[data-topic]');
      if (y) state.year = y.dataset.year;
      if (tp) {
        const x = tp.dataset.topic;
        // All → every topic on; all on → clicking one shows only that topic; otherwise toggle; never leave none on
        if (x === 'all') state.topics = new Set(topics);
        else if (allTopics()) state.topics = new Set([x]);
        else if (state.topics.has(x)) state.topics.delete(x);
        else state.topics.add(x);
        if (!state.topics.size) state.topics = new Set(topics);
      }
      if (y || tp) redraw();
    });
    results.addEventListener('click', (e) => {
      if (!e.target.closest('[data-action="reset"]')) return;
      state.year = 'all';
      state.topics = new Set(topics);
      redraw();
    });
    return reveal(main);
  },
});
