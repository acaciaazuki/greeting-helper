// Cloudflare Worker：/api/* 由這裡處理，其他路徑交給 public/ 裡的網頁檔案。
import { OCCASIONS, RELATIONS, TONES, STYLES, greetingMessages, imagePrompt, json, readBody, extractText } from './shared.js';

// 可以在 Cloudflare 的環境變數 TEXT_MODEL、IMAGE_MODEL 換模型，不用改程式
const TEXT_MODEL = '@cf/qwen/qwen3.8-27b';
const IMAGE_MODEL = '@cf/black-forest-labs/flux-1-schnell';

async function greeting(request, env) {
  const body = await readBody(request);
  if (!body || !OCCASIONS[body.occasion] || !RELATIONS.includes(body.relation) || !TONES[body.tone]) {
    return json({ error: '參數不正確' }, 400);
  }
  try {
    const out = await env.AI.run(env.TEXT_MODEL || TEXT_MODEL, {
      messages: greetingMessages(body.occasion, body.relation, body.tone),
      max_tokens: 1500,
      temperature: 0.9,
    });
    const text = extractText(out);
    return text ? json({ text }) : json({ error: 'AI 沒有回傳內容' }, 502);
  } catch {
    return json({ error: 'AI 暫時無法使用' }, 502);
  }
}

async function image(request, env) {
  // POST {occasion} 或 GET ?occasion=…（方便直接在瀏覽器檢查）
  const q = new URL(request.url).searchParams;
  const body = request.method === 'GET' ? { occasion: q.get('occasion'), style: q.get('style') } : await readBody(request);
  if (!body || !OCCASIONS[body.occasion]) return json({ error: '參數不正確' }, 400);
  // 畫風只接受清單裡的值，或 random（隨機）
  const style = STYLES[body.style] || body.style === 'random' ? body.style : 'watercolor';
  try {
    const out = await env.AI.run(env.IMAGE_MODEL || IMAGE_MODEL, {
      prompt: imagePrompt(body.occasion, style),
      steps: 4,
    });
    if (!out || !out.image) return json({ error: 'AI 沒有回傳圖片', got: out ? Object.keys(out) : null }, 502);
    const bytes = Uint8Array.from(atob(out.image), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store' } });
  } catch (e) {
    return json({ error: 'AI 暫時無法使用', detail: String(e && e.message || e).slice(0, 300) }, 502);
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) {
      if (pathname === '/api/health' && request.method === 'GET') return json({ ai: Boolean(env.AI) });
      if (!env.AI) return json({ error: 'AI 未設定' }, 503);
      if (pathname === '/api/greeting' && request.method === 'POST') return greeting(request, env);
      if (pathname === '/api/image' && (request.method === 'POST' || request.method === 'GET')) return image(request, env);
      return json({ error: '找不到' }, 404);
    }
    return env.ASSETS.fetch(request);
  },
};
