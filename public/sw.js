// 離線使用：有網路時一律拿最新的檔案，斷網時才用存起來的，所以更新網站不用改版本號。
// 只存網站的程式、圖示和字體。/api/ 完全不碰：登入、聯絡人和 AI 的內容不會存進這裡。
const APP = 'greeting-helper-app', FONTS = 'greeting-helper-fonts';

// 開啟網站需要的檔案。新增檔案時要加進來，tests/library.test.mjs 會檢查
const SHELL = [
  '/', '/privacy', '/css/style.css', '/manifest.webmanifest',
  '/js/account.js', '/js/app.js', '/js/card.js', '/js/consent.js', '/js/device.js', '/js/fonts.js', '/js/greetings.js', '/js/holidays.js', '/js/i18n.js', '/js/icons.js', '/js/inkflowers.js', '/js/ics.js',
  '/js/legal.js', '/js/library.js', '/js/library-intl.js', '/js/lunar.js', '/js/pearls.js', '/js/pwa.js', '/js/scenes.js', '/js/scenes-more.js', '/js/store.js', '/js/styles.js', '/js/texts.js', '/js/texts-legal.js', '/js/weather.js',
  '/art/vase.webp', '/art/night.webp',
  '/icons/icon.svg', '/icons/icon-180.png', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png',
];
const good = (res) => res.ok && res.type === 'basic' && !res.redirected;

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(APP);
  // 少一個檔案就打不開，所以全部成功才算安裝好；失敗時瀏覽器下次會再試
  const all = await Promise.all(SHELL.map(async (path) => { const res = await fetch(path, { cache: 'reload' }); if (!good(res)) throw new Error(path); return [path, res]; }));
  await Promise.all(all.map(([path, res]) => cache.put(path, res)));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const cache = await caches.open(APP);
  for (const req of await cache.keys()) if (!SHELL.includes(new URL(req.url).pathname)) await cache.delete(req);
  await self.clients.claim();
})()));

async function newest(e, name, key, backup) {
  const cache = await caches.open(name);
  try {
    const res = await fetch(e.request);
    if (key && good(res)) { const copy = res.clone(); e.waitUntil(cache.put(key, copy).catch(() => {})); }
    return res;
  } catch (err) {
    const saved = (key && await cache.match(key)) || (backup && await cache.match(backup));
    if (saved) return saved;
    throw err;
  }
}
async function savedFirst(e, key) { // 字體檔很多而且不會變，存過就不再下載
  const cache = await caches.open(FONTS), saved = await cache.match(key);
  if (saved) return saved;
  const res = await fetch(e.request);
  if (good(res)) { const copy = res.clone(); e.waitUntil(cache.put(key, copy).catch(() => {})); }
  return res;
}

self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url), path = url.pathname;
  if (request.method !== 'GET' || url.origin !== self.location.origin || path.startsWith('/api/') || path === '/sw.js') return;
  if (path.startsWith('/fonts/')) e.respondWith(path.endsWith('.woff2') ? savedFirst(e, path) : newest(e, FONTS, path));
  else if (request.mode === 'navigate') e.respondWith(newest(e, APP, SHELL.includes(path) ? path : null, '/'));
  else if (SHELL.includes(path)) e.respondWith(newest(e, APP, path));
});
