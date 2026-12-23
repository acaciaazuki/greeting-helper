# 給 Claude 的專案規則

- 一律用台灣繁體中文回覆、寫提交說明和文件。
- **每次修改都要在同一個提交裡更新 `README.md`**：對照這次的改動，改掉過時的功能、數字、檔案表和注意事項，並順手整理。README 只寫現在的狀況，不要寫成更新紀錄。
- 功能會多傳資料或多用第三方服務時，同步更新 `public/js/legal.js` 的內容和 `UPDATED` 日期。
- 每張內建插畫的主角只能出現一次；同一個場合裡的畫風不能重複。
- 推送前執行 `node tests/holidays.test.mjs`、`node tests/account.test.mjs` 和 `node tests/library.test.mjs`。
- 推送到 `main` 會直接更新正式網站，要先讓使用者預覽並同意。
- 字體只收可商用的開源字體（OFL 等），並附上授權全文。新增前確認常用繁體字沒有缺字，日文字體通常會缺。
