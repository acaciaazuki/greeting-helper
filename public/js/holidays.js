// 節日與節氣資料：全部在裝置上計算，不需要連網。
// 日期一律用台灣時間的 'YYYY-MM-DD' 字串。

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

// ---------- 農曆節日（寫死的表；瀏覽器內建的農曆在 2027 春節會差一天，所以不用它）----------
// 每年：除夕、春節、元宵、端午、七夕、中秋、重陽。2026、2027 對照過公告，2028、2029 和瀏覽器內建農曆一致。
// 2030 年以後要再補上。
const LUNAR = {
  2026: { chuxi: '02-16', chunjie: '02-17', yuanxiao: '03-03', duanwu: '06-19', qixi: '08-19', zhongqiu: '09-25', chongyang: '10-18' },
  2027: { chuxi: '02-05', chunjie: '02-06', yuanxiao: '02-20', duanwu: '06-09', qixi: '08-08', zhongqiu: '09-15', chongyang: '10-08' },
  2028: { chuxi: '01-25', chunjie: '01-26', yuanxiao: '02-09', duanwu: '05-28', qixi: '08-26', zhongqiu: '10-03', chongyang: '10-26' },
  2029: { chuxi: '02-12', chunjie: '02-13', yuanxiao: '02-27', duanwu: '06-16', qixi: '08-16', zhongqiu: '09-22', chongyang: '10-16' },
};
export const LUNAR_YEARS = Object.keys(LUNAR).map(Number);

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

// 回傳某年某節氣在台灣的日期
export function solarTermDate(year, longitude) {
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

export function occasionsOfYear(year) {
  const list = [];
  const add = (id, name, date, group, wish) => list.push({ id, name, date, group, wish, kind: 'holiday' });
  add('newyear', '元旦', `${year}-01-01`, 'major', '新年快樂');
  add('valentine', '情人節', `${year}-02-14`, 'other', '情人節快樂');
  add('labor', '勞動節', `${year}-05-01`, 'other', '勞動節快樂');
  add('mother', '母親節', nthSunday(year, 5, 2), 'major', '母親節快樂');
  add('father', '父親節', `${year}-08-08`, 'major', '父親節快樂');
  add('teacher', '教師節', `${year}-09-28`, 'other', '教師節快樂');
  add('christmas', '聖誕節', `${year}-12-25`, 'major', '聖誕快樂');
  const L = LUNAR[year];
  if (L) {
    add('chuxi', '除夕', `${year}-${L.chuxi}`, 'major', '除夕快樂');
    add('chunjie', '春節', `${year}-${L.chunjie}`, 'major', '新春快樂');
    add('yuanxiao', '元宵節', `${year}-${L.yuanxiao}`, 'major', '元宵節快樂');
    add('duanwu', '端午節', `${year}-${L.duanwu}`, 'major', '端午節安康');
    add('qixi', '七夕', `${year}-${L.qixi}`, 'other', '七夕快樂');
    add('zhongqiu', '中秋節', `${year}-${L.zhongqiu}`, 'major', '中秋節快樂');
    add('chongyang', '重陽節', `${year}-${L.chongyang}`, 'other', '重陽節安康');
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

export function hasLunarData(year) { return Boolean(LUNAR[year]); }
