export default {
  slug: 'genai-automotive',
  order: 3,
  year: 2025,

  title: 'GenAI Research (HYUNDAI)',
  subtitle: 'Introducing Diffusion / 3D GenAI for Design process',

  category: ['engineering'],
  tags: ['Generative AI', 'Automotive'],
  keywords: ['#Diffusion', '#3D GenAI', '#Automotive Design'],

  thumbnail: { src: 'images/projects/genai-automotive/thumb.webp', position: '50% 50%' },
  card: 'images/projects/genai-automotive/card.webp', // list-page tile 520×606 (Figma 368:153)

  hero: 'images/projects/genai-automotive/hero.webp',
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
