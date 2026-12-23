/**
 * Projects (2-A): list with ordering, add / edit / hide / delete.
 * One JSON file per project (src/content/data/projects/<slug>.json) + project-filters.json (Topic list).
 * The detail layout itself (sections, custom layouts like Nabla) is made from Figma and is never touched here.
 */
import { esc, asset } from '../util.js';
import { PATHS, LIMITS, IMAGES } from '../config.js';
import { readJson, listDir, toJsonText, commit } from '../github.js';
import { field, wireCounters, values } from '../fields.js';
import { pickImage } from '../image.js';

const LINKS = [
  { key: 'youtube', label: 'YouTube', icon: 'youtube.svg', ph: 'https://www.youtube.com/watch?v=…' },
  { key: 'github', label: 'GitHub', icon: 'github.png', ph: 'https://github.com/…' },
  { key: 'behance', label: 'Behance', icon: 'behance.png', ph: 'https://www.behance.net/gallery/…' },
  { key: 'reddot', label: 'Red Dot', icon: 'reddot.svg', ph: 'https://www.red-dot.org/project/…' },
];
const MAX_EXTERNAL = 5;

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'project';
const str = (v) => (v && typeof v === 'object' ? v.en || '' : v || '');
const lines = (s) =>
  String(s || '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);
const roleToText = (role) =>
  (Array.isArray(role) ? role : role ? [role] : []).map((r) => (Array.isArray(r) ? `${str(r[0])} | ${r[1] || ''}` : str(r))).join('\n');
const textToRole = (text) => {
  const ls = lines(text).map((l) => (l.includes('|') ? l.split('|').map((x) => x.trim()) : l));
  return ls.length <= 1 && !Array.isArray(ls[0]) ? ls[0] || '' : ls;
};
const introOf = (p) => {
  const ls = String(str(p.intro)).split('\n');
  return { summary: p.summary ? str(p.summary) : ls[0] || '', description: p.description ? str(p.description) : ls.slice(1).join('\n') };
};
const httpOk = (u) => !u || /^https?:\/\//.test(u);
const stamp = () => Date.now().toString(36);

let state = null; // { filters, items: [{ path, data }], order: [path…] | null }
let editing = null; // { path|null, data, images: { grid, hero }, external: [] }
let message = '';
let busy = false;

const load = async () => {
  const [filters, paths] = await Promise.all([readJson(PATHS.projectFilters), listDir(PATHS.projectsDir)]);
  const files = paths.filter((p) => /\/[^_][^/]*\.json$/.test(p));
  const items = await Promise.all(files.map(async (path) => ({ path, data: await readJson(path) })));
  items.sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999) || (b.data.year ?? 0) - (a.data.year ?? 0));
  state = { filters, items, reordered: false };
};

/* ------------------------------------------------------------------ list */
const listHtml = () => `
  <header class="ad-view__head">
    <h2>Projects <small>${state.items.length}개</small></h2>
    <div class="ad-head-acts">
      ${state.reordered ? '<button type="button" class="ad-btn" data-act="order-cancel">순서 취소</button><button type="button" class="ad-btn ad-btn--primary" data-act="order-save">순서 저장</button>' : ''}
      <button type="button" class="ad-btn ad-btn--primary" data-act="new">+ 새 프로젝트</button>
    </div>
  </header>
  ${message ? `<p class="ad-flash">${message}</p>` : ''}
  <p class="ad-muted ad-hint-line">↑↓로 Projects 페이지 순서를 바꾼 뒤 “순서 저장”을 누르세요. 상세 레이아웃은 Figma에서 작업합니다.</p>
  <ul class="ad-list">
    ${state.items
      .map(({ data: p }, i) => {
        const img = p.grid || p.card || p.thumbnail?.src;
        return `
      <li class="ad-row ad-row--wide${p.hidden ? ' is-hidden' : ''}">
        <div class="ad-order">
          <button type="button" class="ad-btn ad-btn--icon" data-act="up" data-i="${i}" ${i === 0 ? 'disabled' : ''} aria-label="위로">↑</button>
          <button type="button" class="ad-btn ad-btn--icon" data-act="down" data-i="${i}" ${i === state.items.length - 1 ? 'disabled' : ''} aria-label="아래로">↓</button>
        </div>
        ${img ? `<img class="ad-row__wide" src="${asset(img)}" alt="" loading="lazy" />` : '<span class="ad-row__noimg ad-row__wide"></span>'}
        <div class="ad-row__text">
          <strong>${esc(str(p.title))} <span class="ad-muted">(${esc(p.year || '')})</span></strong>
          <span>${esc((p.category || []).join(', '))}${p.layout ? ' · 커스텀 상세 레이아웃' : (p.sections || []).some((s) => s.blocks?.length) ? ' · 상세 작성됨' : ' · 기본 포맷'}${p.hidden ? ' · <b>숨김</b>' : ''}</span>
        </div>
        <div class="ad-row__acts">
          <button type="button" class="ad-btn" data-act="edit" data-i="${i}">수정</button>
          <button type="button" class="ad-btn" data-act="toggle" data-i="${i}">${p.hidden ? '보이기' : '숨기기'}</button>
          <button type="button" class="ad-btn ad-btn--danger" data-act="delete" data-i="${i}" ${p.layout ? 'disabled title="커스텀 레이아웃 프로젝트는 삭제할 수 없어요"' : ''}>삭제</button>
        </div>
      </li>`;
      })
      .join('')}
  </ul>`;

/* ---------------------------------------------------------------- editor */
const imgSlot = (key, spec, label) => {
  const im = editing.images[key];
  return `
    <figure class="ad-img ad-img--wide">
      ${im ? `<img src="${esc(im.url)}" alt="" />` : '<div class="ad-img__empty">없음</div>'}
      <figcaption><b>${label}</b> · ${spec.w}×${spec.h}${im?.bytes ? ` · 새 이미지 ${im.kb}KB${im.warnings?.length ? ` · <b>${esc(im.warnings.join(', '))}</b>` : ''}` : ''}</figcaption>
      <div>
        <button type="button" class="ad-btn" data-img="${key}">${im ? '교체' : '추가'}</button>
        ${im ? `<button type="button" class="ad-btn ad-btn--danger" data-img-remove="${key}">빼기</button>` : ''}
      </div>
    </figure>`;
};

const externalHtml = () => `
  ${editing.external
    .map(
      (x, k) => `<div class="ad-ext">
        <input name="ext-label-${k}" value="${esc(x.label)}" placeholder="이름 (예: Cargo, 기사)" />
        <input name="ext-url-${k}" value="${esc(x.url)}" placeholder="https://" />
        <button type="button" class="ad-btn ad-btn--danger" data-ext-remove="${k}">빼기</button>
      </div>`,
    )
    .join('')}
  ${editing.external.length < MAX_EXTERNAL ? '<button type="button" class="ad-btn" data-ext-add>+ 외부 링크</button>' : ''}`;

const editorHtml = () => {
  const p = editing.data;
  const isNew = !editing.path;
  const { summary, description } = introOf(p);
  const i = p.info || {};
  return `
  <header class="ad-view__head">
    <h2>${isNew ? '새 프로젝트' : `${esc(str(p.title))} 수정`}</h2>
    <button type="button" class="ad-btn" data-act="back">← 목록</button>
  </header>
  <div class="ad-editor">
    <form class="ad-form" autocomplete="off" onsubmit="return false">
      ${p.layout ? '<p class="ad-flash ad-flash--info">이 프로젝트의 상세 페이지는 커스텀 레이아웃(Figma)이에요. 여기서 바꾸는 제목·요약·설명·해시태그·링크·Info는 히어로 이미지와 함께 상세 페이지 상단에도 반영되고, 그 아래 본문은 Figma 작업으로만 바뀌어요.</p>' : ''}
      <h3 class="ad-sec">기본 정보</h3>
      ${field({ label: '제목', name: 'title', value: str(p.title), lim: LIMITS.projTitle, required: true })}
      ${field({ label: '부제', name: 'subtitle', value: str(p.subtitle), lim: LIMITS.projSubtitle, multiline: true })}
      <div class="ad-two">
        ${field({ label: '연도', name: 'year', value: p.year || new Date().getFullYear(), required: true })}
        ${
          isNew
            ? field({ label: '주소 (slug)', name: 'slug', value: p.slug || '', placeholder: '제목에서 자동', hint: 'project.html?slug=… · 영문 소문자, 숫자, -' })
            : `<label class="ad-field"><span class="ad-field__label">주소 (slug)</span><input value="${esc(p.slug)}" disabled /><span class="ad-field__meta"><span class="ad-field__hint">등록 후에는 바꿀 수 없어요 (링크 보호)</span></span></label>`
        }
      </div>
      <fieldset class="ad-field"><span class="ad-field__label">분류 (Category)</span>
        <div class="ad-chips">${state.filters.categories
          .map((c) => `<label class="ad-chip"><input type="checkbox" name="cat:${esc(c.id)}" ${(p.category || []).includes(c.id) ? 'checked' : ''} /> ${esc(str(c.label))}</label>`)
          .join('')}</div>
      </fieldset>
      <fieldset class="ad-field"><span class="ad-field__label">Topic (필터)</span>
        <div class="ad-chips">${state.filters.tags
          .map((t) => `<label class="ad-chip"><input type="checkbox" name="tag:${esc(t)}" ${(p.tags || []).includes(t) ? 'checked' : ''} /> ${esc(t)}</label>`)
          .join('')}</div>
        <input name="newTags" placeholder="새 Topic 추가 (쉼표로 구분)" />
        <span class="ad-field__meta"><span class="ad-field__hint">새 Topic은 저장할 때 Projects 페이지 필터에도 추가돼요</span></span>
      </fieldset>
      ${field({ label: '해시태그', name: 'keywords', value: (p.keywords || []).join(', '), hint: '쉼표로 구분 · #은 자동으로 붙어요 · 2–3개 권장' })}

      <h3 class="ad-sec">소개 (상세 페이지 상단)</h3>
      ${field({ label: '요약', name: 'summary', value: summary, lim: LIMITS.projSummary, multiline: true, hint: '히어로 아래 굵은 한 문장' })}
      ${field({ label: '설명', name: 'description', value: description, lim: LIMITS.projDesc, multiline: true })}

      <h3 class="ad-sec">Info</h3>
      ${field({ label: 'Info', name: 'info', value: str(i.info), lim: LIMITS.projInfo, placeholder: '수업 / 협업 기관 / 맥락' })}
      ${field({ label: 'Role', name: 'role', value: roleToText(i.role), multiline: true, hint: '한 줄에 하나 · “역할 | 이름”처럼 쓰면 두 칸으로 나뉘어요' })}
      ${field({ label: 'Period', name: 'period', value: str(i.period), lim: LIMITS.projPeriod, placeholder: '2026.01 - 2026.06' })}
      ${field({ label: 'Events', name: 'events', value: (Array.isArray(i.events) ? i.events : i.events ? [i.events] : []).map(str).join('\n'), multiline: true, hint: '수상 · 전시 등, 한 줄에 하나' })}

      <h3 class="ad-sec">링크</h3>
      ${LINKS.map(
        (l) => `<label class="ad-field ad-field--link"><span class="ad-field__label"><img src="${asset(`images/common/social/${l.icon}`)}" alt="" /> ${l.label}</span>
          <input name="link:${l.key}" value="${esc(p.links?.[l.key] || '')}" placeholder="${esc(l.ph)}" /></label>`,
      ).join('')}
      ${p.links?.website ? field({ label: 'Website (기존)', name: 'link:website', value: p.links.website }) : ''}
      <div class="ad-field"><span class="ad-field__label">외부 링크 <em>Cargo, 기사 등 · 웹사이트 아이콘</em></span><div data-ext>${externalHtml()}</div></div>

      <h3 class="ad-sec">이미지</h3>
      <div class="ad-imgs" data-images>${imgSlot('grid', IMAGES.projectGrid, '목록 카드')}${imgSlot('hero', IMAGES.projectHero, '상세 히어로')}</div>
      <p class="ad-muted ad-small">히어로가 없으면 목록 카드 이미지가 상세 페이지에도 쓰여요. 런치 화면 액자 이미지는 2-B에서 다뤄요.</p>

      <h3 class="ad-sec">관리</h3>
      ${field({ label: 'Figma 링크', name: 'figma', value: p.figma || '', placeholder: 'https://www.figma.com/design/…?node-id=…', hint: '상세 레이아웃 작업 위치 (관리용, 사이트에는 안 보임)' })}
      <label class="ad-check"><input type="checkbox" name="hidden" ${p.hidden ? 'checked' : ''} /> 숨김 (임시저장 — 사이트에 보이지 않음)</label>
      <p class="ad-errors" data-errors></p>
      <div class="ad-form__actions">
        <button type="button" class="ad-btn" data-act="back">취소</button>
        <button type="button" class="ad-btn ad-btn--primary" data-act="save">${busy ? '저장 중…' : '저장하고 배포'}</button>
      </div>
    </form>
    <aside class="ad-preview">
      <p class="ad-preview__label">미리보기 · 사이트 스타일, 데스크톱 레이아웃 축소</p>
      <div class="ad-preview__stage ad-preview__stage--proj" data-preview></div>
    </aside>
  </div>`;
};

/** Build the project object from the form. */
const read = (root) => {
  const v = values(root.querySelector('form'));
  const prev = editing.data;
  const errors = [];
  const title = v.title;
  if (!title) errors.push('제목을 입력해 주세요');
  if (!/^\d{4}$/.test(v.year)) errors.push('연도는 네 자리 숫자로');
  const slug = editing.path ? prev.slug : slugify(v.slug || title);
  if (!editing.path) {
    if (!/^[a-z0-9-]+$/.test(slug)) errors.push('주소(slug)는 영문 소문자, 숫자, -만');
    if (state.items.some((x) => x.data.slug === slug)) errors.push(`같은 주소(${slug})의 프로젝트가 이미 있어요`);
  }
  const newTags = [...new Set((v.newTags || '').split(',').map((x) => x.trim()).filter(Boolean))];
  newTags.forEach((t) => {
    const hit = state.filters.tags.find((x) => x.toLowerCase() === t.toLowerCase());
    if (hit) v[`tag:${hit}`] = true;
  });
  // keep the project's existing tag order, then newly ticked ones, then brand-new topics
  const ticked = state.filters.tags.filter((t) => v[`tag:${t}`]);
  const tags = [
    ...(prev.tags || []).filter((t) => ticked.includes(t)),
    ...ticked.filter((t) => !(prev.tags || []).includes(t)),
    ...newTags.filter((t) => !state.filters.tags.some((x) => x.toLowerCase() === t.toLowerCase())),
  ];
  const links = {};
  LINKS.forEach((l) => v[`link:${l.key}`] && (links[l.key] = v[`link:${l.key}`]));
  if (v['link:website']) links.website = v['link:website'];
  const external = editing.external.map((x, k) => ({ label: (v[`ext-label-${k}`] || '').trim(), url: (v[`ext-url-${k}`] || '').trim() })).filter((x) => x.url || x.label);
  external.forEach((x) => !x.url && errors.push(`외부 링크 “${x.label}”의 주소가 비어 있어요`));
  if (external.length) links.external = external.filter((x) => x.url).map((x) => ({ label: x.label || 'Link', url: x.url }));
  Object.entries(links).forEach(([k, u]) => k !== 'external' && !httpOk(u) && u !== '#' && errors.push(`${k} 링크는 https://로 시작해야 해요`));
  (links.external || []).forEach((x) => !httpOk(x.url) && errors.push(`외부 링크 “${x.label}”는 https://로 시작해야 해요`));
  if (v.figma && !/^https:\/\/(www\.)?figma\.com\//.test(v.figma)) errors.push('Figma 링크 형식이 아니에요');
  const keywords = v.keywords
    .split(',')
    .map((k) => k.trim().replace(/^#*/, ''))
    .filter(Boolean)
    .map((k) => `#${k}`);
  const intro = [v.summary.replace(/\s*\n\s*/g, ' '), v.description.replace(/\r/g, '')].filter((x, n) => x || n === 0).join('\n').replace(/\n$/, '');
  const events = lines(v.events);
  const data = {
    ...prev,
    slug,
    year: Number(v.year) || prev.year,
    title,
    subtitle: v.subtitle.replace(/\s*\n\s*/g, ' '),
    category: state.filters.categories.filter((c) => v[`cat:${c.id}`]).map((c) => c.id),
    tags,
    keywords,
    intro,
    info: { ...(prev.info || {}), info: v.info, role: textToRole(v.role), period: v.period, events },
    links,
  };
  delete data.summary;
  delete data.description;
  if (!data.nav && !data.layout) data.nav = { title, items: ['Overview'] };
  else if (data.nav && str(prev.nav?.title) === str(prev.title)) data.nav = { ...data.nav, title };
  if (!data.sections) data.sections = [];
  if (v.figma) data.figma = v.figma;
  else delete data.figma;
  if (v.hidden) data.hidden = true;
  else delete data.hidden;
  if (!data.category.length) errors.push('분류를 하나 이상 골라 주세요');
  return { data, errors, newTags };
};

const preview = (root) => {
  const stage = root.querySelector('[data-preview]');
  if (!stage) return;
  const { data: p } = read(root);
  const grid = editing.images.grid?.url;
  const hero = editing.images.hero?.url || grid;
  const { summary, description } = introOf(p);
  const long = str(p.title).length > 28;
  stage.innerHTML = `
    <p class="ad-preview__sub">Projects 목록 카드</p>
    <div class="ad-preview__pcard"><a class="pcard" style="--i:0">
      <div class="pcard__media">${grid ? `<img src="${esc(grid)}" alt="" />` : `<span class="pcard__ph">${esc(p.title)}</span>`}</div>
      <div class="pcard__body">
        <h3 class="pcard__title${long ? ' is-long' : ''}">${esc(p.title)} <span class="pcard__year">(${esc(p.year)})</span></h3>
        <p class="pcard__sub">${esc(p.subtitle)}</p>
        ${p.keywords.length ? `<ul class="pcard__tags">${p.keywords.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
      </div>
    </a></div>
    <p class="ad-preview__sub">상세 페이지 상단 (기본 포맷)</p>
    <div class="psoon ad-preview__psoon"><div class="psoon__body">
      <h1 class="psoon__title">${esc(p.title)} <span>(${esc(p.year)})</span></h1>
      ${hero ? `<img class="psoon__hero" src="${esc(hero)}" alt="" />` : '<div class="psoon__hero is-empty"></div>'}
      <div class="psoon__head">
        <div class="psoon__lead">
          ${summary ? `<p class="psoon__summary">${esc(summary)}</p>` : ''}
          ${description ? `<p class="psoon__desc">${esc(description)}</p>` : ''}
          ${p.keywords.length ? `<ul class="psoon__tags">${p.keywords.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
          <ul class="psoon__links">${[
            ...LINKS.filter((l) => p.links[l.key]).map((l) => `<li><span class="psoon__link"><img src="${asset(`images/common/social/${l.icon}`)}" alt="" /></span></li>`),
            ...(p.links.external || []).map(() => `<li><span class="psoon__link"><img src="${asset('images/common/social/website.png')}" alt="" /></span></li>`),
          ].join('')}</ul>
        </div>
        <dl class="psoon__info">${[
          ['Info', p.info.info],
          ['Role', roleToText(p.info.role).replace(/\n/g, '<br>')],
          ['Period', p.info.period],
          ['Events', p.info.events.map(esc).join('<br>')],
        ]
          .filter(([, x]) => x)
          .map(([k, x]) => `<dt>${k}</dt><dd>${k === 'Role' || k === 'Events' ? x : esc(x)}</dd>`)
          .join('')}</dl>
      </div>
    </div></div>`;
};

/* ------------------------------------------------------------------ save */
const projectPath = (slug) => `${PATHS.projectsDir}/${slug}.json`;
const imgDir = (slug) => `images/projects/${slug}`;

const save = async (root, rerender) => {
  const errEl = root.querySelector('[data-errors]');
  const { data, errors, newTags } = read(root);
  const overs = root.__overs();
  if (overs.length) errors.push(`글자 수 초과: ${overs.join(', ')}`);
  if (errors.length) return (errEl.textContent = errors.join(' · '));
  busy = true;
  root.querySelector('[data-act="save"]').textContent = '저장 중…';
  try {
    const files = [];
    const path = editing.path || projectPath(data.slug);
    if (editing.path) {
      const fresh = await readJson(editing.path);
      if (JSON.stringify(fresh) !== JSON.stringify(editing.original)) throw new Error('이 프로젝트가 저장소에서 바뀌었어요. 목록을 새로고침한 뒤 다시 수정해 주세요.');
    } else {
      data.order = Math.max(0, ...state.items.map((x) => x.data.order ?? 0)) + 1;
    }
    // images: new uploads get a fresh name (no stale browser cache); replaced ones are removed
    const old = editing.original || {};
    const set = (key, field) => {
      const im = editing.images[key];
      if (im?.bytes) {
        const p = `${imgDir(data.slug)}/${key}-${stamp()}.webp`;
        files.push({ path: `public/assets/${p}`, bytes: im.bytes });
        data[field] = p;
      } else if (!im) delete data[field];
    };
    set('grid', 'grid');
    set('hero', 'hero');
    // no separate hero → the detail page uses the list image (as the existing projects do)
    if (!editing.images.hero) {
      if (data.grid) data.hero = data.grid;
      else delete data.hero;
    }
    const used = new Set(state.items.filter((x) => x.path !== editing.path).flatMap((x) => [x.data.grid, x.data.hero, x.data.card, x.data.thumbnail?.src]));
    const keep = new Set([data.grid, data.hero, data.card, data.thumbnail?.src]);
    [old.grid, old.hero].filter((p) => p && !keep.has(p) && !used.has(p)).forEach((p) => files.push({ path: `public/assets/${p}`, delete: true }));

    if (newTags.length) {
      const filters = await readJson(PATHS.projectFilters);
      data.tags.forEach((t) => !filters.tags.includes(t) && filters.tags.push(t));
      files.push({ path: PATHS.projectFilters, text: toJsonText(filters) });
    }
    files.unshift({ path, text: toJsonText(data) });
    await commit(`${editing.path ? 'edit' : 'add'} project "${data.title}"`, files);
    editing = null;
    message = `저장했어요. 1–2분 뒤 사이트에 반영돼요. <a href="../project.html?slug=${esc(data.slug)}" target="_blank" rel="noopener">상세 페이지 열기</a> · <button type="button" class="ad-link" data-act="undo">되돌리기</button>`;
    await load();
    busy = false;
    rerender();
  } catch (e) {
    // keep what was typed: show the error in place instead of re-rendering
    busy = false;
    errEl.textContent = e.message;
    root.querySelector('[data-act="save"]').textContent = '저장하고 배포';
  }
};

const quick = async (i, kind, rerender) => {
  const { path, data } = state.items[i];
  try {
    const fresh = await readJson(path);
    const files = [];
    if (kind === 'toggle') {
      if (fresh.hidden) delete fresh.hidden;
      else fresh.hidden = true;
      files.push({ path, text: toJsonText(fresh) });
    } else {
      const typed = prompt(`삭제하려면 프로젝트 주소(slug)를 정확히 입력하세요:\n\n${data.slug}`);
      if (typed === null) return;
      if (typed.trim() !== data.slug) return alert('입력이 달라서 삭제하지 않았어요.');
      files.push({ path, delete: true });
      const used = new Set(state.items.filter((x) => x.path !== path).flatMap((x) => [x.data.grid, x.data.hero, x.data.card, x.data.thumbnail?.src]));
      [...new Set([fresh.grid, fresh.hero])].filter((p) => p && p.startsWith(`${imgDir(fresh.slug)}/`) && !used.has(p)).forEach((p) => files.push({ path: `public/assets/${p}`, delete: true }));
    }
    const verb = kind === 'delete' ? 'delete' : fresh.hidden ? 'hide' : 'show';
    await commit(`${verb} project "${str(data.title)}"`, files);
    message = `${kind === 'delete' ? '삭제' : '변경'}했어요. 1–2분 뒤 사이트에 반영돼요. <button type="button" class="ad-link" data-act="undo">되돌리기</button>`;
    await load();
  } catch (e) {
    message = esc(e.message);
  }
  rerender();
};

const saveOrder = async (rerender) => {
  try {
    const files = [];
    for (const [n, it] of state.items.entries()) {
      const fresh = await readJson(it.path);
      if (fresh.order === n + 1) continue;
      fresh.order = n + 1;
      files.push({ path: it.path, text: toJsonText(fresh) });
    }
    if (files.length) await commit('reorder projects', files);
    message = files.length ? `순서를 저장했어요. 1–2분 뒤 사이트에 반영돼요. <button type="button" class="ad-link" data-act="undo">되돌리기</button>` : '바뀐 순서가 없어요.';
    await load();
  } catch (e) {
    message = esc(e.message);
  }
  rerender();
};

/* ----------------------------------------------------------------- view */
export const projectsView = {
  render: () => `<section class="ad-view">${state ? (editing ? editorHtml() : listHtml()) : '<p class="ad-loading">불러오는 중…</p>'}</section>`,
  mount: (root, { rerender, undo }) => {
    if (!state) {
      load()
        .then(rerender)
        .catch((e) => (root.querySelector('.ad-view').innerHTML = `<p class="ad-errors">불러오지 못했어요: ${esc(e.message)}</p>`));
      return;
    }
    root.querySelectorAll('[data-act]').forEach((b) =>
      b.addEventListener('click', async () => {
        const act = b.dataset.act;
        const i = Number(b.dataset.i);
        if (act === 'new') {
          editing = { path: null, data: { year: new Date().getFullYear(), category: [], tags: [], keywords: [], links: {}, info: {} }, images: {}, external: [] };
          message = '';
        } else if (act === 'edit') {
          const { path, data } = state.items[i];
          editing = {
            path,
            original: data,
            data: structuredClone(data),
            images: {
              grid: data.grid ? { path: data.grid, url: asset(data.grid) } : null,
              hero: data.hero && data.hero !== data.grid ? { path: data.hero, url: asset(data.hero) } : null,
            },
            external: structuredClone(data.links?.external || []),
          };
          message = '';
        } else if (act === 'back') {
          if (root.__dirty && !confirm('저장하지 않은 변경이 있어요. 나갈까요?')) return;
          editing = null;
        } else if (act === 'save') return save(root, rerender);
        else if (act === 'toggle' || act === 'delete') return quick(i, act, rerender);
        else if (act === 'up' || act === 'down') {
          const j = act === 'up' ? i - 1 : i + 1;
          [state.items[i], state.items[j]] = [state.items[j], state.items[i]];
          state.reordered = true;
        } else if (act === 'order-cancel') return load().then(rerender);
        else if (act === 'order-save') return saveOrder(rerender);
        else if (act === 'undo') {
          b.disabled = true;
          message = (await undo()) ? '되돌렸어요. 1–2분 뒤 사이트에 반영돼요.' : '되돌릴 저장이 없어요.';
          await load();
        }
        rerender();
      }),
    );
    if (!editing) return;

    root.__dirty = false;
    root.__overs = wireCounters(root, () => {
      root.__dirty = true;
      preview(root);
    });
    const form = root.querySelector('form');
    form.addEventListener('input', () => {
      root.__dirty = true;
      preview(root);
    });
    form.addEventListener('change', () => preview(root));

    // keep typed values when the external-link or image blocks re-render
    const syncExternal = () => {
      const v = values(form);
      editing.external = editing.external.map((x, k) => ({ label: v[`ext-label-${k}`] ?? x.label, url: v[`ext-url-${k}`] ?? x.url }));
    };
    root.querySelector('[data-ext]').addEventListener('click', (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      syncExternal();
      if (t.hasAttribute('data-ext-add')) editing.external.push({ label: '', url: '' });
      else editing.external.splice(Number(t.dataset.extRemove), 1);
      root.querySelector('[data-ext]').innerHTML = externalHtml();
      root.__dirty = true;
      preview(root);
    });
    root.querySelector('[data-images]').addEventListener('click', async (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.img) {
        const got = await pickImage(t.dataset.img === 'grid' ? IMAGES.projectGrid : IMAGES.projectHero);
        if (!got) return;
        editing.images[t.dataset.img] = got;
      } else if (t.dataset.imgRemove) editing.images[t.dataset.imgRemove] = null;
      root.querySelector('[data-images]').innerHTML = imgSlot('grid', IMAGES.projectGrid, '목록 카드') + imgSlot('hero', IMAGES.projectHero, '상세 히어로');
      root.__dirty = true;
      preview(root);
    });
    preview(root);
  },
};
