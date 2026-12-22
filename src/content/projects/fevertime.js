export default {
  slug: 'fevertime',
  order: 6,
  year: 2024,

  title: 'FEVERT!ME',
  subtitle: 'Concept of Energy Harvesting Solution for Festival Culture',

  category: ['design'],
  tags: ['Industrial Design', 'Prototyping'], // Topic filter on the Projects page (values from projects/index.js → tags)
  keywords: ['#Industrial Design'], // hashtags under the card and on the detail page

  thumbnail: null, // TODO: add images/projects/fevertime/thumb.webp
  card: 'images/projects/fevertime/card.webp', // list-page tile 520×606 (Figma 368:153)
  grid: 'images/projects/fevertime/grid.webp', // Projects grid image 533×300 (Figma 17:1334)

  hero: 'images/projects/fevertime/grid.webp', // TODO: replace with the 2400 × 1350 hero (Figma 24:5905)
  intro: 'Energy harvesting solution for festival culture, with BKID.\nSeoul Design 2024, Young Designer + Corporation — 2nd prize (Seoul Mayor’s Award).',
  nav: { title: 'FEVERT!ME', items: ['Overview', 'Background', 'Research', 'Product', 'Prototype'] },
  info: {
    info: 'Cooperative Design Project with BKID',
    role: 'UX Designer',
    period: '2024.05 - 2024.10',
    events: ['Young Designer + Corporation, Seoul Design 2024'],
  },
  links: {},
  // Add detail-page content here (see _template.js → sections).
  sections: [],
};
