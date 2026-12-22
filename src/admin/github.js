/**
 * GitHub REST helpers: read JSON from the repo, commit several files in one commit,
 * undo the last admin commit, watch the Pages deploy.
 */
import { REPO, BRANCH } from './config.js';
import { token } from './auth.js';

const api = async (path, opts = {}) => {
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...opts,
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${await token()}`,
      'x-github-api-version': '2022-11-28',
      ...(opts.body ? { 'content-type': 'application/json' } : {}),
    },
  });
  if (!r.ok) {
    const e = new Error(`GitHub ${r.status}: ${(await r.text()).slice(0, 200)}`);
    e.status = r.status;
    throw e;
  }
  return r.status === 204 ? null : r.json();
};

const b64ToText = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
const textToB64 = (text) => bytesToB64(new TextEncoder().encode(text));
export const bytesToB64 = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

/** Current JSON of a repo file (always from the branch head, so edits start from the latest data). */
export const readJson = async (path) => {
  const f = await api(`/contents/${path}?ref=${BRANCH}&t=${Date.now()}`);
  return JSON.parse(b64ToText(f.content));
};

/** File names in a repo directory (branch head). */
export const listDir = async (path) => (await api(`/contents/${path}?ref=${BRANCH}&t=${Date.now()}`)).filter((f) => f.type === 'file').map((f) => f.path);

export const toJsonText = (data) => JSON.stringify(data, null, 2) + '\n';

let last = null; // { parent, paths: [{ path, existed }] } — for "undo"

/**
 * Commit files in one commit.
 * files: [{ path, text } | { path, bytes } | { path, delete: true }]
 */
export const commit = async (message, files) => {
  const ref = await api(`/git/ref/heads/${BRANCH}`);
  const parent = ref.object.sha;
  const base = await api(`/git/commits/${parent}`);
  const tree = [];
  for (const f of files) {
    if (f.delete) {
      tree.push({ path: f.path, mode: '100644', type: 'blob', sha: null });
      continue;
    }
    const blob = await api('/git/blobs', {
      method: 'POST',
      body: JSON.stringify({ content: f.bytes ? bytesToB64(f.bytes) : textToB64(f.text), encoding: 'base64' }),
    });
    tree.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
  }
  // which of these existed before (needed to undo: restore or delete)
  const before = await api(`/git/trees/${base.tree.sha}?recursive=1`);
  const existing = new Set(before.tree.map((t) => t.path));
  const t = await api('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree }) });
  const c = await api('/git/commits', { method: 'POST', body: JSON.stringify({ message: `admin: ${message}`, tree: t.sha, parents: [parent] }) });
  try {
    await api(`/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha, force: false }) });
  } catch (e) {
    if (e.status === 422) throw new Error('저장 사이에 저장소가 바뀌었어요. 새로고침한 뒤 다시 저장해 주세요.');
    throw e;
  }
  last = { parent, message, paths: files.map((f) => ({ path: f.path, existed: existing.has(f.path) })) };
  return c.sha;
};

export const canUndo = () => !!last;

/** Restore the files touched by the last admin commit to how they were before it. */
export const undo = async () => {
  if (!last) return null;
  const prev = await api(`/git/commits/${last.parent}`);
  const prevTree = await api(`/git/trees/${prev.tree.sha}?recursive=1`);
  const shaOf = new Map(prevTree.tree.map((t) => [t.path, t.sha]));
  const ref = await api(`/git/ref/heads/${BRANCH}`);
  const head = await api(`/git/commits/${ref.object.sha}`);
  const tree = last.paths.map(({ path, existed }) => ({ path, mode: '100644', type: 'blob', sha: existed ? shaOf.get(path) : null }));
  const t = await api('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: head.tree.sha, tree }) });
  const c = await api('/git/commits', {
    method: 'POST',
    body: JSON.stringify({ message: `admin: undo "${last.message}"`, tree: t.sha, parents: [ref.object.sha] }),
  });
  await api(`/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha, force: false }) });
  last = null;
  return c.sha;
};

/** Latest GitHub Pages deploy run on the branch. */
export const latestRun = async () => {
  const r = await api(`/actions/runs?branch=${BRANCH}&per_page=1`);
  return r.workflow_runs?.[0] || null;
};

/** Recent commits (for the dashboard). */
export const recentCommits = async (n = 6) => api(`/commits?sha=${BRANCH}&per_page=${n}`);
