/**
 * Landing page (index.html) — depth-scroll intro (Figma 383:5747 / 386:11856 / 386:12473).
 *
 * Three steps: A perspective bridging Design and Engineering → Engineer → Designer
 * (titles & copy: Figma "Website" 2:230 / 2:1236 / 2:1511). Scrolling one viewport moves one step.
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
    // fit: the title lines are stretched (letter-spacing) to the widest line → a rectangular block
    title: {
      en: ['A Perspective Bridging', 'Design and Engineering.'],
      ko: ['A Perspective Bridging', 'Design and Engineering.'],
    },
    fit: true,
    desc: {
      en: ['I imagine the experience of future technology from the human side,', 'and research its reliability to be adopted in everyday life.'],
      ko: ['사람의 자리에서 미래 기술의 경험을 상상하고,', '그 기술이 일상에 자리 잡을 수 있도록 신뢰성을 연구합니다.'],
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
 *   plane: 'near' (sharp) · 'mid' · 'far' (small, pale, blurred)
 *   x / y: card centre as a fraction of the viewport · size: 'L' | 'M' | 'S'
 * Rules (Figma Website 2:230):
 *   · near cards stay in the left / right columns (x ≤ 0.18 or ≥ 0.82) so they never cover the title
 *   · mid cards sit in the side columns or above / below the title band
 *   · only far cards go behind the title, to fill the centre
 * Overlaps while scrolling between steps are resolved at runtime (DepthScroll separation pass),
 * so a new project only needs its tiles + entries here; no per-frame checking by hand.
 */
export const layout = [
  [ // Bridging — Nabla near
    ['nabla-4x5', 'near', 0.14, 0.3, 'L'], ['nabla-1x1', 'near', 0.85, 0.24, 'M'], ['nabla-16x10', 'near', 0.84, 0.76, 'M'],
    ['break-4x5', 'mid', 0.12, 0.8, 'M'], ['fita-4x5', 'mid', 0.42, 0.88, 'S'], ['naver-4x5', 'mid', 0.6, 0.1, 'S'],
    ['hyundai-16x10', 'far', 0.5, 0.42, 'M'], ['fita-1x1', 'far', 0.95, 0.5, 'S'], ['naver-1x1', 'far', 0.33, 0.58, 'S'],
  ],
  [ // Engineer — FITA & HYUNDAI near
    ['hyundai-16x10', 'near', 0.15, 0.27, 'M'], ['fita-4x5', 'near', 0.84, 0.3, 'L'], ['fita-16x10', 'near', 0.16, 0.75, 'M'], ['hyundai-1x1', 'near', 0.85, 0.78, 'S'],
    ['nabla-16x10', 'mid', 0.5, 0.9, 'S'], ['break-16x10', 'mid', 0.96, 0.55, 'S'],
    ['hyundai-4x5', 'far', 0.44, 0.4, 'M'], ['naver-16x10', 'far', 0.6, 0.6, 'S'], ['nabla-4x5', 'far', 0.3, 0.1, 'S'],
  ],
  [ // Designer — Break & NAVER near
    ['naver-4x5', 'near', 0.16, 0.32, 'L'], ['break-1x1', 'near', 0.84, 0.25, 'M'], ['break-4x5', 'near', 0.85, 0.73, 'L'], ['naver-1x1', 'near', 0.17, 0.79, 'S'],
    ['fita-4x5', 'mid', 0.5, 0.1, 'S'], ['nabla-1x1', 'mid', 0.42, 0.9, 'S'],
    ['hyundai-16x10', 'far', 0.56, 0.44, 'S'], ['naver-16x10', 'far', 0.4, 0.58, 'S'], ['break-16x10', 'far', 0.62, 0.62, 'S'],
  ],
];
