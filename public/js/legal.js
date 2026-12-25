// 隱私權政策和第三方授權清單。功能有改（例如多連一個服務）時，這裡要一起改。
// 內容一有變動，所有使用者下次打開都會看到同意跳窗（consent.js）。改完要更新 UPDATED 或 LICENSES_UPDATED，並在 CHANGES 寫這次改了什麼。
import { FONTS, EMOJI, fontFolder } from './fonts.js';
import { t, tr } from './i18n.js';
import './texts-legal.js'; // 英文、日文翻譯

export const EFFECTIVE = '2026 年 12 月 23 日'; // 第一版的日期，不用改
export const UPDATED = '2026 年 12 月 25 日';
export const LICENSES_UPDATED = '2026 年 12 月 23 日';
// 這次改了什麼：只留最新一次，會顯示在更新後的同意跳窗最上面
export const CHANGES = [
  '為了不讓免費的 AI 額度被少數人用光，請 AI 幫忙的次數有每分鐘和每天的上限，用 IP 位址計算。我們不保存 IP 位址，只存換算過的代碼和次數，隔天刪除。',
];
const CONTACT = 'acacia.qiqi@gmail.com'; // 聯絡信箱

// 上面是重點，下面每一節點開才看得到細節。內容可以是文字或 [條列]；網址和 {email} 會自動變成連結。
// login：網站有沒有開啟 Google 登入；native：是不是 iOS App
export function PRIVACY(login, native = false) {
  const web = !native, cloud = web && login, local = web && !login; // 三種情況只會有一種成立
  const list = (...items) => items.filter(Boolean);
  const section = (title, ...blocks) => ({ title, blocks: blocks.filter(Boolean) });
  return {
    summary: list(
      cloud ? '登入後，資料只存進您自己的 Google 雲端硬碟，我們不留副本。' : '不用註冊帳號。資料只存在您自己的裝置裡，不會傳給我們。',
      web && '交給 AI 的只有場合、關係、語氣、語言和畫風，沒有姓名、城市或您寫的文字。',
      '沒有廣告和追蹤，不讀取定位，也不販售資料。',
      cloud ? '可以隨時下載備份、登出或刪除全部資料。' : '可以隨時下載備份或刪除資料。'),
    sections: [
      section('處理哪些資料', list(
        '聯絡人：稱呼、關係、語氣、城市和提醒類別。',
        '傳過的問候：稱呼、場合、日期和問候語，最多 500 筆。',
        `設定：署名、畫風、字體、語言、字體大小、系統顏色${web ? '、是否使用 AI ' : ''}等。`,
        cloud && 'Google 帳號（選擇登入時）：電子郵件地址，以及存取「本服務自己的檔案」的權限（drive.appdata）。看不到您的密碼和其他檔案。'),
      '這些資料只用來提供您看得到的功能。聯絡人是別人的資料，請只填問候需要的內容，不要填身分證字號、地址或健康狀況。'),
      section('資料存在哪裡', list(
        cloud && '登入時：存成您 Google 雲端硬碟隱藏空間裡的一個檔案。存取時會加密連線，經過我們放在 Cloudflare 的程式轉送，程式不會記錄內容。',
        cloud && '沒有登入時：輸入的內容關掉網頁就會消失；登入功能推出前的舊資料會留在這台裝置，直到您搬進帳號、刪除或登出。按下登入時，還沒存的內容會暫放在瀏覽器，登入回來就刪除。',
        cloud && '登入 Cookie：加密保存電子郵件地址和登入憑證，只用來維持登入。連續 180 天沒有使用就失效。',
        local && '聯絡人、紀錄和設定：存在這個瀏覽器裡。清除瀏覽器資料或換裝置就會消失，請先下載備份。',
        native && '聯絡人、紀錄和設定：存在 App 的檔案裡。有開 iCloud 備份時，會跟著備份到您自己的 iCloud。',
        web && '瀏覽器裡還有：AI 畫過的背景圖（每張都會保留到您刪除為止），以及離線用的網站程式和字體（不含個人資料）。',
        cloud ? '同意紀錄和「網站有登入功能」的記號：只記在這台裝置，登出後也會留著。' : '同意紀錄：您同意的版本和時間，只記在這台裝置。',
        '備份檔沒有加密，請妥善保管。')),
      section('會連到哪些服務', list(
        cloud && 'Google（登入和雲端硬碟）：https://policies.google.com/privacy',
        web && 'Cloudflare（網站空間和 AI）：會收到 IP 位址和瀏覽器資訊。為了避免 AI 額度被少數人用光，會計算同一個 IP 位址每分鐘和當天請 AI 幫忙的次數。我們不保存 IP 位址，只存換算過的代碼和次數，隔天刪除；Cloudflare 的備援紀錄最多保留 30 天。https://www.cloudflare.com/privacypolicy/',
        'Open-Meteo（天氣）：會收到 IP 位址，以及城市的座標或名稱，不會知道是哪位聯絡人的城市。它說明伺服器紀錄會在 90 天後刪除。https://open-meteo.com/en/terms',
        '分享時，圖片和文字會交給您選的 App（例如 LINE）。'),
      native && '這個版本不使用 AI，也不會連到我們的伺服器。',
      cloud && '本服務使用與傳輸從 Google API 取得的資訊時，會遵守 Google API 服務使用者資料政策（https://developers.google.com/terms/api-services-user-data-policy），包括有限使用（Limited Use）要求：不用於廣告、不販售、不訓練 AI，也不供人員閱讀。'),
      section('查看、修改和刪除', list(
        web && 'AI 畫過的圖片：到「傳過的」可以逐張刪除。',
        '聯絡人和傳過的問候都可以逐筆刪除。刪除聯絡人時，傳過的問候會留著，要另外刪除。',
        `到「設定」可以下載備份、從備份還原${web ? '，或清除 AI 圖片' : ''}。`,
        cloud && '登出：清除這台裝置上的資料和圖片，雲端檔案會保留。',
        cloud && '「設定 → 刪除我的雲端資料」：刪除雲端檔案和這台裝置上的資料，並取消 Google 授權，無法復原。也可以到 https://myaccount.google.com/connections 移除授權。',
        local && '清除瀏覽器裡這個網站的資料，就會全部刪除。',
        native && '刪除 App 就會全部刪除；iCloud 裡的備份要另外到 iPhone 的設定刪除。',
        web && '不想用 AI：到「設定」關閉。',
        '不想查天氣：清空聯絡人的城市，或取消勾選「天氣提醒」。'),
      '資料不在我們手上，我們無法代您查詢、復原或刪除。'),
      section('適用範圍、同意與聯絡',
        '本政策適用於問候小幫手的網站、安裝到桌面的版本，以及日後推出的 iOS App，依中華民國《個人資料保護法》並參考 GDPR 撰寫。',
        '隱私權政策或第三方授權清單有更新時，會跳出視窗說明改了什麼，並重新請您同意；不同意就不能繼續使用。',
        '英文和日文版是翻譯，方便您閱讀；內容有出入時，以中文版為準。',
        '本服務不是為未滿 13 歲的兒童設計。未成年人使用前，請先取得法定代理人同意。',
        '有任何問題，請來信 {email}。'),
    ],
  };
}

const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const link = (href, text = href) => make('a', { href, target: '_blank', rel: 'noopener' }, text);
const fold = (title, ...body) => make('details', {}, make('summary', {}, title), ...body);

// 把內容變成網頁元素：設定頁、同意跳窗和獨立網址 /privacy 共用
export function privacyNodes(login, native = false) {
  const rich = (text) => tr(text).split(/(https:\/\/[^\s）)、，。]+|\{email\})/).map((t) => (t === '{email}' ? make('a', { href: `mailto:${CONTACT}` }, CONTACT) : t.startsWith('https://') ? link(t) : t));
  const bullets = (items, className = 'dots') => make('ul', { className }, ...items.map((t) => make('li', {}, ...rich(t))));
  const doc = PRIVACY(login, native);
  return [
    make('p', { className: 'muted small' }, t`生效日期：${tr(EFFECTIVE)}`, make('br'), t`最後更新：${tr(UPDATED)}`),
    bullets(doc.summary, 'dots gist'),
    ...doc.sections.map((s) => fold(tr(s.title), ...s.blocks.map((b) => (Array.isArray(b) ? bullets(b) : make('p', {}, ...rich(b)))))),
  ];
}
// 「名稱（說明）」整句沒有翻譯時，兩段分開翻
const label2 = (name) => { const m = tr(name) === name && name.match(/^(.+)（(.+)）$/); return m ? t`${tr(m[1])}（${tr(m[2])}）` : tr(name); };
export function licenseNodes() {
  return [
    make('p', { className: 'muted small' }, t`最後更新：${tr(LICENSES_UPDATED)}`),
    make('p', {}, t`問候小幫手使用了下列字體、資料和服務，謝謝這些作者。`),
    ...LICENSES.map(([title, items]) => fold(tr(title), make('ul', { className: 'sent' }, ...items.map(([name, text, url, label]) => make('li', {}, make('b', {}, label2(name)), make('p', {}, tr(text), ...(url ? ['　', link(url, tr(label))] : []))))))),
  ];
}

const OFL = 'https://openfontlicense.org';
export const LICENSES = [
  ['卡片字體（SIL Open Font License 1.1，可免費使用，包含商業用途）', [...new Map([...FONTS, EMOJI].map((f) => [fontFolder(f[0]), f])).entries()].map(([folder, f]) => [f[1] === f[2] ? `${f[1]}（表情符號）` : `${f[1]}（${f[2]}）`, '開源字體，授權條款 SIL OFL 1.1', `${document.querySelector('meta[name="font-base"]')?.content || 'fonts/'}${folder}/${document.querySelector('meta[name="font-base"]') ? 'LICENSE' : 'LICENSE.txt'}`, '授權全文']).concat([['字體檔整理', '來自 Fontsource 套件，字體檔沒有修改', 'https://fontsource.org', '官網'], ['SIL OFL 說明', '允許使用、修改和散布；不可以單獨販售字體檔', OFL, '官網']])],
  ['天氣資料', [['Open-Meteo', '天氣預報與地名查詢，資料採用 CC BY 4.0 授權。本網站把預報整理成寒流、下雨、高溫和強風提醒。', 'https://open-meteo.com', 'Weather data by Open-Meteo.com'], ['CC BY 4.0', '姓名標示 4.0 國際', 'https://creativecommons.org/licenses/by/4.0/deed.zh-hant', '授權條款']]],
  ['網站、登入與 AI 服務', [['Google 登入、Google 雲端硬碟 API', '登入，以及把資料存到使用者自己的 Google 帳號', 'https://developers.google.com/terms/api-services-user-data-policy', '使用者資料政策'], ['Cloudflare Workers、Workers AI', '提供網站空間與 AI 運算', 'https://developers.cloudflare.com/workers-ai/platform/data-usage/', '資料使用說明'],
    ['Gemma 4（Google）', '寫問候語', 'https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/', '模型與授權'], ['Qwen（阿里雲）', '寫問候語的備用模型', 'https://developers.cloudflare.com/workers-ai/models/', '模型清單'],
    ['FLUX.1 [schnell]（Black Forest Labs）', '畫背景圖', 'https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/', '模型與授權'], ['Mistral Small 3.1（Mistral AI）', '檢查圖片', 'https://developers.cloudflare.com/workers-ai/models/mistral-small-3.1-24b-instruct/', '模型與授權']]],
  ['iOS App', [['Capacitor 和 Filesystem 外掛（Ionic）', '把網頁包成 iOS App，並把資料存成檔案，MIT 授權', 'https://github.com/ionic-team/capacitor/blob/main/LICENSE', '授權全文']]],
  ['內建的問候語、插畫和農曆', [['問候語與插畫', '由 AI（Claude）協助為本網站撰寫和繪製，沒有使用現成圖庫。', '', ''], ['農曆與節氣', '由天文計算產生，並交叉核對；正式日期以政府公告為準。', '', '']]],
];
