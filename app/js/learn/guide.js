// « Fais-moi la leçon » : découpe la leçon en petites parties à écouter, phrase par phrase.
// Tout ce qui est lu vient de la fiche, des mots ou des consignes de la leçon. Aucune explication n'est ajoutée.
import { sigleFilter } from '../core/quality.js';
import { pairOf } from './generator.js';

const MAX = 8; // au-delà, une partie est coupée en deux pour rester courte
const FR = new Set('le la les un une des du de est sont et dans avec pour je tu il elle nous vous ils elles qui que ne pas au aux ce cette mot mots phrase verbe sujet'.split(' '));
const EN = new Set('the is are am and in of to you he she we they it my your his her this that these those have has do does not at with can i'.split(' '));

/** Langue d'une phrase dans un cours d'anglais : les explications y sont souvent en français. */
export function langOf(text) {
  const w = text.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  const fr = w.filter(x => FR.has(x)).length + (/[àâçèéêëîïôùûœ]/i.test(text) ? 1 : 0), en = w.filter(x => EN.has(x)).length;
  return fr > en ? 'fr-FR' : 'en-GB';
}
const sentences = t => t.split(/(?<=[.!?])\s+(?=[\p{Lu}«"“])/u);
/** Ce que la voix prononce : les traits et les barres obliques deviennent de petites pauses. */
const spoken = t => t.replace(/_{2,}|\.{4,}/g, ', ').replace(/\s+(?:\/|=|→)\s+/g, ', ');

export function guide(l) {
  const f = sigleFilter(), en = l.subject === 'en', course = en ? 'en-GB' : 'fr-FR', parts = [];
  const line = (text, lang, kind = '', say = text) => ({ text, lang, kind, say: spoken(say) });
  // Les leçons d'exemple sont expliquées en français ; un cours d'anglais importé peut mélanger les deux langues.
  const of = t => en && !((l.example || l.book) && l.items?.length && !l.text) ? langOf(t) : 'fr-FR';
  const read = (t, kind) => {
    const pair = pairOf(t);
    return pair && en ? [line(pair[0], course, kind), line(pair[1], 'fr-FR', kind)] : sentences(t).map(x => line(x, of(x), kind));
  };
  const push = (title, icon, lines, titleLang = of(title)) => {
    for (let i = 0; i < lines.length; i += MAX) parts.push({ title: i ? `${title} (suite)` : title, icon, lines: [...(i ? [] : [line(title, titleLang, 'titre')]), ...lines.slice(i, i + MAX)] });
  };

  // En préparation, la feuille n'est pas lue en entier : elle contient les réponses des exercices.
  if (l.mode !== 'preparation') for (const sec of l.fiche ?? []) push(sec.title, sec.icon, [
    ...(sec.lines ?? []).map(f).flatMap(t => read(t)),
    ...(sec.table ?? []).map(([a, b]) => line(`${a} ${b.replace('|', '')}`, sec.lang === 'en' ? 'en-GB' : 'fr-FR', '', `${a.split(',')[0]} ${b.replace('|', '')}`)),
    ...(sec.pairs ?? []).flatMap(([a, b]) => [line(a, course), line(b, 'fr-FR')]),
    ...(sec.ex ?? []).map(t => line(f(t), 'fr-FR', 'ex')),
    ...(sec.en ?? []).map(t => line(t, 'en-GB', 'ex')),
  ]);
  const known = parts.flatMap(p => p.lines.map(x => x.text)).join('\n').toLowerCase();
  const words = (l.vocab ?? []).filter(v => l.mode === 'preparation' || !known.includes(v.word.toLowerCase()));
  push('Les mots de la leçon', '🖼️', words.flatMap(v => [line(v.word, course), v.fr && line(v.fr, 'fr-FR')].filter(Boolean)), 'fr-FR');
  if (l.mode === 'preparation') for (const c of l.consignes ?? []) push('Une consigne de la feuille', c.icon, [line(c.text, of(c.text)), line(c.say, 'fr-FR')], 'fr-FR');
  return parts;
}
