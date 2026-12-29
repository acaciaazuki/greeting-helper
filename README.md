# 問候小幫手

幫上班族記得逢年過節、節氣和天氣變化時要問候誰，並做出可以直接傳送的問候卡。

網站：<https://greeting-helper.s3311453038.workers.dev>

## 可以做什麼

- **今天要問候誰**：依聯絡人勾選的類別，提醒當天的節日和節氣。
- **天氣提醒**：寒流、下雨、高溫、強風時提醒；也可以自己挑大晴天、陰天等天氣做卡片。
- **月曆**：國曆加台灣農曆（2026–2050 年），點任何一天就能做卡片，或下載行事曆檔（.ics）。
- **萬用卡**：什麼場合都適合，標題可以選「謝謝您」、「加油」等，也可以自己打；生日和恭賀有專屬的問候語和插畫。
- **問候語**：AI 可以每次寫新的；額度用完或沒連上時，改用事先寫好的 544 句（正式、輕鬆、搞笑三種語氣；另有英文 264 句、日文 264 句）。只有 AI 寫的句子會在預覽註明。語氣預設照聯絡人的設定，也可以在問候卡預覽單獨換，不會改到聯絡人。
- **圖片**：AI 可以畫 34 種畫風；內建 265 張插畫：237 張依場合搭配，主角都不重複，可套 10 種畫風；另外 28 張不分場合，在「畫風」選單挑選，AI 有沒有開都可以選：寫意彩墨的梅、蘭、竹、菊各 4 張，以及 12 隻扮成〈戴珍珠耳環的少女〉的動物，每隻用不同材質（油畫、黏土、彩繪玻璃、水彩、羊毛氈、陶瓷、彩墨、刺繡、馬賽克、紙雕、毛線、木雕）。原畫是維梅爾約 1665 年的作品，已屬公共領域。AI 畫過的圖每張都留在裝置裡，在「傳過的 → AI 圖片」依畫風整理（手機用小縮圖列表），可以拿來做卡片或刪除；不會自動清理，空間不夠時會提醒。
- **等 AI 時的提示**：小白花慢慢轉、一道淡光掃過文字；做好後變成打勾，約 2.6 秒後收起。沒有成功的項目不會打勾。系統設定減少動態效果時不動，只換圖示和文字。
- **Google 登入**：聯絡人、紀錄和設定存在使用者自己的 Google 帳號，換裝置也能用；登出後這台裝置不留資料。沒登入也能做卡片。
- **首頁**：最上面是「寫一張卡片」和最近三個大節日，不放大圖，今天要問候誰一打開就看得到。
- **手機和電腦版面**：手機是單欄；視窗寬 900px 以上時，首頁變成兩欄，月曆在右下。
- **電腦版 App 和離線使用**：可以安裝到桌面或手機主畫面；打開過一次後，沒有網路也能看月曆、用內建的問候語和插畫做卡片。
- **iOS App（製作中）**：資料存成 App 的檔案。目前用內建的問候語和插畫，還沒有 AI 和 Google 登入。
- **傳過的**：記下傳給誰、什麼場合和內容，可以逐筆刪除。
- **同意跳窗**：第一次使用，或隱私權政策、第三方授權清單有變動時，要同意才能使用。
- **卡片設定**：16 種可商用的開源字體（其中 2 種是日文專用）、署名、國曆或農曆日期。
- **外觀與語言**：設定裡可以選繁體中文、英文、日文；字體大小（小、普通、大、特大）；系統顏色（跟著裝置、淺色、深色）。換語言時，卡片標題、問候語和 AI 寫的內容也會換；字體大小和系統顏色只影響網頁，不影響卡片圖片。

## 隱私

- 登入後，資料存在使用者 Google 雲端硬碟的「應用程式資料」隱藏空間。小伺服器只負責轉送，不留副本。
- 小伺服器自己只存當天請 AI 幫忙的次數。IP 會先換算成代碼才存，算法每天換，隔天早上 8 點刪除（Cloudflare 的備援紀錄最多保留 30 天）。
- 登入憑證加密後放在 HttpOnly Cookie，網頁程式讀不到；登出時清除 Cookie、圖片和其他本機資料。
- 沒登入時，輸入的內容關掉網頁就消失。還沒設定登入功能時，資料只存在使用者的瀏覽器。
- 離線用的快取只有網站程式、圖示和字體，不存 `/api/` 的內容。登入的人沒有網路時看不到聯絡人，也不能修改，連上後會自動出現。
- iOS App 的資料在 `Library/greeting-helper/`，會跟著使用者自己的 iCloud 備份。
- 同意之前不會讀取雲端資料、查天氣或存離線檔案。選「不同意」的人不能使用，但可以下載備份或刪除自己原有的資料。同意紀錄只存在那台裝置。
- AI 只收到場合、關係、語氣、語言和畫風的選項，不會收到名字、城市或卡片文字。
- 天氣查詢只送出城市的座標；不在內建清單的城市，會先送出城市名稱查座標。
- 完整內容在網站的「設定 → 隱私權政策」，上面是重點，下面五節點開看細節。內容會依網站有沒有開啟登入、是不是 iOS App 自動調整；給 Google 審查用的獨立網址是 `/privacy`，加上 `?lang=en` 或 `?lang=ja` 可以看翻譯；以中文版為準。

## 檔案

| 位置 | 用途 |
| --- | --- |
| `public/index.html`、`public/css/style.css` | 網頁和樣式（純 HTML、CSS、JavaScript，不用編譯） |
| `public/share.jpg` | 網址傳到 LINE 時顯示的圖，1200×630 |
| `public/js/app.js` | 畫面和操作 |
| `public/js/icons.js` | 按鈕上的小圖示，同一種線條畫法；等 AI 時轉的小白花和做完的打勾 |
| `public/js/card.js` | 畫出卡片，字由網頁疊上去，不會有錯字 |
| `public/js/scenes.js`、`public/js/scenes-more.js` | 內建插畫（第一批、第二批） |
| `public/js/inkflowers.js` | 寫意彩墨的梅蘭竹菊，有自己的筆刷 |
| `public/js/pearls.js` | 戴珍珠耳環的 12 隻動物，造型和 12 種材質的畫法 |
| `public/js/styles.js` | 內建畫風 |
| `public/js/library.js`、`public/js/library-intl.js`、`public/js/greetings.js` | 事先寫好的問候語（中文；英文和日文）、挑選問候語和呼叫 AI |
| `public/js/i18n.js` | 語言、字體大小和系統顏色 |
| `public/js/texts.js`、`public/js/texts-legal.js` | 介面文字、隱私權政策和授權清單的英文、日文翻譯 |
| `public/js/lunar.js`、`public/js/holidays.js` | 農曆換算、節日和節氣 |
| `public/js/weather.js`、`public/js/ics.js`、`public/js/store.js` | 天氣、行事曆檔、裝置內的儲存 |
| `public/sw.js`、`public/js/pwa.js` | 離線使用、安裝到桌面、下載整套字體 |
| `public/js/device.js` | iOS App 的檔案儲存 |
| `public/manifest.webmanifest`、`public/icons/` | App 的名稱和圖示（台灣羊桃的白花裝在粉色信封裡）；原圖是 `icon.svg`，改了要重新產生各尺寸 PNG 和 `app/` 裡的 iOS 圖示，並同步 `index.html` 標題旁那張會動的圖（打開網站時播放一次，動畫寫在 `style.css`）|
| `app/` | iOS App 專案（Capacitor），網頁直接用 `public/`；套件只裝在這裡，不影響網站部署 |
| `.github/workflows/ios.yml` | 在 GitHub 的 Mac 上建置 iOS App，並用模擬器檢查儲存 |
| `public/js/account.js`、`src/account.js` | 登入、同步、登出（網頁端、伺服器端） |
| `public/privacy.html` | 獨立的隱私權政策頁 |
| `public/js/fonts.js`、`public/fonts/` | 字體清單、字體檔 |
| `public/js/legal.js`、`public/js/consent.js` | 隱私權政策和第三方授權清單、同意跳窗 |
| `src/worker.js`、`src/shared.js` | Cloudflare 小伺服器：`/api/greeting`、`/api/image`、`/api/health`、`/api/me`、`/api/data`、`/api/auth/*` |
| `src/usage.js` | 每天請 AI 幫忙的次數上限（Cloudflare Durable Object 計數器） |
| `wrangler.jsonc` | Cloudflare Workers 設定，每日上限的數字也在這裡 |
| `tests/` | 自動檢查；`tests/stamp.mjs` 用來更新檔案指紋 |

## 測試

```sh
node tests/run.mjs             # 一次跑完下面全部
node tests/limit.test.mjs      # AI 額度的保護有沒有擋住外人、太密集和超過每日上限的使用
node tests/legal.test.mjs      # 隱私權政策和授權清單有沒有跟上程式
node tests/holidays.test.mjs   # 節日和節氣日期
node tests/account.test.mjs    # 登入、存檔、衝突和登出
node tests/library.test.mjs    # 問候語是否齊全、插畫主角和畫風有沒有重複、離線清單和檔案指紋是否正確、政策改了有沒有更新日期
node tests/i18n.test.mjs       # 英文、日文有沒有漏翻，問候語夠不夠
node tests/device.test.mjs     # iOS 檔案儲存、安裝方式
```

改過 `public/js/` 或 `public/css/` 之後，先執行 `node tests/stamp.mjs`，把每個檔案的指紋寫進 `public/index.html`；忘記時 `library.test.mjs` 會提醒。

## 上線

部署切換時，使用者可能短暫拿到新舊混合的檔案。`index.html` 開頭的程式會核對指紋，不一致或打不開時自動重新載入，最多 6 次（約 45 秒）；還是打不開就顯示提示和「重新整理」按鈕。沒有網路時和 iOS App 裡不檢查。

推送到 `main` 後，Cloudflare 會先執行 `node tests/run.mjs`，通過才會自動部署；沒通過時正式網站維持舊版。第一次設定的步驟：

1. Cloudflare 後台 → Workers & Pages → 建立應用程式 → 匯入存放庫，選 `greeting-helper`。
2. 建置指令留空，部署指令用 `npx wrangler deploy`。

其他分支推送後會自動產生預覽網址，設定在 `wrangler.jsonc` 的 `previews`；正式網站新增綁定時，這裡也要一起加。預覽網址任何人都打得開，而且用同一份 AI 額度，所以每日上限設得很小（2 張圖、3 句）；合併後要到 Cloudflare 刪掉那個預覽。預覽網址沒有設定登入密鑰時，登入按鈕會隱藏。

### 開啟 Google 登入

沒有設定下面兩個值時，登入按鈕會自動隱藏，網站照舊運作。

1. 在 [Google Cloud Console](https://console.cloud.google.com/) 建立專案，啟用 **Google Drive API**。
2. 設定 OAuth 同意畫面：對象選「外部」，權限加上 `openid`、`email`、`drive.appdata`，隱私權政策填 `https://網址/privacy`，最後按「發布應用程式」。停在測試狀態的話，使用者每 7 天就要重新登入。
3. 建立「網頁應用程式」的 OAuth 用戶端，重新導向 URI 填 `https://網址/api/auth/callback`。
4. 在 Cloudflare 這個 Worker 的「設定 → 變數和密鑰」新增兩個**密鑰**：`GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`。不要寫進程式或 `wrangler.jsonc`。

更換 `GOOGLE_CLIENT_SECRET` 後，所有人都要重新登入，資料不受影響。

### AI 的使用上限

AI 只接受網站自己送出的請求，不能直接用網址呼叫。上限都在伺服器檢查，數字在 `wrangler.jsonc`：

- **每分鐘**：同一個 IP 最多寫 12 次、畫 6 次（`ratelimits`，由 Cloudflare 暫時計算）。
- **每天、每個網路**：同一個 IP 一天最多請 AI 畫 6 張圖、寫 40 句（`vars` 的 `DAILY_IMAGE`、`DAILY_TEXT`）。同一個 Wi-Fi 的人一起算；IPv6 只看前半段。
- **每天、全站**：最多用掉 9000 單位的 AI 額度（`DAILY_SITE`）。免費方案整個 Cloudflare 帳號一天 10000，畫一張約 380、寫一句約 5（2026 年 12 月實際用量，寫在 `src/usage.js` 的 `COST`，換模型時要一起改），所以全站一天大約 23 張圖。

台灣早上 8 點歸零。到上限時網站改用內建的問候語和插畫，並顯示什麼時候恢復。計數器壞掉時會停用 AI，不會變成沒有上限。圖片要重畫時只算全站的額度，不算那個人的次數。

要換 AI 模型，可以在 Cloudflare 設定環境變數 `TEXT_MODEL`、`IMAGE_MODEL`、`CHECK_MODEL`。寫問候語的主要模型要關掉「先思考」，不然會寫不出句子，改用貴 80 倍的備用模型。

## iOS App

需要 Mac、最新版 Xcode 和 Node.js 22 以上。第一次先安裝套件：

```sh
cd app && npm install
```

每次改完網頁後，同步並打開 Xcode：

```sh
npm run sync && npm run open
```

- 聯絡人、紀錄和設定存在 `Library/greeting-helper/state.json`。先寫暫存檔再改名；壞掉的檔案另存成 `.corrupt-<時間>`；檔案讀不到時停止存檔，不會蓋掉原本的資料。
- App 編號是 `app.greetinghelper`（`app/capacitor.config.json` 和 Xcode 專案），上架後不能改。
- 上架前還要做：加入 Apple Developer Program、在 Xcode 選 Team、加上隱私清單 `PrivacyInfo.xcprivacy`、用實體 iPhone 測試分享和存檔。

## 注意事項

- `public/` 新增檔案時，要加進 `public/sw.js` 的 `SHELL`（字體不用），否則離線時會缺檔案。字體檔會一直留在使用者的瀏覽器，更換內容時要改檔名。
- 介面文字用中文寫，前面加 `t`，並在 `texts.js` 補上英文和日文；清單裡的文字用 `tr()` 顯示。漏翻時 `tests/i18n.test.mjs` 不會通過，網站就不會部署。
- 顏色都用 `style.css` 開頭的變數，新增顏色時深色也要一起設定；字級用 `rem`，才會跟著字體大小變。
- 農曆表到 2050 年，之後要在 `public/js/lunar.js` 補上。
- Open-Meteo 免費版只能非商業使用；網站要收費或放廣告前，要改用付費方案。
- 功能如果會多傳資料或多用第三方服務，`public/js/legal.js` 要一起改。聯絡信箱是同一個檔案的 `CONTACT`。
- `legal.js` 的內容一有變動（改一個字也算），所有人下次打開都要重新同意。改完要更新 `UPDATED` 或 `LICENSES_UPDATED` 日期，並在 `CHANGES` 寫這次改了什麼，會顯示在跳窗最上面；`tests/library.test.mjs` 會提醒。開啟 Google 登入時，政策內容會跟著變，也會重新詢問。
- iOS App 上架填「App 隱私」時，不要直接照抄 ACACIA Everyday 的「不收集資料」：Open-Meteo 會保留含座標的伺服器紀錄 90 天，要先確認怎麼申報。

## 第三方授權

- 卡片字體和表情符號：全部是 SIL Open Font License 1.1，可以商用、可以隨應用程式上架。授權全文在各字體資料夾的 `LICENSE.txt`，要一起保留；字體檔不可以單獨販售。
- 天氣資料：[Open-Meteo](https://open-meteo.com)，CC BY 4.0。
- 完整清單在網站的「設定 → 第三方授權清單」。
