// Tous les chiffres se recalculent à partir des réponses enregistrées (« attempts »).
// Réponse : { at, subject, lessonId, lessonTitle, notion, itemId, correct, retry, mode, sessionId }
export const DAY = 86_400_000;
const MIN = 5;      // en dessous de 5 questions, comparer n'a pas de sens
const STABLE = 5;   // un écart de moins de 5 points est considéré comme stable

const group = (list, key) => {
  const m = new Map();
  for (const x of list) { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }
  return m;
};

/** Seul le premier essai compte. La préparation et les reprises après erreur ne changent pas le pourcentage. */
export const counted = a => a.filter(x => !x.retry && x.mode !== 'preparation');

export function totals(list) {
  const total = list.length, correct = list.filter(x => x.correct).length;
  return { total, correct, rate: total ? Math.round(100 * correct / total) : null };
}

function compare(recent, previous, basis) {
  const r = totals(recent), p = totals(previous);
  // L'écart est calculé sur les pourcentages affichés : le parent peut le vérifier de tête.
  const delta = r.rate - p.rate;
  return { status: delta >= STABLE ? 'up' : delta <= -STABLE ? 'down' : 'stable', delta, recent: r, previous: p, basis };
}

/** Score d'évolution, en points : 7 derniers jours contre les 7 jours d'avant ; sinon dernière séance
 *  contre la séance d'avant DE LA MÊME LEÇON (comparer du français à de l'anglais n'aurait pas de sens). */
export function evolution(attempts, now = Date.now()) {
  const a = counted(attempts);
  const recent = a.filter(x => x.at > now - 7 * DAY), previous = a.filter(x => x.at <= now - 7 * DAY && x.at > now - 14 * DAY);
  if (recent.length >= MIN && previous.length >= MIN) return compare(recent, previous, 'week');
  const end = l => Math.max(...l.map(x => x.at));
  const s = [...group(a, x => x.sessionId).values()].filter(g => g.length >= MIN).sort((p, q) => end(q) - end(p));
  for (const g of s) {
    const before = s.find(o => end(o) < end(g) && o[0].lessonId === g[0].lessonId);
    if (before) return { ...compare(g, before, 'session'), lessonTitle: g.at(-1).lessonTitle };
  }
  return { status: 'none', delta: null, recent: totals(a), previous: null, basis: null };
}

/** Semaines de 7 jours glissants, de la plus ancienne à la plus récente. */
export function weekly(attempts, n = 6, now = Date.now()) {
  const a = counted(attempts);
  return Array.from({ length: n }, (_, i) => {
    const end = now - (n - 1 - i) * 7 * DAY, start = end - 7 * DAY;
    return { start, end, ...totals(a.filter(x => x.at > start && (x.at <= end || i === n - 1))) };
  });
}

export function byLesson(attempts, now = Date.now()) {
  return [...group(attempts, x => x.lessonId)].map(([id, all]) => {
    const last = all.reduce((p, x) => x.at > p.at ? x : p);
    return {
      id, title: last.lessonTitle, subject: last.subject, last: last.at, ...totals(counted(all)),
      prepared: all.filter(x => x.mode === 'preparation' && !x.retry).length, evolution: evolution(all, now),
    };
  }).sort((a, b) => b.last - a.last);
}

/** Notion à revoir : moins de 70 % sur les 6 derniers essais (au moins 2 essais). */
export function toReview(attempts) {
  return [...group(counted(attempts), x => x.lessonId + '|' + x.notion).values()].map(l => {
    const recent = [...l].sort((a, b) => a.at - b.at).slice(-6), last = recent.at(-1);
    return { lessonId: last.lessonId, lessonTitle: last.lessonTitle, subject: last.subject, notion: last.notion, ...totals(recent) };
  }).filter(n => n.total >= 2 && n.rate < 70).sort((a, b) => a.rate - b.rate);
}
