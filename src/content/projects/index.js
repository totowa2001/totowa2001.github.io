/**
 * Project registry → data/projects/<slug>.json (one file per project) + data/project-filters.json
 *
 * Every JSON file in data/projects (except names starting with "_") is picked up automatically:
 * it appears in the Projects grid, the search and gets its own page at /project.html?slug=<slug>.
 * Images live in /public/assets/images/projects/<slug>/. data/projects/_template.json lists every field.
 *
 * Project fields: slug · order (ascending) · year · title · subtitle · category (filter ids) · tags (Topic filter)
 *   · keywords (hashtags) · grid (Projects grid image, 533×300) · hero (detail hero, 16:9) · info { info, role, period, events }
 *   · intro (summary '\n' description) · links { youtube, github, behance, reddot, website, external: [{ label, url }] } · layout ('nabla' = custom long-form page) · hidden
 */
import filters from '../data/project-filters.json';

/** Filter options shown on the Projects page (order = display order). */
export const categories = filters.categories;

/** Topic filter (Figma 17:1334), in display order. */
export const tags = filters.tags;

const modules = import.meta.glob(['../data/projects/*.json', '!../data/projects/_*.json'], { eager: true });

/** All projects, sorted by `order` (ascending), then newest `year`. */
export const projects = Object.values(modules)
  .map((m) => m.default)
  .filter((p) => p && !p.hidden)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || (b.year ?? 0) - (a.year ?? 0));

export const getProject = (slug) => projects.find((p) => p.slug === slug);

/** Projects with a thumbnail (3D carousel module, landing tiles). */
export const carouselProjects = () => projects.filter((p) => p.thumbnail && p.carousel !== false);
