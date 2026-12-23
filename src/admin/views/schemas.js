/** Field definitions for the News and Publications editors. Previews reuse the site's own markup + CSS. */
import { esc } from '../util.js';
import { PATHS, LIMITS, IMAGES } from '../config.js';
import { field } from '../fields.js';
import { collection } from './collection.js';

const br = (s) => esc(s || '').replace(/\n/g, '<br />');
const img = (url, cls) => (url ? `<div class="${cls}"><img src="${esc(url)}" alt="" /></div>` : `<div class="${cls} is-empty"></div>`);
const today = (withDay = true) => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return withDay ? `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}` : `${d.getFullYear()}.${p(d.getMonth() + 1)}`;
};
const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .split('-')
    .slice(0, 5)
    .join('-') || 'item';

/* ---------------------------------------------------------------- News */
export const news = collection({
  key: 'news',
  label: 'News',
  path: PATHS.news,
  imgPrefix: 'images/news',
  imgSpec: IMAGES.news,
  maxImages: 2,
  itemsOf: (d) => d.items,
  sortKey: (it) => it.date,
  titleOf: (it) => it.title,
  metaOf: (it) => `${it.date} · 사진 ${it.images?.length || 0}장`,
  same: (a, b) => a.date === b.date && a.title === b.title,
  blank: () => ({ date: today(), title: '', sub: '' }),
  imageBase: (it) => `${it.date.replace(/\./g, '')}-${slug(it.title)}`,
  form: (it) => `
    ${field({ label: '날짜', name: 'date', value: it.date, placeholder: 'YYYY.MM.DD', hint: '예: 2026.12.22', required: true })}
    ${field({ label: '제목', name: 'title', value: it.title, lim: LIMITS.newsTitle, multiline: true, required: true, hint: '줄바꿈(Enter)은 데스크톱에서만 적용돼요' })}
    ${field({ label: '설명', name: 'sub', value: it.sub, lim: LIMITS.newsSub, multiline: true })}
    ${field({ label: '장소', name: 'location', value: it.location || '', lim: LIMITS.newsLocation, placeholder: 'COEX, Seoul', hint: '선택 · 가장 최신 뉴스(Latest)일 때만 날짜 옆에 보여요' })}`,
  read: (v, prev) => {
    const errors = [];
    if (!/^\d{4}\.\d{2}\.\d{2}$/.test(v.date)) errors.push('날짜는 YYYY.MM.DD 형식이어야 해요');
    if (!v.title) errors.push('제목을 입력해 주세요');
    const item = { ...prev, date: v.date, title: v.title.replace(/\r/g, ''), sub: v.sub.replace(/\r/g, ''), location: v.location };
    if (!item.sub) delete item.sub;
    if (!item.location) delete item.location;
    if (v.hidden) item.hidden = true;
    else delete item.hidden;
    return { item, errors };
  },
  preview: (it, urls) => `
    <p class="ad-preview__sub">Latest</p>
    <article class="news-latest">
      <div class="news-latest__media">${img(urls[0], 'news-thumb')}${img(urls[1], 'news-thumb')}</div>
      <div class="news-text"><div class="news-meta"><span class="news-meta__item"><time class="news-date">${esc(it.date)}</time></span>${it.location ? `<span class="news-meta__item">· ${esc(it.location)}</span>` : ''}</div>
        <div class="news-copy"><h3 class="news-title">${br(it.title)}</h3>${it.sub ? `<p class="news-sub">${br(it.sub)}</p>` : ''}</div></div>
    </article>
    <p class="ad-preview__sub">Recent</p>
    <div class="news-rows"><article class="news-row">${img(urls[0], 'news-thumb')}
      <div class="news-text"><time class="news-date">${esc(it.date)}</time>
        <div class="news-copy"><h3 class="news-title">${br(it.title)}</h3>${it.sub ? `<p class="news-sub">${br(it.sub)}</p>` : ''}</div></div>
    </article></div>
    <p class="ad-preview__sub">Previous</p>
    <div class="ad-preview__cards"><article class="news-card${urls[0] ? '' : ' is-empty'}">
      ${urls[0] ? `<img class="news-card__img" src="${esc(urls[0])}" alt="" />` : ''}
      <span class="news-card__blur" aria-hidden="true"></span><span class="news-card__veil" aria-hidden="true"></span>
      <time class="news-date">${esc(it.date)}</time><h3 class="news-card__title">${br(it.title)}</h3>
    </article></div>`,
});

/* -------------------------------------------------------- Publications */
export const publications = collection({
  key: 'publication',
  label: 'Publications',
  path: PATHS.publications,
  imgPrefix: 'images/publications',
  imgSpec: IMAGES.publication,
  maxImages: 2,
  itemsOf: (d) => d.items,
  sortKey: (it) => it.date,
  titleOf: (it) => (typeof it.title === 'object' ? it.title.en : it.title),
  metaOf: (it) => `${it.date} · ${it.venue || ''}`,
  same: (a, b) => a.id === b.id,
  // new topics typed in the form join the site's Topic filter list
  beforeSave: (fresh, item) => {
    (item.topics || []).forEach((t) => !fresh.topics.includes(t) && fresh.topics.push(t));
  },
  blank: () => ({ id: '', date: today(false), title: '', authors: 'Jonghyun Lee', venue: '', keywords: [], topics: [] }),
  imageBase: (it) => it.id,
  form: (it, data) => `
    ${field({ label: '날짜', name: 'date', value: it.date, placeholder: 'YYYY.MM', hint: '게재 연·월 (예: 2026.08)', required: true })}
    ${field({ label: '제목 (영문)', name: 'title', value: typeof it.title === 'object' ? it.title.en : it.title, lim: LIMITS.pubTitle, multiline: true, required: true })}
    ${field({ label: '제목 (국문)', name: 'titleKo', value: it.titleKo || '', lim: LIMITS.pubTitleKo, multiline: true, ko: true, hint: '국내 학술지일 때만' })}
    ${field({ label: '저자', name: 'authors', value: it.authors, lim: LIMITS.pubAuthors, hint: '쉼표로 구분' })}
    ${field({ label: '학술지 · 권호', name: 'venue', value: it.venue, lim: LIMITS.pubVenue, placeholder: 'Design Convergence, 2026, vol.25, no.4' })}
    ${field({ label: '키워드', name: 'keywords', value: (it.keywords || []).join(', '), hint: '쉼표로 구분 · 키워드 하나당 25자 이내 권장' })}
    ${field({ label: '논문 링크', name: 'url', value: it.url || '', placeholder: 'https://' })}
    <fieldset class="ad-field"><span class="ad-field__label">토픽 (필터)</span>
      <div class="ad-chips">${data.topics
        .map((t) => `<label class="ad-chip"><input type="checkbox" name="topic:${esc(t)}" ${(it.topics || []).includes(t) ? 'checked' : ''} /> ${esc(t)}</label>`)
        .join('')}</div>
      <input name="newTopics" placeholder="새 토픽 추가 (쉼표로 구분, 예: 3D Vision, HCI)" autocomplete="off" />
      <span class="ad-field__meta"><span class="ad-field__hint">새 토픽은 저장할 때 Publications 페이지의 Topic 필터에도 추가돼요</span></span>
    </fieldset>`,
  read: (v, prev, data) => {
    const errors = [];
    if (!/^\d{4}\.\d{2}$/.test(v.date)) errors.push('날짜는 YYYY.MM 형식이어야 해요');
    if (!v.title) errors.push('영문 제목을 입력해 주세요');
    if (v.url && !/^https?:\/\//.test(v.url)) errors.push('링크는 http(s)://로 시작해야 해요');
    const keywords = v.keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    const long = keywords.filter((k) => k.length > LIMITS.pubKeyword.max);
    if (long.length) errors.push(`키워드가 너무 길어요: ${long.join(', ')}`);
    const newTopics = [...new Set((v.newTopics || '').split(',').map((t) => t.trim()).filter(Boolean))];
    const longTopic = newTopics.filter((t) => t.length > 30);
    if (longTopic.length) errors.push(`토픽 이름은 30자 이내로: ${longTopic.join(', ')}`);
    // an existing topic typed again (any case) is just ticked
    newTopics.forEach((t) => {
      const hit = data.topics.find((x) => x.toLowerCase() === t.toLowerCase());
      if (hit) v[`topic:${hit}`] = true;
    });
    const id = prev.id || slug(v.title);
    if (!prev.id && data.items.some((x) => x.id === id)) errors.push('같은 제목으로 시작하는 논문이 이미 있어요 (id 중복)');
    const item = {
      ...prev,
      id,
      date: v.date,
      title: typeof prev.title === 'object' ? { ...prev.title, en: v.title.replace(/\s*\n\s*/g, ' ') } : v.title.replace(/\s*\n\s*/g, ' '),
      titleKo: v.titleKo.replace(/\s*\n\s*/g, ' '),
      authors: v.authors,
      venue: v.venue,
      keywords,
      topics: [
        ...data.topics.filter((t) => v[`topic:${t}`]),
        ...newTopics.filter((t) => !data.topics.some((x) => x.toLowerCase() === t.toLowerCase())),
      ],
      url: v.url,
    };
    ['titleKo', 'url'].forEach((k) => !item[k] && delete item[k]);
    if (v.hidden) item.hidden = true;
    else delete item.hidden;
    return { item, errors };
  },
  preview: (it, urls) => {
    const title = typeof it.title === 'object' ? it.title.en : it.title;
    return `
    <article class="pub">
      <div class="pub__media">${img(urls[0], 'pub__img')}${urls[1] ? img(urls[1], 'pub__img') : ''}</div>
      <div class="pub__text">
        <div class="pub__top"><time class="pub__date">${esc(it.date)}</time><h3 class="pub__title">${esc(title)}</h3>
          ${it.titleKo ? `<p class="pub__title-ko" lang="ko">${esc(it.titleKo)}</p>` : ''}</div>
        <div class="pub__meta"><p>${esc(it.authors)}</p><p>${esc(it.venue)}</p>
          ${it.keywords?.length ? `<p class="pub__keywords">Keywords: ${esc(it.keywords.join(', '))}</p>` : ''}</div>
      </div>
    </article>`;
  },
});

