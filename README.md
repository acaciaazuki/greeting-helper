# 問候小幫手

幫上班族記得逢年過節、節氣和天氣變化時要問候誰，並做出可以直接傳送的問候卡。

網站：<https://greeting-helper.s3311453038.workers.dev>

## 可以做什麼

- **今天要問候誰**：依聯絡人勾選的類別，提醒當天的節日和節氣。
- **天氣提醒**：寒流、下雨、高溫、強風時提醒；也可以自己挑大晴天、陰天等天氣做卡片。
- **月曆**：國曆加台灣農曆（2026–2050 年），點任何一天就能做卡片，或下載行事曆檔（.ics）。
- **萬用卡**：什麼場合都適合，標題可以選「謝謝您」、「加油」等，也可以自己打；生日和恭賀有專屬的問候語和插畫。
- **問候語**：AI 可以每次寫新的；額度用完或沒連上時，改用事先寫好的 366 句。
- **圖片**：AI 可以畫 34 種畫風；沒有 AI 時用內建的 145 張插畫，主角都不重複，可套 10 種畫風。
- **卡片設定**：8 種開源字體、署名、國曆或農曆日期。

## 隱私

- 聯絡人、傳過的紀錄、署名和設定只存在使用者自己的瀏覽器。
- AI 只收到場合、關係、語氣和畫風的選項，不會收到名字、城市或卡片文字。
- 天氣查詢只送出城市的座標；不在內建清單的城市，會先送出城市名稱查座標。
- 完整內容在網站的「設定 → 隱私權政策」，原始文字在 `public/js/legal.js`。

## 檔案

| 位置 | 用途 |
| --- | --- |
| `public/index.html`、`public/css/style.css` | 網頁和樣式（純 HTML、CSS、JavaScript，不用編譯） |
| `public/js/app.js` | 畫面和操作 |
| `public/js/card.js` | 畫出卡片，字由網頁疊上去，不會有錯字 |
| `public/js/scenes.js`、`public/js/styles.js` | 內建插畫、內建畫風 |
| `public/js/library.js`、`public/js/greetings.js` | 事先寫好的問候語、挑選問候語和呼叫 AI |
| `public/js/lunar.js`、`public/js/holidays.js` | 農曆換算、節日和節氣 |
| `public/js/weather.js`、`public/js/ics.js`、`public/js/store.js` | 天氣、行事曆檔、裝置內的儲存 |
| `public/js/fonts.js`、`public/fonts/` | 字體清單、字體檔 |
| `public/js/legal.js` | 隱私權政策和第三方授權清單 |
| `src/worker.js`、`src/shared.js` | Cloudflare 小伺服器：`/api/greeting`、`/api/image`、`/api/health` |
| `wrangler.jsonc` | Cloudflare Workers 設定 |
| `tests/` | 自動檢查 |

## 測試

```sh
node tests/holidays.test.mjs   # 節日和節氣日期
node tests/library.test.mjs    # 問候語是否齊全、插畫主角和畫風有沒有重複
```

## 上線

推送到 `main` 後，Cloudflare 會自動部署。第一次設定的步驟：

1. Cloudflare 後台 → Workers & Pages → 建立應用程式 → 匯入存放庫，選 `greeting-helper`。
2. 建置指令留空，部署指令用 `npx wrangler deploy`。

要換 AI 模型，可以在 Cloudflare 設定環境變數 `TEXT_MODEL`、`IMAGE_MODEL`、`CHECK_MODEL`。免費方案每天有固定的 AI 額度，用完後網站會自動改用內建內容。

## 注意事項

- 農曆表到 2050 年，之後要在 `public/js/lunar.js` 補上。
- Open-Meteo 免費版只能非商業使用；網站要收費或放廣告前，要改用付費方案。
- 功能如果會多傳資料或多用第三方服務，`public/js/legal.js` 要一起改。
- 隱私權政策上的聯絡信箱寫在 `public/js/legal.js` 的 `CONTACT`。

## 第三方授權

- 卡片字體：SIL Open Font License 1.1，授權全文在各字體資料夾的 `LICENSE.txt`。
- 天氣資料：[Open-Meteo](https://open-meteo.com)，CC BY 4.0。
- 完整清單在網站的「設定 → 第三方授權清單」。
