/**
 * News (news.html) — Figma "Website" 9:473.
 * Add a new item anywhere; the page sorts by date (newest first) and splits it itself:
 *   Latest    – the single newest item (big, two images)
 *   Recent    – everything else from the last RECENT_MONTHS months (rows)
 *   Previous  – older items (5-column cards, first row shown, the rest behind "Show all")
 *
 * date:    'YYYY.MM.DD' (or 'YYYY.MM' when the day isn't known)
 * title:   one sentence, past tense ("… was presented at …")
 * sub:     one sentence, first person ("I took part in …")
 * images:  optional — paths under /public/assets. Latest shows up to 2, the others 1.
 *          Without images a grey placeholder is drawn.
 * Text can be a plain string or { en, ko }; '\n' forces a line break on desktop (as in Figma).
 */
export const RECENT_MONTHS = 6;

export default [
  {
    date: '2026.11.25',
    title: 'My design project <Nabla> was presented at \nSeoul Design Festival 2026.',
    sub: 'I took part in Seoul Design Festival at COEX as part of Hongik University\nIndustrial Design, exhibiting a mockup, project film, and app UI.',
    images: ['images/news/sdf-1.webp', 'images/news/sdf-2.webp'],
  },
  {
    date: '2026.11.19',
    title: 'I was admitted to the master’s program in Computer Science & Engineering at POSTECH.',
    sub: 'I will join the Computer Vision Lab under Prof. Jeany Sohn in March 2027, continuing my research on reliable vision intelligence.',
    images: ['images/news/postech.webp'],
  },
  {
    date: '2026.10.26',
    title: 'I’ve done a Graduation Exhibition in Hongik Industrial Design 2026.',
    sub: 'I presented Nabla, a fine-tuning system concept for personalized Physical AI, as my graduation work in Industrial Design at Hongik University.',
    images: ['images/news/hid-grad.webp'],
  },
  {
    date: '2026.08.31',
    title: 'My co-authored paper was published in Design Convergence.',
    sub: '“3D Modeling Generation for Automotive Design: Multi-View Image Input and Part-Level Variation”, from my cooperative research with HYUNDAI Motors, was published.',
    images: ['images/news/paper.webp'],
  },
  {
    date: '2026.05.21',
    title: 'I’ve done a Graduation Exhibition in Hongik Computer Engineering 2026.',
    sub: 'I presented FITA, an MR fire-training system using object detection, as my graduation work in Computer Engineering at Hongik University.',
    images: ['images/news/ce-grad.webp'],
  },
  {
    date: '2025.11.19',
    title: 'I led a ComfyUI workshop\nat Hongik University\nas a lecturer.',
    sub: 'I taught ComfyUI pipelines with a focus on diffusion principles and extension modules.',
    images: ['images/news/comfyui.webp'],
  },
  {
    date: '2025.10.15',
    title: 'Our project <Break> was featured at the Red Dot Museum in Singapore.',
    sub: 'Break was shown in the Featured Winners’ Exhibition at the Red Dot Museum from October 2025 to October 2026.',
    images: ['images/news/reddot-museum.webp'],
  },
  {
    date: '2025.06.09',
    title: 'Our project <Break> won Red Dot Award 2025: Best of the Best.',
    sub: 'Break, a burnout solution for desk workers developed with Samsung Life Insurance, received the Best of the Best in the Design Concept category.',
    images: ['images/news/reddot-award.webp'],
  },
  {
    date: '2025.03.06',
    title: 'Our project <Break> was exhibited at Lifenology Lab Pop-up store.',
    sub: 'I showed Break at LECT Seongsu in Seoul.',
    images: ['images/news/lifenology.webp'],
  },
  {
    date: '2024.09.10',
    title: 'Our project <FEVERT!ME> won 2nd Place at Seoul Design 2024.',
    sub: 'FEVERT!ME, an energy-harvesting concept for festival culture developed with BKID, was exhibited at DDP in Seoul.',
    images: ['images/news/seoul-design-2024.webp'],
  },
];
