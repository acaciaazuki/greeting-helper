// 節日與節氣資料：全部在裝置上計算，不需要連網。
// 日期一律用台灣時間的 'YYYY-MM-DD' 字串。

import { LUNAR_MIN, LUNAR_MAX, solarOf } from './lunar.js';

const TZ = 'Asia/Taipei';

export function todayStr(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00+08:00');
  d.setUTCDate(d.getUTCDate() + n);
  return todayStr(d);
}

export function weekday(dateStr) {
  return new Date(dateStr + 'T12:00:00+08:00').getUTCDay();
}

// ---------- 農曆節日：由 lunar.js 的農曆表換算 ----------
const LUNAR_DAYS = { chunjie: [1, 1], yuanxiao: [1, 15], duanwu: [5, 5], qixi: [7, 7], zhongqiu: [8, 15], chongyang: [9, 9] };
function lunarHolidays(year) {
  if (!hasLunarData(year)) return null;
  const L = Object.fromEntries(Object.entries(LUNAR_DAYS).map(([id, [m, d]]) => [id, solarOf(year, m, d)]));
  L.chuxi = addDays(L.chunjie, -1); // 除夕是春節的前一天
  return L;
}
export const LUNAR_YEARS = Array.from({ length: LUNAR_MAX - LUNAR_MIN + 1 }, (_, i) => LUNAR_MIN + i);

// ---------- 節氣：用太陽黃經計算（Meeus 低精度公式），誤差約十幾分鐘 ----------
export const TERMS = [
  ['xiaohan', '小寒', 285], ['dahan', '大寒', 300], ['lichun', '立春', 315], ['yushui', '雨水', 330],
  ['jingzhe', '驚蟄', 345], ['chunfen', '春分', 0], ['qingming', '清明', 15], ['guyu', '穀雨', 30],
  ['lixia', '立夏', 45], ['xiaoman', '小滿', 60], ['mangzhong', '芒種', 75], ['xiazhi', '夏至', 90],
  ['xiaoshu', '小暑', 105], ['dashu', '大暑', 120], ['liqiu', '立秋', 135], ['chushu', '處暑', 150],
  ['bailu', '白露', 165], ['qiufen', '秋分', 180], ['hanlu', '寒露', 195], ['shuangjiang', '霜降', 210],
  ['lidong', '立冬', 225], ['xiaoxue', '小雪', 240], ['daxue', '大雪', 255], ['dongzhi', '冬至', 270],
];

const rad = (d) => (d * Math.PI) / 180;
const norm = (d) => ((d % 360) + 360) % 360;

function sunLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(rad(M))
    + (0.019993 - 0.000101 * T) * Math.sin(rad(2 * M)) + 0.000289 * Math.sin(rad(3 * M));
  const omega = 125.04 - 1934.136 * T;
  return norm(L0 + C - 0.00569 - 0.00478 * Math.sin(rad(omega)));
}

const jdFromDate = (d) => d.getTime() / 86400000 + 2440587.5;
const dateFromJd = (jd) => new Date((jd - 2440587.5) * 86400000);

// 這兩個節氣剛好落在半夜 0 點過後 3 分鐘，低精度公式會算成前一天，用精密星曆核對後直接寫定
const TERM_FIX = { '2045-105': '2045-07-07', '2047-345': '2047-03-06' };

// 回傳某年某節氣在台灣的日期
export function solarTermDate(year, longitude) {
  if (TERM_FIX[`${year}-${longitude}`]) return TERM_FIX[`${year}-${longitude}`];
  // 先猜：春分約 3/20，往後每 15 度約 15.2 天
  let offset = norm(longitude - 0) / 360 * 365.2422;
  let jd = jdFromDate(new Date(Date.UTC(year, 2, 20))) + offset;
  if (longitude >= 285) jd -= 365.2422; // 小寒、大寒在年初
  for (let i = 0; i < 20; i++) {
    let diff = norm(longitude - sunLongitude(jd));
    if (diff > 180) diff -= 360;
    jd += diff / 360 * 365.2422;
    if (Math.abs(diff) < 1e-6) break;
  }
  // 公式算的是地球時，比世界時快約 70 秒，影響不大
  return todayStr(dateFromJd(jd - 70 / 86400));
}

// ---------- 每年的場合清單 ----------
// group：major 大節日、term 節氣、other 其他
function nthSunday(year, month, n) {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const day = 1 + ((7 - first) % 7) + (n - 1) * 7;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const yearCache = new Map(); // 月曆會一直查，同一年只算一次
export function occasionsOfYear(year) {
  if (!yearCache.has(year)) yearCache.set(year, buildYear(year));
  return yearCache.get(year);
}

function buildYear(year) {
  const list = [];
  const add = (id, name, date, group, wish) => list.push({ id, name, date, group, wish, kind: 'holiday' });
  add('newyear', '元旦', `${year}-01-01`, 'major', '新年快樂');
  add('valentine', '情人節', `${year}-02-14`, 'other', '情人節快樂');
  add('labor', '勞動節', `${year}-05-01`, 'other', '勞動節快樂');
  add('mother', '母親節', nthSunday(year, 5, 2), 'major', '母親節快樂');
  add('father', '父親節', `${year}-08-08`, 'major', '父親節快樂');
  add('teacher', '教師節', `${year}-09-28`, 'other', '教師節快樂');
  add('christmas', '聖誕節', `${year}-12-25`, 'major', '聖誕快樂');
  const L = lunarHolidays(year);
  if (L) {
    add('chuxi', '除夕', L.chuxi, 'major', '除夕快樂');
    add('chunjie', '春節', L.chunjie, 'major', '新春快樂');
    add('yuanxiao', '元宵節', L.yuanxiao, 'major', '元宵節快樂');
    add('duanwu', '端午節', L.duanwu, 'major', '端午節安康');
    add('qixi', '七夕', L.qixi, 'other', '七夕快樂');
    add('zhongqiu', '中秋節', L.zhongqiu, 'major', '中秋節快樂');
    add('chongyang', '重陽節', L.chongyang, 'other', '重陽節安康');
  }
  for (const [id, name, lon] of TERMS) {
    const date = solarTermDate(year, lon);
    // 冬至和清明大家也會當節日問候
    const group = id === 'dongzhi' ? 'major' : 'term';
    const wish = id === 'dongzhi' ? '冬至快樂' : id === 'qingming' ? '清明安康' : `${name}安康`;
    list.push({ id, name, date, group, wish, kind: 'term' });
  }
  return list.sort((a, b) => a.date.localeCompare(b.date));
}

export function occasionsOn(dateStr) {
  return occasionsOfYear(Number(dateStr.slice(0, 4))).filter((o) => o.date === dateStr);
}

export function upcoming(fromStr, days = 30) {
  const end = addDays(fromStr, days);
  const y = Number(fromStr.slice(0, 4));
  return [...occasionsOfYear(y), ...occasionsOfYear(y + 1)]
    .filter((o) => o.date > fromStr && o.date <= end);
}

export function hasLunarData(year) { return year >= LUNAR_MIN && year <= LUNAR_MAX; }
