/**
 * Sign-in with GitHub through the Cloudflare Worker (worker/admin-worker.js).
 * The session (GitHub user token + refresh token) stays in this browser only.
 */
import { API, SESSION_DAYS } from './config.js';

const KEY = 'jl-admin';

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
};
const write = (s) => {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked */
  }
};

/** Called once on load: picks up the tokens the Worker put in the URL hash. */
export const takeCallback = () => {
  if (!/(^#|&)(token|error)=/.test(location.hash)) return null;
  const p = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, '', location.pathname + location.search);
  if (p.get('error')) return { error: p.get('error') };
  if (!p.get('token')) return null;
  write({
    token: p.get('token'),
    refresh: p.get('refresh') || '',
    exp: Number(p.get('exp')) || Date.now() + 8 * 3600e3,
    login: p.get('login'),
    avatar: p.get('avatar'),
    since: Date.now(),
  });
  // my own visits stop counting in GoatCounter (count.js checks this flag)
  try {
    localStorage.setItem('skipgc', 't');
  } catch {
    /* ignore */
  }
  return { ok: true };
};

export const session = () => {
  const s = read();
  if (!s) return null;
  if (Date.now() - s.since > SESSION_DAYS * 864e5) {
    write(null);
    return null;
  }
  return s;
};

export const login = () => {
  location.href = `${API}/login`;
};

export const logout = () => {
  write(null);
  location.reload();
};

/** A valid access token, refreshed through the Worker when it is about to expire. */
export const token = async () => {
  const s = session();
  if (!s) throw new Error('signed-out');
  if (s.exp - Date.now() > 60e3) return s.token;
  if (!s.refresh) throw new Error('expired');
  const r = await fetch(`${API}/refresh`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refresh_token: s.refresh }),
  });
  if (!r.ok) {
    write(null);
    throw new Error('expired');
  }
  const t = await r.json();
  write({ ...s, token: t.token, refresh: t.refresh || s.refresh, exp: t.exp });
  return t.token;
};
