/** Admin settings — values come from /site.config.json (via vite.config.js). Nothing secret lives here. */
export const API = (import.meta.env.VITE_ADMIN_API || '').replace(/\/+$/, '');
export const REPO = import.meta.env.VITE_REPO || 'totowa2001/totowa2001.github.io';
export const BRANCH = 'main';
export const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\/+$/, '');
export const GOATCOUNTER = import.meta.env.VITE_GOATCOUNTER || '';

/** Files the admin edits (repo paths). */
export const PATHS = {
  news: 'src/content/data/news.json',
  publications: 'src/content/data/publications.json',
  newsImages: 'public/assets/images/news',
  pubImages: 'public/assets/images/publications',
};

/** Max sign-in length, even with valid refresh tokens. */
export const SESSION_DAYS = 7;

/**
 * Text limits (English, spaces included). rec = recommended, max = hard limit (save blocked).
 * Korean fields use 60 % of these.
 */
export const LIMITS = {
  newsTitle: { rec: 85, max: 100, warn: 'Previous 카드에서 4줄 이상이 돼요' },
  newsSub: { rec: 180, max: 200, warn: '설명이 세 줄로 늘어나요' },
  pubTitle: { rec: 160, max: 190, warn: '제목이 세 줄로 늘어나요' },
  pubTitleKo: { rec: 120, max: 160, warn: '국문 제목이 세 줄로 늘어나요', ko: true },
  pubAuthors: { rec: 100, max: 140, warn: '저자 줄이 두 줄로 늘어나요' },
  pubVenue: { rec: 60, max: 90, warn: '학술지 줄이 길어져요' },
  pubKeyword: { rec: 25, max: 40, warn: '키워드가 길어요' },
};
export const KO_RATIO = 0.6;

/** Image specs: ratio = w / h, output size in px. */
export const IMAGES = {
  news: { ratio: 4 / 5, w: 800, h: 1000, label: '4:5' },
  publication: { ratio: 4 / 5, w: 630, h: 788, label: '4:5' },
};
