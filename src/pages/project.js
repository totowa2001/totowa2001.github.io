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
import { projectPager } from '../components/projectPager.js';

const slug = param('slug') || projects[0]?.slug;
const project = getProject(slug);

const img = (file) => () => `<img src="${asset(`images/common/social/${file}`)}" alt="" />`;
const linkDefs = [
  { key: 'youtube', label: 'YouTube', icon: img('youtube.svg') },
  { key: 'github', label: 'GitHub', icon: () => icons.github },
  { key: 'behance', label: 'Behance', icon: img('behance.png') },
  { key: 'reddot', label: 'Red Dot', icon: img('reddot.svg') },
  { key: 'website', label: 'Website', icon: img('website.png') },
];
/** Fixed link types first, then free links: links.external = [{ label, url }] (website icon). */
const linksOf = (p) => [
  ...linkDefs.filter((l) => p.links?.[l.key]).map((l) => ({ ...l, url: p.links[l.key] })),
  ...(p.links?.external || []).filter((x) => x?.url).map((x, n) => ({ key: `external-${n}`, label: t(x.label) || 'Link', url: x.url, icon: img('website.png') })),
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
/** Projects without written sections use the default "in progress" format (Figma 24:5905). */
const inProgress = !!project && !custom && !(project.sections || []).some((sec) => sec.blocks?.length);

const roleLines = (role) =>
  (Array.isArray(role) ? role : [role])
    .map((line) =>
      Array.isArray(line)
        ? `<span class="psoon__role-line"><span>- ${esc(t(line[0]))}</span>${when(line[1], `<span>${esc(line[1])}</span>`)}</span>`
        : `<span class="psoon__role-line"><span>${esc(t(line))}</span></span>`,
    )
    .join('');

/** summary = first line of `intro` (or `summary`), description = the rest (or `description`) */
const introParts = (p) => {
  const lines = String(t(p.intro) || '').split('\n');
  return { summary: p.summary ? t(p.summary) : lines[0], description: p.description ? t(p.description) : lines.slice(1).join(' ') };
};

const renderInProgress = (p) => {
  const i = p.info || {};
  const rows = [
    ['info', i.info && esc(t(i.info))],
    ['role', i.role && roleLines(i.role)],
    ['period', i.period && esc(t(i.period))],
    ['events', i.events && (Array.isArray(i.events) ? i.events : [i.events]).map((e) => esc(t(e))).join('<br />')],
  ].filter(([, v]) => v);
  const nav = p.nav || { title: t(p.title), items: ['Overview'] };
  const heroSrc = p.hero || p.thumbnail?.src || p.card;
  const { summary, description } = introParts(p);
  const links = linksOf(p);
  const vt = `view-transition-name:proj-${esc(p.slug)};view-transition-class:proj`;
  return `
    <div class="top-grad" aria-hidden="true"></div>
    <article class="psoon">
      <div class="psoon__main">
      <nav class="psoon__nav" aria-label="Sections">
        <div class="psoon__nav-inner">
          <p class="psoon__nav-title">${esc(t(nav.title))}</p>
          <ul>${nav.items.map((it, n) => `<li${n === 0 ? ' aria-current="true"' : ''}>${esc(t(it))}</li>`).join('')}</ul>
        </div>
      </nav>
      <div class="psoon__body">
        <h1 class="psoon__title">${esc(t(p.title))}${when(p.year, ` <span>(${esc(p.year)})</span>`)}</h1>
        ${
          heroSrc
            ? `<img class="psoon__hero" src="${asset(heroSrc)}" alt="${esc(t(p.title))}" fetchpriority="high" style="${vt}" />`
            : `<div class="psoon__hero is-empty" style="${vt}" aria-hidden="true"></div>`
        }
        <div class="psoon__head">
          <div class="psoon__lead">
            ${when(summary, () => `<p class="psoon__summary">${esc(summary)}</p>`)}
            ${when(description, () => `<p class="psoon__desc">${esc(description)}</p>`)}
            ${when(p.keywords?.length, () => `<ul class="psoon__tags">${p.keywords.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>`)}
            ${when(
              links.length,
              () => `<ul class="psoon__links">${links
                .map((l) => `<li><a class="psoon__link psoon__link--${l.key}" href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="${esc(l.label)}" title="${esc(l.label)}">${l.icon()}</a></li>`)
                .join('')}</ul>`,
            )}
          </div>
          <dl class="psoon__info">${rows.map(([k, v]) => `<dt>${esc(tr(`project.${k}`))}</dt><dd>${v}</dd>`).join('')}</dl>
        </div>
        <div class="psoon__progress">
          <p>${esc(tr('project.inProgress'))}</p>
          <p class="psoon__progress-sub">${esc(tr('project.inProgressSub'))}</p>
        </div>
      </div>
      </div>
      ${projectPager(p, { cls: 'psoon__pager' })}
    </article>`;
};

const render = () => {
  if (!project) return notFound();
  if (custom) return renderNabla(project);
  if (inProgress) return renderInProgress(project);
  const p = project;
  const heroSrc = p.hero || p.thumbnail?.src;
  const links = linksOf(p);
  const secs = sections();
  return `
    <article class="project">
      <div class="container">
        ${when(heroSrc, `<img class="project__hero" src="${asset(heroSrc)}" alt="${esc(t(p.title))}" fetchpriority="high" style="view-transition-name:proj-${esc(p.slug)};view-transition-class:proj" />`)}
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
                    `<li><a href="${esc(l.url)}" target="_blank" rel="noopener"><span class="project__link-icon">${l.icon()}</span>${esc(l.label)}</a></li>`,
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
  // Nabla and in-progress pages use the main site header (as in Figma 368:4133); other projects keep the back/tabs header.
  header: custom || inProgress
    ? undefined
    : () =>
        renderSubHeader({
          backHref: href('projects.html'),
          tabs: (project?.sections || []).map((s) => ({ id: s.id, label: t(s.label), disabled: !s.blocks?.length })),
        }),
  render,
  mount: custom ? mountNabla : inProgress ? undefined : scrollSpy,
});
