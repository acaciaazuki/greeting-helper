// 台灣農曆（2025–2050 年）。瀏覽器內建的農曆在 2027 年會差一天，所以用寫死的表。
// 這份表用三套獨立的天文計算（台灣時間）逐日核對過，完全一致。
// 每年：[正月初一的國曆日期, 閏幾月（0 表示沒有）, 每個月大小（1 是 30 天、0 是 29 天，閏月排在該月後面）]
const YEARS = {
  2025: ['01-29', 6, '1010010101110'],
  2026: ['02-17', 0, '101001001110'],
  2027: ['02-06', 0, '110100100110'],
  2028: ['01-26', 5, '1110100100110'],
  2029: ['02-13', 0, '110101010011'],
  2030: ['02-03', 0, '010110101010'],
  2031: ['01-23', 3, '0110101101010'],
  2032: ['02-11', 0, '100101101101'],
  2033: ['01-31', 11, '0100101011101'],
  2034: ['02-19', 0, '010010101101'],
  2035: ['02-08', 0, '101001001101'],
  2036: ['01-28', 6, '1101001001011'],
  2037: ['02-15', 0, '110100100101'],
  2038: ['02-04', 0, '110101010010'],
  2039: ['01-24', 5, '1101101010100'],
  2040: ['02-12', 0, '101101011010'],
  2041: ['02-01', 0, '010101101101'],
  2042: ['01-22', 2, '0100101011011'],
  2043: ['02-10', 0, '010010011011'],
  2044: ['01-30', 7, '1010010010111'],
  2045: ['02-17', 0, '101001001011'],
  2046: ['02-06', 0, '101010100101'],
  2047: ['01-26', 5, '1011010100101'],
  2048: ['02-14', 0, '011011010010'],
  2049: ['02-02', 0, '101011011010'],
  2050: ['01-23', 3, '0101010110110'],
};
export const LUNAR_MIN = 2026, LUNAR_MAX = 2050; // 月曆可以選的國曆年份

const ms = (s) => Date.parse(s + 'T00:00:00Z');
const NUM = '一二三四五六七八九十';
const DAY = (d) => (d === 10 ? '初十' : d === 20 ? '二十' : d === 30 ? '三十' : ['初', '十', '廿'][(d / 10) | 0] + NUM[(d % 10) - 1]);
const MONTH = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

// 國曆 'YYYY-MM-DD' → { year, month, leap, day, monthName, dayName, text }；超出範圍回傳 null
export function lunarOf(dateStr) {
  let y = Number(dateStr.slice(0, 4));
  if (!YEARS[y] || ms(dateStr) < ms(`${y}-${YEARS[y][0]}`)) y--;
  if (!YEARS[y]) return null;
  const [start, leapMonth, sizes] = YEARS[y];
  let n = Math.round((ms(dateStr) - ms(`${y}-${start}`)) / 86400000);
  for (let i = 0; i < sizes.length; i++) {
    const len = sizes[i] === '1' ? 30 : 29;
    if (n < len) {
      const leap = leapMonth > 0 && i === leapMonth, month = leapMonth && i >= leapMonth ? i : i + 1;
      const monthName = (leap ? '閏' : '') + MONTH[month - 1], dayName = DAY(n + 1);
      return { year: y, month, leap, day: n + 1, monthName, dayName, text: monthName + dayName };
    }
    n -= len;
  }
  return null;
}

// 農曆年月日（不含閏月）→ 國曆日期
export function solarOf(year, month, day) {
  if (!YEARS[year]) return null;
  const [start, leapMonth, sizes] = YEARS[year];
  let n = day - 1;
  for (let i = 0, last = month - 1 + (leapMonth && month > leapMonth ? 1 : 0); i < last; i++) n += sizes[i] === '1' ? 30 : 29;
  return new Date(ms(`${year}-${start}`) + n * 86400000).toISOString().slice(0, 10);
}
