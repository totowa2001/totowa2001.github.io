export default {
  slug: 'extracted-reality',
  order: 7,
  year: 2024,

  title: 'Extracted Reality',
  subtitle: 'Speculative Design of Sensory Memory Extraction and Injection.',

  category: ['design'],
  tags: ['Speculative', 'Prototyping', 'Industrial Design'], // Topic filter on the Projects page (values from projects/index.js → tags)
  keywords: ['#Speculative', '#Prototyping'], // hashtags under the card and on the detail page

  thumbnail: null, // TODO: add images/projects/extracted-reality/thumb.webp (landing tiles / carousel)
  grid: 'images/projects/extracted-reality/grid.webp', // Projects grid image 533×300 (Figma 17:1334)
  carousel: false,

  hero: 'images/projects/extracted-reality/grid.webp',
  intro: 'Speculative design of a device that extracts sensory memories and injects them back.',
  nav: { title: 'Extracted Reality', items: ['Overview', 'Background', 'Concept', 'Prototype'] },
  info: {
    info: 'Exhibited at 7 Whispers of Tomorrow (BKID)',
    role: '',
    period: '2024',
    events: ['7 Whispers of Tomorrow, BKID, Seoul (2024.07)'],
  },
  links: {},
  // Add detail-page content here (see _template.js → sections).
  sections: [],
};
