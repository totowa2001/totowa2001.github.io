/**
 * Page shell shared by every page entry (src/pages/*.js).
 *
 *   createPage({
 *     id: 'projects',                 // highlights the nav item
 *     title: () => 'Projects',        // document title (may use t())
 *     header: () => html,             // optional custom header
 *     render: () => html,             // <main> content
 *     mount: (main) => cleanupFn,     // optional: attach behaviour after render
 *   })
 *
 * The page re-renders automatically when the language changes.
 */
import '@fontsource-variable/geist';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '../styles/main.css';

import { renderHeader, bindHeader } from '../components/header.js';
import { renderFooter, bindFooter } from '../components/footer.js';
import { onLangChange } from './i18n.js';
import { initCursor } from '../components/cursor.js';
import { initSmoothScroll, scrollToY } from './smoothScroll.js';

const SITE_NAME = 'Jonghyun Lee';

export function createPage({ id, title, header, render, mount, footer = true }) {
  const app = document.getElementById('app');
  let cleanup;

  const draw = () => {
    if (typeof cleanup === 'function') cleanup();
    const pageTitle = typeof title === 'function' ? title() : title;
    document.title = pageTitle ? `${pageTitle} — ${SITE_NAME}` : SITE_NAME;

    app.innerHTML = `
      ${header ? header() : renderHeader(id)}
      <main class="page-main" id="main">${render()}</main>
      ${footer ? renderFooter() : ''}`;

    bindHeader(app);
    bindFooter(app);
    cleanup = mount?.(app.querySelector('#main'));
  };

  draw();
  initCursor();
  initSmoothScroll();
  onLangChange(() => {
    const y = window.scrollY;
    draw();
    scrollToY(y, { immediate: true });
  });
}
