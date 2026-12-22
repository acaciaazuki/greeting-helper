# 問候小幫手

幫上班族記得逢年過節、節氣和天氣變化時要問候誰，並產生問候語和莫蘭迪色系的問候卡圖片。

## 隱私
- 聯絡人、傳過的紀錄只存在使用者自己的瀏覽器（localStorage），AI 畫過的圖存在 IndexedDB，同一個節日重複使用。
- 天氣只把城市位置送給 Open-Meteo（免費、不用金鑰）。
- AI 只收到「場合代號、關係、語氣」三個固定選項，名字由網頁自己加上。
- AI 只畫背景，中文字由網頁疊上去（AI 畫中文常會錯字）。

## 檔案
- `public/`：網頁（純 HTML、CSS、JavaScript，不用編譯）
- `src/worker.js`：放在 Cloudflare 的小伺服器（/api/greeting 寫問候語、/api/image 畫背景、/api/health 檢查 AI 是否接上）
- `wrangler.jsonc`：Cloudflare Workers 設定，已經接上 Workers AI（名稱 `AI`）
- `tests/`：節日日期測試，執行 `node tests/holidays.test.mjs`

## 上線步驟（Cloudflare Workers）
1. Cloudflare 後台 → Workers & Pages → 建立應用程式（Create application）。
2. 選「匯入存放庫」（Import a repository），連接 GitHub，選 `greeting-helper`。
3. 建置指令留空，部署指令用預設的 `npx wrangler deploy`，按部署。
4. 部署完成後會得到一個 workers.dev 的網址。之後每次推到 main，Cloudflare 都會自動重新部署。

Cloudflare 免費方案每天有固定的 AI 額度，用完只會當天停用，不會收費。

## 之後要補的
- 農曆節日表目前到 2029 年（`public/js/holidays.js`），2030 年以後要再補。
- 要換 AI 模型，可在 Cloudflare 設定環境變數 `TEXT_MODEL`、`IMAGE_MODEL`。
