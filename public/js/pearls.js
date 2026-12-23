// 戴珍珠耳環的動物：向維梅爾〈戴珍珠耳環的少女〉（約 1665 年，已是公共領域）致敬。12 種動物，每一種用不同的材質畫。
// 先把每隻動物拆成一層一層的形狀，再由材質決定每一層怎麼打光、上紋理。光都從左上方來，和原畫一樣。
import { noise, blurred, pixels, edges, applyStyle } from './styles.js';

const W = 1080, H = 1350, TAU = Math.PI * 2, hw = W / 2, hh = H / 2;
const make = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const rgb = (a, al = 1) => `rgba(${a.map((v) => clamp(v) | 0)},${al})`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lum = (a) => a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11;

// 轉頭：五官先照正面畫，再繞著頭轉 36 度，變成原畫那種側著身體、回頭看過來的臉。口鼻會往前（左）突出來
const R = 292, TURN = 0.63;
let turned = false;
function turn(x, y) {
  const u = (x - 540) / R, t = Math.asin(Math.max(-1, Math.min(1, u))) - TURN, out = Math.max(0, Math.abs(u) - 1) * R * Math.sign(u);
  return 540 + R * Math.sin(Math.max(-1.5, t)) + out * 0.8 - 44 * Math.exp(-(((x - 540) / 120) ** 2) - ((y - 912) / 74) ** 2);
}
const E = (x, y, rx, ry, rot = 0) => {
  const p = new Path2D(); if (!turned) { p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; }
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, u = Math.cos(a) * rx, v = Math.sin(a) * ry, X = x + u * Math.cos(rot) - v * Math.sin(rot), Y = y + u * Math.sin(rot) + v * Math.cos(rot); p.lineTo(turn(X, Y), Y); } p.closePath(); return p;
};
const P = (d) => new Path2D(turned ? d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, x, y) => `${turn(+x, +y).toFixed(1)} ${y}`) : d);
const onFace = (fn) => { turned = true; try { return fn(); } finally { turned = false; } };

// ---------- 造型 ----------
// 娃娃比例：大圓頭、沒有脖子、五官集中在臉的下半部、眼睛又大又亮、小手捧在胸前。
// 一層：形狀、顏色、鼓起的程度（0 平、1 很圓）、紋理方向、種類
const L = (p, f, puff = 0.6, dir = 0, tag = '') => ({ p, f, puff, dir, tag });
const BLUE = '#6A9BD0', BLUE2 = '#8DB6E0', DEEP = '#4E7DB5', YEL = '#EBC15A', YEL2 = '#F6D98C', COAT = '#B98A50', COAT2 = '#A2743E', WHITE = '#FBF6EC';
const EY = 838; // 眼睛的高度
const X2 = (s) => (x) => 540 + s * x;
const pair = (fn) => [-1, 1].flatMap((s) => fn(s, X2(s))); // 左右對稱

const tail = () => [L(P('M770 520 C890 540 952 670 940 820 C934 930 962 1000 930 1084 C890 1110 844 1090 826 1052 C848 930 836 800 802 690Z'), YEL, 0.75, 1.5, 'cloth'), L(P('M832 570 C900 660 896 790 894 880 C892 960 908 1020 892 1086 C866 1090 842 1076 830 1052 C848 930 846 780 812 650Z'), YEL2, 0.5, 1.5, 'cloth')];
const body = (a) => [ // 身體側向左邊，靠近的肩膀在前面
  L(E(334, 1166, 40, 38), a.paw || a.fur, 0.9, 1, 'fur'),
  L(P('M300 1460 C270 1320 268 1160 372 1020 L690 1000 C800 1070 858 1240 866 1460Z'), COAT, 0.8, 1.4, 'cloth'),
  L(P('M600 1052 C720 1050 786 1150 764 1240 C742 1312 640 1316 560 1286 C490 1262 430 1240 392 1216 C376 1180 388 1146 410 1130 C460 1130 500 1130 530 1110 C552 1086 570 1056 600 1052Z'), COAT2, 0.8, 0.3, 'cloth'),
  L(E(384, 1172, 50, 46, 0.2), a.paw || a.fur, 0.9, 1, 'fur'),
  L(P('M340 990 C420 1054 640 1056 740 976 C766 1000 768 1034 750 1058 C650 1136 440 1132 334 1062 C318 1036 322 1010 340 990Z'), WHITE, 0.7, 0.1, 'cloth'),
];
const HEAD = 'M550 580 C726 580 848 684 848 812 C848 942 700 1022 526 1022 C420 1022 330 996 282 942 C250 920 240 880 250 846 C240 690 374 580 550 580Z';
const turban = () => [ // 藍色頭巾從額頭斜斜繞到耳後，頂上的黃色小圓髻偏後面
  L(E(664, 450, 98, 66, 0.2), YEL, 0.9, 0.3, 'cloth'), L(E(698, 438, 58, 38, 0.3), YEL2, 0.7, 0.3, 'cloth'),
  L(P('M246 762 C220 562 376 454 552 454 C732 454 872 572 850 790 C846 846 830 880 802 896 C768 780 640 680 440 664 C350 658 284 696 246 762Z'), BLUE, 0.85, 0.12, 'cloth'),
  L(P('M266 692 C266 556 400 478 552 478 C702 478 830 566 834 716 C742 610 620 560 470 556 C380 554 308 602 266 692Z'), BLUE2, 0.6, 0.12, 'cloth'),
  L(P('M244 758 C254 688 330 630 440 632 C640 644 802 738 850 836 C852 878 834 908 804 916 C760 804 620 720 440 708 C350 702 290 736 252 812 C238 796 238 776 244 758Z'), DEEP, 0.7, 0.12, 'cloth'),
];
const ROUND = (x, y, q, f, g, k = 0.62) => pair((s) => [L(E(540 + s * x, y, q, q), f, 0.7, 1, 'fur'), L(E(540 + s * (x + 2), y + 6, q * k, q * k), g, 0.45, 1, 'fur')]);
const POINT = (f, g, tip) => pair((s, X) => [L(P(`M${X(104)} 548 C${X(126)} 440 ${X(186)} 384 ${X(228)} 376 C${X(256)} 372 ${X(276)} 392 ${X(284)} 430 C${X(298)} 510 ${X(290)} 600 ${X(262)} 668 C${X(222)} 604 ${X(168)} 564 ${X(104)} 548Z`), f, 0.6, 1.5, 'fur'), ...(tip ? [L(P(`M${X(176)} 414 C${X(196)} 390 ${X(214)} 378 ${X(230)} 376 C${X(256)} 372 ${X(276)} 392 ${X(284)} 430 C${X(287)} 446 ${X(289)} 462 ${X(290)} 480 C${X(258)} 446 ${X(218)} 424 ${X(176)} 414Z`), tip, 0.4, 1.5, 'fur')] : []), L(P(`M${X(160)} 540 C${X(172)} 482 ${X(202)} 446 ${X(230)} 440 C${X(250)} 476 ${X(252)} 550 ${X(242)} 600 C${X(218)} 570 ${X(192)} 552 ${X(160)} 540Z`), g, 0.35, 1.5, 'fur')]);

// 每隻動物：back 在頭後面、face 是臉上的色塊、over 在頭巾上面（耳朵）、gap 兩眼距離的一半、q 眼睛大小
const ANIMALS = {
  shiba: { bg: '#4C6660', fur: '#E9AE68', paw: '#FBF0DE', over: () => POINT('#E2A25A', '#F8DEC4'),
    face: () => [L(P('M254 846 C300 900 380 880 440 872 C480 826 600 826 640 872 C700 880 780 900 826 846 C822 954 712 1022 540 1022 C368 1022 258 954 254 846Z'), '#FCF2E2', 0.6, 1.4, 'fur'), ...[-1, 1].map((s) => L(E(540 + s * 104, 760, 27, 17, s * -0.2), '#FCF2E2', 0.4, 0, 'fur'))], tongue: 1 },
  otter: { bg: '#5C8580', fur: '#A9795A', paw: '#C99E7E', over: () => pair((s) => [L(E(540 + s * 272, 806, 36, 38), '#99694C', 0.8, 1, 'fur'), L(E(540 + s * 274, 810, 19, 21), '#DDB296', 0.4, 1, 'fur')]),
    face: () => [L(E(540, 926, 176, 92), '#F0DBBE', 0.8, 1.4, 'fur'), L(E(494, 906, 58, 46), '#FBEEDA', 0.9, 1, 'fur'), L(E(586, 906, 58, 46), '#FBEEDA', 0.9, 1, 'fur')], nose: [30, 20, '#5A3C32'], whisk: 1, tongue: 1 },
  giraffe: { bg: '#27506A', fur: '#F6D48A', over: () => pair((s, X) => [L(P(`M${X(236)} 700 C${X(286)} 620 ${X(356)} 610 ${X(398)} 632 C${X(396)} 706 ${X(330)} 768 ${X(252)} 764Z`), '#EBC271', 0.6, 0.2, 'fur'), L(P(`M${X(268)} 714 C${X(300)} 662 ${X(344)} 650 ${X(372)} 656 C${X(364)} 700 ${X(322)} 740 ${X(274)} 740Z`), '#FBDFD0', 0.35, 0.2, 'fur'), L(P(`M${X(96)} 500 L${X(104)} 420 L${X(140)} 420 L${X(142)} 510Z`), '#EBC271', 0.6, 1.5, 'fur'), L(E(540 + s * 122, 408, 36, 32), '#A9693E', 0.95, 1, 'fur')]),
    face: () => [...[[312, 890, 30, 26], [768, 890, 30, 26], [380, 968, 24, 18], [700, 968, 24, 18]].map(([x, y, a, b]) => L(E(x, y, a, b), '#E3A964', 0.2, 1, 'fur')), L(E(540, 938, 142, 80), '#FFF1DA', 0.9, 1.3, 'fur')], nostril: 1, mouthY: 948, lash: 1 },
  fox: { bg: '#7FA0A6', fur: '#EE8A4C', paw: '#5B3E38', over: () => POINT('#E87F42', '#FBE3D2', '#5B3E38'),
    face: () => [L(P('M252 830 C330 850 430 860 500 900 C524 914 556 914 580 900 C650 860 750 850 828 830 C828 950 712 1022 540 1022 C368 1022 252 950 252 830Z'), '#FFF6EA', 0.6, 1.4, 'fur')] },
  hamster: { bg: '#8A9A78', fur: '#F0C382', paw: '#FBE6D6', over: () => ROUND(214, 536, 74, '#E6B46E', '#F8CDC2'),
    face: () => [L(E(330, 924, 112, 94), '#FFF8EC', 1, 1, 'fur'), L(E(750, 924, 112, 94), '#FFF8EC', 1, 1, 'fur'), L(E(540, 934, 130, 86), '#FFFBF2', 0.9, 1, 'fur')], nose: [15, 11, '#EC9A96'], whisk: 0.6 },
  seal: { bg: '#5F86A6', fur: '#F3F6F8', q: 54, gap: 128, over: () => [], face: () => [L(E(490, 922, 66, 50), '#FFFFFF', 0.9, 1, 'fur'), L(E(590, 922, 66, 50), '#FFFFFF', 0.9, 1, 'fur')], whisk: 1, brow: 1, nose: [23, 16, '#4A4E5A'] },
  panda: { bg: '#E6DFCF', fur: '#FBF8F0', paw: '#4A4642', over: () => ROUND(218, 532, 82, '#474340', '#6B6560', 0.55),
    face: () => [L(E(412, 842, 74, 82, 0.5), '#4A4642', 0.4, 1, 'fur'), L(E(668, 842, 74, 82, -0.5), '#4A4642', 0.4, 1, 'fur')], rim: 1 },
  lion: { bg: '#5E7A5A', fur: '#F6CC80', back: () => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU, x = 540 + Math.cos(a) * 292, y = 806 + Math.sin(a) * 232; return L(E(x, y, 92, 70, a), i % 2 ? '#C77D48' : '#DB9258', 0.85, a, 'fur'); }),
    over: () => ROUND(214, 542, 66, '#F0BE6A', '#FCE2C4'), face: () => [L(E(490, 922, 62, 48), '#FFF6E6', 0.9, 1, 'fur'), L(E(590, 922, 62, 48), '#FFF6E6', 0.9, 1, 'fur')], nose: [25, 17, '#B96A58'], whisk: 0.5 },
  elephant: { bg: '#8E7FA6', fur: '#BCC8D6', back: () => pair((s, X) => [L(P(`M${X(200)} 700 C${X(280)} 580 ${X(440)} 610 ${X(462)} 760 C${X(476)} 910 ${X(380)} 1010 ${X(280)} 960 C${X(230)} 930 ${X(210)} 860 ${X(200)} 700Z`), '#A9B7C8', 0.7, 1.2, 'fur'), L(P(`M${X(250)} 730 C${X(306)} 650 ${X(404)} 670 ${X(420)} 772 C${X(426)} 870 ${X(368)} 940 ${X(296)} 916Z`), '#F6C9C8', 0.4, 1.2, 'fur')]),
    over: () => [], face: () => [L(P('M480 850 C484 812 596 812 600 850 C610 894 604 930 610 944 C616 954 626 950 626 938 C626 900 690 896 698 936 C708 1004 654 1040 594 1032 C508 1020 478 930 480 850Z'), '#8293AC', 0.3, 1.5, 'fur'), L(P('M496 852 C500 826 580 826 584 852 C594 900 588 944 600 960 C614 976 640 966 640 940 C640 916 676 914 682 940 C690 990 646 1024 598 1016 C520 1004 494 930 496 852Z'), '#E3EAF2', 0.95, 1.5, 'fur')], trunk: 1 },
  raccoon: { bg: '#4F6F66', fur: '#B3AEA8', paw: '#5C5551', over: () => ROUND(216, 536, 76, '#9E9891', '#F3ECE0'),
    face: () => [L(P('M262 790 C330 736 440 750 540 800 C640 750 750 736 818 790 C800 840 660 830 540 850 C420 830 280 840 262 790Z'), '#FBF6EC', 0.4, 0, 'fur'), L(P('M256 846 C290 776 420 770 496 830 C520 850 560 850 584 830 C660 770 790 776 824 846 C812 916 690 922 600 880 C560 864 520 864 480 880 C390 922 268 916 256 846Z'), '#5C5551', 0.45, 0.1, 'fur'), L(E(540, 936, 138, 78), '#FFFAF0', 0.85, 1.4, 'fur')], rim: 1 },
  sloth: { bg: '#7E9A7C', fur: '#C4AC8E', over: () => [], face: () => [L(E(540, 872, 236, 142), '#F8EBD2', 0.7, 1.3, 'fur'), L(P('M470 826 C430 776 350 796 318 850 C296 894 300 930 322 930 C356 924 380 890 430 888 C470 884 486 856 470 826Z'), '#8E7058', 0.4, 0.4, 'fur'), L(P('M610 826 C650 776 730 796 762 850 C784 894 780 930 758 930 C724 924 700 890 650 888 C610 884 594 856 610 826Z'), '#8E7058', 0.4, -0.4, 'fur')], q: 34, smile: 1.7, nose: [27, 18, '#5A4438'], rim: 1 },
  capybara: { bg: '#6E7E62', fur: '#CB9768', paw: '#8A5E42', over: () => pair((s) => [L(E(540 + s * 238, 690, 42, 44, s * 0.4), '#AE7A50', 0.8, 1, 'fur'), L(E(540 + s * 240, 696, 22, 24, s * 0.4), '#8A5A40', 0.4, 1, 'fur')]),
    face: () => [L(P('M356 920 C356 850 430 836 540 836 C650 836 724 850 724 920 C724 990 650 1014 540 1014 C430 1014 356 990 356 920Z'), '#DDB084', 0.95, 1.4, 'fur'), L(E(540, 884, 84, 34), '#9C6C4E', 0.7, 0, 'fur')], nostril: 1, nostrilY: 882, mouthY: 938, sleepy: 1, gap: 170, eyeY: 818 },
};

// 耳朵長在頭的兩側：轉頭後兩隻都往中間靠，遠的那隻在頭巾後面，近的在前面
const move = (l, k, x, y) => { const p = new Path2D(); p.addPath(l.p, new DOMMatrix([k, 0, 0, 1, 540 * (1 - k) + x, y])); return { ...l, p }; };
const layersOf = (a) => {
  const half = (list, far) => (far ? list.slice(0, list.length / 2).map((l) => move(l, 0.8, -26, -20)) : list.slice(list.length / 2).map((l) => move(l, 0.84, 4, 0)));
  const ears = a.over(), big = a.trunk ? a.back() : [];
  return [...(a.trunk ? half(big, true) : a.back?.() || []), ...tail(), ...half(ears, true), ...body(a), L(P(HEAD), a.fur, 1, 1.2, 'fur'), ...onFace(a.face), ...turban(), ...(a.trunk ? half(big, false).map((l) => move(l, 1, 14, 26)) : half(ears, false))];
};

// 眼睛、鼻子、嘴、腮紅、珍珠：畫在最上層，不管什麼材質都清清楚楚
function details(c, a, m = {}) { onFace(() => features(c, a, m)); jewel(c, a, m); }
function features(c, a, m) {
  const line = (d, w, s = '#6B463A') => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(P(d)); }, el = (x, y, rx, ry, f, rot = 0) => { c.fillStyle = f; c.fill(E(x, y, rx, ry, rot)); };
  const gap = a.gap || 122, q = a.q || 44, y = a.eyeY || EY, ny = 884;
  for (const s of [-1, 1]) { // 腮紅
    const x = turn(540 + s * (gap + (s < 0 ? 40 : 84)), y + 66), yy = y + 66, g = c.createRadialGradient(x, yy, 4, x, yy, 46); g.addColorStop(0, `rgba(244,128,122,${m.blush ?? 0.5})`); g.addColorStop(1, 'rgba(244,128,122,0)'); c.save(); c.translate(s < 0 ? x * 0.4 : 0, yy * 0.3); c.scale(s < 0 ? 0.6 : 1, 0.7); c.fillStyle = g; c.fillRect(x - 50, yy - 50, 100, 100); c.restore();
  }
  for (const s of [-1, 1]) {
    const x = 540 + s * gap;
    if (a.sleepy) { line(`M${x - 34} ${y + 6} Q${x} ${y - 30} ${x + 34} ${y + 6}`, 11, '#4A2F28'); continue; } // 瞇瞇眼
    if (a.rim) el(x, y, q + 5, q * 1.08 + 5, 'rgba(255,250,240,.32)');
    const g = c.createLinearGradient(0, y - q, 0, y + q); g.addColorStop(0, '#1C1214'); g.addColorStop(0.55, '#33211F'); g.addColorStop(1, '#8A5A40'); el(x, y, q, q * 1.08, g);
    el(x - q * 0.3, y - q * 0.4, q * 0.36, q * 0.38, '#FFFFFF'); el(x + q * 0.34, y + q * 0.4, q * 0.17, q * 0.17, 'rgba(255,255,255,.92)'); el(x + q * 0.36, y - q * 0.3, q * 0.09, q * 0.09, 'rgba(255,255,255,.8)');
    if (a.lash) [0.5, 0.85].forEach((t) => line(`M${x + s * Math.sin(t) * q} ${y - Math.cos(t) * q * 1.08} L${x + s * Math.sin(t) * (q + 21)} ${y - Math.cos(t) * (q + 24)}`, 7, '#33211F'));
    if (a.brow) el(x - s * 14, y - q - 30, 15, 9, 'rgba(120,132,150,.5)', s * 0.3);
  }
  const my = a.mouthY || ny + 22, w = a.smile || 1;
  if (a.nostril) [-1, 1].forEach((s) => el(540 + s * 34, a.nostrilY || 914, 10, 7, '#7A4E3A', s * 0.4));
  else if (!a.trunk) { const [rx, ry, f] = a.nose || [21, 15, '#3A2826']; c.fillStyle = f; c.fill(P(`M${540 - rx} ${ny - ry * 0.2} C${540 - rx} ${ny - ry * 1.25} ${540 + rx} ${ny - ry * 1.25} ${540 + rx} ${ny - ry * 0.2} C${540 + rx} ${ny + ry * 0.7} ${540 + rx * 0.35} ${ny + ry} 540 ${ny + ry} C${540 - rx * 0.35} ${ny + ry} ${540 - rx} ${ny + ry * 0.7} ${540 - rx} ${ny - ry * 0.2}Z`)); el(540 - rx * 0.3, ny - ry * 0.46, rx * 0.32, ry * 0.24, 'rgba(255,255,255,.7)', -0.2); }
  if (a.trunk) { [882, 912, 942].forEach((v, i) => line(`M${512 + i * 5} ${v} Q${544 + i * 3} ${v + 10} ${572 + i * 3} ${v}`, 5, 'rgba(110,122,146,.55)')); line('M430 930 Q452 954 480 944', 6); } else {
    if (a.tongue) { c.fillStyle = '#F08C88'; c.fill(P(`M526 ${my + 13} Q540 ${my + 6} 554 ${my + 13} Q554 ${my + 36} 540 ${my + 37} Q526 ${my + 36} 526 ${my + 13}Z`)); }
    line(`M${540 - 30 * w} ${my + 2} Q${540 - 26 * w} ${my + 18} ${540 - 12 * w} ${my + 16} Q540 ${my + 14} 540 ${my} Q540 ${my + 14} ${540 + 12 * w} ${my + 16} Q${540 + 26 * w} ${my + 18} ${540 + 30 * w} ${my + 2}`, 6);
  }
  if (a.whisk) { turned = false; [-12, 14].forEach((d) => { line(`M${272 - d * 0.3} ${922 + d} Q236 ${914 + d * 1.6} ${204 - 14 * a.whisk} ${918 + d * 2.4}`, 4, m.whisk || 'rgba(255,252,244,.8)'); line(`M500 ${926 + d} Q546 ${920 + d * 1.6} ${580 + 14 * a.whisk} ${924 + d * 2.4}`, 4, m.whisk || 'rgba(255,252,244,.8)'); }); turned = true; }
}
function jewel(c, a, m) {
  const line = (d, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.stroke(P(d)); }, el = (x, y, rx, ry, f, rot = 0) => { c.fillStyle = f; c.fill(E(x, y, rx, ry, rot)); };
  const px = 792, py = 984, k = 50; // 珍珠：銀白、左上一點亮光、下緣映著白領子
  line(`M${px - 8} ${py - k - 32} Q${px + 11} ${py - k - 18} ${px} ${py - k}`, 7, '#D9B05C');
  el(px + 4, py + 7, k, k, 'rgba(40,24,20,.22)');
  const g = c.createRadialGradient(px - 16, py - 18, 4, px, py, k); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.35, '#F6F1EE'); g.addColorStop(0.7, '#C9CBD2'); g.addColorStop(0.9, '#A3A7B2'); g.addColorStop(1, '#D9D6D8');
  c.fillStyle = g; c.fill(E(px, py, k, k)); el(px - 16, py - 19, 13, 10, '#FFFFFF', -0.5); el(px + 4, py + k * 0.64, 22, 8, 'rgba(255,238,232,.8)', -0.1);
}

// ---------- 打光 ----------
// 把形狀當成鼓起來的東西，算出每一點的亮暗。用一半的大小算，再放大
function box(src, w, h, q) { // 三次方框模糊，接近高斯
  let a = src, b = new Float32Array(src.length);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -q; x < w; x++) { if (x + q < w) s += a[o + x + q]; if (x - q - 1 >= 0) s -= a[o + x - q - 1]; if (x >= 0) b[o + x] = s / (2 * q + 1); } }
    const d = new Float32Array(src.length);
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -q; y < h; y++) { if (y + q < h) s += b[(y + q) * w + x]; if (y - q - 1 >= 0) s -= b[(y - q - 1) * w + x]; if (y >= 0) d[y * w + x] = s / (2 * q + 1); } }
    a = d;
  }
  return a;
}
function shade(layer, o) {
  const t = make(hw, hh), c = t.getContext('2d', { willReadFrequently: true }); c.scale(0.5, 0.5); c.fillStyle = '#000'; c.fill(layer.p);
  const im = c.getImageData(0, 0, hw, hh), d = im.data; let x0 = hw, y0 = hh, x1 = 0, y1 = 0;
  for (let y = 0; y < hh; y += 2) for (let x = 0; x < hw; x += 2) if (d[(y * hw + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(hw, x1 + 5); y1 = Math.min(hh, y1 + 5);
  const w = x1 - x0, h0 = y1 - y0, pad = y1 >= hh ? 90 : 0, h = h0 + pad; if (w < 6 || h0 < 6) return null; // 碰到畫面底邊的往下延伸，才不會多一條暗帶
  const M = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) M[y * w + x] = d[((Math.min(y, h0 - 1) + y0) * hw + x + x0) * 4 + 3] / 255;
  const dk = mix(hex(layer.f), o.dark, o.tint ?? 0.5), size = Math.min(w, h0), Z = new Float32Array(w * h);
  for (const [k, g] of [[0.05, 5], [0.13, 13], [0.3, 26]]) { const q = Math.max(1, Math.round(size * k)), b = box(M, w, h, q); for (let i = 0; i < Z.length; i++) Z[i] += Math.max(0, b[i] * 2 - 1) * g * layer.puff * Math.min(1.6, size / 90); }
  const out = new ImageData(w, h0), q = out.data, li = [-0.45, -0.52, 0.73];
  for (let y = 0; y < h0; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!M[i]) continue;
    const X = Math.min(w - 1, x + 1), X0 = Math.max(0, x - 1), Y = Math.min(h - 1, y + 1), Y0 = Math.max(0, y - 1);
    let gx = (Z[y * w + X0] - Z[y * w + X]) * o.depth, gy = (Z[Y0 * w + x] - Z[Y * w + x]) * o.depth;
    if (o.bump) { const B = o.bump, j = ((y + y0) * hw + x + x0); gx += (B[j] - B[j + 1] || 0) * o.rough; gy += (B[j] - B[j + hw] || 0) * o.rough; }
    const n = 1 / Math.hypot(gx, gy, 1), nx = -gx * n * -1, ny = -gy * n * -1, df = nx * li[0] + ny * li[1] + n * li[2], hl = Math.max(0, nx * -0.31 + ny * -0.3 + n * 0.9);
    const v = (df - 0.7) * o.k, sp = o.gloss ? Math.pow(hl, o.shine) * o.gloss : 0, up = Math.max(0, v) * 0.75 + sp, dn = Math.max(0, -v), s = Math.max(up, dn), p = i * 4;
    if (up >= dn) { q[p] = 255; q[p + 1] = 250; q[p + 2] = 236; } else { q[p] = dk[0]; q[p + 1] = dk[1]; q[p + 2] = dk[2]; }
    q[p + 3] = Math.min(0.92, s) * M[i] * 255;
  }
  const r = make(w, h0); r.getContext('2d').putImageData(out, 0, 0); return { cv: r, x: x0 * 2, y: y0 * 2, w: w * 2, h: h0 * 2 };
}
const lit = (c, l, o) => { const s = shade(l, o); if (s) { c.imageSmoothingQuality = 'high'; c.drawImage(s.cv, s.x, s.y, s.w, s.h); } };
const bounds = (l) => { const t = make(108, 135), c = t.getContext('2d', { willReadFrequently: true }); c.scale(0.1, 0.1); c.fill(l.p); const d = c.getImageData(0, 0, 108, 135).data; let a = 108, b = 135, e = 0, f = 0; for (let y = 0; y < 135; y++) for (let x = 0; x < 108; x++) if (d[(y * 108 + x) * 4 + 3]) { a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y); } return [a * 10 - 10, b * 10 - 10, e * 10 + 20, f * 10 + 20]; };
const drop = (c, l, f, blur = 24, x = 9, y = 14, a = 0.45) => { c.save(); c.shadowColor = `rgba(20,12,10,${a})`; c.shadowBlur = blur; c.shadowOffsetX = x; c.shadowOffsetY = y; c.fillStyle = f; c.fill(l.p); c.restore(); };
const back = (c, f, glow = 0.24) => { c.fillStyle = f; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(330, 620, 60, 480, 700, 860); g.addColorStop(0, `rgba(255,240,205,${glow})`); g.addColorStop(1, 'rgba(0,0,0,.32)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const grain = (c, r, n = 9000, a = 0.06) => { for (let i = 0; i < n; i++) { c.fillStyle = r() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; c.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); } };
const SOFT = { depth: 0.5, k: 0.95, dark: [44, 26, 30], gloss: 0, shine: 20 };

// 頭巾和衣服的皺褶
const FOLD = ['M296 664 C352 570 460 524 580 530', 'M800 650 C760 590 700 552 640 540', 'M300 748 C360 690 450 668 560 690', 'M806 830 C764 768 700 726 630 706', 'M878 640 C902 740 886 860 890 980', 'M612 444 C644 418 704 418 736 444', 'M352 1340 C340 1290 344 1260 362 1236', 'M700 1120 C726 1170 716 1230 680 1262', 'M600 1330 C640 1344 700 1340 740 1320'];
const folds = (c, s = 'rgba(60,36,30,.2)', w = 8) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; FOLD.forEach((d) => c.stroke(P(d))); };

// ---------- 材質 ----------
const base = (c, a, o = SOFT, face = true) => { const bg = a.bg; back(c, bg); for (const l of layersOf(a)) { drop(c, l, l.f, 26, 8, 12, 0.4); lit(c, l, o); } folds(c); if (face) details(c, a); }; // face：油畫和水彩等筆觸處理完才畫五官，免得暈成兩份
const MATERIAL = {
  oil(c, a, r) { // 油畫：順著明暗走的筆觸，最後加上老畫的細裂紋
    base(c, a, { ...SOFT, k: 1 }, false); const cv = c.canvas, s = pixels(cv).data, b = pixels(blurred(cv, 4)).data, ed = edges(b, W, H, 3); c.lineCap = 'round';
    for (const [n, z, len] of [[7000, 26, 54], [20000, 11, 28], [42000, 5, 13]]) for (let k = 0; k < n; k++) {
      const x = 4 + r() * (W - 9) | 0, y = 4 + r() * (H - 9) | 0, i = y * W + x; if (z < 20 && ed[i] < (z < 8 ? 15 : 5) && r() < 0.86) continue;
      const v = (p, q) => { const j = ((y + q) * W + x + p) * 4; return b[j] * 0.3 + b[j + 1] * 0.59 + b[j + 2] * 0.11; }, gx = v(4, 0) - v(-4, 0), gy = v(0, 4) - v(0, -4), t = Math.abs(gx) + Math.abs(gy) > 3 ? Math.atan2(gy, gx) + 1.57 : 0.7 + Math.sin(x / 150) * 0.9, l = len * (0.5 + r() * 0.7), j = (r() - 0.5) * 20, dx = Math.cos(t) * l / 2, dy = Math.sin(t) * l / 2;
      c.lineWidth = z * (0.6 + r() * 0.5); c.strokeStyle = rgb([s[i * 4] + j, s[i * 4 + 1] + j, s[i * 4 + 2] + j]); c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x + dx, y + dy); c.stroke();
      if (z > 8 && r() < 0.6) { c.lineWidth = 1.3; c.strokeStyle = j > 0 ? 'rgba(255,248,226,.2)' : 'rgba(20,10,8,.16)'; c.beginPath(); c.moveTo(x - dx, y - dy + z * 0.3); c.lineTo(x + dx, y + dy + z * 0.3); c.stroke(); }
    }
    details(c, a); c.lineWidth = 0.9; c.strokeStyle = 'rgba(40,24,18,.2)'; for (let i = 0; i < 200; i++) { let x = r() * W, y = r() * H, t = r() < 0.5 ? r() * 0.5 : 1.3 + r() * 0.5; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { t += (r() - 0.5) * 0.9; x += Math.cos(t) * 13; y += Math.sin(t) * 13; c.lineTo(x, y); } c.stroke(); }
  },
  water(c, a, r) { base(c, a, { ...SOFT, k: 0.6 }, false); applyStyle(c.canvas, 'watercolor', r); details(c, a, { blush: 0.4 }); },
  ink(c, a, r) { // 彩墨：宣紙、濃淡墨線、淡淡的石青和藤黃
    c.fillStyle = '#F5EFE0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { const x = 160 + r() * 760, y = 380 + r() * 760, q = 90 + r() * 170, g = c.createRadialGradient(x, y, 0, x, y, q), k = i % 4 ? '120,136,140' : '226,170,130'; g.addColorStop(0, `rgba(${k},.1)`); g.addColorStop(0.75, `rgba(${k},.05)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    for (const l of layersOf(a)) { c.fillStyle = rgb(mix(hex(l.f), [246, 240, 226], 0.12)); c.fill(l.p); lit(c, l, { ...SOFT, k: 0.7, dark: [40, 44, 52] }); } folds(c, 'rgba(30,32,38,.5)', 8);
    const cv = c.canvas, s = pixels(blurred(cv, 2)).data, d0 = pixels(cv), d = d0.data, ed = edges(s, W, H, 3), p0 = noise(W, H, 46, r), p1 = noise(W, H, 71, r), p = p0.map((v, i) => (v + p1[i]) / 2), g = noise(W, H, 2.4, r), z = noise(W, H, 26, r), z2 = noise(W, H, 30, r);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, j = (Math.min(H - 1, Math.max(0, y + (z2[i] - 0.5) * 12 | 0)) * W + Math.min(W - 1, Math.max(0, x + (z[i] - 0.5) * 12 | 0))), k = Math.min(0.92, Math.max(0, ed[j] - 9) / 34 * (0.1 + p[i] * 1.1)); for (let q = 0; q < 3; q++) { const v = s[j * 4 + q] * (0.93 + p[i] * 0.09); d[i * 4 + q] = v + ([34, 36, 42][q] - v) * k + (g[i] - 0.5) * 16; } }
    c.putImageData(d0, 0, 0); details(c, a); c.fillStyle = '#B8332C'; c.beginPath(); c.roundRect(960, 1010, 54, 54, 7); c.fill(); c.fillStyle = '#F8EFE0'; c.fill(E(987, 1041, 14, 14)); c.fillRect(985, 1017, 4, 11);
  },
  paper(c, a, r) { // 紙雕：每一層都是剪下來的紙，切口露出白邊
    back(c, a.bg, 0.16); [[540, 780, 480], [540, 780, 410]].forEach(([x, y, q], i) => drop(c, { p: E(x, y, q, q) }, i ? '#7E9E90' : '#668A7C', 30, 8, 16, 0.5));
    for (const l of layersOf(a)) { drop(c, l, l.f, 22, 10, 16, 0.6); c.save(); c.clip(l.p); const [x, y, X, Y] = bounds(l), f = hex(l.f); for (let i = 0; i < (X - x) * (Y - y) / 90; i++) { c.strokeStyle = rgb(mix(f, r() < 0.5 ? [255, 255, 255] : [60, 40, 30], 0.16), 0.5); c.lineWidth = 1 + r(); const p = x + r() * (X - x), q = y + r() * (Y - y), t = r() * 3; c.beginPath(); c.moveTo(p, q); c.lineTo(p + Math.cos(t) * 11, q + Math.sin(t) * 11); c.stroke(); } c.lineWidth = 7; c.strokeStyle = 'rgba(255,252,244,.62)'; c.translate(2.5, 3); c.stroke(l.p); c.restore(); }
    c.save(); c.shadowColor = 'rgba(20,12,10,.5)'; c.shadowBlur = 7; c.shadowOffsetX = 3; c.shadowOffsetY = 5; folds(c, 'rgba(255,250,238,.5)', 7); details(c, a, { whisk: '#FBF6EC' }); c.restore(); grain(c, r);
  },
  clay(c, a, r) { // 黏土：圓鼓鼓、有指紋和小凹痕
    back(c, a.bg, 0.3); const A = noise(hw, hh, 17, r), B = noise(hw, hh, 5, r), F = new Float32Array(hw * hh); for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) { const i = y * hw + x; F[i] = A[i] * 2.6 + B[i] * 0.6 + Math.sin((Math.hypot(x % 130 - 60, y % 150 - 70) + A[i] * 9) * 1.5) * 0.16 * Math.max(0, A[(i + 9000) % A.length] - 0.45) * 4; }
    const o = { depth: 0.7, k: 0.95, dark: [96, 44, 40], tint: 0.42, gloss: 0.3, shine: 24, bump: F, rough: 0.24 }; for (const l of layersOf(a)) { drop(c, l, l.f, 30, 10, 18, 0.55); lit(c, l, o); }
    FOLD.map((d) => [d, 11]).forEach(([d, w]) => { c.lineCap = 'round'; c.strokeStyle = 'rgba(90,50,40,.28)'; c.lineWidth = w; c.stroke(P(d)); c.save(); c.translate(3, 5); c.strokeStyle = 'rgba(255,248,230,.3)'; c.lineWidth = w * 0.4; c.stroke(P(d)); c.restore(); });
    c.save(); c.shadowColor = 'rgba(30,16,12,.5)'; c.shadowBlur = 9; c.shadowOffsetY = 5; details(c, a, { whisk: '#FFF6EA' }); c.restore();
  },
  felt(c, a, r) { // 羊毛氈：一根一根的細毛，邊緣毛毛的
    c.fillStyle = a.bg; c.fillRect(0, 0, W, H); const hair = (x, y, t, l, k, al, w = 1.3) => { c.strokeStyle = rgb(k, al); c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(t) * l * 0.5 + (r() - 0.5) * 9, y + Math.sin(t) * l * 0.5 + (r() - 0.5) * 9, x + Math.cos(t) * l, y + Math.sin(t) * l); c.stroke(); };
    const bg = hex(a.bg); for (let i = 0; i < 15000; i++) { const x = r() * W, y = r() * H; hair(x, y, r() * 7, 18 + r() * 22, mix(bg, r() < 0.5 ? [255, 246, 220] : [0, 0, 0], 0.08 + r() * 0.13), 0.5); }
    for (const l of layersOf(a)) {
      drop(c, l, l.f, 26, 7, 13, 0.5); lit(c, l, { ...SOFT, depth: 0.55, k: 0.85, dark: [110, 60, 50] }); const [x, y, X, Y] = bounds(l), f = hex(l.f), t = make(108, 135), q = t.getContext('2d', { willReadFrequently: true }); q.scale(0.1, 0.1); q.fill(l.p); const m = q.getImageData(0, 0, 108, 135).data, px = c.getImageData(0, 0, W, H).data;
      for (let i = 0; i < (X - x) * (Y - y) / 11; i++) { const u = x + r() * (X - x), v = y + r() * (Y - y); if (u < 0 || v < 0 || u >= W || v >= H || m[((v / 10 | 0) * 108 + (u / 10 | 0)) * 4 + 3] < 110) continue; const j = ((v | 0) * W + (u | 0)) * 4, k = [px[j], px[j + 1], px[j + 2]], n = r(); hair(u, v, l.dir + (r() - 0.5) * 3.4, 9 + r() * 17, mix(mix(k, f, 0.15), n < 0.5 ? [255, 252, 244] : [110, 70, 56], r() * 0.2), 0.62); }
    }
    folds(c, 'rgba(50,34,28,.16)', 12); details(c, a, { whisk: 'rgba(255,252,244,.85)' });
  },
  knit(c, a, r) { // 毛線：一針一針的 V 字，針目比一般編織小，臉才看得清楚
    base(c, a, { ...SOFT, k: 0.8 }, false); const sw = 13, sh = 11, nx = Math.ceil(W / sw), ny = Math.ceil(H / sh), t = make(nx, ny), q = t.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(blurred(c.canvas, 3), 0, 0, nx, ny); const d = q.getImageData(0, 0, nx, ny).data; c.fillStyle = '#2C2622'; c.fillRect(0, 0, W, H);
    for (let y = -1; y < ny; y++) for (let x = 0; x < nx; x++) { const i = (Math.max(0, y) * nx + x) * 4, k = [d[i], d[i + 1], d[i + 2]], v = (r() - 0.5) * 13, m = lum(k), f = k.map((u) => u + (u - m) * 0.3 + v + 4); for (const s of [-1, 1]) { c.save(); c.translate(x * sw + sw / 2 + s * sw * 0.25, y * sh + sh * 0.75); c.rotate(s * 0.42); c.fillStyle = rgb(f); c.beginPath(); c.ellipse(0, 0, sw * 0.29, sh * 0.84, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-1.4, -sh * 0.5); c.lineTo(-1.4, sh * 0.45); c.stroke(); c.strokeStyle = 'rgba(20,12,10,.2)'; c.beginPath(); c.moveTo(1.8, -sh * 0.5); c.lineTo(1.8, sh * 0.5); c.stroke(); c.restore(); } }
    c.save(); c.shadowColor = 'rgba(20,12,10,.5)'; c.shadowBlur = 6; c.shadowOffsetY = 4; details(c, a); c.restore(); // 眼睛和珍珠是縫上去的鈕扣和珠子
  },
  glass(c, a, r) { // 彩繪玻璃：透光的色塊、鉛線
    const vivid = (f, k = 0.5) => { const v = hex(f), m = lum(v); return v.map((u) => clamp(m + (u - m) * (1 + k) + 8)); }, A = noise(W, H, 60, r), B = noise(W, H, 9, r), lead = (p, w = 11) => { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#1B1A1D'; c.lineWidth = w; c.stroke(p); c.save(); c.translate(-1.5, -2); c.strokeStyle = 'rgba(190,190,200,.42)'; c.lineWidth = w * 0.2; c.stroke(p); c.restore(); };
    const cols = ['#2B6A8A', '#25557A', '#357F96', '#2E4F7E', '#3A8C93']; for (let i = 0; i < 16; i++) { const t = i / 16 * TAU, u = (i + 1) / 16 * TAU; [[0, 450], [450, 660], [660, 1200]].forEach(([p, q], k) => { const s = new Path2D(); s.moveTo(540 + Math.cos(t) * p, 790 + Math.sin(t) * p); s.lineTo(540 + Math.cos(t) * q, 790 + Math.sin(t) * q); s.lineTo(540 + Math.cos(u) * q, 790 + Math.sin(u) * q); s.lineTo(540 + Math.cos(u) * p, 790 + Math.sin(u) * p); s.closePath(); c.fillStyle = k === 1 && i % 2 ? '#D9A23C' : cols[(i + k * 2) % 5]; c.fill(s); lead(s, 9); }); }
    const cut = (l, i) => { const [x, y, X, Y] = bounds(l); if ((X - x) * (Y - y) < 60000 || X - x < 220) return; c.save(); c.clip(l.p); const n = 2 + (X - x) * (Y - y) / 130000 | 0; for (let k = 1; k <= n; k++) { const p = new Path2D(), t = k / (n + 1); if (l.tag === 'cloth') { p.moveTo(x + (X - x) * t - 40, y - 10); p.quadraticCurveTo(x + (X - x) * t + 30 * (i % 2 ? 1 : -1), (y + Y) / 2, x + (X - x) * t + 50, Y + 10); } lead(p, 7); } c.restore(); };
    layersOf(a).forEach((l, i) => { c.fillStyle = rgb(vivid(l.f)); c.fill(l.p); lit(c, l, { ...SOFT, k: 0.55, dark: [40, 20, 50] }); cut(l, i); lead(l.p); }); 
    const im = c.getImageData(0, 0, W, H), d = im.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, m = lum([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); if (m < 36) continue; const q = 0.78 + A[i] * 0.34 + (B[i] - 0.5) * 0.16 + Math.max(0, 1 - Math.hypot(x - 420, y - 600) / 700) * 0.26; for (let k = 0; k < 3; k++) d[i * 4 + k] *= q; } c.putImageData(im, 0, 0);
    const g = blurred(c.canvas, 22); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.24; c.drawImage(g, 0, 0); c.restore(); details(c, a, { blush: 0.55 });
  },
  mosaic(c, a, r) { // 馬賽克：小磁磚順著輪廓排，臉的部分磁磚比較小
    base(c, a, { ...SOFT, k: 1 }, false); const src = blurred(c.canvas, 2), s = pixels(src).data, b = pixels(blurred(c.canvas, 8)).data; c.fillStyle = '#EFE7DA'; c.fillRect(0, 0, W, H); grain(c, r, 14000, 0.07);
    const tile = (x, y, z) => { const X = Math.min(W - 9, Math.max(8, x | 0)), Y = Math.min(H - 9, Math.max(8, y | 0)), v = (p, q) => { const j = ((Y + q) * W + X + p) * 4; return b[j] * 0.3 + b[j + 1] * 0.59 + b[j + 2] * 0.11; }, gx = v(8, 0) - v(-8, 0), gy = v(0, 8) - v(0, -8), t = Math.abs(gx) + Math.abs(gy) > 7 ? Math.atan2(gy, gx) : 0.1, j = (Y * W + X) * 4, w = z * (0.8 + r() * 0.1), h = z * (0.8 + r() * 0.1), n = (r() - 0.5) * 30, k = [s[j] + n, s[j + 1] + n, s[j + 2] + n];
      c.save(); c.translate(x, y); c.rotate(t % 1.5708); c.fillStyle = 'rgba(60,46,38,.5)'; c.fillRect(-w / 2 + 1.5, -h / 2 + 2, w, h); c.fillStyle = rgb(k); c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = 'rgba(255,255,255,.26)'; c.fillRect(-w / 2, -h / 2, w, 1.8); c.fillRect(-w / 2, -h / 2, 1.8, h); if (r() < 0.12) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-w / 2, -h / 2, w, h * 0.5); } c.restore(); };
    const inFace = (x, y) => Math.hypot((x - 540) / 292, (y - 850) / 190) < 1;
    for (let y = 0; y < H + 20; y += 19) for (let x = (y / 19 % 2) * 9; x < W + 20; x += 19) if (!inFace(x, y)) tile(x + (r() - 0.5) * 3, y + (r() - 0.5) * 3, 19.5);
    for (let y = 650; y < 1050; y += 13) for (let x = 240 + (y / 13 % 2) * 6; x < 842; x += 13) if (inFace(x, y)) tile(x, y, 13.4);
    c.save(); c.shadowColor = 'rgba(40,24,30,.6)'; c.shadowBlur = 7; c.shadowOffsetY = 4; details(c, a, { blush: 0.42 }); c.restore();
  },
  stitch(c, a, r) { // 刺繡：亞麻布上的緞面繡，線有絲光
    c.fillStyle = '#E3D8C2'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 5) for (let x = 0; x < W; x += 5) { c.fillStyle = (x + y) / 5 % 2 ? `rgba(120,98,70,${0.12 + r() * 0.1})` : `rgba(255,252,240,${0.2 + r() * 0.15})`; c.fillRect(x, y, 4.4, 4.4); }
    const sew = (l, f, dir, len = 34, gap = 3.4) => { const [x, y, X, Y] = bounds(l), R = Math.hypot(X - x, Y - y) / 2 + 20, mx = (x + X) / 2, my = (y + Y) / 2; c.save(); c.clip(l.p); c.translate(mx, my); c.rotate(dir); c.lineCap = 'round'; for (let v = -R; v < R; v += gap) { let u = -R + r() * len; while (u < R) { const q = len * (0.75 + r() * 0.5), n = (r() - 0.5) * 24, sheen = Math.sin((u + v * 0.6) / 46) * 13; c.strokeStyle = rgb(f.map((k) => k + n + sheen)); c.lineWidth = gap * 1.12; c.beginPath(); c.moveTo(u, v); c.lineTo(u + q - 2, v + (r() - 0.5)); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(u + 3, v - 0.9); c.lineTo(u + q - 5, v - 0.9); c.stroke(); u += q; } } c.restore(); };
    const rope = (p, k) => { c.lineCap = 'butt'; c.strokeStyle = rgb(mix(k, [40, 24, 20], 0.5)); c.lineWidth = 7; c.stroke(p); c.setLineDash([7, 4]); c.strokeStyle = rgb(mix(k, [255, 250, 236], 0.12)); c.lineWidth = 5; c.stroke(p); c.setLineDash([]); };
    const halo = { p: E(540, 800, 470, 440) }; drop(c, halo, a.bg, 9, 2, 4, 0.4); sew(halo, hex(a.bg), 0.5, 46, 4); rope(halo.p, hex('#C9A25C'));
    for (const l of layersOf(a)) { drop(c, l, l.f, 12, 3, 6, 0.5); sew(l, hex(l.f), l.dir + (l.tag === 'fur' ? 0.2 : 0)); lit(c, l, { ...SOFT, k: 0.6, dark: [100, 50, 44] }); rope(l.p, hex(l.f)); }
    c.save(); c.shadowColor = 'rgba(30,18,14,.5)'; c.shadowBlur = 5; c.shadowOffsetY = 3; details(c, a, { whisk: '#8C5A38' }); c.restore();
    for (let i = 0; i < 44; i++) { const t = i / 44 * TAU, x = 540 + Math.cos(t) * 500, y = 800 + Math.sin(t) * 470, k = ['#D98E86', '#8FA97C', '#E3B94F'][i % 3]; if (y > 1130) continue; for (let q = 0; q < 5; q++) { c.strokeStyle = k; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q * TAU / 5 + i) * 12, y + Math.sin(q * TAU / 5 + i) * 12); c.stroke(); } c.fillStyle = '#FBF3E0'; c.fill(E(x, y, 4, 4)); }
  },
  ceramic(c, a, r) { // 陶瓷：亮面的釉、細細的冰裂紋，用金線修補
    back(c, a.bg, 0.34); const o = { depth: 0.8, k: 0.85, dark: [90, 112, 160], tint: 0.62, gloss: 1.1, shine: 90 }, GL = { [COAT]: '#C98F4E', [COAT2]: '#AF7638' };
    for (const l of layersOf(a)) { drop(c, l, GL[l.f] || l.f, 26, 8, 16, 0.55); if (l.tag === 'cloth' && [BLUE, DEEP, BLUE2].includes(l.f)) { c.save(); c.clip(l.p); const [x, y, X, Y] = bounds(l); for (let i = 0; i < 26; i++) { const p = x + r() * (X - x), q = y + r() * (Y - y); for (let k = 0; k < 6; k++) { c.fillStyle = l.f === BLUE2 ? 'rgba(38,70,128,.5)' : 'rgba(240,246,252,.5)'; c.fill(E(p + Math.cos(k * TAU / 6) * 9, q + Math.sin(k * TAU / 6) * 9, 6, 4, k * TAU / 6)); } } c.restore(); } lit(c, l, o); }
    const whole = new Path2D(); layersOf(a).forEach((l) => whole.addPath(l.p)); c.save(); c.clip(whole); c.lineWidth = 0.9; for (let i = 0; i < 520; i++) { let x = 170 + r() * 760, y = 400 + r() * 950, t = r() * TAU; if (y > 700 && y < 1000) continue; c.strokeStyle = 'rgba(70,76,96,.24)'; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { t += (r() - 0.5) * 1.6; x += Math.cos(t) * 15; y += Math.sin(t) * 15; c.lineTo(x, y); } c.stroke(); } c.restore();
    ['M700 610 L728 562 L716 522 M728 562 L772 566', 'M300 690 L338 660 L332 616 M338 660 L372 668', 'M360 1350 L392 1290 L372 1250'].forEach((d) => { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#8F6420'; c.lineWidth = 7; c.stroke(P(d)); c.strokeStyle = '#E9C260'; c.lineWidth = 4.6; c.stroke(P(d)); c.save(); c.translate(-1, -1); c.strokeStyle = '#FFF3C4'; c.lineWidth = 1.2; c.stroke(P(d)); c.restore(); });
    details(c, a, { whisk: 'rgba(130,142,164,.7)' });
  },
  wood(c, a, r) { // 木雕：順著木紋下刀，顏料薄薄擦上去，露出底下的木頭
    const A = noise(hw, hh * 2, 85, r), B = noise(hw, hh, 17, r), K = noise(hw, hh, 11, r), WOOD = [214, 164, 112];
    const wood = (k, f) => { const t = make(hw, hh), q = t.getContext('2d'), im = q.createImageData(hw, hh), d = im.data, sx = r() * 900, tilt = Math.sin(k) * 0.22; for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) { const i = y * hw + x, g = (x + y * tilt + sx) * 0.1 + A[i + (k * 97 % hh) * hw] * 13 + B[i] * 0.7, m = Math.sin(g * 1.7) * 6 + Math.sin(g * 5.3) * 3.4 + (B[((y >> 2) * hw + x) % B.length] - 0.5) * 18; for (let u = 0; u < 3; u++) d[i * 4 + u] = f[u] + m; d[i * 4 + 3] = 255; } q.putImageData(im, 0, 0); return t; };
    c.drawImage(wood(1, [128, 92, 66]), 0, 0, W, H); const vg = c.createRadialGradient(480, 700, 200, 540, 740, 900); vg.addColorStop(0, 'rgba(255,214,150,.12)'); vg.addColorStop(1, 'rgba(40,20,10,.35)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    const tex = new Map(), F = new Float32Array(hw * hh); for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) { const i = y * hw + x, u = (x + K[i] * 9) / 19, v = (y + K[(i + 777) % K.length] * 9) / 15; F[i] = (Math.abs((u % 1) - 0.5) + Math.abs((v % 1) - 0.5)) * 3.4; } // 一刀一刀的凹面
    layersOf(a).forEach((l, i) => { const f = mix(hex(l.f), WOOD, l.tag === 'cloth' ? 0.2 : 0.2); drop(c, l, rgb(f), 24, 9, 15, 0.6); const key = l.f; if (!tex.has(key)) { if (tex.size > 1) tex.clear(); tex.set(key, wood(i + 2, f)); } c.save(); c.clip(l.p); c.drawImage(tex.get(key), 0, 0, W, H); c.lineWidth = 6; c.strokeStyle = 'rgba(90,50,30,.38)'; c.stroke(l.p); c.restore(); lit(c, l, { depth: 0.6, k: 0.85, dark: [90, 44, 24], gloss: 0.12, shine: 18, bump: F, rough: 0.3 }); });
    folds(c, 'rgba(90,50,30,.4)', 7); c.save(); c.translate(2, 4); folds(c, 'rgba(255,226,180,.26)', 3); c.restore(); details(c, a);
  },
};
// 順序就是「換一張圖」的順序；動物和材質都只出現一次
export const PEARLS = [['shiba', 'oil'], ['otter', 'clay'], ['giraffe', 'glass'], ['fox', 'water'], ['hamster', 'felt'], ['seal', 'ceramic'], ['panda', 'ink'], ['lion', 'stitch'], ['elephant', 'mosaic'], ['raccoon', 'paper'], ['sloth', 'knit'], ['capybara', 'wood']];
export function paintPearl(c, v, r) { const [who, how] = PEARLS[v]; MATERIAL[how](c, ANIMALS[who], r); }
