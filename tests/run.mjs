// 跑完全部檢查；有一項沒過就以失敗結束，Cloudflare 會停止部署
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const failed = fs.readdirSync(new URL('.', import.meta.url)).filter((f) => f.endsWith('.test.mjs'))
  .filter((f) => spawnSync(process.execPath, [fileURLToPath(new URL(f, import.meta.url))], { stdio: 'inherit' }).status !== 0);
if (failed.length) { console.error(`沒有通過：${failed.join('、')}`); process.exit(1); }
console.log('全部檢查通過');
