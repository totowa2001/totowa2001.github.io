/**
 * Admin (/admin/) — owner-only. Sign in with GitHub, see visitors, edit News / Publications.
 * Saves are commits to the site repo; GitHub Actions redeploys the site.
 */
// Styles are imported ?inline so the admin shares no CSS chunk with the site (site bundles stay identical).
import geist from '@fontsource-variable/geist/index.css?inline';
import pretendard from 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css?inline';
import tokens from '../styles/tokens.css?inline';
import newsCss from '../styles/pages/news.css?inline';
import pubCss from '../styles/pages/publications.css?inline';
import projectsCss from '../styles/pages/projects.css?inline';
import projectCss from '../styles/pages/project.css?inline';
import adminCss from './admin.css?inline';

import { esc } from './util.js';
import { API, REPO } from './config.js';
import { takeCallback, session, login, logout } from './auth.js';
import { undo } from './github.js';
import { dashboard } from './views/dashboard.js';
import { news, publications } from './views/schemas.js';
import { projectsView } from './views/projects.js';

const style = document.createElement('style');
style.textContent = [geist, pretendard, tokens, newsCss, pubCss, projectsCss, projectCss, adminCss].join('\n');
document.head.appendChild(style);

const app = document.getElementById('admin');
const TABS = [
  { id: 'dashboard', label: '대시보드', view: dashboard },
  { id: 'projects', label: 'Projects', view: projectsView },
  { id: 'news', label: 'News', view: news },
  { id: 'publications', label: 'Publications', view: publications },
];
const ERRORS = {
  state: '로그인 요청이 만료됐어요. 다시 시도해 주세요.',
  exchange: 'GitHub 로그인에 실패했어요. 다시 시도해 주세요.',
  'not-allowed': '이 GitHub 계정은 관리자 권한이 없어요.',
  expired: '로그인이 만료됐어요. 다시 로그인해 주세요.',
};

let tab = new URLSearchParams(location.search).get('tab') || 'dashboard';
if (!TABS.some((t) => t.id === tab)) tab = 'dashboard';

const loginScreen = (err) => {
  app.innerHTML = `
    <main class="ad-login">
      <h1>Admin</h1>
      <p class="ad-muted">${esc(REPO)}</p>
      ${err ? `<p class="ad-errors">${esc(ERRORS[err] || err)}</p>` : ''}
      ${
        API
          ? '<button type="button" class="ad-btn ad-btn--primary ad-btn--lg" data-login>GitHub로 로그인</button>'
          : '<p class="ad-errors">site.config.json의 adminApi(Worker 주소)가 아직 비어 있어요.</p>'
      }
    </main>`;
  app.querySelector('[data-login]')?.addEventListener('click', login);
};

const render = () => {
  const s = session();
  if (!s) return loginScreen();
  const current = TABS.find((t) => t.id === tab);
  app.innerHTML = `
    <header class="ad-top">
      <strong class="ad-top__brand">JL Admin</strong>
      <nav class="ad-tabs">${TABS.map((t) => `<button type="button" data-tab="${t.id}" aria-current="${t.id === tab ? 'page' : 'false'}">${t.label}</button>`).join('')}</nav>
      <div class="ad-top__me">
        ${s.avatar ? `<img src="${esc(s.avatar)}" alt="" />` : ''}<span>${esc(s.login)}</span>
        <button type="button" class="ad-btn" data-logout>로그아웃</button>
      </div>
    </header>
    <div class="ad-main">${current.view.render()}</div>`;
  app.querySelectorAll('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      tab = b.dataset.tab;
      history.replaceState(null, '', `?tab=${tab}`);
      render();
    }),
  );
  app.querySelector('[data-logout]').addEventListener('click', logout);
  try {
    current.view.mount(app.querySelector('.ad-main'), { rerender: render, undo });
  } catch (e) {
    handle(e);
  }
};

const handle = (e) => {
  const msg = e?.message || String(e);
  if (msg === 'signed-out' || msg === 'expired') return loginScreen('expired');
  console.error(e);
};
window.addEventListener('unhandledrejection', (ev) => {
  const m = ev.reason?.message;
  if (m === 'signed-out' || m === 'expired') {
    ev.preventDefault();
    loginScreen('expired');
  }
});

const boot = () => {
  const cb = takeCallback();
  if (cb?.error) loginScreen(cb.error);
  else render();
};
window.addEventListener('hashchange', boot);
boot();
