// Notes sur 10 : à la fin d'une série, dans « Mes progrès » et dans le suivi du parent.
import { h, s, accordion, fmtDate } from '../core/ui.js';
import { list } from '../core/store.js';
import { subject } from '../content/subjects.js';
import { seriesNotes, noteOf, bulletin, generalMean } from '../core/score.js';

const fr = n => String(n).replace('.', ',');
const show = n => `${fr(n)} / 10`;
const tone = n => n >= 8 ? '🌟' : n >= 5 ? '🌿' : '🌱';
const points = d => `${fr(Math.abs(d))} ${Math.abs(d) >= 2 ? 'points' : 'point'}`;

/** Les notes d'anglais viennent des leçons du livre, pas des cours importés. */
const bookAttempts = () => list('attempt').filter(a => a.subject !== 'en' || !a.lessonId.startsWith('lecon-'));
export const myNotes = () => seriesNotes(bookAttempts());

/** Note de la série qui vient de se terminer, comparée à la précédente de la même leçon. */
export function endNote({ good, total }, sessionId) {
  const note = noteOf(good, total);
  if (note == null) return null;
  const all = myNotes(), me = all.find(n => n.id === sessionId), before = me && all.filter(n => n.title === me.title && n.at < me.at).at(-1);
  const d = before ? note - before.note : null;
  return h('div', { class: 'note' }, h('span', {}, 'Ta note'), h('strong', { class: 'big' }, show(note)),
    h('p', {}, d == null ? (note >= 8 ? 'Très beau résultat !' : 'C’est ton point de départ. Tu peux refaire une série pour progresser.')
      : d > 0 ? `📈 C’est ${points(d)} de plus que la dernière fois. Bravo !`
        : d === 0 && note === 10 ? '🌟 Encore un sans-faute. Bravo !'
        : d === 0 ? 'C’est la même note que la dernière fois. Ton travail est régulier.'
          : `La dernière fois, tu avais ${show(before.note)}. Les mots ou les phrases étaient peut-être nouveaux : refais une série pour remonter.`));
}

/** Bulletin, moyenne générale, courbe des dernières séries et liste des notes. */
export function notesSection(parent = false) {
  const notes = myNotes(), all = bulletin(bookAttempts()), general = generalMean(all), title = parent ? 'Son bulletin' : 'Mon bulletin';
  if (!all.length) return h('section', { class: 'card' }, h('h2', {}, title), h('p', {}, parent ? 'Les notes apparaîtront après la première série d’exercices.' : 'Termine une série d’exercices pour voir ta première note.'));
  const avg = l => l.reduce((a, n) => a + n.note, 0) / l.length, d = notes.length >= 10 ? Math.round(10 * (avg(notes.slice(-5)) - avg(notes.slice(-10, -5)))) / 10 : null;
  return h('section', { class: 'view' }, h('h2', {}, title),
    h('section', { class: 'note' }, h('span', {}, 'Moyenne générale'), h('strong', { class: 'big' }, general == null ? 'À venir' : show(general)),
      d == null ? null : h('p', {}, d > 0 ? `📈 Les 5 dernières séries : ${points(d)} de plus que les 5 d’avant.` : d === 0 ? 'Les dernières séries sont régulières.' : `Les 5 dernières séries : ${points(d)} de moins que les 5 d’avant.${parent ? '' : ' Continue, ça va remonter.'}`)),
    ...all.map(b => h('section', { class: 'card' }, h('h3', {}, `${subject(b.subject).icon} ${subject(b.subject).label}`),
      h('ul', { class: 'marks' }, b.skills.map(k => row(k.label, k.note)), h('li', { class: 'mean' }, h('span', {}, 'Moyenne'), h('strong', {}, b.mean == null ? 'À venir' : show(b.mean)))),
      b.lessons.length ? accordion('Notes par leçon', h('ul', { class: 'marks' }, b.lessons.map(k => row(k.title, k.note)))) : null)),
    h('p', { class: 'hint' }, 'Chaque note compte les 12 dernières réponses, au premier essai. Il faut au moins 4 réponses pour avoir une note.'),
    notes.length > 1 ? h('section', { class: 'card' }, h('h3', {}, parent ? 'Sa progression' : 'Ma progression'), curve(notes.slice(-10))) : null,
    notes.length ? accordion('Voir les dernières séries', h('ul', { class: 'marks' }, notes.slice(-8).reverse().map(n => row(`${n.title}, le ${fmtDate(n.at)}`, n.note)))) : null);
}
const row = (label, note) => h('li', {}, h('span', {}, label), h('strong', {}, note == null ? 'Bientôt' : `${tone(note)} ${show(note)}`),
  note == null ? null : h('div', { class: 'track', 'aria-hidden': 'true' }, h('div', { class: 'fill', style: `width:${note * 10}%` })));

function curve(notes) {
  const W = 340, H = 180, L = 34, R = 18, T = 22, B = 14, n = notes.length, x = i => L + i * (W - L - R) / (n - 1), y = v => T + (10 - v) * (H - T - B) / 10;
  const text = k => `${show(k.note)} : ${k.title}, le ${fmtDate(k.at)}.`, tip = h('p', { class: 'tip', 'aria-live': 'polite' }, 'Appuie sur un point pour voir le détail.');
  const step = (W - L - R) / (n - 1);
  return h('div', {}, h('p', {}, n === 10 ? 'Les 10 dernières notes, de la plus ancienne à la plus récente' : 'Les notes, de la plus ancienne à la plus récente'),
    s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': `Courbe des notes sur 10 : ${notes.map(k => fr(k.note)).join(', ')}` },
      [0, 5, 10].map(v => s('g', {}, s('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid' }), s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, String(v)))),
      s('polyline', { points: notes.map((k, i) => `${x(i)},${y(k.note)}`).join(' '), fill: 'none', stroke: 'var(--primaire)', 'stroke-width': 2, 'stroke-linejoin': 'round' }),
      notes.map((k, i) => s('circle', { cx: x(i), cy: y(k.note), r: 5, fill: 'var(--primaire)', stroke: 'var(--carte)', 'stroke-width': 2 })),
      s('text', { x: x(n - 1) + 6, y: y(notes.at(-1).note) - 10, 'text-anchor': 'end' }, fr(notes.at(-1).note)),
      notes.map((k, i) => s('rect', { x: x(i) - step / 2, y: 0, width: step, height: H, fill: 'transparent', onpointerenter: () => { tip.textContent = text(k); }, onclick: () => { tip.textContent = text(k); } }))), tip);
}
