// 這台裝置上的儲存：localStorage 放聯絡人和紀錄（只在沒有登入功能或還沒搬家時使用），IndexedDB 放 AI 畫過的圖。
// 登入後的資料由 account.js 存到使用者的 Google 帳號。iOS App 不用 localStorage，改存成檔案（device.js）。
import { isNative, fileStore } from './device.js';

const KEY = 'greeting-helper:v1';

export const defaults = () => ({
  contacts: [],
  sent: [], // { contactId, occasionId, date, text }
  settings: { useAI: true, myCity: '', imageStyle: 'watercolor', signature: '' },
});

// iOS 讀檔要等，所以開啟時先讀進來放在 appText，之後 load() 就能直接用
let files = null, appText = null, saveFailed = () => {};
export const onSaveFailed = (fn) => { saveFailed = fn; };
// 回傳 false 表示檔案讀不到：這時不能存檔，免得蓋掉原本的資料
export async function openStore(store) {
  if (!store && !isNative()) return true;
  try { const f = store || fileStore(); appText = await f.read(); files = f; return true; } catch { return false; }
}
const rawText = () => (files || isNative() ? appText : localStorage.getItem(KEY));

export function load() {
  try {
    const raw = rawText();
    return raw ? { ...defaults(), ...JSON.parse(raw) } : defaults();
  } catch { return defaults(); }
}

export function save(state) {
  const text = JSON.stringify(state);
  if (files) { appText = text; return files.write(text).catch(() => saveFailed()); }
  if (isNative()) return saveFailed(); // 檔案沒讀成功，不能寫
  try { localStorage.setItem(KEY, text); } catch { saveFailed(); }
  return undefined;
}

export const hasLocal = () => { try { const d = JSON.parse(rawText()); return Boolean(d && ((d.contacts || []).length || (d.sent || []).length || (d.settings || {}).signature)); } catch { return false; } };
export const clearLocal = () => { if (files) return save(defaults()); try { localStorage.removeItem(KEY); } catch { /* 沒有就算了 */ } };

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function exportBackup(state) {
  return new Blob([JSON.stringify({ app: 'greeting-helper', version: 1, ...state }, null, 2)], { type: 'application/json' });
}

export function importBackup(text) {
  const data = JSON.parse(text);
  if (data.app !== 'greeting-helper') throw new Error('這不是問候小幫手的備份檔');
  const base = defaults();
  return {
    contacts: Array.isArray(data.contacts) ? data.contacts : base.contacts,
    sent: Array.isArray(data.sent) ? data.sent : base.sent,
    settings: { ...base.settings, ...(data.settings || {}) },
  };
}

// ---------- 圖片快取：每張都留著，可以挑回來用；太多時自動刪掉最舊的----------
function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('greeting-helper-images', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('images');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// 沒登入時圖片只放記憶體，關掉網頁就消失
let memory = null;
export const useMemoryImages = (on) => { memory = on ? new Map() : null; };

export const MAX_IMAGES = 100;
// 編號是「場合-年-畫風#時間」；沒有時間的是以前版本存的，當成最舊
const madeAt = (key) => Number(key.split('#')[1] || 0);
const inDb = async (mode, job) => {
  const d = await db();
  try {
    return await new Promise((resolve, reject) => {
      const tx = d.transaction('images', mode), r = job(tx.objectStore('images'));
      tx.oncomplete = () => resolve(r?.result); tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally { d.close(); }
};
// 開頭符合的圖片編號，新的在前。讀不到就當成沒有
export async function imageKeys(prefix = '') {
  const all = memory ? [...memory.keys()] : await inDb('readonly', (s) => s.getAllKeys()).catch(() => []);
  return all.filter((k) => k.startsWith(prefix)).sort((a, b) => madeAt(b) - madeAt(a));
}
export const getImage = async (key) => (memory ? memory.get(key) : await inDb('readonly', (s) => s.get(key)).catch(() => null)) || null;
async function trimImages(keep) {
  const old = (await imageKeys()).slice(keep);
  if (memory) old.forEach((k) => memory.delete(k));
  else if (old.length) await inDb('readwrite', (s) => { old.forEach((k) => s.delete(k)); });
}
// 多存一張，不會蓋掉之前的。存不下時刪掉一半舊的再試一次；還是不行就算了，圖片照樣可以用
export async function addImage(name, blob) {
  const put = async () => { const key = `${name}#${Date.now()}`; if (memory) memory.set(key, blob); else await inDb('readwrite', (s) => { s.put(blob, key); }); };
  try {
    try { await put(); } catch { await trimImages(Math.floor((await imageKeys()).length / 2)); await put(); }
    await trimImages(MAX_IMAGES);
    return true;
  } catch { return false; }
}

export async function clearImages() {
  if (memory) memory.clear();
  const d = await db();
  return new Promise((resolve) => {
    const tx = d.transaction('images', 'readwrite');
    tx.objectStore('images').clear();
    tx.oncomplete = () => resolve(true);
  });
}
