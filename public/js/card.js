// 問候卡圖片：背景（AI 畫的或內建插畫）＋網頁自己疊上中文字。
// AI 畫的中文常會錯字，所以字一律由這裡畫上去。
import { getImage, addImage, imageKeys } from './store.js';
import { paintScene } from './scenes.js';
import { fontStack, pickFont, loadFont } from './fonts.js';

export const W = 1080;
export const H = 1350;

const PALETTES = {
  holiday: { bg1: '#EFE3DE', bg2: '#E3CFC8', ink: '#4A4542', a: '#C9A9A0', b: '#D9C3BA', c: '#B9988E' },
  term: { bg1: '#EEF0E8', bg2: '#DDE3D5', ink: '#4A4542', a: '#A9B59E', b: '#C3CCBC', c: '#8E9D84' },
  cold: { bg1: '#E9EDF0', bg2: '#D6DCE2', ink: '#4A4542', a: '#AEB9C3', b: '#C8D0D8', c: '#93A1AE' },
  rain: { bg1: '#E6EAEA', bg2: '#CFD8D8', ink: '#4A4542', a: '#9FB0B0', b: '#BCC8C7', c: '#86999A' },
  hot: { bg1: '#F3ECDF', bg2: '#EAD9BF', ink: '#4A4542', a: '#D6B98F', b: '#E2CCA8', c: '#C4A274' },
};

function paletteFor(o) {
  if (o.kind === 'weather') return PALETTES[o.id] || PALETTES.rain;
  if (o.kind === 'term' && o.id !== 'dongzhi') return PALETTES.term;
  return PALETTES.holiday;
}

// ---------- 內建插畫（沒有 AI 或 AI 失敗時用）----------
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }

const MOTIFS = {
  tangyuan(ctx, p) {
    ctx.fillStyle = p.c; ctx.beginPath();
    ctx.ellipse(540, 930, 300, 70, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(240, 930); ctx.quadraticCurveTo(540, 1260, 840, 930); ctx.fill();
    ctx.fillStyle = p.b; ctx.beginPath(); ctx.ellipse(540, 930, 270, 55, 0, 0, Math.PI * 2); ctx.fill();
    [[440, 915, 52, '#F7F2EE'], [560, 900, 56, '#EBCFC9'], [660, 925, 48, '#F7F2EE'], [510, 950, 44, '#E7DCCB']]
      .forEach(([x, y, r, f]) => circle(ctx, x, y, r, f));
  },
  lantern(ctx, p) {
    [[300, 260, 1], [780, 330, 0.8]].forEach(([x, y, s]) => {
      ctx.strokeStyle = p.c; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 110 * s); ctx.stroke();
      ctx.fillStyle = p.a; ctx.beginPath(); ctx.ellipse(x, y, 120 * s, 100 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.c; ctx.fillRect(x - 50 * s, y - 112 * s, 100 * s, 18 * s); ctx.fillRect(x - 50 * s, y + 94 * s, 100 * s, 18 * s);
      ctx.strokeStyle = p.b; ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(i) * 24 * s + 1, 100 * s, 0, 0, Math.PI * 2); ctx.stroke(); }
    });
  },
  moon(ctx, p) {
    circle(ctx, 720, 330, 170, '#F6EFE2');
    circle(ctx, 720, 330, 150, '#EFE4CF');
    ctx.fillStyle = p.b;
    [[260, 470, 140], [380, 450, 110], [880, 560, 120]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2); ctx.fill(); });
  },
  zongzi(ctx, p) {
    [[420, 980, 1], [650, 1010, 0.8]].forEach(([x, y, s]) => {
      ctx.fillStyle = p.a; ctx.beginPath(); ctx.moveTo(x, y - 150 * s); ctx.lineTo(x - 140 * s, y + 90 * s); ctx.lineTo(x + 140 * s, y + 90 * s); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = p.c; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(x - 90 * s, y); ctx.lineTo(x + 90 * s, y); ctx.stroke();
    });
  },
  tree(ctx, p) {
    ctx.fillStyle = p.a;
    for (let i = 0; i < 3; i++) { const y = 700 + i * 130; ctx.beginPath(); ctx.moveTo(540, y - 170); ctx.lineTo(540 - 130 - i * 50, y + 60); ctx.lineTo(540 + 130 + i * 50, y + 60); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = p.c; ctx.fillRect(515, 1020, 50, 80);
    [[480, 760], [600, 860], [500, 950], [620, 1000], [440, 1010]].forEach(([x, y]) => circle(ctx, x, y, 14, '#F4F1EC'));
  },
  snow(ctx, p) {
    ctx.strokeStyle = p.c; ctx.lineWidth = 5; ctx.lineCap = 'round';
    [[220, 260, 50], [820, 220, 64], [700, 980, 44], [300, 1050, 58], [900, 760, 36]].forEach(([x, y, r]) => {
      for (let k = 0; k < 6; k++) { const t = (k * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); ctx.stroke(); }
    });
  },
  rain(ctx, p) {
    ctx.fillStyle = p.a; ctx.beginPath(); ctx.arc(540, 950, 230, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p.c; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(540, 950); ctx.lineTo(540, 1160); ctx.arc(510, 1160, 30, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = p.b;
    for (let i = 0; i < 18; i++) { const x = 120 + (i * 157) % 860, y = 180 + (i * 211) % 560; ctx.beginPath(); ctx.ellipse(x, y, 7, 22, 0.2, 0, Math.PI * 2); ctx.fill(); }
  },
  sun(ctx, p) {
    circle(ctx, 760, 300, 150, p.a);
    ctx.strokeStyle = p.b; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const t = (k * Math.PI) / 6; ctx.beginPath(); ctx.moveTo(760 + Math.cos(t) * 190, 300 + Math.sin(t) * 190); ctx.lineTo(760 + Math.cos(t) * 240, 300 + Math.sin(t) * 240); ctx.stroke(); }
  },
  leaves(ctx, p) {
    ctx.strokeStyle = p.c; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(140, 1250); ctx.quadraticCurveTo(420, 900, 860, 820); ctx.stroke();
    [[260, 1080, -0.6], [380, 980, 0.5], [520, 920, -0.4], [650, 870, 0.6], [780, 840, -0.2]].forEach(([x, y, r], i) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = i % 2 ? p.a : p.b;
      ctx.beginPath(); ctx.ellipse(0, -40, 26, 52, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
  },
  flowers(ctx, p) {
    [[300, 1000, 70], [540, 1080, 90], [790, 990, 64]].forEach(([x, y, r]) => {
      for (let k = 0; k < 5; k++) { const t = (k * 2 * Math.PI) / 5; circle(ctx, x + Math.cos(t) * r * 0.7, y + Math.sin(t) * r * 0.7, r * 0.55, p.a); }
      circle(ctx, x, y, r * 0.4, '#F4F1EC');
    });
  },
};

const MOTIF_OF = {
  dongzhi: 'tangyuan', yuanxiao: 'tangyuan', chunjie: 'lantern', chuxi: 'lantern', newyear: 'lantern',
  zhongqiu: 'moon', duanwu: 'zongzi', christmas: 'tree', cold: 'snow', rain: 'rain', hot: 'sun',
  mother: 'flowers', father: 'flowers', teacher: 'flowers', valentine: 'flowers', chongyang: 'flowers', qixi: 'moon',
};

// compact：上下都有字卡時，把插畫縮小放在中間
export function paintPlaceholder(ctx, occasion, compact = false, variant = 0, artStyle = 'auto') {
  if (paintScene(ctx, occasion.id, variant, artStyle)) return; // 事先畫好的插畫；沒有時才用下面的簡單圖案
  const p = paletteFor(occasion);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, p.bg1); g.addColorStop(1, p.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (compact) { ctx.translate(W / 2, 640); ctx.scale(0.6, 0.6); ctx.translate(-W / 2, -H / 2); }
  (MOTIFS[MOTIF_OF[occasion.id] || 'leaves'])(ctx, p);
  ctx.restore();
}

// ---------- AI 背景（有快取）----------
// 網頁上顯示的畫風選項（值要和伺服器的清單一致），依類別分組
export const STYLE_GROUPS = [
  ['插畫／手繪感', [['watercolor', '水彩'], ['pastel', '粉彩'], ['pencil', '色鉛筆'], ['flat', '扁平插畫'], ['lineart', '極簡線稿'], ['oil', '油畫'], ['riso', 'Risograph'], ['ink', '水墨']]],
  ['卡通／角色設定', [['anime', '日系動畫'], ['chibi', 'Q 版'], ['sticker', '貼紙'], ['picturebook', '兒童繪本']]],
  ['立體／材質感', [['figure', '3D 公仔'], ['clay', '黏土定格'], ['felt', '羊毛氈'], ['papercraft', '紙雕'], ['papercut', '剪紙'], ['bricks', '積木'], ['crochet', '毛線鉤織']]],
  ['數位／未來感', [['pixel', 'Pixel Art'], ['retro8', '8-bit／16-bit'], ['cyberpunk', 'Cyberpunk'], ['synthwave', 'Synthwave'], ['isometric', '等角插畫']]],
  ['平面／印刷感', [['swiss', '瑞士國際風格'], ['bauhaus', '包浩斯'], ['retroposter', '復古海報'], ['collage', '拼貼'], ['magazine', '雜誌編排']]],
  ['攝影／寫實感', [['lifestyle', '生活照'], ['macro', '微距特寫'], ['polaroid', '拍立得'], ['bokeh', '淺景深'], ['documentary', '自然光紀實'], ['photo', '照片感']]],
  ['其他', [['random', '每次隨機']]],
];

const cacheKey = (o, style) => `${o.id}-${new Date().getFullYear()}-${style}`;

export async function aiBackground(occasion, { fresh = false, style = 'watercolor', onFull = () => {} } = {}) {
  // 同一個節日、同一種畫風先用最近畫的那張；按「換一張圖」才重畫，之前的也會留著
  // 「每次隨機」在這裡先挑好一種畫風，畫好的圖也照那種畫風存起來重複使用
  if (style === 'random') {
    const all = STYLE_GROUPS.flatMap(([, opts]) => opts.map(([v]) => v)).filter((v) => v !== 'random');
    style = all[Math.floor(Math.random() * all.length)];
  }
  const key = cacheKey(occasion, style);
  if (!fresh) {
    const last = (await imageKeys(key)).find((k) => k.split('#')[0] === key), hit = last && await getImage(last);
    if (hit) return hit;
  }
  const res = await fetch('/api/image', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ occasion: occasion.id, style }),
  });
  if (res.status === 429) throw new Error((await res.json().catch(() => ({}))).error || 'quota');
  if (!res.ok) throw new Error('AI 畫圖暫時無法使用');
  const blob = await res.blob();
  if (!await addImage(key, blob)) onFull();
  return blob;
}

function loadImg(blob) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
}

function drawCover(ctx, img) {
  const s = Math.max(W / img.width, H / img.height);
  const w = img.width * s, h = img.height * s;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// 目前卡片用的字體，以及內文和標題的粗細
let FONT = fontStack(''), BODY = 400, BOLD = 600;

// 斷行：中文、日文一個字一個字量，標點不放在行首；英文整個單字一起換行
const NO_START = '，。、！？；：」』）,.!?;:)ー々ぁぃぅぇぉっゃゅょァィゥェォッャュョ';
export function wrapText(ctx, text, maxWidth) {
  const lines = [], wide = (x) => ctx.measureText(x.trimEnd()).width > maxWidth;
  for (const para of String(text).split(/\n+/)) {
    let line = '';
    for (const word of para.match(/[!-~\u00C0-\u024F\u2018-\u201D]+ *|[^]/gu) || []) {
      for (const part of wide(word) ? word : [word]) { // 比一行還長的單字只好拆開
        if (wide(line + part) && line && !NO_START.includes(part)) { lines.push(line.trimEnd()); line = part; } else line += part;
      }
    }
    if (line.trim()) lines.push(line.trimEnd());
  }
  return lines;
}

// 畫出整張卡：背景＋大字祝福＋小字日期＋下方的問候語。字全部由網頁畫，不會有錯字。
export async function renderCard(canvas, occasion, { background = null, subtitle = '', message = '', signature = '', variant = 0, artStyle = 'auto', font = '', stale = null } = {}) {
  const wish = occasion.wish || occasion.name;
  await loadFont(font, wish, `${subtitle}${message}${signature}——`);
  FONT = fontStack(font); [, , , , BODY, BOLD] = pickFont(font);
  const bgImage = background ? await loadImg(background).catch(() => null) : null;
  if (stale && stale()) return canvas; // 等字體下載時使用者又改了設定，舊的就不畫了
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const hasMsg = Boolean(message && message.trim());
  if (bgImage) drawCover(ctx, bgImage); else paintPlaceholder(ctx, occasion, hasMsg, variant, artStyle);
  const p = paletteFor(occasion);
  ctx.textBaseline = 'middle';

  // 上方：大字祝福和日期（半透明米白底，任何背景都看得清楚）
  const top = 80;
  ctx.fillStyle = 'rgba(244, 241, 236, 0.82)';
  roundRect(ctx, 140, top, 800, 270, 48); ctx.fill();
  ctx.fillStyle = p.ink; ctx.textAlign = 'center';
  let size = 124;
  ctx.font = `${BOLD} ${size}px ${FONT}`;
  while (ctx.measureText(wish).width > 700 && size > 60) { size -= 6; ctx.font = `${BOLD} ${size}px ${FONT}`; }
  ctx.fillText(wish, W / 2, top + (subtitle ? 115 : 135));
  if (subtitle) {
    ctx.fillStyle = '#8A827C'; ctx.font = `${BODY} 38px ${FONT}`;
    ctx.fillText(subtitle, W / 2, top + 215);
  }

  // 下方：問候語。字級依字數自動縮小，底色依那塊圖片的明暗和複雜程度自動調整透明度
  const sig = (signature || '').trim().slice(0, 30);
  if (hasMsg || sig) drawMessage(ctx, message.trim(), p, sig);
  return canvas;
}

// 看一塊區域的平均亮度和明暗變化（變化大＝圖案複雜）
function analyzeRegion(ctx, x, y, w, h) {
  try {
    const d = ctx.getImageData(Math.round(x), Math.round(y), Math.round(w), Math.round(h)).data;
    let sum = 0, sq = 0, n = 0;
    for (let i = 0; i < d.length; i += 16) { // 每 4 個像素取 1 個
      const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      sum += l; sq += l * l; n++;
    }
    const lum = sum / n;
    return { lum, std: Math.sqrt(Math.max(0, sq / n - lum * lum)) };
  } catch {
    return { lum: 200, std: 60 };
  }
}

function drawMessage(ctx, message, p, signature = '') {
  const maxW = 760;
  // 字數少用大一點的字，字數多就縮小，盡量不超過 5 行
  let fs = 36, lines;
  for (;;) {
    ctx.font = `${BODY} ${fs}px ${FONT}`;
    lines = wrapText(ctx, message, maxW);
    if (lines.length <= 5 || fs <= 26) break;
    fs -= 2;
  }
  lines = message ? lines.slice(0, 8) : [];
  const lh = Math.round(fs * 1.55);
  // 署名：小一號的字，靠右放在問候語下面
  const sfs = Math.max(24, fs - 6);
  const sigText = signature ? `—— ${signature}` : '';
  ctx.font = `${BODY} ${sfs}px ${FONT}`;
  const sigW = sigText ? ctx.measureText(sigText).width : 0;
  const sigH = sigText ? Math.round(sfs * 1.7) : 0;
  ctx.font = `${BODY} ${fs}px ${FONT}`;
  const textW = Math.max(sigW, ...lines.map((l) => ctx.measureText(l).width));
  const padX = 34, padY = 26;
  const boxW = Math.min(W - 120, textW + padX * 2);
  const boxH = lines.length * lh + sigH + padY * 2;
  const x0 = (W - boxW) / 2;
  const y0 = H - 64 - boxH;

  // 依背景決定底色和字色：亮背景用淡米白底＋深字，暗背景用淡深灰底＋淺字
  const { lum, std } = analyzeRegion(ctx, x0, y0, boxW, boxH);
  const light = lum >= 130;
  const alpha = Math.min(0.62, Math.max(0.3, 0.3 + (std / 80) * 0.3 + (light ? 0 : 0.05)));
  ctx.fillStyle = light ? `rgba(244, 241, 236, ${alpha.toFixed(2)})` : `rgba(58, 54, 51, ${alpha.toFixed(2)})`;
  roundRect(ctx, x0, y0, boxW, boxH, 30); ctx.fill();

  // 字加一點柔和的光暈，底色淡的時候也看得清楚
  ctx.save();
  ctx.fillStyle = light ? p.ink : '#F4F1EC';
  ctx.shadowColor = light ? 'rgba(244, 241, 236, 0.9)' : 'rgba(40, 37, 35, 0.8)';
  ctx.shadowBlur = 8;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `${BODY} ${fs}px ${FONT}`;
  lines.forEach((ln, i) => ctx.fillText(ln, x0 + padX, y0 + padY + lh / 2 + i * lh));
  if (sigText) {
    ctx.font = `${BODY} ${sfs}px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(sigText, x0 + boxW - padX, y0 + padY + lines.length * lh + sigH / 2);
  }
  ctx.restore();
}

export function canvasBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
