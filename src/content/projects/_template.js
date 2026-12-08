/**
 * PROJECT TEMPLATE — copy this file, rename it (e.g. `my-project.js`) and edit.
 * Files starting with "_" are ignored by the registry.
 * Text fields accept 'string' or { en: '...', ko: '...' }.
 * Image paths are relative to /public/assets.
 */
export default {
  slug: 'my-project', // URL: /project.html?slug=my-project (must be unique)
  order: 99, // position in the grid (lower = first)
  year: 2026,
  hidden: false, // true = keep the file but hide the project

  title: 'My Project',
  subtitle: 'One-line description shown under the card',

  category: ['design'], // ids from projects/index.js → categories
  tags: ['UX/UI'], // values from projects/index.js → tags
  keywords: ['#Keyword'], // chips on the detail page

  thumbnail: {
    src: 'images/projects/my-project/thumb.webp',
    position: '50% 50%', // CSS object-position for the card crop
  },
  card: 'images/projects/my-project/card.webp', // optional list-page tile 520×606; falls back to thumbnail
  carousel: true, // include in the 3D carousel on the Projects page

  // ---- Detail page ----
  hero: 'images/projects/my-project/hero.webp', // 1620×911 (16:9); falls back to thumbnail
  intro: 'Two-line summary under the hero.\nUse \\n for a line break.',
  // Left sticky index. While `sections` has no blocks the page shows
  // "Detailed Description in Progress.." (Figma 421:33770).
  nav: { title: 'My Project', items: ['Overview', 'Background', 'Process'] },
  info: {
    info: 'Course / client / context',
    // a string, or lines: 'Team Project (4 people)', ['Part I did', '100%'], …
    role: 'Solo',
    period: '2026.01 - 2026.06',
    events: ['Exhibition name'],
  },
  links: {
    youtube: '',
    github: '',
    website: '',
  },
  // Each section = one tab in the sticky sub-navigation.
  // Sections with no blocks are skipped.
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      blocks: [
        { type: 'image', src: 'images/projects/my-project/section-01.webp', alt: '' },
        { type: 'text', title: 'Optional heading', body: 'Optional paragraph.' },
        { type: 'video', youtube: 'VIDEO_ID' },
      ],
    },
  ],
};
