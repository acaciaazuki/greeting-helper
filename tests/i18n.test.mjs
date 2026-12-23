// 檢查英文、日文：介面文字、隱私權政策、授權清單有沒有漏翻，每個場合的問候語夠不夠。
import assert from 'node:assert/strict';
import fs from 'node:fs';
globalThis.document = { querySelector: () => null };
const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const { TEXTS } = await import('../public/js/texts.js');
const { PRIVACY, LICENSES, CHANGES, UPDATED, EFFECTIVE, LICENSES_UPDATED } = await import('../public/js/legal.js');
const { setLang, t, tr, LANGS, SIZES, THEMES_UI } = await import('../public/js/i18n.js');
const { composeTemplate, fullGreeting, anyCard, RELATIONS, TONES, WEATHER_OCCASIONS } = await import('../public/js/greetings.js');
const { linesIn } = await import('../public/js/library-intl.js');
const { occasionsOfYear } = await import('../public/js/holidays.js');
const { THEMES } = await import('../public/js/library.js');
const { FONTS } = await import('../public/js/fonts.js');
const { SPECIALS } = await import('../public/js/scenes.js');
const { ART_STYLES } = await import('../public/js/styles.js');
const { STYLE_GROUPS, wrapText } = await import('../public/js/card.js');
const { greetingMessages, LANGS: SERVER_LANGS } = await import('../src/shared.js');

const CJK = /[\u4e00-\u9fff]/, missing = new Set();
const need = (s) => { if (CJK.test(s) && !TEXTS[s]) missing.add(s); };

// 1. 程式裡每個 t`…`：把 ${…} 換成 {0}、{1} 後要找得到翻譯
function tagged(src) {
  const out = [];
  function template(i) { // i 指向開頭的 ` 後面；回傳 [文字, 結束位置]
    let key = '', n = 0;
    for (;;) {
      if (src[i] === '\\') { key += src[i + 1]; i += 2; } else if (src[i] === '`') return [key, i + 1];
      else if (src[i] === '$' && src[i + 1] === '{') {
        key += `{${n++}}`; i += 2;
        for (let depth = 1; depth;) {
          if (src[i] === '`') { const tag = /(^|[^\w$.])t$/.test(src.slice(0, i)), r = template(i + 1); if (tag) out.push(r[0]); i = r[1]; continue; }
          if (src[i] === '{') depth++; else if (src[i] === '}') depth--;
          i++;
        }
      } else key += src[i++];
    }
  }
  for (const m of src.matchAll(/(?<![\w$.])t`/g)) out.push(template(m.index + 2)[0]);
  return new Set(out);
}
let count = 0;
for (const f of fs.readdirSync(new URL('../public/js/', import.meta.url))) if (!f.startsWith('texts')) for (const k of tagged(read(`public/js/${f}`).replace(/^\s*\/\/.*$/gm, ''))) { need(k); count++; }
assert.ok(count > 200, '沒有抓到程式裡的文字');

// 2. app.js 沒有加 t 的中文，只能是下面這些清單，而且清單裡的字也要有翻譯
const app = read('public/js/app.js').replace(/\/\/.*$/gm, '').replace(/\/\*.*?\*\//g, '');
for (const [, s] of app.matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*)'/g)) if (!s.includes('`') && !['日一二三四五六', '事先寫好', '語言（Language）'].includes(s)) need(s);
for (const s of [...'日一二三四五六', ...Object.values(SIZES), ...Object.values(THEMES_UI), ...RELATIONS, ...Object.values(TONES), ...THEMES.map((x) => x.title), ...ART_STYLES.map((x) => x[1]), ...SPECIALS.flatMap(([g, l]) => [g, ...l.map((x) => x[1])]),
  ...STYLE_GROUPS.flatMap(([g, o]) => [g, ...o.map((x) => x[1])]), ...FONTS.flatMap((f) => [f[1], f[3]]), ...[...read('public/js/weather.js').matchAll(/(\S\S): \[\d/g)].map((m) => m[1])]) need(s);
const all = [...occasionsOfYear(2027), ...Object.values(WEATHER_OCCASIONS), anyCard('2027-01-02')];
for (const o of all) { need(o.name); need(o.wish); }

// 3. 隱私權政策的四種版本和授權清單
for (const login of [true, false]) for (const native of [true, false]) {
  const p = PRIVACY(login, native);
  [...p.summary, ...p.sections.flatMap((s) => [s.title, ...s.blocks.flat()])].forEach(need);
}
[...CHANGES, UPDATED, EFFECTIVE, LICENSES_UPDATED].forEach(need);
for (const [title, items] of LICENSES) { need(title); for (const [name, text, , label] of items) { const m = !TEXTS[name] && name.match(/^(.+)（(.+)）$/); (m ? [m[1], m[2]] : [name]).forEach(need); need(text); need(label); } }
assert.deepEqual([...missing], [], '這些文字還沒有翻成英文和日文，請加進 public/js/texts.js 或 texts-legal.js');

// 4. 翻譯本身：兩種語言都有、{0} 一樣多、網址沒有掉、英文裡沒有中文字
const slots = (s) => (s.match(/\{\w+\}|https:\/\/[^\s）)、，。]+/g) || []).sort().join();
for (const [zh, pair] of Object.entries(TEXTS)) {
  assert.ok(pair.length === 2 && pair.every(Boolean), `缺翻譯：${zh}`);
  for (const x of pair) assert.equal(slots(x), slots(zh), `{0} 或網址對不上：${zh}`);
  assert.ok(!CJK.test(pair[0]), `英文裡有中文：${pair[0]}`);
}

// 5. 問候語：每個場合、每種語氣至少兩句，換一句不會重複
const seen = { en: new Set(), ja: new Set() };
for (const lang of ['en', 'ja']) {
  setLang(lang);
  for (const o of [...all, ...THEMES.map((x) => anyCard('2027-01-02', x.title))]) for (const tone of Object.keys(TONES)) {
    const list = linesIn(lang, o.id, tone, o.wish);
    assert.ok(list?.length >= (o.id === 'qingming' && tone === 'funny' ? 1 : 2), `${lang} ${o.id} ${tone} 句子不夠`);
    for (const x of list) { seen[lang].add(x); assert.ok(x.length <= (lang === 'en' ? 110 : 60), `太長：${x}`); assert.ok(lang === 'en' ? !CJK.test(x) : /[ぁ-んァ-ン]/.test(x), `語言不對：${x}`); }
    if (list.length > 1) { const a = composeTemplate(o, tone), b = composeTemplate(o, tone, list); assert.ok(list.includes(a)); assert.notEqual(b, list.at(-1)); }
  }
}
setLang('ja'); assert.equal(fullGreeting('王部長', 'formal', 'X'), '王部長\nX'); assert.equal(fullGreeting('小林', 'casual', 'X'), '小林さん、X');
setLang('en'); assert.equal(fullGreeting('Amy', 'formal', 'X'), 'Dear Amy,\nX'); assert.equal(t`聯絡人（${3}）`, 'Contacts (3)');
setLang('亂寫'); assert.equal(tr('今天'), '今天'); assert.equal(fullGreeting('王經理', 'formal', 'X'), '王經理您好，X');

// 6. 英文換行不會切斷單字；AI 會收到正確的語言
const ctx = { measureText: (s) => ({ width: s.length * 10 }) };
assert.deepEqual(wrapText(ctx, 'Happy birthday to you', 150), ['Happy birthday', 'to you']);
assert.deepEqual(wrapText(ctx, '祝您平安，順心', 40), ['祝您平安，', '順心']);
assert.deepEqual(Object.keys(SERVER_LANGS), Object.keys(LANGS));
assert.match(JSON.stringify(greetingMessages('any', '同事', 'funny', 'ja')), /日文/); assert.doesNotMatch(JSON.stringify(greetingMessages('any', '同事', 'funny')), /英文|日文/);
const readme = read('README.md');
assert.ok(readme.includes(`英文 ${seen.en.size} 句、日文 ${seen.ja.size} 句`), `README 要寫：英文 ${seen.en.size} 句、日文 ${seen.ja.size} 句`);
console.log(`翻譯 ${Object.keys(TEXTS).length} 條，英文問候語 ${seen.en.size} 句、日文 ${seen.ja.size} 句，沒有漏翻`);
