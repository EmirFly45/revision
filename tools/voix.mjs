// Liste tous les textes lus à voix haute dans les leçons fournies : node tools/voix.mjs textes.json
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { EXAMPLES } from '../app/js/content/lessons.js';
import { ENGLISH1 } from '../app/js/content/english1.js';
import { subject } from '../app/js/content/subjects.js';
import { fullLesson } from '../app/js/learn/generator.js';
import { sigleFilter } from '../app/js/core/quality.js';
import { guide } from '../app/js/learn/guide.js';
import { inEnglish, frenchHelp } from '../app/js/learn/english.js';
import { wordsOf, question } from '../app/js/learn/words.js';
import { voiceKey, spokenText } from '../app/js/learn/recorded.js';
import { foxLines } from '../app/js/content/fox-lines.js';
import { catLines } from '../app/js/content/cat-lines.js';
import { COURS } from '../app/js/content/vocab-cours.js';
import { LINA_FR } from '../app/js/content/lina-fr.js';
import { LINA_P5 } from '../app/js/content/lina-p5.js';
import { ARABE, ARABE_MEHDI, ISLAM } from '../app/js/content/arabe-islam.js';

const EN = 'en-GB', FR = 'fr-FR';
export const SAMPLES = { [EN]: 'Hello! My name is Emma. I live in a small village.', [FR]: 'Bonjour ! Je suis prête à lire la leçon.' };
export function allTexts() {
  const seen = new Map();
  const put = (pack, text, lang) => {
    if (!text || !/[\p{L}\d]/u.test(text)) return;
    if (lang.startsWith('ar') || /\p{Script=Arabic}/u.test(text)) return; // l'arabe : voix arabe du téléphone (aucune voix arabe enregistrée)
    const key = voiceKey(text, lang), t = spokenText(text), old = seen.get(key);
    if (old && (old.text !== t || old.lang !== lang)) throw Error(`Deux textes ont la même clé : ${old.text} / ${t}`);
    if (!old) seen.set(key, { key, pack, text: t, lang });
  };
  const item = (pack, it, english) => {
    const lang = it.lang === 'en' ? EN : FR, built = it.type === 'order' || it.type === 'spell', en = english ? inEnglish(it) : null;
    if (en) { put(pack, en.say, EN); put(pack, en.french, FR); put(pack, frenchHelp(it), FR); }
    else { put(pack, it.q, FR); const inside = /«\s*(.+?)\s*»/.exec(it.q)?.[1]; if (it.lang === 'en' && inside) put(pack, it.listen ?? inside, EN); }
    put(pack, it.audio, EN); put(pack, built && it.answer ? it.answer : it.sentence, lang);
    if (it.lang) for (const p of it.pairs ?? []) put(pack, p[0], lang);
  };
  for (const [lang, t] of Object.entries(SAMPLES)) put('commun', t, lang);
  for (const t of foxLines()) put('renard', t, EN); // tout ce que dit le renard, avec la voix naturelle
  for (const t of catLines()) put('chat', t, FR); // tout ce que dit Calinette, en français
  for (const l of COURS) for (const v of l.vocab) put('cours-mots', v.word, EN); // les mots des fiches du cours
  for (const l of [...ENGLISH1, ...EXAMPLES, ...LINA_FR, ...LINA_P5, ...ARABE, ...ARABE_MEHDI, ...ISLAM].map(fullLesson)) { // les leçons de Lina : la voix de Calinette
    const p = l.id, lang = subject(l.subject).voice, en = l.subject === 'en', f = sigleFilter();
    for (const part of guide(l)) for (const x of part.lines) put(p, x.say, x.lang);
    for (const s of l.fiche ?? []) {
      for (const t of s.lines ?? []) put(p, f(t), FR);
      for (const [a, b] of s.table ?? []) put(p, `${a.split(',')[0]} ${b.replace('|', '')}`, s.lang === 'en' ? EN : FR);
      for (const [a] of s.pairs ?? []) put(p, a, lang);
      for (const t of s.ex ?? []) put(p, f(t), FR);
      for (const t of s.en ?? []) put(p, t, EN);
    }
    for (const v of l.vocab ?? []) { put(p, v.word, lang); put(p, v.ex, lang); }
    for (const t of (l.speak ?? []).filter(Boolean).slice(0, 4)) { put(p, t, lang); for (const w of t.split(/\s+/)) put(p, w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''), lang); }
    for (const it of l.items) item(p, it, en);
    for (const c of l.consignes ?? []) put(p, c.text, en ? EN : FR);
    const a = l.anim;
    if (a?.type === 'morph') for (const fr of a.frames) put(p, fr.parts.map(([t, r], i) => (i && r !== 'e' ? ' ' : '') + t).join(''), a.lang === 'en' ? EN : FR);
    if (a?.type === 'swap') for (const x of a.pairs) { put(p, x.a, EN); put(p, x.b, EN); }
    if (a?.type === 'build') for (const t of a.sentences) put(p, t, a.lang === 'en' ? EN : FR);
  }
  const words = wordsOf(ENGLISH1);
  for (const v of words) for (const kind of ['sens', 'ecoute', 'ecrire', 'mot']) item(v.lessonId, question(v, kind, words, 'x'), true);
  return [...seen.values()];
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const t = allTexts(); if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(t));
  for (const l of [EN, FR]) { const x = t.filter(y => y.lang === l); console.log(l, x.length, 'textes,', x.reduce((n, y) => n + y.text.length, 0), 'caractères'); }
}
