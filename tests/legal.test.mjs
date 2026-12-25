// 檢查隱私權政策和授權清單有沒有跟上程式。
// 政策改了有沒有更新日期和說明，由 library.test.mjs 檢查。
import assert from 'node:assert/strict';
import fs from 'node:fs';
globalThis.document = { querySelector: () => null };
const { PRIVACY, LICENSES } = await import('../public/js/legal.js');
const at = (p) => new URL(`../${p}`, import.meta.url), read = (p) => fs.readFileSync(at(p), 'utf8');
const files = [...fs.readdirSync(at('public/js')).map((f) => `public/js/${f}`), ...fs.readdirSync(at('src')).map((f) => `src/${f}`), 'public/index.html', 'public/privacy.html', 'public/css/style.css'];
const code = Object.fromEntries(files.filter((f) => !['public/js/legal.js', 'public/js/texts-legal.js'].includes(f)).map((f) => [f, read(f).replace(/^\s*(\/\/|\*).*$/gm, '')]));
const all = Object.values(code).join('\n');
const policy = [true, false].map((on) => JSON.stringify(PRIVACY(on))), on = policy[0], licenses = JSON.stringify(LICENSES);
const problems = [], need = (ok, msg) => { if (!ok) problems.push(msg); };

// 1. 程式會連到的每個外部網站（自己的網站不算），都要登記在這裡，並且寫進隱私權政策和授權清單。
//    [網域, 隱私權政策要出現的字, 授權清單要出現的字]；只是超連結、不會傳資料的寫 null
const HOSTS = [
  ['api.open-meteo.com', 'Open-Meteo', 'Open-Meteo'], ['geocoding-api.open-meteo.com', 'Open-Meteo', 'Open-Meteo'], ['open-meteo.com', null, 'Open-Meteo'],
  ['accounts.google.com', 'Google', 'Google 登入'], ['oauth2.googleapis.com', 'Google', 'Google 登入'], ['www.googleapis.com', 'Google', '雲端硬碟 API'],
];
for (const host of new Set([...all.matchAll(/(?:https?|wss?):\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)].map((m) => m[1]).filter((h) => !['www.w3.org', 'greeting-helper.s3311453038.workers.dev'].includes(h)))) {
  const rule = HOSTS.find((h) => h[0] === host);
  need(rule, `程式新連到 ${host}：請寫進隱私權政策和授權清單，再登記到 tests/legal.test.mjs`);
  if (rule && rule[1]) need(on.includes(rule[1]), `隱私權政策沒有提到 ${rule[1]}`);
  if (rule) need(licenses.includes(rule[2]), `授權清單沒有提到 ${rule[2]}`);
}

// 2. 用到的 AI 模型都要在授權清單
const MODELS = { google: 'Gemma', qwen: 'Qwen', 'black-forest-labs': 'FLUX', mistralai: 'Mistral' };
for (const [, maker, name] of all.matchAll(/@cf\/([\w-]+)\/([\w.-]+)/g)) {
  need(MODELS[maker] && licenses.includes(MODELS[maker]) && name.toLowerCase().includes(MODELS[maker].toLowerCase()), `新的 AI 模型 ${maker}/${name}：請加進授權清單，再登記到 tests/legal.test.mjs`);
}

// 3. 向 Google 要的權限不能悄悄變多
const scopes = [...new Set(all.match(/https:\/\/www\.googleapis\.com\/auth\/[\w.]+/g) || [])];
need(scopes.join() === 'https://www.googleapis.com/auth/drive.appdata' && all.includes('scope: `openid email ${SCOPE}`'), `Google 權限有變動（${scopes}），隱私權政策的「用 Google 登入」要一起改`);

// 4. 儲存方式和會取得個人資料的功能，要在隱私權政策說明
const USES = [
  [/localStorage/, '存在這個瀏覽器裡'], [/indexedDB/, '瀏覽器裡還有：AI 畫過的背景圖'], [/set-cookie|document\.cookie/i, 'Cookie'],
  [/navigator\.geolocation/, '定位'], [/getUserMedia/, '相機'], [/navigator\.contacts/, '通訊錄'], [/pushManager|Notification\.requestPermission/, '通知'],
  [/gtag\(|google-analytics|googletagmanager|clarity\(|fbq\(/, '分析工具'], [/\b(KV|D1|R2)\b.*\b(put|prepare)\(|env\.DB\b/, '資料庫存放'],
];
for (const [re, word] of USES) if (re.test(all)) need(policy.join().includes(word), `程式用到了「${word}」，隱私權政策沒有說明`);
if (/env\.DB\b|"d1_databases"|"kv_namespaces"|"r2_buckets"|"durable_objects"/.test(all + read('wrangler.jsonc'))) need(!on.includes('沒有資料庫'), '程式有資料庫了，隱私權政策還寫「沒有資料庫」');

if (all.includes('cf-connecting-ip')) need(policy.every((p) => /計算同一個 IP 位址每分鐘和當天/.test(p) && p.includes('隔天刪除')), '有用 IP 計算次數，隱私權政策沒有說明');

// 5. 送給 AI 的欄位只有場合、關係、語氣、語言、畫風
const sent = [...(code['public/js/greetings.js'] + code['public/js/card.js']).matchAll(/body: JSON\.stringify\(\{([^}]*)\}\)/g)].map((m) => m[1].split(',').map((x) => x.split(':')[0].trim())).flat().sort();
need([...new Set(sent)].join() === 'lang,occasion,relation,style,tone', `送給 AI 的內容有變動（${sent}），隱私權政策要一起改`);

// 6. 用到第三方套件時要列出來
need(!fs.existsSync(at('package.json')) || !Object.keys(JSON.parse(read('package.json')).dependencies || {}).length, '新增了第三方套件，請加進授權清單');
need(!/<script[^>]+src="https?:/i.test(all) && !/@import\s+url\(["']?https?:/i.test(all), '從外部載入了程式或樣式，請加進授權清單和隱私權政策');

assert.deepEqual(problems, [], `\n- ${problems.join('\n- ')}\n`);
console.log('隱私權政策和授權清單都跟程式一致');
