import assert from 'node:assert/strict';
import { LIBRARY, THEMES } from '../public/js/library.js';
import { sceneCount, autoStyle, SPECIALS, specialCount } from '../public/js/scenes.js';
import { INK_FLOWERS, inkCount } from '../public/js/inkflowers.js';
import { PEARLS } from '../public/js/pearls.js';
import { composeTemplate, anyCard, TONES, WEATHER_OCCASIONS } from '../public/js/greetings.js';
import { occasionsOfYear } from '../public/js/holidays.js';
import { OCCASIONS, TONES as SERVER_TONES } from '../src/shared.js';
const all = [...occasionsOfYear(2027), ...Object.values(WEATHER_OCCASIONS), anyCard('2027-01-01'), anyCard('2027-01-01', '生日快樂'), anyCard('2027-01-01', '恭喜您')];
const seen = new Set();
for (const o of all) { const st = Array.from({ length: sceneCount(o.id) }, (_, v) => autoStyle(o.id, v)); assert.equal(new Set(st).size, st.length, `同一場合畫風重複 ${o.id}`); }
for (const o of all) { assert.ok(OCCASIONS[o.id], o.id); assert.ok(LIBRARY[o.id], `沒有問候語 ${o.id}`); assert.ok(sceneCount(o.id) >= 2, `插畫不夠 ${o.id}`); }
for (const [id, v] of Object.entries(LIBRARY)) for (const t of [...v.f, ...v.c, ...v.h]) {
  assert.ok(t.length >= 10 && t.length <= 60, `${id} 長度 ${t}`); assert.ok(!seen.has(t), `重複 ${t}`); seen.add(t);
}
for (const t of THEMES) for (const x of [...(t.f || []), ...(t.c || []), ...(t.h || [])]) { assert.ok(!seen.has(x), `重複 ${x}`); seen.add(x); }
for (const t of Object.keys(TONES)) assert.ok(SERVER_TONES[t], `小伺服器不認得語氣 ${t}`);
for (const o of all) for (const tone of Object.keys(TONES)) {
  const used = [];
  for (let i = 0; i < 6; i++) { const t = composeTemplate(o, tone, used); assert.ok(t); used.push(t); }
  const n = LIBRARY[o.id][{ formal: 'f', casual: 'c', funny: 'h' }[tone]].length;
  assert.ok(n >= 3, `${o.id} ${tone} 句子不夠`);
  assert.ok(!used.some((t) => t.includes('undefined')));
  assert.equal(new Set(used.slice(0, n)).size, n);
}
// 每張插畫的主角只能出現一次：同一段場景程式不能用在兩個地方
const src = (await import('node:fs')).readFileSync(new URL('../public/js/scenes.js', import.meta.url), 'utf8').split('const S = {')[1].split('\n};')[0];
const BACK = new Set(['sky', 'hills', 'table', 'clouds', 'stars', 'water', 'put', 'many', 'sunAt', 'snowfall', 'rainfall', 'petals', 'birds', 'gusts', 'bouquet', 'L', 'path', 'lin', 'dot', 'oval', 'star', 'heart', 'leaf', 'r', 'c', 'W', 'H', 'x', 'y', 'q', 'i', 't', 'f', 'field', 'lantern', 'GREEN', 'SNOW', 'GOLD', 'NIGHTH', 'moon', 'city', 'tree', 'mug', 'gift', 'confetti', 'rays']);
const heroes = {};
for (const m of src.matchAll(/(?:put\([^()]*?|\], |, )\b([a-z][A-Za-z0-9]+)(?=[,)\]])/g)) if (!BACK.has(m[1])) heroes[m[1]] = (heroes[m[1]] || 0) + 1;
const again = Object.entries(heroes).filter(([k, n]) => n > 1 && !['true', 'null', 'pomelo', 'haystack', 'sheep', 'balloonAir'].includes(k));
assert.deepEqual(again, [], '插畫主角重複');
// 第二批（scenes-more.js）：每個場合 2 張，主角不能和第一批或彼此重複
const more = (await import('node:fs')).readFileSync(new URL('../public/js/scenes-more.js', import.meta.url), 'utf8').split('const S = {')[1].split('\n  };')[0];
for (const [, name] of more.matchAll(/\bmid\((\w+)/g)) { assert.ok(!heroes[name], `插畫主角重複 ${name}`); heroes[name] = 1; }
for (const line of more.trim().split('\n')) assert.equal([...line.matchAll(/\bmid\(/g)].length, 2, line.slice(0, 40));
for (const [id] of INK_FLOWERS) assert.equal(inkCount(id), 4);
assert.equal(PEARLS.length, 12);
for (const k of [0, 1]) assert.equal(new Set(PEARLS.map((x) => x[k])).size, 12, '戴珍珠耳環的動物：動物和材質都不能重複');
console.log(`插畫主角 ${Object.keys(heroes).length} 種，沒有重複`);
console.log(`問候語 ${seen.size} 句、場合 ${Object.keys(OCCASIONS).length} 種，測試通過`);
// README 裡的數字和檔案表要跟程式一致，忘記更新時這裡會提醒
const fs = await import('node:fs');
const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const scenes = Object.keys(OCCASIONS).reduce((n, id) => n + sceneCount(id), 0) + SPECIALS.flatMap((g) => g[1]).reduce((n, [id]) => n + specialCount(id), 0);
assert.ok(readme.includes(`${seen.size} 句`), `README 的問候語數量要改成 ${seen.size} 句`);
assert.ok(readme.includes(`${scenes} 張插畫`), `README 的插畫數量要改成 ${scenes} 張插畫`);
for (const f of fs.readdirSync(new URL('../public/js', import.meta.url))) assert.ok(readme.includes(`public/js/${f}`), `README 的檔案表少了 public/js/${f}`);
console.log('README 和程式一致');
// 離線清單：網頁用到的檔案都要在 sw.js 裡，少一個沒有網路時就打不開；多寫不存在的檔案則會裝不起來
const shell = [...fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8').split('const SHELL = [')[1].split('];')[0].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const need = ['js', 'css', 'icons', 'art'].flatMap((d) => fs.readdirSync(new URL(`../public/${d}`, import.meta.url)).map((f) => `/${d}/${f}`));
assert.deepEqual([...shell].sort(), ['/', '/privacy', '/manifest.webmanifest', ...need].sort(), 'public/sw.js 的 SHELL 要和實際檔案一致');
console.log(`離線檔案 ${shell.length} 個，清單一致`);
// 檔案指紋：網頁用它發現新舊檔案混在一起，忘記更新會讓大家一直重新載入
const { stamped } = await import('./stamp.mjs');
const { now: page, next } = stamped();
assert.ok(page === next, 'public/js 或 public/css 改過了，請執行 node tests/stamp.mjs');
console.log('檔案指紋一致');
// 字體：每一種都要有檔案和 OFL 授權全文
const { FONTS, EMOJI, fontFolder } = await import('../public/js/fonts.js');
const dir = new URL('../public/fonts/', import.meta.url);
for (const f of [...FONTS, [...EMOJI, '', 400, 400]]) {
  const folder = fontFolder(f[0]);
  assert.match(fs.readFileSync(new URL(`${folder}/LICENSE.txt`, dir), 'utf8'), /SIL OPEN FONT LICENSE Version 1\.1/i, f[1]);
  for (const w of [f[4], f[5]]) assert.ok(fs.readFileSync(new URL(`${folder}/${w}.css`, dir), 'utf8').includes(`'${f[2]}'`), `${f[1]} ${w}`);
}
assert.deepEqual(fs.readdirSync(dir).sort(), [...new Set([...FONTS, EMOJI].map((f) => fontFolder(f[0])))].sort(), '字體資料夾和清單不一致');
assert.ok(readme.includes(`${FONTS.length} 種可商用的開源字體`), 'README 的字體數量要更新');
console.log(`字體 ${FONTS.length} 種，都有 OFL 授權`);
// 政策或授權清單改了，要記得更新日期和「這次改了什麼」，因為使用者會看到同意跳窗
globalThis.document = { querySelector: () => null };
const { PRIVACY, UPDATED, LICENSES_UPDATED, CHANGES } = await import('../public/js/legal.js');
const { fingerprint, versions } = await import('../public/js/consent.js');
const legalNow = fingerprint([PRIVACY(true), PRIVACY(false), PRIVACY(false, true), versions(false, false).licenses]);
assert.equal(legalNow, '1vkaan5', `政策或授權清單有改：請更新 legal.js 的 UPDATED 或 LICENSES_UPDATED，以及 CHANGES，再把這裡改成 ${legalNow}`);
for (const d of [UPDATED, LICENSES_UPDATED]) assert.match(d, /^\d{4} 年 \d{1,2} 月 \d{1,2} 日$/);
assert.ok(CHANGES.length > 0);
console.log('政策、授權清單和更新日期一致');
