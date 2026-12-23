// 測試用的假 Google：只在記憶體裡，模擬登入、換憑證和雲端硬碟的隱藏空間
import { createHash } from 'node:crypto';
export function fakeGoogle() {
  const g = { files: new Map(), n: 0, codes: new Map(), refresh: new Map(), access: new Map(), fail: null, scope: 'openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/drive.appdata' };
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
  const b64 = (s) => Buffer.from(s).toString('base64url');
  g.approve = (authUrl, email) => { // 使用者在 Google 畫面按下同意
    const q = new URL(authUrl).searchParams, code = `code${++g.n}`;
    g.codes.set(code, { email, challenge: q.get('code_challenge'), redirect: q.get('redirect_uri') });
    return `${q.get('redirect_uri')}?code=${code}&state=${q.get('state')}`;
  };
  g.fetch = async (input, init = {}) => {
    const url = new URL(input), body = init.body;
    if (g.fail === 'offline') throw new TypeError('offline');
    if (url.href === 'https://oauth2.googleapis.com/token') {
      const p = new URLSearchParams(body), grant = (email, extra = {}) => { const a = `at${++g.n}`; g.access.set(a, email); return J({ access_token: a, expires_in: g.expires || 3600, scope: g.scope, ...extra }); };
      if (p.get('client_secret') !== 'secret') return J({ error: 'invalid_client' }, 401);
      if (p.get('grant_type') === 'refresh_token') { const e = g.refresh.get(p.get('refresh_token')); return e ? grant(e) : J({ error: 'invalid_grant' }, 400); }
      const c = g.codes.get(p.get('code')); g.codes.delete(p.get('code'));
      if (!c || c.redirect !== p.get('redirect_uri') || createHash('sha256').update(p.get('code_verifier')).digest('base64url') !== c.challenge) return J({ error: 'invalid_grant' }, 400);
      const r = `rt${++g.n}`; g.refresh.set(r, c.email);
      return grant(c.email, { refresh_token: r, id_token: `x.${b64(JSON.stringify({ email: c.email }))}.y` });
    }
    if (url.pathname === '/revoke') { g.refresh.delete(new URLSearchParams(body).get('token')); return J({}); }
    const email = g.access.get((init.headers?.authorization || '').slice(7));
    if (!email) return J({}, 401);
    if (g.fail) return J({ error: { errors: [{ reason: g.fail }] } }, 403);
    const mine = [...g.files].filter(([, f]) => f.email === email), md5 = (t) => createHash('md5').update(t).digest('hex');
    if (url.pathname === '/drive/v3/files') return J({ files: mine.map(([id, f]) => ({ id, md5Checksum: md5(f.text) })) });
    if (url.pathname === '/upload/drive/v3/files') { const text = body.split('\r\n\r\n')[2].split('\r\n--')[0]; g.files.set(`f${++g.n}`, { email, text }); return J({ md5Checksum: md5(text) }); }
    const f = g.files.get(url.pathname.split('/').pop());
    if (!f || f.email !== email) return J({}, 404);
    if (init.method === 'PATCH') { f.text = body; return J({ md5Checksum: md5(body) }); }
    if (init.method === 'DELETE') { g.files.delete(url.pathname.split('/').pop()); return new Response(null, { status: 204 }); }
    return new Response(f.text);
  };
  return g;
}
