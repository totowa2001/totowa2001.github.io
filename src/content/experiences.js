/**
 * About › CV sections (Figma "Website" 2:1540) → data/experiences.json
 * Each group is one collapsible row: section label on the left (with chevron), items on the right.
 *
 * groups[].items[] fields (all optional except title):
 *   logo     – image path under /public/assets (centred in a 48 × 48 box)
 *   logoSize – [w, h] in px as drawn in Figma (default 48 × 48)
 *   eyebrow  – small text above the title (degree, organisation…)
 *   title    – main line
 *   lines    – small lines under the title. A line of the form '<Project>' links to that project
 *              when the name is listed in `projectLinks`.
 *   authors  – publications only: author line; `me` is highlighted
 *   date     – right-aligned date text
 *   link     – makes the title clickable (internal page or external URL)
 * Group options: eyebrow – 'small' (14px, Education) | default 16px
 *
 * projectLinks – { '<Name>': 'project-slug' }
 */
import data from './data/experiences.json';

export const projectLinks = data.projectLinks;
export default data.groups;
