// 天氣：只把「城市位置」送去 Open-Meteo（免費、不用金鑰），不送任何聯絡人資料。
import { WEATHER_OCCASIONS } from './greetings.js';

// 台灣縣市先內建座標，常用城市不用另外查地名
const TW = {
  台北: [25.04, 121.56], 新北: [25.01, 121.46], 基隆: [25.13, 121.74], 桃園: [24.99, 121.30],
  新竹: [24.80, 120.97], 苗栗: [24.56, 120.82], 台中: [24.15, 120.67], 彰化: [24.08, 120.54],
  南投: [23.91, 120.68], 雲林: [23.71, 120.43], 嘉義: [23.48, 120.45], 台南: [22.99, 120.21],
  高雄: [22.63, 120.30], 屏東: [22.67, 120.49], 宜蘭: [24.76, 121.75], 花蓮: [23.99, 121.60],
  台東: [22.76, 121.14], 澎湖: [23.57, 119.58], 金門: [24.43, 118.32], 馬祖: [26.16, 119.95],
  連江: [26.16, 119.95],
};

export function normalizeCity(city) {
  return (city || '').trim().replace(/臺/g, '台').replace(/(市|縣)$/, '');
}

const cache = new Map();

async function locate(city) {
  const key = normalizeCity(city);
  if (!key) return null;
  if (TW[key]) return { name: key, lat: TW[key][0], lon: TW[key][1] };
  const url = `https://geocoding-api.open-meteo.com/v1/search?count=1&language=zh&name=${encodeURIComponent(key)}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const r = data.results && data.results[0];
  return r ? { name: key, lat: r.latitude, lon: r.longitude } : null;
}

// 回傳 { city, today:{min,max,rain}, yesterday:{min}, alerts:[occasion…] }
export async function cityWeather(city) {
  const key = normalizeCity(city);
  if (cache.has(key)) return cache.get(key);
  const job = (async () => {
    const loc = await locate(key);
    if (!loc) return null;
    const url = 'https://api.open-meteo.com/v1/forecast?daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_gusts_10m_max'
      + `&past_days=1&forecast_days=2&timezone=Asia%2FTaipei&latitude=${loc.lat}&longitude=${loc.lon}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const d = (await res.json()).daily;
    // 第 0 天是昨天，第 1 天是今天
    const today = { min: d.temperature_2m_min[1], max: d.temperature_2m_max[1], rain: d.precipitation_probability_max[1], gust: d.wind_gusts_10m_max[1] };
    const yesterday = { min: d.temperature_2m_min[0] };
    return { city: key, today, yesterday, alerts: weatherAlerts(today, yesterday) };
  })();
  cache.set(key, job);
  job.then((w) => { if (!w) cache.delete(key); }, () => cache.delete(key)); // 查不到就不要記住，連上網路後可以再查
  return job;
}

// 什麼情況要提醒：可以依需要調整
export function weatherAlerts(today, yesterday) {
  const alerts = [];
  const drop = yesterday && yesterday.min != null ? yesterday.min - today.min : 0;
  if (today.min <= 12 || (drop >= 5 && today.min <= 17)) alerts.push(WEATHER_OCCASIONS.cold);
  if (today.rain >= 60) alerts.push(WEATHER_OCCASIONS.rain);
  if (today.max >= 34) alerts.push(WEATHER_OCCASIONS.hot);
  if (today.gust >= 50) alerts.push(WEATHER_OCCASIONS.windy); // 陣風時速 50 公里以上（約 7 級）
  return alerts;
}
