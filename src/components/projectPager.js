/**
 * Previous / Next project links — shared by every project detail page
 * (default format and the archived Nabla page). Figma 24:5905: label 16 Medium · title 20 Medium.
 * Order = the Projects list order, wrapping around.
 */
import { esc, href } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { projects } from '../content/projects/index.js';
import { icons } from './icons.js';

const sibling = (p, step) => {
  const list = projects.filter((x) => x.slug);
  const i = list.findIndex((x) => x.slug === p.slug);
  if (i < 0) return null;
  const q = list[(i + step + list.length) % list.length];
  return q && q.slug !== p.slug ? q : null;
};

export const projectPager = (p, { cls = '', style = '' } = {}) => {
  const link = (q, dir) =>
    q
      ? `<a class="ppager__link ppager__link--${dir}" href="${href('project.html', { slug: q.slug })}">
          <span>${esc(tr(`project.${dir}Label`))}</span>
          <strong>${esc(t(q.title))} ${icons.arrowRight}</strong>
        </a>`
      : '<span></span>';
  return `<nav class="ppager ${cls}"${style ? ` style="${style}"` : ''} aria-label="${esc(tr('nav.projects'))}">${link(sibling(p, -1), 'prev')}${link(sibling(p, 1), 'next')}</nav>`;
};
