import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { fakeGoogle } from './fake-google.mjs';
const O = 'https://app.test', env = { GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret', AI: {} };
const g = fakeGoogle(); globalThis.fetch = g.fetch;
// 一個小瀏覽器：會記 Cookie
const browser = () => { const jar = new Map(); return { jar, async go(path, init = {}, e = env) {
  const headers = { cookie: [...jar].map((x) => x.join('=')).join('; '), ...(init.method && init.method !== 'GET' ? { origin: O } : {}), ...init.headers };
  const res = await worker.fetch(new Request(path.startsWith('http') ? path : O + path, { ...init, headers }), e);
  for (const c of res.headers.getSetCookie()) { assert.match(c, /HttpOnly; Secure; SameSite=Lax/); const [k, v] = c.split(';')[0].split(/=(.*)/s); if (/Max-Age=0/.test(c)) jar.delete(k); else jar.set(k, v); }
  return res; } }; };
const signIn = async (b, email) => { const r = await b.go('/api/auth/login'); return b.go(g.approve(r.headers.get('location'), email)); };
const put = (b, data, rev, h) => b.go('/api/data', { method: 'PUT', body: JSON.stringify({ data, rev }), headers: h });
const D = (...names) => ({ contacts: names.map((n) => ({ id: n, name: n })), sent: [], settings: { signature: '麒' } });

// 沒設定時整個功能關閉，其他功能不受影響
const off = browser();
assert.deepEqual(await (await off.go('/api/me', {}, { AI: {} })).json(), { enabled: false });
assert.equal((await off.go('/api/auth/login', {}, { AI: {} })).status, 503);
assert.equal((await (await off.go('/api/health', {}, { AI: {} })).json()).ai, true);

const a = browser();
assert.equal((await a.go('/api/data')).status, 401);
const first = await a.go('/api/auth/login'), q = new URL(first.headers.get('location')).searchParams;
assert.equal(q.get('redirect_uri'), `${O}/api/auth/callback`); assert.equal(q.get('access_type'), 'offline');
assert.ok(!first.headers.get('location').includes('secret'));
// 別人偽造的回傳網址不能登入
assert.match((await a.go(`/api/auth/callback?code=x&state=bad`)).headers.get('location'), /login=failed/);
assert.match((await browser().go(g.approve(first.headers.get('location'), 'evil@x'))).headers.get('location'), /login=failed/);
assert.match((await signIn(a, 'a@x')).headers.get('location'), /login=ok/);
assert.deepEqual(await (await a.go('/api/me')).json(), { enabled: true, email: 'a@x' });
assert.ok(![...a.jar.values()].join().match(/rt\d|at\d|a@x/), 'Cookie 必須加密');
assert.deepEqual(await (await a.go('/api/data')).json(), { data: null, rev: '' });

let r = await (await put(a, D('王經理'), '')).json(); assert.ok(r.rev);
r = await (await put(a, D('王經理', '林阿姨'), r.rev)).json();
const got = await (await a.go('/api/data')).json(); assert.deepEqual(got, { data: D('王經理', '林阿姨'), rev: r.rev });
assert.equal(g.files.size, 1);
// 版本不對時不覆蓋，回傳最新內容
const c = await put(a, D('蓋掉'), 'old'); assert.equal(c.status, 409); assert.deepEqual((await c.json()).data, D('王經理', '林阿姨'));
// 其他網站不能代替使用者寫入或登出；格式不對、太大也不收
assert.equal((await put(a, D(), r.rev, { origin: 'https://evil.test' })).status, 403);
assert.equal((await a.go('/api/auth/logout', { method: 'POST', headers: { origin: 'https://evil.test' } })).status, 403);
assert.equal((await put(a, { contacts: 1 }, r.rev)).status, 400);
assert.equal((await put(a, D('x'.repeat(1100000)), r.rev)).status, 413);
// 不同帳號看不到彼此的資料
const b = browser(); await signIn(b, 'b@x'); assert.equal((await (await b.go('/api/data')).json()).data, null);
// 竄改的 Cookie 無效
const t = browser(); t.jar.set('__Host-gh', a.jar.get('__Host-gh').slice(0, -4) + 'AAAA'); assert.equal((await t.go('/api/data')).status, 401);
// 憑證到期會自動換新
g.expires = 1; const d = browser(); await signIn(d, 'a@x'); assert.equal((await (await d.go('/api/data')).json()).data.contacts.length, 2); g.expires = 0;
// 空間滿了、連不上
g.fail = 'storageQuotaExceeded'; assert.equal((await (await put(a, D(), r.rev)).json()).error, 'full');
g.fail = 'offline'; assert.equal((await a.go('/api/data')).status, 502); g.fail = null;
// 登出後不能再讀；資料仍在 Google 帳號
await a.go('/api/auth/logout', { method: 'POST' }); assert.equal(a.jar.size, 0); assert.equal((await a.go('/api/data')).status, 401); assert.equal(g.files.size, 1);
// 沒勾儲存權限、按取消
const s = g.scope; g.scope = 'openid'; assert.match((await signIn(browser(), 'c@x')).headers.get('location'), /login=scope/); g.scope = s;
assert.match((await a.go('/api/auth/callback?error=access_denied')).headers.get('location'), /login=cancel/);
// 刪除雲端資料：檔案刪掉、授權取消、登出
await signIn(a, 'a@x'); assert.equal((await a.go('/api/data', { method: 'DELETE' })).status, 200); assert.equal(g.files.size, 0); assert.equal(a.jar.size, 0);
console.log('登入與雲端資料測試通過');
