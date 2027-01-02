// Le fichier d'agenda des évaluations de Mehdi : node tools/agenda.mjs
// Le parent le touche dans son suivi : l'iPhone propose d'ajouter toutes les évaluations à son calendrier.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { EVALUATIONS } from '../app/js/content/evaluations-mehdi.js';

export const AGENDA = new URL('../app/agenda/evaluations-mehdi.ics', import.meta.url);
const esc = t => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
// Une ligne d'agenda ne dépasse pas 75 octets : la suite passe à la ligne, précédée d'une espace.
function fold(line) {
  const out = []; let cur = '', size = 0;
  for (const ch of line) { const n = Buffer.byteLength(ch); if (size + n > (out.length ? 74 : 75)) { out.push(cur); cur = ''; size = 0; } cur += ch; size += n; }
  return [...out, cur].join('\r\n ');
}
const next = day => { const d = new Date(Date.UTC(...day.split('-').map((v, i) => +v - (i === 1)))); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10).replaceAll('-', ''); };

export function agenda() {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Revision//Evaluations de Mehdi//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Évaluations de Mehdi'];
  for (const e of EVALUATIONS) lines.push('BEGIN:VEVENT', `UID:${e.id}-${e.day}@revision-mehdi`, 'DTSTAMP:20270102T000000Z',
    `DTSTART;VALUE=DATE:${e.day.replaceAll('-', '')}`, `DTEND;VALUE=DATE:${next(e.day)}`,
    `SUMMARY:${esc(`Mehdi : ${e.text}`)}`, `DESCRIPTION:${esc(`Évaluation de Mehdi, ${e.date}. Il révise dans l’application Révision.`)}`,
    'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(`Demain, Mehdi : ${e.text}`)}`, 'TRIGGER:-PT6H', 'END:VALARM', 'END:VEVENT');
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) { writeFileSync(AGENDA, agenda()); console.log('Agenda écrit :', EVALUATIONS.length, 'évaluations'); }
