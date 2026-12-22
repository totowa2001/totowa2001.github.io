import { navItems } from '../content/site.js';
import { esc, href, qs } from '../lib/dom.js';
import { getLang, setLang, tr } from '../lib/i18n.js';
import { icons } from './icons.js';
import { renderSearchField, bindSearch } from './search.js';

const langSwitch = () => `
  <div class="lang-switch" role="group" aria-label="Language">
    <button type="button" data-lang="en" aria-pressed="${getLang() === 'en'}">EN</button>
    <button type="button" data-lang="ko" aria-pressed="${getLang() === 'ko'}">KR</button>
  </div>`;

/** Wordmark, top-left on every page — links to the landing page. */
const wordmark = (active) =>
  `<a class="wordmark" href="${href('')}" ${active === 'landing' ? 'aria-current="page"' : ''}>Jonghyun Lee</a>`;

/**
 * Site header (Figma "Website" 2:230 / 2:1540): wordmark left · text navigation centre
 * (current page in an ink pill) · EN/KR right. The pill is a real element with its own
 * view-transition-name, so between pages it glides from the old tab to the new one
 * (styles/transitions.css) while the header itself stays put.
 * @param {string} active  id of the current page (matches navItems[].id, or 'landing')
 */
export const renderHeader = (active) => `
  <header class="site-header ${active === 'landing' ? 'site-header--landing' : ''}">
    ${wordmark(active)}
    <nav class="nav" aria-label="Main">
      ${navItems
        .map(
          (item) =>
            `<a class="nav__link" href="${href(item.page)}" ${item.id === active ? 'aria-current="page"' : ''}>${
              item.id === active ? '<span class="nav__pill" aria-hidden="true"></span>' : ''
            }${esc(tr(item.label))}</a>`,
        )
        .join('')}
      <button class="nav__icon-btn" type="button" data-action="search" aria-label="${esc(tr('nav.search'))}">${icons.search}</button>
      ${renderSearchField()}
      <button class="nav__icon-btn nav__menu-btn" type="button" data-action="menu" aria-label="${esc(tr('nav.menu'))}" aria-expanded="false">${icons.menu}</button>
    </nav>
    ${langSwitch()}
  </header>`;

/**
 * Detail-page header: back button + section tabs.
 * @param {{ backHref: string, tabs: {id:string,label:string,disabled?:boolean}[] }} opts
 */
export const renderSubHeader = ({ backHref, tabs }) => `
  <header class="site-header">
    ${wordmark()}
    <nav class="subnav" aria-label="Sections">
      <a class="subnav__back" href="${backHref}" aria-label="${esc(tr('nav.back'))}">${icons.chevronLeft}</a>
      <div class="subnav__tabs">
        ${tabs
          .map((tab, i) =>
            tab.disabled
              ? `<span class="subnav__tab" style="opacity:.15" aria-disabled="true">${esc(tab.label)}</span>`
              : `<a class="subnav__tab" href="#${esc(tab.id)}" data-tab="${esc(tab.id)}" ${i === 0 ? 'aria-current="true"' : ''}>${esc(tab.label)}</a>`,
          )
          .join('')}
      </div>
    </nav>
    ${langSwitch()}
  </header>`;

/** Wire up header interactions (call after every render). */
export const bindHeader = (root) => {
  root.querySelectorAll('[data-lang]').forEach((btn) =>
    btn.addEventListener('click', () => setLang(btn.dataset.lang)),
  );
  bindSearch(root);
  initAutoHide();

  const menuBtn = qs('[data-action="menu"]', root);
  menuBtn?.addEventListener('click', () => {
    const nav = menuBtn.closest('.nav');
    const open = nav.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
};

/**
 * Hide the floating header while scrolling down, show it again on scroll up
 * (always visible near the top of the page). Registered once per page load.
 */
let autoHideReady = false;
function initAutoHide() {
  if (autoHideReady) return;
  autoHideReady = true;
  let lastY = window.scrollY;
  let ticking = false;
  const THRESHOLD = 6; // px of movement before reacting
  const update = () => {
    ticking = false;
    const header = document.querySelector('.site-header');
    if (!header) return;
    const y = window.scrollY;
    const searching = header.querySelector('.nav.is-searching, .nav.is-open');
    header.classList.toggle('is-scrolled', y > 8);
    if (y < 80 || searching) header.classList.remove('is-hidden');
    else if (y > lastY + THRESHOLD) header.classList.add('is-hidden');
    else if (y < lastY - THRESHOLD) header.classList.remove('is-hidden');
    if (Math.abs(y - lastY) > THRESHOLD) lastY = y;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
}
