// iOS App（Capacitor）的儲存：聯絡人、紀錄和設定存成 App 的檔案 Library/greeting-helper/state.json。
// 不用 WebView 的 localStorage，因為手機空間不足時系統可能會清掉；Library 會跟著 iPhone 的 iCloud 備份。
// 網頁不用編譯，所以直接使用 Capacitor 放在 window 上的外掛。
export const isNative = () => Boolean(globalThis.Capacitor?.isNativePlatform?.());

const DIR = 'greeting-helper', FILE = 'state.json', TMP = `${FILE}.tmp`;
const parses = (t) => { try { const d = JSON.parse(t); return Boolean(d) && typeof d === 'object'; } catch { return false; } };

// fs：Capacitor 的 Filesystem 外掛（測試時換成假的）
export function fileStore(fs = globalThis.Capacitor?.Plugins?.Filesystem, now = Date.now) {
  const at = (name) => ({ path: `${DIR}/${name}`, directory: 'LIBRARY' });
  const move = (from, to) => fs.rename({ from: `${DIR}/${from}`, to: `${DIR}/${to}`, directory: 'LIBRARY', toDirectory: 'LIBRARY' });
  const text = async (name) => (await fs.readFile({ ...at(name), encoding: 'utf8' })).data;
  let queue = Promise.resolve(); // 依序寫入，連續存檔時不會互相搶同一個暫存檔
  const inOrder = (job) => { const run = queue.then(job); queue = run.catch(() => {}); return run; };

  // 先寫暫存檔再改名，寫到一半當機也不會留下半個檔案
  async function put(value) {
    await fs.writeFile({ ...at(TMP), data: value, encoding: 'utf8', recursive: true });
    try { await move(TMP, FILE); } catch { // 有些情況不能直接蓋過舊檔
      await fs.deleteFile(at(FILE)).catch(() => {});
      await move(TMP, FILE);
    }
  }
  return {
    // 回傳檔案內容，沒有存過就回傳 null。檔案在但讀不到時會丟出錯誤，不能當成「沒有資料」，不然下次存檔會蓋掉原本的
    read: () => inOrder(async () => {
      await fs.mkdir({ ...at(''), path: DIR, recursive: true }).catch(() => {}); // 已經有資料夾也會失敗，不用理會
      const names = (await fs.readdir({ path: DIR, directory: 'LIBRARY' })).files.map((f) => f.name);
      if (names.includes(FILE)) {
        const t = await text(FILE);
        if (parses(t)) return t;
        await move(FILE, `${FILE}.corrupt-${now()}`); // 壞掉的檔案留著備查，不刪除
      }
      if (!names.includes(TMP)) return null;
      const t = await text(TMP); // 上次存到一半：從暫存檔救回來
      if (!parses(t)) return null;
      await put(t);
      return t;
    }),
    write: (value) => inOrder(() => put(value)),
  };
}
