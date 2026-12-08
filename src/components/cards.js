/** Reusable card renderers. Each takes a content object and returns HTML. */
import { asset, esc, href, when } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { icons } from './icons.js';

export const projectCard = (p) => `
  <a class="project-card" href="${href('project.html', { slug: p.slug })}">
    <div class="project-card__media">
      ${
        p.card
          ? `<img src="${asset(p.card)}" alt="" loading="lazy" decoding="async" />`
          : p.thumbnail
            ? `<img src="${asset(p.thumbnail.src)}" alt="" loading="lazy" decoding="async" style="object-position:${esc(p.thumbnail.position || '50% 50%')}" />`
            : `<div class="project-card__placeholder">${esc(t(p.title))}</div>`
      }
      <div class="project-card__enter"><span>${esc(tr('common.enter'))} →</span></div>
    </div>
    <div class="project-card__body">
      <h3 class="project-card__title">${esc(t(p.title))}${when(p.year, ` <span class="project-card__year">(${esc(p.year)})</span>`)}</h3>
      <p class="project-card__subtitle">${esc(t(p.subtitle))}</p>
    </div>
  </a>`;

export const publicationCard = (p) => {
  const tag = p.url ? 'a' : 'article';
  const attrs = p.url ? `href="${esc(p.url)}" target="_blank" rel="noopener"` : '';
  return `
  <${tag} class="pub-card" ${attrs}>
    <div class="pub-card__thumb">${when(p.thumbnail, `<img src="${asset(p.thumbnail)}" alt="" loading="lazy" />`)}</div>
    <div class="pub-card__body">
      ${when(p.year, `<p class="pub-card__year">${esc(p.year)}</p>`)}
      <h3 class="pub-card__title">${esc(t(p.title))}</h3>
      <div class="chip-row">${(p.chips || []).map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
      <p class="pub-card__meta">${esc(p.authors)}<br />${esc(p.venue)}</p>
    </div>
  </${tag}>`;
};

const linkUrl = (link) => (/^(https?:|mailto:)/.test(link) ? link : href(link));

export const experienceItem = (it) => {
  const title = it.link
    ? `<a class="exp-item__title" href="${esc(linkUrl(it.link))}">${esc(t(it.title))}</a>`
    : `<p class="exp-item__title">${esc(t(it.title))}</p>`;
  return `
  <li class="exp-item ${it.logo ? '' : 'exp-item--nologo'}">
    ${when(it.logo, () => {
      const [w, h] = it.logoSize || [72, 72];
      return `<div class="exp-item__logo"><img src="${asset(it.logo)}" alt="" loading="lazy" style="width:${w / 16}rem;height:${h / 16}rem" /></div>`;
    })}
    <div class="exp-item__body">
      ${when(it.eyebrow, `<p class="exp-item__eyebrow">${esc(t(it.eyebrow))}</p>`)}
      ${title}
      ${when(it.lines?.length, () => `<p class="exp-item__lines">${it.lines.map((l) => esc(t(l))).join('<br />')}</p>`)}
    </div>
    <p class="exp-item__date">${esc(it.date || '')}</p>
  </li>`;
};

/** Collapsible card. Toggle behaviour is attached by bindAccordions(). */
export const accordionCard = (group) => `
  <section class="acc-card ${group.compact ? 'acc-card--compact' : ''} ${group.dateTone === 'muted' ? 'acc-card--muted-dates' : ''}" data-open="true" id="exp-${esc(group.id)}">
    <button class="acc-card__head" type="button" aria-expanded="true" aria-controls="exp-${esc(group.id)}-panel">
      <h3 class="acc-card__title">${esc(t(group.title))}</h3>
      <span class="acc-card__chev">${icons.chevronUp}</span>
    </button>
    <div class="acc-card__panel" id="exp-${esc(group.id)}-panel">
      <div><ul class="acc-card__list">${group.items.map(experienceItem).join('')}</ul></div>
    </div>
  </section>`;

export const bindAccordions = (root) => {
  root.querySelectorAll('.acc-card').forEach((card) => {
    const btn = card.querySelector('.acc-card__head');
    btn.addEventListener('click', () => {
      const open = card.dataset.open !== 'true';
      card.dataset.open = String(open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
};
