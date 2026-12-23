// 隱私權政策和第三方授權清單。功能有改（例如多連一個服務）時，這裡要一起改。
import { FONTS, EMOJI, fontFolder } from './fonts.js';

export const UPDATED = '2026 年 12 月 23 日';
const CONTACT = 'acacia.qiqi@gmail.com'; // 聯絡信箱

// login：網站有沒有開啟 Google 登入；native：是不是 iOS App
export const PRIVACY = (login, native = false) => [
  ['一句話說明', [login ? '您的聯絡人、傳過的紀錄和設定存在您自己的 Google 帳號裡。我們沒有資料庫，不會保留副本。' : '您的聯絡人、傳過的紀錄和署名只存在您自己的裝置裡，不會傳給我們，我們也看不到。']],
  ...(login ? [
    ['用 Google 登入', [
      '登入時，我們只向 Google 取得您的電子郵件地址（用來顯示目前登入的帳號），以及「管理這個應用程式自己在雲端硬碟裡的設定資料」的權限。我們看不到您雲端硬碟裡的其他檔案，也看不到您的 Google 密碼。',
      '聯絡人的稱呼、關係、語氣、城市、提醒類別，傳過的問候紀錄，以及署名、畫風、字體等設定，會存成一個檔案，放在您 Google 雲端硬碟的隱藏空間，只有這個網站讀得到。',
      '讀取和儲存時，資料會加密連線經過我們放在 Cloudflare 的程式轉送到 Google，程式不會記錄或保存內容。',
      '登入狀態存在瀏覽器的一個加密 Cookie 裡，最長 180 天，只用來維持登入，不會用來追蹤。',
      '本網站使用和轉移從 Google API 取得的資訊，會遵守 Google API 服務使用者資料政策，包括其中的「有限使用」規定。這些資料只用來提供您看得到的功能，不會用於廣告、不會販售，也不會用來訓練 AI。']],
    ['存在您裝置裡的資料', [
      '登入時：聯絡人和紀錄只暫時放在開啟中的網頁裡，沒有網路時看不到；AI 畫過的背景圖會存在瀏覽器，方便重複使用。',
      '登出後：登入 Cookie、背景圖和其他資料都會從這台裝置清除。您自己下載的圖片、行事曆檔和備份檔不會自動刪除。',
      '沒有登入時：可以做卡片，但輸入的內容關掉網頁就會消失。',
      '登入功能推出前存在這台裝置的舊資料，會保留到您選擇搬進帳號或刪除為止。']],
  ] : [['存在您裝置裡的資料', [
    '聯絡人的稱呼、關係、語氣、城市和提醒類別。',
    '傳過的問候紀錄、署名，以及畫風、字體等設定。',
    'AI 畫過的背景圖，存起來是為了重複使用。',
    native ? '這些資料存在 App 自己的檔案裡（AI 圖片除外），其他 App 讀不到。如果您開啟了 iPhone 的 iCloud 備份，檔案會跟著備份到您自己的 iCloud。刪除 App 就會一起刪除，換手機前請先到「設定」下載備份。備份檔裡有聯絡人資料，請自行妥善保管。'
      : '這些資料存在瀏覽器的儲存空間（localStorage 和 IndexedDB）。清除瀏覽器資料、換手機或換瀏覽器後就會消失，請先到「設定」下載備份。備份檔裡有聯絡人資料，請自行妥善保管。']]]),
  ...(native ? [] : [['離線使用', ['為了在沒有網路時也能打開，瀏覽器會存一份網站的程式、圖示和用過的字體，並記下這個網站有沒有登入功能。裡面沒有聯絡人、紀錄或帳號資料，登出後也會留著；清除瀏覽器裡這個網站的資料就會刪除。']]]),
  ['會傳到網路上的資料', [
    ...(native ? [] : ['AI 問候語和 AI 圖片：只送出場合、關係、語氣和畫風的選項，不會送出姓名、城市、署名、卡片標題或您修改過的文字。這些選項由 Cloudflare Workers AI 處理。']),
    '天氣：台灣縣市會換算成座標後送到 Open-Meteo 查詢；其他城市會先把城市名稱送到 Open-Meteo 查座標。不會送出這個城市屬於哪位聯絡人。沒有聯絡人填城市並勾選天氣提醒，就不會查天氣。',
    native ? '連線紀錄：查天氣時，Open-Meteo 會收到您的 IP 位址，並依它的隱私權政策處理。App 目前不使用 AI，也不會連到我們的伺服器。' : '連線紀錄：和一般網站一樣，提供網站的 Cloudflare 和提供天氣的 Open-Meteo 會收到您的 IP 位址和瀏覽器資訊，並依他們各自的隱私權政策處理。']],
  ['我們不做的事', [login ? '這個網站的程式沒有使用廣告或追蹤碼，也不會販售資料。' : '這個網站的程式沒有使用廣告、追蹤碼或 Cookie，不需要註冊帳號，也不會販售資料。']],
  ['卡片字體', ['提供選用的字體都放在這個網站上，換字體時不會連到 Google 等第三方字體服務。']],
  ['您可以做的事', [
    '不想用 AI：到「設定」關閉「用 AI 寫問候語和畫背景」。',
    '不想查天氣：把聯絡人的城市清空，或取消勾選「天氣提醒」。',
    login ? '刪除資料：到「設定」按「刪除我的雲端資料」，會刪除存在 Google 帳號裡的檔案並取消授權。也可以到 Google 帳戶的「第三方應用程式和服務」移除這個網站。資料不在我們手上，我們無法代您查詢、復原或刪除。'
      : '刪除資料：可以逐一刪除聯絡人、清除存起來的圖片，或直接清除瀏覽器裡這個網站的資料。因為資料不在我們手上，我們無法代您查詢、復原或刪除。']],
  ['別人的資料', ['輸入聯絡人時，請只填問候需要的內容，例如「王經理」，不要填身分證字號、地址或健康狀況等敏感資料。']],
  ['政策更新', ['內容有變動時會更新這一頁和上方的日期。']],
  ...(CONTACT ? [['聯絡我們', [`對隱私權政策或這個網站有任何問題，請寫信到 ${CONTACT}。`]]] : []),
];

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
