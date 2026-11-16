/** Home page content: hero background word, interests, milestones. */

export const interests = [
  {
    title: 'Vision-Language',
    desc: 'Robust Vision Intelligence for Real-World Understanding.',
  },
  {
    title: 'Generative Models',
    desc: 'Generating Image/Video/3D and under Reliability.',
  },
  {
    title: 'AX Design',
    desc: 'AI Transformation of Design Process and Decision-Making',
  },
];

/**
 * Timeline.
 *   pos   – position on the line, 0 (left) … 1 (right). Omit to place automatically.
 *   width – max text width in px (design size). Omit to keep each line unbroken.
 *   text  – use \n for a manual line break.
 */
export const milestones = [
  { year: 2013, pos: 0.1157, width: 258, text: 'Entered Yongin City Youth Orchestra as 1st Violinist' },
  { year: 2020, pos: 0.4291, text: 'Entered Hongik University,\nDepartment of Design' },
  { year: 2024, pos: 0.6729, width: 360, text: 'Started double major of Computer Engineering in Hongik University' },
  { year: 2027, pos: 0.88, text: 'Entered POSTECH CSE,\nJoined Computer Vision Lab' },
];
