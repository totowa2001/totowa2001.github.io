/**
 * Image intake: ratio + resolution check, crop to the required ratio (drag to move, slider to zoom),
 * resize, re-encode to WebP. Re-encoding through a canvas also drops EXIF (GPS, camera data).
 */
const loadImage = (file) =>
  new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => res({ img, url });
    img.onerror = () => rej(new Error('이미지를 열 수 없어요.'));
    img.src = url;
  });

const toWebp = (canvas, q = 0.85) => new Promise((res) => canvas.toBlob((b) => res(b), 'image/webp', q));

/**
 * Opens the crop dialog. spec: { ratio, w, h, label }.
 * Resolves { blob, bytes, url, w, h, kb, warnings[] } or null when cancelled.
 */
export const pickImage = (spec) =>
  new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      try {
        const { img } = await loadImage(file);
        resolve(await cropDialog(img, spec));
      } catch (e) {
        alert(e.message);
        resolve(null);
      }
    };
    input.click();
  });

const cropDialog = (img, spec) =>
  new Promise((resolve) => {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const srcRatio = iw / ih;
    const off = Math.abs(srcRatio - spec.ratio) / spec.ratio;
    const ratioOk = off <= 0.01;

    // crop window in source pixels (largest window of the target ratio), then zoom / pan
    const base = srcRatio > spec.ratio ? { w: ih * spec.ratio, h: ih } : { w: iw, h: iw / spec.ratio };
    let zoom = 1;
    let cx = iw / 2;
    let cy = ih / 2;

    const VIEW_W = spec.ratio > 1 ? 560 : 360;
    const VIEW_H = Math.round(VIEW_W / spec.ratio);
    const dlg = document.createElement('div');
    dlg.className = 'ad-modal';
    dlg.innerHTML = `
      <div class="ad-modal__box" role="dialog" aria-modal="true" aria-label="이미지 자르기">
        <h3>이미지 맞추기 · ${spec.label}</h3>
        <p class="ad-note ${ratioOk ? 'is-ok' : 'is-warn'}">
          원본 ${iw}×${ih} (비율 ${srcRatio.toFixed(3)}) ·
          ${ratioOk ? `비율이 ${spec.label}에 맞아요.` : `비율이 ${spec.label}(${spec.ratio.toFixed(3)})와 ${(off * 100).toFixed(1)}% 달라서 잘라내야 해요.`}
        </p>
        <canvas class="ad-crop" width="${VIEW_W * 2}" height="${VIEW_H * 2}" style="width:${VIEW_W}px;height:${VIEW_H}px"></canvas>
        <label class="ad-zoom">확대 <input type="range" min="1" max="3" step="0.01" value="1" /></label>
        <p class="ad-note ad-res"></p>
        <div class="ad-modal__actions">
          <button type="button" class="ad-btn" data-cancel>취소</button>
          <button type="button" class="ad-btn ad-btn--primary" data-ok>적용</button>
        </div>
      </div>`;
    document.body.appendChild(dlg);
    const cv = dlg.querySelector('canvas');
    const ctx = cv.getContext('2d');
    const res = dlg.querySelector('.ad-res');

    const win = () => {
      const w = base.w / zoom;
      const h = base.h / zoom;
      cx = Math.min(Math.max(cx, w / 2), iw - w / 2);
      cy = Math.min(Math.max(cy, h / 2), ih - h / 2);
      return { x: cx - w / 2, y: cy - h / 2, w, h };
    };
    const draw = () => {
      const r = win();
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, cv.width, cv.height);
      const low = r.w < spec.w * 0.75;
      res.textContent = `잘린 영역 ${Math.round(r.w)}×${Math.round(r.h)} → 저장 ${spec.w}×${spec.h}${low ? ' · 해상도가 낮아 흐릿할 수 있어요' : ''}`;
      res.className = `ad-note ad-res ${low ? 'is-warn' : 'is-ok'}`;
    };
    draw();

    let drag = null;
    cv.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, y: e.clientY, cx, cy };
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const r = win();
      const k = r.w / VIEW_W;
      cx = drag.cx - (e.clientX - drag.x) * k;
      cy = drag.cy - (e.clientY - drag.y) * k;
      draw();
    });
    cv.addEventListener('pointerup', () => (drag = null));
    dlg.querySelector('input[type=range]').addEventListener('input', (e) => {
      zoom = Number(e.target.value);
      draw();
    });

    const close = (v) => {
      dlg.remove();
      resolve(v);
    };
    dlg.querySelector('[data-cancel]').onclick = () => close(null);
    dlg.querySelector('[data-ok]').onclick = async () => {
      const r = win();
      const out = document.createElement('canvas');
      out.width = spec.w;
      out.height = spec.h;
      const o = out.getContext('2d');
      o.imageSmoothingQuality = 'high';
      o.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, spec.w, spec.h);
      const blob = await toWebp(out);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const kb = Math.round(blob.size / 1024);
      const warnings = [];
      if (r.w < spec.w * 0.75) warnings.push('저해상도');
      if (kb > 500) warnings.push(`용량 ${kb}KB`);
      close({ blob, bytes, url: URL.createObjectURL(blob), w: spec.w, h: spec.h, kb, warnings });
    };
  });
