/**
 * Generic filter bar.
 *
 * rows: [
 *   { key: 'category', label: 'Category', type: 'single', options: [{id,label}], allLabel: 'All' },
 *   { key: 'tags',     label: 'Tags',     type: 'multi',  options: [{id,label, disabled?}] },
 * ]
 * A multi option with `disabled: true` (nothing to show for it) renders faded and can't be toggled.
 * state: { category: 'all', tags: Set(['...']) }
 */
import { esc } from '../lib/dom.js';
import { icons } from './icons.js';

export const renderFilters = (rows, state, className = '') => `
  <div class="filters ${className}">
    ${rows
      .map(
        (row) => `
      <p class="filters__label">${esc(row.label)}</p>
      <div class="filters__options" role="group" aria-label="${esc(row.label)}">
        ${
          row.type === 'single'
            ? [{ id: 'all', label: row.allLabel || 'All' }, ...row.options]
                .map(
                  (o) =>
                    `<button type="button" class="filter-opt" data-key="${row.key}" data-value="${esc(o.id)}" aria-pressed="${state[row.key] === o.id}">${esc(o.label)}</button>`,
                )
                .join('')
            : row.options
                .map((o) =>
                  o.disabled
                    ? `<span class="filter-opt filter-opt--tag" aria-disabled="true">${esc(o.label)}</span>`
                    : `<button type="button" class="filter-opt filter-opt--tag" data-key="${row.key}" data-value="${esc(o.id)}" aria-pressed="${state[row.key].has(o.id)}">${esc(o.label)}${icons.close}</button>`,
                )
                .join('')
        }
      </div>`,
      )
      .join('')}
  </div>`;

/** Attach click handling; calls onChange(state) after each change. */
export const bindFilters = (root, rows, state, onChange) => {
  root.querySelectorAll('button.filter-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { key, value } = btn.dataset;
      const row = rows.find((r) => r.key === key);
      if (row.type === 'single') {
        state[key] = value;
        root
          .querySelectorAll(`.filter-opt[data-key="${key}"]`)
          .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === value)));
      } else {
        const set = state[key];
        set.has(value) ? set.delete(value) : set.add(value);
        btn.setAttribute('aria-pressed', String(set.has(value)));
      }
      onChange(state);
    });
  });
};

/** True when `item[field]` passes a multi filter (empty selection = pass). */
export const matchesMulti = (values = [], selected) =>
  selected.size === 0 || values.some((v) => selected.has(v));

