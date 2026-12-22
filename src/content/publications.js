/**
 * Publications (publications.html) — Figma "Website" 17:4458 → data/publications.json
 * Rendered newest first (sorted by `date`).
 *
 * date:     'YYYY.MM' — the Year filter is built from these
 * title:    English title · titleKo: original (Korean) title, optional
 * authors:  as printed · venue: journal, year, vol., no.
 * keywords: the paper's own keywords (shown as "Keywords: …", searchable)
 * topics:   values from `topics` (Topic filter)
 * images:   up to 2 page images under /public/assets (315 × 394 tiles)
 * url:      optional — the title links to it
 * hidden:   true → kept in the data (admin) but not shown on the site
 */
import data from './data/publications.json';

export const topics = data.topics;
export const publications = data.items.filter((p) => !p.hidden);
