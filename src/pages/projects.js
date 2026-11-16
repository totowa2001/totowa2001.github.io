import { createPage } from '../lib/page.js';
import { asset, esc, href } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { projects, categories, tags, carouselProjects } from '../content/projects/index.js';
import { projectCard } from '../components/cards.js';
import { renderFilters, bindFilters, matchesMulti } from '../components/filters.js';
import { RefractionCarousel, supportsWebGL } from '../features/carousel3d/RefractionCarousel.js';
import '../styles/pages/projects.css';

const intro = {
  en: [
    'My works goes across Computer Engineering, Industrial and UX/UI Design.',
    'I hands-on with technology, and redefines the possibility into user experiences.',
  ],
  ko: ['컴퓨터공학, 산업디자인, UX/UI 디자인을 넘나들며 작업합니다.', '기술을 직접 다루고, 그 가능성을 사용자 경험으로 재정의합니다.'],
};

// Filter state survives language re-renders.
const state = { category: 'all', tags: new Set(tags) };

const rows = () => [
  { key: 'category', label: tr('filters.category'), type: 'single', allLabel: tr('common.all'), options: categories },
  { key: 'tags', label: tr('filters.tags'), type: 'multi', options: tags.map((x) => ({ id: x, label: x })) },
];

const filtered = () =>
  projects.filter(
    (p) =>
      (state.category === 'all' || (p.category || []).includes(state.category)) &&
      matchesMulti(p.tags, state.tags),
  );

const gridHtml = () => {
  const list = filtered();
  return `
    <p class="results-count">${esc(tr('common.results'))} (${list.length})</p>
    ${
      list.length
        ? `<div class="project-grid">${list.map(projectCard).join('')}</div>`
        : `<div class="empty-state"><p>${esc(tr('common.noResults'))}</p><button type="button" data-action="reset">${esc(tr('common.resetFilters'))}</button></div>`
    }`;
};

createPage({
  id: 'projects',
  title: () => tr('nav.projects'),
  render: () => `
    <section class="page-hero projects-hero">
      <div class="glow"></div>
      <div class="carousel3d" data-carousel aria-hidden="true"></div>
      <div class="page-hero__inner">
        <h1 class="hero-title">Projects</h1>
        <div class="hero-desc">${t(intro).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
      </div>
    </section>
    <section class="container projects-list">
      <div data-filters>${renderFilters(rows(), state)}</div>
      <div data-results>${gridHtml()}</div>
    </section>`,

  mount: (main) => {
    const results = main.querySelector('[data-results]');
    const update = () => {
      results.innerHTML = gridHtml();
      results.querySelector('[data-action="reset"]')?.addEventListener('click', () => {
        state.category = 'all';
        state.tags = new Set(tags);
        main.querySelector('[data-filters]').innerHTML = renderFilters(rows(), state);
        bindFilters(main.querySelector('[data-filters]'), rows(), state, update);
        update();
      });
    };
    bindFilters(main.querySelector('[data-filters]'), rows(), state, update);

    // 3D carousel
    const el = main.querySelector('[data-carousel]');
    if (!supportsWebGL()) {
      el.classList.add('is-fallback');
      return undefined;
    }
    const carousel = new RefractionCarousel(el, {
      items: carouselProjects().map((p) => ({
        image: asset(p.thumbnail.src),
        focus: (p.thumbnail.position || '50% 50%').split(' ').map((v) => parseFloat(v) / 100),
        data: p,
      })),
      onSelect: (p) => {
        location.href = href('project.html', { slug: p.slug });
      },
    });
    return () => carousel.destroy();
  },
});
