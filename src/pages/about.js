/**
 * About page — Figma "Website" 2:1540 (1920 wide).
 *
 *   "About" title (x150)
 *   left  : profile card (photo, name, affiliation, links) — sticks while the CV scrolls
 *   right : CV rows — section label with chevron (x720) · items (x1029) · dates (x1577)
 *           Interests · Education · Corporate Experiences · Awards · Publications ·
 *           Exhibitions · Activities · Skills — every section folds open/closed.
 *
 * Content: content/about.js (interests, profile card) · content/experiences.js · content/skills.js
 */
import { createPage } from '../lib/page.js';
import { asset, esc, href, when } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { socialLinks } from '../content/site.js';
import { interests, profileCard } from '../content/about.js';
import experiences, { projectLinks } from '../content/experiences.js';
import skills from '../content/skills.js';
import { reveal } from '../lib/motion.js';
import '../styles/pages/about.css';

const CHEVRON = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.3 7 10 13l6.7-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const linkHref = (l) => (l.asset ? asset(l.url) : l.url);
const external = (url) => (/^https?:/.test(url) ? 'target="_blank" rel="noopener"' : '');
const linkUrl = (link) => (/^(https?:|mailto:)/.test(link) ? link : href(link));

/** '<Break>' → link to the project page when it exists; other text is escaped as is. */
const richLine = (line) =>
  esc(t(line)).replace(/&lt;([^&]+?)&gt;/g, (m, name) => {
    const slug = projectLinks[name.replace(/&amp;/g, '&')];
    return slug ? `<a class="cv-tag" href="${href('project.html', { slug })}">&lt;${name}&gt;</a>` : m;
  });

/* ---------- left: profile card ---------- */
const profile = () => `
  <aside class="about-profile">
    <div class="about-profile__inner">
      <img class="about-profile__photo" src="${asset(profileCard.photo)}" alt="${esc(profileCard.name)}" width="348" height="348" fetchpriority="high" />
      <h2 class="about-profile__name">${esc(profileCard.name)}</h2>
      <p class="about-profile__lines">${t(profileCard.lines).map(esc).join('<br />')}</p>
      <nav class="about-profile__links" aria-label="Links">
        ${profileCard.links
          .map(({ key, icon }) => {
            const l = socialLinks[key];
            return `<a href="${esc(linkHref(l))}" ${external(l.url)} title="${esc(l.label)}"><img src="${asset(icon)}" alt="${esc(l.label)}" width="36" height="36" /></a>`;
          })
          .join('')}
      </nav>
    </div>
  </aside>`;

/* ---------- right: CV sections ---------- */
const section = (id, label, body, i) => `
  <section class="cv-sec" id="about-${id}" data-open="true" data-reveal style="--i:${i}">
    <button class="cv-sec__head" type="button" aria-expanded="true" aria-controls="about-${id}-body">
      <span class="cv-sec__chev">${CHEVRON}</span>
      <h2 class="cv-sec__label">${esc(t(label))}</h2>
    </button>
    <div class="cv-sec__panel" id="about-${id}-body"><div class="cv-sec__inner">${body}</div></div>
  </section>`;

const interestsBody = () => `
  <ul class="cv-interests">
    ${interests.map((it) => `<li><h3>${esc(t(it.title))}</h3><p>${esc(t(it.desc))}</p></li>`).join('')}
  </ul>`;

const authorsLine = ({ list, me }) => list.map((n) => (n === me ? `<strong>${esc(n)}</strong>` : esc(n))).join(', ');

const item = (it, group) => {
  const title = it.link
    ? `<a class="cv-item__title" href="${esc(linkUrl(it.link))}">${esc(t(it.title))}</a>`
    : `<p class="cv-item__title">${esc(t(it.title))}</p>`;
  const lines = [...(it.authors ? [authorsLine(it.authors)] : []), ...(it.lines || []).map(richLine)];
  return `
  <li class="cv-item ${it.logo ? 'cv-item--logo' : ''}">
    <div class="cv-item__main">
      ${when(it.logo, () => {
        const [w, h] = it.logoSize || [48, 48];
        return `<span class="cv-item__logo"><img src="${asset(it.logo)}" alt="" loading="lazy" style="width:${w / 16}rem;height:${h / 16}rem" /></span>`;
      })}
      <div class="cv-item__body">
        ${when(it.eyebrow, `<p class="cv-item__eyebrow ${group.eyebrow === 'small' ? 'is-small' : ''}">${esc(t(it.eyebrow))}</p>`)}
        ${title}
        ${when(lines.length, `<p class="cv-item__lines">${lines.join('<br />')}</p>`)}
      </div>
    </div>
    <p class="cv-item__date">${esc(it.date || '')}</p>
  </li>`;
};

const dots = (level) =>
  `<span class="skill__dots" aria-label="${level} / 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < level ? 'on' : ''}"></i>`).join('')}</span>`;

const skillsBody = () =>
  skills
    .map(
      (g) => `
    <div class="cv-skills__group">
      <h3 class="cv-skills__label">${esc(t(g.group))}</h3>
      <ul class="cv-skills__items">
        ${g.items
          .map(
            (s) => `
          <li class="skill ${s.icon ? '' : 'skill--text'}">
            ${when(s.icon, () => {
              const [w, h] = s.size || [36, 36];
              return `<span class="skill__icon"><img src="${asset(s.icon)}" alt="" loading="lazy" style="width:${w / 16}rem;height:${h / 16}rem" /></span>`;
            })}
            <span class="skill__text"><span class="skill__name">${esc(s.name)}</span>${dots(s.level)}</span>
          </li>`,
          )
          .join('')}
      </ul>
    </div>`,
    )
    .join('');

const cv = () => {
  let i = 0;
  return [
    section('interests', 'Interests', interestsBody(), i++),
    ...experiences.map((g) => section(g.id, g.title, `<ul class="cv-list">${g.items.map((it) => item(it, g)).join('')}</ul>`, i++)),
    section('skills', 'Skills', `<div class="cv-skills">${skillsBody()}</div>`, i++),
  ].join('');
};

/* ---------- behaviour ---------- */
function bindSections(main) {
  main.querySelectorAll('.cv-sec').forEach((sec) => {
    const btn = sec.querySelector('.cv-sec__head');
    btn.addEventListener('click', () => {
      const open = sec.dataset.open !== 'true';
      sec.dataset.open = String(open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
}

createPage({
  id: 'about',
  title: () => tr('nav.about'),
  render: () => `
    <div class="top-grad" aria-hidden="true"></div>
    <article class="about">
      <h1 class="about__title" data-reveal>${esc(tr('nav.about'))}</h1>
      <div class="about__layout">
        ${profile()}
        <div class="about-cv">${cv()}</div>
      </div>
    </article>`,
  mount: (main) => {
    bindSections(main);
    // the rows inside each section follow their section in a short stagger
    main.querySelectorAll('.cv-sec').forEach((sec) =>
      sec.querySelectorAll('.cv-item, .cv-interests li, .cv-skills__group').forEach((el, j) => el.style.setProperty('--j', j)),
    );
    return reveal(main);
  },
});
