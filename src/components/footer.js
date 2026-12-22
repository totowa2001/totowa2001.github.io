import { esc } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { icons } from './icons.js';
import { scrollToY } from '../lib/smoothScroll.js';

export const renderFooter = () => `
  <footer class="site-footer">
    <button class="to-top" type="button" data-action="to-top">${icons.arrowUp}<span>${esc(tr('common.moveToTop'))}</span></button>
  </footer>`;

export const bindFooter = (root) => {
  root.querySelector('[data-action="to-top"]')?.addEventListener('click', () =>
    scrollToY(0),
  );
};
