import assert from 'node:assert/strict';
import { fileStore } from '../public/js/device.js';
import { openStore, load, save, hasLocal, clearLocal, onSaveFailed } from '../public/js/store.js';
import { installWay } from '../public/js/pwa.js';
// 假的 iPhone 檔案系統。strict：改名時不能蓋過已經存在的檔案；broken：指定的動作會失敗
function fakeFs(init = {}, { strict = false, broken = [] } = {}) {
  const files = new Map(Object.entries(init)), key = (p) => p.replace('greeting-helper/', '');
  const act = (name, fn) => async (o) => { assert.equal(o.directory, 'LIBRARY'); await null; if (broken.includes(name)) throw new Error(name); return fn(o); };
  return { files, broken,
    mkdir: act('mkdir', () => { throw new Error('已經有了'); }),
    readdir: act('readdir', () => ({ files: [...files.keys()].map((name) => ({ name })) })),
    readFile: act('readFile', (o) => { if (!files.has(key(o.path))) throw new Error('沒有'); return { data: files.get(key(o.path)) }; }),
    writeFile: act('writeFile', (o) => { files.set(key(o.path), o.data); }),
    deleteFile: act('deleteFile', (o) => { files.delete(key(o.path)); }),
    rename: act('rename', (o) => { const [a, b] = [key(o.from), key(o.to)]; if (!files.has(a) || (strict && files.has(b))) throw new Error('不能改名'); files.set(b, files.get(a)); files.delete(a); }),
  };
}
const A = '{"contacts":[{"id":"a"}]}', B = '{"contacts":[]}';
for (const strict of [false, true]) {
  const fs = fakeFs({}, { strict }), s = fileStore(fs, () => 7);
  assert.equal(await s.read(), null);
  await Promise.all([s.write(A), s.write(B), s.write(A)]); // 連續存檔，最後一次為準
  assert.equal(await s.read(), A); assert.deepEqual([...fs.files.keys()], ['state.json']);
}
let fs = fakeFs({ 'state.json': '{壞', 'state.json.tmp': A }); // 正式檔壞掉：另存備查，並從暫存檔救回
assert.equal(await fileStore(fs, () => 7).read(), A);
assert.deepEqual(Object.fromEntries(fs.files), { 'state.json': A, 'state.json.corrupt-7': '{壞' });
fs = fakeFs({ 'state.json': A, 'state.json.tmp': '{寫到一半' });
assert.equal(await fileStore(fs).read(), A);
fs = fakeFs({ 'state.json.tmp': '{寫到一半' }); assert.equal(await fileStore(fs).read(), null);

// 接上 store.js：讀寫都走檔案，不用 localStorage（這裡沒有 localStorage，用到就會出錯）
globalThis.Capacitor = { isNativePlatform: () => true };
let failed = 0; onSaveFailed(() => { failed++; });
fs = fakeFs({ 'state.json': A }, { broken: ['readFile'] });
assert.equal(await openStore(fileStore(fs)), false); // 檔案在但讀不到
assert.deepEqual(load().contacts, []); save({ contacts: [] });
assert.equal(failed, 1); assert.equal(fs.files.get('state.json'), A, '讀不到時不能蓋掉原本的資料');
fs.broken.length = 0;
assert.equal(await openStore(fileStore(fs)), true); assert.equal(load().contacts[0].id, 'a'); assert.ok(hasLocal());
await save({ ...load(), contacts: [{ id: 'b' }] }); assert.equal(load().contacts[0].id, 'b'); assert.ok(fs.files.get('state.json').includes('"b"'));
fs.broken.push('writeFile'); await save(load()); assert.equal(failed, 2); // 存不進去會通知
fs.broken.length = 0; clearLocal(); assert.ok(!hasLocal());

// 安裝方式
const way = (o) => installWay({ ua: '', touch: 0, ...o });
assert.equal(way({ native: true, prompt: true }), 'native'); assert.equal(way({ standalone: true }), 'installed'); assert.equal(way({ prompt: true }), 'prompt');
const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
assert.equal(way({ ua: mac }), 'mac'); assert.equal(way({ ua: mac, touch: 5 }), 'ios'); assert.equal(way({ ua: 'Windows Firefox/140' }), 'other');
console.log('iOS 儲存和安裝方式測試通過');
