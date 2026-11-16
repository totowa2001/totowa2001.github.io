import { createPage } from '../lib/page.js';
import { asset, esc } from '../lib/dom.js';
import { t } from '../lib/i18n.js';
import { profile, socialLinks, homeDock } from '../content/site.js';
import { interests, milestones } from '../content/home.js';
import experiences from '../content/experiences.js';
import skills from '../content/skills.js';
import { accordionCard, bindAccordions } from '../components/cards.js';
import '../styles/pages/home.css';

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
    <div class="home-hero__portrait"><img src="${asset(profile.portrait)}" alt="${esc(profile.nameEn)}" /></div>
    <h1 class="home-hero__name"><span class="ko">${esc(profile.nameKo)}</span><span class="en">${esc(profile.nameEn)}</span></h1>
    <div class="home-hero__intro">${t(profile.intro).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
    ${cvLink('Curriculum Vitae >', 'home-hero__cv')}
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
      <h2 class="section-title">Interests</h2>
      <ul class="interest-grid">
        ${interests
          .map((it) => `<li class="interest-card"><h3>${esc(t(it.title))}</h3><p>${esc(t(it.desc))}</p></li>`)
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
      <h2 class="section-title">Milestone</h2>
      <ol class="timeline">
        ${milestones
          .map(
            (m, i) => `
          <li class="timeline__item" style="--pos:${position(m, i).toFixed(4)}">
            <span class="timeline__year">${m.year}</span>
            <span class="timeline__dot"></span>
            <span class="timeline__text" style="${m.width ? `width:${m.width / 16}rem` : 'white-space:nowrap'}">${text(m)}</span>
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
      <h2 class="section-title">Experiences</h2>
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
      <h2 class="section-title">Skills</h2>
      ${cvLink('Download CV >')}
      <div class="skills">
        ${skills
          .map(
            (g) => `
          <div class="skills__row">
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

createPage({
  id: 'home',
  title: '',
  render: () =>
    hero() + interestsSection() + milestoneSection() + experienceSection() + skillsSection() + dock(),
  mount: (main) => bindAccordions(main),
});
