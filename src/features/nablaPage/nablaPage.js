/**
 * Nabla project detail page — Figma "Website" 24:8765 (1920 × 29556).
 *
 * Graphics (photos, diagrams, UI renders) are image slices of the Figma frame exported
 * with the copy hidden (/assets/images/projects/nabla/page/slices). All headings and
 * descriptions are live text on top (nablaText.js, generated from the Figma text layers).
 * Everything that moves sits on top as absolutely positioned layers, placed in Figma pixels
 * and scaled with the page width through the --u unit (1 Figma px = 100cqw / 1920).
 *
 *   ✦ 371:858   YouTube embed
 *   ✦ 376:2340  timeline cards slide in from the left one by one while scrolling
 *   ✦ 371:16061 community cards appear one after another
 *   ✦ 408:19405 / 408:19403  monitors at 30 % opacity, 100 % on hover
 *   ✦ 408:19843 product cards grow & un-blur from the left, stopping on Sleipnir; then the line draws
 *   ✦ 408:19489 / 19499 / 19500  persona animations (from 3_sub_07_Nabla)
 *   ✦ 408:21508 Mix Data animation (3_sub_08_Nabla, right-hand copy hidden)
 *   ✦ 408:27187 Set Parameters animation (3_sub_09_Nabla)
 *   ✦ 408:27236 gradient-descent render (UI_06) + progress card synced to the video
 *   ✦ 408:32704 floating 3D module
 *   ✦ 371:16397 Fine-Tuning diagram, 408:19456… Three Steps cards, 408:27194 Steps of Fine-tuning —
 *     scroll-linked reveals (layers in /page/motion, cut from the same render)
 */
import { asset, href, prefersReducedMotion } from '../../lib/dom.js';
import { onScrollFrame, progress } from '../../lib/motion.js';
import { projectPager } from '../../components/projectPager.js';
import { TEXT } from './nablaText.js';
import { icons } from '../../components/icons.js';
import './nablaPage.css';

const IMG = 'images/projects/nabla/page';
const VID = 'videos/projects/nabla';
const H = 29556;
const SLICES = 14;
/* bump when the exported images change: same file names, so browsers/CDN would keep the old ones */
const V = '?v=20261223';

/* ---------- geometry (Figma px) ---------- */
const TL_CARDS = [{"id": "16310", "x": 229, "y": 4212.3}, {"id": "16317", "x": 367.1, "y": 4269.5}, {"id": "16324", "x": 506.3, "y": 4326.8}, {"id": "16345", "x": 506.3, "y": 4384.0}, {"id": "16331", "x": 644.4, "y": 4441.3}, {"id": "16352", "x": 644.4, "y": 4498.5}, {"id": "16338", "x": 783.5, "y": 4555.8}, {"id": "16380", "x": 921.7, "y": 4613.0}, {"id": "16359", "x": 783.6, "y": 4670.2}, {"id": "16366", "x": 921.7, "y": 4727.5}, {"id": "16373", "x": 922.0, "y": 4784.9}];
/* [x, y, cardIndex, d] — connector vectors 371:16294…16305 */
const TL_PATHS = [[1224, 4524.49, 6, "M0 60.5324C0 60.5324 179.815 60.5331 183.929 60.5324C268.343 60.5191 267.396 0.509009 351.138 0.509009C380.099 0.509009 446.818 0.509009 446.818 0.509009"], [1087, 4465.49, 4, "M0 0.509621C0 0.509621 319.296 0.508903 323.357 0.509543C406.684 0.522695 406.019 59.5802 488.684 59.5802C517.272 59.5802 584.016 59.5802 584.016 59.5802"], [1363, 4638.49, 7, "M0 0.509277C0 0.509277 42.2256 0.509277 70.3742 0.509277C134.38 0.509277 142.729 34.8085 207.544 34.8085C240.3 34.8085 309.17 34.8085 309.17 34.8085"], [1224, 4672.49, 8, "M0 32.9028C0 32.9028 178.912 32.9028 207.337 32.9028C271.97 32.9028 280.401 0.509086 345.851 0.509086C378.928 0.509086 447.796 0.509086 447.796 0.509086"], [1363, 4753.49, 9, "M0 0.509277C0 0.509277 56.1834 0.509277 82.9466 0.509277C143.802 0.509277 151.74 30.9975 213.365 30.9975C244.509 30.9975 308.217 30.9975 308.217 30.9975"], [1363, 4783.49, 10, "M0 30.0444C0 30.0444 56.1834 30.0444 82.9466 30.0444C143.802 30.0444 151.74 0.508961 213.365 0.508961C244.509 0.508961 308.217 0.508961 308.217 0.508961"], [945, 4324.49, 3, "M0 86.2573C0 86.2573 288.636 86.2573 374.82 86.2573C469.213 86.2573 533.702 0.509178 630.333 0.509178C720.995 0.509178 726.954 0.509178 726.954 0.509178"], [672, 4237.49, 0, "M0 0.509277C0 0.509277 562.936 0.509277 648.983 0.509277C743.225 0.509277 807.612 87.2102 904.089 87.2102C994.606 87.2102 1000.4 87.2102 1000.4 87.2102"], [807, 4294.49, 1, "M0 0.509277C0 0.509277 429.479 0.509277 515.233 0.509277C609.154 0.509277 673.321 30.0447 769.47 30.0447C859.679 30.0447 865.104 30.0447 865.104 30.0447"], [1085, 4524.49, 5, "M0 0.509277L497.105 0.509277"], [948, 4324.49, 2, "M0 29.0918C0 29.0918 286.818 29.0918 372.531 29.0918C466.408 29.0918 530.545 0.509083 626.649 0.509083C716.815 0.509083 722.19 0.509083 722.19 0.509083"]];

const COMMUNITY = [
  // [x, y, w, h] incl. 1px bleed — order = appearance order
  [295.3, 5840.5, 593.1, 593.1],
  [901.2, 5840.5, 290.2, 290.2],
  [1202.3, 5840.5, 290.2, 290.2],
  [1507.1, 5840.5, 290.2, 290.2],
  [901.2, 6143.4, 290.2, 290.2],
  [1204.2, 6143.4, 290.2, 290.2],
  [296, 6446.4, 290.2, 290.2],
  [598.3, 6446.4, 290.2, 290.2],
  [901.2, 6446.4, 593.1, 290.2],
  [1507.1, 6446.4, 290.2, 290.2],
];

/* Sleipnir row (frame 408:19826 at 236,13710 · 1620×463) — positions relative to the frame */
const ROW = { x: 236, y: 13710, w: 1620, h: 463 };
const PRODUCTS = [
  // id, x, y, w, h, img {x,y,w,h}, price {x, text}
  ['19832', 73.15, 91.93, 205.23, 291.84, [0, 28.1, 205.18, 205.18], [77.6, '$899']],
  ['19831', 287.25, 92.37, 205.18, 291.39, [0, 19.63, 205.18, 218.56], [73.2, '$1,199']],
  ['19830', 501.51, 91.93, 205.9, 291.84, [0.72, 27.21, 205.18, 205.18], [77.4, '$499']],
  ['19828', 1005, 92.37, 205.18, 291.39, [0, 16.95, 204.84, 226.06], [76.7, '$799']],
  ['19829', 1219.03, 92.37, 205.18, 291.39, [2.68, 19.63, 202.5, 223.02], [70.5, '$1,499']],
  ['19827', 1432.67, 91.93, 205.56, 291.84, [0, 24.53, 204.88, 223.34], [70.5, '$1,599']],
];
const WAVE = 3; // the first three cards light up before Sleipnir

/* Scroll micro-interactions — [key, x, y, w, h] in Figma px (crops in /page/motion) */
const FT = {
  cols: [[257, 7478], [807, 7478], [1355, 7478]].map(([x, y], i) => [`ft-col${i + 1}`, x, y, 400, 448]),
  dots: ['ft-dots', 440, 7926, 1135, 76],
  core: ['ft-core', 816, 7996, 384, 372],
  pre: ['ft-pre', 395, 8015, 431, 330],
  bullets: [['ft-b1', 1235, 8080, 310, 40], ['ft-b2', 1245, 8150, 294, 40], ['ft-b3', 1235, 8220, 295, 40]],
};
const STEPS3 = [['st-card1', 248, 11521, 516, 630], ['st-card2', 768, 11491, 516, 630], ['st-card3', 1286, 11461, 516, 630]];
const FS_X = [340, 644, 947, 1251, 1555];
const FS_W = [296, 295, 296, 296, 203];
const FS_LINE = ['fs-line', 322, 17464, 1448, 7];

const SECTIONS = [
  ['overview', 'Overview', 0],
  ['process', 'Process', 2540],
  ['background', 'Background', 3789],
  ['scenario', 'Scenario', 11013],
  ['platform', 'Platform', 15873],
  ['appendix', 'Appendix', 27078],
];

/* ---------- helpers ---------- */
const box = (x, y, w, h) => `--x:${x};--y:${y};--w:${w};--h:${h}`;
const img = (src, cls, [x, y, w, h], extra = '', alt = '') =>
  `<img class="nb-abs ${cls}" style="${box(x, y, w, h)}" src="${asset(src)}" alt="${alt}" loading="lazy" decoding="async" ${extra} />`;
const video = (src, cls, [x, y, w, h], extra = '') =>
  `<video class="nb-abs ${cls}" style="${box(x, y, w, h)}" src="${asset(src)}" muted playsinline preload="none" ${extra}></video>`;

const ASTERISK = `<svg viewBox="0 0 26 26" aria-hidden="true"><path fill="#495AEE" d="M20.3757 24.9519C19.3046 25.7511 17.7801 25.4715 17.0623 24.3442L14.0216 19.5689C13.4168 18.6191 13.6219 17.3665 14.4981 16.6593C15.4939 15.8555 16.962 16.0618 17.6977 17.1089L20.9499 21.7375C21.665 22.7552 21.4407 24.1572 20.4438 24.901L20.3757 24.9519ZM1.67449 12.7082C0.472248 12.3686 -0.238594 11.1309 0.0739248 9.9213L0.0957108 9.83698C0.426031 8.55852 1.76312 7.8206 3.02088 8.22263L8.04335 9.82802C9.19742 10.1969 9.85283 11.4127 9.52663 12.5796C9.19112 13.7798 7.94471 14.4793 6.74543 14.1406L1.67449 12.7082ZM4.99193 24.9094C4.01097 24.1646 3.77593 22.7671 4.47867 21.7556L7.69866 17.1208C8.42935 16.069 9.89914 15.8585 10.8957 16.6629C11.7693 17.3681 11.9739 18.617 11.3708 19.564L8.33818 24.3267C7.61631 25.4604 6.06235 25.7221 4.99193 24.9094ZM10.4216 2.32573C10.3966 1.04871 11.425 0 12.7022 0C13.9737 0 14.9997 1.03951 14.9831 2.31084L14.909 7.97947C14.8934 9.17686 13.9182 10.1393 12.7208 10.1393C11.5288 10.1393 10.5561 9.18546 10.5327 7.99376L10.4216 2.32573ZM15.8883 12.5485C15.5834 11.3937 16.2353 10.2022 17.3722 9.83623L22.3962 8.21897C23.6433 7.81751 24.9732 8.53811 25.3179 9.80209L25.3434 9.89574C25.6757 11.1142 24.9627 12.3725 23.7467 12.7135L18.6674 14.1383C17.4597 14.477 16.2085 13.7613 15.8883 12.5485Z"/></svg>`;

/* ---------- render ---------- */
const slices = () =>
  Array.from({ length: SLICES }, (_, i) => {
    const n = String(i).padStart(2, '0');
    return `<img class="nb-slice" src="${asset(`${IMG}/slices/slice-${n}.webp`)}${V}" alt="" width="2129" height="${i === SLICES - 1 ? 1568 : 2400}" ${i > 1 ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" />`;
  }).join('');

const timeline = () => `
  <div class="nb-tl" data-tl>
    <svg class="nb-abs nb-tl__lines" style="${box(236, 4190, 1620, 664)}" viewBox="236 4190 1620 664" aria-hidden="true">
      ${TL_PATHS.map(([x, y, c, d]) => `<path d="${d}" transform="translate(${x} ${y})" pathLength="1" data-card="${c}" />`).join('')}
    </svg>
    ${TL_CARDS.map((c, i) => img(`${IMG}/timeline/tl-${c.id}.webp`, 'nb-tl__card', [c.x, c.y, 443, 63.5], `data-i="${i}"`)).join('')}
  </div>`;

const community = () => `
  <div class="nb-comm" data-comm>
    ${COMMUNITY.map((b, i) => img(`${IMG}/community/comm-${i}.webp${V}`, 'nb-comm__card', b, `data-i="${i}"`)).join('')}
  </div>`;

const products = () => `
  <div class="nb-abs nb-row" style="${box(ROW.x, ROW.y, ROW.w, ROW.h)}" data-row>
    <img class="nb-rel nb-row__edge" style="${box(-2, 88, 72, 266)}" src="${asset(`${IMG}/platform/sleipnir-edge.webp`)}" alt="" loading="lazy" />
    ${PRODUCTS.map(
      ([id, x, y, w, h, [ix, iy, iw, ih], [px, price]], i) => `
      <div class="nb-rel nb-prod" style="${box(x, y, w, h)};--ix:${ix};--iy:${iy};--iw:${iw};--ih:${ih};--px:${px}" ${i < WAVE ? `data-wave="${i}"` : ''}>
        <span class="nb-prod__card"></span>
        <span class="nb-prod__glow"></span>
        <img class="nb-prod__img" src="${asset(`${IMG}/platform/robot-${id}.webp`)}" alt="" loading="lazy" />
        <span class="nb-prod__price">${price}</span>
      </div>`,
    ).join('')}
    <img class="nb-rel nb-row__main" style="${box(685, 28, 343.5, 416)}" src="${asset(`${IMG}/platform/sleipnir-main.webp`)}" alt="Sleipnir" loading="lazy" data-main />
  </div>
  <svg class="nb-abs nb-row__line" style="${box(1084, 14123, 16, 348)}" viewBox="0 0 16 348" aria-hidden="true" data-line>
    <defs><linearGradient id="nbLine" x1="8" y1="0" x2="8" y2="340" gradientUnits="userSpaceOnUse"><stop offset=".1875" stop-color="#BFC6E3" stop-opacity=".5"/><stop offset="1" stop-color="#495AEE"/></linearGradient></defs>
    <path fill="url(#nbLine)" d="M8 0H6.5V340H8H9.5V0H8ZM0 340C0 344.418 3.58172 348 8 348C12.4183 348 16 344.418 16 340C16 335.582 12.4183 332 8 332C3.58172 332 0 335.582 0 340Z"/>
  </svg>`;

const progressCard = () => `
  <div class="nb-abs nb-prog" style="${box(690, 23330, 712.5, 221.8)}" data-prog aria-live="off">
    <span class="nb-prog__track"><span class="nb-prog__bar" data-bar></span></span>
    <span class="nb-prog__icon">${ASTERISK}</span>
    <strong class="nb-prog__title" data-title>Training in progress</strong>
    <span class="nb-prog__sub" data-sub>Epoch 28 / 40 · Estimated time 4 mins left</span>
    <span class="nb-prog__pct"><b data-pct>68</b> <i>%</i></span>
    <span class="nb-prog__stat" style="--sx:69"><em>Validation Loss</em><span data-val>0.1183</span></span>
    <span class="nb-prog__stat" style="--sx:299.9"><em>Training Loss</em><span data-train>0.0921</span></span>
    <span class="nb-prog__stat" style="--sx:525.2"><em>Best Checkpoint</em><span data-best>Epoch 27</span></span>
  </div>`;

const mi = ([key, x, y, w, h], cls, extra = '') =>
  `<img class="nb-abs ${cls}" style="${box(x, y, w, h)}" src="${asset(`${IMG}/motion/${key}.webp`)}${V}" alt="" loading="lazy" decoding="async" ${extra} />`;

const motionLayers = () => `
  <div class="nb-ft" data-ft>
    ${FT.cols.map((c, i) => mi(c, 'nb-ft__col nb-pop', `data-i="${i}"`)).join('')}
    ${mi(FT.dots, 'nb-ft__dots', 'data-dots')}
    ${mi(FT.pre, 'nb-ft__pre nb-slide', 'data-pre')}
    <div class="nb-abs nb-ft__core nb-pop" style="${box(...FT.core.slice(1))}" data-core>
      <img src="${asset(`${IMG}/motion/${FT.core[0]}.webp`)}${V}" alt="" loading="lazy" decoding="async" />
    </div>
    ${FT.bullets.map((b, i) => mi(b, 'nb-ft__b nb-slide', `data-i="${i}"`)).join('')}
  </div>
  <div class="nb-st" data-st>
    ${STEPS3.map(
      ([key, x, y, w, h], i) => `
      <div class="nb-abs nb-st__card" style="${box(x, y, w, h)}" data-i="${i}">
        <img class="nb-rise" src="${asset(`${IMG}/motion/${key}.webp`)}${V}" alt="" loading="lazy" decoding="async" />
      </div>`,
    ).join('')}
  </div>
  <div class="nb-fs" data-fs>
    ${mi(FS_LINE, 'nb-fs__line', 'data-line')}
    ${FS_X.map((x, i) => mi([`fs-n${i + 1}`, x, 17418, FS_W[i], 46], 'nb-fs__n nb-rise', `data-i="${i}"`) + mi([`fs-t${i + 1}`, x, 17478, FS_W[i], 84], 'nb-fs__t nb-fade', `data-i="${i}"`)).join('')}
  </div>`;

/* ---------- live text (nablaText.js) ---------- */
const FAM = { G: 'var(--f-display)', P: 'var(--f-text)', B: "'Bricolage Grotesque', var(--f-display)" };
const escText = (v) => String(v).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const font = ([, fam, wt, size, lh, ls, col, ul]) =>
  `font-family:${FAM[fam]};font-weight:${wt};font-size:calc(${size} * var(--u));line-height:${lh || 'normal'};letter-spacing:${ls}em;color:${col}${ul ? ';text-decoration:underline' : ''}`;
/* Header (title, summary/description, hashtags, links, Info) comes from data/projects/nabla.json,
   so it can be edited in the admin. These Figma text layers are replaced by headerHtml(). */
const isHeaderText = ([x, y]) => (y === 170 && x < 520) || (y >= 1226 && y <= 1334);
const textLayer = () =>
  TEXT.filter((e) => !isHeaderText(e)).map(([x, y, w, h, [al, ar, va], tag, segs, grad, op]) => {
    const wrap = ar === 'H';
    const box = ar === 'N'; // fixed box: width & height from Figma, text pinned by its vertical alignment
    const left = wrap || box || al === 'L' ? x : al === 'C' ? x + w / 2 : x + w;
    const cls = `nb-t nb-t--${al}${wrap ? ' nb-t--wrap' : ''}${box ? ` nb-t--box nb-t--v${va}` : ''}${grad ? ' nb-t--grad' : ''}`;
    const g = grad ? `;--g:linear-gradient(90deg, ${grad.map(([c, p]) => `${c} ${p}%`).join(', ')})` : '';
    const body = segs.length === 1 ? escText(segs[0][0]) : segs.map((sg) => `<span style="${font(sg)}">${escText(sg[0])}</span>`).join('');
    return `<${tag} class="${cls}" style="--x:${left};--y:${y};--w:${w};--h:${h};${font(segs[0])}${g}${op ? `;opacity:${op}` : ''}">${body}</${tag}>`;
  }).join('');

const tx = (v) => (v && typeof v === 'object' ? v.en || '' : v || '');
const LEAD = ['', 'P', 400, 18, 1.1, -0.02, '#000000'];
const TAG = ['', 'G', 400, 14, 1.25, -0.025, '#21233a73'];
const LABEL = ['', 'P', 400, 16, 1.1, -0.025, '#00000059'];
const VALUE = ['', 'P', 300, 16, 1.1, -0.025, '#000000bf'];
const LINK_ICONS = [
  ['youtube', 'YouTube', 'youtube.svg', 38],
  ['github', 'GitHub', null, 28],
  ['behance', 'Behance', 'behance.png', 28],
  ['reddot', 'Red Dot', 'reddot.svg', 28],
];
const headerHtml = (p) => {
  const intro = String(tx(p.intro)).split('\n');
  const summary = p.summary ? tx(p.summary) : intro[0] || '';
  const description = p.description ? tx(p.description) : intro.slice(1).join('\n');
  const i = p.info || {};
  const role = (Array.isArray(i.role) ? i.role : i.role ? [i.role] : []).map((r) => (Array.isArray(r) ? r.filter(Boolean).map(tx).join(' ') : tx(r)));
  const events = (Array.isArray(i.events) ? i.events : i.events ? [i.events] : []).map(tx);
  const rows = [['Info', [tx(i.info)]], ['Role', role], ['Period', [tx(i.period)]], ['Events', events]].filter(([, v]) => v.filter(Boolean).length);
  const links = [
    ...LINK_ICONS.filter(([k]) => p.links?.[k] && p.links[k] !== '#').map(([k, label, file, size]) => ({ url: p.links[k], label, size, icon: file ? `<img src="${asset(`images/common/social/${file}`)}" alt="" />` : icons.github })),
    ...(p.links?.external || []).filter((x) => x?.url).map((x) => ({ url: x.url, label: tx(x.label) || 'Link', size: 28, icon: `<img src="${asset('images/common/social/website.png')}" alt="" />` })),
  ];
  return `
    <div class="nb-head nb-head--title" style="--x:246;--y:170">
      <h1 class="nb-head__title" style="${font(['', 'B', 500, 72, 1.1, -0.05, '#1e2e44'])}">${escText(tx(p.title))}</h1>
      ${p.year ? `<p class="nb-head__year" style="${font(['', 'P', 400, 26, 1.1, -0.025, '#1e2e44'])}">(${escText(p.year)})</p>` : ''}
    </div>
    <div class="nb-head nb-head--lead" style="--x:246;--y:1226;--w:864">
      ${summary ? `<p style="${font(LEAD)}">${escText(summary)}</p>` : ''}
      ${description ? `<p class="nb-head__desc" style="${font(LEAD)}">${escText(description)}</p>` : ''}
      ${p.keywords?.length ? `<ul class="nb-head__tags">${p.keywords.map((k) => `<li style="${font(TAG)}">${escText(k)}</li>`).join('')}</ul>` : ''}
      ${links.length ? `<ul class="nb-head__links">${links.map((l) => `<li><a class="nb-link" style="--s:${l.size}" href="${escText(l.url)}" target="_blank" rel="noopener" aria-label="${escText(l.label)}" title="${escText(l.label)}">${l.icon}</a></li>`).join('')}</ul>` : ''}
    </div>
    <dl class="nb-head nb-head--info" style="--x:1479;--y:1226;--w:377">
      ${rows.map(([k, v]) => `<dt style="${font(LABEL)}">${k}</dt><dd style="${font(VALUE)}">${v.filter(Boolean).map(escText).join('<br />')}</dd>`).join('')}
    </dl>`;
};

const toc = () => `
  <nav class="nb-toc" aria-label="Sections">
    <div class="nb-toc__inner">
      <a class="nb-toc__title" href="#nb-overview">Nabla</a>
      <ul>${SECTIONS.map(([id, label]) => `<li><a href="#nb-${id}" data-toc="${id}">${label}</a></li>`).join('')}</ul>
    </div>
  </nav>`;

export const renderNabla = (project = {}) => `
  <article class="nb" aria-label="Nabla — Fine-Tuning System for Personalized Physical AI">
    <div class="nb-canvas">
      <div class="nb-slices">${slices()}</div>
      <div class="nb-text">${textLayer()}${headerHtml(project)}</div>
      ${SECTIONS.map(([id, label, y]) => `<span class="nb-anchor" id="nb-${id}" style="--y:${Math.max(0, y - 40)}" aria-label="${label}"></span>`).join('')}
      ${toc()}

      <img class="nb-abs nb-hero" style="${box(236, 278, 1620, 911)};view-transition-name:proj-nabla;view-transition-class:proj" src="${asset(project.hero || 'images/projects/nabla/hero-detail.webp')}" alt="" fetchpriority="high" decoding="async" />

      <div class="nb-abs nb-yt" style="${box(236, 1552, 1620, 911.25)}">
        <iframe src="https://www.youtube-nocookie.com/embed/IeIf773SQT4?rel=0" title="Nabla — project film" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
      </div>

      ${timeline()}
      ${community()}
      ${motionLayers()}

      ${img(`${IMG}/platform/monitor-19405.webp${V}`, 'nb-dim', [157, 8830, 845.5, 801.5], 'tabindex="0"', 'As is — command-line fine-tuning')}
      ${img(`${IMG}/platform/monitor-19403.webp${V}`, 'nb-dim', [1038, 8830, 818, 801.5], 'tabindex="0"', 'To be — GUI-based desktop app')}

      ${products()}

      ${img(`${IMG}/platform/persona-1.webp`, 'nb-mult', [236, 14737.52, 537.45, 552.66], '', 'Élodie’s Sleipnir')}
      ${img(`${IMG}/platform/persona-2.webp`, 'nb-mult', [731, 14745.12, 622.67, 552.4], '', 'Maart’s Sleipnir')}
      ${img(`${IMG}/platform/persona-3.webp`, 'nb-mult', [1254, 14745.12, 602.09, 552.66], '', 'Inès’s Sleipnir')}

      ${video(`${VID}/mix-data.mp4`, 'nb-vid', [236, 19115, 1684, 985], 'loop data-autoplay')}
      ${video(`${VID}/set-params.mp4`, 'nb-vid nb-mult', [236, 20597, 1620, 1559], 'loop data-autoplay')}
      ${video(`${VID}/gradient-descent.mp4`, 'nb-vid', [236, 22539, 1620, 1073], `poster="${asset(`${IMG}/platform/gradient-descent-poster.jpg`)}" data-gd`)}
      ${progressCard()}

      ${img(`${IMG}/platform/flower.webp`, 'nb-float', [1084, 24190, 535, 455], '', 'Mixed Sleipnir module')}

      ${projectPager({ slug: 'nabla' }, { cls: 'nb-abs nb-ppager', style: box(74, 29375, 1772, 60) })}
    </div>
  </article>`;

/* ---------- behaviour ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function bindTimeline(root) {
  const wrap = root.querySelector('[data-tl]');
  const cards = [...wrap.querySelectorAll('.nb-tl__card')];
  const paths = [...wrap.querySelectorAll('path')];
  const anchor = cards[0];
  return () => {
    // first card enters when the block is ~80 % down the viewport, the last by ~35 %
    const p = progress(anchor, 0.82, 0.3);
    const shown = Math.round(p * cards.length);
    cards.forEach((c, i) => c.classList.toggle('is-on', i < shown));
    paths.forEach((el) => el.classList.toggle('is-on', +el.dataset.card < shown));
  };
}

function bindCommunity(root) {
  const cards = [...root.querySelectorAll('.nb-comm__card')];
  const anchor = cards[0];
  return () => {
    const p = progress(anchor, 0.85, 0.2);
    const shown = Math.round(p * cards.length);
    cards.forEach((c, i) => c.classList.toggle('is-on', i < shown));
  };
}

function bindProducts(root) {
  const row = root.querySelector('[data-row]');
  const wave = [...row.querySelectorAll('[data-wave]')];
  const main = row.querySelector('[data-main]');
  const line = root.querySelector('[data-line]');
  return () => {
    const p = progress(row, 0.8, 0.22);
    const h = clamp(p / 0.82) * WAVE; // 0 … 3 : the highlight travels left → right, then rests on Sleipnir
    wave.forEach((el, i) => {
      const a = clamp(1 - Math.abs(h - i));
      el.style.setProperty('--a', a.toFixed(3));
    });
    main.style.setProperty('--a', clamp(h - (WAVE - 1)).toFixed(3));
    line.style.setProperty('--draw', clamp((p - 0.8) / 0.2).toFixed(3));
  };
}

/* 371:16397 — limitations pop in one by one, the dotted lines run down into Fine-Tuning, then the rest follows. */
function bindFineTuning(root) {
  const wrap = root.querySelector('[data-ft]');
  const cols = [...wrap.querySelectorAll('.nb-ft__col')];
  const dots = wrap.querySelector('[data-dots]');
  const core = wrap.querySelector('[data-core]');
  const pre = wrap.querySelector('[data-pre]');
  const bullets = [...wrap.querySelectorAll('.nb-ft__b')];
  return () => {
    const p = progress(cols[0], 0.85, 0.05);
    cols.forEach((c, i) => c.classList.toggle('is-on', p > 0.04 + i * 0.1));
    dots.style.setProperty('--draw', clamp((p - 0.32) / 0.2).toFixed(3));
    core.classList.toggle('is-on', p > 0.5);
    pre.classList.toggle('is-on', p > 0.6);
    bullets.forEach((b, i) => b.classList.toggle('is-on', p > 0.66 + i * 0.08));
  };
}

/* 408:19456 / 19427 / 19443 — cards rise in order, then drift at slightly different speeds (parallax). */
function bindThreeSteps(root) {
  const cards = [...root.querySelectorAll('.nb-st__card')];
  const DRIFT = [26, 52, 78]; // Figma px of travel across the viewport
  return () => {
    // starts once the cards are well into view; the 3rd card lands when the row is about a third from the top
    const p = progress(cards[0], 0.78, 0.12);
    const vh = window.innerHeight;
    cards.forEach((c, i) => {
      c.classList.toggle('is-on', p > 0.12 + i * 0.3);
      const r = c.getBoundingClientRect();
      const k = clamp((r.top + r.height / 2) / vh, -0.5, 1.5) - 0.5; // −1…1 around the viewport centre
      c.style.setProperty('--py', (k * DRIFT[i]).toFixed(1));
    });
  };
}

/* 408:27194 — the timeline draws left → right and each step appears as the line reaches it. */
function bindFtSteps(root) {
  const wrap = root.querySelector('[data-fs]');
  const line = wrap.querySelector('[data-line]');
  const nums = [...wrap.querySelectorAll('.nb-fs__n')];
  const texts = [...wrap.querySelectorAll('.nb-fs__t')];
  const [, lx, , lw] = FS_LINE;
  return () => {
    const draw = clamp(progress(line, 0.85, 0.4));
    line.style.setProperty('--draw', draw.toFixed(3));
    FS_X.forEach((x, i) => {
      const on = draw > (x - lx) / lw + 0.02;
      nums[i].classList.toggle('is-on', on);
      texts[i].classList.toggle('is-on', on);
    });
  };
}

function bindToc(root) {
  const links = [...root.querySelectorAll('[data-toc]')];
  const canvas = root.querySelector('.nb-canvas');
  return () => {
    const r = canvas.getBoundingClientRect();
    const y = ((window.innerHeight * 0.4 - r.top) / r.width) * 1920;
    let cur = SECTIONS[0][0];
    SECTIONS.forEach(([id, , top]) => {
      if (y >= top - 60) cur = id;
    });
    links.forEach((a) => a.setAttribute('aria-current', String(a.dataset.toc === cur)));
  };
}

/* Videos play only while visible. */
function bindVideos(root) {
  const vids = [...root.querySelectorAll('video[data-autoplay], video[data-gd]')];
  if (!('IntersectionObserver' in window)) return () => {};
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target: v, isIntersecting }) => {
        if (isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {});
        } else v.pause();
      }),
    { rootMargin: '10% 0px' },
  );
  vids.forEach((v) => io.observe(v));
  return () => io.disconnect();
}

/* Progress card follows the gradient-descent render frame by frame. */
function bindGradient(root) {
  const v = root.querySelector('video[data-gd]');
  const card = root.querySelector('[data-prog]');
  const q = (s) => card.querySelector(s);
  const el = { bar: q('[data-bar]'), pct: q('[data-pct]'), sub: q('[data-sub]'), title: q('[data-title]'), val: q('[data-val]'), train: q('[data-train]'), best: q('[data-best]') };
  const EPOCHS = 40;
  const MINUTES = 12.5;
  let raf = 0;
  let hold = 0;

  const draw = (p) => {
    const pct = Math.max(1, Math.round(p * 100));
    const epoch = Math.max(1, Math.ceil(p * EPOCHS));
    const left = Math.ceil((1 - p) * MINUTES);
    const train = 0.0382 + (0.62 - 0.0382) * Math.exp(-3.5 * p);
    const val = 0.049 + (0.66 - 0.049) * Math.exp(-3.2 * p);
    const done = p >= 0.999;
    el.bar.style.width = `${pct}%`;
    el.pct.textContent = pct;
    el.title.textContent = done ? 'Training complete' : 'Training in progress';
    el.sub.textContent = done
      ? `Epoch ${EPOCHS} / ${EPOCHS} · Best module saved`
      : `Epoch ${epoch} / ${EPOCHS} · Estimated time ${left} min${left === 1 ? '' : 's'} left`;
    el.val.textContent = val.toFixed(4);
    el.train.textContent = train.toFixed(4);
    el.best.textContent = `Epoch ${Math.max(1, done ? EPOCHS - 1 : epoch - 1)}`;
  };

  const tick = () => {
    if (v.duration) draw(clamp(v.currentTime / v.duration));
    raf = requestAnimationFrame(tick);
  };
  const onPlay = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  };
  const onPause = () => cancelAnimationFrame(raf);
  const onEnded = () => {
    draw(1);
    hold = setTimeout(() => {
      v.currentTime = 0;
      v.play().catch(() => {});
    }, 1800);
  };
  v.addEventListener('play', onPlay);
  v.addEventListener('pause', onPause);
  v.addEventListener('ended', onEnded);
  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(hold);
    v.removeEventListener('play', onPlay);
    v.removeEventListener('pause', onPause);
    v.removeEventListener('ended', onEnded);
  };
}

export function mountNabla(main) {
  const root = main.querySelector('.nb');
  if (!root) return undefined;
  const reduced = prefersReducedMotion();
  const offs = [bindVideos(root), bindGradient(root)];

  if (reduced) {
    root.classList.add('nb--static');
  } else {
    root.classList.add('nb--motion');
    const steps = [bindTimeline(root), bindCommunity(root), bindProducts(root), bindFineTuning(root), bindThreeSteps(root), bindFtSteps(root)];
    offs.push(onScrollFrame(() => steps.forEach((f) => f())));
  }
  offs.push(onScrollFrame(bindToc(root)));
  return () => offs.forEach((off) => off && off());
}
