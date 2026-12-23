/**
 * News page — Figma "Website" 90:3886.
 *
 *   News (title)
 *   Latest         newest item · two photos + text (date · location top, headline copy bottom-anchored)
 *   Recent News    the rest of the last RECENT_MONTHS months · 2-column grid of photo + text
 *   Every photo is one size — News_Thumbnail, 315 × 394 (.news-thumb).
 *   Previous News  older items · 5-column photo cards with a soft white top/bottom veil;
 *                  first row shown, "Show all (n)" opens the rest in place. Year filter on the
 *                  right of the section header.
 *
 * News items are plain articles (no links). Content: src/content/news.js — sorted and split
 * here, so items can be added in any order.
 */
import { createPage } from '../lib/page.js';
import { asset, esc, when } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import news, { RECENT_MONTHS } from '../content/news.js';
import { reveal } from '../lib/motion.js';
import { scrollToY } from '../lib/smoothScroll.js';
import '../styles/pages/news.css';

const ROW = 5; // Previous News cards per row (desktop)

/** 'YYYY.MM.DD' | 'YYYY.MM' → Date (missing day = 1st) */
const toDate = (s) => {
  const [y, m = 1, d = 1] = String(s).split('.').map(Number);
  return new Date(y, m - 1, d);
};
const yearOf = (s) => String(s).slice(0, 4);
const iso = (s) => esc(String(s).replace(/\./g, '-'));
/** text with optional '\n' line breaks (desktop only, see news.css) */
const lines = (v) => esc(t(v)).replace(/\n/g, '<br />');

function split() {
  const sorted = [...news].sort((a, b) => toDate(b.date) - toDate(a.date));
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setMonth(cutoff.getMonth() - RECENT_MONTHS);
  const [latest, ...rest] = sorted;
  return {
    latest,
    recent: rest.filter((n) => toDate(n.date) >= cutoff),
    previous: rest.filter((n) => toDate(n.date) < cutoff),
  };
}

const photo = (src, cls, eager = false) =>
  src
    ? `<div class="${cls}"><img src="${asset(src)}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" /></div>`
    : `<div class="${cls} is-empty" aria-hidden="true"></div>`;

/* Latest meta icons (Figma Icons: Calendar, Water Drop + dot) — stroke follows the text colour */
const ICON = {
  date: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 4.625H7a4 4 0 0 0-4 4v8.75a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-8.75a4 4 0 0 0-4-4ZM3 10.625h18M17 2.625v4M7 2.625v4"/></svg>',
  place:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.723c0 4.525 4.59 8.481 6.81 10.136a2 2 0 0 0 2.38 0C15.41 19.204 20 15.248 20 10.723 20 4.743 15 2.75 12 2.75S4 4.743 4 10.723Z"/><circle cx="12" cy="10.8" r="2.4"/></svg>',
};

/** Latest only: date (+ location) with icons; Recent / Previous show the plain date. */
const meta = (n) => `
  <div class="news-meta">
    <span class="news-meta__item">${ICON.date}<time class="news-date" datetime="${iso(n.date)}">${esc(n.date)}</time></span>
    ${when(n.location, () => `<span class="news-meta__item">${ICON.place}<span>${esc(t(n.location))}</span></span>`)}
  </div>`;

const copy = (n, withMeta = false) => `
  <div class="news-text">
    ${withMeta ? meta(n) : `<time class="news-date" datetime="${iso(n.date)}">${esc(n.date)}</time>`}
    <div class="news-copy">
      <h3 class="news-title">${lines(n.title)}</h3>
      ${when(n.sub, () => `<p class="news-sub">${lines(n.sub)}</p>`)}
    </div>
  </div>`;

const section = (key, body, extra = '') => `
  <section class="news-sec news-sec--${key}" data-reveal>
    <header class="news-sec__head">
      <h2 class="news-sec__label">${esc(tr(`news.${key}`))}</h2>
      ${extra}
    </header>
    ${body}
  </section>`;

const latestHtml = (n) =>
  section(
    'latest',
    `<article class="news-latest">
      <div class="news-latest__media">${photo(n.images?.[0], 'news-thumb', true)}${photo(n.images?.[1], 'news-thumb', true)}</div>
      ${copy(n, true)}
    </article>`,
  );

const recentHtml = (list) =>
  section(
    'recent',
    `<div class="news-rows">${list.map((n) => `<article class="news-row">${photo(n.images?.[0], 'news-thumb')}${copy(n)}</article>`).join('')}</div>`,
  );

/* ---------- Previous News: year filter + collapsible grid ---------- */
const state = { year: 'all', open: false };

const card = (n) => `
  <article class="news-card${n.images?.[0] ? '' : ' is-empty'}">
    ${when(n.images?.[0], () => `<img class="news-card__img" src="${asset(n.images[0])}" alt="" loading="lazy" decoding="async" />`)}
    <span class="news-card__blur" aria-hidden="true"></span>
    <span class="news-card__veil" aria-hidden="true"></span>
    <time class="news-date" datetime="${iso(n.date)}">${esc(n.date)}</time>
    <h3 class="news-card__title">${lines(n.title)}</h3>
  </article>`;

const previousBody = (list) => {
  const shown = state.year === 'all' ? list : list.filter((n) => yearOf(n.date) === state.year);
  // collapsed = one row: 5 cards on desktop, 3 on tablet, 2 on phones (news.css)
  const n = shown.length;
  const fits = [n <= ROW && 'fit5', n <= 3 && 'fit3', n <= 2 && 'fit2'].filter(Boolean).join(' ');
  return `
    <div class="news-grid${state.open ? ' is-open' : ''}" id="news-previous-grid">
      ${shown.map((it, i) => `<div class="news-grid__cell${i >= ROW ? ' is-extra' : ''}">${card(it)}</div>`).join('')}
    </div>
    ${when(
      n > 2,
      () => `<div class="news-more ${fits}">
        <button type="button" class="news-more__btn" data-news-more aria-expanded="${state.open}" aria-controls="news-previous-grid">
          ${
            state.open
              ? esc(tr('news.showLess'))
              : `${esc(tr('news.showAll'))} (<span class="c5">${Math.max(0, n - 5)}</span><span class="c3">${Math.max(0, n - 3)}</span><span class="c2">${Math.max(0, n - 2)}</span>)`
          }
        </button>
      </div>`,
    )}`;
};

const yearFilter = (list) => {
  const years = [...new Set(list.map((n) => yearOf(n.date)))];
  if (years.length < 2) return '';
  return `<div class="news-years" role="group" aria-label="Year">
    ${['all', ...years]
      .map((y) => `<button type="button" class="news-year" data-year="${y}" aria-pressed="${state.year === y}">${esc(y === 'all' ? tr('news.all') : y)}</button>`)
      .join('')}
  </div>`;
};

createPage({
  id: 'news',
  title: () => tr('nav.news'),
  render: () => {
    const { latest, recent, previous } = split();
    return `
      <div class="top-grad" aria-hidden="true"></div>
      <div class="news">
        <h1 class="news__title" data-reveal>${esc(tr('nav.news'))}</h1>
        ${when(latest, () => latestHtml(latest))}
        ${when(recent.length, () => recentHtml(recent))}
        ${when(previous.length, () => section('previous', `<div data-previous>${previousBody(previous)}</div>`, yearFilter(previous)))}
      </div>`;
  },
  mount: (main) => {
    const { previous } = split();
    const box = main.querySelector('[data-previous]');
    const sec = main.querySelector('.news-sec--previous');
    if (box && sec) {
      const redraw = () => {
        box.innerHTML = previousBody(previous);
        sec.querySelectorAll('.news-year').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.year === state.year)));
      };
      sec.addEventListener('click', (e) => {
        const yearBtn = e.target.closest('.news-year');
        if (yearBtn) {
          state.year = yearBtn.dataset.year;
          redraw();
          return;
        }
        if (e.target.closest('[data-news-more]')) {
          const wasOpen = state.open;
          state.open = !state.open;
          redraw();
          if (wasOpen) scrollToY(sec, { offset: -96 }); // closing: back to the section header
        }
      });
    }
    const stop = reveal(main);
    // Recent News is part of the first view (it sits just under Latest), so it comes in with the
    // page instead of waiting for the scroll threshold. Previous News keeps the scroll reveal.
    const recent = main.querySelector('.news-sec--recent');
    if (recent) {
      recent.style.setProperty('--i', 2);
      requestAnimationFrame(() => recent.classList.add('is-in'));
    }
    return stop;
  },
});
