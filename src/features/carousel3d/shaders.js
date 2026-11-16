/**
 * GLSL for the refraction carousel.
 *
 * cardVertex / cardFragment — draws one project card (cover-fit image with
 *   rounded corners), output in premultiplied alpha.
 * postVertex / postFragment — full-screen pass applied to the rendered ring.
 *   Toward the left/right edges it bends, stretches, blurs and splits colour
 *   (chromatic dispersion) like light passing through the rim of thick glass;
 *   the centre stays sharp but is veiled so the page title reads on top.
 */

export const cardVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cardFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uTexAspect;   // texture width / height
  uniform float uCardAspect;  // card width / height
  uniform vec2  uFocus;       // object-position (0..1)
  uniform float uRadius;      // corner radius in card-height units
  uniform vec3  uFallback;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    // cover-fit UVs honouring the focus point
    vec2 uv = vUv;
    if (uTexAspect > uCardAspect) {
      float s = uCardAspect / uTexAspect;
      uv.x = uv.x * s + (1.0 - s) * uFocus.x;
    } else {
      float s = uTexAspect / uCardAspect;
      uv.y = uv.y * s + (1.0 - s) * (1.0 - uFocus.y);
    }
    vec3 col = uHasMap > 0.5 ? texture2D(uMap, uv).rgb : uFallback;

    // rounded-rectangle mask with a 1px-ish soft edge
    vec2 p = (vUv - 0.5) * vec2(uCardAspect, 1.0);
    float d = roundedBox(p, vec2(uCardAspect, 1.0) * 0.5, uRadius);
    float a = 1.0 - smoothstep(-0.004, 0.002, d);

    gl_FragColor = vec4(col * a, a);
  }
`;

export const postVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const postFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D tScene;
  uniform vec2  uTexel;      // 1 / render-target size
  uniform float uStart;      // where (0..1 from centre) the glass rim begins
  uniform float uBend;       // how strongly samples are pulled inward (stretch)
  uniform float uBulge;      // vertical magnification at the rim
  uniform float uBlur;       // rim blur radius in pixels
  uniform float uChroma;     // chromatic split in pixels
  uniform float uVeil;       // centre veil amount (0..1)
  uniform vec3  uVeilColor;  // page background colour
  uniform float uTime;
  varying vec2 vUv;

  const int TAPS = 18;

  void main() {
    float x  = vUv.x * 2.0 - 1.0;
    float ax = abs(x);
    float sx = sign(x);

    // rim factor: 0 in the middle → 1 at the edge
    float rim = smoothstep(uStart, 1.0, ax);
    float k = rim * rim * (3.0 - 2.0 * rim);

    // lens: sample closer to the centre ⇒ content is magnified/stretched outward
    float bentX = sx * (ax - uBend * k * (0.6 + 0.4 * ax));
    float bulge = 1.0 - uBulge * k;
    float wobble = 0.004 * k * sin(vUv.y * 9.0 + uTime * 0.6);
    vec2 base = vec2(bentX * 0.5 + 0.5 + wobble, (vUv.y - 0.5) * bulge + 0.5);

    // elliptical blur (mostly horizontal) + chromatic dispersion
    vec2 radius = vec2(uBlur, uBlur * 0.45) * k * uTexel;
    vec2 split  = vec2(uChroma * k * sx, 0.0) * uTexel;
    vec4 acc = vec4(0.0);
    float wsum = 0.0;
    for (int i = 0; i < TAPS; i++) {
      float fi = float(i);
      float ang = fi * 2.39996;                 // golden angle spiral
      float r = sqrt((fi + 0.5) / float(TAPS));
      vec2 off = vec2(cos(ang), sin(ang)) * r * radius;
      float w = 1.0 - r * 0.5;
      vec4 g  = texture2D(tScene, base + off);
      float cr = texture2D(tScene, base + off + split).r;
      float cb = texture2D(tScene, base + off - split).b;
      acc += vec4(cr, g.g, cb, g.a) * w;
      wsum += w;
    }
    vec4 col = acc / wsum;

    // glassy highlight: lift the refracted colours slightly
    col.rgb += vec3(0.06) * k * col.a;

    // veil the sharp middle so the hero title stays legible
    float centre = 1.0 - smoothstep(uStart + 0.05, uStart + 0.27, ax);
    float veil = uVeil * centre;
    col.rgb = mix(col.rgb, uVeilColor * col.a, veil);

    // fade out the outermost pixels so the rim melts into the page
    float fade = 1.0 - smoothstep(0.93, 1.0, ax);
    gl_FragColor = col * fade;
  }
`;
