/* Small helpers (kept separate from src/lib so the site's bundles are unaffected by the admin entry). */
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value = '') => String(value).replace(/[&<>"']/g, (c) => ESC[c]);
export const asset = (path) => {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || /^(data|blob):/.test(path)) return path;
  return `${import.meta.env.BASE_URL}assets/${path.replace(/^\/+/, '')}`;
};
