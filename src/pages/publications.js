import { createPage } from '../lib/page.js';
import { esc } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { intro, journals, tagFilters, publications } from '../content/publications.js';
import { publicationCard } from '../components/cards.js';
import { renderFilters, bindFilters, matchesMulti } from '../components/filters.js';

const state = { journal: 'all', tags: new Set(tagFilters) };

const rows = () => [
  { key: 'tags', label: tr('filters.tags'), type: 'multi', options: tagFilters.map((x) => ({ id: x, label: x })) },
  { key: 'journal', label: tr('filters.journal'), type: 'single', allLabel: tr('common.all'), options: journals },
];

const listHtml = () => {
  const list = publications.filter(
    (p) => (state.journal === 'all' || p.journal === state.journal) && matchesMulti(p.tags, state.tags),
  );
  return `
    <p class="results-count">${esc(tr('common.results'))} (${list.length})</p>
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
    <section class="container">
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
