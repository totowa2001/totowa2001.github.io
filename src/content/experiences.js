/**
 * About › CV sections (Figma "Website" 2:1540). Each group is one collapsible row:
 * section label on the left (with chevron), items on the right.
 *
 * Item fields (all optional except title):
 *   logo     – image path under /public/assets (centred in a 48 × 48 box)
 *   logoSize – [w, h] in px as drawn in Figma (default 48 × 48)
 *   eyebrow  – small text above the title (degree, organisation…)
 *   title    – main line
 *   lines    – small lines under the title. A line of the form '<Project>' links to that project
 *              when the name is listed in `projectLinks` below.
 *   authors  – publications only: author line; `me` is highlighted
 *   date     – right-aligned date text
 *   link     – makes the title clickable (internal page or external URL)
 *
 * Group options:
 *   eyebrow  – 'small' (14px, Education) | default 16px
 */

/** '<Name>' in a line → project page. */
export const projectLinks = {
  Nabla: 'nabla',
  FITA: 'fita',
  Break: 'break',
  'FEVERT!ME': 'fevertime',
};

export default [
  {
    id: 'education',
    title: 'Education',
    eyebrow: 'small',
    items: [
      {
        logo: 'images/about/logos/postech.png',
        eyebrow: 'M.S. Candidate',
        title: 'POSTECH',
        lines: ['Computer Science & Engineering', 'CV Lab (Advised by Prof. Jeany Sohn)'],
        date: '2027.03 - Ongoing',
      },
      {
        logo: 'images/about/logos/hongik.png',
        eyebrow: 'B.F.A',
        title: 'Hongik University',
        lines: ['Industrial Design, College of Fine Arts'],
        date: '2020.03 - 2027.02',
      },
      {
        logo: 'images/about/logos/hongik.png',
        eyebrow: 'B.S',
        title: 'Hongik University',
        lines: ['Computer Engineering, College of Engineering'],
        date: '2020.03 - 2027.02',
      },
    ],
  },
  {
    id: 'corporate',
    title: 'Corporate Experiences',
    items: [
      {
        logo: 'images/about/logos/lotte.png',
        eyebrow: 'LOTTE Corporation',
        title: 'Cooperative Project',
        lines: ['AI/AX Designer', 'AI Internalized Design Process and Asset Management'],
        date: '2026.09 - 2026.10',
      },
      {
        logo: 'images/about/logos/hyundai.png',
        logoSize: [48, 24],
        eyebrow: 'HYUNDAI Motors',
        title: 'Cooperative Research',
        lines: ['Undergraduate Researcher (IID Lab, Advised by Prof. Jaeyeop Kim)', 'Generative AI for Automotive Design Process'],
        date: '2025.02 - 2025.12',
      },
      {
        logo: 'images/about/logos/naver.png',
        logoSize: [48, 10],
        eyebrow: 'NAVER Incorporation',
        title: 'Cooperative Design Project',
        lines: ['UX/UI Designer, Motion Graphic Designer', 'NAVER Store for Vision OS'],
        date: '2024.09 - 2024.12',
      },
      {
        logo: 'images/about/logos/samsung-life.png',
        logoSize: [48, 14],
        eyebrow: 'Samsung Life Insurance',
        title: 'Cooperative Design Project',
        lines: ['UX/UI Designer', 'Break: Burnout Solution for Desk Workers'],
        date: '2024.09 - 2024.12',
      },
      {
        logo: 'images/about/logos/bkid.png',
        eyebrow: 'BKID',
        title: 'Cooperative Design Project',
        lines: ['UX Designer', 'FEVERT!ME: Energy Harvesting for Festival Culture'],
        date: '2024.05 - 2024.10',
      },
      {
        logo: 'images/about/logos/izeon.png',
        eyebrow: 'I-Zeon Partners',
        title: 'Technical Researcher',
        lines: ['Intern(Temporary work)', 'Patent Research & Analysis, User Interview'],
        date: '2020.07 - 2020.08',
      },
      {
        logo: 'images/about/logos/yongin-orchestra.png',
        eyebrow: 'Yongin City Youth Orchestra',
        title: '1st Violinist',
        lines: ['Concertmaster(2016-2018), Regular Member(2013-2016)', 'LA KYCC Benefit Concert(2016.07, LA)'],
        date: '2013.03 - 2018.02',
      },
    ],
  },
  {
    id: 'awards',
    title: 'Awards',
    items: [
      {
        logo: 'images/about/logos/reddot.svg',
        logoSize: [48, 30],
        title: 'Red Dot Award 2025',
        lines: ['Design Concept, Best of the Best', '<Break>'],
        date: '2025.07',
      },
      {
        logo: 'images/about/logos/seoul-design-2024.png',
        logoSize: [48, 24],
        title: 'Seoul Design 2024',
        lines: ['Young Designer + Corporation, 2nd Place', '<FEVERT!ME>'],
        date: '2024.10',
      },
    ],
  },
  {
    id: 'publications',
    title: 'Publications',
    items: [
      {
        title: '3D Modeling Generation for Automotive Design : Multi-View Image Input and Part-Level Variation',
        authors: { list: ['Hyeongjun Won', 'Jonghyun Lee', 'Jaeyeop Kim'], me: 'Jonghyun Lee' },
        lines: ['Design Convergence'],
        date: '2026.08',
        link: 'publications.html',
      },
    ],
  },
  {
    id: 'exhibitions',
    title: 'Exhibitions',
    items: [
      { title: 'Seoul Design Festival 2026', lines: ['COEX, Seoul, South Korea', '<Nabla>'], date: '2026.11' },
      { title: 'Graduation Show - Hongik Industrial Design', lines: ['Hongik University, Seoul, South Korea', '<Nabla>'], date: '2026.10' },
      { title: 'Graduation Exhibition - Hongik Computer Engineering', lines: ['Hongik University, Seoul, South Korea', '<FITA>'], date: '2026.05' },
      { title: 'Red Dot Museum, Featured Winners’ Exhibition', lines: ['Red Dot Museum, Singapore, Singapore', '<Break>'], date: '2025.10 - 2026.10' },
      { title: 'Lifenology Lab Pop-Up Store', lines: ['LECT Seongsu, Seoul, South Korea', '<Break>'], date: '2025.03' },
      { title: 'Young Designer + Corporation, Seoul Design 2024', lines: ['DDP, Seoul, South Korea', '<FEVERT!ME>'], date: '2024.10' },
      { title: '7 Whispers of Tomorrow', lines: ['BKID, Seoul, South Korea', '<Extracted Reality>'], date: '2024.07' },
      { title: 'Hope Sapiens', lines: ['Hongik University, Seoul, South Korea', '<Scribo>, <ADE>'], date: '2023.09' },
    ],
  },
  {
    id: 'activities',
    title: 'Activities',
    items: [
      {
        title: 'Participant - International exchange program',
        lines: ['Development of musical instrument with Arduino & Sensors', 'Osaka Electro-Communication University(OECU), Osaka, Japan'],
        date: '2027.01',
      },
      {
        title: 'Facilitator/Lecturer - ComfyUI Workshop',
        lines: ['ComfyUI pipelines - focused on diffusion principles and extension modules', 'Hongik University, Seoul, South Korea'],
        date: '2025.11',
      },
      {
        title: 'cre8 (1st Cohort Member)',
        lines: ['Student society of Generative AI', 'Hongik University, Seoul, South Korea'],
        date: '2025.06 - 2027.02',
      },
    ],
  },
];
