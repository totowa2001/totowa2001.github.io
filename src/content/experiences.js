/**
 * Home › Experiences. Each group renders as one collapsible card.
 * `column`: 'left' | 'right' (desktop two-column layout).
 *
 * Item fields (all optional except title):
 *   logo     – image path under /public/assets
 *   eyebrow  – small text above the title (organisation, degree…)
 *   title    – main line
 *   lines    – array of small lines under the title
 *   date     – right-aligned date text
 *   link     – makes the title clickable (internal page or external URL)
 *   logoSize – [width, height] in px at the 1920px design size (default 72 × 72)
 *
 * Group options:
 *   dateTone – 'muted' (darker date text, used by Education) | default light
 *   compact  – tighter spacing between items (used by Awards)
 */
export default [
  {
    id: 'education',
    title: 'Education',
    column: 'left',
    dateTone: 'muted',
    items: [
      {
        logo: 'images/about/logos/postech.png',
        logoSize: [72, 72],
        eyebrow: 'Master’s Degree',
        title: 'POSTECH',
        lines: ['Computer Science & Engineering', 'Computer Vision Lab (Advised by Prof. Jeany Sohn)'],
        date: '2027.03 - Ongoing',
      },
      {
        logo: 'images/about/logos/hongik.png',
        logoSize: [72, 72],
        eyebrow: 'Bachelor’s Degree (Major)',
        title: 'Hongik University',
        lines: ['Industrial Design, College of Fine Arts'],
        date: '2020.03 - 2027.02',
      },
      {
        logo: 'images/about/logos/hongik.png',
        logoSize: [72, 72],
        eyebrow: 'Bachelor’s Degree (Double Major)',
        title: 'Hongik University',
        lines: ['Computer Engineering, College of Engineering'],
        date: '2020.03 - 2027.02',
      },
    ],
  },
  {
    id: 'corporate',
    title: 'Corporate Experiences',
    column: 'left',
    items: [
      {
        logo: 'images/about/logos/lotte.png',
        logoSize: [50, 59],
        eyebrow: 'LOTTE Corporation',
        title: 'Cooperative Project',
        lines: ['AI/AX Designer', 'AI Internalized Design Process and Asset Management'],
        date: '2026.09 - 2026.10',
      },
      {
        logo: 'images/about/logos/hyundai.png',
        logoSize: [81, 32],
        eyebrow: 'HYUNDAI Motors',
        title: 'Cooperative Research',
        lines: ['Undergraduate Researcher', 'Generative AI for Automotive Design Process'],
        date: '2025.02 - 2025.12',
      },
      {
        logo: 'images/about/logos/naver.png',
        logoSize: [81, 17],
        eyebrow: 'NAVER Inc.',
        title: 'Cooperative Design Project',
        lines: ['UX/UI Designer, Motion Graphic Designer', 'NAVER Store for Vision OS'],
        date: '2024.09 - 2024.12',
      },
      {
        logo: 'images/about/logos/samsung-life.png',
        logoSize: [81, 24],
        eyebrow: 'Samsung Life Insurance',
        title: 'Cooperative Design Project',
        lines: ['UX/UI Designer', 'Break: Burnout Solution for Desk Workers'],
        date: '2024.09 - 2024.12',
      },
      {
        logo: 'images/about/logos/bkid.png',
        logoSize: [80, 44],
        eyebrow: 'BKID',
        title: 'Cooperative Design Project',
        lines: ['UX Designer', 'FEVERT!ME: Energy Harvesting for Festival Culture'],
        date: '2024.05 - 2024.10',
      },
      {
        logo: 'images/about/logos/izeon.png',
        logoSize: [42, 42],
        eyebrow: 'I-Zeon Partners',
        title: 'Technical Researcher',
        lines: ['Intern(Temporary work)', 'Patent Research & Analysis, User Interview'],
        date: '2020.07 - 2020.08',
      },
      {
        logo: 'images/about/logos/yongin-orchestra.png',
        logoSize: [40, 40],
        eyebrow: 'Yongin City Youth Orchestra',
        title: '1st Violinist',
        lines: ['Regular Member, Concertmaster(2016.08-)', 'LA KYCC Benefit Concert(2016.07, LA)'],
        date: '2013.03 - 2018.02',
      },
    ],
  },
  {
    id: 'awards',
    title: 'Awards',
    column: 'left',
    compact: true,
    items: [
      {
        logo: 'images/about/logos/reddot.svg',
        logoSize: [81, 51],
        title: 'Red Dot Award 2025',
        lines: ['Design Concept, Best of the Best'],
        date: '2025.07',
      },
      {
        logo: 'images/about/logos/seoul-design-2024.png',
        logoSize: [79, 39],
        title: 'Seoul Design 2024',
        lines: ['Young Designer + Corporation, 2nd Place'],
        date: '2024.10',
      },
    ],
  },
  {
    id: 'publications',
    title: 'Publications',
    column: 'right',
    items: [
      {
        title: '3D Modeling Generation for Automotive Design : Multi-View Image Input and Part-Level Variation',
        lines: ['Hyeongjun Won, Jonghyun Lee, Jaeyeop Kim', 'Design Convergence'],
        date: '2026.08',
        link: 'publications.html',
      },
    ],
  },
  {
    id: 'exhibitions',
    title: 'Exhibitions',
    column: 'right',
    items: [
      {
        title: 'Seoul Design Festival 2026',
        lines: ['Nabla: Fine-Tuning System for Personalized Physical AI', 'COEX, Seoul, South Korea'],
        date: '2026.11',
      },
      {
        title: 'Hongik Industrial Design Graduation Show',
        lines: ['Nabla: Fine-Tuning System for Personalized Physical AI', 'Hongik University, Seoul, South Korea'],
        date: '2026.10',
      },
      {
        title: 'Hongik Computer Engineering Graduation Exhibition',
        lines: ['FITA: Fire Drill on Mixed Reality', 'Hongik University, Seoul, South Korea'],
        date: '2026.05',
      },
      {
        title: 'Red Dot Museum, Featured Winners’ Exhibition',
        lines: ['Break: Burnout Solution for Desk Workers', 'Red Dot Museum, Singapore, Singapore'],
        date: '2025.10 - 2026.10',
      },
      {
        title: 'Lifenology Lab Pop-Up Store',
        lines: ['Break: Burnout Solution for Desk Workers', 'LECT Seongsu, Seoul, South Korea'],
        date: '2025.03',
      },
      {
        title: 'Young Designer + Corporation, Seoul Design 2024',
        lines: ['FEVERT!ME: Energy Harvesting for Festival Culture', 'DDP, Seoul, South Korea'],
        date: '2024.10',
      },
      {
        title: '7 Whispers of Tomorrow',
        lines: ['Extracted Reality: Speculative Design for Extract/Injecting Sensory Memory', 'BKID, Seoul, South Korea'],
        date: '2024.07',
      },
      {
        title: 'Hope Sapiens',
        lines: [
          'ADE: Robotics supporting the lifestyle of active seniors',
          'Scribo: A stylus device recreating the analog experience of a dip pen',
          'Hongik University, Seoul, South Korea',
        ],
        date: '2023.09',
      },
    ],
  },
  {
    id: 'seminars',
    title: 'Seminars',
    column: 'right',
    items: [
      {
        title: 'ComfyUI Workshop (cre8)',
        lines: ['ComfyUI pipelines - focused on diffusion principles and extension modules', 'Seoul, South Korea'],
        date: '2025.11',
      },
    ],
  },
];
