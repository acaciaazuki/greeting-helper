// 介面語言。程式裡的文字都用中文寫，前面加 t（例如 t`共 ${n} 張`）；選英文或日文時從 texts.js 換成翻譯。
// 事先寫在清單裡的文字（節日名稱、畫風等）用 tr(文字)。沒有翻譯就顯示中文。
import { TEXTS } from './texts.js';

export const LANGS = { zh: '繁體中文', en: 'English', ja: '日本語' };
const HTML_LANG = { zh: 'zh-Hant-TW', en: 'en', ja: 'ja' };
let lang = 'zh';
export const getLang = () => lang;
export function setLang(id) { lang = LANGS[id] ? id : 'zh'; if (globalThis.document?.documentElement) document.documentElement.lang = HTML_LANG[lang]; }

const COL = { en: 0, ja: 1 };
export const tr = (text) => (lang === 'zh' ? text : TEXTS[text]?.[COL[lang]] ?? text);
export function t(parts, ...values) {
  const key = parts.reduce((s, p, i) => `${s}{${i - 1}}${p}`);
  return tr(key).replace(/\{(\d)\}/g, (_, i) => values[i] ?? '');
}

// ---------- 外觀：字體大小、系統顏色 ----------
export const SIZES = { small: '小', normal: '普通', large: '大', xlarge: '特大' };
export const THEMES_UI = { auto: '預設（跟著裝置）', light: '淺色', dark: '深色' };
const device = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
let theme = 'auto';
function paint() {
  const root = document.documentElement, dark = theme === 'dark' || (theme !== 'light' && Boolean(device?.matches));
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#23211F' : '#F4F1EC');
}
device?.addEventListener?.('change', paint); // 裝置切換深淺色時跟著變

// 套用設定裡的語言、字體大小和顏色。index.html 開頭有一小段同樣的程式，避免打開時先閃一下淺色
export function applyDisplay(settings = {}) {
  setLang(settings.lang);
  theme = THEMES_UI[settings.theme] ? settings.theme : 'auto';
  document.documentElement.dataset.size = SIZES[settings.textSize] ? settings.textSize : 'normal';
  paint();
}
