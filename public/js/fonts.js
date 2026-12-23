// 卡片字體：全部是 SIL OFL 1.1 授權的開源字體，可以免費商用，也可以跟著應用程式一起上架。
// 授權全文放在各字體資料夾的 LICENSE.txt，要一起保留；字體檔不可以單獨販售。
// 字體檔放在自己的網站（public/fonts），使用者換字體時不會連到 Google 等第三方。
// 每個字體切成很多小檔，瀏覽器只下載卡片上用到的字。新增字體前要先確認常用繁體字沒有缺字。
// [代號, 名稱, 字體名, 說明, 內文粗細, 標題粗細, 語言]；語言寫 'ja' 的只在日文時出現，因為常用繁體字會缺
export const FONTS = [
  ['noto-serif-tc', '思源宋體', 'Noto Serif TC', '端正，適合長輩和客戶', 400, 600],
  ['noto-serif-tc-900', '思源宋體特粗', 'Noto Serif TC', '喜慶、有份量', 600, 900],
  ['noto-sans-tc', '思源黑體', 'Noto Sans TC', '清楚俐落', 400, 400],
  ['ibm-plex-sans-tc', 'IBM Plex 黑體', 'IBM Plex Sans TC', '現代、專業', 400, 400],
  ['chiron-goround-tc', '昭源環方', 'Chiron GoRound TC', '圓潤親切', 500, 800],
  ['huninn', '粉圓體', 'Huninn', '圓圓的、可愛', 400, 400],
  ['lxgw-wenkai-tc', '霞鶩文楷', 'LXGW WenKai TC', '溫潤的楷書', 400, 400],
  ['iansui', '芫荽', 'Iansui', '像手寫的筆跡', 400, 400],
  ['lxgw-marker-gothic', '霞鶩漫黑', 'LXGW Marker Gothic', '像麥克筆寫的', 400, 400],
  ['chocolate-classical-sans', '朱古力黑體', 'Chocolate Classical Sans', '復古黑體', 400, 400],
  ['cactus-classical-serif', '仙人掌明體', 'Cactus Classical Serif', '復古明體', 400, 400],
  ['bpmf-zihi-kai-std', '注音楷書', 'Bpmf Zihi Kai Std', '字旁有注音，適合小朋友', 400, 400],
  ['bpmf-huninn', '注音粉圓', 'Bpmf Huninn', '字旁有注音，圓圓的', 400, 400],
  ['bpmf-iansui', '注音芫荽', 'Bpmf Iansui', '字旁有注音，像手寫', 400, 400],
  ['noto-serif-jp', '日文思源宋體', 'Noto Serif JP', '端正，適合長輩和客戶', 400, 700, 'ja'],
  ['zen-maru-gothic', '禪丸圓體', 'Zen Maru Gothic', '圓潤親切', 400, 700, 'ja'],
];
export const EMOJI = ['noto-emoji', 'Noto Emoji', 'Noto Emoji']; // 表情符號也用開源字體，不用手機廠商的圖案
const PICTO = /\p{Extended_Pictographic}/u;
// 字體下載失敗（例如沒有網路）時才會用到的後備字體
const FALLBACK = '"Noto Serif TC", "Noto Sans TC", serif';
const base = () => document.querySelector('meta[name="font-base"]')?.content || 'fonts/';
export const fontFolder = (id) => id.replace(/-\d+$/, '');
export const fontsFor = (lang) => FONTS.filter((f) => (f[6] === 'ja') === (lang === 'ja'));
// 選過的字體如果已經移除，或不適合這個語言，改用預設
export const pickFont = (id, lang) => (lang ? fontsFor(lang) : FONTS).find((f) => f[0] === id) || fontsFor(lang)[0];
const sheets = new Map();

export const fontStack = (id) => `"${pickFont(id)[2]}", "${EMOJI[2]}", ${FALLBACK}`;

function sheet(folder, weight) {
  const key = `${folder}/${weight}`;
  if (!sheets.has(key)) sheets.set(key, new Promise((resolve, reject) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `${base()}${key}.css`;
    l.onload = resolve; l.onerror = () => { sheets.delete(key); l.remove(); reject(new Error('font')); };
    document.head.append(l);
  }));
  return sheets.get(key);
}
async function face(folder, family, weight, text) {
  await sheet(folder, weight);
  return document.fonts.load(`${weight} 40px "${family}"`, text);
}

// 畫卡片前先把用到的字下載好；下載失敗或太久就用後備字體畫
export async function loadFont(id, title, body) {
  const f = pickFont(id), folder = fontFolder(f[0]);
  const jobs = [face(folder, f[2], f[5], title), face(folder, f[2], f[4], body)];
  if (PICTO.test(title + body)) jobs.push(face(EMOJI[0], EMOJI[2], 400, (title + body).match(new RegExp(PICTO, 'gu')).join('')));
  return Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, 12000))]);
}
