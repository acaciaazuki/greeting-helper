// 內建插畫的畫風：把畫好的場景用不同手法重新處理，全部在裝置上算，不花 AI 額度。
export const ART_STYLES = [
  ['flat', '平塗插畫'], ['watercolor', '水彩'], ['paper', '紙雕'], ['crayon', '粉彩蠟筆'], ['line', '淡彩線稿'],
  ['oil', '油畫'], ['ink', '水墨'], ['riso', '網點印刷'], ['pixel', '像素'], ['knit', '毛線編織'],
];

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// 平滑的雜訊圖（0–1），用來做水彩暈染和紙張不平整的感覺
export function noise(w, h, cell, r) {
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = y / cell, iy = fy | 0; let ty = fy - iy; ty = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < w; x++) {
      const fx = x / cell, ix = fx | 0; let tx = fx - ix; tx = tx * tx * (3 - 2 * tx);
      const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
      out[y * w + x] = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
    }
  }
  return out;
}
const luma = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
// 每個點的輪廓強度
export function edges(d, w, h, s = 1) {
  const L = new Float32Array(w * h), E = new Float32Array(w * h);
  for (let i = 0; i < L.length; i++) L[i] = luma(d, i * 4);
  for (let y = s; y < h - s; y++) for (let x = s; x < w - s; x++) {
    const i = y * w + x; E[i] = Math.abs(L[i + s] - L[i - s]) + Math.abs(L[i + s * w] - L[i - s * w]);
  }
  return E;
}
export function blurred(cv, k) { // 縮小再放大：又快又柔
  const t = make(Math.max(1, cv.width / k | 0), Math.max(1, cv.height / k | 0)), c = t.getContext('2d');
  c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, t.width, t.height);
  const o = make(cv.width, cv.height), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(t, 0, 0, cv.width, cv.height);
  return o;
}
export const pixels = (cv) => cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height);

const FX = {
  watercolor(cv, r) {
    const w = cv.width, h = cv.height, s = pixels(blurred(cv, 2)).data, im = pixels(cv), d = im.data, E = edges(s, w, h, 3);
    const a = noise(w, h, 26, r), b = noise(w, h, 24, r), p = noise(w, h, 190, r), q = noise(w, h, 83, r), p2 = noise(w, h, 127, r), q2 = noise(w, h, 47, r), g = noise(w, h, 3, r);
    for (let i = 0; i < p.length; i++) { p[i] = (p[i] + p2[i]) / 2; q[i] = (q[i] + q2[i]) / 2; } // 疊兩種大小，才不會看出格子
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, sx = Math.min(w - 1, Math.max(0, x + (a[i] - 0.5) * 17 | 0)), sy = Math.min(h - 1, Math.max(0, y + (b[i] - 0.5) * 17 | 0)), j = sy * w + sx;
      const edge = Math.min(1, E[j] / 70), wash = 0.62 + p[i] * 0.42 + (q[i] - 0.5) * 0.36, k = Math.max(0.3, wash + edge * 0.5);
      const m = Math.min(x, y, w - x, h - y) - 26 - q[i] * 46, fade = m < 0 ? 0 : m < 16 ? m / 16 : 1; // 邊緣留白，像畫在水彩紙上
      for (let c = 0; c < 3; c++) { const paper = [251, 248, 241][c]; d[i * 4 + c] = clamp(paper - (paper - s[j * 4 + c]) * 1.12 * k * fade + (g[i] - 0.5) * 12); }
    }
    cv.getContext('2d').putImageData(im, 0, 0);
  },
  crayon(cv, r) {
    const w = cv.width, h = cv.height, im = pixels(cv), d = im.data, s = new Uint8ClampedArray(d);
    const a = noise(w, h, 9, r), g = noise(w, h, 2.5, r), L = noise(w, h, 90, r);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, sx = Math.min(w - 1, Math.max(0, x + (a[i] - 0.5) * 17 | 0)), sy = Math.min(h - 1, Math.max(0, y + (a[(i + 5000) % a.length] - 0.5) * 17 | 0)), j = (sy * w + sx) * 4;
      const line = Math.sin((x * 0.8 + y + L[i] * 60) * 0.62) * 0.5 + 0.5, gap = g[i] * 0.7 + line * 0.3 > 0.62 ? 0.5 : 0;
      for (let c = 0; c < 3; c++) { const v = s[j + c], sat = v + (v - luma(s, j)) * 0.45 - 6; d[i * 4 + c] = clamp(sat + ([252, 247, 236][c] - sat) * gap); }
    }
    cv.getContext('2d').putImageData(im, 0, 0);
  },
  line(cv, r) {
    const w = cv.width, h = cv.height, im = pixels(cv), d = im.data, E = edges(d, w, h, 2), s = pixels(blurred(cv, 14)).data, a = noise(w, h, 40, r), g = noise(w, h, 5, r);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = (Math.min(h - 1, y + 9) * w + Math.min(w - 1, x + 11)) * 4, jj = Math.min(h - 1, Math.max(0, y + (a[i] - 0.5) * 9 | 0)) * w + x;
      const k = Math.min(1, Math.max(0, (E[jj] - 13) / 26)) * (0.6 + g[i] * 0.5);
      for (let c = 0; c < 3; c++) { const base = [253, 250, 243][c], tint = base - (base - s[j + c]) * 0.5; d[i * 4 + c] = clamp(tint + ([74, 66, 70][c] - tint) * Math.min(1, k)); }
    }
    cv.getContext('2d').putImageData(im, 0, 0);
  },
  oil(cv, r) {
    const w = cv.width, h = cv.height, s = pixels(cv).data, b = pixels(blurred(cv, 5)).data, c = cv.getContext('2d'), E = edges(b, w, h, 4); c.lineCap = 'round';
    for (const [n, size, len] of [[6500, 30, 58], [15000, 15, 32], [24000, 7, 17]]) for (let k = 0; k < n; k++) {
      const x = r() * w | 0, y = r() * h | 0, i = y * w + x;
      if (size < 20 && E[i] < (size < 10 ? 16 : 5) && r() < 0.86) continue; // 細筆觸只補在輪廓附近
      const X = Math.min(w - 5, Math.max(4, x)), Y = Math.min(h - 5, Math.max(4, y)), gx = luma(b, (Y * w + X + 4) * 4) - luma(b, (Y * w + X - 4) * 4), gy = luma(b, ((Y + 4) * w + X) * 4) - luma(b, ((Y - 4) * w + X) * 4);
      const an = Math.abs(gx) + Math.abs(gy) > 5 ? Math.atan2(gy, gx) + Math.PI / 2 : Math.sin(x / 170) + Math.cos(y / 210) * 0.8, l = len * (0.6 + r() * 0.6), v = (r() - 0.5) * 24;
      const dx = Math.cos(an) * l / 2, dy = Math.sin(an) * l / 2, col = [0, 1, 2].map((q) => clamp(s[i * 4 + q] * 1.03 - 4 + v) | 0);
      c.lineWidth = size * (0.7 + r() * 0.5); c.strokeStyle = `rgb(${col})`; c.beginPath(); c.moveTo(x - dx, y - dy); c.quadraticCurveTo(x + dy * 0.2, y - dx * 0.2, x + dx, y + dy); c.stroke();
      if (size > 9) { c.lineWidth = 1.6; c.strokeStyle = v > 0 ? 'rgba(255,252,240,.24)' : 'rgba(70,50,40,.13)'; c.beginPath(); c.moveTo(x - dx, y - dy + size * 0.28); c.lineTo(x + dx, y + dy + size * 0.28); c.stroke(); }
    }
  },
  ink(cv, r) {
    const w = cv.width, h = cv.height, s = pixels(blurred(cv, 3)).data, s2 = pixels(blurred(cv, 26)).data, im = pixels(cv), d = im.data, E = edges(s, w, h, 3), a = noise(w, h, 34, r), p = noise(w, h, 120, r), g = noise(w, h, 3, r);
    let lo = 255, hi = 0; for (let i = 0; i < s2.length; i += 4000) { const l = luma(s2, i); lo = Math.min(lo, l); hi = Math.max(hi, l); }
    const night = luma(s2, (200 * w + 540) * 4) < 125; // 夜景反過來，天空留白比較像水墨
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, sx = Math.min(w - 1, Math.max(0, x + (a[i] - 0.5) * 22 | 0)), j = y * w + sx;
      let l = (luma(s, j * 4) * 0.72 + luma(s2, i * 4) * 0.28 - lo) / Math.max(40, hi - lo); if (night) l = 1 - l * 0.8;
      const dark = Math.min(1, Math.max(0, (1 - l) * 0.42 * (0.6 + p[i] * 0.7) + Math.min(1, E[j] / 46) * 0.5 * (0.5 + g[i])));
      const R = s[j * 4], G = s[j * 4 + 1], B = s[j * 4 + 2], warm = Math.max(0, Math.min(1, (R - (G + B) / 2 - 22) / 50)) * 0.75; // 紅色系保留一點朱砂色
      const T = [58, 60, 64], V = [188, 84, 68], P = [246, 242, 231];
      for (let c = 0; c < 3; c++) { const t = T[c] + (V[c] - T[c]) * warm, inkC = P[c] - (P[c] - t) * Math.min(1, dark + warm * 0.3); d[i * 4 + c] = clamp(inkC * 0.68 + (night ? inkC : Math.min(P[c], s[j * 4 + c] + 14)) * 0.32 + (g[i] - 0.5) * 9); } // 留一點淡彩
    }
    cv.getContext('2d').putImageData(im, 0, 0);
  },
  riso(cv, r) {
    const w = cv.width, h = cv.height, s = pixels(blurred(cv, 2)).data, im = pixels(cv), d = im.data, g = noise(w, h, 2, r);
    const inks = [[[226, 112, 98], 0, 0.26, 4], [[242, 190, 92], 2, 1.31, -3], [[62, 112, 128], 1, 0.79, 0]]; // 紅、黃、藍綠三個色版，各轉一個角度
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; let R = 250, G = 245, B = 233;
      inks.forEach(([col, ch, an, off], k) => {
        const j = (Math.min(h - 1, Math.max(0, y + off)) * w + Math.min(w - 1, Math.max(0, x + off))) * 4;
        const amt = k === 0 ? (255 - s[j + 1]) / 255 * 1.05 + (s[j] - s[j + 1]) / 170 - 0.13 : k === 1 ? (255 - s[j + ch]) / 255 * 0.9 - 0.06 : (255 - s[j]) / 255 * 1.4 - 0.16;
        const u = (x * Math.cos(an) + y * Math.sin(an)) * 0.52, v = (-x * Math.sin(an) + y * Math.cos(an)) * 0.52, on = (Math.cos(u) + Math.cos(v)) * 0.25 + 0.5;
        const t = Math.min(1, Math.max(0, (amt - on * 0.86 + 0.06) * 5)) * (0.8 + g[y * w + x] * 0.2);
        R *= 1 - t * (1 - col[0] / 255); G *= 1 - t * (1 - col[1] / 255); B *= 1 - t * (1 - col[2] / 255);
      });
      d[i] = R; d[i + 1] = G; d[i + 2] = B;
    }
    cv.getContext('2d').putImageData(im, 0, 0);
  },
  pixel(cv) {
    const w = 135, h = 169, t = make(w, h), c = t.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, w, h);
    const im = c.getImageData(0, 0, w, h), d = im.data, M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, m = (M[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 20, l = luma(d, i); for (let k = 0; k < 3; k++) d[i + k] = clamp(Math.round((d[i + k] + (d[i + k] - l) * 0.5 + m) / 25) * 25); }
    c.putImageData(im, 0, 0); const q = cv.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(t, 0, 0, cv.width, cv.width / w * h); q.imageSmoothingEnabled = true;
  },
  knit(cv, r) {
    const sw = 18, sh = 15, nx = cv.width / sw, ny = cv.height / sh, t = make(nx, ny), q = t.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, nx, ny);
    const d = q.getImageData(0, 0, nx, ny).data, c = cv.getContext('2d'); c.fillStyle = '#6B5D55'; c.fillRect(0, 0, cv.width, cv.height);
    for (let y = -1; y < ny; y++) for (let x = 0; x < nx; x++) { // 每一針是一個 V 字
      const i = (Math.max(0, y) * nx + x) * 4, l = luma(d, i), v = (r() - 0.5) * 12, col = [0, 1, 2].map((k) => clamp(d[i + k] + (d[i + k] - l) * 0.35 + v) | 0), X = x * sw, Y = y * sh;
      for (const s of [-1, 1]) { c.save(); c.translate(X + sw / 2 + s * sw * 0.25, Y + sh * 0.75); c.rotate(s * -0.42 * -1); c.fillStyle = `rgb(${col})`; c.beginPath(); c.ellipse(0, 0, sw * 0.285, sh * 0.82, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.17)'; c.beginPath(); c.ellipse(-1, -2, sw * 0.09, sh * 0.55, 0, 0, 7); c.fill(); c.restore(); }
    }
  },
};

export function applyStyle(cv, style, r) { if (FX[style]) FX[style](cv, r); }

// 紙雕：每一層都像剪下來的紙，疊起來有影子
export function drawPaperLayer(target, layerCanvas) {
  target.save(); target.shadowColor = 'rgba(70,50,45,.42)'; target.shadowBlur = 20; target.shadowOffsetX = 7; target.shadowOffsetY = 13; target.drawImage(layerCanvas, 0, 0); target.restore();
  target.save(); target.shadowColor = 'rgba(255,253,246,.85)'; target.shadowBlur = 1; target.shadowOffsetX = -3; target.shadowOffsetY = -3; target.drawImage(layerCanvas, 0, 0); target.restore();
}
