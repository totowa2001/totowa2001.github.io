/**
 * Publications. Newest first is recommended (rendered in this order).
 *
 * journal: id from `journals` below (used by the Journal filter)
 * tags:    free text; the Tags filter is built from `tagFilters`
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

export const journals = [
  { id: 'kci', label: 'KCI' },
  { id: 'scie', label: 'SCIE' },
];

export const tagFilters = ['Computer Vision', 'Generative AI', 'Vision-Language', 'Mixed Reality', 'Automotive'];

export const publications = [
  {
    id: 'automotive-3d-generation',
    title: '3D Modeling Generation for Automotive Design : Multi View Image Input and Part-Level Variation',
    authors: 'Hyeongjun Won, Jonghyun Lee, Jaeyeop Kim',
    venue: 'Design Convergence(KCI)',
    date: '2026.08',
    journal: 'kci',
    chips: ['Generative AI', 'Diffusion', 'LoRA', 'Automotive Design'], // shown on the card
    tags: ['Generative AI', 'Automotive'], // used by the filter
    thumbnail: 'images/publications/automotive-3d-generation.webp',
    url: 'https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003370435',
  },
];
