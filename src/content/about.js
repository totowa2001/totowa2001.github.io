/** About page content: interests, profile card, milestones (milestones are not shown in the current design). (Profile, dock links → site.js; experiences, skills → own files.) */

export const interests = [
  { title: 'Vision-Language', desc: 'Robust Vision Intelligence for Real-World Understanding.' },
  { title: 'Generative Models', desc: 'Generation of Image/Video/3D under Reliability and Robustness.' },
  { title: 'AI/AX Design', desc: 'AI Transformation of Design Process and Decision-Making' },
];

/** Left profile card on the About page (Figma "Website" 2:1540). */
export const profileCard = {
  photo: 'images/about/profile/portrait-square.webp',
  name: 'Jonghyun Lee',
  lines: {
    en: ['M.S. candidate student', 'Computer Vision Lab at POSTECH', 'Advised by Prof. Jeany Sohn'],
    ko: ['석사과정 (POSTECH 컴퓨터공학과)', 'Computer Vision Lab', '지도교수: Prof. Jeany Sohn'],
  },
  // key of socialLinks in site.js (url, label) + the tile image drawn for this card
  links: [
    { key: 'github', icon: 'images/about/social/github.png' },
    { key: 'linkedin', icon: 'images/about/social/linkedin.png' },
    { key: 'instagram', icon: 'images/about/social/instagram.png' },
    { key: 'email', icon: 'images/about/social/gmail.png' },
  ],
};

/**
 * Timeline.
 *   pos   – position on the line, 0 (left) … 1 (right) of the 1608px line. Omit to place automatically.
 *           Figma 368:4005 dot centres: x = 342 / 756 / 1148 / 1571 on the 1920 frame (line from 156 to 1764).
 *   width – max text width in px (design size). Omit to keep each line unbroken.
 *   text  – use \n for a manual line break.
 *   logo  – small logo under the text (path under /public/assets)
 */
export const milestones = [
  { year: 2013, pos: (342 - 156) / 1608, width: 258, text: 'Entered Yongin City Youth Orchestra as 1st Violinist', logo: 'images/about/milestone/yongin-orchestra.png' },
  { year: 2020, pos: (756 - 156) / 1608, text: 'Entered Hongik University,\nDepartment of Design', logo: 'images/about/milestone/hongik.png' },
  { year: 2024, pos: (1148 - 156) / 1608, width: 360, text: 'Started double major of Computer Engineering in Hongik University', logo: 'images/about/milestone/hongik.png' },
  { year: 2027, pos: (1571 - 156) / 1608, text: 'Entered POSTECH CSE,\nJoined Computer Vision Lab', logo: 'images/about/milestone/postech.png' },
];
