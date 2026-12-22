// 所有個人資料只存在這台裝置：聯絡人和傳過的紀錄放 localStorage，圖片放 IndexedDB。
const KEY = 'greeting-helper:v1';

const defaults = () => ({
  contacts: [],
  sent: [], // { contactId, occasionId, date, text }
  settings: { useAI: true, myCity: '', imageStyle: 'watercolor', signature: '' },
});

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...defaults(), ...JSON.parse(raw) } : defaults();
  } catch { return defaults(); }
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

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

// ---------- 圖片快取（同一個節日重複使用，不用每次重畫）----------
function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('greeting-helper-images', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('images');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getImage(key) {
  const d = await db();
  return new Promise((resolve) => {
    const r = d.transaction('images').objectStore('images').get(key);
    r.onsuccess = () => resolve(r.result || null);
    r.onerror = () => resolve(null);
  });
}

export async function putImage(key, blob) {
  const d = await db();
  return new Promise((resolve) => {
    const tx = d.transaction('images', 'readwrite');
    tx.objectStore('images').put(blob, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

export async function clearImages() {
  const d = await db();
  return new Promise((resolve) => {
    const tx = d.transaction('images', 'readwrite');
    tx.objectStore('images').clear();
    tx.oncomplete = () => resolve(true);
  });
}
