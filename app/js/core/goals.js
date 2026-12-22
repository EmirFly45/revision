// Objectifs fixés par le parent (par exemple : terminer l'Unit 1 pendant les vacances).
// Pur : aucun écran ici. Une leçon est terminée quand chacune de ses questions a été réussie au moins une fois.
import { ENGLISH1 } from '../content/english1.js';

export const PRESETS = {
  unit1: { title: 'Terminer l’Unit 1', en: 'Finish Unit 1', lessons: () => ENGLISH1 },
};
export const GOAL_ID = 'objectif:actuel';

/** Avancement : par leçon, puis en tout. fullLesson donne les questions d'une leçon. */
export function goalProgress(goal, attempts, fullLesson) {
  const preset = PRESETS[goal?.preset];
  if (!preset) return null;
  const right = new Set(attempts.filter(a => a.correct).map(a => a.itemId));
  const lessons = preset.lessons().map(l => {
    const ids = (fullLesson(l).items ?? []).map(i => i.id), done = ids.filter(id => right.has(id)).length;
    return { id: l.id, title: l.title, done, total: ids.length, finished: ids.length > 0 && done === ids.length };
  });
  const done = lessons.reduce((s, l) => s + l.done, 0), total = lessons.reduce((s, l) => s + l.total, 0);
  return { ...preset, lessons, done, total, finishedLessons: lessons.filter(l => l.finished).length, next: lessons.find(l => !l.finished) ?? null, complete: lessons.every(l => l.finished) };
}

/** Jours qui restent jusqu'à la date choisie, aujourd'hui compris (jamais moins de 0). */
export function daysLeft(until, now = Date.now()) {
  if (!until) return null;
  const end = new Date(`${until}T23:59:59`).getTime();
  return Math.max(0, Math.ceil((end - now) / 86_400_000));
}
/** Questions à réussir par jour pour finir à temps (au moins 1 tant qu'il reste quelque chose). */
export const perDay = (left, days) => left <= 0 ? 0 : Math.ceil(left / Math.max(1, days));
