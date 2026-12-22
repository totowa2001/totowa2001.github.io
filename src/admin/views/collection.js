/**
 * List + editor for a JSON collection (News, Publications).
 * Add · edit · hide/show · delete (type the title to confirm) · live preview with the site CSS.
 * Every save is one commit: the JSON file plus any new / removed images.
 */
import { esc, asset } from '../util.js';
import { readJson, toJsonText, commit } from '../github.js';
import { field, wireCounters, values } from '../fields.js';
import { pickImage } from '../image.js';

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48)
    .replace(/-$/, '') || 'item';

const firstLine = (s) => String(s || '').split('\n')[0];

/**
 * schema: {
 *   key, label, path, imgDir (repo dir), imgPrefix (content path prefix), imgSpec, maxImages,
 *   sort(items), titleOf(item), metaOf(item), form(item, data) → html, read(form, item, data) → { item, errors },
 *   preview(item, imgUrls) → html, imageBase(item) → file-name stem
 * }
 */
export const collection = (schema) => {
  let data = null; // whole JSON file
  let editing = null; // { index (-1 new), item, images: [{ path?, url, bytes? }] }
  let busy = false;
  let message = '';

  const items = () => schema.itemsOf(data);

  const listHtml = () => `
    <header class="ad-view__head">
      <h2>${esc(schema.label)} <small>${items().length}개</small></h2>
      <button type="button" class="ad-btn ad-btn--primary" data-act="new">+ 새 항목</button>
    </header>
    ${message ? `<p class="ad-flash">${message}</p>` : ''}
    <ul class="ad-list">
      ${items()
        .map((it, i) => ({ it, i }))
        .sort((a, b) => schema.sortKey(b.it).localeCompare(schema.sortKey(a.it)))
        .map(
          ({ it, i }) => `
        <li class="ad-row${it.hidden ? ' is-hidden' : ''}">
          ${it.images?.[0] ? `<img src="${asset(it.images[0])}" alt="" loading="lazy" />` : '<span class="ad-row__noimg"></span>'}
          <div class="ad-row__text">
            <strong>${esc(firstLine(schema.titleOf(it)))}</strong>
            <span>${esc(schema.metaOf(it))}${it.hidden ? ' · <b>숨김</b>' : ''}</span>
          </div>
          <div class="ad-row__acts">
            <button type="button" class="ad-btn" data-act="edit" data-i="${i}">수정</button>
            <button type="button" class="ad-btn" data-act="toggle" data-i="${i}">${it.hidden ? '보이기' : '숨기기'}</button>
            <button type="button" class="ad-btn ad-btn--danger" data-act="delete" data-i="${i}">삭제</button>
          </div>
        </li>`,
        )
        .join('')}
    </ul>`;

  const imagesHtml = () => `
    <div class="ad-field">
      <span class="ad-field__label">이미지 <em>${schema.imgSpec.label} · ${schema.imgSpec.w}×${schema.imgSpec.h}로 저장</em></span>
      <div class="ad-imgs">
        ${editing.images
          .map(
            (im, k) => `<figure class="ad-img">
              <img src="${esc(im.url)}" alt="" />
              <figcaption>${im.bytes ? `새 이미지 · ${im.kb}KB${im.warnings?.length ? ` · <b>${esc(im.warnings.join(', '))}</b>` : ''}` : esc(im.path.split('/').pop())}</figcaption>
              <div>
                ${k > 0 ? `<button type="button" class="ad-btn" data-img-left="${k}">←</button>` : ''}
                <button type="button" class="ad-btn" data-img-replace="${k}">교체</button>
                <button type="button" class="ad-btn ad-btn--danger" data-img-remove="${k}">빼기</button>
              </div>
            </figure>`,
          )
          .join('')}
        ${editing.images.length < schema.maxImages ? '<button type="button" class="ad-img ad-img--add" data-img-add>+ 이미지 추가</button>' : ''}
      </div>
    </div>`;

  const editorHtml = () => `
    <header class="ad-view__head">
      <h2>${editing.index < 0 ? '새 ' : ''}${esc(schema.label)}${editing.index < 0 ? '' : ' 수정'}</h2>
      <button type="button" class="ad-btn" data-act="back">← 목록</button>
    </header>
    <div class="ad-editor">
      <form class="ad-form" autocomplete="off" onsubmit="return false">
        ${schema.form(editing.item, data)}
        <div data-images>${imagesHtml()}</div>
        <label class="ad-check"><input type="checkbox" name="hidden" ${editing.item.hidden ? 'checked' : ''} /> 숨김 (사이트에 보이지 않음)</label>
        <p class="ad-errors" data-errors></p>
        <div class="ad-form__actions">
          <button type="button" class="ad-btn" data-act="back">취소</button>
          <button type="button" class="ad-btn ad-btn--primary" data-act="save">${busy ? '저장 중…' : '저장하고 배포'}</button>
        </div>
      </form>
      <aside class="ad-preview">
        <p class="ad-preview__label">미리보기 · 사이트 스타일, 데스크톱 레이아웃 축소</p>
        <div class="ad-preview__stage" data-preview></div>
      </aside>
    </div>`;

  /** Build a candidate item from the form (without image paths). */
  const draft = (root) => schema.read(values(root.querySelector('form')), editing.item, data);

  const save = async (root, rerender) => {
    const form = root.querySelector('form');
    const errEl = root.querySelector('[data-errors]');
    const overs = root.__overs();
    const { item, errors } = draft(root);
    if (overs.length) errors.push(`글자 수 초과: ${overs.join(', ')}`);
    if (errors.length) {
      errEl.textContent = errors.join(' · ');
      return;
    }
    busy = true;
    form.querySelector('[data-act="save"]').textContent = '저장 중…';
    try {
      // start from the latest file on GitHub, then apply this change
      const fresh = await readJson(schema.path);
      const list = schema.itemsOf(fresh);
      const old = editing.index >= 0 ? editing.original : null;
      const at = old ? list.findIndex((x) => schema.same(x, old)) : -1;
      if (old && at < 0) throw new Error('이 항목이 저장소에서 바뀌었거나 사라졌어요. 목록을 새로고침해 주세요.');

      // images: keep existing paths, upload new ones under unique names
      const files = [];
      const stem = schema.imageBase(item);
      const taken = new Set(list.flatMap((x) => x.images || []));
      const imgs = [];
      editing.images.forEach((im, k) => {
        if (!im.bytes) return imgs.push(im.path);
        let n = k + 1;
        let p;
        do p = `${schema.imgPrefix}/${stem}${editing.images.length > 1 || n > 1 ? `-${n}` : ''}.webp`;
        while ((taken.has(p) || imgs.includes(p)) && ++n);
        taken.add(p);
        imgs.push(p);
        files.push({ path: `public/assets/${p}`, bytes: im.bytes });
      });
      if (imgs.length) item.images = imgs;
      else delete item.images;

      // images no longer used by this item → delete from the repo (when nothing else uses them)
      const stillUsed = new Set(list.filter((x) => x !== list[at]).flatMap((x) => x.images || []).concat(imgs));
      (old?.images || []).filter((p) => !stillUsed.has(p)).forEach((p) => files.push({ path: `public/assets/${p}`, delete: true }));

      if (at >= 0) list[at] = item;
      else list.unshift(item);
      schema.beforeSave?.(fresh, item);
      files.unshift({ path: schema.path, text: toJsonText(fresh) });

      const title = firstLine(schema.titleOf(item)).slice(0, 60);
      await commit(`${old ? 'edit' : 'add'} ${schema.key} "${title}"`, files);
      data = fresh;
      editing = null;
      message = `저장했어요. 1–2분 뒤 사이트에 반영돼요. <button type="button" class="ad-link" data-act="undo">되돌리기</button>`;
      busy = false;
      rerender();
    } catch (e) {
      // keep what was typed: show the error in place instead of re-rendering
      busy = false;
      errEl.textContent = e.message;
      form.querySelector('[data-act="save"]').textContent = '저장하고 배포';
    }
  };

  const quick = async (rerender, i, kind) => {
    const it = items()[i];
    const title = firstLine(schema.titleOf(it));
    if (kind === 'delete') {
      const typed = prompt(`삭제하려면 제목의 첫 단어를 정확히 입력하세요:\n\n“${title}”`);
      const word = title.trim().split(/\s+/)[0];
      if (typed === null) return;
      if (typed.trim() !== word) return alert('입력한 단어가 달라서 삭제하지 않았어요.');
    }
    try {
      const fresh = await readJson(schema.path);
      const list = schema.itemsOf(fresh);
      const at = list.findIndex((x) => schema.same(x, it));
      if (at < 0) throw new Error('저장소의 항목을 찾지 못했어요. 새로고침해 주세요.');
      const files = [];
      if (kind === 'toggle') {
        if (list[at].hidden) delete list[at].hidden;
        else list[at].hidden = true;
      } else {
        const [gone] = list.splice(at, 1);
        const used = new Set(list.flatMap((x) => x.images || []));
        (gone.images || []).filter((p) => !used.has(p)).forEach((p) => files.push({ path: `public/assets/${p}`, delete: true }));
      }
      files.unshift({ path: schema.path, text: toJsonText(fresh) });
      const verb = kind === 'delete' ? 'delete' : list[at]?.hidden ? 'hide' : 'show';
      await commit(`${verb} ${schema.key} "${title.slice(0, 60)}"`, files);
      data = fresh;
      message = `${kind === 'delete' ? '삭제' : '변경'}했어요. 1–2분 뒤 사이트에 반영돼요. <button type="button" class="ad-link" data-act="undo">되돌리기</button>`;
    } catch (e) {
      message = esc(e.message);
    }
    rerender();
  };

  const updatePreview = (root) => {
    const stage = root.querySelector('[data-preview]');
    if (!stage) return;
    const { item } = draft(root);
    stage.innerHTML = schema.preview(item, editing.images.map((im) => im.url));
  };

  return {
    load: async () => {
      data = await readJson(schema.path);
    },
    render: () => `<section class="ad-view">${data ? (editing ? editorHtml() : listHtml()) : '<p class="ad-loading">불러오는 중…</p>'}</section>`,
    mount: (root, { rerender, undo }) => {
      if (!data) {
        readJson(schema.path)
          .then((d) => {
            data = d;
            rerender();
          })
          .catch((e) => {
            root.querySelector('.ad-view').innerHTML = `<p class="ad-errors">불러오지 못했어요: ${esc(e.message)}</p>`;
          });
        return;
      }
      root.querySelectorAll('[data-act]').forEach((b) =>
        b.addEventListener('click', async () => {
          const act = b.dataset.act;
          const i = Number(b.dataset.i);
          if (act === 'new') {
            editing = { index: -1, item: schema.blank(data), images: [] };
            message = '';
          } else if (act === 'edit') {
            const it = items()[i];
            editing = {
              index: i,
              original: it,
              item: structuredClone(it),
              images: (it.images || []).map((p) => ({ path: p, url: asset(p) })),
            };
            message = '';
          } else if (act === 'back') {
            if (editing && root.__dirty && !confirm('저장하지 않은 변경이 있어요. 나갈까요?')) return;
            editing = null;
          } else if (act === 'save') return save(root, rerender);
          else if (act === 'toggle' || act === 'delete') return quick(rerender, i, act);
          else if (act === 'undo') {
            b.disabled = true;
            message = (await undo()) ? '되돌렸어요. 1–2분 뒤 사이트에 반영돼요.' : '되돌릴 저장이 없어요.';
            data = await readJson(schema.path);
          }
          rerender();
        }),
      );
      if (!editing) return;

      root.__dirty = false;
      root.__overs = wireCounters(root, () => {
        root.__dirty = true;
        updatePreview(root);
      });
      root.querySelector('form').addEventListener('change', () => {
        root.__dirty = true;
        updatePreview(root);
      });

      const imgs = root.querySelector('[data-images]');
      const redrawImages = () => {
        // keep typed values: only the image block is re-rendered
        imgs.innerHTML = imagesHtml();
        root.__dirty = true;
        updatePreview(root);
      };
      imgs.addEventListener('click', async (e) => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.hasAttribute('data-img-add') || t.dataset.imgReplace) {
          const got = await pickImage(schema.imgSpec);
          if (!got) return;
          if (t.dataset.imgReplace) editing.images[Number(t.dataset.imgReplace)] = got;
          else editing.images.push(got);
        } else if (t.dataset.imgRemove) editing.images.splice(Number(t.dataset.imgRemove), 1);
        else if (t.dataset.imgLeft) {
          const k = Number(t.dataset.imgLeft);
          [editing.images[k - 1], editing.images[k]] = [editing.images[k], editing.images[k - 1]];
        }
        redrawImages();
      });
      updatePreview(root);
    },
  };
};
