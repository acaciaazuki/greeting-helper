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

// 圖片描述：只有場景，沒有任何個人資料。每個場合準備幾種場景，每次隨機挑一種。
const SCENES = {
  newyear: ['a quiet sunrise over soft hills', 'fireworks blooming over a calm city skyline at dusk', 'a fresh wall calendar, a cup of tea and morning light by a window', 'a mountain trail at dawn with a few birds'],
  chuxi: ['a warm family dinner table with steaming dishes and paper lanterns', 'a cozy living room at night with red lanterns and tangerines', 'dumplings being folded on a wooden table'],
  chunjie: ['plum blossom branches and round paper lanterns', 'a bowl of tangerines and red envelopes on a table', 'a traditional courtyard gate with spring couplets left blank', 'a lion dance head resting beside firecrackers'],
  yuanxiao: ['a bowl of tangyuan and glowing paper lanterns at night', 'a lantern festival street with many floating lanterns', 'a child-sized rabbit lantern on a stone path'],
  duanwu: ['bamboo leaf rice dumplings (zongzi) tied with string', 'a dragon boat race on a calm river', 'mugwort and calamus leaves hanging by a wooden door', 'colorful scented sachets on a table'],
  qixi: ['a starry night sky with a gentle milky way', 'magpies flying across a night sky', 'two paper boats floating under the stars'],
  zhongqiu: ['a large full moon over soft clouds', 'mooncakes and a teapot on a balcony under the full moon', 'a white rabbit looking up at the full moon in a meadow', 'pomelo, mooncakes and osmanthus flowers on a table'],
  chongyang: ['chrysanthemum flowers on a mountain path in autumn', 'an old pavilion on a hill with autumn trees', 'a cup of chrysanthemum tea on a stone table'],
  mother: ['a bouquet of carnations in a ceramic vase', 'a sunny kitchen with fresh flowers on the table', 'a hand-knitted scarf and a pink carnation'],
  father: ['a cup of tea and a folded newspaper on a wooden table by a window', 'a fishing rod by a quiet lake at morning', 'a necktie and a handwritten card on a desk'],
  teacher: ['a stack of books, a pencil and a small potted plant on a desk', 'an empty classroom filled with afternoon sunlight', 'a red apple on a teacher desk with chalk'],
  valentine: ['a few roses and soft ribbons', 'two coffee cups side by side on a cafe table', 'a bouquet of tulips wrapped in paper'],
  labor: ['a cup of coffee on a sunny windowsill, a relaxing day off', 'a hammock between two trees in a park', 'a bicycle parked by a riverside path'],
  christmas: ['a small decorated pine tree with wrapped gifts and soft fairy lights', 'a snowy village street with warm windows at night', 'gingerbread cookies and hot cocoa by a fireplace', 'a wreath on a wooden door with snow'],
  dongzhi: ['a ceramic bowl of pink and white tangyuan (sweet glutinous rice balls) in clear sweet soup by a winter window', 'hands rolling small pink and white tangyuan rice balls on a wooden board, a bowl of finished tangyuan nearby', 'a family table at dusk with several bowls of tangyuan rice balls in soup and warm lamp light', 'a single spoon lifting one round tangyuan rice ball from a bowl of sweet soup, winter scenery outside', 'a quiet snowy village at night with warm glowing windows and lanterns', 'a snowy landscape seen from a cozy room with candles flickering on the windowsill', 'a small wooden cabin in falling snow with warm candlelight and lamp glow inside', 'a bowl of tangyuan beside lit candles on a table, snow falling outside the window'],
  cold: ['a knitted scarf, a mug of hot tea and a frosty window', 'a person in a warm coat walking on a cold misty street', 'a cat curled up on a wool blanket beside a heater', 'bare winter trees under a pale sky'],
  rain: ['a transparent umbrella and gentle raindrops on a city street', 'raindrops on a window with blurred city lights', 'rain boots and an umbrella by a front door', 'a quiet tea house seen through rain'],
  hot: ['a glass of iced drink with summer sunshine and leafy shadows', 'a watermelon slice and an electric fan', 'a shady tree by a blue swimming pool', 'shaved ice dessert on a cafe table'],
};
const NAMES_EN = {
  newyear: "New Year's Day", chuxi: 'Chinese New Year\'s Eve', chunjie: 'Chinese Lunar New Year', yuanxiao: 'the Lantern Festival',
  duanwu: 'the Dragon Boat Festival', qixi: 'Qixi Festival', zhongqiu: 'the Mid-Autumn Festival', chongyang: 'the Double Ninth Festival',
  mother: "Mother's Day", father: "Father's Day", teacher: "Teachers' Day", valentine: "Valentine's Day", labor: 'Labor Day',
  christmas: 'Christmas', dongzhi: 'the Chinese Winter Solstice festival (Dongzhi)', cold: 'a cold snap', rain: 'a rainy day', hot: 'a hot summer day',
};
const TERMS_EN = {
  xiaohan: 'Minor Cold, deep winter', dahan: 'Major Cold, the coldest time of winter', lichun: 'Start of Spring', yushui: 'Rain Water, early spring drizzle',
  jingzhe: 'Awakening of Insects, spring thunder', chunfen: 'Spring Equinox', qingming: 'Clear and Bright, fresh green spring', guyu: 'Grain Rain, late spring',
  lixia: 'Start of Summer', xiaoman: 'Grain Buds, early summer fields', mangzhong: 'Grain in Ear, rice planting season', xiazhi: 'Summer Solstice',
  xiaoshu: 'Minor Heat, midsummer', dashu: 'Major Heat, hottest summer days', liqiu: 'Start of Autumn', chushu: 'End of Heat, late summer',
  bailu: 'White Dew, early autumn morning dew', qiufen: 'Autumn Equinox', hanlu: 'Cold Dew, mid autumn', shuangjiang: 'Frost Descent, late autumn',
  lidong: 'Start of Winter', xiaoxue: 'Minor Snow, early winter', daxue: 'Major Snow, snowy winter',
};

const TERM_SCENES = (id) => [
  `a calm seasonal landscape during ${TERMS_EN[id] || 'the changing season'}, plants and sky`,
  `seasonal fruits and flowers on a table for ${TERMS_EN[id] || 'the changing season'}`,
  `a countryside field and farmhouse during ${TERMS_EN[id] || 'the changing season'}`,
];

// 畫風：使用者在網頁上選，伺服器只接受這份清單裡的值
// own: true 表示這種畫風有自己的配色（例如霓虹），不套莫蘭迪色
export const STYLES = {
  // 插畫／手繪感
  watercolor: { p: 'gentle watercolor illustration' },
  pastel: { p: 'soft chalk pastel drawing' },
  pencil: { p: 'soft colored pencil drawing with visible paper texture' },
  flat: { p: 'flat vector illustration with simple clean shapes' },
  lineart: { p: 'minimalist single-line art drawing with lots of white space' },
  oil: { p: 'textured impasto oil painting' },
  riso: { p: 'risograph print illustration with grainy texture and limited spot colors' },
  ink: { p: 'Chinese ink wash painting with light color' },
  // 卡通／角色設定
  anime: { p: 'Japanese anime background art, cel shading, soft lighting' },
  chibi: { p: 'cute chibi cartoon style with big heads and small bodies' },
  sticker: { p: 'cute die-cut sticker illustration with thick white outline' },
  picturebook: { p: "children's picture book illustration, warm and whimsical" },
  // 立體／材質感
  figure: { p: '3D rendered vinyl toy figure style, soft studio lighting' },
  clay: { p: 'claymation stop-motion style, handmade clay models' },
  felt: { p: 'needle felted wool miniature style' },
  papercraft: { p: 'layered paper sculpture art with soft shadows' },
  papercut: { p: 'traditional paper cut art with soft shadows' },
  bricks: { p: 'built from toy building bricks, plastic brick style' },
  crochet: { p: 'crocheted yarn amigurumi style, knitted texture' },
  // 數位／未來感
  pixel: { p: 'detailed pixel art' },
  retro8: { p: '8-bit and 16-bit retro video game graphics', own: true },
  cyberpunk: { p: 'cyberpunk style with neon lights and rainy night city', own: true },
  synthwave: { p: 'synthwave retro 1980s style with neon gradient sunset and grid', own: true },
  isometric: { p: 'isometric 3D illustration, clean geometric' },
  // 平面／印刷感
  swiss: { p: 'Swiss international style poster composition, strong grid and geometric shapes' },
  bauhaus: { p: 'Bauhaus style with primary geometric shapes', own: true },
  retroposter: { p: 'vintage travel poster illustration style' },
  collage: { p: 'mixed media paper collage with cut-out photos and textures' },
  magazine: { p: 'editorial magazine layout style illustration with bold blocks of color' },
  // 攝影／寫實感
  lifestyle: { p: 'candid lifestyle photograph, natural and warm' },
  macro: { p: 'macro close-up photograph with fine detail' },
  polaroid: { p: 'instant polaroid photo look with soft faded colors' },
  bokeh: { p: 'photograph with shallow depth of field and soft bokeh' },
  documentary: { p: 'natural light documentary photograph, low saturation' },
  photo: { p: 'soft-focus film photograph with natural light' },
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function imagePrompt(id, style = 'watercolor') {
  const scene = pick(SCENES[id] || TERM_SCENES(id));
  const st = STYLES[style] || pick(Object.values(STYLES));
  const what = NAMES_EN[id] ? `Greeting card background for ${NAMES_EN[id]}: ` : 'Greeting card background: ';
  const palette = st.own ? '' : 'Soft muted Morandi color palette (dusty rose, sage green, oatmeal beige, grey blue), ';
  return `${what}${scene}. ${palette}${st.p}, `
    + 'main subject placed in the lower half, calm empty background in the upper third, '
    + 'no text, no letters, no characters, no words, no typography, no logos, no watermark.';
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
