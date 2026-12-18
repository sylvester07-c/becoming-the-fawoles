import type { WeddingEvent } from '../config/wedding';

function escapeIcs(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function utcDate(value: string) {
  return new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function createCalendarEvent(event: WeddingEvent) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Becoming the Fawoles//Wedding//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}-2027@becoming-the-fawoles.local`,
    `DTSTAMP:${utcDate(new Date().toISOString())}`,
    `DTSTART:${utcDate(event.date)}`,
    `SUMMARY:${escapeIcs(`Favour & Oluwatobiloba — ${event.title}`)}`,
    `LOCATION:${escapeIcs(`${event.venue}, ${event.address}`)}`,
    `DESCRIPTION:${escapeIcs('Together in love, united in Christ, for His glory.')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  // RFC 5545 requires CRLF line endings and folding at 75 UTF-8 octets.
  const encoder = new TextEncoder();
  const folded = lines.map((line) => {
    let result = '';
    let length = 0;
    for (const char of line) {
      const bytes = encoder.encode(char).length;
      if (length + bytes > 75) {
        result += '\r\n ';
        length = 1;
      }
      result += char;
      length += bytes;
    }
    return result;
  });
  return folded.join('\r\n') + '\r\n';
}

export function downloadCalendar(event: WeddingEvent) {
  const blob = new Blob([createCalendarEvent(event)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `favour-and-oluwatobiloba-${event.id}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
