// 把每個程式和樣式檔的指紋寫進 public/index.html。改過 public/js 或 public/css 之後執行一次
import fs from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../public/', import.meta.url), page = new URL('index.html', root);
const LINE = /(const FILES = ).*?;/;
export function stamped() {
  const files = ['css', 'js'].flatMap((d) => fs.readdirSync(new URL(d, root)).sort().map((f) => `${d}/${f}`));
  const list = Object.fromEntries(files.map((f) => [f, createHash('sha256').update(fs.readFileSync(new URL(f, root))).digest('hex').slice(0, 10)]));
  const now = fs.readFileSync(page, 'utf8');
  if (!LINE.test(now)) throw new Error('index.html 找不到 FILES');
  return { now, next: now.replace(LINE, (_, a) => `${a}${JSON.stringify(list)};`) };
}
if (process.argv[1] === new URL(import.meta.url).pathname) { fs.writeFileSync(page, stamped().next); console.log('已更新 index.html 的檔案指紋'); }
