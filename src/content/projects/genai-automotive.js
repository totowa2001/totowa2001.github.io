export default {
  slug: 'genai-automotive',
  order: 3,
  year: 2025,

  title: 'Generative AI Pipeline for Automotive Design',
  subtitle: 'Research of Diffusion/3D Generative model for Automotive Design process.',

  category: ['engineering'],
  tags: ['Generative AI', 'AI/AX Design', 'Automotive'], // Topic filter on the Projects page (values from projects/index.js → tags)
  keywords: ['#Generative AI', '#AI/AX Design', '#Automotive'], // hashtags under the card and on the detail page

  thumbnail: { src: 'images/projects/genai-automotive/thumb.webp', position: '50% 50%' },
  card: 'images/projects/genai-automotive/card.webp', // list-page tile 520×606 (Figma 368:153)
  grid: 'images/projects/genai-automotive/grid.webp', // Projects grid image 533×300 (Figma 17:1334)

  hero: 'images/projects/genai-automotive/grid.webp', // TODO: replace with the 2400 × 1350 hero (Figma 24:5905)
  intro: 'AI research that brings generative models into the automotive design process.\nDiffusion control pipelines, in-house LoRA training and LLM-based CAD model generation.',
  nav: { title: 'GenAI Research', items: ['Overview', 'Background', 'Diffusion Pipeline', 'LoRA', '3D Generation'] },
  info: {
    info: 'Cooperative Research with HYUNDAI Motors',
    role: 'Undergraduate Researcher',
    period: '2025.02 - 2025.12',
  },
  links: {},
  // Add detail-page content here (see _template.js → sections).
  sections: [],
};
