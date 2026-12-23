// Cloudflare Worker：/api/* 由這裡處理，其他路徑交給 public/ 裡的網頁檔案。
import { OCCASIONS, RELATIONS, TONES, STYLES, LANGS, greetingMessages, imagePrompt, json, readBody, extractText } from './shared.js';
import { account } from './account.js';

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
    for (const model of [env.TEXT_MODEL || TEXT_MODEL, TEXT_FALLBACK]) {
      try {
        const out = await env.AI.run(model, { messages, max_tokens: model === TEXT_FALLBACK ? 1500 : 400, temperature: 0.9 });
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
async function checkImage(env, b64, id, describe = false) {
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
        { type: 'text', text: describe ? 'Describe this image in one short sentence, then on a new line answer: ' + question : question },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${b64}` } },
      ] }],
      max_tokens: describe ? 80 : 10,
      temperature: 0,
    });
    const raw = String((out && (out.response || (out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content))) || '');
    if (describe) return raw.slice(0, 300) || 'EMPTY';
    const t = String((out && (out.response || (out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content))) || '').toUpperCase();
    if (t.includes('TEXT')) return 'text';
    if (t.includes('BUNS')) return 'buns';
    if (t.includes('WEIRD')) return 'weird';
    if (t.includes('OK')) return 'ok';
    return null;
  } catch (e) {
    return describe ? `ERROR ${String(e && e.message || e).slice(0, 200)}` : null;
  }
}

async function image(request, env) {
  // POST {occasion, style} 或 GET ?occasion=…&style=…（方便直接在瀏覽器檢查；加 &debug=1 只看檢查結果）
  const q = new URL(request.url).searchParams;
  const body = request.method === 'GET' ? { occasion: q.get('occasion'), style: q.get('style') } : await readBody(request);
  if (!body || !OCCASIONS[body.occasion]) return json({ error: '參數不正確' }, 400);
  // 畫風只接受清單裡的值，或 random（隨機）
  const style = STYLES[body.style] || body.style === 'random' ? body.style : 'watercolor';
  const debug = request.method === 'GET' && q.get('debug') === '1';
  const log = [];
  let last = null;
  try {
    // 最多畫 2 次（省額度）：檢查到有字、畫錯東西或奇形怪狀就重畫（步數 8 是這個模型的上限，畫得比較細）
    for (let i = 0; i < 2; i++) {
      const out = await env.AI.run(env.IMAGE_MODEL || IMAGE_MODEL, { prompt: imagePrompt(body.occasion, style), steps: 8 });
      if (!out || !out.image) { log.push('no-image'); continue; }
      last = out.image;
      if (q.get('debug') === '2') return json({ describe: await checkImage(env, out.image, body.occasion, true) });
      const verdict = await checkImage(env, out.image, body.occasion);
      log.push(verdict || 'unchecked');
      if (verdict === 'ok' || verdict === null) break;
    }
    if (debug) return json({ attempts: log });
    if (!last) return json({ error: 'AI 沒有回傳圖片', attempts: log }, 502);
    const bytes = Uint8Array.from(atob(last), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store', 'x-check': log.join(',') } });
  } catch (e) {
    const detail = String(e && e.message || e).slice(0, 300);
    if (detail.includes('4006')) return json({ error: 'quota', detail }, 429);
    return json({ error: 'AI 暫時無法使用', detail, attempts: log }, 502);
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) {
      if (pathname === '/api/health' && request.method === 'GET') return json({ ai: Boolean(env.AI) });
      if (pathname === '/api/me' || pathname === '/api/data' || pathname.startsWith('/api/auth/')) return account(request, env, pathname);
      if (!env.AI) return json({ error: 'AI 未設定' }, 503);
      if (pathname === '/api/greeting' && request.method === 'POST') return greeting(request, env);
      if (pathname === '/api/image' && (request.method === 'POST' || request.method === 'GET')) return image(request, env);
      return json({ error: '找不到' }, 404);
    }
    return env.ASSETS.fetch(request);
  },
};
