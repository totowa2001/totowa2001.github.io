export default {
  slug: 'fita',
  order: 2,
  year: 2026,

  title: 'FITA',
  subtitle: 'Fire Drill in Mixed Reality.',

  category: ['engineering'],
  tags: ['Computer Vision', 'Mixed Reality', 'User Test', 'Prototyping'], // Topic filter on the Projects page (values from projects/index.js → tags)
  keywords: ['#User Test', '#Mixed Reality', '#Computer Vision'], // hashtags under the card and on the detail page

  thumbnail: { src: 'images/projects/fita/thumb.webp', position: '50% 50%' },
  card: 'images/projects/fita/card.webp', // list-page tile 520×606 (Figma 368:153)
  grid: 'images/projects/fita/grid.webp', // Projects grid image 533×300 (Figma 17:1334)

  hero: 'images/projects/fita/grid.webp', // TODO: replace with the 2400 × 1350 hero (Figma 24:5905)
  intro: 'Fire Immersive Training AR — a fire drill in Mixed Reality.\nReal fire equipment, recognized by real-time object detection, becomes the entry point of the training.',
  nav: { title: 'FITA', items: ['Overview', 'Background', 'System', 'Spatial UI', 'User Test'] },
  info: {
    info: 'Graduation Project of Computer Engineering',
    role: ['Team Project', ['Machine Learning (Object Detection, Visual Relocalization)', ''], ['Front-end Development', ''], ['UX/UI Design', '']],
    period: '2025.09 - 2026.06',
    events: ['Hongik Computer Engineering Graduation Exhibition 2026'],
  },
  links: {},
  // Add detail-page content here (see _template.js → sections).
  sections: [],
};
