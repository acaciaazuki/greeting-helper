# 問候小幫手

幫上班族記得逢年過節、節氣和天氣變化時要問候誰，並產生問候語和莫蘭迪色系的問候卡圖片。

## 隱私
- 聯絡人、傳過的紀錄只存在使用者自己的瀏覽器（localStorage），AI 畫過的圖存在 IndexedDB，同一個節日重複使用。
- 天氣只把城市位置送給 Open-Meteo（免費、不用金鑰）。
- AI 只收到「場合代號、關係、語氣」三個固定選項，名字由網頁自己加上。
- AI 只畫背景，中文字由網頁疊上去（AI 畫中文常會錯字）。

## 檔案
- `public/`：網頁（純 HTML、CSS、JavaScript，不用編譯）
- `functions/api/`：放在 Cloudflare 的小伺服器（greeting 寫問候語、image 畫背景、health 檢查 AI 是否接上）
- `wrangler.toml`：Cloudflare 設定，已經接上 Workers AI（名稱 `AI`）
- `tests/`：節日日期測試，執行 `node tests/holidays.test.mjs`

## 上線步驟（Cloudflare Pages）
1. 在 GitHub 開一個空的專案，把這些檔案放上去。
2. Cloudflare 後台 → Workers & Pages → 建立 → Pages → 連接 Git → 選這個專案。
3. 框架選「None」，建置指令留空，輸出目錄填 `public`，按儲存並部署。
4. 如果網站打開後設定頁顯示「AI 還沒連上」：到這個 Pages 專案的設定 → 繫結（Bindings）→ 新增 Workers AI，名稱填 `AI`，再重新部署一次。

Cloudflare 免費方案每天有固定的 AI 額度，用完只會當天停用，不會收費。

## 之後要補的
- 農曆節日表目前到 2029 年（`public/js/holidays.js`），2030 年以後要再補。
- 要換 AI 模型，可在 Cloudflare 設定環境變數 `TEXT_MODEL`、`IMAGE_MODEL`。
