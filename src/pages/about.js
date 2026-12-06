import { createPage } from '../lib/page.js';
import { asset, esc } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { profile, socialLinks, homeDock } from '../content/site.js';
import { interests, milestones } from '../content/about.js';
import experiences from '../content/experiences.js';
import skills from '../content/skills.js';
import { accordionCard, bindAccordions } from '../components/cards.js';
import { reveal, onScrollFrame, progress } from '../lib/motion.js';
import { prefersReducedMotion } from '../lib/dom.js';
import '../styles/pages/about.css';

const linkHref = (l) => (l.asset ? asset(l.url) : l.url);
const external = (url) => (/^https?:/.test(url) ? 'target="_blank" rel="noopener"' : '');
const cvLink = (label, cls = 'section-sublink') =>
  `<a class="${cls}" href="${asset(profile.cvUrl)}" target="_blank" rel="noopener">${esc(label)}</a>`;

/* ---------- Hero (Figma 257:5961, 0–1165px) ---------- */
const hero = () => `
  <section class="home-hero">
    <div class="hero-grid" aria-hidden="true"></div>
    <div class="glow"></div>
    <p class="home-hero__bgword" aria-hidden="true">${esc(profile.nameEn)}</p>
    <div class="home-hero__portrait" data-reveal style="--i:0"><img src="${asset(profile.portrait)}" alt="${esc(profile.nameEn)}" /></div>
    <h1 class="home-hero__name" data-reveal style="--i:1"><span class="ko">${esc(profile.nameKo)}</span><span class="en">${esc(profile.nameEn)}</span></h1>
    <div class="home-hero__intro" data-reveal style="--i:2">${t(profile.intro).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
    ${cvLink('Curriculum Vitae >', 'home-hero__cv" data-reveal style="--i:3')}
  </section>`;

/* ---------- Link dock — fixed to the viewport (Figma 257:6824) ---------- */
const tileStyle = (tile = {}) =>
  [
    tile.bg && `--tile-bg:${tile.bg}`,
    tile.pad && `--tile-pad:${tile.pad}`,
    tile.fit && `--tile-fit:${tile.fit}`,
    tile.scale && `--tile-scale:${tile.scale}`,
  ]
    .filter(Boolean)
    .join(';');

const dock = () => `
  <nav class="dock" aria-label="Links">
    ${homeDock
      .map((k) => socialLinks[k])
      .map(
        (l) =>
          `<a href="${esc(linkHref(l))}" ${external(l.url)} title="${esc(l.label)}" style="${tileStyle(l.tile)}"><img src="${asset(l.icon)}" alt="${esc(l.label)}" /></a>`,
      )
      .join('')}
  </nav>`;

/* ---------- Interests ---------- */
const interestsSection = () => `
  <section class="home-section home-interests">
    <div class="glow"></div>
    <div class="container">
      <h2 class="section-title" data-reveal>Interests</h2>
      <ul class="interest-grid">
        ${interests
          .map(
            (it, i) =>
              `<li class="interest-card" data-reveal style="--i:${i + 1}"><h3>${esc(t(it.title))}</h3><p>${esc(t(it.desc)).replace(/\n/g, '<br />')}</p></li>`,
          )
          .join('')}
      </ul>
    </div>
  </section>`;

/* ---------- Milestone ---------- */
const milestoneSection = () => {
  const years = milestones.map((m) => m.year);
  const min = Math.min(...years);
  const span = Math.max(...years) - min || 1;
  const even = (i) => (milestones.length > 1 ? i / (milestones.length - 1) : 0.5);
  // explicit `pos` from content wins; otherwise half time-proportional, half evenly spaced
  const position = (m, i) => m.pos ?? 0.5 * ((m.year - min) / span) + 0.5 * even(i);
  const text = (m) => esc(t(m.text)).replace(/\n/g, '<br />');
  return `
  <section class="home-section home-milestone">
    <div class="glow"></div>
    <div class="container">
      <h2 class="section-title" data-reveal>Milestone</h2>
      <ol class="timeline" data-timeline>
        ${milestones
          .map(
            (m, i) => `
          <li class="timeline__item" style="--pos:${position(m, i).toFixed(4)}" data-pos="${position(m, i).toFixed(4)}">
            <span class="timeline__year">${m.year}</span>
            <span class="timeline__dot"></span>
            <span class="timeline__text" style="${m.width ? `width:${m.width / 16}rem` : 'white-space:nowrap'}">${text(m)}</span>
            ${m.logo ? `<img class="timeline__logo" src="${asset(m.logo)}" alt="" loading="lazy" />` : ''}
          </li>`,
          )
          .join('')}
      </ol>
    </div>
  </section>`;
};

/* ---------- Experiences ---------- */
const experienceSection = () => {
  const col = (side) => experiences.filter((g) => g.column === side).map(accordionCard).join('');
  return `
  <section class="home-section home-experiences" id="experiences">
    <div class="glow"></div>
    <div class="container">
      <h2 class="section-title" data-reveal>Experiences</h2>
      ${cvLink('Download CV >')}
      <div class="exp-columns">
        <div class="exp-col">${col('left')}</div>
        <div class="exp-col">${col('right')}</div>
      </div>
    </div>
  </section>`;
};

/* ---------- Skills ---------- */
const dots = (level) =>
  `<span class="skill__dots" aria-label="${level} / 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < level ? 'on' : ''}"></i>`).join('')}</span>`;

const skillsSection = () => `
  <section class="home-section home-skills">
    <div class="glow"></div>
    <div class="container">
      <h2 class="section-title" data-reveal>Skills</h2>
      ${cvLink('Download CV >')}
      <div class="skills">
        ${skills
          .map(
            (g, gi) => `
          <div class="skills__row" data-reveal style="--i:${gi}">
            <p class="skills__label">${esc(t(g.group))}</p>
            <ul class="skills__items">
              ${g.items
                .map(
                  (s) => `
                <li class="skill ${s.icon ? '' : 'skill--text'}">
                  ${s.icon ? `<span class="skill__icon"><img src="${asset(s.icon)}" alt="" loading="lazy" /></span>` : ''}
                  <span class="skill__text"><span class="skill__name">${esc(s.name)}</span>${dots(s.level)}</span>
                </li>`,
                )
                .join('')}
            </ul>
          </div>`,
          )
          .join('')}
      </div>
    </div>
  </section>`;

/* ---------- Interactions ---------- */

/** Milestone: the line fills left → right continuously with the scroll; each year's text and logo
 *  appear the moment the fill reaches its dot, and leave again when scrolling back up. */
function bindTimeline(main) {
  const tl = main.querySelector('[data-timeline]');
  if (!tl) return null;
  const items = [...tl.querySelectorAll('.timeline__item')];
  tl.classList.add('is-live');
  return onScrollFrame(() => {
    const p = progress(tl, 0.95, 0.35); // linear with the scroll
    tl.style.setProperty('--draw', p.toFixed(4));
    items.forEach((el) => el.classList.toggle('is-on', p >= parseFloat(el.dataset.pos)));
  });
}

/** Hero depth by scroll speed only: the background name is far, so it moves slower than the page;
 *  the portrait and text are near and scroll normally. No scaling — at rest it looks exactly like the design. */
function bindHeroParallax(main) {
  const word = main.querySelector('.home-hero__bgword');
  return onScrollFrame(() => {
    const y = Math.min(window.scrollY, 1400);
    if (word) word.style.translate = `0 ${(y * 0.45).toFixed(1)}px`;
  });
}

createPage({
  id: 'about',
  title: () => tr('nav.about'),
  render: () =>
    hero() + interestsSection() + milestoneSection() + experienceSection() + skillsSection() + dock(),
  mount: (main) => {
    bindAccordions(main);
    // experience cards rise in column by column; their rows follow in a short stagger
    main.querySelectorAll('.exp-col').forEach((col) =>
      col.querySelectorAll('.acc-card').forEach((card, i) => {
        card.setAttribute('data-reveal', '');
        card.style.setProperty('--i', i);
        card.querySelectorAll('.exp-item').forEach((it, j) => it.style.setProperty('--j', j));
      }),
    );
    const stopReveal = reveal(main);
    const cleanups = [stopReveal];
    if (!prefersReducedMotion()) cleanups.push(bindHeroParallax(main), bindTimeline(main));
    else main.querySelectorAll('.timeline__item').forEach((el) => el.classList.add('is-on'));
    return () => cleanups.forEach((fn) => fn && fn());
  },
});
