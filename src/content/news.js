/**
 * News (news.html) — Figma "Website" 9:473 → data/news.json
 * The page sorts items by date (newest first) and splits them itself:
 *   Latest    – the single newest item (big, two images)
 *   Recent    – everything else from the last `recentMonths` months (rows)
 *   Previous  – older items (5-column cards, first row shown, the rest behind "Show all")
 *
 * date:    'YYYY.MM.DD' (or 'YYYY.MM' when the day isn't known)
 * title:   one sentence, past tense · sub: one sentence, first person
 * images:  optional — paths under /public/assets. Latest shows up to 2, the others 1.
 * Text can be a plain string or { en, ko }; '\n' forces a line break on desktop (as in Figma).
 * hidden:  true → kept in the data (admin) but not shown on the site.
 */
import data from './data/news.json';

export const RECENT_MONTHS = data.recentMonths;
export default data.items.filter((n) => !n.hidden);
