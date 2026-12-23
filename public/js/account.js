// 帳號與資料存放。三種狀態：
//   cloud  已登入：資料只在記憶體和使用者的 Google 帳號，不寫進這台裝置
//   guest  沒登入：可以做卡片，但聯絡人等資料關掉網頁就消失
//   local  網站沒有開啟登入功能，或這台裝置還有登入功能推出前的舊資料：照舊存在這台裝置。iOS App 也是這種
//   error  讀不到資料（沒有網路、登入過期、手機檔案讀不到）：可以做卡片，但不能編輯，免得用空白蓋掉原本的
import { load, save, defaults, hasLocal, clearLocal, clearImages, useMemoryImages } from './store.js';
import { isNative } from './device.js';

const PENDING = 'greeting-helper:pending'; // 去 Google 登入的那幾秒，暫放還沒存的內容（分頁關掉就消失）
const HAS_LOGIN = 'greeting-helper:login'; // 只記這個網站有登入功能，沒有網路時才知道資料在 Google 帳號，不是空的
export const account = { mode: 'local', enabled: false, email: null, status: 'saved', legacy: null };

let state, onChange = () => {}, rev = '', base = null, timer = 0, running = null, dirty = false, pulledAt = 0;
const copy = (o) => JSON.parse(JSON.stringify(o));
const snapshot = () => copy({ contacts: state.contacts, sent: state.sent, settings: state.settings });
const fill = (d) => { const e = defaults(); Object.assign(state, { contacts: d?.contacts || [], sent: d?.sent || [], settings: { ...e.settings, ...(d?.settings || {}) } }); };
const setStatus = (s) => { account.status = s; onChange('status'); };
const channel = 'BroadcastChannel' in self ? new BroadcastChannel('greeting-helper') : null;

// 三方合併：base 是上次同步的內容；沒改過的一方讓給有改的一方，兩邊都改以這台為準
export function merge(b, mine, theirs) {
  b = b || { ...defaults() }; // 沒有上次的內容就跟預設值比，免得用空白設定蓋掉原本的設定
  theirs = theirs || { contacts: [], sent: [], settings: {} };
  const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const pick = (B, M, T) => (same(M, B) ? T : M); // undefined 代表刪除
  const list = (k) => {
    const map = (l) => new Map((l || []).map((x) => [x.id, x])), B = map(b[k]), M = map(mine[k]), T = map(theirs[k]);
    return [...new Set([...M.keys(), ...T.keys()])].map((id) => pick(B.get(id), M.get(id), T.get(id))).filter(Boolean);
  };
  const settings = {};
  for (const k of new Set([...Object.keys(mine.settings || {}), ...Object.keys(theirs.settings || {})])) {
    const v = pick((b.settings || {})[k], (mine.settings || {})[k], (theirs.settings || {})[k]);
    if (v !== undefined) settings[k] = v;
  }
  return { contacts: list('contacts'), sent: list('sent').sort((x, y) => String(y.date).localeCompare(String(x.date))).slice(0, 500), settings };
}

async function api(method, body, extra = {}) {
  const res = await fetch('/api/data', { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, ...extra });
  return { status: res.status, ...(await res.json().catch(() => ({}))) };
}

async function push() {
  for (let i = 0; dirty && i < 4; i++) {
    dirty = false; setStatus('saving');
    const sending = snapshot();
    let r; try { r = await api('PUT', { data: sending, rev }); } catch { r = { status: 0 }; }
    if (r.status === 200) { rev = r.rev; base = sending; continue; }
    dirty = true;
    if (r.status === 409) { fill(merge(base, snapshot(), r.data)); rev = r.rev; base = r.data; onChange('data'); continue; }
    setStatus(r.status === 401 ? 'expired' : r.error === 'full' ? 'full' : r.error === 'large' ? 'large' : 'failed');
    return false;
  }
  setStatus(dirty ? 'failed' : 'saved');
  return !dirty;
}
const flush = () => { clearTimeout(timer); running = (running || Promise.resolve()).then(push); return running; };

export function persist() {
  if (account.mode === 'local') return save(state);
  if (account.mode !== 'cloud') return undefined;
  dirty = true; setStatus('saving');
  clearTimeout(timer); timer = setTimeout(flush, 800);
  return undefined;
}
export const retry = () => { dirty = true; return flush(); };

async function pull() {
  const r = await api('GET');
  if (r.status !== 200) throw new Error(r.error || 'drive');
  pulledAt = Date.now();
  return r;
}

// 只問網站有沒有登入功能、現在是誰，不讀取資料。沒有網路時用上次記下的
export async function siteLogin() {
  if (isNative()) return { enabled: false, email: null };
  try { const r = await fetch('/api/me'); if (r.ok) { const me = await r.json(); return { enabled: Boolean(me.enabled), email: me.email || null }; } } catch { /* 沒有網路 */ }
  try { return { enabled: localStorage.getItem(HAS_LOGIN) === '1', email: null }; } catch { return { enabled: false, email: null }; }
}

// 開網頁時呼叫：決定狀態並載入資料
export async function init(s, changed, readable = true) {
  state = s; onChange = changed;
  if (isNative()) { if (!readable) { account.mode = 'error'; account.status = 'device'; } return; } // App 還沒有登入功能
  const again = account.status === 'offline';
  let me = null, known = false;
  try { const r = await fetch('/api/me'); if (r.ok) me = await r.json(); } catch { /* 沒有網路 */ }
  try { if (me) { if (me.enabled) localStorage.setItem(HAS_LOGIN, '1'); else localStorage.removeItem(HAS_LOGIN); } known = localStorage.getItem(HAS_LOGIN) === '1'; } catch { /* 瀏覽器不給存 */ }
  account.enabled = known || Boolean(me?.enabled);
  if (!me) {
    if (known && !hasLocal()) { fill(null); account.mode = 'error'; account.status = 'offline'; }
    return;
  }
  if (again) { account.mode = 'local'; account.status = 'saved'; fill(load()); } // 剛才沒有網路，現在重新來過
  if (!account.enabled) return;
  let pending = null;
  try { pending = JSON.parse(sessionStorage.getItem(PENDING)); sessionStorage.removeItem(PENDING); } catch { /* 沒有就算了 */ }
  if (!me.email) {
    if (hasLocal()) return; // 舊資料先照常使用，等登入後再搬
    account.mode = 'guest'; useMemoryImages(true); fill(pending && pending.data);
    return;
  }
  account.email = me.email;
  if (hasLocal()) account.legacy = load();
  try {
    const r = await pull();
    rev = r.rev; base = r.data; account.mode = 'cloud';
    fill(pending ? merge(pending.base, pending.data, r.data) : r.data);
    if (pending || !r.data) { dirty = true; flush(); }
  } catch (e) {
    // 讀不到雲端就不能讓使用者編輯，不然會用空白資料蓋掉原本的
    fill(null); account.mode = 'error'; account.status = e.message === 'login' ? 'expired' : 'failed';
    if (pending) sessionStorage.setItem(PENDING, JSON.stringify(pending));
  }
}

export function login() {
  if ((account.mode === 'guest' && (state.contacts.length || state.sent.length || state.settings.signature)) || (account.mode === 'cloud' && dirty)) {
    try { sessionStorage.setItem(PENDING, JSON.stringify({ data: snapshot(), base })); } catch { /* 存不下就算了 */ }
  }
  leaving = true;
  location.href = '/api/auth/login';
}

// 登入功能推出前存在這台裝置的資料：搬進帳號，或直接刪除
export async function moveLegacy(keep) {
  if (keep) { fill(merge(null, snapshot(), account.legacy)); dirty = true; if (!await flush()) return false; }
  clearLocal(); account.legacy = null;
  return true;
}

async function wipe() { // 這台裝置上的東西全部清掉
  leaving = true; dirty = false; clearTimeout(timer);
  clearLocal(); try { sessionStorage.clear(); } catch { /* 沒有就算了 */ }
  await clearImages().catch(() => {});
  fill(null);
}
// 回傳 'unsaved' 表示還有東西沒存上去，要先問使用者
export async function logout(force = false) {
  if (!force && account.mode === 'cloud' && (dirty || running) && !await flush()) return 'unsaved';
  const r = await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
  if (!r || !r.ok) return 'failed'; // 沒連上網路時 Cookie 清不掉，不能假裝已經登出
  await wipe(); channel?.postMessage('logout');
  location.replace('/?login=out');
  return 'ok';
}
export async function removeCloud() {
  clearTimeout(timer); dirty = false; await running;
  const r = await api('DELETE').catch(() => ({ status: 0 }));
  if (r.status !== 200) return false;
  await wipe(); channel?.postMessage('logout');
  location.replace('/?login=deleted');
  return true;
}

let leaving = false;
if (channel) channel.onmessage = async (e) => { if (e.data === 'logout' && account.email) { await wipe(); location.replace('/?login=out'); } }; // 別的分頁登出，這裡也清掉
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); }); // 按「上一頁」不要看到登出前的畫面
addEventListener('beforeunload', (e) => { if (!leaving && account.mode === 'cloud' && dirty) e.preventDefault(); });
document.addEventListener('visibilitychange', async () => {
  if (account.mode !== 'cloud' || leaving) return;
  if (document.visibilityState === 'hidden') { if (dirty) flush(); return; }
  if (dirty || account.status !== 'saved' || Date.now() - pulledAt < 60000) return; // 回到網頁時，拿別台裝置的新內容
  try { const r = await pull(); if (r.rev !== rev && !dirty) { rev = r.rev; base = r.data; fill(r.data); onChange('data'); } } catch { /* 下次再試 */ }
});
