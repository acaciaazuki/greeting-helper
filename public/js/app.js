import { todayStr, occasionsOn, upcoming, addDays, weekday, hasLunarData, occasionsOfYear } from './holidays.js';
import { load, save, uid, exportBackup, importBackup, clearImages } from './store.js';
import { RELATIONS, TONES, WEATHER_OCCASIONS, composeTemplate, fullGreeting, aiGreeting } from './greetings.js';
import { cityWeather, normalizeCity } from './weather.js';
import { renderCard, aiBackground, canvasBlob, STYLE_GROUPS } from './card.js';
import { icsFor } from './ics.js';

const state = load();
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
const persist = () => save(state);
const WEEK = '日一二三四五六';
const fmtDate = (s) => `${Number(s.slice(5, 7))}月${Number(s.slice(8, 10))}日 週${WEEK[weekday(s)]}`;
const GROUP_LABEL = { major: '大節日', term: '節氣', other: '其他節日', weather: '天氣提醒' };

let aiReady = false;
let current = null; // { contact, occasion, body, bgBlob, aiText }

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

function download(blob, name) {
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
    el('span', { class: 'who' }, c.name, el('small', {}, ` ${c.relation}・${TONES[c.tone]}${extra}`)),
    el('button', { class: 'pill', onclick: () => openCard(c, o) }, '產生問候'));
}

function renderToday() {
  const view = $('#view'); view.replaceChildren();
  const today = todayStr();
  const occs = occasionsOn(today).filter((o) => o.group !== 'term' || !state.contacts.length || state.contacts.some((c) => wantsOccasion(c, o)));

  // 節日卡
  const hol = el('section', { class: 'card rose' }, el('h2', {}, '今天要問候誰'));
  if (!occs.length) {
    const next = upcoming(today, 60).find((o) => o.group === 'major');
    hol.append(el('p', { class: 'muted' }, '今天沒有節日。', next ? `下一個大節日是 ${fmtDate(next.date)} 的${next.name}。` : ''));
  }
  for (const o of occs) {
    hol.append(el('h3', {}, o.name, el('span', { class: 'tag' }, GROUP_LABEL[o.group])));
    const people = state.contacts.filter((c) => wantsOccasion(c, o));
    if (people.length) hol.append(el('ul', { class: 'people' }, people.map((c) => personRow(c, o))));
    else hol.append(el('p', { class: 'muted' }, state.contacts.length ? '沒有聯絡人勾選這類節日。' : '還沒有聯絡人。'),
      el('button', { class: 'pill', onclick: () => openCard(null, o) }, '先看看問候卡'));
  }
  view.append(hol);

  // 天氣卡
  const wx = el('section', { class: 'card sage' }, el('h2', {}, '天氣提醒'));
  const withCity = state.contacts.filter((c) => c.city && (c.groups || []).includes('weather'));
  if (!withCity.length) {
    wx.append(el('p', { class: 'muted' }, '在聯絡人填上城市並勾選「天氣提醒」，寒流、下雨或很熱的時候就會出現在這裡。'));
  } else {
    const box = el('div', {}, el('p', { class: 'muted' }, '正在查天氣…'));
    wx.append(box);
    loadWeather(withCity, box);
  }
  view.append(wx);

  // 問候卡預覽
  view.append(el('section', { class: 'card oat', id: 'preview', hidden: !current }));
  if (current) renderPreview();

  // 快到了
  const soon = upcoming(today, 30).filter((o) => o.group !== 'term' || o.id === 'lichun' || o.id === 'qingming');
  const up = el('section', { class: 'card plain' }, el('h2', {}, '快到了'));
  up.append(el('ul', { class: 'soon' }, soon.map((o) => el('li', {},
    el('span', {}, el('b', {}, o.name), el('small', {}, ' ' + fmtDate(o.date))),
    el('span', {},
      el('button', { class: 'pill', onclick: () => openCard(null, o) }, '做卡片'),
      el('button', { class: 'pill blue', onclick: () => download(icsFor([o]), `${o.name}.ics`) }, '加入行事曆'))))));
  up.append(el('button', { class: 'link', onclick: exportYear }, '把未來一年的大節日都加入行事曆'));
  if (!hasLunarData(Number(today.slice(0, 4)) + 1)) up.append(el('p', { class: 'muted' }, '明年的農曆節日資料還沒更新。'));
  view.append(up);
  view.append(datePicker());
}

// ---------- 選日期做卡片：不用等到當天 ----------
let pickedDate = null;
function occasionsNear(dateStr, days = 7) {
  const y = Number(dateStr.slice(0, 4));
  const from = addDays(dateStr, -days), to = addDays(dateStr, days);
  return [...occasionsOfYear(y - 1), ...occasionsOfYear(y), ...occasionsOfYear(y + 1)]
    .filter((o) => o.date >= from && o.date <= to)
    .sort((a, b) => Math.abs(Date.parse(a.date) - Date.parse(dateStr)) - Math.abs(Date.parse(b.date) - Date.parse(dateStr)) || a.date.localeCompare(b.date));
}

function datePicker() {
  const d = pickedDate || addDays(todayStr(), 1);
  const box = el('section', { class: 'card sage' }, el('h2', {}, '選日期做卡片'),
    el('p', { class: 'muted small' }, '選一天，就能先做好那天的賀卡，不用等到當天。'),
    el('input', { type: 'date', value: d, 'aria-label': '選擇日期', onchange: (e) => { pickedDate = e.target.value; const n = datePicker(); box.replaceWith(n); } }));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return box;
  const exact = occasionsOn(d);
  const near = occasionsNear(d).filter((o) => o.date !== d);
  if (!exact.length) box.append(el('p', { class: 'muted' }, `${fmtDate(d)}沒有節日或節氣，前後一週有這些：`));
  const list = [...exact, ...near].slice(0, 8);
  if (!list.length) box.append(el('p', { class: 'muted' }, '前後一週都沒有節日或節氣。'));
  box.append(el('ul', { class: 'soon' }, list.map((o) => el('li', {},
    el('span', {}, el('b', {}, o.name), el('small', {}, ' ' + fmtDate(o.date))),
    el('button', { class: 'pill', onclick: () => openCard(null, o) }, '做卡片')))));
  return box;
}

function exportYear() {
  const today = todayStr();
  const list = upcoming(today, 365).filter((o) => o.group === 'major');
  download(icsFor(list), '問候小幫手-節日.ics');
  toast(`已下載 ${list.length} 個節日的行事曆檔`);
}

async function loadWeather(contacts, box) {
  const cities = [...new Set(contacts.map((c) => normalizeCity(c.city)))];
  const results = await Promise.all(cities.map((c) => cityWeather(c).catch(() => null)));
  box.replaceChildren();
  let any = false;
  results.forEach((w, i) => {
    if (!w) { box.append(el('p', { class: 'muted' }, `${cities[i]}：暫時查不到天氣。`)); return; }
    for (const a of w.alerts) {
      any = true;
      const detail = a.id === 'rain' ? `降雨機率 ${w.today.rain}%` : a.id === 'hot' ? `最高 ${Math.round(w.today.max)}°C` : `最低 ${Math.round(w.today.min)}°C`;
      box.append(el('h3', {}, `${w.city}${a.name}`, el('span', { class: 'tag' }, detail)));
      const people = contacts.filter((c) => normalizeCity(c.city) === w.city);
      box.append(el('ul', { class: 'people' }, people.map((c) => personRow(c, a))));
    }
  });
  if (!any && results.some(Boolean)) {
    box.append(el('p', { class: 'muted' }, '今天各城市天氣都還好，不用特別問候。'));
  }
}

// ---------- 問候卡 ----------
function avoidList(contact) {
  return state.sent.filter((s) => contact && s.contactId === contact.id).map((s) => s.body);
}

async function openCard(contact, occasion) {
  const tone = contact ? contact.tone : 'formal';
  current = { contact, occasion, tone, body: composeTemplate(occasion, tone, avoidList(contact)), bgBlob: null, source: '範本' };
  renderToday();
  $('#preview').scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (aiReady && state.settings.useAI) {
    newAIText();
    newAIImage(false);
  }
}

function switchContact(id) {
  if (!current) return;
  const c = state.contacts.find((x) => x.id === id) || null;
  current.contact = c;
  current.tone = c ? c.tone : 'formal';
  current.edited = null;
  current.body = composeTemplate(current.occasion, current.tone, avoidList(c));
  current.source = '範本';
  renderPreview();
  if (aiReady && state.settings.useAI) newAIText();
}

async function newAIText() {
  if (!current) return;
  const c = current;
  setBusy('text', true);
  try {
    c.body = await aiGreeting(c.occasion, c.contact ? c.contact.relation : '同事', c.tone);
    c.source = 'AI'; c.edited = null;
  } catch (e) {
    toast(e && e.message === 'quota' ? '今天的免費 AI 額度用完了，早上 8 點會恢復，先用內建的' : 'AI 暫時寫不出來，先用範本');
    c.body = composeTemplate(c.occasion, c.tone, avoidList(c.contact));
    c.source = '範本'; c.edited = null;
  }
  setBusy('text', false);
  if (current === c) renderPreview();
}

async function newAIImage(fresh) {
  if (!current) return;
  const c = current;
  setBusy('image', true);
  try {
    c.bgBlob = await aiBackground(c.occasion, { fresh, style: state.settings.imageStyle || 'watercolor' });
  } catch (e) {
    toast(e && e.message === 'quota' ? '今天的免費 AI 額度用完了，早上 8 點會恢復，先用內建的' : 'AI 暫時畫不出來，先用內建插畫');
  }
  setBusy('image', false);
  if (current === c) renderPreview();
}

const busy = { text: false, image: false };
function setBusy(k, v) { busy[k] = v; const s = $('#busy'); if (s) s.textContent = busyText(); }
const busyText = () => (busy.text && busy.image ? 'AI 正在寫問候語和畫圖…' : busy.text ? 'AI 正在寫問候語…' : busy.image ? 'AI 正在畫背景，要等幾秒…' : '');

function greetingText() {
  return fullGreeting(current.contact ? current.contact.name : '', current.tone, current.body);
}

async function renderPreview() {
  const box = $('#preview'); if (!box || !current) return;
  box.hidden = false;
  const { contact, occasion } = current;
  const canvas = el('canvas', { class: 'cardimg', 'aria-label': `${occasion.wish || occasion.name}問候卡` });
  const text = el('textarea', { rows: 4, 'aria-label': '問候語，可以直接修改', oninput: (e) => {
    current.edited = e.target.value;
    clearTimeout(renderPreview.t);
    renderPreview.t = setTimeout(() => drawCurrent(canvas), 300); // 改字時圖片上的字跟著更新
  } }, current.edited || greetingText());
  box.replaceChildren(
    el('h2', {}, '問候卡預覽', el('small', {}, `　${occasion.name}${occasion.date ? '・' + fmtDate(occasion.date) : ''}`)),
    state.contacts.length ? el('label', { class: 'stylepick' }, '給誰',
      el('select', { 'aria-label': '給誰', onchange: (e) => switchContact(e.target.value) },
        el('option', { value: '', selected: !contact }, '不指定'),
        state.contacts.map((c) => el('option', { value: c.id, selected: contact && c.id === contact.id }, c.name)))) : null,
    canvas,
    el('p', { class: 'muted', id: 'busy' }, busyText()),
    text,
    el('label', {}, '署名（印在卡片上，只存在這台裝置）', el('input', { value: state.settings.signature || '', maxlength: 30, placeholder: '例如 小麒、行銷部 王小明', oninput: (e) => {
      state.settings.signature = e.target.value; persist();
      clearTimeout(renderPreview.t);
      renderPreview.t = setTimeout(() => drawCurrent(canvas), 300);
    } })),
    el('p', { class: 'muted small' }, current.source === 'AI' ? '這句是 AI 寫的，名字由這台裝置自己加上。' : '這句是用內建範本組出來的。'),
    el('div', { class: 'actions' },
      el('button', { class: 'pill', onclick: () => (aiReady && state.settings.useAI ? newAIText() : (current.body = composeTemplate(occasion, current.tone, avoidList(contact)), current.edited = null, renderPreview())) }, '換一句'),
      aiReady && state.settings.useAI ? el('button', { class: 'pill', onclick: () => newAIImage(true) }, '換一張圖') : null,
      aiReady && state.settings.useAI ? el('label', { class: 'stylepick' }, '畫風',
        el('select', { 'aria-label': '畫風', onchange: (e) => { state.settings.imageStyle = e.target.value; persist(); newAIImage(false); } },
          STYLE_GROUPS.map(([g, opts]) => el('optgroup', { label: g },
            opts.map(([v, t]) => el('option', { value: v, selected: v === (state.settings.imageStyle || 'watercolor') }, t)))))) : null,
      el('button', { class: 'pill', onclick: saveImage }, '存成圖片'),
      el('button', { class: 'pill', onclick: copyText }, '複製文字'),
      el('button', { class: 'pill dark', onclick: share }, '分享')),
    el('button', { class: 'link', onclick: markSent }, contact ? `我傳給${contact.name}了，記下來` : ''),
  );
  current.canvas = canvas;
  await drawCurrent(canvas);
}

function drawCurrent(canvas) {
  if (!current) return null;
  return renderCard(canvas, current.occasion, { background: current.bgBlob, subtitle: fmtDate(current.occasion.date || todayStr()), message: finalText(), signature: state.settings.signature || '' });
}

const finalText = () => current.edited || greetingText();

async function saveImage() {
  download(await canvasBlob(current.canvas), `${current.occasion.name}問候卡.png`);
}

async function copyText() {
  try { await navigator.clipboard.writeText(finalText()); toast('問候語已複製'); } catch { toast('無法複製，請手動選取文字'); }
}

async function share() {
  const blob = await canvasBlob(current.canvas);
  const file = new File([blob], `${current.occasion.name}問候卡.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: finalText() }); } catch { /* 使用者取消 */ }
  } else {
    download(blob, file.name);
    await copyText();
    toast('這個瀏覽器不能直接分享，已存好圖片並複製問候語');
  }
}

function markSent() {
  if (!current.contact) return;
  state.sent.unshift({ id: uid(), contactId: current.contact.id, name: current.contact.name, occasion: current.occasion.name, date: todayStr(), body: current.body, text: finalText() });
  state.sent = state.sent.slice(0, 500);
  persist();
  toast(`已記下：傳給${current.contact.name}`);
}

// ---------- 聯絡人 ----------
const SAMPLE = [
  { name: '王經理', relation: '主管', tone: 'formal', city: '台北', groups: ['major', 'weather'] },
  { name: '林阿姨', relation: '長輩', tone: 'formal', city: '台中', groups: ['major', 'term', 'weather'] },
  { name: '小陳', relation: '同事', tone: 'casual', city: '高雄', groups: ['major', 'weather'] },
];

function renderContacts(editing = null) {
  const view = $('#view'); view.replaceChildren();
  const form = contactForm(editing);
  view.append(form);
  const list = el('section', { class: 'card plain' }, el('h2', {}, `聯絡人（${state.contacts.length}）`));
  if (!state.contacts.length) {
    list.append(el('p', { class: 'muted' }, '還沒有聯絡人。可以先放入幾個虛構的範例試試看，之後再刪掉。'),
      el('button', { class: 'pill', onclick: () => { SAMPLE.forEach((s) => state.contacts.push({ id: uid(), ...s })); persist(); renderContacts(); } }, '放入範例聯絡人'));
  }
  list.append(el('ul', { class: 'people' }, state.contacts.map((c) => el('li', { class: 'person' },
    el('span', { class: 'who' }, c.name, el('small', {}, ` ${c.relation}・${TONES[c.tone]}${c.city ? '・' + c.city : ''}`)),
    el('span', {},
      el('button', { class: 'pill', onclick: () => renderContacts(c) }, '編輯'),
      el('button', { class: 'pill ghost', onclick: () => { if (confirm(`刪除 ${c.name}？`)) { state.contacts = state.contacts.filter((x) => x.id !== c.id); persist(); renderContacts(); } } }, '刪除'))))));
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
    persist(); toast(c ? '已更新' : '已新增'); renderContacts();
  } },
  el('h2', {}, c ? `編輯 ${c.name}` : '新增聯絡人'),
  el('label', {}, '稱呼', el('input', { name: 'name', value: v.name, placeholder: '例如 王經理、林阿姨', required: true, maxlength: 20 })),
  el('label', {}, '關係', el('select', { name: 'relation' }, RELATIONS.map((r) => el('option', { value: r, selected: r === v.relation }, r)))),
  el('fieldset', {}, el('legend', {}, '語氣'), Object.entries(TONES).map(([k, t]) =>
    el('label', { class: 'inline' }, el('input', { type: 'radio', name: 'tone', value: k, checked: v.tone === k }), t))),
  el('label', {}, '城市（查天氣用，可不填）', el('input', { name: 'city', value: v.city, placeholder: '例如 台中', maxlength: 20 })),
  el('fieldset', {}, el('legend', {}, '要在什麼時候問候'), Object.entries(GROUP_LABEL).map(([k, t]) =>
    el('label', { class: 'inline' }, el('input', { type: 'checkbox', name: 'groups', value: k, checked: (v.groups || []).includes(k) }), t))),
  el('div', { class: 'actions' }, el('button', { class: 'pill dark', type: 'submit' }, c ? '儲存' : '新增'),
    c ? el('button', { class: 'pill ghost', type: 'button', onclick: () => renderContacts() }, '取消') : null));
  return f;
}

// ---------- 傳過的 ----------
function renderSent() {
  const view = $('#view'); view.replaceChildren();
  const s = el('section', { class: 'card plain' }, el('h2', {}, '傳過的問候'));
  if (!state.sent.length) s.append(el('p', { class: 'muted' }, '傳完問候後按「我傳給某某了，記下來」，就會出現在這裡。同一個人下次會盡量換不同的句子。'));
  s.append(el('ul', { class: 'sent' }, state.sent.map((x) => el('li', {},
    el('div', {}, el('b', {}, x.name), el('small', {}, ` ${x.occasion}・${fmtDate(x.date)}`)),
    el('p', {}, x.text)))));
  view.append(s);
}

// ---------- 設定 ----------
function renderSettings() {
  const view = $('#view'); view.replaceChildren();
  view.append(
    el('section', { class: 'card oat' }, el('h2', {}, 'AI'),
      el('p', { class: aiReady ? '' : 'muted' }, aiReady ? 'AI 已連上。' : 'AI 還沒連上，現在用內建範本和插畫。'),
      el('label', { class: 'inline' }, el('input', { type: 'checkbox', checked: state.settings.useAI, onchange: (e) => { state.settings.useAI = e.target.checked; persist(); } }), '用 AI 寫問候語和畫背景'),
      el('p', { class: 'muted small' }, '送給 AI 的只有「哪個節日或天氣、對方是什麼關係、正式或輕鬆」，不會送出名字、城市或任何聯絡人資料。')),
    el('section', { class: 'card oat' }, el('h2', {}, '署名'),
      el('label', {}, '每張問候卡都會印上這個署名', el('input', { value: state.settings.signature || '', maxlength: 30, placeholder: '例如 小麒、行銷部 王小明', oninput: (e) => { state.settings.signature = e.target.value; persist(); } }))),
    el('section', { class: 'card plain' }, el('h2', {}, '資料'),
      el('p', { class: 'muted small' }, '聯絡人和傳過的紀錄只存在這台裝置的瀏覽器裡。清除瀏覽器資料或換手機前，先下載備份。'),
      el('div', { class: 'actions' },
        el('button', { class: 'pill', onclick: () => download(exportBackup(state), `問候小幫手備份-${todayStr()}.json`) }, '下載備份'),
        el('label', { class: 'pill' }, '從備份還原', el('input', { type: 'file', accept: 'application/json', hidden: true, onchange: async (e) => {
          try { Object.assign(state, importBackup(await e.target.files[0].text())); persist(); toast('已還原'); renderSettings(); } catch (err) { toast(err.message || '還原失敗'); }
        } })),
        el('button', { class: 'pill ghost', onclick: async () => { await clearImages(); toast('已清除存起來的 AI 圖片'); } }, '清除存起來的圖片'))),
  );
}

// ---------- 導覽 ----------
const VIEWS = { today: renderToday, contacts: () => renderContacts(), sent: renderSent, settings: renderSettings };
function go(name) {
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('on', b.dataset.view === name));
  VIEWS[name]();
  window.scrollTo(0, 0);
}

document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => go(b.dataset.view)));
$('#date').textContent = fmtDate(todayStr());

fetch('/api/health').then((r) => (r.ok ? r.json() : null)).then((d) => { aiReady = Boolean(d && d.ai); }).catch(() => {}).finally(() => go('today'));
