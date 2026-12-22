export default {
  slug: 'break',
  order: 5,
  year: 2025,

  title: 'Break',
  subtitle: 'Concept of Device & Application Solution for Desk Workers’ Burnout.',

  category: ['design'],
  tags: ['UX/UI Design', 'Industrial Design', 'Prototyping', 'User Test'], // Topic filter on the Projects page (values from projects/index.js → tags)
  keywords: ['#UX/UI Design', '#Prototyping'], // hashtags under the card and on the detail page

  thumbnail: { src: 'images/projects/break/thumb.webp', position: '50% 50%' },
  card: 'images/projects/break/card.webp', // list-page tile 520×606 (Figma 368:153)
  grid: 'images/projects/break/grid.webp', // Projects grid image 533×300 (Figma 17:1334)

  hero: 'images/projects/break/grid.webp', // TODO: replace with the 2400 × 1350 hero (Figma 24:5905)
  intro: 'Burnout solution for desk workers, with Samsung Life Insurance (Lifenology Lab).\nRed Dot Award 2025 — Design Concept, Best of the Best.',
  nav: { title: 'Break', items: ['Overview', 'Background', 'Research', 'Product', 'App'] },
  info: {
    info: 'Cooperative Design Project with Samsung Life Insurance',
    role: 'UX/UI Designer',
    period: '2024.09 - 2024.12',
    events: ['Red Dot Award 2025 — Best of the Best', 'Red Dot Museum, Featured Winners’ Exhibition', 'Lifenology Lab Pop-Up Store'],
  },
  links: {},
  // Add detail-page content here (see _template.js → sections).
  sections: [],
};
