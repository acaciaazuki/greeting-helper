// 檢查 AI 額度的保護：只收網站自己送來的 POST，太密集或超過每天上限時會擋下來，而且擋下來就不會用到 AI
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker, { Usage } from '../src/worker.js';
import { visitor } from '../src/usage.js';

// 假的 Cloudflare 計數器儲存空間
function fakeUsage() {
  const box = new Map(), store = {
    box, alarmAt: null,
    async get(k) { return structuredClone(box.get(k)); },
    async put(k, v) { for (const [a, b] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) box.set(a, structuredClone(b)); },
    async deleteAll() { box.clear(); }, async setAlarm(t) { store.alarmAt = t; },
  };
  const one = new Usage({ storage: store });
  return { store, one, idFromName: (n) => n, get: (n) => { assert.equal(n, 'all'); return { fetch: (url, init) => one.fetch(new Request(url, init)) }; } };
}

let used = 0, left = 2;
const env = {
  USAGE: fakeUsage(), DAILY_IMAGE: 50, DAILY_TEXT: 50, DAILY_SITE: 9000,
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

// ---------- 每天的上限 ----------
const realNow = Date.now;
let clock = Date.UTC(2026, 11, 25, 3), verdict = 'OK', brokenText = false;
Date.now = () => clock;
let runs = [];
const day = (more = {}) => { runs = []; return { USAGE: fakeUsage(), DAILY_IMAGE: 2, DAILY_TEXT: 3, DAILY_SITE: 9000,
  AI: { run: async (model, input) => { runs.push([model, input]); if (input.prompt) return { image: btoa('jpg') }; if (Array.isArray(input.messages[0].content)) return { response: verdict }; return { response: brokenText && !/qwen/.test(model) ? '' : '冬至快樂。' }; } }, ...more }; };
const ask = async (e, kind, ip = '203.0.113.7') => {
  const res = await worker.fetch(new Request(`${SITE}/api/${kind === 'image' ? 'image' : 'greeting'}`, { method: 'POST', headers: { origin: SITE, 'cf-connecting-ip': ip }, body: JSON.stringify(kind === 'image' ? image : text) }), e);
  return res.ok ? 'ok' : (await res.json()).error;
};
const draws = () => runs.filter(([, i]) => i.prompt).length;

let e = day();
assert.deepEqual([await ask(e, 'image'), await ask(e, 'image'), await ask(e, 'image')], ['ok', 'ok', 'daily'], '同一個人第 3 張要擋下來');
assert.equal(draws(), 2, '超過上限不能用到 AI');
assert.equal(await ask(e, 'text'), 'ok', '圖片用完，還是可以寫問候語');
assert.equal(await ask(e, 'image', '198.51.100.9'), 'ok', '別人不受影響');
assert.ok(![...e.USAGE.store.box].flat().map((x) => JSON.stringify(x)).join().includes('203.0.113'), '不能存 IP');

// 早上 8 點（世界標準時間 0 點）前一刻還是擋，過了就恢復，昨天的紀錄也刪掉
clock = Date.UTC(2026, 11, 25, 23, 59, 59); assert.equal(await ask(e, 'image'), 'daily');
clock = Date.UTC(2026, 11, 26, 0, 0, 0); assert.equal(await ask(e, 'image'), 'ok');
assert.equal(e.USAGE.store.box.size, 2, '昨天的代碼要刪掉');
await e.USAGE.one.alarm(); assert.equal(e.USAGE.store.box.size, 2, '今天的紀錄不能提早刪');
clock = e.USAGE.store.alarmAt; await e.USAGE.one.alarm(); assert.equal(e.USAGE.store.box.size, 0, '隔天沒有人用也要刪掉');

// 同時送很多次，不會多給
e = day(); assert.equal((await Promise.all(Array.from({ length: 20 }, () => ask(e, 'text')))).filter((x) => x === 'ok').length, 3, '同時送 20 次只能過 3 次');

// 全站上限：換再多 IP 也不能超過
e = day({ DAILY_SITE: 1000 });
const many = []; for (let i = 0; i < 6; i++) many.push(await ask(e, 'image', `198.51.100.${i}`));
assert.deepEqual(many, ['ok', 'ok', 'quota', 'quota', 'quota', 'quota']); assert.equal(draws(), 2);

// 一直畫不好時最多畫 2 次；重畫只算全站，不算這個人的次數；全站不夠時就用第一張
verdict = 'WEIRD'; e = day(); assert.equal(await ask(e, 'image'), 'ok'); assert.equal(draws(), 2); assert.equal(await ask(e, 'image'), 'ok'); assert.equal(await ask(e, 'image'), 'daily');
e = day({ DAILY_SITE: 400 }); assert.equal(await ask(e, 'image'), 'ok'); assert.equal(draws(), 1); verdict = 'OK';

// 主要模型關掉先思考；寫不出來才用備用模型，備用模型比較貴，也要算進全站
e = day(); await ask(e, 'text'); assert.equal(runs.length, 1); assert.equal(runs[0][1].chat_template_kwargs.enable_thinking, false);
brokenText = true; e = day({ DAILY_SITE: 180 }); assert.equal(await ask(e, 'text'), 'ok'); assert.equal(runs.length, 2); assert.equal(await ask(e, 'text'), 'quota'); assert.equal(runs.length, 3, '全站不夠時不能用備用模型'); brokenText = false;

// 內容不對的請求不算次數；計數器壞掉或沒設定數字時要停用 AI，不能變成沒有上限
e = day(); assert.equal((await worker.fetch(new Request(`${SITE}/api/image`, { method: 'POST', headers: { origin: SITE }, body: '{"occasion":"x"}' }), e)).status, 400); assert.equal(e.USAGE.store.box.size, 0);
for (const bad of [{ USAGE: undefined }, { DAILY_IMAGE: undefined }, { DAILY_SITE: 'abc' }, { DAILY_IMAGE: 0 }]) { e = day(bad); assert.notEqual(await ask(e, 'image'), 'ok'); assert.equal(runs.length, 0, JSON.stringify(bad)); }

// IPv6 只看前半段：後半段一直換也算同一個人
const who = (ip) => visitor(new Request(SITE, { headers: { 'cf-connecting-ip': ip } }));
assert.equal(who('2001:B011:0:12::1'), who('2001:b011:0000:0012:aaaa:bbbb:cccc:dddd')); assert.equal(who('2001:b011:0:12::1'), '2001:b011:0:12');
assert.notEqual(who('2001:b011:0:12::1'), who('2001:b011:0:13::1')); assert.equal(who('2001:db8::1'), '2001:db8:0:0'); assert.equal(who('203.0.113.7'), '203.0.113.7');
Date.now = realNow;

// 正式和預覽的設定都要接上計數器，預覽的上限要比正式小
const conf = JSON.parse(fs.readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''));
for (const c of [conf, conf.previews]) { assert.equal(c.durable_objects.bindings[0].class_name, 'Usage'); for (const k of ['DAILY_IMAGE', 'DAILY_TEXT', 'DAILY_SITE']) assert.ok(c.vars[k] > 0, k); }
assert.ok(conf.vars.DAILY_SITE < 10000 && conf.previews.vars.DAILY_SITE < conf.vars.DAILY_SITE);
const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
assert.ok(readme.includes(`一天最多請 AI 畫 ${conf.vars.DAILY_IMAGE} 張圖、寫 ${conf.vars.DAILY_TEXT} 句`), 'README 的每日上限要跟 wrangler.jsonc 一樣');
console.log('AI 額度保護正常');
