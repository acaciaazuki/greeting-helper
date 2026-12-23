// 隱私權政策和第三方授權清單。功能有改（例如多連一個服務）時，這裡要一起改。
import { FONTS, EMOJI, fontFolder } from './fonts.js';

export const EFFECTIVE = '2026 年 12 月 23 日'; // 第一版的日期，不用改
export const UPDATED = '2026 年 12 月 23 日';
const CONTACT = 'acacia.qiqi@gmail.com'; // 聯絡信箱

// 格式和 ACACIA Everyday 的隱私權政策一致：重點摘要、目錄、編號章節。
// 段落有三種：文字、{ sub: 小標題 }、{ list: [條列] }；網址和 {email} 會自動變成連結。
// login：網站有沒有開啟 Google 登入；native：是不是 iOS App
export function PRIVACY(login, native = false) {
  const web = !native, cloud = web && login, local = web && !login; // 三種情況只會有一種成立
  const list = (...items) => ({ list: items.filter(Boolean) });
  const section = (id, title, ...blocks) => ({ id, title, blocks: blocks.filter(Boolean) });
  const sections = [
    section('scope', '適用範圍',
      '本隱私權政策說明「問候小幫手」（以下稱「本服務」）的開發與營運者（以下稱「我們」）如何處理您在使用本服務時的資料。本政策適用於網頁版（https://greeting-helper.s3311453038.workers.dev）、從網頁安裝的電腦版 App，以及日後推出的 iOS App。各版本的做法不同時，這裡顯示的是您現在使用的版本。',
      '我們依中華民國《個人資料保護法》處理個人資料，並參考歐盟一般資料保護規則（GDPR）與 Google API 服務使用者資料政策的要求撰寫本政策。'),
    section('collect', '我們處理哪些資料',
      { sub: '2.1 帳號資訊' },
      ...(cloud ? [
        '登入是選用功能，用來把資料存到您自己的 Google 帳號。登入時，本服務向 Google 取得下列權限：',
        list('電子郵件地址（openid、email）：用來在畫面上顯示目前登入的帳號。',
          'Google 雲端硬碟的應用程式資料（drive.appdata）：只能讀寫本服務自己建立的檔案，看不到您雲端硬碟裡的其他檔案。'),
        '本服務看不到您的 Google 密碼，也不會要求您的通訊錄、行事曆或 Gmail。電子郵件地址和登入憑證加密後放在您瀏覽器的 Cookie 裡（見 3.1），我們沒有另外保存。',
      ] : ['目前這個版本沒有登入功能，不需要註冊帳號，也不會取得您的電子郵件地址。']),
      { sub: '2.2 您輸入的內容' },
      list('聯絡人：稱呼、關係、語氣、城市，以及要在什麼時候問候。',
        '傳過的問候：您按下「我傳給某某了，記下來」時，會記錄對方的稱呼、場合、日期和問候語，最多保留最近 500 筆。',
        `設定：署名、畫風、字體${web ? '、是否使用 AI' : ''}等。`),
      '這些內容只用來提供本服務的功能。',
      { sub: '2.3 別人的資料' },
      '聯絡人是別人的資料。請只填問候需要的內容，例如「王經理」，不要填身分證字號、地址或健康狀況等敏感資料。',
      { sub: '2.4 城市與天氣' },
      '天氣提醒使用您替聯絡人填的城市，不會讀取您的定位，也不會要求位置權限。',
      { sub: '2.5 我們不處理的資料' },
      '本服務不收集使用分析、當機報告、廣告識別碼、裝置指紋、通訊錄、照片或定位。'),
    section('storage', '資料儲存位置與傳輸安全',
      { sub: '3.1 存在您裝置裡的資料' },
      cloud && list(
        '登入時：聯絡人、紀錄和設定只暫時放在開啟中的網頁裡，不會寫入這台裝置。AI 畫過的背景圖會存在瀏覽器的 IndexedDB，方便重複使用。',
        '沒有登入時：可以做卡片，但輸入的內容和 AI 圖片關掉網頁就會消失。按下登入時，還沒存的內容會暫放在 sessionStorage，登入回來後就刪除。',
        '登入 Cookie：加密保存您的電子郵件地址和 Google 登入憑證，網頁程式讀不到，只用來維持登入，不會用來追蹤。登入過程中另有一個最長 10 分鐘的暫時 Cookie，用來確認登入是您本人發起的。',
        '登入功能的記號：localStorage 會記下「這個網站有登入功能」，讓沒有網路時能顯示正確的說明，不含任何個人資料。',
        '登入功能推出前存在這台裝置的舊資料：會保留到您選擇搬進帳號、刪除或登出為止。'),
      local && list(
        '聯絡人、傳過的紀錄和設定存在瀏覽器的 localStorage。',
        'AI 畫過的背景圖存在瀏覽器的 IndexedDB，方便重複使用。',
        '清除瀏覽器資料、換手機或換瀏覽器後，這些資料就會消失，請先到「設定」下載備份。'),
      native && list(
        '聯絡人、傳過的紀錄和設定存在 App 自己的檔案裡，其他 App 讀不到。',
        '如果您開啟了 iPhone 的 iCloud 備份，檔案會跟著備份到您自己的 iCloud。',
        '刪除 App 就會一起刪除這台手機上的資料，換手機前請先到「設定」下載備份。'),
      web && '離線快取：為了在沒有網路時也能打開，瀏覽器會存一份網站的程式、圖示和用過的字體。快取裡沒有聯絡人、紀錄或帳號資料。',
      '您自己下載的圖片、行事曆檔和備份檔會留在您的裝置上。備份檔裡有聯絡人資料，而且沒有加密，請妥善保管。',
      ...(cloud ? [
        { sub: '3.2 雲端儲存：只存進您自己的 Google 雲端硬碟' },
        '登入後，聯絡人、紀錄和設定會存成一個檔案（greeting-helper.json），放在您 Google 雲端硬碟的「應用程式資料」隱藏空間。您在雲端硬碟的畫面上看不到這個檔案，其他 App 也無法讀取，佔用的是您自己的雲端硬碟容量。AI 圖片不會存到雲端。',
      ] : [{ sub: '3.2 雲端儲存' }, '目前這個版本不會把聯絡人、紀錄或設定存到雲端。']),
      { sub: '3.3 傳輸與加密' },
      list(web ? '您的裝置與本服務、Google 和 Open-Meteo 之間的連線都使用 HTTPS 加密傳輸。' : '您的裝置與 Open-Meteo 之間的連線使用 HTTPS 加密傳輸。',
        cloud && '讀取和儲存雲端資料時，內容會經過我們放在 Cloudflare 的程式轉送到 Google。程式只負責轉送，不會記錄或保存內容。',
        cloud ? '除了登入 Cookie，本服務沒有對資料另外做端對端加密。雲端檔案依 Google 的安全措施保存。建議為裝置設定螢幕鎖，使用共用電腦後請記得登出。'
          : '本服務沒有對裝置裡的資料另外加密，由您的作業系統保護。建議為裝置設定螢幕鎖，並避免在共用的裝置上輸入聯絡人。'),
      { sub: '3.4 我們不持有您的資料' },
      '我們沒有資料庫保存您的聯絡人、紀錄或設定，無法代您查詢、復原或刪除。請善用「設定」裡的下載備份。'),
    section('third-party', '第三方服務',
      '本服務只會在需要時與下列服務連線，各服務依其自己的隱私權政策處理資料：',
      list(
        cloud && 'Google 登入與 Google 雲端硬碟：只在您登入時使用，用來確認帳號，以及讀寫您自己雲端硬碟裡的那一個檔案（見 3.2）。',
        web && 'Cloudflare Workers：提供網站空間和轉送程式。和一般網站一樣，Cloudflare 會收到您的 IP 位址和瀏覽器資訊等連線資訊。',
        web && 'Cloudflare Workers AI：寫問候語時，交給 AI 的只有場合、關係和語氣的選項；畫背景圖時只有場合和畫風，畫好的圖會再由另一個 AI 檢查。不會把姓名、城市、署名、卡片標題或您修改過的文字交給 AI。',
        'Open-Meteo（天氣）：台灣縣市會換算成座標後查詢；其他城市會先送出城市名稱查座標。不會送出這個城市屬於哪位聯絡人。Open-Meteo 會收到您的 IP 位址，並說明含有座標的伺服器紀錄會在 90 天後刪除。沒有聯絡人填城市並勾選天氣提醒，就不會查天氣。',
        '字體：提供選用的字體都放在本服務裡，換字體時不會連到 Google Fonts 等第三方字體服務。',
        '分享：您按下分享時，圖片和文字會交給您選擇的 App（例如 LINE），之後由該 App 處理。'),
      web && 'Google 隱私權政策：https://policies.google.com/privacy',
      web && 'Cloudflare 隱私權政策：https://www.cloudflare.com/privacypolicy/',
      web && 'Cloudflare Workers AI 資料使用說明：https://developers.cloudflare.com/workers-ai/platform/data-usage/',
      'Open-Meteo 條款與隱私權說明：https://open-meteo.com/en/terms',
      native && '這個版本目前不使用 AI，也不會連到我們的伺服器。',
      { sub: '不使用廣告與追蹤' },
      '本服務不顯示廣告，不使用任何廣告追蹤器或分析工具（例如 Google Analytics），也不會出售或出租您的資料。',
      ...(cloud ? [
        { sub: 'Google API 有限使用聲明' },
        '本服務使用與傳輸從 Google API 取得的資訊時，會遵守 Google API 服務使用者資料政策（https://developers.google.com/terms/api-services-user-data-policy），包括其中的有限使用（Limited Use）要求。從 Google 取得的資料只用來顯示登入帳號和存取您的資料，不會用於廣告、不會販售、不會用來訓練 AI，也不會供人員閱讀。',
      ] : [])),
    section('retention', '資料保留期間',
      list(
        cloud && '雲端檔案：保留在您的 Google 雲端硬碟，直到您刪除（見第 6 節）。',
        cloud && '登入 Cookie：登出時刪除。使用期間會自動延長，連續 180 天沒有使用就會失效。',
        cloud && 'AI 背景圖：保留到您清除圖片、登出或清除瀏覽器資料為止。',
        local && '聯絡人、紀錄、設定和 AI 背景圖：保留到您刪除，或清除瀏覽器裡這個網站的資料為止。',
        native && '聯絡人、紀錄和設定：保留到您刪除，或刪除 App 為止。',
        '傳過的問候：最多 500 筆，超過時自動刪除最舊的。刪除聯絡人時，已經記下的問候會留著。',
        web && `離線快取：${cloud ? '不含個人資料，登出後也會留著，' : '不含個人資料，'}清除瀏覽器裡這個網站的資料時刪除。`)),
    section('rights', '您的權利與資料控制',
      '依個人資料保護法及 GDPR，您可以查詢、閱覽、取得副本、更正、刪除您的資料，或停止處理。由於資料由您自己保管，這些權利大多可以直接在本服務裡行使：',
      { sub: '6.1 查閱與匯出' },
      '聯絡人和傳過的問候可以直接在畫面上查看。到「設定」按「下載備份」，可以下載完整資料的 JSON 檔。',
      { sub: '6.2 更正與還原' },
      '聯絡人和設定可以隨時修改。到「設定」按「從備份還原」，可以用備份檔的內容取代目前的資料。',
      { sub: '6.3 刪除資料' },
      list(
        '到「聯絡人」可以逐一刪除聯絡人。',
        web && '到「設定」按「清除存起來的圖片」，可以刪除 AI 背景圖。',
        cloud && '到「設定」按「刪除我的雲端資料」，會刪除 Google 帳號裡的檔案、取消本服務的授權並登出，同時清除這台裝置上的資料和圖片。刪除後無法復原，建議先下載備份。',
        cloud && '也可以從 Google 端處理：在 Google 雲端硬碟網頁版的「設定 → 管理應用程式」刪除隱藏的應用程式資料，或到 https://myaccount.google.com/connections 移除本服務的存取權。',
        local && '清除瀏覽器裡這個網站的資料，會刪除所有內容。',
        native && '刪除 App 會刪除這台手機上的所有內容；iCloud 裡的備份要到 iPhone 的設定另外刪除。'),
      { sub: '6.4 停止使用部分功能' },
      list(
        cloud && '登出：這台裝置不會留下聯絡人、紀錄、設定和圖片，雲端檔案會保留。登出不會取消 Google 的授權，要取消請見 6.3。',
        web && '不想用 AI：到「設定」關閉「用 AI 寫問候語和畫背景」。',
        '不想查天氣：把聯絡人的城市清空，或取消勾選「天氣提醒」。')),
    section('children', '兒童隱私',
      '本服務並非專為未滿 13 歲的兒童設計，我們也不會在知情的情況下收集兒童的個人資料。未成年人使用本服務前，應取得法定代理人的同意。'),
    section('changes', '政策修訂',
      '我們可能因功能調整或法規變更修訂本政策。修訂後會更新本頁的「最後更新」日期；如有重大變更（例如資料用途或第三方服務改變），會在本服務的明顯處公告。'),
    section('contact', '聯絡我們',
      '對本政策或您的資料有任何疑問、意見或請求，請來信：{email}。我們會盡快回覆。'),
  ];
  return {
    eyebrow: '您的資料，留在您身邊',
    summary: [
      cloud && '不登入也能做卡片。登入後，聯絡人、紀錄和設定只會存進您自己的 Google 雲端硬碟。',
      cloud && '儲存時會經過我們放在 Cloudflare 的程式轉送，但我們沒有資料庫，不會保留副本。',
      !cloud && '不需要註冊帳號。聯絡人、紀錄和設定只存在您自己的裝置裡，不會傳給我們。',
      web && '交給 AI 的只有場合、關係、語氣和畫風的選項，不會有姓名、城市或您寫的文字。',
      '查天氣只送出城市的座標或名稱，不會讀取您的定位。',
      '不放廣告、不使用任何分析或追蹤工具、不販售您的資料。',
      cloud ? '您隨時可以下載備份、登出，或一鍵刪除雲端資料。' : '您隨時可以下載備份或刪除資料。',
    ].filter(Boolean),
    sections: sections.map((s, i) => ({ ...s, title: `${i + 1}. ${s.title}` })),
  };
}

// 把政策變成網頁元素。「設定 → 隱私權政策」和獨立網址 /privacy 共用
export function privacyNodes(login, native = false) {
  const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const rich = (text) => text.split(/(https:\/\/[^\s）)、，。]+|\{email\})/).map((t) => (t === '{email}' ? make('a', { href: `mailto:${CONTACT}` }, CONTACT)
    : t.startsWith('https://') ? make('a', { href: t, target: '_blank', rel: 'noopener' }, t) : t));
  const block = (b) => (typeof b === 'string' ? make('p', {}, ...rich(b)) : b.sub ? make('h4', {}, b.sub)
    : make('ul', { className: 'dots' }, ...b.list.map((t) => make('li', {}, ...rich(t)))));
  const doc = PRIVACY(login, native);
  const heads = doc.sections.map((s) => make('h3', { id: `privacy-${s.id}`, tabIndex: -1 }, s.title));
  const jump = (h) => (e) => { e.preventDefault(); h.scrollIntoView(); h.focus({ preventScroll: true }); }; // 只捲動，不改網址
  // 不用 <nav>，會套到底部導覽列的樣式
  const toc = make('div', { className: 'toc' }, make('h3', {}, '目錄'),
    make('ol', {}, ...heads.map((h) => make('li', {}, make('a', { href: `#${h.id}`, onclick: jump(h) }, h.textContent)))));
  toc.setAttribute('role', 'navigation'); toc.setAttribute('aria-label', '目錄');
  return [
    make('p', { className: 'muted small' }, doc.eyebrow),
    make('p', { className: 'muted small' }, `生效日期：${EFFECTIVE}`, make('br'), `最後更新：${UPDATED}`),
    make('h3', {}, '重點摘要'), make('ul', { className: 'summary' }, ...doc.summary.map((t) => make('li', {}, t))),
    toc,
    ...doc.sections.map((s, i) => make('section', {}, heads[i], ...s.blocks.map(block))),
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
