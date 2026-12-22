import { OCCASIONS, imagePrompt, json, readBody } from '../_shared.js';

const DEFAULT_MODEL = '@cf/black-forest-labs/flux-1-schnell';

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json({ error: 'AI 未設定' }, 503);
  const body = await readBody(request);
  if (!body || !OCCASIONS[body.occasion]) return json({ error: '參數不正確' }, 400);
  try {
    const out = await env.AI.run(env.IMAGE_MODEL || DEFAULT_MODEL, {
      prompt: imagePrompt(body.occasion),
      steps: 4,
      seed: Math.floor(Math.random() * 1e9),
    });
    if (!out || !out.image) return json({ error: 'AI 沒有回傳圖片' }, 502);
    const bytes = Uint8Array.from(atob(out.image), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store' } });
  } catch (e) {
    return json({ error: 'AI 暫時無法使用' }, 502);
  }
}
