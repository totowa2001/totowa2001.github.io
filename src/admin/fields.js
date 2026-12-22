/** Form helpers: text fields with a live character counter (recommended / max). */
import { esc } from './util.js';
import { KO_RATIO } from './config.js';

const limitsFor = (lim, ko) => {
  if (!lim) return null;
  const k = ko && !lim.ko ? KO_RATIO : 1;
  return { rec: Math.round(lim.rec * k), max: Math.round(lim.max * k), warn: lim.warn };
};

/** HTML for one field. opts: { label, name, value, lim, ko, multiline, placeholder, hint, required } */
export const field = ({ label, name, value = '', lim, ko = false, multiline = false, placeholder = '', hint = '', required = false }) => {
  const L = limitsFor(lim, ko);
  const input = multiline
    ? `<textarea name="${name}" rows="3" placeholder="${esc(placeholder)}">${esc(value)}</textarea>`
    : `<input name="${name}" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off" />`;
  return `
    <label class="ad-field" data-field="${name}" ${L ? `data-rec="${L.rec}" data-max="${L.max}" data-warn="${esc(L.warn)}"` : ''}>
      <span class="ad-field__label">${esc(label)}${required ? ' <i>*</i>' : ''}${ko ? ' <em>KR</em>' : ''}</span>
      ${input}
      <span class="ad-field__meta">
        ${hint ? `<span class="ad-field__hint">${esc(hint)}</span>` : '<span></span>'}
        ${L ? '<span class="ad-count"></span>' : ''}
      </span>
    </label>`;
};

/** Wire counters inside root; returns a function that reports blocking problems. */
export const wireCounters = (root, onInput) => {
  const update = (wrap) => {
    const el = wrap.querySelector('input, textarea');
    const c = wrap.querySelector('.ad-count');
    if (!c) return;
    const n = el.value.replace(/\n/g, '').length;
    const rec = Number(wrap.dataset.rec);
    const max = Number(wrap.dataset.max);
    const state = n > max ? 'over' : n > rec ? 'warn' : 'ok';
    c.textContent = `${n} / ${rec}${state === 'warn' ? ` · ${wrap.dataset.warn}` : state === 'over' ? ` · 최대 ${max}자를 넘었어요` : ''}`;
    c.dataset.state = state;
  };
  root.querySelectorAll('.ad-field').forEach((w) => {
    update(w);
    w.querySelector('input, textarea')?.addEventListener('input', () => {
      update(w);
      onInput?.();
    });
  });
  return () =>
    [...root.querySelectorAll('.ad-count[data-state="over"]')].map((c) => c.closest('.ad-field').querySelector('.ad-field__label').textContent.trim());
};

/** Read form values by name. */
export const values = (root) => Object.fromEntries([...root.querySelectorAll('[name]')].map((el) => [el.name, el.type === 'checkbox' ? el.checked : el.value.trim()]));

/** { en, ko } when a Korean value is given, else the plain English string. */
export const bilingual = (en, ko) => (ko ? { en, ko } : en);
export const enOf = (v) => (v && typeof v === 'object' ? v.en || '' : v || '');
export const koOf = (v) => (v && typeof v === 'object' ? v.ko || '' : '');
