// Cloudflare Worker：/api/* 由這裡處理，其他路徑交給 public/ 裡的網頁檔案。
import { OCCASIONS, RELATIONS, TONES, STYLES, LANGS, greetingMessages, imagePrompt, json, readBody, extractText } from './shared.js';
import { account } from './account.js';
import { Usage, spend, visitor } from './usage.js';

export { Usage }; // 計數器，Cloudflare 會從這裡找

// 可以在 Cloudflare 的環境變數 TEXT_MODEL、IMAGE_MODEL 換模型，不用改程式
// 問候語用比較省額度的模型；它失敗時才改用備用模型
const TEXT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const TEXT_FALLBACK = '@cf/qwen/qwen3.8-27b';
const IMAGE_MODEL = '@cf/black-forest-labs/flux-1-schnell';

async function greeting(request, env) {
  const body = await readBody(request);
  if (!body || !OCCASIONS[body.occasion] || !RELATIONS.includes(body.relation) || !TONES[body.tone] || (body.lang && !Object.hasOwn(LANGS, body.lang))) {
    return json({ error: '參數不正確' }, 400);
  }
  const messages = greetingMessages(body.occasion, body.relation, body.tone, body.lang);
  try {
    const stop = await spend(env, 'text', visitor(request));
    if (stop) return json({ error: stop }, 429);
    for (const model of [env.TEXT_MODEL || TEXT_MODEL, TEXT_FALLBACK]) {
      const spare = model === TEXT_FALLBACK;
      if (spare && await spend(env, 'fallback')) return json({ error: 'quota' }, 429);
      try {
        // 主要的模型要關掉「先思考」，不然 400 個字的上限會被思考用完、寫不出句子，每次都得改用貴很多的備用模型
        const out = await env.AI.run(model, { messages, temperature: 0.9, ...(spare ? { max_tokens: 1500 } : { max_tokens: 400, chat_template_kwargs: { enable_thinking: false } }) });
        const text = extractText(out);
        if (text) return json({ text });
      } catch (e) {
        if (String(e && e.message || e).includes('4006')) throw e;
      }
    }
    return json({ error: 'AI 沒有回傳內容' }, 502);
  } catch (e) {
    if (String(e && e.message || e).includes('4006')) return json({ error: 'quota' }, 429);
    return json({ error: 'AI 暫時無法使用' }, 502);
  }
}

const CHECK_MODEL = '@cf/mistralai/mistral-small-3.1-24b-instruct';

// 請看得懂圖的 AI 檢查：圖上有沒有字？湯圓類節日有沒有畫成包子、小籠包？東西有沒有畫得奇形怪狀？
// 回傳 'ok' / 'text' / 'buns' / 'weird'；檢查本身失敗時回傳 null（就不擋）
async function checkImage(env, b64, id) {
  const askBuns = id === 'dongzhi' || id === 'yuanxiao';
  const question = 'You are a strict quality checker for greeting card illustrations. Look at this image carefully and reply with exactly one word. '
    + 'Reply TEXT if there is any visible text, letters, numbers, Chinese or Japanese characters, signs, logos or writing anywhere, even small or blurry. '
    + (askBuns ? 'Otherwise reply BUNS if it shows steamed buns, xiaolongbao, dumplings or bamboo steamers instead of small smooth round rice balls. ' : '')
    + 'Otherwise reply WEIRD if anything looks deformed, distorted, melted, malformed, oddly shaped, fused together, or physically impossible, '
    + 'such as misshapen food, warped bowls or spoons, extra or broken limbs, or unnatural blobs. '
    + 'Otherwise reply OK only if everything looks natural, well-formed and pleasant.';
  try {
    const out = await env.AI.run(env.CHECK_MODEL || CHECK_MODEL, {
      messages: [{ role: 'user', content: [
        { type: 'text', text: question },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${b64}` } },
      ] }],
      max_tokens: 10,
      temperature: 0,
    });
    const t = String((out && (out.response || (out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content))) || '').toUpperCase();
    if (t.includes('TEXT')) return 'text';
    if (t.includes('BUNS')) return 'buns';
    if (t.includes('WEIRD')) return 'weird';
    if (t.includes('OK')) return 'ok';
    return null;
  } catch {
    return null;
  }
}

async function image(request, env) {
  const body = await readBody(request);
  if (!body || !OCCASIONS[body.occasion]) return json({ error: '參數不正確' }, 400);
  // 畫風只接受清單裡的值，或 random（隨機）
  const style = STYLES[body.style] || body.style === 'random' ? body.style : 'watercolor';
  const log = [];
  let last = null;
  try {
    // 最多畫 2 次（省額度）：檢查到有字、畫錯東西或奇形怪狀就重畫（步數 8 是這個模型的上限，畫得比較細）
    for (let i = 0; i < 2; i++) {
      const stop = await spend(env, 'image', i ? null : visitor(request)); // 重畫只算全站的，不算這個人的次數
      if (stop && !i) return json({ error: stop }, 429);
      if (stop) break;
      const out = await env.AI.run(env.IMAGE_MODEL || IMAGE_MODEL, { prompt: imagePrompt(body.occasion, style), steps: 8 });
      if (!out || !out.image) { log.push('no-image'); continue; }
      last = out.image;
      const verdict = await checkImage(env, out.image, body.occasion);
      log.push(verdict || 'unchecked');
      if (verdict === 'ok' || verdict === null) break;
    }
    if (!last) return json({ error: 'AI 沒有回傳圖片', attempts: log }, 502);
    const bytes = Uint8Array.from(atob(last), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store', 'x-check': log.join(',') } });
  } catch (e) {
    const detail = String(e && e.message || e).slice(0, 300);
    if (detail.includes('4006')) return json({ error: 'quota', detail }, 429);
    return json({ error: 'AI 暫時無法使用', detail, attempts: log }, 502);
  }
}

// AI 額度大家共用，所以先擋掉兩種用法：不是從這個網站送來的、同一個 IP 一分鐘內要太多次的。
// 次數由 Cloudflare 暫時計算（wrangler.jsonc 的 ratelimits），這裡不保存 IP。回傳 null 代表可以用
// 每天的上限在 usage.js，真的要叫 AI 之前才算
async function blocked(request, env, limiter) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: '請從網站使用' }, 403);
  if (!limiter) return null;
  const { success } = await limiter.limit({ key: visitor(request) });
  return success ? null : json({ error: 'busy' }, 429);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) {
      if (pathname === '/api/health' && request.method === 'GET') return json({ ai: Boolean(env.AI) });
      if (pathname === '/api/me' || pathname === '/api/data' || pathname.startsWith('/api/auth/')) return account(request, env, pathname);
      if (!env.AI) return json({ error: 'AI 未設定' }, 503);
      if (request.method === 'POST' && pathname === '/api/greeting') return await blocked(request, env, env.TEXT_LIMIT) || greeting(request, env);
      if (request.method === 'POST' && pathname === '/api/image') return await blocked(request, env, env.IMAGE_LIMIT) || image(request, env);
      return json({ error: '找不到' }, 404);
    }
    return env.ASSETS.fetch(request);
  },
};
