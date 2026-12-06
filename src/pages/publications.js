import { createPage } from '../lib/page.js';
import { esc } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { intro, categories, keywordFilters, yearFilters, publications } from '../content/publications.js';
import { publicationCard } from '../components/cards.js';
import { renderFilters, bindFilters, matchesMulti } from '../components/filters.js';

/** Options that start switched off (Figma 383:5548). */
const OFF_BY_DEFAULT = ['Branding', '2023'];
const on = (ids) => new Set(ids.map(String).filter((x) => !OFF_BY_DEFAULT.includes(x)));
const state = { category: 'all', keywords: on(keywordFilters), date: on(yearFilters) };
const opts = (ids) => ids.map((x) => ({ id: String(x), label: String(x) }));

const rows = () => [
  { key: 'category', label: tr('filters.category'), type: 'single', allLabel: tr('common.all'), options: categories },
  { key: 'keywords', label: tr('filters.keywords'), type: 'multi', options: opts(keywordFilters) },
  { key: 'date', label: tr('filters.date'), type: 'multi', options: opts(yearFilters) },
];

const listHtml = () => {
  const list = publications.filter(
    (p) =>
      (state.category === 'all' || (p.category || []).includes(state.category)) &&
      matchesMulti(p.keywords, state.keywords) &&
      matchesMulti([String(p.year)], state.date),
  );
  return `
    ${
      list.length
        ? `<div class="pub-list">${list.map(publicationCard).join('')}</div>`
        : `<div class="empty-state"><p>${esc(tr('common.noResults'))}</p></div>`
    }`;
};

createPage({
  id: 'publications',
  title: () => tr('nav.publications'),
  render: () => `
    <section class="page-hero">
      <div class="glow"></div>
      <div class="page-hero__inner">
        <h1 class="hero-title">Publications</h1>
        <div class="hero-desc">${t(intro).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
      </div>
    </section>
    <section class="container container--wide pubs-list">
      <div data-filters>${renderFilters(rows(), state, 'filters--pubs')}</div>
      <div data-results>${listHtml()}</div>
    </section>`,
  mount: (main) => {
    const results = main.querySelector('[data-results]');
    bindFilters(main.querySelector('[data-filters]'), rows(), state, () => {
      results.innerHTML = listHtml();
    });
  },
});
