/** Tiny DOM / templating helpers. Content is rendered with template strings. */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for safe insertion into HTML. */
export const esc = (value = '') => String(value).replace(/[&<>"']/g, (c) => ESC[c]);

/** Join an array of HTML strings (skips falsy). */
export const join = (items, sep = '') => items.filter(Boolean).join(sep);

/** Conditionally render. */
export const when = (cond, html) => (cond ? (typeof html === 'function' ? html() : html) : '');

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Read a URL query parameter. */
export const param = (name) => new URLSearchParams(location.search).get(name);

/**
 * Resolve an asset path from content files.
 * Content stores paths relative to /public (e.g. "images/about/profile/portrait.webp")
 * so they keep working if the site is deployed under a sub path (vite `base`).
 */
export const asset = (path) => {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return `${import.meta.env.BASE_URL}assets/${path.replace(/^\/+/, '')}`;
};

/** Internal page URL helper so links survive a `base` change. */
export const href = (page, query) => {
  const q = query ? `?${new URLSearchParams(query)}` : '';
  return `${import.meta.env.BASE_URL}${page}${q}`;
};

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
