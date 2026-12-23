// 把節日匯出成行事曆檔（.ics），手機行事曆會在當天提醒，網頁不用一直開著。
const pad = (n) => String(n).padStart(2, '0');

import { t, tr } from './i18n.js';

export function icsFor(occasions) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//greeting-helper//zh-TW', 'CALSCALE:GREGORIAN'];
  for (const o of occasions) {
    const d = o.date.replace(/-/g, '');
    const next = new Date(o.date + 'T12:00:00Z');
    next.setUTCDate(next.getUTCDate() + 1);
    const end = `${next.getUTCFullYear()}${pad(next.getUTCMonth() + 1)}${pad(next.getUTCDate())}`;
    lines.push('BEGIN:VEVENT', `UID:${o.id}-${d}@greeting-helper`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${end}`,
      t`SUMMARY:${tr(o.kind === 'any' ? o.wish : o.name).replace(/[\\,;]/g, ' ')}：記得傳問候`, t`DESCRIPTION:打開問候小幫手，看看今天要問候誰。`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', t`DESCRIPTION:今天記得傳問候`, 'TRIGGER:PT9H', 'END:VALARM',
      'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return new Blob([lines.join('\r\n')], { type: 'text/calendar' });
}
