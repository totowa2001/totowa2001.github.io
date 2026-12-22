/**
 * Admin relay — Cloudflare Worker (copy this whole file into the Worker editor).
 *
 *   GET  /login     → GitHub sign-in (GitHub App, user-to-server token)
 *   GET  /callback  → exchanges the code, allows only ALLOWED_LOGIN, returns to the admin page
 *   POST /refresh   → { refresh_token } → new tokens (keeps the admin signed in for days)
 *   GET  /stats/*   → GoatCounter API (read-only) for the dashboard, GitHub sign-in required
 *
 * Variables (Settings → Variables and Secrets):
 *   GITHUB_CLIENT_ID      text    GitHub App → Client ID
 *   GITHUB_CLIENT_SECRET  secret  GitHub App → Client secrets
 *   GOATCOUNTER_TOKEN     secret  GoatCounter → Settings → API → token (read statistics)
 *   GOATCOUNTER_SITE      text    totowa2001
 *   ALLOWED_LOGIN         text    totowa2001
 *   ADMIN_URL             text    https://totowa2001.github.io/admin/
 */
const cors = (origin) => ({
  'access-control-allow-origin': origin,
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-max-age': '86400',
});
const json = (body, status = 200, origin = '*') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...cors(origin) },
  });

const ghUser = async (token) => {
  const r = await fetch('https://api.github.com/user', {
    headers: { authorization: `Bearer ${token}`, 'user-agent': 'jl-admin', accept: 'application/vnd.github+json' },
  });
  return r.ok ? r.json() : null;
};

const exchange = async (env, params) => {
  const r = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, ...params }),
  });
  return r.json();
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const missing = ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'GOATCOUNTER_TOKEN', 'GOATCOUNTER_SITE', 'ALLOWED_LOGIN', 'ADMIN_URL'].filter((k) => !env[k]);
    if (missing.length) return json({ ok: false, service: 'jl-admin', missing }, 503);
    const origin = new URL(env.ADMIN_URL).origin;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });

    // 1) start sign-in
    if (url.pathname === '/login') {
      const state = crypto.randomUUID();
      const to = new URL('https://github.com/login/oauth/authorize');
      to.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
      to.searchParams.set('redirect_uri', `${url.origin}/callback`);
      to.searchParams.set('state', state);
      return new Response(null, {
        status: 302,
        headers: { location: to.toString(), 'set-cookie': `jl_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600` },
      });
    }

    // 2) GitHub sends the user back here
    if (url.pathname === '/callback') {
      const state = url.searchParams.get('state');
      const cookie = (req.headers.get('cookie') || '').match(/jl_state=([^;]+)/)?.[1];
      const back = (hash) => new Response(null, { status: 302, headers: { location: `${env.ADMIN_URL}#${hash}`, 'set-cookie': 'jl_state=; Path=/; Max-Age=0' } });
      if (!state || state !== cookie) return back('error=state');
      const t = await exchange(env, { code: url.searchParams.get('code'), redirect_uri: `${url.origin}/callback` });
      if (!t.access_token) return back('error=exchange');
      const user = await ghUser(t.access_token);
      if (!user || user.login !== env.ALLOWED_LOGIN) return back('error=not-allowed');
      const p = new URLSearchParams({
        token: t.access_token,
        refresh: t.refresh_token || '',
        exp: String(Date.now() + (t.expires_in || 28800) * 1000),
        login: user.login,
        avatar: user.avatar_url || '',
      });
      return back(p.toString());
    }

    // 3) renew an expired access token
    if (url.pathname === '/refresh' && req.method === 'POST') {
      const { refresh_token } = await req.json().catch(() => ({}));
      if (!refresh_token) return json({ error: 'missing' }, 400, origin);
      const t = await exchange(env, { grant_type: 'refresh_token', refresh_token });
      if (!t.access_token) return json({ error: 'refresh-failed' }, 401, origin);
      const user = await ghUser(t.access_token);
      if (!user || user.login !== env.ALLOWED_LOGIN) return json({ error: 'not-allowed' }, 403, origin);
      return json({ token: t.access_token, refresh: t.refresh_token, exp: Date.now() + (t.expires_in || 28800) * 1000 }, 200, origin);
    }

    // 4) GoatCounter statistics (read-only), only for the signed-in admin
    if (url.pathname.startsWith('/stats/') && req.method === 'GET') {
      const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
      const user = token && (await ghUser(token));
      if (!user || user.login !== env.ALLOWED_LOGIN) return json({ error: 'unauthorized' }, 401, origin);
      const path = url.pathname.replace(/^\/stats\//, '');
      if (!/^[a-z0-9/_-]+$/i.test(path)) return json({ error: 'bad-path' }, 400, origin);
      const r = await fetch(`https://${env.GOATCOUNTER_SITE}.goatcounter.com/api/v0/stats/${path}${url.search}`, {
        headers: { authorization: `Bearer ${env.GOATCOUNTER_TOKEN}`, 'content-type': 'application/json' },
      });
      return new Response(r.body, {
        status: r.status,
        headers: { 'content-type': 'application/json', 'access-control-allow-origin': origin, 'cache-control': 'no-store' },
      });
    }

    return json({ ok: true, service: 'jl-admin' }, 200, origin);
  },
};
