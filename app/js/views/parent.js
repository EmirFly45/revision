import { h, add, s, accordion, btn, plural, fmtDate } from '../core/ui.js';
import { list, get, remove, childName, child } from '../core/store.js';
import { LINA_FR } from '../content/lina-fr.js';
import { LINA_P5 } from '../content/lina-p5.js';
import { withExtras, extrasWanted } from '../learn/extras.js';
import { SUBJECTS } from '../content/subjects.js';
import { totals, counted, evolution, weekly, byLesson, toReview, DAY } from '../core/score.js';
import { badge, stat } from './student.js';
import { parentWords, parentSpelling } from './words.js';
import { notesSection } from './notes.js';
import { parentFoxes } from './foxes.js';
import { seriesSection } from './days.js';
import { parentEvalCard } from './evaluations.js';

const sign = n => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0';
const pts = n => `${sign(n)} ${Math.abs(n) > 1 ? 'points' : 'point'}`;
const WORD = { up: '▲ En progrès', stable: '● Stable', down: '▼ En baisse' };
const explain = e => e.status === 'none' ? 'L’évolution s’affiche après deux séances d’au moins 5 questions sur la même leçon, ou après deux semaines de travail.'
  : `${e.recent.rate} % de réussite ${e.basis === 'week' ? 'ces 7 derniers jours' : `à la dernière séance de la leçon ${e.lessonTitle}`}, contre ${e.previous.rate} % ${e.basis === 'week' ? 'les 7 jours d’avant' : 'à la séance d’avant'}.`;
const trend = e => h('span', { class: `trend ${e.status}` }, e.status === 'none' ? 'Évolution pas encore mesurable' : `${WORD[e.status]} (${pts(e.delta)})`);

let period = 30;
export function dashboard(root) {
  const attempts = list('attempt'), name = get('reglages')?.name || childName(), e = evolution(attempts);
  add(root, h('h1', {}, `Suivi de ${name}`), parentEvalCard());
  if (!attempts.length) { add(root, h('section', { class: 'card' }, h('h2', {}, 'Aucune réponse pour le moment'), h('p', {}, 'Les résultats apparaîtront ici dès les premiers exercices faits sur l’un des deux téléphones.'))); return; }

  add(root, h('section', { class: 'card hero' }, h('span', {}, 'Score d’évolution'), h('strong', { class: 'big' }, e.status === 'none' ? 'À venir' : pts(e.delta)), e.status !== 'none' && h('span', { class: 'trend' }, WORD[e.status]), h('p', {}, explain(e))));

  const inPeriod = attempts.filter(a => !period || a.at > Date.now() - period * DAY), all = counted(inPeriod), t = totals(all), prep = inPeriod.filter(a => a.mode === 'preparation' && !a.retry).length;
  add(root, h('div', { class: 'filter', role: 'group', 'aria-label': 'Période affichée' }, [[7, '7 jours'], [30, '30 jours'], [0, 'Depuis le début']].map(([v, l]) => h('button', { type: 'button', class: `chip ${period === v ? 'sel' : ''}`, 'aria-pressed': String(period === v), onclick: () => { period = v; root.replaceChildren(); dashboard(root); } }, l))),
    h('div', { class: 'tiles-stat' }, stat('Questions correctes', t.correct), stat('Questions faites', t.total), stat('Réussite', t.rate == null ? 'Aucune' : `${t.rate} %`), stat('Questions de préparation', prep)),
    h('p', { class: 'hint' }, 'Seul le premier essai de chaque question compte. La préparation du prochain cours est comptée à part.'));

  add(root, h('h2', {}, 'Tendance par matière'), chart(attempts));
  for (const sub of SUBJECTS) {
    const mine = attempts.filter(a => a.subject === sub.id);
    if (mine.length) { const ev = evolution(mine); add(root, h('section', { class: 'card' }, h('div', { class: 'row tight' }, badge(sub.id), trend(ev)), h('p', {}, explain(ev)))); }
  }

  if (child() === 'lina') add(root, extrasCard(attempts));
  add(root, notesSection(true), parentWords(), parentSpelling(), seriesSection({ parent: true }), parentFoxes());

  const weak = toReview(attempts.filter(a => a.subject !== 'en' || !a.lessonId.startsWith('lecon-'))); // en anglais, seulement le livre
  add(root, h('h2', {}, 'Points à revoir'), weak.length ? h('ul', { class: 'list' }, weak.slice(0, 8).map(n => h('li', {}, badge(n.subject), h('strong', {}, n.notion), h('span', {}, `${plural(n.correct, 'réponse correcte', 'réponses correctes')} sur les ${n.total} dernières. Leçon : ${n.lessonTitle}.`))))
    : h('p', { class: 'info' }, 'Aucune notion n’est sous 70 % de réussite pour le moment.'));

  add(root, h('h2', {}, 'Leçons travaillées'), ...byLesson(inPeriod).map(l => accordion(l.title, [badge(l.subject),
    h('p', {}, l.total ? `${plural(l.correct, 'question correcte', 'questions correctes')} sur ${l.total}, soit ${l.rate} % de réussite.` : `${plural(l.prepared, 'question de préparation faite', 'questions de préparation faites')}.`),
    h('p', {}, `Dernier travail le ${fmtDate(l.last)}.`), l.total ? [trend(evolution(attempts.filter(a => a.lessonId === l.id))), notions(inPeriod.filter(a => a.lessonId === l.id))] : null])));

  const free = list('answer').sort((a, b) => b.at - a.at);
  if (free.length) add(root, h('h2', {}, 'Réponses à vérifier ensemble'), h('p', {}, 'Ces réponses viennent de feuilles à préparer dont la correction n’est pas connue.'),
    h('ul', { class: 'list' }, free.slice(0, 15).map(a => h('li', {}, h('span', {}, a.prompt), h('strong', {}, a.answer), h('span', { class: 'hint' }, `${a.lessonTitle}, le ${fmtDate(a.at)}.`), btn('Vérifié', async () => { await remove(a.id); root.replaceChildren(); dashboard(root); }, 'soft small')))));
}

function notions(list) {
  const by = new Map();
  for (const a of counted(list)) by.set(a.notion, [...(by.get(a.notion) ?? []), a]);
  return h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ['Notion', 'Correctes', 'Faites', 'Réussite'].map(x => h('th', { scope: 'col' }, x)))),
    h('tbody', {}, [...by].map(([n, l]) => { const t = totals(l); return h('tr', {}, h('td', {}, n), h('td', {}, String(t.correct)), h('td', {}, String(t.total)), h('td', {}, `${t.rate} %`)); })));
}

/** Pourcentage de réussite par semaine : une ligne par matière, 6 semaines. */
function chart(attempts) {
  const series = SUBJECTS.map(x => ({ sub: x, data: weekly(attempts.filter(a => a.subject === x.id)) })).filter(x => x.data.some(d => d.total));
  if (!series.length) return h('p', { class: 'info' }, 'La courbe apparaîtra après les premières révisions.');
  const W = 340, H = 190, L = 40, R = 14, T = 12, B = 28, n = 6, x = i => L + i * (W - L - R) / (n - 1), y = v => T + (100 - v) * (H - T - B) / 100;
  const weeks = series[0].data, label = w => new Date(w.end).toLocaleDateString('fr-BE', { day: 'numeric', month: 'numeric' });
  const tip = h('p', { class: 'tip', 'aria-live': 'polite' }, 'Appuie sur une semaine pour voir les détails.');
  const cross = s('line', { y1: T, y2: H - B, class: 'cross', visibility: 'hidden' });
  const show = i => {
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
    const seen = series.filter(q => q.data[i].total);
    tip.textContent = `Semaine qui se termine le ${fmtDate(weeks[i].end)} : ${seen.length ? seen.map(q => `${q.sub.label} ${q.data[i].rate} % (${q.data[i].correct} sur ${q.data[i].total})`).join(', ') : 'aucune question faite'}.`;
  };
  const marks = series.map(({ sub, data }) => {
    const pts = data.map((d, i) => d.total ? [x(i), y(d.rate)] : null), c = `var(--${sub.css})`;
    // Une semaine sans travail n'est pas un zéro : les points existants sont reliés entre eux.
    return s('g', {}, s('polyline', { points: pts.filter(Boolean).map(p => p.join()).join(' '), fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
      pts.filter(Boolean).map(([a, b]) => s('circle', { cx: a, cy: b, r: 5, fill: c, stroke: 'var(--carte)', 'stroke-width': 2 })));
  });
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Pourcentage de réussite par semaine et par matière' },
    [0, 50, 100].map(v => s('g', {}, s('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid' }), s('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }, `${v} %`))),
    weeks.map((w, i) => s('text', { x: x(i), y: H - 8, 'text-anchor': i === n - 1 ? 'end' : 'middle' }, label(w))), cross, marks,
    weeks.map((_, i) => s('rect', { x: x(i) - 28, y: 0, width: 56, height: H, fill: 'transparent', onpointerenter: () => show(i), onclick: () => show(i) })));
  return h('section', { class: 'card' }, h('p', {}, 'Pourcentage de réussite, semaine par semaine'),
    h('p', { class: 'legend' }, series.map(({ sub }) => h('span', {}, h('i', { style: `background:var(--${sub.css})` }), sub.label))), svg, tip,
    accordion('Voir les chiffres dans un tableau', h('table', { class: 'data' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Semaine finissant le'), series.map(q => h('th', { scope: 'col' }, q.sub.label)))),
      h('tbody', {}, weeks.map((w, i) => h('tr', {}, h('td', {}, label(w)), series.map(q => h('td', {}, q.data[i].total ? `${q.data[i].rate} % (${q.data[i].correct} sur ${q.data[i].total})` : 'Pas de question'))))))));
}

/** Questions « En plus » (programme de 5e) : où elles sont proposées, où elles attendent. */
function extrasCard(attempts) {
  const off = LINA_FR.map(l => withExtras(l, attempts)).filter(l => l.extrasOff === 'difficile');
  const progs = [...LINA_FR, ...LINA_P5].filter(l => l.programme);
  return h('section', { class: 'card' }, h('h2', {}, '⭐ Questions et leçons « En plus »'),
    h('p', {}, 'Elles viennent du programme de 5e primaire, pas des fiches de la classe. Lina voit l’étiquette « En plus » sur les questions, et « Programme de 5e primaire » sur les leçons.'),
    h('p', {}, `${progs.length} leçons du programme complètent la farde : ${progs.map(l => l.title).join(', ')}. Elles passent après les fiches de la classe.`),
    !extrasWanted() ? h('p', {}, 'Elles sont retirées pour le moment (Réglages, Affichage).')
      : off.length ? [h('p', {}, 'Mises de côté parce que la leçon est encore difficile :'), h('ul', { class: 'list' }, off.map(l => h('li', {}, l.title)))]
      : h('p', {}, 'Elles sont proposées dans toutes les leçons de français.'));
}
