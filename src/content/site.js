/**
 * Site-wide content: navigation, profile, social links.
 * Image paths are relative to /public/assets.
 */

/** Pages shown in the centre navigation pill (order = display order). The wordmark links to the landing page. */
export const navItems = [
  { id: 'about', page: 'about.html', label: 'nav.about' },
  { id: 'news', page: 'news.html', label: 'nav.news' },
  { id: 'projects', page: 'projects.html', label: 'nav.projects' },
  { id: 'publications', page: 'publications.html', label: 'nav.publications' },
  { id: 'contact', page: 'contact.html', label: 'nav.contact' },
];

export const profile = {
  nameKo: '이 종 현',
  nameEn: 'Jonghyun Lee',
  portrait: 'images/about/profile/portrait.webp',
  intro: {
    // one array item = one line (as broken in Figma)
    en: [
      'I am a M.S. student in the Computer Vision Lab at POSTECH CSE, advised by Prof. Jeany Sohn.',
      'I focus on Vision-Language, 3D reconstruction and its robustness.',
      'Previously, I majored Industrial Design and Computer Engineering in Hongik University.',
    ],
    ko: [
      'POSTECH 컴퓨터공학과 Computer Vision Lab 석사과정생입니다. (지도교수: Prof. Jeany Sohn)',
      'Vision-Language, 3D reconstruction과 그 강건성을 연구합니다.',
      '홍익대학교에서 산업디자인과 컴퓨터공학을 전공했습니다.',
    ],
  },
  cvUrl: 'files/cv.pdf', // put the PDF at /public/assets/files/cv.pdf
};

/**
 * Social / external links. `icon` is relative to /public/assets.
 * `tile` controls how the icon sits in its rounded dock tile:
 * `contactIcon` (optional) replaces `icon` on the Contact page (Figma brand icons).
 *   bg (tile colour, default white) · pad (inner padding, rem — tile is 2.75rem) · fit ('contain' | 'cover') · scale (zoom)
 * TODO: replace every '#' with the real URL.
 */
export const socialLinks = {
  website: { label: 'Website', icon: 'images/common/social/website.png', url: '#', tile: { pad: '0.1875rem' } },
  lab: { label: 'POSTECH Computer Vision Lab', icon: 'images/common/social/lab.png', url: '#', tile: { bg: '#f7f7f7', fit: 'contain' } },
  cv: { label: 'Curriculum Vitae', icon: 'images/common/social/cv.png', url: 'files/cv.pdf', asset: true, tile: { fit: 'cover' } },
  github: { label: 'GitHub', icon: 'images/common/social/github.png', url: 'https://github.com/totowa2001', tile: { pad: '0.115rem' } },
  linkedin: { label: 'LinkedIn', icon: 'images/common/social/linkedin.png', url: 'https://www.linkedin.com/in/jonghyun-lee-3a3737273/', tile: { bg: '#0b67c3', scale: 1.2 }, contactIcon: 'images/common/social/linkedin-brand.svg' },
  instagram: { label: 'Instagram', icon: 'images/common/social/instagram.png', url: 'https://www.instagram.com/design_identificati0n/', tile: { scale: 1.04 }, contactIcon: 'images/common/social/instagram-brand.svg' },
  email: { label: 'Email', icon: 'images/common/social/gmail.png', url: 'mailto:totowa2001@gmail.com', tile: { pad: '0.5rem 0.2875rem' } },
};

/** Which links appear where. */
export const homeDock = ['website', 'lab', 'cv', 'github', 'linkedin', 'instagram', 'email'];
export const contactLinks = ['email', 'instagram', 'linkedin', 'github'];
