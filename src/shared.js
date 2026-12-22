// 小伺服器只接受固定清單裡的值，所以它沒辦法被拿去問任何其他問題，也收不到名字。
export const OCCASIONS = {
  newyear: '元旦', chuxi: '除夕', chunjie: '春節', yuanxiao: '元宵節', duanwu: '端午節', qixi: '七夕',
  zhongqiu: '中秋節', chongyang: '重陽節', mother: '母親節', father: '父親節', teacher: '教師節',
  valentine: '情人節', labor: '勞動節', christmas: '聖誕節',
  xiaohan: '小寒', dahan: '大寒', lichun: '立春', yushui: '雨水', jingzhe: '驚蟄', chunfen: '春分',
  qingming: '清明', guyu: '穀雨', lixia: '立夏', xiaoman: '小滿', mangzhong: '芒種', xiazhi: '夏至',
  xiaoshu: '小暑', dashu: '大暑', liqiu: '立秋', chushu: '處暑', bailu: '白露', qiufen: '秋分',
  hanlu: '寒露', shuangjiang: '霜降', lidong: '立冬', xiaoxue: '小雪', daxue: '大雪', dongzhi: '冬至',
  cold: '寒流來襲、氣溫驟降', rain: '下雨天', hot: '天氣炎熱',
};
const WEATHER = ['cold', 'rain', 'hot'];
export const RELATIONS = ['主管', '長輩', '同事', '客戶', '朋友', '家人'];
export const TONES = { formal: '正式、有禮貌', casual: '輕鬆、親切' };

// 圖片描述：只有場景，沒有任何個人資料
const SCENES = {
  newyear: 'a quiet sunrise over soft hills, a few paper lanterns',
  chuxi: 'a warm family dinner table seen from afar, steaming dishes, paper lanterns',
  chunjie: 'plum blossom branches and round paper lanterns',
  yuanxiao: 'a bowl of tangyuan rice balls and glowing paper lanterns at night',
  duanwu: 'bamboo leaf rice dumplings (zongzi) tied with string, calm river with a dragon boat in the distance',
  qixi: 'a starry night sky with a gentle milky way',
  zhongqiu: 'a large full moon, soft clouds, a few round mooncakes and a teapot',
  chongyang: 'chrysanthemum flowers on a mountain path in autumn',
  mother: 'a bouquet of carnations in a ceramic vase',
  father: 'a cup of tea and a folded newspaper on a wooden table by a window',
  teacher: 'a stack of books, a pencil and a small potted plant on a desk',
  valentine: 'a few roses and soft ribbons',
  labor: 'a cup of coffee on a sunny windowsill, relaxing day off',
  christmas: 'a small decorated pine tree, wrapped gifts and soft fairy lights',
  dongzhi: 'a ceramic bowl of pink and white tangyuan rice balls in warm soup, winter window',
  cold: 'a knitted scarf, a mug of hot tea and frosty window, cold winter morning',
  rain: 'a transparent umbrella and gentle rain drops on a city street',
  hot: 'a glass of iced drink, summer sunshine and leafy shadows',
};
const TERM_SCENE = (name) => `a calm seasonal landscape that reflects the Chinese solar term ${name}, plants and sky`;

export function imagePrompt(id) {
  const scene = SCENES[id] || TERM_SCENE(OCCASIONS[id]);
  return `${scene}. Soft muted Morandi color palette (dusty rose, sage green, oatmeal beige, grey blue), gentle watercolor illustration, `
    + 'airy and light mood, main subject placed in the lower half, calm empty background in the upper third, no text, no letters, no characters, no words, no watermark.';
}

export function greetingMessages(id, relation, tone) {
  return [
    { role: 'system', content: '你是幫台灣上班族寫問候訊息的助理。只用台灣常用的繁體中文。' },
    { role: 'user', content:
      `請寫一則「${OCCASIONS[id]}」的問候訊息，對象是我的${relation}，語氣${TONES[tone]}。${WEATHER.includes(id) ? '' : '今天就是這個日子，不要寫成「即將到來」或「臨近」。'}\n`
      + '規則：2 到 3 句、60 字以內；不要寫稱呼、名字或署名，開頭直接進入內容；不要用表情符號以外的特殊格式；'
      + '只輸出訊息本身，不要加引號或說明。/no_think' },
  ];
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

export async function readBody(request) {
  if (Number(request.headers.get('content-length') || 0) > 2000) return null;
  try { return await request.json(); } catch { return null; }
}

// 從模型回傳的各種格式裡取出文字，並去掉思考過程
export function extractText(out) {
  let t = '';
  if (typeof out === 'string') t = out;
  else if (out && typeof out.response === 'string') t = out.response;
  else if (out && out.choices && out.choices[0]) t = (out.choices[0].message && out.choices[0].message.content) || out.choices[0].text || '';
  t = t.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/^[\s「『"]+|[\s」』"]+$/g, '').trim().slice(0, 200);
  // 模型偶爾會寫到一半被截斷：只留到最後一個完整句子
  if (t && !/[。！？!?～~]$/.test(t)) {
    const cut = Math.max(...['。', '！', '？', '!', '?'].map((m) => t.lastIndexOf(m)));
    t = cut > 0 ? t.slice(0, cut + 1) : '';
  }
  return t;
}
