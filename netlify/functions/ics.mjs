import { getStore } from '@netlify/blobs';
const f = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '');
const esc = (s) => String(s || '').replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
export default async (req, ctx) => {
  if (!process.env.ICS_TOKEN || ctx.params.token !== process.env.ICS_TOKEN) return new Response('', { status: 404 });
  const rows = (await getStore('portale').get('presenze', { type: 'json' })) || [];
  const ev = rows.filter((r) => !r.eliminato && r.entrata && r.uscita).map((r) =>
    `BEGIN:VEVENT\r\nUID:${esc(r.id)}@joneshouse18f\r\nDTSTAMP:${f(r.modificato || r.entrata)}\r\nDTSTART:${f(r.entrata)}\r\nDTEND:${f(r.uscita)}\r\nSUMMARY:${esc(r.luogo)}\r\nDESCRIPTION:${esc(r.note)}\r\nEND:VEVENT`);
  return new Response(`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//JonesHouse 18F//IT\r\nX-WR-CALNAME:JonesHouse 18F\r\n${ev.join('\r\n')}\r\nEND:VCALENDAR`, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
export const config = { path: '/api/ics/:token' };
