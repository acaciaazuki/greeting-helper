// 隱私權政策和第三方授權清單。功能有改（例如多連一個服務）時，這裡要一起改。
import { FONTS } from './fonts.js';

export const UPDATED = '2026 年 12 月 23 日';
const CONTACT = 'acacia.qiqi@gmail.com'; // 聯絡信箱

export const PRIVACY = [
  ['一句話說明', ['您的聯絡人、傳過的紀錄和署名只存在您自己的裝置裡，不會傳給我們，我們也看不到。']],
  ['存在您裝置裡的資料', [
    '聯絡人的稱呼、關係、語氣、城市和提醒類別。',
    '傳過的問候紀錄、署名，以及畫風、字體等設定。',
    'AI 畫過的背景圖，存起來是為了重複使用。',
    '這些資料存在瀏覽器的儲存空間（localStorage 和 IndexedDB）。清除瀏覽器資料、換手機或換瀏覽器後就會消失，請先到「設定」下載備份。備份檔裡有聯絡人資料，請自行妥善保管。']],
  ['會傳到網路上的資料', [
    'AI 問候語和 AI 圖片：只送出場合、關係、語氣和畫風的選項，不會送出姓名、城市、署名、卡片標題或您修改過的文字。這些選項由 Cloudflare Workers AI 處理。',
    '天氣：台灣縣市會換算成座標後送到 Open-Meteo 查詢；其他城市會先把城市名稱送到 Open-Meteo 查座標。不會送出這個城市屬於哪位聯絡人。沒有聯絡人填城市並勾選天氣提醒，就不會查天氣。',
    '連線紀錄：和一般網站一樣，提供網站的 Cloudflare 和提供天氣的 Open-Meteo 會收到您的 IP 位址和瀏覽器資訊，並依他們各自的隱私權政策處理。']],
  ['我們不做的事', ['這個網站的程式沒有使用廣告、追蹤碼或 Cookie，不需要註冊帳號，也不會販售資料。']],
  ['卡片字體', ['提供選用的字體都放在這個網站上，換字體時不會連到 Google 等第三方字體服務。']],
  ['您可以做的事', [
    '不想用 AI：到「設定」關閉「用 AI 寫問候語和畫背景」。',
    '不想查天氣：把聯絡人的城市清空，或取消勾選「天氣提醒」。',
    '刪除資料：可以逐一刪除聯絡人、清除存起來的圖片，或直接清除瀏覽器裡這個網站的資料。因為資料不在我們手上，我們無法代您查詢、復原或刪除。']],
  ['別人的資料', ['輸入聯絡人時，請只填問候需要的內容，例如「王經理」，不要填身分證字號、地址或健康狀況等敏感資料。']],
  ['政策更新', ['內容有變動時會更新這一頁和上方的日期。']],
  ...(CONTACT ? [['聯絡我們', [`對隱私權政策或這個網站有任何問題，請寫信到 ${CONTACT}。`]]] : []),
];

const OFL = 'https://openfontlicense.org';
export const LICENSES = [
  ['卡片字體（SIL Open Font License 1.1，可免費使用，包含商業用途）', FONTS.filter((f) => f[0]).map((f) => [`${f[1]}（${f[2]}）`, '開源字體，授權條款 SIL OFL 1.1', `${document.querySelector('meta[name="font-base"]')?.content || 'fonts/'}${f[0]}/${document.querySelector('meta[name="font-base"]') ? 'LICENSE' : 'LICENSE.txt'}`, '授權全文']).concat([['字體檔整理', 'Fontsource 套件 5.3.2 版', 'https://fontsource.org', '官網'], ['SIL OFL 說明', '允許使用、修改和散布；不可以單獨販售字體檔', OFL, '官網']])],
  ['天氣資料', [['Open-Meteo', '天氣預報與地名查詢，資料採用 CC BY 4.0 授權。本網站把預報整理成寒流、下雨、高溫和強風提醒。', 'https://open-meteo.com', 'Weather data by Open-Meteo.com'], ['CC BY 4.0', '姓名標示 4.0 國際', 'https://creativecommons.org/licenses/by/4.0/deed.zh-hant', '授權條款']]],
  ['網站與 AI 服務', [['Cloudflare Workers、Workers AI', '提供網站空間與 AI 運算', 'https://developers.cloudflare.com/workers-ai/platform/data-usage/', '資料使用說明'],
    ['Gemma 4（Google）', '寫問候語', 'https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/', '模型與授權'], ['Qwen（阿里雲）', '寫問候語的備用模型', 'https://developers.cloudflare.com/workers-ai/models/', '模型清單'],
    ['FLUX.1 [schnell]（Black Forest Labs）', '畫背景圖', 'https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/', '模型與授權'], ['Mistral Small 3.1（Mistral AI）', '檢查圖片', 'https://developers.cloudflare.com/workers-ai/models/mistral-small-3.1-24b-instruct/', '模型與授權']]],
  ['內建的問候語、插畫和農曆', [['問候語與插畫', '由 AI（Claude）協助為本網站撰寫和繪製，沒有使用現成圖庫。', '', ''], ['農曆與節氣', '由天文計算產生，並交叉核對；正式日期以政府公告為準。', '', '']]],
];
