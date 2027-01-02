// Les séries jour par jour : la semaine sur l'accueil, le calendrier du mois dans « Progrès » et chez le parent.
// Une journée sautée ne fait rien perdre : on recommence simplement une nouvelle suite.
import { h, add, btn, plural } from '../core/ui.js';
import { list } from '../core/store.js';
import { days, dayKey, streak } from '../core/foxes.js';
import { ENGLISH1 } from '../content/english1.js';
import { LINA_FR } from '../content/lina-fr.js';
import { LINA_P5 } from '../content/lina-p5.js';
import { ARABE, ARABE_MEHDI, ISLAM } from '../content/arabe-islam.js';
import { COURS } from '../content/vocab-cours.js';
import { EVAL_LESSONS } from '../content/evaluations-mehdi.js';
import { EXAMPLES } from '../content/lessons.js';

/**
 * Tout le travail de l'élève : les réponses aux questions, et aussi les étapes de leçon terminées
 * (fiche, cartes, oral…) qui n'ont pas de question. Une leçon travaillée un jour compte pour une série ce jour-là.
 */
function work() {
  const known = new Map([...ENGLISH1, ...COURS, ...EVAL_LESSONS, ...LINA_FR, ...LINA_P5, ...ARABE, ...ARABE_MEHDI, ...ISLAM, ...EXAMPLES, ...list('lesson')].map(l => [l.id, l]));
  const steps = list('step').filter(s => s.day && known.has(s.lessonId)).map(s => {
    const [y, m, d] = s.day.split('-').map(Number), noon = new Date(y, m - 1, d, 12).getTime(), l = known.get(s.lessonId);
    return { at: dayKey(s.updatedAt) === s.day ? s.updatedAt : noon, sessionId: `lecon:${s.day}:${s.lessonId}`, lessonTitle: l.title, subject: l.subject, mode: 'preparation', step: true };
  });
  // Une leçon déjà comptée par ses questions ce jour-là n'est pas comptée deux fois.
  const atts = list('attempt'), seen = new Set(atts.map(a => `${dayKey(a.at)}:${a.lessonId}`));
  return [...atts, ...steps.filter(s => !seen.has(`${dayKey(s.at)}:${s.sessionId.split(':').slice(2).join(':')}`))];
}

const WEEK = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const level = n => n >= 3 ? 3 : n;
const dateOf = key => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const longDate = key => { const d = dateOf(key); return `${WEEK[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const hour = at => { const d = new Date(at); return `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`; };

function streakText(st) {
  if (!st.current) return st.total ? 'Fais une série aujourd’hui pour commencer une nouvelle suite.' : 'Fais ta première série pour allumer ta suite de jours.';
  const run = `🐾 ${plural(st.current, 'jour', 'jours')} de suite`;
  return st.waiting ? `${run}. Fais une série aujourd’hui pour la continuer.` : `${run}. Bravo !`;
}

/** Les 7 jours de la semaine en cours, du lundi au dimanche. */
export function weekStrip() {
  const all = work(), d = days(all), st = streak(all), now = new Date(), monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7, 12);
  const today = dayKey(Date.now());
  return h('a', { class: 'card week', href: '#/series' },
    h('h2', {}, '🗓️ Mes séries de la semaine'),
    h('div', { class: 'week-row' }, WEEK.map((name, i) => {
      const key = dayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i, 12).getTime()), n = d.get(key)?.length ?? 0;
      return h('span', { class: `wday ${key === today ? 'today' : ''}`, 'aria-label': `${name} : ${n ? plural(n, 'série', 'séries') : 'pas de série'}` },
        h('small', { 'aria-hidden': 'true' }, name.charAt(0).toUpperCase()), h('span', { class: `dot l${level(n)}`, 'aria-hidden': 'true' }, n ? (n > 1 ? String(n) : '🐾') : ''));
    })),
    h('p', {}, streakText(st)),
    st.best > 1 ? h('small', {}, `Ta meilleure suite : ${plural(st.best, 'jour', 'jours')}.`) : null);
}

/** Calendrier d'un mois : chaque jour montre le nombre de séries ; un toucher montre le détail. */
export function calendar({ parent = false } = {}) {
  const all = work(), d = days(all), today = dayKey(Date.now()), box = h('div', { class: 'calendar' });
  let month = new Date(); month = new Date(month.getFullYear(), month.getMonth(), 1, 12);
  let chosen = d.has(today) ? today : null;
  const detail = h('div', { class: 'day-detail', 'aria-live': 'polite' });
  const showDay = key => {
    chosen = key;
    const list = d.get(key) ?? [];
    detail.replaceChildren(h('h3', {}, longDate(key).replace(/^./, c => c.toUpperCase())),
      list.length ? h('ul', { class: 'list' }, list.map(s => h('li', {},
        h('strong', {}, s.title), ' : ',
        s.total ? `${plural(s.good, 'bonne réponse', 'bonnes réponses')} du premier coup sur ${s.total}` : s.id.startsWith('lecon:') ? plural(s.questions, 'étape de la leçon faite', 'étapes de la leçon faites') : plural(s.questions, 'réponse', 'réponses'),
        parent ? (s.id.startsWith('lecon:') ? ` (vers ${hour(s.start)})` : ` (à ${hour(s.start)}, ${plural(s.questions, 'réponse', 'réponses')} avec les reprises)`) : ''))) : h('p', {}, 'Pas de série ce jour-là. C’est un jour de repos.'));
    draw();
  };
  const draw = () => {
    const y = month.getFullYear(), m = month.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, count = new Date(y, m + 1, 0).getDate();
    let inMonth = 0, series = 0;
    const cells = [...Array(first)].map(() => h('span', { class: 'cal-empty', 'aria-hidden': 'true' }));
    for (let day = 1; day <= count; day++) {
      const key = dayKey(new Date(y, m, day, 12).getTime()), n = d.get(key)?.length ?? 0;
      if (n) { inMonth++; series += n; }
      cells.push(h('button', { type: 'button', class: `cal-day l${level(n)} ${key === today ? 'today' : ''} ${key === chosen ? 'chosen' : ''}`, 'aria-label': `${day} ${MONTHS[m]} : ${n ? plural(n, 'série', 'séries') : 'pas de série'}`, onclick: () => showDay(key) },
        h('span', {}, String(day)), n ? h('small', { 'aria-hidden': 'true' }, n > 1 ? `🐾${n}` : '🐾') : null));
    }
    const now = new Date();
    box.replaceChildren(
      h('div', { class: 'cal-head' },
        btn('‹', () => { month = new Date(y, m - 1, 1, 12); draw(); }, 'soft small', { 'aria-label': 'Mois précédent' }),
        h('strong', {}, `${MONTHS[m].replace(/^./, c => c.toUpperCase())} ${y}`),
        btn('›', () => { month = new Date(y, m + 1, 1, 12); draw(); }, 'soft small', { 'aria-label': 'Mois suivant', disabled: y === now.getFullYear() && m === now.getMonth() })),
      h('div', { class: 'cal-grid' }, WEEK.map(w => h('span', { class: 'cal-wd', 'aria-hidden': 'true' }, w.charAt(0).toUpperCase())), cells),
      h('p', { class: 'hint' }, `Ce mois-ci : ${plural(inMonth, 'jour', 'jours')} avec au moins une série, ${plural(series, 'série', 'séries')} en tout.`),
      h('div', { class: 'cal-legend', 'aria-hidden': 'true' }, h('span', { class: 'dot l1' }, '🐾'), ' 1 série ', h('span', { class: 'dot l2' }, '2'), ' 2 séries ', h('span', { class: 'dot l3' }, '3'), ' 3 séries ou plus'),
      detail);
  };
  draw();
  if (chosen) showDay(chosen);
  return box;
}

/** Bloc complet : la suite en cours, la meilleure, puis le calendrier. */
export function seriesSection({ parent = false } = {}) {
  const all = work(), st = streak(all);
  const tile = (label, value) => h('div', { class: 'stat' }, h('span', {}, label), h('strong', {}, String(value)));
  return h('section', { class: 'card series' }, h('h2', {}, parent ? '🗓️ Séries jour par jour' : '🗓️ Mes séries jour par jour'),
    h('p', {}, streakText(st)),
    h('div', { class: 'tiles-stat' }, tile('Jours de suite', st.current), tile('Meilleure suite', st.best), tile('Jours travaillés en tout', st.total), tile('Séries aujourd’hui', st.today)),
    parent ? h('p', { class: 'hint' }, 'Une série est une suite de questions faite d’un coup, ou une leçon travaillée (fiche, cartes, oral…). Touchez un jour pour voir le détail. Un jour sauté ne retire rien : la suite recommence simplement.') : null,
    calendar({ parent }));
}

export function seriesView(root) {
  add(root, h('h1', {}, '🗓️ Mes séries'), seriesSection());
}
