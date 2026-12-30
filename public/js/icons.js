// 按鈕上的小圖示：同一種畫法（24 格、線寬 1.8、圓角線頭），顏色跟著按鈕文字。
const CLOUD = 'M7.5 15.5a4 4 0 0 1-.4-8 5.2 5.2 0 0 1 10-.4 4.2 4.2 0 0 1-.6 8.4z';
const PATHS = {
  any: '<path d="M4 6.5h16v11H4z"/><path d="m4.5 7 7.500 6 7.500-6"/>', // 信封
  birthday: '<path d="M4.500 20v-7h15v7M3 20h18M4.500 16c2.500 1.800 5 1.800 7.500 0s5 1.800 7.500 0M12 13V9.500M12 6.500V4.500"/>', // 蛋糕
  congrats: '<path d="M8 4h8v5.500a4 4 0 0 1-8 0zM8 5.500H4.500c0 3 1.300 4.700 3.800 5M16 5.500h3.500c0 3-1.300 4.700-3.800 5M12 13.500V18M8.500 20h7"/>', // 獎盃
  sunny: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
  cloudy: `<path transform="translate(0 1)" d="${CLOUD}"/>`,
  windy: '<path d="M3 9h10.500a2.500 2.500 0 1 0-2.400-3.200M3 13h15a2.500 2.500 0 1 1-2.400 3.200M3 17h7.500"/>',
  cold: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.800 4.500 12 6.500l2.200-2M9.800 19.500l2.200-2 2.200 2"/>', // 雪花
  rain: `<path transform="translate(0 -1.500)" d="${CLOUD}"/><path d="m8.500 17-1 3M12.500 17l-1 3M16.500 17l-1 3"/>`,
  hot: '<path d="M10 14.200V5.500a2 2 0 0 1 4 0v8.700a4 4 0 1 1-4 0zM12 9v8M17.500 6h2.500M17.500 9.500H20"/>', // 溫度計
  calendar: '<rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M12 12.500v5M9.500 15h5"/>',
};
export function icon(name) {
  const box = document.createElement('span');
  box.className = 'icon'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${PATHS[name] || ''}</svg>`;
  return box;
}

// 等 AI 時轉的小白花，配色和標誌一樣；做完時換成打勾（動畫在 style.css 的 #busy）
const PETAL = 'M12 12C8.800 10.200 8 6 9.700 3.900c.7-.9 1.700-.8 2.300-.1.6-.7 1.600-.8 2.300.1C16 6 15.200 10.200 12 12z';
export function waitFlower() {
  const box = document.createElement('span');
  box.className = 'wait'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26"><g class="flower"><g fill="#FBF9F6" stroke="#A89C8C" stroke-width=".9" stroke-linejoin="round">${
    [0, 72, 144, 216, 288].map((r) => `<path transform="rotate(${r} 12 12)" d="${PETAL}"/>`).join('')}</g><circle cx="12" cy="12" r="2.300" fill="#CFA24E"/></g><g class="tick"><circle cx="12" cy="12" r="10"/><path pathLength="1" d="m7.500 12.300 3.100 3.100 6-6.500"/></g></svg>`;
  return box;
}
