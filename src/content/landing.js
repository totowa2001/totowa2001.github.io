/**
 * Landing page (index.html) — depth-scroll intro → data/landing.json
 *
 * Three steps: A perspective bridging Design and Engineering → Engineer → Designer
 * (Figma "Website" 2:230 / 2:1236 / 2:1511). Scrolling one viewport moves one step.
 *
 * tileProjects – tile set name → { slug (detail page), name (display / label) }
 * steps        – per step: title (lines, fit), desc ({ en, ko } lines)
 * layout       – per step, card placements [tile, plane, x, y, size]
 *                tile: '<set>-<ratio>' · plane: 'near' | 'mid' | 'far' · x / y: card centre (fraction of the viewport) · size: 'L' | 'M' | 'S'
 *                near cards stay in the side columns; only far cards go behind the title.
 *
 * Every tile set has one image per ratio: public/assets/images/landing/tiles/<set>-<ratio>.webp
 *   '4x5' (880×1100) · '16x10' (1120×700) · '1x1' (900×900)
 */
import data from './data/landing.json';

export const tileProjects = data.tileProjects;
export const tilePath = (id) => `images/landing/tiles/${id}.webp`;
export const ratioOf = (id) => ({ '4x5': 4 / 5, '16x10': 16 / 10, '1x1': 1 })[id.split('-')[1]];
export const steps = data.steps;
export const layout = data.layout;
