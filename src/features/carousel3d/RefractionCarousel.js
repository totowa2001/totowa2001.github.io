/**
 * RefractionCarousel
 * ------------------
 * A ring of project cards seen from inside (concave), rotating automatically.
 * The whole ring is rendered to an off-screen target and then passed through
 * a refraction shader, so cards bend, stretch, blur and split colour as they
 * travel toward the left/right edges — like looking through the rim of a
 * thick glass cylinder.
 *
 * Usage:
 *   const carousel = new RefractionCarousel(element, {
 *     items: [{ image: '/assets/…/thumb.webp', focus: [0.5, 0.5], data: anything }],
 *     onSelect: (data) => {},
 *   });
 *   carousel.destroy();
 *
 * Every visual parameter is in DEFAULTS below — tweak freely.
 */
import * as THREE from 'three';
import { cardVertex, cardFragment, postVertex, postFragment } from './shaders.js';

/** '#rrggbb' → raw (non-linearised) vec3 for the custom shaders. */
const hexToVec3 = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

export const DEFAULTS = {
  minCards: 14, // ring is filled by repeating items until this count
  cardWidth: 3, // world units (aspect 300 × 399 from the Figma sketch)
  cardHeight: 3.99,
  gap: 0.16, // space between neighbouring cards
  cameraPush: 0.55, // camera distance from ring centre, × radius (bigger = stronger curvature)
  horizontalFov: 84, // degrees, on wide screens
  narrowFov: 42, // vertical degrees on portrait / phone screens
  speed: 0.075, // auto-rotation, radians / second
  dragFactor: 0.0045, // radians per dragged pixel
  cornerRadius: 0.035, // × card height
  // refraction pass
  rimStart: 0.42,
  bend: 0.16,
  bulge: 0.22,
  blur: 38,
  chroma: 10,
  veil: 0.78,
  veilColor: '#fcfcff',
};

export class RefractionCarousel {
  constructor(container, { items = [], onSelect, ...options } = {}) {
    this.el = container;
    this.opts = { ...DEFAULTS, ...options };
    this.onSelect = onSelect;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.offset = 0;
    this.velocity = 0;
    this.dragging = false;
    this.visible = true;
    this.clock = new THREE.Clock();

    this.#initRenderer();
    this.#buildRing(items);
    this.#initPost();
    this.#bindEvents();
    this.#resize();
    this.#loop();
  }

  /* ---------- setup ---------- */

  #initRenderer() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'carousel3d__canvas';
    this.el.append(renderer.domElement);
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    // Colours stay in sRGB end-to-end (textures are not linearised), so the
    // custom shaders can blend and blur exactly what the images look like.
    this.target = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
  }

  #buildRing(items) {
    const o = this.opts;
    const list = items.length ? items : [{ image: null }];
    const count = Math.max(o.minCards, list.length);
    this.count = count;
    this.step = (Math.PI * 2) / count;
    this.radius = (o.cardWidth + o.gap) / (2 * Math.sin(this.step / 2));

    const loader = new THREE.TextureLoader();
    const textures = new Map();
    const getTexture = (src) => {
      if (!src) return null;
      if (!textures.has(src)) {
        const tex = loader.load(src, (t) => {
          // update aspect on every material using this texture
          this.cards.forEach((c) => {
            if (c.material.uniforms.uMap.value === t) {
              c.material.uniforms.uTexAspect.value = t.image.width / t.image.height;
            }
          });
        });
        tex.colorSpace = THREE.NoColorSpace;
        tex.anisotropy = 4;
        textures.set(src, tex);
      }
      return textures.get(src);
    };
    this.textures = textures;

    const geometry = new THREE.PlaneGeometry(o.cardWidth, o.cardHeight);
    this.geometry = geometry;
    this.ring = new THREE.Group();
    this.cards = [];

    for (let i = 0; i < count; i++) {
      const item = list[i % list.length];
      const tex = getTexture(item.image);
      const material = new THREE.ShaderMaterial({
        vertexShader: cardVertex,
        fragmentShader: cardFragment,
        transparent: true,
        premultipliedAlpha: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        uniforms: {
          uMap: { value: tex },
          uHasMap: { value: tex ? 1 : 0 },
          uTexAspect: { value: 0.75 },
          uCardAspect: { value: o.cardWidth / o.cardHeight },
          uFocus: { value: new THREE.Vector2(...(item.focus || [0.5, 0.5])) },
          uRadius: { value: o.cornerRadius },
          uFallback: { value: hexToVec3('#eef3f9') },
        },
      });
      material.blending = THREE.CustomBlending;
      material.blendSrc = THREE.OneFactor;
      material.blendDst = THREE.OneMinusSrcAlphaFactor;

      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { index: i, data: item.data };
      this.ring.add(mesh);
      this.cards.push(mesh);
    }
    this.scene.add(this.ring);
  }

  #initPost() {
    const o = this.opts;
    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postMaterial = new THREE.ShaderMaterial({
      vertexShader: postVertex,
      fragmentShader: postFragment,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      uniforms: {
        tScene: { value: this.target.texture },
        uTexel: { value: new THREE.Vector2(1, 1) },
        uStart: { value: o.rimStart },
        uBend: { value: o.bend },
        uBulge: { value: o.bulge },
        uBlur: { value: o.blur },
        uChroma: { value: o.chroma },
        uVeil: { value: o.veil },
        uVeilColor: { value: hexToVec3(o.veilColor) },
        uTime: { value: 0 },
      },
    });
    this.postMaterial.blending = THREE.CustomBlending;
    this.postMaterial.blendSrc = THREE.OneFactor;
    this.postMaterial.blendDst = THREE.OneMinusSrcAlphaFactor;
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMaterial));
  }

  /* ---------- layout ---------- */

  #layoutCards() {
    const r = this.radius;
    const limit = Math.PI * 0.62; // cards further round are behind the camera
    for (const card of this.cards) {
      let a = card.userData.index * this.step + this.offset;
      a = Math.atan2(Math.sin(a), Math.cos(a)); // wrap to [-π, π]
      card.visible = Math.abs(a) < limit;
      card.position.set(r * Math.sin(a), 0, -r * Math.cos(a));
      card.rotation.set(0, -a, 0); // face the ring centre
      card.renderOrder = -Math.round(Math.abs(card.position.z) * 100); // far → near
    }
  }

  #resize = () => {
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;
    if (!w || !h) return;
    const o = this.opts;
    const aspect = w / h;

    this.renderer.setSize(w, h, false);
    const pr = this.renderer.getPixelRatio();
    this.target.setSize(Math.round(w * pr), Math.round(h * pr));
    this.postMaterial.uniforms.uTexel.value.set(1 / (w * pr), 1 / (h * pr));

    // keep the horizontal field of view on wide screens, the vertical one on narrow screens
    const hf = THREE.MathUtils.degToRad(o.horizontalFov);
    let vf = 2 * Math.atan(Math.tan(hf / 2) / aspect);
    vf = THREE.MathUtils.clamp(vf, THREE.MathUtils.degToRad(34), THREE.MathUtils.degToRad(62));
    if (aspect < 1.2) vf = THREE.MathUtils.degToRad(o.narrowFov); // phones / portrait
    this.camera.fov = THREE.MathUtils.radToDeg(vf);
    this.camera.aspect = aspect;
    this.camera.position.set(0, 0, this.radius * o.cameraPush);
    this.camera.lookAt(0, 0, -this.radius);
    this.camera.updateProjectionMatrix();

    // scale blur/chroma with resolution so it looks the same on every screen
    const s = (w * pr) / 1920;
    this.postMaterial.uniforms.uBlur.value = o.blur * s;
    this.postMaterial.uniforms.uChroma.value = o.chroma * s;
  };

  /* ---------- interaction ---------- */

  #bindEvents() {
    const canvas = this.renderer.domElement;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    let startX = 0;
    let lastX = 0;
    let moved = 0;

    this.onPointerDown = (e) => {
      this.dragging = true;
      startX = lastX = e.clientX;
      moved = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    this.onPointerMove = (e) => {
      if (this.dragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        moved = Math.max(moved, Math.abs(e.clientX - startX));
        this.offset += dx * this.opts.dragFactor;
        this.velocity = dx * this.opts.dragFactor * 60;
      } else {
        canvas.style.cursor = this.#pick(e) ? 'pointer' : 'grab';
      }
    };
    this.onPointerUp = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
      if (moved < 5) {
        const hit = this.#pick(e);
        if (hit && this.onSelect) this.onSelect(hit.userData.data);
      }
    };

    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerUp);

    this.resizeObserver = new ResizeObserver(this.#resize);
    this.resizeObserver.observe(this.el);

    this.intersection = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
    });
    this.intersection.observe(this.el);
  }

  #pick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.cards.filter((c) => c.visible));
    return hits[0]?.object;
  }

  /* ---------- render loop ---------- */

  #loop = () => {
    this.raf = requestAnimationFrame(this.#loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.visible) return;

    if (!this.dragging) {
      const auto = this.reducedMotion ? 0 : this.opts.speed;
      // ease any flick velocity back to the auto-rotation speed
      this.velocity += (auto - this.velocity) * Math.min(1, dt * 2.5);
      this.offset += this.velocity * dt;
    }
    this.postMaterial.uniforms.uTime.value += dt;
    this.#layoutCards();

    const r = this.renderer;
    r.setRenderTarget(this.target);
    r.clear();
    r.render(this.scene, this.camera);
    r.setRenderTarget(null);
    r.clear();
    r.render(this.postScene, this.postCamera);
  };

  destroy() {
    cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect();
    this.intersection?.disconnect();
    const c = this.renderer.domElement;
    c.removeEventListener('pointerdown', this.onPointerDown);
    c.removeEventListener('pointermove', this.onPointerMove);
    c.removeEventListener('pointerup', this.onPointerUp);
    c.removeEventListener('pointercancel', this.onPointerUp);
    this.cards.forEach((m) => m.material.dispose());
    this.geometry.dispose();
    this.textures.forEach((t) => t.dispose());
    this.postMaterial.dispose();
    this.target.dispose();
    this.renderer.dispose();
    c.remove();
  }
}

/** True when WebGL is available (falls back to a static strip otherwise). */
export const supportsWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};
