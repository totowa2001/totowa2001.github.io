/**
 * Project registry.
 *
 * Every file in this folder (except index.js and files starting with "_")
 * is picked up automatically. To add a project:
 *   1. copy `_template.js` → `my-project.js` and fill it in
 *   2. put its images in /public/assets/images/projects/my-project/
 * That's it — it appears in the grid, the 3D carousel, search and gets
 * its own page at /project.html?slug=my-project.
 */

/** Filter options shown on the Projects page (order = display order). */
export const categories = [
  { id: 'engineering', label: 'Engineering' },
  { id: 'design', label: 'Design' },
];

export const tags = [
  'Computer Vision',
  'Generative AI',
  'Mixed Reality',
  'UX/UI',
  'Product',
  'Automotive',
  'Branding',
];

const modules = import.meta.glob(['./*.js', '!./index.js', '!./_*.js'], { eager: true });

/** All projects, sorted by `order` (ascending), then newest `year`. */
export const projects = Object.values(modules)
  .map((m) => m.default)
  .filter((p) => p && !p.hidden)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || (b.year ?? 0) - (a.year ?? 0));

export const getProject = (slug) => projects.find((p) => p.slug === slug);

/** Projects shown in the Projects-page 3D carousel. */
export const carouselProjects = () => projects.filter((p) => p.thumbnail && p.carousel !== false);
