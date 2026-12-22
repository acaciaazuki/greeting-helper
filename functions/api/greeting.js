import { OCCASIONS, RELATIONS, TONES, greetingMessages, json, readBody, extractText } from '../_shared.js';

// 可以在 Cloudflare 的環境變數 TEXT_MODEL 換模型，不用改程式
const DEFAULT_MODEL = '@cf/qwen/qwen3.8-27b';

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json({ error: 'AI 未設定' }, 503);
  const body = await readBody(request);
  if (!body || !OCCASIONS[body.occasion] || !RELATIONS.includes(body.relation) || !TONES[body.tone]) {
    return json({ error: '參數不正確' }, 400);
  }
  try {
    const out = await env.AI.run(env.TEXT_MODEL || DEFAULT_MODEL, {
      messages: greetingMessages(body.occasion, body.relation, body.tone),
      max_tokens: 800,
      temperature: 0.9,
    });
    const text = extractText(out);
    if (!text) return json({ error: 'AI 沒有回傳內容' }, 502);
    return json({ text });
  } catch (e) {
    return json({ error: 'AI 暫時無法使用' }, 502);
  }
}
