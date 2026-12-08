/**
 * Project detail page — rendered from /src/content/projects/<slug>.js
 * URL: project.html?slug=<slug>
 */
import { createPage } from '../lib/page.js';
import { asset, esc, href, param, when } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { getProject, projects } from '../content/projects/index.js';
import { renderSubHeader } from '../components/header.js';
import { icons } from '../components/icons.js';
import '../styles/pages/project.css';
import { renderNabla, mountNabla } from '../features/nablaPage/nablaPage.js';

const slug = param('slug') || projects[0]?.slug;
const project = getProject(slug);

const linkDefs = [
  { key: 'youtube', label: 'YouTube', icon: () => `<img src="${asset('images/common/social/youtube.svg')}" alt="" />` },
  { key: 'github', label: 'GitHub', icon: () => icons.github },
  { key: 'website', label: 'Website', icon: () => icons.globe },
];

const block = (b) => {
  switch (b.type) {
    case 'image':
      return `<img class="pblock-image" src="${asset(b.src)}" alt="${esc(t(b.alt) || '')}" loading="lazy" decoding="async" />`;
    case 'text':
      return `<div class="pblock-text">${when(b.title, `<h3>${esc(t(b.title))}</h3>`)}${when(b.body, `<p>${esc(t(b.body))}</p>`)}</div>`;
    case 'video':
      return `<div class="pblock-video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(b.youtube)}" title="${esc(t(b.title) || 'Video')}" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
    case 'html':
      return b.html; // trusted content you write yourself
    default:
      return '';
  }
};

const infoRows = (p) => {
  const i = p.info || {};
  const rows = [
    ['info', i.info],
    ['role', i.role],
    ['period', i.period],
    ['events', Array.isArray(i.events) ? i.events.map(t).join('<br />') : i.events],
  ].filter(([, v]) => v);
  return rows
    .map(
      ([k, v]) =>
        `<dt>${esc(tr(`project.${k}`))}</dt><dd>${k === 'events' ? v : esc(t(v))}</dd>`,
    )
    .join('');
};

const sections = () => (project.sections || []).filter((s) => s.blocks?.length);

const notFound = () => `
  <section class="page-hero page-hero--short">
    <div class="page-hero__inner">
      <p class="hero-desc">${esc(tr('project.notFound'))}</p>
      <a class="section-sublink" href="${href('projects.html')}">← ${esc(tr('nav.projects'))}</a>
    </div>
  </section>`;

const nextProject = () => {
  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];
  if (!next || next === project) return '';
  return `
    <a class="next-project" href="${href('project.html', { slug: next.slug })}">
      <span>${esc(tr('project.next'))}</span>
      <strong>${esc(t(next.title))} ${icons.arrowRight}</strong>
    </a>`;
};

const custom = project?.layout === 'nabla';

const render = () => {
  if (!project) return notFound();
  if (custom) return renderNabla();
  const p = project;
  const heroSrc = p.hero || p.thumbnail?.src;
  const links = linkDefs.filter((l) => p.links?.[l.key]);
  const secs = sections();
  return `
    <article class="project">
      <div class="container">
        ${when(heroSrc, `<img class="project__hero" src="${asset(heroSrc)}" alt="${esc(t(p.title))}" />`)}
        <header class="project__head">
          <div class="project__titles">
            <h1 class="project__title">${esc(t(p.title))}</h1>
            <p class="project__subtitle">${esc(t(p.subtitle))}</p>
            ${when(p.keywords?.length, () => `<div class="chip-row">${p.keywords.map((k) => `<span class="chip chip--sm">${esc(k)}</span>`).join('')}</div>`)}
            ${when(
              links.length,
              () => `<ul class="project__links">${links
                .map(
                  (l) =>
                    `<li><a href="${esc(p.links[l.key])}" target="_blank" rel="noopener"><span class="project__link-icon">${l.icon()}</span>${l.label}</a></li>`,
                )
                .join('')}</ul>`,
            )}
          </div>
          <dl class="project__info">${infoRows(p)}</dl>
        </header>

        ${
          secs.length
            ? secs
                .map((s) => `<section class="project__section" id="${esc(s.id)}">${s.blocks.map(block).join('')}</section>`)
                .join('')
            : `<p class="project__soon">${esc(tr('project.comingSoon'))}</p>`
        }
        ${nextProject()}
      </div>
    </article>`;
};

/** Highlight the tab of the section currently in view. */
const scrollSpy = (root) => {
  const tabs = [...document.querySelectorAll('[data-tab]')];
  if (!tabs.length) return undefined;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        tabs.forEach((tab) => tab.setAttribute('aria-current', String(tab.dataset.tab === e.target.id)));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  root.querySelectorAll('.project__section').forEach((s) => io.observe(s));
  return () => io.disconnect();
};

createPage({
  id: 'projects',
  title: () => (project ? t(project.title) : tr('project.notFound')),
  // Nabla uses the main site header (as in Figma 368:4133); other projects keep the back/tabs header.
  header: custom
    ? undefined
    : () =>
        renderSubHeader({
          backHref: href('projects.html'),
          tabs: (project?.sections || []).map((s) => ({ id: s.id, label: t(s.label), disabled: !s.blocks?.length })),
        }),
  render,
  mount: custom ? mountNabla : scrollSpy,
});
