// 同意跳窗：第一次使用，或隱私權政策、第三方授權清單的內容有變動時，要同意才能使用。
// 用內容算出指紋來比對，所以改了內容一定會再問一次，不用另外改版本號。同意紀錄只存在這台裝置。
import { t, tr, getLang, setLang, LANGS } from './i18n.js';
import { PRIVACY, LICENSES, CHANGES, privacyNodes, licenseNodes } from './legal.js';

const KEY = 'greeting-helper:consent';
export function fingerprint(value) { // FNV-1a，只用來看內容有沒有變
  let h = 0x811c9dc5;
  for (const ch of JSON.stringify(value)) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193) >>> 0;
  return h.toString(36);
}
export const versions = (login, native) => ({ privacy: fingerprint(PRIVACY(login, native)), licenses: fingerprint(LICENSES) });
const record = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

// 同意後才會結束等待。el：app.js 的建立元素工具；dataButtons：選了不同意時，下載或刪除既有資料的按鈕
export function askConsent({ login, native, el, dataButtons, onLang = () => {} }) {
  const now = versions(login, native), before = record();
  const isNew = { privacy: before?.privacy !== now.privacy, licenses: before?.licenses !== now.licenses };
  if (!isNew.privacy && !isNew.licenses) return Promise.resolve(null);
  return new Promise((resolve) => {
    let agreed = false, picked = null; // picked：在這裡換過的語言，交給 app.js 記到設定
    const d = el('dialog', { class: 'consent', 'aria-labelledby': 'consent-title' });
    const title = (text) => el('h2', { id: 'consent-title', tabindex: -1 }, text);
    const show = (...kids) => { d.replaceChildren(...kids); d.querySelector('h2').focus(); };
    const agree = () => {
      try { localStorage.setItem(KEY, JSON.stringify({ ...now, login, at: new Date().toISOString() })); } catch { /* 瀏覽器不給存，下次會再問 */ }
      agreed = true; d.close(); d.remove(); resolve(picked);
    };
    const read = () => {
      const news = before ? [...(login && !before.login ? [t`網站開啟了 Google 登入，資料可以存到您自己的 Google 帳號。`] : []), ...CHANGES.map(tr)] : [];
      const names = [['privacy', t`隱私權政策`, () => privacyNodes(login, native)], ['licenses', t`第三方授權清單`, licenseNodes]];
      let shown = before && !isNew.privacy ? 'licenses' : 'privacy';
      const body = el('div', { class: 'doc consent-body', id: 'consent-body', tabindex: 0, role: 'tabpanel' });
      const tabs = names.map(([id, name]) => el('button', { type: 'button', class: 'pill', role: 'tab', 'aria-controls': 'consent-body', onclick: () => { shown = id; draw(); } }, name, before && isNew[id] ? el('span', { class: 'tag' }, t`有更新`) : null));
      const draw = () => {
        names.forEach(([id, name, nodes], i) => { const on = id === shown; tabs[i].classList.toggle('dark', on); tabs[i].setAttribute('aria-selected', on); if (on) { body.setAttribute('aria-label', name); body.replaceChildren(...nodes()); } });
        body.scrollTop = 0;
      };
      draw();
      const language = el('select', { 'aria-label': 'Language', onchange: (e) => { picked = e.target.value; setLang(picked); onLang(); read(); d.querySelector('select').focus(); } },
        Object.entries(LANGS).map(([v, name]) => el('option', { value: v, selected: v === getLang() }, name)));
      show(el('label', { class: 'stylepick' }, '語言 Language', language), title(before ? t`內容有更新，請重新同意` : t`使用前，請先看過並同意`),
        ...(news.length ? [el('div', { class: 'news' }, el('b', {}, t`這次改了什麼`), el('ul', { class: 'dots' }, news.map((x) => el('li', {}, x))))] : []),
        el('div', { class: 'actions', role: 'tablist', 'aria-label': t`要閱讀的內容` }, tabs), body,
        el('p', { class: 'muted small' }, t`按「同意」表示您已看過並同意這兩份內容。`),
        el('div', { class: 'actions end' }, el('button', { type: 'button', class: 'pill ghost', onclick: refuse }, t`不同意`), el('button', { type: 'button', class: 'pill dark', onclick: agree }, t`同意並繼續`)));
    };
    const refuse = () => {
      const status = el('p', { class: 'small', role: 'status' }), extra = dataButtons((text) => { status.textContent = text; });
      show(title(t`不同意就不能使用`), el('p', {}, t`您選了不同意，所以問候小幫手不會繼續。可以直接關掉這一頁，或回去重新看過。`),
        extra.length ? el('p', { class: 'muted small' }, t`您原本的資料沒有變動，也可以在這裡處理：`) : '', extra.length ? el('div', { class: 'actions' }, extra) : '', status,
        el('div', { class: 'actions end' }, el('button', { type: 'button', class: 'pill dark', onclick: read }, t`回去重新看`)));
    };
    d.addEventListener('cancel', (e) => { if (e.target === d) e.preventDefault(); }); // 按 Esc 或返回不能跳過
    d.addEventListener('close', (e) => { if (e.target === d && !agreed) d.showModal(); }); // 有些瀏覽器連按兩次 Esc 會硬關
    document.body.append(d); d.showModal(); read();
  });
}
