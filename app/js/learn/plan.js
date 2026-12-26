import { toReview, DAY } from '../core/score.js';

export const dayKey = (t = Date.now()) => {
  const d = new Date(t), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const stepId = (lessonId, step, day = dayKey()) => `pas:${day}:${lessonId}:${step}`;

const STEPS = {
  consignes: ['Je découvre les consignes', '🧭'], fiche: ['Je lis la fiche repère', '📄'], vocab: ['Je découvre les mots', '🖼️'], mots: ['Je m’entraîne sur les mots', '🧠'],
  anim: ['Je regarde la règle en action', '🎬'], questions: ['Je fais les exercices', '✏️'], oral: ['Je m’entraîne à parler', '🎤'],
  ecrire: ['Je trace les lettres', '✍️'], atelier: ['Je fabrique des syllabes', '🧩'],
};
/** Étapes réellement disponibles. En préparation, les mots et les consignes viennent AVANT les exercices. */
export function stepsOf(l) {
  // En arabe, tout est sur une seule page : écouter et dire les lettres du jour, une explication si besoin, les exercices,
  // l'écriture, puis les syllabes en bonus.
  const order = l.mode === 'preparation' ? ['vocab', 'consignes', 'questions', 'oral'] : l.subject === 'ar' ? ['oral', 'fiche', 'questions', 'ecrire', 'atelier'] : ['fiche', 'vocab', 'mots', 'anim', 'ecrire', 'questions', 'atelier', 'oral'];
  const has = { consignes: l.consignes?.length, fiche: l.fiche?.length, vocab: l.vocab?.length, mots: l.subject === 'en' && l.vocab?.filter(v => v.fr).length >= 3, anim: l.anim, questions: l.items?.length, oral: l.speak?.filter(Boolean).length, ecrire: l.letters?.length || l.digits?.length, atelier: l.atelier?.length };
  const ar = l.subject === 'ar', what = l.digits?.length ? 'les chiffres' : l.letters?.length ? 'les lettres du jour' : 'les syllabes';
  const AR = { oral: `J’écoute et je dis ${what}`, fiche: 'Besoin d’une explication ?', questions: 'Je m’exerce', ecrire: `J’écris ${what}`, atelier: 'Bonus : je fabrique des syllabes' };
  return order.filter(s => has[s]).map(s => ({ id: s, label: ar ? AR[s] : STEPS[s][0], icon: STEPS[s][1], optional: ar ? s === 'fiche' || s === 'atelier' : s === 'oral' || s === 'atelier' }));
}

/** Plan du jour : une leçon par matière ; d'abord les points fragiles, puis ce qui n'a pas été vu depuis longtemps. */
/** En anglais, la source des révisions est le livre : un cours importé reste consultable, mais n'est jamais proposé tout seul. */
export const fromBook = l => l.subject !== 'en' || l.mode === 'preparation' || !!(l.book || l.example);

/** Les fiches de vocabulaire du cours ont leur propre place dans le programme, à côté de la leçon du livre. */
export const VOCAB_BOOK = 'Fiches de vocabulaire du cours';
const slot = l => l.subject === 'en' && l.book === VOCAB_BOOK ? 'en-vocab' : l.subject;

export function dailyPlan(lessons, attempts, max = 3) {
  attempts = attempts.filter(a => !/^(mot|ortho):/.test(a.itemId ?? '')); // les mots et l'orthographe ont leur propre place : ils ne changent pas le choix des leçons
  const weak = new Map(), last = new Map(), today = dayKey();
  for (const n of toReview(attempts)) weak.set(n.lessonId, Math.max(weak.get(n.lessonId) ?? 0, 100 - n.rate));
  for (const a of attempts) last.set(a.lessonId, Math.max(last.get(a.lessonId) ?? 0, a.at));
  const rank = l => {
    const t = last.get(l.id), ex = l.example ? -2000 : 0; // une vraie leçon passe toujours avant une leçon d'exemple
    const prog = l.programme ? -12 : l.maison ? -8 : 0; // l'arabe et la religion (à la maison) passent après l'école // une leçon du programme hors farde passe après les fiches de la classe
    if (t && dayKey(t) === today) return 1000 + ex; // commencée aujourd'hui : elle reste dans le plan
    return (weak.get(l.id) ?? 0) + ex + prog + (t ? Math.min(40, (Date.now() - t) / DAY * 4) : 35);
  };
  const plan = [];
  // Une leçon d'exemple n'est jamais dans le programme de l'élève.
  for (const [l] of lessons.filter(l => l.mode !== 'preparation' && !l.example && fromBook(l)).map(l => [l, rank(l)]).sort((a, b) => b[1] - a[1]))
    if (plan.length < max && !plan.some(p => slot(p) === slot(l))) plan.push(l);
  return plan;
}

/** Série courte : d'abord les questions ratées ou jamais vues, en alternant les formats. */
export function pickItems(items, attempts, n = 6) {
  const last = new Map();
  for (const a of [...attempts].sort((x, y) => x.at - y.at)) if (!a.retry) last.set(a.itemId, a);
  const rank = i => { const a = last.get(i.id); return !a ? 1 : !a.correct ? 0 : 2 + a.at / 1e14; };
  const pool = items.map((it, i) => [it, rank(it), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, n).map(x => x[0]);
  const out = [];
  while (pool.length) {
    const k = pool.findIndex(i => i.type !== out.at(-1)?.type);
    out.push(...pool.splice(Math.max(0, k), 1));
  }
  return out;
}
