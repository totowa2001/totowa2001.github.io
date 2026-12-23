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
  projectsDir: 'src/content/data/projects',
  projectFilters: 'src/content/data/project-filters.json',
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
  newsLocation: { rec: 28, max: 40, warn: '장소가 길어요 — 날짜 옆 한 줄에 맞춰 주세요' },
  pubTitle: { rec: 160, max: 190, warn: '제목이 세 줄로 늘어나요' },
  pubTitleKo: { rec: 120, max: 160, warn: '국문 제목이 세 줄로 늘어나요', ko: true },
  pubAuthors: { rec: 100, max: 140, warn: '저자 줄이 두 줄로 늘어나요' },
  pubVenue: { rec: 60, max: 90, warn: '학술지 줄이 길어져요' },
  pubKeyword: { rec: 25, max: 40, warn: '키워드가 길어요' },
  projTitle: { rec: 28, max: 40, warn: '목록 카드에서 제목이 작아져요 (28자 초과)' },
  projSubtitle: { rec: 80, max: 110, warn: '목록 카드 부제가 세 줄로 늘어나요' },
  projSummary: { rec: 90, max: 130, warn: '요약이 두 줄을 넘어요' },
  projDesc: { rec: 320, max: 450, warn: '설명이 길어요 — 상세 레이아웃(Figma)에 넣는 걸 권장' },
  projInfo: { rec: 60, max: 90, warn: 'Info 줄이 두 줄로 늘어나요' },
  projPeriod: { rec: 25, max: 40, warn: '기간이 길어요' },
};
export const KO_RATIO = 0.6;

/** Image specs: ratio = w / h, output size in px. */
export const IMAGES = {
  news: { ratio: 315 / 394, w: 630, h: 788, label: '4:5' }, // News_Thumbnail 315 × 394 @2x
  publication: { ratio: 4 / 5, w: 630, h: 788, label: '4:5' },
  projectGrid: { ratio: 16 / 9, w: 1066, h: 600, label: '16:9 목록 카드' },
  projectHero: { ratio: 16 / 9, w: 2400, h: 1350, label: '16:9 상세 히어로' },
};
