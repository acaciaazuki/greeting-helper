// 電腦版 App（PWA）：離線使用、安裝到桌面、先把字體下載好。離線的規則寫在 public/sw.js。
import { pickFont, fontFolder, EMOJI } from './fonts.js';
import { isNative } from './device.js';

// 目前可以怎麼安裝。env 由 installState() 帶入，分開寫是為了測試
export function installWay({ native, standalone, installed, prompt, ua, touch }) {
  if (native) return 'native';
  if (standalone || installed) return 'installed';
  if (prompt) return 'prompt';
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return 'ios'; // iPad 會自稱是 Mac
  if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua)) return 'mac';
  return 'other';
}

let waiting = null, installed = false, changed = () => {};
export const installState = () => installWay({
  native: isNative(), installed, prompt: Boolean(waiting), ua: navigator.userAgent, touch: navigator.maxTouchPoints || 0,
  standalone: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
});

export function startPwa(onChange) {
  if (isNative()) return; // App 的檔案本來就在手機裡
  changed = onChange;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); waiting = e; changed(); }); // 先留著，等使用者按「安裝」
  addEventListener('appinstalled', () => { waiting = null; installed = true; changed(); });
}
// 使用者同意後才把離線用的檔案存進瀏覽器
export function startOffline() {
  if (!isNative() && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {}); // 不支援就照一般網頁使用
}

export async function install() {
  const e = waiting; if (!e) return;
  waiting = null; // 這個事件只能用一次
  await e.prompt();
  installed = (await e.userChoice).outcome === 'accepted';
  changed();
}

// ---------- 離線字體 ----------
const FONT_CACHE = 'greeting-helper-fonts'; // 要和 sw.js 一樣
export const canSaveFont = () => !isNative() && 'caches' in globalThis && 'serviceWorker' in navigator;

// 把一種字體（加表情符號）的檔案全部存進瀏覽器；已經有的不重複下載
export async function saveFont(id, progress = () => {}) {
  const f = pickFont(id), folder = fontFolder(f[0]), cache = await caches.open(FONT_CACHE);
  const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error('font'); return r; };
  const sheets = [...new Set([`${folder}/${f[4]}`, `${folder}/${f[5]}`, `${EMOJI[0]}/400`])].map((s) => new URL(`/fonts/${s}.css`, location.origin).href);
  const files = new Set();
  for (const url of sheets) {
    const r = await get(url); await cache.put(url, r.clone());
    for (const m of (await r.text()).matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)) files.add(new URL(m[1], url).href);
  }
  const todo = [...files]; let done = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let url; (url = todo.shift());) {
      if (!await cache.match(url)) await cache.put(url, await get(url));
      progress(Math.round(++done / files.size * 100));
    }
  }));
}
