import { todayStr, occasionsOn, upcoming, addDays, weekday, hasLunarData, occasionsOfYear } from './holidays.js';
import { load, uid, exportBackup, importBackup, clearImages, imageKeys, parseImageKey, getImage, deleteImage, clearLocal, hasLocal, defaults, openStore, onSaveFailed } from './store.js';
import { RELATIONS, TONES, WEATHER_OCCASIONS, composeTemplate, fullGreeting, aiGreeting, anyCard } from './greetings.js';
import { cityWeather, normalizeCity } from './weather.js';
import { renderCard, aiBackground, canvasBlob, STYLE_GROUPS } from './card.js';
import { sceneCount, autoStyle, SPECIALS, isSpecial } from './scenes.js';
import { ART_STYLES } from './styles.js';
import { THEMES } from './library.js';
import { lunarOf, LUNAR_MIN, LUNAR_MAX } from './lunar.js';
import { fontsFor, pickFont, loadFont } from './fonts.js';
import { t, tr, getLang, applyDisplay, LANGS, SIZES, THEMES_UI } from './i18n.js';
import { privacyNodes, licenseNodes } from './legal.js';
import { askConsent } from './consent.js';
import { account, init, siteLogin, persist, retry, login as goLogin, logout, removeCloud, moveLegacy } from './account.js';
import { icon, waitFlower } from './icons.js';
import { icsFor } from './ics.js';
import { isNative } from './device.js';
import { startPwa, startOffline, installState, install, canSaveFont, saveFont } from './pwa.js';

const readable = await openStore(); // iOS App 要先把檔案讀進來
const state = load();
applyDisplay(state.settings);
const $ = (sel, root = document) => root.querySelector(sel);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(k));
  return n;
};
const WEEK = '日一二三四五六';
const fmtDate = (s) => t`${Number(s.slice(5, 7))}月${Number(s.slice(8, 10))}日 週${tr(WEEK[weekday(s)])}`;
const GROUP_LABEL = { major: '大節日', term: '節氣', other: '其他節日', weather: '天氣提醒' };
// 農曆日期：中文寫「十一月十五」，英文和日文寫數字
const lunarDay = (l) => (getLang() === 'zh' ? l.text : l.leap ? t`閏${l.month}月${l.day}日` : t`${l.month}月${l.day}日`);
const lunarText = (s) => { const l = lunarOf(s); return l ? t`農曆${lunarDay(l)}` : ''; };

let aiReady = false;
// AI 額度用完後，10 分鐘內不再去問伺服器，直接用事先準備好的內容，不用每次都等
let quotaUntil = 0;
// 額度在世界標準時間 0 點（台灣早上 8 點）恢復；在那之前，「換一張圖」旁邊一直顯示提醒
let emptyUntil = 0;
const DAY = 24 * 3600 * 1000, TAIPEI = 8 * 3600 * 1000;
// 這個網路今天的 AI 次數用完了，到哪個時間恢復（文字和圖片分開算）
const dailyUntil = { text: 0, image: 0 };
const nextReset = () => (Math.floor(Date.now() / DAY) + 1) * DAY;
// 半夜到早上 8 點之間說「今早」，其他時間說「明早」
const morning = () => (Math.floor((Date.now() + TAIPEI) / DAY) === Math.floor((nextReset() + TAIPEI) / DAY) ? t`今早` : t`明早`);
const kindName = (kind) => (kind === 'image' ? t`插畫` : t`問候語`);
const quotaNote = () => {
  const now = Date.now();
  if (!state.settings.useAI) return '';
  if (now < emptyUntil) return t`AI 額度已燒光，${morning()} 8 點恢復`;
  const kind = ['image', 'text'].find((k) => now < dailyUntil[k]);
  return kind ? t`今天的 AI ${kindName(kind)}用完了，${morning()} 8 點恢復` : '';
};
const useAI = (kind) => aiReady && state.settings.useAI && Date.now() >= Math.max(quotaUntil, dailyUntil[kind]);
const READY = '事先寫好';
function aiFailed(e, kind) {
  const what = kindName(kind);
  if (e && e.message === 'daily') { dailyUntil[kind] = nextReset(); toast(t`這個網路今天的 AI ${what}用完了（同一個 Wi-Fi 一起算），${morning()} 8 點恢復。先用事先準備好的${what}`); } else if (e && e.message === 'quota') { quotaUntil = Date.now() + 10 * 60 * 1000; emptyUntil = nextReset(); toast(t`今天的免費 AI 額度用完了，改用事先準備好的問候語和插畫`); } else if (e && e.message === 'busy') toast(t`請 AI 幫忙的次數太密了，等一分鐘再試。先用事先準備好的${what}`); else toast(t`AI 暫時沒有回應，改用事先準備好的${what}`);
}
let current = null; // { contact, occasion, body, bgBlob, aiText }

function toast(msg) {
  const box = $('#toast'); box.textContent = msg; box.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => box.classList.remove('show'), Math.max(2200, msg.length * (getLang() === 'en' ? 70 : 160)));
}

function download(blob, name) {
  if (isNative()) { // App 裡不能直接下載，改開 iOS 的分享選單，可以存到相簿或「檔案」
    const files = [new File([blob], name, { type: blob.type })];
    if (navigator.canShare?.({ files })) navigator.share({ files }).catch(() => {}); else toast(t`這台裝置沒辦法存檔`);
    return;
  }
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
}

// ---------- 今天 ----------
function wantsOccasion(c, o) {
  const g = o.kind === 'weather' ? 'weather' : o.group;
  return (c.groups || []).includes(g);
}

function personRow(c, o, extra = '') {
  return el('li', { class: 'person' },
    el('span', { class: 'who' }, c.name, el('small', {}, ` ${tr(c.relation)}・${tr(TONES[c.tone])}${extra}`)),
    el('button', { class: 'pill', onclick: () => openCard(c, o) }, t`產生問候`));
}

// 首頁最上面：最常用的「寫一張卡片」和接下來的三個節日
const daysTo = (d) => Math.round((Date.parse(d) - Date.parse(todayStr())) / DAY);
function gallery(today, occs) {
  const main = occs.find((o) => o.group !== 'term') || occs[0];
  const title = t`今天，想起了誰？`;
  loadFont(getLang() === 'ja' ? 'noto-serif-jp' : 'noto-serif-tc', title, tr('問候小幫手'));
  const next = upcoming(today, 90).filter((o) => o.group === 'major').slice(0, 3);
  return el('section', { class: 'gallery' },
    el('div', { class: 'gallery-text' },
      el('h2', {}, title.split(/(?<=[，、])/).map((part) => el('span', {}, part))),
      el('p', {}, t`選一個人，寫一張問候卡。字和圖每次都不一樣，名字不會交給 AI。`),
      el('div', { class: 'actions' },
        el('button', { class: 'pill dark big', onclick: () => openCard(null, main || anyCard(today)) }, main ? t`寫一張${tr(main.name)}卡片` : t`寫一張卡片`),
        el('button', { class: 'link', onclick: () => $('#calendar').scrollIntoView({ behavior: 'smooth', block: 'start' }) }, t`挑一個日子`))),
    el('ul', { class: 'next' }, next.map((o) => el('li', {}, el('button', { onclick: () => openCard(null, o) }, el('b', {}, tr(o.name)), el('small', {}, daysTo(o.date) ? t`再 ${daysTo(o.date)} 天` : t`今天`))))));
}

function renderToday() {
  // 電腦版是兩欄，順序和手機一樣：今天、天氣、（預覽）、快到了、月曆
  const view = el('div', { class: 'home' }); const today = todayStr();
  const occs = occasionsOn(today).filter((o) => o.group !== 'term' || !state.contacts.length || state.contacts.some((c) => wantsOccasion(c, o)));

  $('#view').replaceChildren(...notices(), gallery(today, occs), view);

  // 節日卡
  const hol = el('section', { class: 'card rose' }, el('h2', {}, t`今天要問候誰`));
  if (!occs.length) {
    const next = upcoming(today, 60).find((o) => o.group === 'major');
    hol.append(el('p', { class: 'muted' }, t`今天沒有節日。`, next ? t`下一個大節日是 ${fmtDate(next.date)} 的${tr(next.name)}。` : ''));
  }
  for (const o of occs) {
    hol.append(el('h3', {}, tr(o.name), el('span', { class: 'tag' }, tr(GROUP_LABEL[o.group]))));
    const people = state.contacts.filter((c) => wantsOccasion(c, o));
    if (people.length) hol.append(el('ul', { class: 'people' }, people.map((c) => personRow(c, o))));
    else hol.append(el('p', { class: 'muted' }, state.contacts.length ? t`沒有聯絡人勾選這類節日。` : t`還沒有聯絡人。`),
      el('button', { class: 'pill', onclick: () => openCard(null, o) }, t`先看看問候卡`));
  }
  hol.append(el('p', { class: 'muted small' }, t`隨時都可以做：`), el('div', { class: 'actions' },
    Object.entries(CARD_NAME).map(([pic, [name, title]]) => el('button', { class: 'pill with-icon', onclick: () => openCard(null, anyCard(today, title)) }, icon(pic), tr(name)))));
  view.append(hol);

  // 天氣卡
  const wx = el('section', { class: 'card sage' }, el('h2', {}, t`天氣提醒`));
  const withCity = state.contacts.filter((c) => c.city && (c.groups || []).includes('weather'));
  if (!withCity.length) {
    wx.append(el('p', { class: 'muted' }, t`在聯絡人填上城市並勾選「天氣提醒」，寒流、下雨或很熱的時候就會出現在這裡。`));
  } else {
    const box = el('div', {}, el('p', { class: 'muted' }, t`正在查天氣…`));
    wx.append(box);
    loadWeather(withCity, box);
  }
  // 不用等提醒，也可以自己挑天氣做卡片
  wx.append(el('p', { class: 'muted small' }, t`也可以自己選天氣做卡片：`),
    el('div', { class: 'actions' }, Object.values(WEATHER_OCCASIONS).map((o) => el('button', { class: 'pill with-icon', onclick: () => openCard(null, { ...o, date: today }) }, icon(o.id), tr(o.name)))));
  view.append(wx);

  // 問候卡預覽
  view.append(el('section', { class: 'card oat', id: 'preview', hidden: !current }));
  if (current) renderPreview();

  // 快到了
  const soon = upcoming(today, 30).filter((o) => o.group !== 'term' || o.id === 'lichun' || o.id === 'qingming');
  const up = el('section', { class: 'card plain' }, el('h2', {}, t`快到了`));
  up.append(el('ul', { class: 'soon' }, soon.map((o) => el('li', {},
    el('span', {}, el('b', {}, tr(o.name)), el('small', {}, ' ' + fmtDate(o.date))),
    el('span', {},
      el('button', { class: 'pill primary', onclick: () => openCard(null, o) }, t`做卡片`),
      el('button', { class: 'pill second', onclick: () => download(icsFor([o]), `${tr(o.name)}.ics`) }, t`加入行事曆`))))));
  up.append(el('button', { class: 'pill second with-icon year', onclick: exportYear }, icon('calendar'), t`把未來一年的大節日都加入行事曆`));
  if (!hasLunarData(Number(today.slice(0, 4)) + 1)) up.append(el('p', { class: 'muted' }, t`明年的農曆節日資料還沒更新。`));
  view.append(up);
  view.append(calendar());
}

// ---------- 月曆：國曆加農曆，點任何一天就能做那天的卡片 ----------
let pickedDate = null, shownMonth = null; // shownMonth：'YYYY-MM'
const two = (n) => String(n).padStart(2, '0');

function calendar(focusDay = false) {
  const today = todayStr();
  pickedDate = pickedDate || today;
  shownMonth = shownMonth || pickedDate.slice(0, 7);
  const [y, m] = shownMonth.split('-').map(Number);
  const box = el('section', { class: 'card sage', id: 'calendar' });
  const redraw = (focus) => { const n = calendar(focus); box.replaceWith(n); if (focus) n.querySelector('.day.on')?.focus(); };
  const show = (yy, mm) => { const d = new Date(Date.UTC(yy, mm - 1, 1)), ny = d.getUTCFullYear(); if (ny < LUNAR_MIN || ny > LUNAR_MAX) return; shownMonth = `${ny}-${two(d.getUTCMonth() + 1)}`; redraw(); };
  const choose = (d) => { const yy = Number(d.slice(0, 4)); if (yy < LUNAR_MIN || yy > LUNAR_MAX) return; pickedDate = d; shownMonth = d.slice(0, 7); redraw(true); };
  const options = (from, to, now, unit) => Array.from({ length: to - from + 1 }, (_, i) => el('option', { value: from + i, selected: from + i === now }, unit(from + i)));

  box.append(el('h2', {}, t`月曆`, el('small', {}, t`　點一天，做那天的卡片`)),
    el('div', { class: 'calbar' },
      el('button', { class: 'pill', 'aria-label': t`上個月`, disabled: y === LUNAR_MIN && m === 1, onclick: () => show(y, m - 1) }, '‹'),
      el('select', { 'aria-label': t`年`, onchange: (e) => show(Number(e.target.value), m) }, options(LUNAR_MIN, LUNAR_MAX, y, (n) => t`${n}年`)),
      el('select', { 'aria-label': t`月`, onchange: (e) => show(y, Number(e.target.value)) }, options(1, 12, m, (n) => t`${n}月`)),
      el('button', { class: 'pill', 'aria-label': t`下個月`, disabled: y === LUNAR_MAX && m === 12, onclick: () => show(y, m + 1) }, '›'),
      el('button', { class: 'pill', onclick: () => choose(today) }, t`今天`)));

  const first = `${shownMonth}-01`, days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const events = new Map();
  for (const o of occasionsOfYear(y)) if (o.date.startsWith(shownMonth)) events.set(o.date, [...(events.get(o.date) || []), o]);
  const grid = el('div', { class: 'cal' }, [...WEEK].map((w) => el('span', { class: 'wk', 'aria-hidden': 'true' }, tr(w))));
  for (let i = 0; i < weekday(first); i++) grid.append(el('span'));
  for (let i = 1; i <= days; i++) {
    const d = `${shownMonth}-${two(i)}`, l = lunarOf(d), evs = events.get(d) || [];
    const main = evs.find((o) => o.group !== 'term') || evs[0];
    const label = main ? tr(main.name) : getLang() !== 'zh' ? `${l.month}/${l.day}` : l.day === 1 ? l.monthName : l.dayName; // 初一顯示月份
    grid.append(el('button', {
      class: `day${d === today ? ' today' : ''}${d === pickedDate ? ' on' : ''}${main ? (main.group === 'term' ? ' term' : ' fest') : l.day === 1 ? ' first' : ''}`,
      'aria-pressed': String(d === pickedDate), 'aria-label': t`${fmtDate(d)}，農曆${lunarDay(l)}${evs.map((o) => t`，${tr(o.name)}`).join('')}`,
      onclick: () => choose(d),
      onkeydown: (e) => { const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (step) { e.preventDefault(); choose(addDays(d, step)); } },
    }, el('b', {}, i), el('small', {}, label)));
  }
  box.append(grid);

  // 選到的那天可以做什麼
  const any = anyCard(pickedDate);
  const row = (o, note) => el('li', {}, el('span', {}, el('b', {}, tr(o.name)), el('small', {}, note ? ' ' + note : '')),
    el('span', {}, el('button', { class: 'pill primary', onclick: () => openCard(null, o) }, t`做卡片`),
      el('button', { class: 'pill second', onclick: () => download(icsFor([o]), `${tr(o.name)}-${o.date}.ics`) }, t`加入行事曆`)));
  box.append(el('h3', { class: 'picked' }, `${fmtDate(pickedDate)}・${lunarText(pickedDate)}`),
    el('ul', { class: 'soon' }, occasionsOn(pickedDate).map((o) => row(o)), row(any, t`任何場合`)));
  return box;
}

function exportYear() {
  const today = todayStr();
  const list = upcoming(today, 365).filter((o) => o.group === 'major');
  download(icsFor(list), t`問候小幫手-節日.ics`);
  toast(t`已下載 ${list.length} 個節日的行事曆檔`);
}

async function loadWeather(contacts, box) {
  const cities = [...new Set(contacts.map((c) => normalizeCity(c.city)))];
  const results = await Promise.all(cities.map((c) => cityWeather(c).catch(() => null)));
  box.replaceChildren();
  let any = false;
  results.forEach((w, i) => {
    if (!w) { box.append(el('p', { class: 'muted' }, t`${tr(cities[i])}：暫時查不到天氣。`)); return; }
    for (const a of w.alerts) {
      any = true;
      const detail = a.id === 'rain' ? t`降雨機率 ${w.today.rain}%` : a.id === 'hot' ? t`最高 ${Math.round(w.today.max)}°C` : a.id === 'windy' ? t`陣風時速 ${Math.round(w.today.gust)} 公里` : t`最低 ${Math.round(w.today.min)}°C`;
      box.append(el('h3', {}, getLang() === 'zh' ? `${w.city}${a.name}` : t`${tr(w.city)}${tr(a.name)}`, el('span', { class: 'tag' }, detail)));
      const people = contacts.filter((c) => normalizeCity(c.city) === w.city);
      box.append(el('ul', { class: 'people' }, people.map((c) => personRow(c, a))));
    }
  });
  if (results.some(Boolean)) box.append(el('p', { class: 'muted small' }, el('a', { href: 'https://open-meteo.com', target: '_blank', rel: 'noopener' }, 'Weather data by Open-Meteo.com')));
  if (!any && results.some(Boolean)) {
    box.append(el('p', { class: 'muted' }, t`今天各城市天氣都還好，不用特別問候。`));
  }
}

// ---------- 問候卡 ----------
function avoidList(contact) {
  return state.sent.filter((s) => contact && s.contactId === contact.id).map((s) => s.body);
}

// picture：使用已經畫好的圖，不再請 AI 重畫
async function openCard(contact, occasion, picture = null) {
  const tone = contact ? contact.tone : 'formal';
  occasion = { ...occasion }; // 萬用卡的標題可以改，不要動到原本的資料
  current = { contact, occasion, tone, body: composeTemplate(occasion, tone, avoidList(contact)), bgBlob: picture, variant: Math.floor(Math.random() * Math.max(1, sceneCount(occasion.id))), source: READY };
  renderToday();
  $('#preview').scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (useAI('text') && !themed()) newAIText();
  if (useAI('image') && !picture) newAIImage(false);
}

function switchContact(id) {
  if (!current) return;
  const c = state.contacts.find((x) => x.id === id) || null;
  current.contact = c;
  current.tone = c ? c.tone : 'formal';
  current.edited = null;
  current.body = composeTemplate(current.occasion, current.tone, avoidList(c));
  current.source = READY;
  renderPreview();
  if (useAI('text') && !themed()) newAIText();
}

// 只改這張卡片的語氣，聯絡人原本的設定不變
function switchTone(tone) {
  if (!current) return;
  current.tone = tone;
  current.edited = null;
  current.body = composeTemplate(current.occasion, tone, avoidList(current.contact));
  current.source = READY;
  renderPreview();
  $('#tone')?.focus();
  if (useAI('text') && !themed()) newAIText();
}

let textNo = 0; // 等 AI 回覆時又換了語氣或對象，舊的回覆就不用
async function newAIText() {
  if (!current) return;
  const c = current, no = ++textNo;
  let ok = false;
  setBusy('text', true);
  try {
    const text = await aiGreeting(c.occasion, c.contact ? c.contact.relation : '同事', c.tone);
    if (no !== textNo) return;
    c.body = text;
    c.source = 'AI'; c.edited = null;
    ok = true;
  } catch (e) {
    if (no !== textNo) return;
    aiFailed(e, 'text');
    c.body = composeTemplate(c.occasion, c.tone, avoidList(c.contact));
    c.source = READY; c.edited = null;
  }
  setBusy('text', false, ok && c);
  if (current === c) renderPreview();
}

// 選了寫意彩墨或動物名畫就用內建的畫，不請 AI 畫
const flower = () => (isSpecial(state.settings.flower) ? state.settings.flower : '');
let imageNo = 0; // 等 AI 畫圖時又換了畫風，舊的圖就不用
async function newAIImage(fresh) {
  if (!current || flower()) return;
  const c = current, no = ++imageNo;
  let ok = false;
  setBusy('image', true);
  try {
    const picture = await aiBackground(c.occasion, { fresh, style: state.settings.imageStyle || 'watercolor', onFull: () => toast(t`裝置空間不夠，這張圖沒有留下來。可以到「傳過的」刪掉用不到的圖片`) });
    if (no !== imageNo) return;
    c.bgBlob = picture;
    if (fresh) emptyUntil = 0; // 真的畫出新圖，代表額度恢復了
    ok = true;
  } catch (e) {
    if (no !== imageNo) return;
    aiFailed(e, 'image');
    if (fresh) { c.bgBlob = null; c.variant++; }
  }
  setBusy('image', false, ok && c);
  if (current === c) renderPreview();
}

// 等 AI 時的提示：小白花慢慢轉，做完變成打勾，過一下就收起來。
// made 記這次做好了什麼、是哪張卡片的；沒有成功或已經換到別張卡片，就不打勾
const busy = { text: false, image: false }, made = { text: null, image: null };
function setBusy(k, v, card = null) {
  if (v && !busy.text && !busy.image) made.text = made.image = null;
  busy[k] = v; made[k] = card || null;
  clearTimeout(setBusy.t);
  if (!busy.text && !busy.image) setBusy.t = setTimeout(() => { made.text = made.image = null; showBusy(); }, 2600);
  showBusy();
}
function showBusy() { $('#busy')?.replaceWith(busyLine()); }
function busyLine() {
  const waiting = busyText(), done = waiting ? '' : madeText(), line = el('p', { class: `muted${done ? ' done' : ''}`, id: 'busy' });
  if (waiting || done) line.append(waitFlower(), el('span', {}, waiting || done));
  line.style.setProperty('--at', `-${Math.round(performance.now())}ms`); // 畫面重畫時從原本的角度接著轉，不會跳回開頭
  return line;
}
const madeText = () => {
  const text = made.text && made.text === current, image = made.image && made.image === current;
  return text && image ? t`問候語和圖都好了` : text ? t`問候語寫好了` : image ? t`背景畫好了` : '';
};
const busyText = () => (busy.text && busy.image ? t`AI 正在寫問候語和畫圖…` : busy.text ? t`AI 正在寫問候語…` : busy.image ? t`AI 正在畫背景，要等幾秒…` : '');

// 萬用卡選了「謝謝您」這類標題時，用對應主題的句子；AI 不知道標題，寫出來會對不上。
// 生日和恭賀有自己的場合代號，AI 看得懂，可以照常寫。
const themed = () => current.occasion.id === 'any' && current.occasion.wish !== THEMES[0].title;
function setTitle(t) {
  const next = anyCard(current.occasion.date, t);
  if (next.id !== current.occasion.id) { // 換到有專屬插畫的主題
    current.occasion = next; current.bgBlob = null;
    current.variant = Math.floor(Math.random() * sceneCount(next.id));
    if (useAI('image')) newAIImage(false);
  }
  current.occasion.wish = t;
  current.body = composeTemplate(current.occasion, current.tone, avoidList(current.contact));
  current.source = READY; current.edited = null;
  if (useAI('text') && !themed()) newAIText();
  return renderPreview();
}
function changeText() {
  if (useAI('text') && !themed()) return newAIText();
  current.body = composeTemplate(current.occasion, current.tone, [...avoidList(current.contact), current.body]);
  current.source = READY; current.edited = null;
  return renderPreview();
}
function changeImage() {
  if (useAI('image') && !flower()) return newAIImage(true);
  current.bgBlob = null; current.variant++;
  return renderPreview();
}

function greetingText() {
  return fullGreeting(current.contact ? current.contact.name : '', current.tone, current.body);
}

async function renderPreview() {
  const box = $('#preview'); if (!box || !current) return;
  box.hidden = false;
  const { contact, occasion } = current;
  const canvas = el('canvas', { class: 'cardimg', 'aria-label': t`${tr(occasion.wish || occasion.name)}問候卡` });
  const text = el('textarea', { rows: 4, 'aria-label': t`問候語，可以直接修改`, oninput: (e) => {
    current.edited = e.target.value;
    clearTimeout(renderPreview.t);
    renderPreview.t = setTimeout(() => drawCurrent(canvas), 300); // 改字時圖片上的字跟著更新
  } }, current.edited || greetingText());
  box.replaceChildren(...[
    el('h2', {}, t`問候卡預覽`, el('small', {}, `　${tr(occasion.name)}${occasion.date ? '・' + fmtDate(occasion.date) : ''}`)),
    el('div', { class: 'actions' },
      state.contacts.length ? el('label', { class: 'stylepick' }, t`給誰`,
        el('select', { 'aria-label': t`給誰`, onchange: (e) => switchContact(e.target.value) },
          el('option', { value: '', selected: !contact }, t`不指定`),
          state.contacts.map((c) => el('option', { value: c.id, selected: contact && c.id === contact.id }, c.name)))) : null,
      el('label', { class: 'stylepick' }, t`語氣`,
        el('select', { id: 'tone', 'aria-label': t`語氣`, onchange: (e) => switchTone(e.target.value) },
          Object.entries(TONES).map(([k, name]) => el('option', { value: k, selected: k === current.tone }, tr(name)))))),
    occasion.kind === 'any' ? el('div', { class: 'title' },
      el('label', {}, t`卡片標題（可以自己打）`, el('input', { value: tr(occasion.wish), maxlength: getLang() === 'en' ? 28 : 12, oninput: (e) => {
        occasion.wish = e.target.value.trim() || THEMES[0].title;
        clearTimeout(renderPreview.t); renderPreview.t = setTimeout(() => drawCurrent(canvas), 300);
      } })),
      el('div', { class: 'actions' }, THEMES.map(({ title }) => el('button', { class: `pill${title === occasion.wish ? ' dark' : ''}`, onclick: () => setTitle(title) }, tr(title))))) : null,
    canvas,
    busyLine(),
    text,
    el('label', {}, t`署名（印在卡片上，不會送給 AI）`, el('input', { value: state.settings.signature || '', maxlength: 30, placeholder: t`例如 小麒、行銷部 王小明`, oninput: (e) => {
      state.settings.signature = e.target.value; persist();
      clearTimeout(renderPreview.t);
      renderPreview.t = setTimeout(() => drawCurrent(canvas), 300);
    } })),
    fontPicker(() => drawCurrent(canvas)),
    el('label', {}, t`卡片上的日期`, el('select', { onchange: (e) => { state.settings.dateStyle = e.target.value; persist(); drawCurrent(canvas); } },
      [['solar', t`國曆`], ['both', t`國曆＋農曆`], ['none', t`不印日期`]].map(([v, name]) => el('option', { value: v, selected: v === (state.settings.dateStyle || 'solar') }, name)))),
    current.source === 'AI' ? el('p', { class: 'muted small' }, t`這句是 AI 寫的，名字由網頁自己加上，AI 看不到。`) : '',
    el('div', { class: 'actions' },
      el('button', { class: 'pill', onclick: changeText }, t`換一句`),
      el('button', { class: 'pill', onclick: changeImage }, t`換一張圖`),
      quotaNote() ? el('span', { class: 'quota', role: 'status' }, quotaNote()) : '',
      useAI('image') ? el('label', { class: 'stylepick' }, t`畫風`,
        el('select', { 'aria-label': t`畫風`, onchange: (e) => pickStyle('imageStyle', e.target.value) },
          flowerGroup(),
          STYLE_GROUPS.map(([g, opts]) => el('optgroup', { label: tr(g) },
            opts.map(([v, name]) => el('option', { value: v, selected: !flower() && v === (state.settings.imageStyle || 'watercolor') }, tr(name)))))))
        : el('label', { class: 'stylepick' }, t`畫風`,
          el('select', { 'aria-label': t`畫風`, onchange: (e) => pickStyle('artStyle', e.target.value) },
            [['auto', t`自動搭配（${tr(ART_STYLES.find(([v]) => v === autoStyle(occasion.id, current.variant % sceneCount(occasion.id)))[1])}）`], ...ART_STYLES]
              .map(([v, name]) => el('option', { value: v, selected: !flower() && v === (state.settings.artStyle || 'auto') }, tr(name))), flowerGroup())),
      el('button', { class: 'pill', onclick: saveImage }, t`存成圖片`),
      el('button', { class: 'pill', onclick: copyText }, t`複製文字`),
      el('button', { class: 'pill dark', onclick: share }, t`分享`)),
    contact ? el('button', { class: 'link', onclick: markSent }, t`我傳給${contact.name}了，記下來`) : null,
  ].filter(Boolean)); // 沒有的項目要拿掉，不然畫面會出現「null」字樣
  current.canvas = canvas;
  await drawCurrent(canvas);
}

// 畫風選單裡不分場合的內建畫：AI 有沒有開都能選
const flowerGroup = () => SPECIALS.map(([g, list]) => el('optgroup', { label: tr(g) }, list.map(([v, name]) => el('option', { value: v, selected: v === flower() }, tr(name)))));
function pickStyle(key, v) {
  if (isSpecial(v)) { state.settings.flower = v; imageNo++; setBusy('image', false); } else { state.settings.flower = ''; state.settings[key] = v; }
  persist();
  if (key === 'imageStyle' && !flower()) return newAIImage(false);
  current.bgBlob = null;
  return renderPreview();
}

let drawNo = 0;
function drawCurrent(canvas) {
  if (!current) return null;
  const no = ++drawNo;
  return renderCard(canvas, { ...current.occasion, wish: tr(current.occasion.wish || current.occasion.name) }, { background: current.bgBlob, subtitle: cardDate(), message: finalText(), signature: state.settings.signature || '', variant: current.variant, artStyle: flower() || state.settings.artStyle || 'auto', font: myFont(), stale: () => no !== drawNo });
}

// 日文卡片用日文字體，另外記住，換回中文時還是原本選的字體
const fontKey = () => (getLang() === 'ja' ? 'fontJa' : 'font');
const myFont = () => pickFont(state.settings[fontKey()], getLang())[0];
const fontPicker = (after) => el('label', {}, t`卡片字體`, el('select', { 'aria-label': t`卡片字體`, onchange: async (e) => { state.settings[fontKey()] = e.target.value; persist(); await after(); } },
  fontsFor(getLang()).map(([v, name, , note]) => el('option', { value: v, selected: v === myFont() }, t`${tr(name)}（${tr(note)}）`))));
function cardDate() {
  const d = current.occasion.date || todayStr(), how = state.settings.dateStyle || 'solar';
  return how === 'none' ? '' : how === 'both' ? `${fmtDate(d)}・${lunarText(d)}` : fmtDate(d);
}
const cardName = () => (current.occasion.kind === 'any' ? t`${tr(current.occasion.wish).replace(/[\\/:*?"<>|]/g, '')}卡` : t`${tr(current.occasion.name)}問候卡`);
const finalText = () => current.edited || greetingText();

async function saveImage() {
  download(await canvasBlob(current.canvas), `${cardName()}.png`);
}

async function copyText() {
  try { await navigator.clipboard.writeText(finalText()); toast(t`問候語已複製`); } catch { toast(t`無法複製，請手動選取文字`); }
}

async function share() {
  const blob = await canvasBlob(current.canvas);
  const file = new File([blob], `${cardName()}.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: finalText() }); } catch { /* 使用者取消 */ }
  } else {
    download(blob, file.name);
    await copyText();
    toast(t`這個瀏覽器不能直接分享，已存好圖片並複製問候語`);
  }
}

function markSent() {
  if (!current.contact) return;
  state.sent.unshift({ id: uid(), contactId: current.contact.id, name: current.contact.name, occasion: tr(current.occasion.kind === 'any' ? current.occasion.wish : current.occasion.name), date: todayStr(), body: current.body, text: finalText() });
  state.sent = state.sent.slice(0, 500);
  persist();
  toast(t`已記下：傳給${current.contact.name}`);
}

// ---------- 聯絡人 ----------
const SAMPLE = [
  { name: '王經理', relation: '主管', tone: 'formal', city: '台北', groups: ['major', 'weather'] },
  { name: '林阿姨', relation: '長輩', tone: 'formal', city: '台中', groups: ['major', 'term', 'weather'] },
  { name: '小陳', relation: '同事', tone: 'casual', city: '高雄', groups: ['major', 'weather'] },
];

function renderContacts(editing = null) {
  const view = $('#view'); view.replaceChildren();
  if (account.mode === 'error') { view.append(...notices()); return; }
  const form = contactForm(editing);
  view.append(...notices(true), form);
  const list = el('section', { class: 'card plain' }, el('h2', {}, t`聯絡人（${state.contacts.length}）`));
  if (!state.contacts.length) {
    list.append(el('p', { class: 'muted' }, t`還沒有聯絡人。可以先放入幾個虛構的範例試試看，之後再刪掉。`),
      el('button', { class: 'pill', onclick: () => { SAMPLE.forEach((s) => state.contacts.push({ id: uid(), ...s, name: tr(s.name) })); persist(); renderContacts(); } }, t`放入範例聯絡人`));
  }
  list.append(el('ul', { class: 'people' }, state.contacts.map((c) => el('li', { class: 'person' },
    el('span', { class: 'who' }, c.name, el('small', {}, ` ${tr(c.relation)}・${tr(TONES[c.tone])}${c.city ? '・' + tr(c.city) : ''}`)),
    el('span', {},
      el('button', { class: 'pill', onclick: () => renderContacts(c) }, t`編輯`),
      el('button', { class: 'pill ghost', onclick: async () => { if (await ask(t`要刪除「${c.name}」嗎？`, t`刪除`)) { state.contacts = state.contacts.filter((x) => x.id !== c.id); persist(); renderContacts(); } } }, t`刪除`))))));
  view.append(list);
}

function contactForm(c) {
  const v = c || { name: '', relation: '同事', tone: 'formal', city: '', groups: ['major', 'weather'] };
  const f = el('form', { class: 'card oat', onsubmit: (e) => {
    e.preventDefault();
    const fd = new FormData(f);
    const data = { name: fd.get('name').trim(), relation: fd.get('relation'), tone: fd.get('tone'), city: fd.get('city').trim(), groups: fd.getAll('groups') };
    if (!data.name) return;
    if (c) Object.assign(c, data); else state.contacts.push({ id: uid(), ...data });
    persist(); toast(c ? t`已更新` : t`已新增`); renderContacts();
  } },
  el('h2', {}, c ? t`編輯 ${c.name}` : t`新增聯絡人`),
  el('label', {}, t`稱呼`, el('input', { name: 'name', value: v.name, placeholder: t`例如 王經理、林阿姨`, required: true, maxlength: 20 })),
  el('label', {}, t`關係`, el('select', { name: 'relation' }, RELATIONS.map((r) => el('option', { value: r, selected: r === v.relation }, tr(r))))),
  el('fieldset', {}, el('legend', {}, t`語氣`), Object.entries(TONES).map(([k, name]) =>
    el('label', { class: 'inline' }, el('input', { type: 'radio', name: 'tone', value: k, checked: v.tone === k }), tr(name)))),
  el('label', {}, t`城市（查天氣用，可不填）`, el('input', { name: 'city', value: v.city, placeholder: t`例如 台中`, maxlength: 20 })),
  el('fieldset', {}, el('legend', {}, t`要在什麼時候問候`), Object.entries(GROUP_LABEL).map(([k, name]) =>
    el('label', { class: 'inline' }, el('input', { type: 'checkbox', name: 'groups', value: k, checked: (v.groups || []).includes(k) }), tr(name)))),
  el('div', { class: 'actions' }, el('button', { class: 'pill dark', type: 'submit' }, c ? t`儲存` : t`新增`),
    c ? el('button', { class: 'pill ghost', type: 'button', onclick: () => renderContacts() }, t`取消`) : null));
  return f;
}

// ---------- 傳過的 ----------
let sentTab = 'text'; // 'text' 問候、'image' AI 圖片
async function renderSent() {
  const view = $('#view');
  const keys = isNative() ? [] : await imageKeys();
  if (shown !== 'sent') return; // 等的時候已經換頁
  const tab = (id, text) => el('button', { type: 'button', class: `pill${sentTab === id ? ' dark' : ''}`, 'aria-pressed': String(sentTab === id), onclick: () => { sentTab = id; renderSent(); } }, text);
  view.replaceChildren(...notices(true), ...(isNative() ? [] : [el('div', { class: 'actions' }, tab('text', t`問候（${state.sent.length}）`), tab('image', t`AI 圖片（${keys.length}）`))]),
    sentTab === 'image' && !isNative() ? imageCard(keys) : sentCard());
}
function sentCard() {
  const s = el('section', { class: 'card plain' }, el('h2', {}, t`傳過的問候`));
  if (!state.sent.length) s.append(el('p', { class: 'muted' }, t`傳完問候後按「我傳給某某了，記下來」，就會出現在這裡。同一個人下次會盡量換不同的句子。`));
  s.append(el('ul', { class: 'sent' }, state.sent.map((x) => el('li', {},
    el('div', {}, el('b', {}, x.name), el('small', {}, ` ${x.occasion}・${fmtDate(x.date)}`)),
    el('p', {}, x.text),
    el('button', { class: 'pill ghost', 'aria-label': t`刪除傳給${x.name}的${x.occasion}問候`, onclick: async () => {
      if (!await ask(t`要刪除傳給「${x.name}」的這筆問候嗎？刪除後無法復原。`, t`刪除`)) return;
      state.sent = state.sent.filter((y) => (x.id ? y.id !== x.id : y !== x)); persist(); renderSent(); toast(t`已刪除`);
    } }, t`刪除`)))));
  return s;
}

// AI 畫過的圖，依畫風分組。點開那一組才讀圖片，圖很多時也不會慢
const STYLE_NAME = Object.fromEntries(STYLE_GROUPS.flatMap(([, opts]) => opts));
const CARD_NAME = { any: ['萬用卡'], birthday: ['生日卡', '生日快樂'], congrats: ['恭賀卡', '恭喜您'] };
// 用圖片的場合找回節日：今天就是用今天，不然用下一次的日期
function occasionById(id) {
  const today = todayStr();
  if (WEATHER_OCCASIONS[id]) return { ...WEATHER_OCCASIONS[id], date: today };
  if (CARD_NAME[id]) return anyCard(today, CARD_NAME[id][1]);
  return [...occasionsOn(today), ...upcoming(today, 400)].find((o) => o.id === id) || anyCard(today);
}
const openStyles = new Set(); // 記住點開了哪些畫風，刪除後重畫時不會收起來
function imageCard(keys) {
  const s = el('section', { class: 'card plain doc' }, el('h2', {}, t`AI 畫過的圖片`));
  if (!keys.length) { s.append(el('p', { class: 'muted' }, t`還沒有圖片。做卡片時 AI 畫的每張圖，都會依畫風留在這裡。`)); return s; }
  s.append(el('p', { class: 'muted small' }, account.mode === 'guest' ? t`您還沒登入，這些圖片關掉網頁就會消失。` : t`每張都會留在這台裝置，用不到的可以自己刪除。`));
  const groups = new Map();
  for (const k of keys.map(parseImageKey)) groups.set(k.style, [...(groups.get(k.style) || []), k]);
  if (![...groups.keys()].some((g) => openStyles.has(g))) openStyles.add([...groups.keys()][0]);
  for (const [style, items] of groups) {
    const list = el('ul', { class: 'pics' });
    const fillList = () => { if (!list.childElementCount) list.append(...items.map(picItem)); };
    if (openStyles.has(style)) fillList();
    s.append(el('details', { open: openStyles.has(style), ontoggle: (e) => { if (e.currentTarget.open) { openStyles.add(style); fillList(); } else openStyles.delete(style); } },
      el('summary', {}, t`${tr(STYLE_NAME[style] || style)}（${items.length}）`), list));
  }
  return s;
}
function picItem({ key, occasion: id, at }) {
  const o = occasionById(id), name = tr(CARD_NAME[id]?.[0] || o.name), img = el('img', { alt: t`${name}的 AI 圖片`, width: 160, height: 200 });
  const blob = getImage(key).then((b) => { if (b) { img.onload = img.onerror = () => URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(b); } return b; });
  return el('li', {}, img, el('b', {}, name), el('small', { class: 'muted' }, at ? fmtDate(todayStr(new Date(at))) : t`之前畫的`),
    el('div', { class: 'actions' },
      el('button', { class: 'pill primary', 'aria-label': t`用這張圖做${name}`, onclick: async () => { const b = await blob; if (!b) { toast(t`這張圖讀不到了`); return; } go('today'); openCard(null, o, b); } }, t`做卡片`),
      el('button', { class: 'pill ghost', 'aria-label': t`刪除這張${name}圖片`, onclick: async () => {
        if (!await ask(t`要刪除這張圖片嗎？刪除後無法復原。`, t`刪除`)) return;
        try { await deleteImage(key); toast(t`已刪除`); } catch { toast(t`沒有刪除成功，請再試一次`); }
        renderSent();
      } }, t`刪除`)));
}

// ---------- 帳號 ----------
const LOCK = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const STATUS = { saved: '已存到 Google 帳號', saving: '儲存中…', failed: '還沒存到，請重試', expired: '登入過期，請重新登入', full: 'Google 帳號空間滿了，存不進去', large: '資料太多，存不進去', offline: '沒有網路', device: '讀不到資料' };
const login = () => (navigator.onLine ? goLogin() : toast(t`要連上網路才能登入`));
function renderAccount() {
  const box = $('#account');
  const offline = account.status === 'offline';
  if (account.mode === 'local' && !account.email && !offline) { // 按了會到設定頁的「帳號」
    const b = el('button', { class: 'lock', title: account.enabled ? t`目前為本機模式，點此登入 Google 帳號同步` : t`目前為本機模式，點此查看說明`, onclick: () => {
      go('settings'); const card = $('#account-card'); card?.scrollIntoView({ block: 'center' }); card?.querySelector('h2').focus({ preventScroll: true });
    } });
    b.innerHTML = LOCK; b.append(t`資料只在這台裝置`); box.replaceChildren(b); return;
  }
  if (account.enabled && !account.email && !offline) { box.replaceChildren(el('button', { class: 'pill dark', onclick: login }, t`用 Google 登入`)); return; }
  const chip = el('span', { class: 'lock', role: 'status' }); chip.innerHTML = LOCK;
  chip.append(tr(STATUS[account.status]));
  box.replaceChildren(chip);
}
// 頁面最上方的提醒。needLogin：這一頁的內容要登入才會保存
function notices(needLogin = false) {
  const out = [], card = (...k) => out.push(el('section', { class: 'card oat notice', role: 'status' }, ...k));
  const reload = el('button', { class: 'pill dark', onclick: () => location.reload() }, t`再試一次`);
  if (account.status === 'offline') card(el('h2', {}, t`現在沒有網路`), el('p', {}, t`還是可以做卡片、看月曆。聯絡人和紀錄存在 Google 帳號裡，連上網路後就會出現。`), el('div', { class: 'actions' }, reload));
  else if (account.status === 'device') card(el('h2', {}, t`讀不到這支手機裡的資料`), el('p', {}, t`資料檔還在，只是現在打不開，請再試一次。為了不蓋掉原本的資料，暫時不能修改聯絡人；還是可以做卡片。`), el('div', { class: 'actions' }, reload));
  else if (account.mode === 'error') card(el('h2', {}, account.status === 'expired' ? t`登入過期了` : t`讀不到您的資料`), el('p', {}, account.status === 'expired' ? t`請重新登入，您的資料都還在 Google 帳號裡。` : t`暫時連不上 Google。您的資料沒有不見，請稍後再試。還是可以先做卡片。`),
    el('div', { class: 'actions' }, account.status === 'expired' ? el('button', { class: 'pill dark', onclick: login }, t`重新登入`) : reload));
  else if (account.mode === 'cloud' && ['failed', 'expired', 'full', 'large'].includes(account.status)) card(el('p', {}, t`${tr(STATUS[account.status])}。先不要關掉網頁，剛才的修改還沒存好。`),
    el('div', { class: 'actions' }, el('button', { class: 'pill dark', onclick: account.status === 'expired' ? login : retry }, account.status === 'expired' ? t`重新登入` : t`重試`)));
  if (account.legacy) card(el('h2', {}, t`這台裝置有以前的資料`), el('p', {}, t`有 ${account.legacy.contacts.length} 位聯絡人、${account.legacy.sent.length} 筆紀錄還存在這台裝置。要搬進 ${account.email} 嗎？搬完後，這台裝置上的就會刪除。`),
    el('div', { class: 'actions' }, el('button', { class: 'pill dark', onclick: async () => { toast(await moveLegacy(true) ? t`已搬進您的帳號` : t`沒有搬成功，舊資料還在這台裝置`); go(shown); } }, t`搬進我的帳號`),
      el('button', { class: 'pill ghost', onclick: async () => { if (await ask(t`要刪除這台裝置上的舊資料嗎？刪除後無法復原。`, t`刪除`)) { await moveLegacy(false); go(shown); } } }, t`不搬，直接刪除`)));
  if (needLogin && account.mode === 'guest') card(el('p', {}, t`您還沒登入，這裡的內容關掉網頁就會消失。登入後會存在您自己的 Google 帳號。`), el('div', { class: 'actions' }, el('button', { class: 'pill dark', onclick: login }, t`用 Google 登入`)));
  return out;
}
function accountCard() {
  if (account.status === 'offline') return [];
  if (!account.enabled) return account.mode !== 'local' ? [] : [el('section', { class: 'card rose', id: 'account-card' }, el('h2', { tabindex: -1 }, t`帳號`),
    el('p', {}, t`現在是本機模式：聯絡人和紀錄只存在這台裝置，不會同步。${isNative() ? tr('App ') : t`這個網站`}還沒有開放 Google 登入，換裝置前請先到下面的「資料」下載備份。`))];
  if (!account.email) return [el('section', { class: 'card rose', id: 'account-card' }, el('h2', { tabindex: -1 }, t`帳號`), el('p', {}, account.mode === 'local' ? t`登入後，這台裝置的聯絡人和紀錄可以搬到您自己的 Google 帳號，換裝置也能用。` : t`登入後，聯絡人、傳過的紀錄和設定會存在您自己的 Google 帳號，換裝置也能用。沒登入也可以做卡片。`),
    el('div', { class: 'actions' }, el('button', { class: 'pill dark', onclick: login }, t`用 Google 登入`)),
    el('p', { class: 'muted small' }, t`Google 會問您是否允許「查看及管理這個應用程式在您雲端硬碟中的設定資料」，請打勾。這個網站看不到您其他的檔案。`))];
  return [el('section', { class: 'card rose' }, el('h2', {}, t`帳號`), el('p', {}, account.email), el('p', { class: 'muted small' }, t`登出後，這台裝置不會留下聯絡人、紀錄、設定和圖片。資料仍在您的 Google 帳號裡。`),
    el('div', { class: 'actions' }, el('button', { class: 'pill dark', onclick: doLogout }, t`登出`),
      el('button', { class: 'pill ghost', onclick: async () => { if (await ask(t`要刪除存在 Google 帳號裡的所有聯絡人、紀錄和設定嗎？刪除後無法復原，並會取消這個網站的授權。`, t`全部刪除`)) { if (!await removeCloud()) toast(t`沒有刪除成功，請稍後再試`); } } }, t`刪除我的雲端資料`)))];
}
async function doLogout() {
  if (account.legacy && !await ask(t`這台裝置還有以前的資料沒搬進帳號，登出會一起刪除。確定要登出嗎？`, t`刪除並登出`)) return;
  let r = await logout();
  if (r === 'unsaved' && await ask(t`有修改還沒存到您的 Google 帳號，現在登出會消失。確定要登出嗎？`, t`放棄修改並登出`)) r = await logout(true);
  if (r === 'failed') toast(t`現在連不上網路，還沒有登出。請連上網路再試一次`);
}
// 頁面內的確認視窗
function ask(text, yes) {
  return new Promise((resolve) => {
    const d = el('dialog', { class: 'ask' }, el('p', {}, text), el('div', { class: 'actions' }, el('button', { class: 'pill ghost', onclick: () => d.close('no') }, t`取消`), el('button', { class: 'pill dark', onclick: () => d.close('yes') }, yes)));
    d.addEventListener('close', () => { d.remove(); resolve(d.returnValue === 'yes'); });
    document.body.append(d); d.showModal();
  });
}

// ---------- 安裝與離線 ----------
const INSTALL = {
  installed: '已經安裝好了，現在就是 App 版。',
  prompt: '安裝後會有自己的圖示和視窗，像一般的 App 一樣打開。',
  ios: '在 iPhone 或 iPad 上：用 Safari 打開，按「分享」，再選「加入主畫面」。',
  mac: '在 Mac 的 Safari：按上方選單的「檔案」，再選「加入 Dock」。',
  other: '想裝到桌面：用 Chrome 或 Edge 打開，按網址列右邊的安裝圖示。已經裝過的話，直接從桌面打開就好。不安裝也能照常使用。',
};
function installCard() {
  const way = installState();
  if (way === 'native') return null;
  return el('section', { class: 'card sage', id: 'install' }, el('h2', {}, t`安裝與離線使用`), el('p', {}, tr(INSTALL[way])),
    way === 'prompt' ? el('div', { class: 'actions' }, el('button', { class: 'pill dark', onclick: install }, t`安裝到這台裝置`)) : null,
    el('p', { class: 'muted small' }, t`打開過一次之後，沒有網路也能看月曆、用內建的問候語和插畫做卡片。AI、天氣、登入和儲存到 Google 帳號需要網路。`),
    canSaveFont() ? [el('p', { class: 'muted small' }, t`字體平常只下載用到的字。先下載整套（約 2～10 MB），沒有網路時每個字也都會是選好的字體。`),
      el('div', { class: 'actions' }, el('button', { class: 'pill', onclick: keepFont }, t`下載「${tr(pickFont(myFont())[1])}」`))] : null);
}
async function keepFont(e) {
  const b = e.currentTarget, name = tr(pickFont(myFont())[1]);
  b.disabled = true;
  try { await saveFont(myFont(), (n) => { b.textContent = t`下載中 ${n}%`; }); b.textContent = t`「${name}」已下載`; toast(t`下載好了，沒有網路也能用這個字體`); }
  catch { b.disabled = false; b.textContent = t`再試一次`; toast(t`字體沒有下載完成，請確認網路和裝置空間`); }
}

// ---------- 設定 ----------
const choices = (list, now, onPick) => (e) => el('select', { 'aria-label': e, onchange: (x) => onPick(x.target.value) }, Object.entries(list).map(([v, name]) => el('option', { value: v, selected: v === now }, tr(name))));
// 語言、字體大小、系統顏色：選了馬上套用
function displayCard() {
  const s = state.settings;
  const row = (label, key, list, now) => el('label', {}, label, choices(list, now, (v) => {
    s[key] = v; persist();
    if (key === 'lang') changeLang(); else applyDisplay(s);
  })(label));
  return el('section', { class: 'card sage', id: 'display' }, el('h2', {}, t`外觀與語言`),
    row(getLang() === 'zh' ? '語言（Language）' : t`語言`, 'lang', LANGS, getLang()),
    el('p', { class: 'muted small' }, t`換語言後，新做的卡片和問候語也會用那種語言。`),
    row(t`字體大小`, 'textSize', SIZES, SIZES[s.textSize] ? s.textSize : 'normal'),
    row(t`系統顏色`, 'theme', THEMES_UI, THEMES_UI[s.theme] ? s.theme : 'auto'));
}
// 不在卡片裡的固定文字：網頁標題、日期、下方按鈕
const NAV = { today: '今天', contacts: '聯絡人', sent: '傳過的', settings: '設定' };
function drawFrame() {
  document.title = $('h1').textContent = t`問候小幫手`;
  document.querySelectorAll('nav button').forEach((b) => { b.textContent = tr(NAV[b.dataset.view]); });
  $('#date').replaceChildren(...[fmtDate(todayStr()), lunarText(todayStr())].map((x) => el('span', {}, x))); // 分成兩段，手機上不會斷在字中間
}
// 登入、搬資料、還原備份或登出後，設定可能整組換掉，語言和外觀要跟著變
function syncDisplay() {
  const was = getLang();
  applyDisplay(state.settings);
  if (was !== getLang()) { drawFrame(); renderAccount(); }
}
function changeLang() {
  applyDisplay(state.settings); drawFrame();
  current = null; // 做到一半的卡片是原本的語言，收起來重新做
  renderAccount(); renderSettings(); $('#display select').focus();
}

function renderSettings() {
  const view = $('#view'); view.replaceChildren(...notices());
  view.append(
    ...accountCard(),
    displayCard(),
    el('section', { class: 'card oat' }, el('h2', {}, 'AI'),
      el('p', { class: aiReady ? '' : 'muted' }, aiReady ? t`AI 已連上。免費額度用完時，會自動改用事先準備好的問候語和插畫。` : t`AI 還沒連上，現在用事先準備好的問候語和插畫。`),
      el('label', { class: 'inline' }, el('input', { type: 'checkbox', checked: state.settings.useAI, onchange: (e) => { state.settings.useAI = e.target.checked; persist(); } }), t`用 AI 寫問候語和畫背景`),
      el('p', { class: 'muted small' }, t`送給 AI 的只有「哪個節日或天氣、對方是什麼關係、用什麼語氣、哪種語言和畫風」，不會送出名字、城市或任何聯絡人資料。`)),
    el('section', { class: 'card oat' }, el('h2', {}, t`署名`),
      el('label', {}, t`每張問候卡都會印上這個署名`, el('input', { value: state.settings.signature || '', maxlength: 30, placeholder: t`例如 小麒、行銷部 王小明`, oninput: (e) => { state.settings.signature = e.target.value; persist(); } }))),
    el('section', { class: 'card oat' }, el('h2', {}, t`卡片字體`), fontPicker(() => $('#install')?.replaceWith(installCard())),
      el('p', { class: 'muted small' }, t`都是可以免費商用的開源字體。第一次使用要下載，請稍等幾秒。`, getLang() === 'ja' ? '' : t`注音是自動標的，多音字請再檢查一次。`)),
    installCard() || '',
    el('section', { class: 'card plain' }, el('h2', {}, t`資料`),
      el('p', { class: 'muted small' }, account.mode === 'cloud' ? t`聯絡人和傳過的紀錄存在您的 Google 帳號裡，換裝置登入就能用。也可以另外下載一份備份；下載的檔案會留在這台裝置，登出時不會刪除。`
        : account.mode === 'error' ? t`現在讀不到您的資料，所以暫時不能下載備份或還原。`
        : isNative() ? t`聯絡人和傳過的紀錄存在這支手機的 App 裡，刪除 App 就會一起刪除。換手機前，先下載備份。`
        : account.mode === 'local' ? t`聯絡人和傳過的紀錄只存在這台裝置的瀏覽器裡。清除瀏覽器資料或換手機前，先下載備份。` : t`現在沒有登入，聯絡人和紀錄關掉網頁就會消失。`),
      el('div', { class: 'actions' },
        account.mode === 'error' ? null : el('button', { class: 'pill', onclick: () => download(exportBackup(state), t`問候小幫手備份-${todayStr()}.json`) }, t`下載備份`),
        account.mode === 'error' ? null : el('label', { class: 'pill' }, t`從備份還原`, el('input', { type: 'file', accept: 'application/json', hidden: true, onchange: async (e) => {
          try { Object.assign(state, importBackup(await e.target.files[0].text())); persist(); syncDisplay(); toast(t`已還原`); renderSettings(); } catch (err) { toast(err.message || t`還原失敗`); }
        } })),
        el('button', { class: 'pill ghost', onclick: async () => { if (await ask(t`要刪除 AI 畫過的所有圖片嗎？刪除後無法復原。`, t`全部刪除`)) { await clearImages(); toast(t`已清除 AI 畫過的圖片`); } } }, t`清除 AI 圖片`)),
      el('p', { class: 'muted small' }, account.mode === 'guest' ? t`AI 畫的圖要登入後才會留在這台裝置。` : t`AI 畫的圖會留在這台裝置，可以到「傳過的 → AI 圖片」挑回來用或逐張刪除。`)),
    el('section', { class: 'card plain' }, el('h2', {}, t`關於`),
      el('div', { class: 'actions' },
        el('button', { class: 'pill', onclick: renderPrivacy }, t`隱私權政策`),
        el('button', { class: 'pill', onclick: renderLicenses }, t`第三方授權清單`))),
  );
}

function renderDoc(title, ...body) {
  $('#view').replaceChildren(el('section', { class: 'card plain doc' },
    el('button', { class: 'pill', onclick: () => go('settings') }, t`‹ 回設定`), el('h2', { tabindex: -1 }, title), ...body));
  window.scrollTo(0, 0); $('.doc h2').focus();
}
function renderPrivacy() {
  renderDoc(t`隱私權政策`, ...privacyNodes(account.enabled, isNative()));
}
function renderLicenses() {
  renderDoc(t`第三方授權清單`, ...licenseNodes());
}

// ---------- 導覽 ----------
const VIEWS = { today: renderToday, contacts: () => renderContacts(), sent: renderSent, settings: renderSettings };
let shown = 'today';
function go(name) {
  if (!started) return;
  syncDisplay();
  shown = name;
  $('#view').classList.toggle('wide', name === 'today'); // 只有首頁在電腦上用寬版
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('on', b.dataset.view === name));
  VIEWS[name]();
  window.scrollTo(0, 0);
}

document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => go(b.dataset.view)));

const LOGIN_MSG = { ok: '已登入', cancel: '沒有登入', failed: '登入沒有成功，請再試一次', scope: '沒有勾選儲存權限，所以沒辦法登入。請再登入一次，並把那個選項打勾', out: '已登出，這台裝置沒有留下資料', deleted: '已刪除雲端資料並登出' };
const checkAI = async () => {
  if (isNative()) return; // App 還沒有連到伺服器，只用內建的問候語和插畫
  aiReady = await fetch('/api/health').then((r) => (r.ok ? r.json() : null)).then((d) => Boolean(d && d.ai)).catch(() => false);
};
const typing = () => document.activeElement?.matches('input, textarea, select');
const changed = (what) => {
  if (what === 'data') syncDisplay();
  renderAccount();
  // 別台裝置有新內容，或存檔出問題時重畫；正在打字或做卡片就先不打斷
  if (what === 'data' && !current && !typing()) go(shown);
  if (what === 'status' && ['failed', 'expired', 'full', 'large'].includes(account.status)) toast(tr(STATUS[account.status]));
};
onSaveFailed(() => toast(account.mode === 'error' ? tr(STATUS.device) : t`這台裝置存不進去，請確認還有空間，或先下載備份`));
startPwa(() => { const box = $('#install'); if (box) box.replaceWith(installCard()); });
let started = false; // 同意之前，下面的按鈕都不會有反應
// 選了不同意的人，還是可以帶走或刪除自己的資料
const site = await siteLogin();
function dataButtons(say) {
  if (!site.email && !hasLocal()) return [];
  const run = (job) => async (e) => { const b = e.currentTarget; b.disabled = true; say(t`處理中…`); try { await job(); } catch { say(t`沒有成功，請稍後再試`); } b.disabled = false; };
  const open = async () => { await init(state, () => {}, readable); if (account.mode === 'error') throw new Error('read'); };
  return [
    el('button', { type: 'button', class: 'pill', onclick: run(async () => { await open(); download(exportBackup(state), t`問候小幫手備份-${todayStr()}.json`); say(t`備份準備好了`); }) }, t`下載備份`),
    el('button', { type: 'button', class: 'pill ghost', onclick: run(async () => {
      if (!await ask(site.email ? t`要刪除 Google 帳號裡和這台裝置上的所有資料嗎？刪除後無法復原。` : t`要刪除這台裝置上的所有資料嗎？刪除後無法復原。`, t`全部刪除`)) { say(''); return; }
      if (site.email) { await open(); if (!await removeCloud()) throw new Error('delete'); return; }
      Object.assign(state, defaults()); await clearLocal(); await clearImages(); say(t`已刪除`);
    }) }, t`刪除我的資料`)];
}
// 同意之後才讀取資料、查天氣和存離線檔案
drawFrame();
const picked = await askConsent({ login: site.enabled, native: isNative(), el, dataButtons, onLang: drawFrame });
started = true; startOffline();
Promise.all([checkAI(), init(state, changed, readable)]).finally(() => {
  if (picked && account.mode !== 'error') { state.settings.lang = picked; persist(); } // 在同意跳窗選的語言
  applyDisplay(state.settings); drawFrame();
  renderAccount(); go('today');
  const r = new URLSearchParams(location.search).get('login');
  if (r) { history.replaceState(null, '', location.pathname); if (LOGIN_MSG[r]) toast(tr(LOGIN_MSG[r])); }
});

// 斷網時改用內建內容；連上後把剛才沒讀到、沒存到的補上
addEventListener('offline', () => { aiReady = false; });
addEventListener('online', async () => {
  if (!started) return;
  await checkAI();
  const was = account.status === 'offline';
  if (was) { await init(state, changed); renderAccount(); } else if (account.mode === 'cloud' && account.status === 'failed') await retry();
  if (!current && !typing() && (was || shown === 'today')) VIEWS[shown]();
});
