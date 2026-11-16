/**
 * Inline site search (Figma 265:917).
 * Clicking the magnifier turns the nav pill into a search field; results
 * drop down under the pill. Projects and publications are indexed
 * automatically from /src/content.
 */
import { projects } from '../content/projects/index.js';
import { publications } from '../content/publications.js';
import { esc, href } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { icons } from './icons.js';

const buildIndex = () => [
  ...projects.map((p) => ({
    group: 'projects',
    title: t(p.title),
    sub: t(p.subtitle),
    url: href('project.html', { slug: p.slug }),
    text: [t(p.title), t(p.subtitle), ...(p.tags || []), ...(p.keywords || [])].join(' '),
  })),
  ...publications.map((p) => ({
    group: 'publications',
    title: t(p.title),
    sub: `${p.venue}, ${p.date}`,
    url: href('publications.html'),
    text: [t(p.title), p.authors, p.venue, ...(p.chips || [])].join(' '),
  })),
];

const resultsHtml = (query) => {
  const q = query.trim().toLowerCase();
  if (!q) return '';
  const hits = buildIndex().filter((it) => it.text.toLowerCase().includes(q));
  if (!hits.length) return `<p class="search__empty">${esc(tr('search.empty'))}</p>`;
  return ['projects', 'publications']
    .map((g) => {
      const items = hits.filter((h) => h.group === g);
      if (!items.length) return '';
      return `<section><h3 class="search__group">${esc(tr(`search.groups.${g}`))}</h3><ul>${items
        .map(
          (it) =>
            `<li><a class="search__hit" href="${it.url}"><strong>${esc(it.title)}</strong><span>${esc(it.sub)}</span></a></li>`,
        )
        .join('')}</ul></section>`;
    })
    .join('');
};

/** Markup placed inside the nav pill (hidden until opened). */
export const renderSearchField = () => `
  <form class="nav__search" role="search" data-search-form>
    <input type="search" name="q" autocomplete="off" aria-label="${esc(tr('nav.search'))}" placeholder="${esc(tr('nav.search'))}" />
    <button type="submit" class="nav__search-icon" aria-label="${esc(tr('nav.search'))}">${icons.search}</button>
  </form>
  <div class="search__results" data-search-results hidden></div>`;

/** Wire open / close / live results for the nav in `root`. */
export const bindSearch = (root) => {
  const nav = root.querySelector('.nav');
  const openBtn = root.querySelector('[data-action="search"]');
  const form = root.querySelector('[data-search-form]');
  const results = root.querySelector('[data-search-results]');
  if (!nav || !openBtn || !form) return;
  const input = form.querySelector('input');

  const update = () => {
    const html = resultsHtml(input.value);
    results.innerHTML = html;
    results.hidden = !html;
  };
  const open = () => {
    nav.classList.add('is-searching');
    input.focus();
  };
  const close = () => {
    nav.classList.remove('is-searching');
    input.value = '';
    update();
    openBtn.focus();
  };

  openBtn.addEventListener('click', open);
  input.addEventListener('input', update);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = results.querySelector('a');
    if (first) location.href = first.href;
  });
  nav.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  document.addEventListener('pointerdown', (e) => {
    if (nav.classList.contains('is-searching') && !nav.contains(e.target)) close();
  });
};
