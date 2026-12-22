import { solarTermDate, TERMS, occasionsOn, upcoming, occasionsOfYear, LUNAR_YEARS } from '../public/js/holidays.js';
import assert from 'node:assert/strict';
// 中央氣象署 2027 年曆書的節氣日期（台灣時間）
const cwa2027 = { 小寒:'01-05',大寒:'01-20',立春:'02-04',雨水:'02-19',驚蟄:'03-06',春分:'03-21',清明:'04-05',穀雨:'04-20',立夏:'05-06',小滿:'05-21',芒種:'06-06',夏至:'06-21',小暑:'07-07',大暑:'07-23',立秋:'08-08',處暑:'08-23',白露:'09-08',秋分:'09-23',寒露:'10-08',霜降:'10-23',立冬:'11-07',小雪:'11-22',大雪:'12-07',冬至:'12-22' };
let bad = 0;
for (const [, name, lon] of TERMS) {
  const got = solarTermDate(2027, lon);
  if (got !== '2027-' + cwa2027[name]) { bad++; console.log('節氣不符', name, got, cwa2027[name]); }
}
assert.equal(solarTermDate(2028, 285), '2028-01-06');
assert.equal(solarTermDate(2028, 300), '2028-01-20');
assert.equal(solarTermDate(2026, 270), '2026-12-22');
assert.equal(solarTermDate(2026, 255), '2026-12-07');
assert.equal(bad, 0);
// 農曆表和瀏覽器內建農曆比對（只提示，不當作失敗：內建農曆 2027 春節已知會差一天）
const f = new Intl.DateTimeFormat('zh-TW-u-ca-chinese', { month: 'numeric', day: 'numeric', timeZone: 'Asia/Taipei' });
const want = { chunjie: '1/1', yuanxiao: '1/15', duanwu: '5/5', qixi: '7/7', zhongqiu: '8/15', chongyang: '9/9' };
for (const y of LUNAR_YEARS) for (const o of occasionsOfYear(y)) {
  if (!want[o.id]) continue;
  const s = f.format(new Date(o.date + 'T12:00:00+08:00'));
  if (s !== want[o.id]) console.log('農曆提示', y, o.name, o.date, '內建農曆=', s);
}
assert.deepEqual(occasionsOn('2026-12-22').map(o => o.name), ['冬至']);
assert.deepEqual(occasionsOn('2027-02-06').map(o => o.name), ['春節']);
assert.equal(occasionsOn('2027-05-09')[0].name, '母親節');
console.log('upcoming', upcoming('2026-12-22', 45).map(o => o.date + o.name).join(' '));
console.log('節日測試通過');
