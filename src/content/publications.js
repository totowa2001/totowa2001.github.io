/**
 * Publications (publications.html) — Figma "Website" 17:4458.
 * Rendered newest first (sorted by `date`).
 *
 * date:     'YYYY.MM' — the Year filter is built from these
 * title:    English title · titleKo: original (Korean) title, optional
 * authors:  as printed · venue: journal, year, vol., no.
 * keywords: the paper's own keywords (shown as "Keywords: …", searchable)
 * topics:   values from `topics` below (Topic filter)
 * images:   up to 2 page images under /public/assets (315 × 394 tiles)
 * url:      optional — the title links to it
 */
export const topics = ['Computer Vision', 'Generative AI', 'AI/AX Design', 'Diffusion Model'];

export const publications = [
  {
    id: 'automotive-3d-generation',
    date: '2026.08',
    title: '3D Modeling Generation for Automotive Design : Multi View Image Input and Part-Level Variation',
    titleKo: '오토모티브 디자인을 위한 3D 모델링 생성 방법 연구 : 멀티뷰 이미지 입력 및 파츠 단위 변형을 중심으로',
    authors: 'Hyeongjun Won, Jonghyun Lee, Jaeyeop Kim',
    venue: 'Design Convergence, 2026, vol.25, no.4',
    keywords: ['Automotive Design', 'Generative AI', 'Image-to-3D', 'LoRA', 'Multi-view', 'Part-level Variation'],
    topics: ['Generative AI', 'Diffusion Model'],
    images: ['images/publications/automotive-3d-generation-1.webp', 'images/publications/automotive-3d-generation-2.webp'],
    url: 'https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003370435',
  },
];
