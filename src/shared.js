// 小伺服器只接受固定清單裡的值，所以它沒辦法被拿去問任何其他問題，也收不到名字。
export const OCCASIONS = {
  newyear: '元旦', chuxi: '除夕', chunjie: '春節', yuanxiao: '元宵節', duanwu: '端午節', qixi: '七夕',
  zhongqiu: '中秋節', chongyang: '重陽節', mother: '母親節', father: '父親節', teacher: '教師節',
  valentine: '情人節', labor: '勞動節', christmas: '聖誕節',
  xiaohan: '小寒', dahan: '大寒', lichun: '立春', yushui: '雨水', jingzhe: '驚蟄', chunfen: '春分',
  qingming: '清明', guyu: '穀雨', lixia: '立夏', xiaoman: '小滿', mangzhong: '芒種', xiazhi: '夏至',
  xiaoshu: '小暑', dashu: '大暑', liqiu: '立秋', chushu: '處暑', bailu: '白露', qiufen: '秋分',
  hanlu: '寒露', shuangjiang: '霜降', lidong: '立冬', xiaoxue: '小雪', daxue: '大雪', dongzhi: '冬至',
  any: '日常問候（不提任何節日、天氣或日期，什麼場合都適合）', birthday: '生日', congrats: '恭喜對方有好消息（不要猜是什麼事）', sunny: '大晴天', cloudy: '陰天', windy: '風很大',
  cold: '寒流來襲、氣溫驟降', rain: '下雨天', hot: '天氣炎熱',
};
const WEATHER = ['cold', 'rain', 'hot', 'sunny', 'cloudy', 'windy'];
export const RELATIONS = ['主管', '長輩', '同事', '客戶', '朋友', '家人'];
export const TONES = { formal: '正式、有禮貌', casual: '輕鬆、親切', funny: '搞笑、幽默，用台灣人聽得懂的生活玩笑或諧音逗對方笑，但不要嘲笑對方，也不要拿外表、年齡、性別、收入、疾病或政治開玩笑' };

// 圖片描述：只有場景，沒有任何個人資料。每個場合準備好幾種場景，每次隨機挑一種，
// 再隨機加上當季的光線、天氣和植物。避免會引出文字的東西（月曆、報紙、招牌、春聯、書）。
// 湯圓要寫清楚長相，不然 AI 常畫成小籠包或包子。
const TY = 'small marble-sized smooth glossy round glutinous rice balls in pastel pink and white floating in clear sweet soup inside a small round porcelain bowl with a porcelain spoon';

const SCENES = {
  newyear: ['a quiet sunrise over misty hills', 'soft fireworks blooming over a calm city skyline at dusk', 'a cup of tea and fresh flowers by a sunny window on a winter morning', 'a mountain trail at dawn with a few birds flying'],
  chuxi: ['a warm family dinner table with many steaming home dishes and red paper lanterns', 'a cozy living room at night with red lanterns and a bowl of tangerines', 'a round table with a whole steamed fish and dishes under warm lantern light'],
  chunjie: ['plum blossom branches and round red paper lanterns', 'a bowl of glossy tangerines next to pussy willow branches in a vase', 'a traditional courtyard gate with red lanterns and plum blossoms', 'a lion dance costume head resting beside a pot of orchids'],
  yuanxiao: [`${TY}, with glowing paper lanterns behind`, 'a lantern festival night street with many floating round lanterns', 'a rabbit-shaped paper lantern glowing on a stone path at night', 'sky lanterns rising over a quiet mountain town at night'],
  duanwu: ['pyramid-shaped zongzi rice dumplings wrapped in green bamboo leaves and tied with string', 'a dragon boat race on a calm river with paddlers', 'bundles of mugwort and calamus leaves hanging by a wooden door', 'colorful embroidered scented sachets hanging from a branch'],
  qixi: ['a starry night sky with a gentle milky way over a quiet field', 'magpies flying across a night sky full of stars', 'two paper boats floating on a pond under the stars'],
  zhongqiu: ['a large glowing full moon over soft clouds', 'round mooncakes and a teapot on a balcony under the full moon', 'a white rabbit looking up at the full moon in a meadow', 'pomelos, mooncakes and osmanthus flowers on a table under moonlight'],
  chongyang: ['yellow chrysanthemum flowers on a mountain path in autumn', 'an old pavilion on a hilltop surrounded by autumn trees', 'a cup of chrysanthemum tea on a stone table with autumn leaves'],
  mother: ['a bouquet of pink carnations in a ceramic vase', 'a sunny kitchen with fresh carnations on the table', 'a hand-knitted scarf beside a single pink carnation'],
  father: ['a cup of tea on a wooden table by a sunny window', 'a fishing rod by a quiet lake in the morning', 'a necktie and a small gift box on a desk'],
  teacher: ['a desk with a small potted plant and a pencil cup in afternoon light', 'an empty classroom filled with warm afternoon sunlight', 'a red apple and a piece of chalk on a wooden desk'],
  valentine: ['a few red roses tied with soft ribbons', 'two coffee cups side by side on a cafe table', 'a bouquet of tulips wrapped in kraft paper'],
  labor: ['a cup of coffee on a sunny windowsill on a relaxing day off', 'a hammock between two trees in a green park', 'a bicycle parked by a riverside path'],
  christmas: ['a small decorated pine tree with wrapped gifts and soft fairy lights', 'a snowy village street at night with warm glowing windows', 'gingerbread cookies and a mug of hot cocoa by a fireplace', 'a pine wreath on a wooden door with falling snow'],
  dongzhi: [
    `${TY}, by a frosty winter window`,
    `hands gently rolling small pink and white glutinous rice balls on a wooden board, with ${TY}`,
    `a family table at dusk with several small bowls of round pink and white glutinous rice balls in clear soup, warm lamp light`,
    'a quiet snowy village at night with warm glowing windows and paper lanterns',
    'a snowy landscape seen from a cozy room, candles flickering on the windowsill',
    'a small wooden cabin in falling snow with warm candlelight glowing inside',
    'snow-covered pine trees at blue hour with a warm lit window in the distance',
  ],
  any: ['a vase of mixed tulips on a table', 'an open envelope with a small paper heart and flowers', 'a gentle rainbow over green hills', 'colorful balloons floating in a soft sky', 'two small birds sitting together on a branch', 'potted succulents on a wooden shelf'],
  birthday: ['a tiered birthday cake with lit candles', 'a cupcake with frosting and a cherry', 'a teddy bear wearing a party hat', 'steamed peach-shaped longevity buns on a plate', 'an open gift box with stars floating out', 'a vintage carousel with horses'],
  congrats: ['a golden trophy with soft light rays', 'two sparkling glasses clinking with confetti', 'a graduation cap and a rolled scroll tied with ribbon', 'a ribbon rosette award with a star', 'a party popper bursting with colorful confetti', 'a tall celebratory flower stand'],
  sunny: ['a bright beach with a parasol under blue sky', 'a picnic blanket and basket on sunny grass', 'a lavender field under a bright sun', 'butterflies over flowers in bright sunshine', 'a swimming pool with a float ring sparkling in the sun'],
  cloudy: ['a lighthouse by a calm grey sea under thick clouds', 'fluffy sheep on a green hill under an overcast sky', 'a park bench beside a street lamp on a grey day', 'a cable car gliding through soft clouds'],
  windy: ['colorful pinwheels spinning on a grassy hill', 'dandelion seeds blowing across a meadow', 'laundry flapping on a clothesline in strong wind', 'a windmill on a hill with rushing clouds', 'palm trees bending in the sea breeze'],
  cold: ['a knitted scarf and a mug of hot tea beside a frosty window', 'a person in a thick warm coat walking down a misty cold street', 'a cat curled up on a wool blanket beside a heater', 'bare winter trees under a pale grey sky with cold mist', 'steam rising from a cup of ginger tea on a cold morning', 'warm mittens and a beanie hanging on a coat rack'],
  rain: ['a transparent umbrella and gentle raindrops on a city street', 'raindrops on a window with soft blurred city lights behind', 'rain boots and an umbrella by a front door', 'a quiet tea house seen through gentle rain', 'a lotus pond with rain ripples', 'a cat watching rain from a windowsill'],
  hot: ['a glass of iced drink with summer sunshine and leafy shadows', 'a watermelon slice and an electric fan', 'a shady tree beside a blue swimming pool', 'a bowl of shaved ice dessert with fruit on a cafe table', 'sunflowers under a bright blue sky', 'a wind chime and a paper fan on a porch in summer'],
};

// 二十四節氣：每個節氣都有自己的景物
const TERM_SCENES = {
  xiaohan: ['plum blossoms opening on bare branches in cold air', 'frost on dry grass at dawn', 'a steaming pot of soup on a stove on a cold evening'],
  dahan: ['a frozen pond with snow-covered reeds', 'red plum blossoms against snow', 'a warm fireplace with logs and a kettle on the coldest night'],
  lichun: ['the first green buds on willow branches', 'spring sprouts pushing through thawing soil', 'a field of yellow rapeseed flowers starting to bloom'],
  yushui: ['soft spring drizzle over young green fields', 'raindrops on new leaves and budding branches', 'a misty river with fresh green banks in light rain'],
  jingzhe: ['peach blossoms in bloom with a distant spring thunder cloud', 'insects and earthworms waking in fresh soil among sprouts', 'a farmer plowing a wet spring field'],
  chunfen: ['cherry blossoms in full bloom with swallows flying', 'a balanced landscape of half sunlit and half shaded spring hills', 'children flying kites over a green meadow'],
  qingming: ['fresh green tea fields on rolling hills in light mist', 'willow branches swaying over a calm river in spring', 'a path through tender green grass with wildflowers'],
  guyu: ['tea leaves being picked on a misty hillside', 'peonies in full bloom after rain', 'young rice seedlings in a flooded paddy under soft rain'],
  lixia: ['lush green trees with the first summer sunshine', 'young lotus leaves on a pond', 'a basket of fresh early summer fruits'],
  xiaoman: ['wheat fields turning plump and golden green', 'a stream full of water flowing through summer fields', 'mulberry leaves and silkworms on a tray'],
  mangzhong: ['farmers planting rice seedlings in a flooded paddy', 'golden wheat being harvested under a summer sky', 'fireflies over a summer field at dusk'],
  xiazhi: ['blooming lotus flowers on a large pond under bright sun', 'a long sunny summer afternoon with tall green trees', 'cicadas on a tree trunk in summer light'],
  xiaoshu: ['lotus pond with dragonflies in hot summer air', 'a shady bamboo grove on a hot day', 'a bowl of chilled fruit on a wooden porch'],
  dashu: ['a straw hat and a glass of cold tea under strong sunlight', 'heat haze over green rice fields', 'watermelons cooling in a stream'],
  liqiu: ['the first falling leaf on a late summer path', 'a wutong tree with a few yellowing leaves', 'a blue sky with high thin clouds over fields'],
  chushu: ['golden rice fields under clear late summer skies', 'a gentle breeze over a field of tall grass at sunset', 'ripe grapes hanging on a vine'],
  bailu: ['dew drops on grass and spider webs at dawn', 'early autumn morning mist over a lake', 'white reeds by a river in soft morning light'],
  qiufen: ['a harvest field with sheaves of rice', 'maple leaves half red and half green', 'persimmons ripening on a tree'],
  hanlu: ['chrysanthemums blooming in cool autumn air', 'cold dew on red autumn leaves', 'wild geese flying south over autumn hills'],
  shuangjiang: ['frost on fallen maple leaves', 'persimmons drying on a string in autumn sun', 'a misty mountain forest in red and gold'],
  lidong: ['the last autumn leaves falling with a cold breeze', 'a warm pot of soup on a table at the start of winter', 'radishes and cabbages harvested in a winter garden'],
  xiaoxue: ['the first light snowfall on a quiet street', 'snowflakes on red berries', 'a teapot steaming by a window with light snow outside'],
  daxue: ['heavy snow covering pine trees and rooftops', 'a snowy mountain village under soft grey light', 'footprints in deep snow along a quiet path'],
};

// 季節的光線、天氣和植物，隨機挑一兩個加在描述裡
const SEASON_MOODS = {
  spring: ['soft morning light', 'gentle breeze', 'fresh green leaves', 'blossom petals drifting', 'light spring mist'],
  summer: ['bright warm sunlight', 'dappled leaf shadows', 'clear blue sky', 'lush greenery', 'warm golden evening light'],
  autumn: ['golden afternoon light', 'crisp clear air', 'falling leaves', 'soft amber tones', 'thin high clouds'],
  winter: ['cool soft daylight', 'crisp winter air', 'gentle falling snow', 'frosty window light', 'warm indoor glow against the cold'],
};
const SEASON_OF = {
  newyear: 'winter', chuxi: 'winter', chunjie: 'spring', yuanxiao: 'spring', duanwu: 'summer', qixi: 'summer',
  zhongqiu: 'autumn', chongyang: 'autumn', mother: 'spring', father: 'summer', teacher: 'autumn', valentine: 'winter',
  labor: 'spring', christmas: 'winter', dongzhi: 'winter', cold: 'winter', rain: 'spring', hot: 'summer', sunny: 'summer',
  xiaohan: 'winter', dahan: 'winter', lichun: 'spring', yushui: 'spring', jingzhe: 'spring', chunfen: 'spring', qingming: 'spring', guyu: 'spring',
  lixia: 'summer', xiaoman: 'summer', mangzhong: 'summer', xiazhi: 'summer', xiaoshu: 'summer', dashu: 'summer',
  liqiu: 'autumn', chushu: 'autumn', bailu: 'autumn', qiufen: 'autumn', hanlu: 'autumn', shuangjiang: 'autumn',
  lidong: 'winter', xiaoxue: 'winter', daxue: 'winter',
};

const NAMES_EN = {
  newyear: "New Year's Day", chuxi: "Lunar New Year's Eve", chunjie: 'Lunar New Year', yuanxiao: 'the Lantern Festival',
  duanwu: 'the Dragon Boat Festival', qixi: 'Qixi Festival', zhongqiu: 'the Mid-Autumn Festival', chongyang: 'the Double Ninth Festival',
  mother: "Mother's Day", father: "Father's Day", teacher: "Teachers' Day", valentine: "Valentine's Day", labor: 'Labor Day',
  christmas: 'Christmas', dongzhi: 'the Winter Solstice', sunny: 'a bright sunny day', cloudy: 'a calm overcast day', windy: 'a windy day', any: 'a kind everyday greeting', birthday: 'a birthday', congrats: 'a congratulations celebration', cold: 'a cold snap', rain: 'a rainy day', hot: 'a hot summer day',
};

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
  ink: { p: 'East Asian ink wash painting with light color, no calligraphy' },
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
  const scene = pick(SCENES[id] || TERM_SCENES[id] || ['a calm seasonal landscape']);
  const moods = SEASON_MOODS[SEASON_OF[id]] || [];
  const mood = moods.length ? `, ${pick(moods)}` : '';
  const st = STYLES[style] || pick(Object.values(STYLES));
  const what = NAMES_EN[id] ? `Illustration for ${NAMES_EN[id]}: ` : 'Seasonal illustration: ';
  const palette = st.own ? '' : 'Soft muted Morandi color palette (dusty rose, sage green, oatmeal beige, grey blue), ';
  // 文字限制寫成正面描述（畫圖 AI 比較聽得懂），再加一道「沒有文字」
  return `${what}${scene}${mood}. ${palette}${st.p}, `
    + 'main subject placed in the lower half, calm empty background in the upper third, '
    + 'purely visual wordless image, all surfaces plain and unmarked, no text, no letters, no writing, no signs, no watermark.';
}

export const LANGS = { zh: '繁體中文', en: '英文', ja: '日文' };
export function greetingMessages(id, relation, tone, lang = 'zh') {
  const other = lang !== 'zh';
  return [
    { role: 'system', content: other ? `你是幫上班族寫問候訊息的助理。訊息一律用自然、道地的${LANGS[lang]}寫，不要出現中文或翻譯說明。${lang === 'ja' ? '對主管、長輩、客戶用敬語。' : ''}` : '你是幫台灣上班族寫問候訊息的助理。只用台灣常用的繁體中文。' },
    { role: 'user', content:
      `請${other ? `用${LANGS[lang]}` : ''}寫一則「${OCCASIONS[id]}」的問候訊息，對象是我的${relation}，語氣${TONES[tone]}。${WEATHER.includes(id) || ['any', 'congrats'].includes(id) ? '' : '今天就是這個日子，不要寫成「即將到來」或「臨近」。'}\n`
      + `規則：2 到 3 句、${lang === 'en' ? '35 個英文單字' : lang === 'ja' ? '80 字' : '60 字'}以內；不要寫稱呼、名字或署名，開頭直接進入內容；不要用表情符號以外的特殊格式；`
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
  t = t.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/^[\s「『"]+|[\s」』"]+$/g, '').trim().slice(0, 320);
  // 模型偶爾會寫到一半被截斷：只留到最後一個完整句子
  if (t && !/[。！？!?～~.]$|\p{Extended_Pictographic}\uFE0F?$/u.test(t)) {
    const cut = Math.max(...['。', '！', '？', '!', '?', '. '].map((m) => t.lastIndexOf(m)));
    t = cut > 0 ? t.slice(0, cut + 1) : '';
  }
  return t;
}
