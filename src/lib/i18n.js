/**
 * Minimal EN / KR switch.
 *
 * Any text field in /src/content can be either
 *   - a plain string          → shown in both languages
 *   - { en: '...', ko: '...' } → picked by the current language (falls back to en)
 *
 * UI strings (buttons, labels) live in /src/content/ui.js.
 */
import ui from '../content/ui.js';

const KEY = 'jl-lang';
const listeners = new Set();

const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

let lang = read() === 'ko' ? 'ko' : 'en';
document.documentElement.lang = lang;

export const getLang = () => lang;

export const setLang = (next) => {
  if (next === lang) return;
  lang = next;
  document.documentElement.lang = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* storage unavailable — keep in memory */
  }
  listeners.forEach((fn) => fn(lang));
};

export const onLangChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Pick the right language from a content field. */
export const t = (value) => {
  if (value == null) return '';
  if (typeof value === 'object' && !Array.isArray(value)) return value[lang] ?? value.en ?? '';
  return value;
};

/** UI dictionary lookup: tr('nav.projects') */
export const tr = (key) => {
  const v = key.split('.').reduce((o, k) => (o ? o[k] : undefined), ui);
  return v === undefined ? key : t(v);
};
