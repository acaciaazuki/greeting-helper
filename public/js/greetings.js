// 問候語：先用本機範本組合，有 AI 時改用 AI 每次寫新的。
// 送給 AI 的只有「場合、關係、語氣、語言」四個選項，名字永遠不會離開這台裝置。

import { LIBRARY, THEMES } from './library.js';
import { linesIn } from './library-intl.js';
import { getLang } from './i18n.js';

export const RELATIONS = ['主管', '長輩', '同事', '客戶', '朋友', '家人'];
export const TONES = { formal: '正式', casual: '輕鬆', funny: '搞笑' };

// 天氣場合
export const WEATHER_OCCASIONS = {
  sunny: { id: 'sunny', name: '大晴天', wish: '晴天愉快', kind: 'weather' },
  cloudy: { id: 'cloudy', name: '陰天', wish: '陰天也順心', kind: 'weather' },
  windy: { id: 'windy', name: '風大', wish: '風大小心', kind: 'weather' },
  cold: { id: 'cold', name: '寒流降溫', wish: '天冷保暖', kind: 'weather' },
  rain: { id: 'rain', name: '下雨天', wish: '雨天平安', kind: 'weather' },
  hot: { id: 'hot', name: '炎熱高溫', wish: '天熱消暑', kind: 'weather' },
};

const LINES = {
  newyear: ['新的一年又開始了', '迎接嶄新的一年', '新年新氣象', '一年的開始總讓人充滿期待'],
  chuxi: ['今晚就是除夕了', '一年的最後一天到了', '除夕團圓的日子到了'],
  chunjie: ['新春佳節到來', '過年了', '大年初一，春回大地', '又是一年春節'],
  yuanxiao: ['元宵佳節到了', '今天是元宵節，花燈點亮夜晚', '元宵團圓夜'],
  duanwu: ['端午佳節到了', '又到了吃粽子的端午節', '端午時節，龍舟競渡'],
  qixi: ['今天是七夕', '七夕到了'],
  zhongqiu: ['中秋佳節到了', '月圓人團圓的中秋到了', '又到了賞月吃月餅的時候'],
  chongyang: ['重陽佳節到了', '九九重陽，正是敬老的日子'],
  mother: ['今天是母親節', '母親節到了'],
  father: ['今天是父親節', '八八父親節到了'],
  teacher: ['今天是教師節', '教師節到了'],
  valentine: ['今天是情人節'],
  labor: ['今天是勞動節', '勞動節到了，辛苦了一整年'],
  christmas: ['聖誕節到了', '又到了充滿燈光的聖誕節', '聖誕佳節，街上都是節慶的氣氛'],
  dongzhi: ['今天冬至', '冬至到了，是吃湯圓的日子', '冬至一到，冬天正式開始了'],
  qingming: ['清明時節到了'],
  cold: ['寒流來了，天氣變得好冷', '這幾天氣溫明顯下降', '冷氣團報到，早晚特別涼'],
  rain: ['這幾天雨下個不停', '今天會下雨', '雨天又來了'],
  hot: ['這幾天天氣好熱', '高溫炎熱的天氣又來了'],
};

const termLine = (name) => [`今天是${name}`, `${name}到了，季節又往前走了一步`, `${name}時節`];

const BLESS = {
  holiday: {
    formal: ['敬祝您闔家平安、萬事順心', '祝福您佳節愉快、身體健康', '願您與家人共度溫馨時光', '祝您事事順利、平安喜樂', '謹致上誠摯的祝福'],
    casual: ['祝你過節開心！', '好好休息、吃好吃的', '跟家人一起過個好節', '祝你每天都順順利利', '記得好好犒賞自己'],
    funny: ['祝你吃飽睡飽，煩惱通通跌倒', '今天的行程就是沒有行程', '好運已經出貨，請注意簽收', '請盡情耍廢，出事算我的'],
  },
  term: {
    formal: ['提醒您留意季節變化、保重身體', '祝您身體健康、諸事順遂', '願您順時而行、平安自在'],
    casual: ['換季記得照顧好自己', '祝你這陣子都順順的', '要好好吃飯、好好睡覺'],
    funny: ['身體請照原廠說明書保養', '衣服穿幾件，請以旁邊同事為準', '祝你精神飽滿，至少撐到下班'],
  },
  cold: {
    formal: ['出門請多添件衣物，保重身體', '請您多加保暖，留意身體', '早晚溫差大，請多保重'],
    casual: ['出門記得多穿一件', '圍巾帽子帶起來，別著涼了', '喝點熱的暖暖身子'],
    funny: ['請把自己包成一顆粽子', '棉被不能穿出門，真的很可惜', '熱飲請雙手捧好，那是暖暖包'],
  },
  rain: {
    formal: ['出門請記得帶傘，路上小心', '雨天路滑，行車請多注意安全', '請留意天候，平安出入'],
    casual: ['記得帶傘喔', '路上小心，別淋濕了', '下雨天騎車開車都慢慢來'],
    funny: ['傘請帶好，別留在便利商店陪別的傘', '走路慢慢來，水窪不會頒獎給你', '祝你襪子全程保持乾燥'],
  },
  hot: {
    formal: ['請多補充水分，留意防曬', '天氣炎熱，請保重身體', '外出請注意防曬，避免中暑'],
    casual: ['記得多喝水', '出門防曬做好', '吃點冰的消消暑'],
    funny: ['請多喝水，手搖飲只能算一半', '能躲冷氣就躲，這不是逃避是策略', '祝你今天不要被曬到全熟'],
  },
};

const CLOSE = {
  formal: ['', '再次祝福。', '順頌時祺。', '敬祝 安好。'],
  casual: ['', '😊', '有空再聊！', ''],
  funny: ['', '😆', '以上，報告完畢！', ''],
};

const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

export function blessGroup(occasion) {
  if (occasion.kind === 'weather') return occasion.id;
  if (occasion.kind === 'term' && occasion.id !== 'dongzhi') return 'term';
  return 'holiday';
}

// 萬用卡：不綁節日，標題可以自己改
export const anyCard = (date, title = THEMES[0].title) => ({ id: THEMES.find((t) => t.title === title)?.id || 'any', name: '萬用卡', wish: title, date, group: 'any', kind: 'any' });

// 組出一句不含稱呼的問候語。avoid：這個人收過的句子，盡量不重複。
export function composeTemplate(occasion, tone = 'formal', avoid = [], rnd = Math.random) {
  if (getLang() !== 'zh') { // 英文、日文只用寫好的句子；都用過了就避開最後一句
    const list = linesIn(getLang(), occasion.id, tone, occasion.wish), fresh = list.filter((x) => !avoid.includes(x));
    return pick(fresh.length ? fresh : list.filter((x) => x !== avoid[avoid.length - 1]), rnd);
  }
  // 先從事先寫好的句子裡挑一句沒用過的；都用過了才用範本組合
  const key = { formal: 'f', funny: 'h' }[tone] || 'c';
  const theme = occasion.id === 'any' && THEMES.find((t) => t.title === occasion.wish && t.f);
  const all = (theme || LIBRARY[occasion.id] || {})[key] || [];
  const ready = all.filter((t) => !avoid.includes(t));
  if (ready.length) return pick(ready, rnd);
  // 萬用卡、天氣沒有合適的範本可以組，就從頭輪流用，只避開最後一句
  if (all.length && (occasion.kind === 'any' || !LINES[occasion.id] && occasion.kind === 'weather')) return pick(all.filter((t) => t !== avoid[avoid.length - 1]), rnd);
  const lines = LINES[occasion.id] || termLine(occasion.name);
  const bless = BLESS[blessGroup(occasion)][tone] || BLESS[blessGroup(occasion)].casual;
  const close = CLOSE[tone] || CLOSE.casual;
  let text = '';
  for (let i = 0; i < 30; i++) {
    const parts = [pick(lines, rnd) + '，', pick(bless, rnd)];
    let t = parts.join('');
    if (!/[。！？!?]$/.test(t)) t += tone === 'formal' ? '。' : '！';
    const c = pick(close, rnd);
    if (c) t += c;
    text = t;
    if (!avoid.includes(text)) break;
  }
  return text;
}

export function salutation(name, tone) {
  const n = (name || '').trim();
  if (!n) return '';
  if (getLang() === 'en') return tone === 'formal' ? `Dear ${n},\n` : `Hi ${n}! `;
  // 已經有稱謂的（王部長、林さん、田中様）不再加「様」「さん」
  if (getLang() === 'ja') return `${/(様|さま|さん|ちゃん|くん|君|先生|長|殿)$/.test(n) ? n : n + (tone === 'formal' ? '様' : 'さん')}${tone === 'formal' ? '\n' : '、'}`;
  return tone === 'formal' ? `${n}您好，` : `${n}，`;
}

export function fullGreeting(name, tone, body) {
  return salutation(name, tone) + body;
}

// ---------- AI ----------
// 只送場合代號、關係、語氣、語言。伺服器端也會再檢查一次，只接受固定清單裡的值。
export async function aiGreeting(occasion, relation, tone, signal) {
  const res = await fetch('/api/greeting', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ occasion: occasion.id, relation, tone, lang: getLang() }),
    signal,
  });
  if (res.status === 429) throw new Error((await res.json().catch(() => ({}))).error || 'quota');
  if (!res.ok) throw new Error('AI 暫時無法使用');
  const data = await res.json();
  if (!data.text) throw new Error('AI 沒有回傳問候語');
  return data.text;
}
