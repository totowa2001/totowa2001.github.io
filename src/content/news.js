/**
 * News feed — DATA ONLY for now. The News page was removed until its layout
 * is designed; re-add news.html + src/pages/news.js to show it again.
 * Add a new object at the TOP of the array.
 *
 * date:   'YYYY.MM' or 'YYYY.MM.DD'
 * type:   short label chip (Exhibition, Award, Publication, …)
 * link:   optional — internal page ('project.html?slug=nabla') or external URL
 * image:  optional — path under /public/assets
 */
export const intro = {
  en: ['Latest updates on exhibitions, awards and publications.'],
  ko: ['전시, 수상, 논문 소식을 전합니다.'],
};

export default [
  {
    date: '2026.11',
    type: 'Exhibition',
    title: 'Nabla at Seoul Design Festival 2026',
    body: 'Nabla: Fine-Tuning System for Personalized Physical AI is exhibited at COEX, Seoul.',
    link: 'project.html?slug=nabla',
    image: 'images/projects/nabla/thumb.webp',
  },
  {
    date: '2026.10',
    type: 'Exhibition',
    title: 'Hongik Industrial Design Graduation Show ‘Coexist’',
    body: 'Presented Nabla as my Industrial Design graduation project.',
    link: 'project.html?slug=nabla',
  },
  {
    date: '2026.08',
    type: 'Publication',
    title: 'Paper published in Design Convergence (KCI)',
    body: '3D Modeling Generation for Automotive Design : Multi View Image Input and Part-Level Variation.',
    link: 'publications.html',
    image: 'images/publications/thumbs/automotive-3d-generation.webp',
  },
  {
    date: '2025.07',
    type: 'Award',
    title: 'Red Dot Award 2025 — Best of the Best',
    body: 'Break: Burnout Solution for Desk Workers received Best of the Best in Design Concept.',
    link: 'project.html?slug=break',
    image: 'images/projects/break/thumb.webp',
  },
];
