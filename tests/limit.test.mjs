// 檢查 AI 額度的保護：只收網站自己送來的 POST，同一個 IP 太密集時會擋下來，而且擋下來就不會用到 AI
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

let used = 0, left = 2;
const env = {
  AI: { run: async (_, { prompt }) => { used++; return prompt ? { image: btoa('jpg') } : { response: 'OK。' }; } },
  TEXT_LIMIT: { limit: async ({ key }) => { assert.equal(key, '203.0.113.7'); return { success: left-- > 0 }; } },
  IMAGE_LIMIT: { limit: async () => ({ success: left-- > 0 }) },
};
const SITE = 'https://example.test';
const call = (path, { method = 'POST', origin = SITE, body } = {}) => worker.fetch(new Request(SITE + path, {
  method, headers: { 'cf-connecting-ip': '203.0.113.7', ...(origin && { origin }) }, body: method === 'POST' ? JSON.stringify(body) : undefined,
}), env);
const text = { occasion: 'dongzhi', relation: '同事', tone: 'formal', lang: 'zh' }, image = { occasion: 'dongzhi', style: 'watercolor' };

assert.equal((await call('/api/image?occasion=dongzhi&debug=1', { method: 'GET' })).status, 404, '不能用網址直接叫 AI 畫圖');
for (const origin of [null, 'https://evil.test']) assert.equal((await call('/api/greeting', { origin, body: text })).status, 403, '別的網站不能用');
assert.equal(used, 0, '擋下來的不能用到 AI');
assert.equal((await call('/api/greeting', { body: text })).status, 200);
assert.equal((await call('/api/image', { body: image })).status, 200);
const before = used;
for (const [path, body] of [['/api/greeting', text], ['/api/image', image]]) {
  const res = await call(path, { body });
  assert.equal(res.status, 429); assert.equal((await res.json()).error, 'busy');
}
assert.equal(used, before, '太密集時不能用到 AI');
console.log('AI 額度保護正常');
