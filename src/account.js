// Google 登入與雲端資料。
// 資料存在使用者自己 Google 雲端硬碟的「應用程式資料」隱藏空間，這裡只負責轉送，沒有資料庫、不留副本。
// 登入憑證加密後放在瀏覽器的 HttpOnly Cookie，網頁程式讀不到。
// 需要在 Cloudflare 設定兩個 Secret：GOOGLE_CLIENT_ID、GOOGLE_CLIENT_SECRET；沒設定時登入功能會自動隱藏。
import { json } from './shared.js';

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const FILE = 'greeting-helper.json';
const MAX = 1024 * 1024; // 資料上限 1 MB
const SESSION = '__Host-gh', TEMP = '__Host-gh-login';
const DAY = 86400;

const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const random = (n = 32) => b64(crypto.getRandomValues(new Uint8Array(n)));

export const loginEnabled = (env) => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

// ---------- 加密的 Cookie ----------
async function keyOf(env) {
  const base = await crypto.subtle.importKey('raw', enc.encode(env.GOOGLE_CLIENT_SECRET), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('greeting-helper'), info: enc.encode('cookie-v1') }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(env, name, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(name) }, await keyOf(env), enc.encode(JSON.stringify(obj)));
  return `${b64(iv)}.${b64(ct)}`;
}
async function open(env, request, name) {
  const m = (request.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  if (!m) return null;
  try {
    const [iv, ct] = m.slice(name.length + 1).split('.');
    const obj = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv), additionalData: enc.encode(name) }, await keyOf(env), unb64(ct))));
    return obj.until > Date.now() ? obj : null;
  } catch { return null; }
}
const cookie = (name, value, age) => `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
const clear = (name) => cookie(name, '', 0);
const sessionCookie = async (env, s) => cookie(SESSION, await seal(env, SESSION, { ...s, until: Date.now() + 180 * DAY * 1000 }), 180 * DAY);

function reply(data, status = 200, cookies = []) {
  const res = json(data, status);
  for (const c of cookies) res.headers.append('set-cookie', c);
  return res;
}
function redirect(url, cookies = []) {
  const headers = new Headers({ location: url, 'cache-control': 'no-store' });
  for (const c of cookies) headers.append('set-cookie', c);
  return new Response(null, { status: 302, headers });
}

// ---------- 登入 ----------
async function login(request, env) {
  const { origin } = new URL(request.url);
  const state = random(), verifier = random(48);
  const challenge = b64(await crypto.subtle.digest('SHA-256', enc.encode(verifier)));
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID, redirect_uri: `${origin}/api/auth/callback`, response_type: 'code',
    scope: `openid email ${SCOPE}`, access_type: 'offline', prompt: 'select_account consent',
    state, code_challenge: challenge, code_challenge_method: 'S256', hl: 'zh-TW',
  });
  return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${q}`, [cookie(TEMP, await seal(env, TEMP, { state, verifier, until: Date.now() + 600000 }), 600)]);
}

const tokenCall = (env, params) => fetch('https://oauth2.googleapis.com/token', {
  method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, ...params }),
});

async function callback(request, env) {
  const url = new URL(request.url), back = (r, more = []) => redirect(`${url.origin}/?login=${r}`, [clear(TEMP), ...more]);
  const temp = await open(env, request, TEMP);
  if (url.searchParams.get('error')) return back('cancel');
  if (!temp || !url.searchParams.get('code') || url.searchParams.get('state') !== temp.state) return back('failed');
  const res = await tokenCall(env, { grant_type: 'authorization_code', code: url.searchParams.get('code'), code_verifier: temp.verifier, redirect_uri: `${url.origin}/api/auth/callback` });
  if (!res.ok) return back('failed');
  const t = await res.json();
  // Google 的同意畫面可以只勾一部分；沒勾儲存權限就沒辦法存資料
  if (!String(t.scope || '').split(' ').includes(SCOPE)) return back('scope');
  if (!t.refresh_token || !t.id_token) return back('failed');
  const { email = '' } = JSON.parse(dec.decode(unb64(t.id_token.split('.')[1]))); // 直接從 Google 連線取得，不用再驗簽章
  return back('ok', [await sessionCookie(env, { email, refresh: t.refresh_token, access: t.access_token, expires: Date.now() + (t.expires_in - 60) * 1000 })]);
}

class Expired extends Error {}

// 憑證快到期就換新的；回傳要一起送回瀏覽器的 Cookie
async function freshen(env, s) {
  if (s.expires > Date.now()) return [];
  const res = await tokenCall(env, { grant_type: 'refresh_token', refresh_token: s.refresh });
  if (res.status === 400 || res.status === 401) throw new Expired();
  if (!res.ok) throw new Error('token');
  const t = await res.json();
  s.access = t.access_token; s.expires = Date.now() + (t.expires_in - 60) * 1000;
  return [await sessionCookie(env, s)];
}

// ---------- 使用者雲端硬碟裡的那一個檔案 ----------
async function drive(s, path, init = {}) {
  const res = await fetch(`https://www.googleapis.com/${path}`, { ...init, headers: { ...init.headers, authorization: `Bearer ${s.access}` } });
  if (res.status === 401) throw new Expired();
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text.includes('storageQuotaExceeded') ? 'full' : 'drive');
  }
  return res;
}
const list = async (s) => (await (await drive(s, `drive/v3/files?${new URLSearchParams({ spaces: 'appDataFolder', q: `name = '${FILE}' and trashed = false`, orderBy: 'createdTime', fields: 'files(id,md5Checksum)' })}`)).json()).files || [];
async function read(s) {
  const [f] = await list(s);
  if (!f) return { id: null, data: null, rev: '' };
  return { id: f.id, rev: f.md5Checksum, data: await (await drive(s, `drive/v3/files/${f.id}?alt=media`)).json() };
}
const valid = (d) => d && typeof d === 'object' && Array.isArray(d.contacts) && Array.isArray(d.sent) && d.settings && typeof d.settings === 'object';

async function write(request, s) {
  const text = await request.text();
  if (text.length > MAX) return [{ error: 'large' }, 413];
  let body; try { body = JSON.parse(text); } catch { return [{ error: 'bad' }, 400]; }
  if (!valid(body.data)) return [{ error: 'bad' }, 400];
  const content = JSON.stringify({ contacts: body.data.contacts, sent: body.data.sent, settings: body.data.settings });
  const [f] = await list(s);
  // 別台裝置先改過了：不要蓋掉，把最新的內容還給網頁合併
  if ((f ? f.md5Checksum : '') !== (body.rev || '')) { const now = await read(s); return [{ error: 'conflict', data: now.data, rev: now.rev }, 409]; }
  let res;
  if (f) {
    res = await drive(s, `upload/drive/v3/files/${f.id}?uploadType=media&fields=md5Checksum`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: content });
  } else {
    const cut = `gh${random(12)}`;
    res = await drive(s, 'upload/drive/v3/files?uploadType=multipart&fields=md5Checksum', {
      method: 'POST', headers: { 'content-type': `multipart/related; boundary=${cut}` },
      body: `--${cut}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: FILE, parents: ['appDataFolder'] })}\r\n--${cut}\r\ncontent-type: application/json\r\n\r\n${content}\r\n--${cut}--`,
    });
  }
  return [{ rev: (await res.json()).md5Checksum }, 200];
}

export async function account(request, env, pathname) {
  const { method } = request;
  if (!loginEnabled(env)) return pathname === '/api/me' ? json({ enabled: false }) : json({ error: '登入功能還沒設定' }, 503);
  if (pathname === '/api/auth/login' && method === 'GET') return login(request, env);
  if (pathname === '/api/auth/callback' && method === 'GET') return callback(request, env);
  // 會改變資料的請求只接受自己的網頁送來的
  if (method !== 'GET' && request.headers.get('origin') !== new URL(request.url).origin) return json({ error: '來源不正確' }, 403);
  if (pathname === '/api/auth/logout' && method === 'POST') return reply({ ok: true }, 200, [clear(SESSION)]);

  const s = await open(env, request, SESSION);
  if (pathname === '/api/me' && method === 'GET') return json({ enabled: true, email: s ? s.email : null });
  if (pathname !== '/api/data') return json({ error: '找不到' }, 404);
  if (!s) return json({ error: 'login' }, 401);
  let cookies = [];
  try {
    cookies = await freshen(env, s);
    if (method === 'GET') { const { data, rev } = await read(s); return reply({ data, rev }, 200, cookies); }
    if (method === 'PUT') { const [body, status] = await write(request, s); return reply(body, status, cookies); }
    if (method === 'DELETE') { // 刪掉雲端資料，並取消這個網站的授權
      for (const f of await list(s)) await drive(s, `drive/v3/files/${f.id}`, { method: 'DELETE' });
      await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: s.refresh }) }).catch(() => {});
      return reply({ ok: true }, 200, [clear(SESSION)]);
    }
    return json({ error: '找不到' }, 404);
  } catch (e) {
    if (e instanceof Expired) return reply({ error: 'login' }, 401, [clear(SESSION)]);
    return reply({ error: e.message === 'full' ? 'full' : 'drive' }, 502, cookies);
  }
}
