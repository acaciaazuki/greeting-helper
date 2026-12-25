// 每天請 AI 幫忙的次數上限。數字在 wrangler.jsonc 的 vars，改了重新部署就生效。
// 每分鐘的限制擋不住「慢慢用一整天」，所以另外記當天的次數。全站共用同一個計數器，換地點或同時送很多次都算得到。
// 只存「換算過的代碼」和次數，不存 IP；代碼每天換一種算法，隔天全部刪掉。
const DAY = 24 * 3600 * 1000;
// 每次大約用掉的 AI 額度（單位是 Cloudflare 的 neurons，2026 年 12 月實際用量；免費方案一天 10,000）
// text：寫一句；fallback：改用備用模型寫一句；image：畫一張加檢查
const COST = { text: 5, fallback: 170, image: 380 };

// 同一家用戶的 IPv6 會一直換後半段，所以只看前半段（/64），不然換一下就能重新計算
export function visitor(request) {
  const ip = (request.headers.get('cf-connecting-ip') || 'unknown').toLowerCase();
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.split('::').map((s) => (s ? s.split(':') : []));
  const all = tail ? [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail] : head;
  return all.slice(0, 4).map((s) => s.replace(/^0+(?=.)/, '')).join(':');
}

// 用掉一次。回傳 null 代表可以用；'daily' 是這個人今天用完了，'quota' 是全站今天用完了。計數器壞掉時會丟出錯誤，不能當成沒有上限
export async function spend(env, kind, who) {
  const limit = { text: env.DAILY_TEXT, image: env.DAILY_IMAGE }[kind];
  const res = await env.USAGE.get(env.USAGE.idFromName('all')).fetch('https://usage/', {
    method: 'POST', body: JSON.stringify({ kind, who, limit: Number(limit), site: Number(env.DAILY_SITE) }),
  });
  if (!res.ok) throw new Error('usage');
  return (await res.json()).stop;
}

// 計數器（Cloudflare Durable Object）
export class Usage {
  constructor(ctx) { this.store = ctx.storage; this.last = Promise.resolve(); }

  // 一個算完再算下一個，同時送很多次也不會多給
  async fetch(request) {
    const ask = await request.json(), mine = this.last.then(() => this.take(ask));
    this.last = mine.catch(() => {});
    return Response.json({ stop: await mine });
  }

  // 台灣早上 8 點（世界標準時間 0 點）跟 Cloudflare 的額度一起歸零
  async today() {
    const day = Math.floor(Date.now() / DAY), saved = await this.store.get('site');
    if (saved?.day === day) return saved;
    const fresh = { day, used: 0, salt: crypto.randomUUID() };
    await this.store.deleteAll();
    await this.store.put('site', fresh);
    await this.store.setAlarm((day + 1) * DAY + 60000); // 隔天沒有人用也會刪掉
    return fresh;
  }

  async take({ kind, who, limit, site }) {
    const now = await this.today();
    // 備用模型和重畫沒有 who，只算全站
    const key = who && `who:${btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${now.salt} ${who}`)))))}`;
    const mine = (key && await this.store.get(key)) || {};
    if (key && !((mine[kind] || 0) < limit)) return 'daily';
    if (!(now.used + COST[kind] <= site)) return 'quota';
    now.used += COST[kind];
    await this.store.put(key ? { site: now, [key]: { ...mine, [kind]: (mine[kind] || 0) + 1 } } : { site: now });
    return null;
  }

  async alarm() {
    const saved = await this.store.get('site');
    if (saved && saved.day < Math.floor(Date.now() / DAY)) await this.store.deleteAll();
  }
}
