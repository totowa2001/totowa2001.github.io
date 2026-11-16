const dir = 'images/projects/nabla';

export default {
  slug: 'nabla',
  order: 1,
  year: 2026,

  title: 'Nabla',
  subtitle: 'Fine-Tuning System for Personalized Physical AI',

  category: ['design'],
  tags: ['UX/UI', 'Product', 'Generative AI'],
  keywords: ['#AI/AX Process', '#UX/UI Design', '#Physical AI', '#Industrial Design'],

  thumbnail: { src: `${dir}/thumb.webp`, position: '50% 50%' }, // pre-composed 520×676 crop (Figma 258:11515)

  hero: `${dir}/hero.webp`,
  info: {
    info: 'Graduation Project of Industrial Design',
    role: 'Solo',
    period: '2026.05 - 2026.10',
    events: ['HID Graduation Show 2026 ‘Coexist’', 'Seoul Design Festival 2026'],
  },
  links: {
    youtube: '#', // TODO: video URL
    github: 'https://github.com/totowa2001/Nabla',
    website: '#', // TODO: project site URL
  },
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      blocks: [
        { type: 'image', src: `${dir}/section-01.webp`, alt: 'Nabla robots lined up' },
        { type: 'image', src: `${dir}/section-02.webp`, alt: 'Nabla desktop app and 01 Background' },
      ],
    },
    { id: 'process', label: 'Process', blocks: [] },
    {
      id: 'background',
      label: 'Background',
      blocks: [
        { type: 'image', src: `${dir}/section-03.webp`, alt: 'Uncanniness of factory-default actions' },
        { type: 'image', src: `${dir}/section-04.webp`, alt: 'Fine-tuning as taming' },
      ],
    },
    {
      id: 'application',
      label: 'Application',
      blocks: [{ type: 'image', src: `${dir}/section-05.webp`, alt: '02 Scenario — robotics sports' }],
    },
    { id: 'appendix', label: 'Appendix', blocks: [] },
  ],
};
