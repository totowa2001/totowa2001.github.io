/**
 * Publications. Newest first is recommended (rendered in this order).
 *
 * category: ids from `categories` (Category filter)
 * keywords: values from `keywordFilters` (Keywords filter)
 * year:     Date filter + the small year above the title
 * chips:    free text shown on the card
 */
export const intro = {
  en: [
    'Recently I focus on Vision-Language, 3D reconstruction and its robustness.',
    'Previously, I researched about Generative Models and their applications.',
  ],
  ko: [
    '최근에는 Vision-Language, 3D reconstruction과 그 강건성에 집중하고 있습니다.',
    '이전에는 생성 모델과 그 응용을 연구했습니다.',
  ],
};

export const categories = [
  { id: 'engineering', label: 'Engineering' },
  { id: 'design', label: 'Design' },
];

/** Keywords filter (options nobody uses are shown faded). */
export const keywordFilters = ['Computer Vision', 'Generative AI', 'Mixed Reality', 'UX/UI', 'Product', 'Automotive', 'Branding'];

/** Date filter. */
export const yearFilters = [2026, 2025, 2024, 2023];

export const publications = [
  {
    id: 'automotive-3d-generation',
    title: '3D Modeling Generation for Automotive Design : Multi View Image Input and Part-Level Variation',
    authors: 'Hyeongjun Won, Jonghyun Lee, Jaeyeop Kim',
    venue: 'Design Convergence(KCI)',
    year: 2026,
    date: '2026.08',
    category: ['engineering'],
    chips: ['Generative AI', 'Diffusion', 'LoRA', 'Automotive Design'], // shown on the card
    keywords: ['Generative AI', 'Automotive'], // used by the filter
    thumbnail: 'images/publications/thumbs/automotive-3d-generation.webp',
    url: 'https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003370435',
  },
];
