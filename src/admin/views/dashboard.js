/** Dashboard: visitors (GoatCounter via the Worker), last deploy, recent commits. */
import { esc } from '../util.js';
import { API, SITE_URL } from '../config.js';
import { token } from '../auth.js';
import { latestRun, recentCommits } from '../github.js';

const stats = async (path, days) => {
  // GoatCounter wants RFC 3339 date-times; "오늘" = since local midnight
  const end = new Date();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const q = new URLSearchParams({ start: start.toISOString(), end: end.toISOString() });
  if (path !== 'total') q.set('limit', '10');
  const r = await fetch(`${API}/stats/${path}?${q}`, { headers: { authorization: `Bearer ${await token()}` } });
  if (r.status === 404) return {}; // no data yet for this breakdown
  if (!r.ok) throw new Error(`stats ${r.status}`);
  return r.json();
};

const RANGES = [
  { id: 1, label: '오늘' },
  { id: 7, label: '7일' },
  { id: 30, label: '30일' },
];
let range = 7;

const bars = (rows, total) =>
  rows.length
    ? `<ul class="ad-bars">${rows
        .map(
          (r) => `<li><span class="ad-bars__name" title="${esc(r.name)}">${esc(r.name || '(직접 방문)')}</span>
            <span class="ad-bars__bar"><i style="width:${total ? Math.max(2, (r.count / total) * 100) : 0}%"></i></span>
            <span class="ad-bars__n">${r.count}</span></li>`,
        )
        .join('')}</ul>`
    : '<p class="ad-muted">아직 데이터가 없어요.</p>';

const sparkline = (days) => {
  if (!days.length) return '';
  const max = Math.max(1, ...days.map((d) => d.n));
  const w = 100 / days.length;
  return `<svg class="ad-spark" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="일별 방문자">
    ${days.map((d, i) => `<rect x="${i * w + w * 0.15}" y="${40 - (d.n / max) * 38}" width="${w * 0.7}" height="${(d.n / max) * 38}"><title>${d.day}: ${d.n}</title></rect>`).join('')}
  </svg>`;
};

const statusText = (run) => {
  if (!run) return '배포 기록 없음';
  const map = { queued: '대기 중', in_progress: '배포 중…', completed: run.conclusion === 'success' ? '배포 완료' : `실패 (${run.conclusion})` };
  return `${map[run.status] || run.status} · ${new Date(run.updated_at).toLocaleString('ko-KR')}`;
};

export const dashboard = {
  render: () => `
    <section class="ad-view">
      <header class="ad-view__head">
        <h2>대시보드</h2>
        <div class="ad-seg">${RANGES.map((r) => `<button type="button" data-range="${r.id}" aria-pressed="${r.id === range}">${r.label}</button>`).join('')}</div>
      </header>
      <div class="ad-grid">
        <article class="ad-card ad-card--wide"><h3>방문자</h3><div data-slot="total" class="ad-loading">불러오는 중…</div></article>
        <article class="ad-card"><h3>유입 경로</h3><div data-slot="refs" class="ad-loading">불러오는 중…</div></article>
        <article class="ad-card"><h3>많이 본 페이지</h3><div data-slot="pages" class="ad-loading">불러오는 중…</div></article>
        <article class="ad-card"><h3>국가</h3><div data-slot="locations" class="ad-loading">불러오는 중…</div></article>
        <article class="ad-card"><h3>기기 · 브라우저</h3><div data-slot="systems" class="ad-loading">불러오는 중…</div></article>
        <article class="ad-card ad-card--wide"><h3>사이트 배포</h3><div data-slot="deploy" class="ad-loading">불러오는 중…</div></article>
      </div>
    </section>`,

  mount: (root, { rerender }) => {
    root.querySelectorAll('[data-range]').forEach((b) =>
      b.addEventListener('click', () => {
        range = Number(b.dataset.range);
        rerender();
      }),
    );
    const slot = (k, html) => {
      const el = root.querySelector(`[data-slot="${k}"]`);
      if (el) {
        el.classList.remove('ad-loading');
        el.innerHTML = html;
      }
    };
    const fail = (k) => (e) => slot(k, `<p class="ad-muted">불러오지 못했어요 (${esc(e.message)}).</p>`);

    if (!API) {
      ['total', 'refs', 'pages', 'locations', 'systems'].forEach((k) => slot(k, '<p class="ad-muted">site.config.json의 adminApi가 비어 있어요.</p>'));
    } else {
      stats('total', range)
        .then((d) => {
          const days = (d.stats || []).map((s) => ({ day: s.day, n: s.daily ?? 0 }));
          slot('total', `<p class="ad-big">${d.total ?? 0}<small>명 방문 · 최근 ${range === 1 ? '오늘' : `${range}일`}</small></p>${sparkline(days)}`);
        })
        .catch(fail('total'));
      stats('toprefs', range)
        .then((d) => {
          const rows = (d.stats || []).map((s) => ({ name: s.name, count: s.count }));
          slot('refs', bars(rows, Math.max(...rows.map((r) => r.count), 0)));
        })
        .catch(fail('refs'));
      stats('hits', range)
        .then((d) => {
          const rows = (d.hits || []).map((h) => ({ name: h.path, count: h.count }));
          slot('pages', bars(rows, Math.max(...rows.map((r) => r.count), 0)));
        })
        .catch(fail('pages'));
      stats('locations', range)
        .then((d) => {
          const rows = (d.stats || []).map((s) => ({ name: s.name, count: s.count }));
          slot('locations', bars(rows, Math.max(...rows.map((r) => r.count), 0)));
        })
        .catch(fail('locations'));
      Promise.all([stats('systems', range), stats('browsers', range)])
        .then(([s, b]) => {
          const a = (s.stats || []).slice(0, 4).map((x) => ({ name: x.name, count: x.count }));
          const c = (b.stats || []).slice(0, 4).map((x) => ({ name: x.name, count: x.count }));
          slot('systems', bars(a, Math.max(...a.map((r) => r.count), 0)) + bars(c, Math.max(...c.map((r) => r.count), 0)));
        })
        .catch(fail('systems'));
    }

    Promise.all([latestRun(), recentCommits(5)])
      .then(([run, commits]) =>
        slot(
          'deploy',
          `<p><span class="ad-dot" data-state="${run?.conclusion || run?.status || 'none'}"></span>${esc(statusText(run))}
            ${run ? ` · <a href="${esc(run.html_url)}" target="_blank" rel="noopener">GitHub Actions</a>` : ''}
            · <a href="${esc(SITE_URL)}/" target="_blank" rel="noopener">사이트 열기</a></p>
          <ul class="ad-commits">${commits
            .map((c) => `<li><time>${new Date(c.commit.author.date).toLocaleString('ko-KR')}</time> ${esc(c.commit.message.split('\n')[0])}</li>`)
            .join('')}</ul>`,
        ),
      )
      .catch(fail('deploy'));
  },
};
