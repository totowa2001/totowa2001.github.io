/**
 * Landing page (index.html) — depth-scroll intro (Figma 383:5747 / 386:11856 / 386:12473).
 *
 * Three steps: Bridging → Engineer → Designer. Scrolling one viewport moves one step.
 * Each step's "near" cards wait small and blurred in the back during the previous step
 * and grow toward the viewer as its title arrives.
 */

/** Project behind each tile set → its detail page slug and display name. */
export const tileProjects = {
  nabla: { slug: 'nabla', name: 'Nabla' },
  break: { slug: 'break', name: 'Break' },
  naver: { slug: 'naver-store-visionos', name: 'NAVER Store in Vision OS' },
  fita: { slug: 'fita', name: 'FITA' },
  hyundai: { slug: 'genai-automotive', name: 'GenAI for Automotive Design' },
};

/**
 * Every project has one tile per ratio (Figma section "Tiles", 384:590), stored as
 *   public/assets/images/landing/tiles/<project>-<ratio>.webp
 * ratio: '4x5' (880×1100) · '16x10' (1120×700) · '1x1' (900×900)
 */
export const tilePath = (id) => `images/landing/tiles/${id}.webp`;
export const ratioOf = (id) => ({ '4x5': 4 / 5, '16x10': 16 / 10, '1x1': 1 })[id.split('-')[1]];

export const steps = [
  {
    title: { en: ['Bridging Design', 'and Engineering'], ko: ['Bridging Design', 'and Engineering'] },
    desc: {
      en: ['Imagine the experience of future technology from the human side,', 'and research the machine side to make it real.'],
      ko: ['사람의 자리에서 미래 기술의 경험을 상상하고,', '기계의 자리에서 그것을 현실로 만들 방법을 연구합니다.'],
    },
  },
  {
    title: { en: ['As an Engineer'], ko: ['As an Engineer'] },
    desc: {
      en: ['Teach machines to see, understand and reproduce the world,', 'and lead to working products and systems.'],
      ko: ['기계가 세상을 보고, 이해하고, 재현하게 만들고,', '그것을 실제로 작동하는 제품과 시스템으로 이어갑니다.'],
    },
  },
  {
    title: { en: ['As a Designer'], ko: ['As a Designer'] },
    desc: {
      en: ['Design experiences for next-generation technologies', 'and interfaces across digital media.'],
      ko: ['차세대 기술을 위한 경험과,', '여러 디지털 매체를 넘나드는 인터페이스를 디자인합니다.'],
    },
  },
];

/**
 * Card placement per step — where each card sits when that step's title is centred.
 *   [tile, plane, x, y, size]
 *   plane: 'near' (sharp, can cover the title) · 'mid' · 'far' (small, pale, blurred)
 *   x / y: card centre as a fraction of the viewport · size: 'L' | 'M' | 'S'
 * Rule of thumb: near cards take different cells of a 3×3 grid, at most one overlaps the title.
 */
export const layout = [
  [ // Bridging — Nabla near
    ['nabla-4x5', 'near', 0.2, 0.3, 'L'], ['nabla-1x1', 'near', 0.63, 0.21, 'M'], ['nabla-16x10', 'near', 0.75, 0.75, 'L'],
    ['break-4x5', 'mid', 0.87, 0.38, 'M'], ['fita-4x5', 'mid', 0.33, 0.79, 'M'], ['naver-4x5', 'mid', 0.09, 0.67, 'S'],
    ['hyundai-16x10', 'far', 0.47, 0.1, 'M'], ['fita-1x1', 'far', 0.95, 0.6, 'S'], ['naver-1x1', 'far', 0.31, 0.5, 'S'],
  ],
  [ // Engineer — FITA & HYUNDAI near
    ['hyundai-16x10', 'near', 0.19, 0.24, 'M'], ['fita-4x5', 'near', 0.81, 0.29, 'L'], ['fita-16x10', 'near', 0.25, 0.74, 'M'], ['hyundai-1x1', 'near', 0.66, 0.68, 'S'],
    ['nabla-16x10', 'mid', 0.51, 0.88, 'S'], ['break-16x10', 'mid', 0.93, 0.72, 'S'],
    ['hyundai-4x5', 'far', 0.42, 0.14, 'M'], ['naver-16x10', 'far', 0.07, 0.47, 'S'], ['nabla-4x5', 'far', 0.6, 0.4, 'S'],
  ],
  [ // Designer — Break & NAVER near
    ['naver-4x5', 'near', 0.26, 0.26, 'L'], ['break-1x1', 'near', 0.77, 0.21, 'M'], ['break-4x5', 'near', 0.8, 0.71, 'L'], ['naver-1x1', 'near', 0.37, 0.75, 'S'],
    ['fita-4x5', 'mid', 0.09, 0.63, 'S'], ['nabla-1x1', 'mid', 0.56, 0.11, 'S'],
    ['hyundai-16x10', 'far', 0.93, 0.45, 'S'], ['naver-16x10', 'far', 0.53, 0.89, 'S'], ['break-16x10', 'far', 0.45, 0.42, 'S'],
  ],
];
