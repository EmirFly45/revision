// Les évaluations de Mehdi : la carte de l'accueil, la liste, et l'écran d'une évaluation avec ses leçons pour réviser.
// Le texte de chaque évaluation est celui donné par le parent, mot pour mot.
import { h, add, btn, plural } from '../core/ui.js';
import { child, list } from '../core/store.js';
import { dayKey } from '../core/foxes.js';
import { EVALUATIONS, EVAL_LESSONS } from '../content/evaluations-mehdi.js';
import { ENGLISH1 } from '../content/english1.js';

const LESSONS = new Map([...ENGLISH1, ...EVAL_LESSONS].map(l => [l.id, l]));
const mine = () => child() === 'mehdi' ? EVALUATIONS : [];
const noon = key => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
const daysLeft = e => Math.round((noon(e.day) - noon(dayKey(Date.now()))) / 864e5);
const when = e => { const n = daysLeft(e); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n > 1 ? `dans ${n} jours` : 'c’est passé'; };
export const upcoming = () => mine().filter(e => daysLeft(e) >= 0);
/** Les leçons des évaluations des 7 prochains jours, la plus proche d'abord : le programme du jour en prend toujours une. */
export const soonLessons = () => [...new Set(upcoming().filter(e => daysLeft(e) <= 7).flatMap(e => e.lessons))];
const revised = id => list('attempt').some(a => a.lessonId === id);

const row = (e, next) => h('a', { class: `ev ${next ? 'next' : ''}`, href: `#/evaluation/${e.id}` },
  h('span', { class: 'when' }, `${next ? '⭐ ' : ''}${e.date} · ${when(e)}`), h('strong', {}, e.text));

/** Chez le parent : toutes les évaluations à venir, ce que l'enfant a déjà révisé, et l'ajout à l'agenda du téléphone. */
export function parentEvalCard() {
  const next = upcoming();
  if (!next.length) return null;
  return h('section', { class: 'card' }, h('h2', {}, '📅 Ses évaluations'), next.map((e, i) => {
    const ls = e.lessons, done = ls.filter(revised).length;
    return h('a', { class: `ev ${i === 0 ? 'next' : ''}`, href: `#/evaluation/${e.id}` }, h('span', { class: 'when' }, `${e.date} · ${when(e)}`), h('strong', {}, e.text),
      h('small', {}, done ? `Révisé : ${done} leçon${done > 1 ? 's' : ''} sur ${ls.length}` : `Pas encore révisé (${plural(ls.length, 'leçon prévue', 'leçons prévues')})`));
  }), h('a', { class: 'btn', href: 'agenda/evaluations-mehdi.ics' }, '📅 Ajouter à mon agenda'),
  h('p', { class: 'hint' }, 'Votre téléphone propose d’ajouter toutes les évaluations à votre calendrier, avec un rappel la veille à 18 h.'));
}

/** Sur l'accueil : les trois prochaines évaluations. Rien quand il n'y en a pas. */
export function evalCard() {
  const next = upcoming();
  if (!next.length) return null;
  return h('section', { class: 'card' }, h('h2', {}, '📅 Mes évaluations'), next.slice(0, 3).map((e, i) => row(e, i === 0)),
    next.length > 3 ? h('a', { class: 'btn soft', href: '#/evaluations' }, `Voir les ${next.length} évaluations`) : null);
}

export function evaluationsView(root) {
  const next = upcoming(), past = mine().filter(e => daysLeft(e) < 0);
  add(root, h('h1', {}, '📅 Mes évaluations'),
    next.length ? h('section', { class: 'card' }, next.map((e, i) => row(e, i === 0))) : h('p', { class: 'info' }, 'Aucune évaluation à venir.'),
    past.length ? h('section', { class: 'card' }, h('h2', {}, 'Déjà passées'), past.map(e => row(e))) : null);
}

export function evaluationView(root, id) {
  const e = mine().find(x => x.id === id);
  if (!e) return evaluationsView(root);
  const ls = e.lessons.map(x => LESSONS.get(x)).filter(Boolean), done = ls.filter(l => revised(l.id)).length;
  add(root, h('p', { class: 'crumb' }, `📅 ${e.date} · ${when(e)}`), h('h1', {}, e.text),
    h('div', { class: 'info' }, h('strong', {}, 'Mon plan pour réviser'), h('br'),
      ls.length > 3 ? 'Une ou deux petites leçons par jour. Tu peux refaire une leçon autant de fois que tu veux.' : 'Une petite leçon par jour. Tu peux refaire une leçon autant de fois que tu veux.'),
    ls.length > 1 && done ? h('p', {}, `${plural(done, 'leçon déjà travaillée', 'leçons déjà travaillées')} sur ${ls.length}.`) : null,
    ls.map((l, i) => h('article', { class: 'card lesson ev-lesson' }, h('h3', {}, `${i + 1}. ${l.title}`),
      h('small', {}, `${revised(l.id) ? '✅ Déjà travaillée · ' : ''}${plural(l.items?.length ?? 0, 'question', 'questions')}`),
      btn(revised(l.id) ? 'Réviser encore' : 'Réviser', () => { location.hash = `#/lecon/${l.id}`; }, revised(l.id) ? 'soft' : ''))));
}
