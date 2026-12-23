// 卡片字體：全部是 SIL OFL 1.1 授權的開源字體，可以免費使用，包含商業用途。
// 字體檔放在自己的網站（public/fonts），使用者換字體時不會連到 Google 等第三方。
// 每個字體切成很多小檔，瀏覽器只下載卡片上用到的字。
export const FONTS = [
  ['', '裝置內建字體', '', ''],
  ['noto-serif-tc', '思源宋體', 'Noto Serif TC', '端正、適合長輩和客戶'],
  ['noto-sans-tc', '思源黑體', 'Noto Sans TC', '清楚俐落'],
  ['lxgw-wenkai-tc', '霞鶩文楷', 'LXGW WenKai TC', '溫潤的楷書'],
  ['huninn', '粉圓體', 'Huninn', '圓圓的、可愛'],
  ['iansui', '芫荽', 'Iansui', '像手寫的筆跡'],
  ['chocolate-classical-sans', '朱古力黑體', 'Chocolate Classical Sans', '復古黑體'],
  ['cactus-classical-serif', '仙人掌明體', 'Cactus Classical Serif', '復古明體'],
  ['wdxl-lubrifont-tc', '滑油字', 'WDXL Lubrifont TC', '瘦長、海報感'],
];
const FALLBACK = '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif';
const base = () => document.querySelector('meta[name="font-base"]')?.content || 'fonts/';
const find = (id) => FONTS.find((f) => f[0] === id) || FONTS[0];
const sheets = new Map();

export const fontStack = (id) => { const f = find(id); return f[0] ? `"${f[2]}", ${FALLBACK}` : FALLBACK; };
export const isSingleWeight = (id) => Boolean(find(id)[0]);

function sheet(id) {
  if (!sheets.has(id)) sheets.set(id, new Promise((resolve, reject) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `${base()}${id}/400.css`;
    l.onload = resolve; l.onerror = () => { sheets.delete(id); l.remove(); reject(new Error('font')); };
    document.head.append(l);
  }));
  return sheets.get(id);
}

// 畫卡片前先把用到的字下載好；下載失敗或太久就回傳 false，用內建字體畫
export async function loadFont(id, text) {
  const f = find(id);
  if (!f[0]) return true;
  const job = (async () => { await sheet(f[0]); const got = await document.fonts.load(`400 40px "${f[2]}"`, text); return got.length > 0; })();
  return Promise.race([job.catch(() => false), new Promise((r) => setTimeout(() => r(false), 12000))]);
}
