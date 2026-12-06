/** About page content: interests, milestones. (Profile, dock links → site.js; experiences, skills → own files.) */

export const interests = [
  {
    title: 'Vision-Language',
    desc: 'Robust Vision Intelligence for\nReal-World Understanding.',
  },
  {
    title: 'Generative Models',
    desc: 'Generation of Image/Video/3D\nunder Reliability and Robustness.',
  },
  {
    title: 'AX Design',
    desc: 'AI Transformation of Design\nProcess and Decision-Making',
  },
];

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
