import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { EXAMPLES } from '../app/js/content/lessons.js';
import { ENGLISH1 } from '../app/js/content/english1.js';
import { build, fullLesson, pairOf } from '../app/js/learn/generator.js';
import { lintItem, lintText, sigleFilter, contrast } from '../app/js/core/quality.js';
import { evolution, totals, counted, toReview, weekly, DAY } from '../app/js/core/score.js';
import { guide, langOf } from '../app/js/learn/guide.js';
import { fromBook, pickItems, dailyPlan, stepsOf, levelOf, atLevel } from '../app/js/learn/plan.js';
import { allTexts } from '../tools/voix.mjs';
import { noteOf, seriesNotes, bulletin, generalMean } from '../app/js/core/score.js';
import { autoSyll } from '../app/js/learn/syllables.js';
import { COURS as VOCAB_COURS, ALL_ENTRIES, twins } from '../app/js/content/vocab-cours.js';
import { spellable, spellingWords, spellingItem, spellLevels, pieces } from '../app/js/learn/spelling.js';
import { compare } from '../app/js/learn/oral.js';
import { isNoise } from '../app/js/learn/generator.js';
import { inEnglish, frenchHelp, meaningOf } from '../app/js/learn/english.js';
import { wordsOf, levels, todayWords, moreWords, wordSeries, spellParts, summary } from '../app/js/learn/words.js';
import { detectCorners, rectify, enhance, legibility, homography } from '../app/js/import/scanner.js';
import { itemsToText, buildPdf } from '../app/js/import/pdf.js';

const COURS = `LE PRÉSENT

Le verbe change avec le sujet de la phrase.
Les enfants jouent dans le grand jardin. Le professeur explique la leçon aux élèves.
verbe : mot qui change avec le temps

Vocabulaire
cartable = sac pour les affaires
cahier = carnet pour écrire
règle = outil pour tracer`;

test('toutes les questions respectent les règles pédagogiques', () => {
  for (const l of [...EXAMPLES, ...ENGLISH1, { id: 'x', subject: 'fr', mode: 'revision', title: 't', text: COURS }].map(fullLesson)) {
    assert.ok(l.items.length >= 5, l.title);
    for (const i of l.items) assert.deepEqual(lintItem(i), [], `${l.title} / ${i.q}`);
    assert.equal(new Set(l.items.map(i => i.id)).size, l.items.length);
  }
});
test('le générateur n’utilise que le texte du cours', () => {
  const l = build({ id: 'x', subject: 'fr', mode: 'revision', title: 't', text: COURS });
  for (const i of l.items)
    for (const s of [...(i.choices ?? []), ...(i.pairs?.flat() ?? []), ...(i.type === 'order' ? [i.answer] : [])]) assert.ok(COURS.includes(s), s);
  for (const f of l.fiche) for (const s of f.lines) assert.ok(COURS.includes(s), s);
  assert.equal(l.vocab.length, 4);
  for (const t of ['order', 'qcm', 'match']) assert.ok(l.items.some(i => i.type === t), t);
});
test('mode préparation : mêmes consignes, options de la feuille, réponses inconnues jamais devinées', () => {
  const l = build({ id: 'p', subject: 'en', mode: 'preparation', title: 't', text: 'Complete the sentences with am, is or are.\n1. She ____ happy.\n2. We [are] friends.\n\nPut the words in order.\nis / name / My / Tom\nare / you / ready => Are you ready?' });
  assert.deepEqual(l.consignes.map(c => c.key), ['complete', 'order']);
  const q = l.items.find(i => i.type === 'qcm');
  assert.deepEqual([...q.choices].sort(), ['am', 'are', 'is']); assert.equal(q.answer, 'are');
  const free = l.items.filter(i => i.type === 'free');
  assert.equal(free.length, 2); assert.ok(free.every(f => f.answer === undefined));
  assert.equal(l.items.find(i => i.type === 'order').answer, 'Are you ready?');
  const s = stepsOf(l).map(x => x.id); assert.ok(s.indexOf('consignes') < s.indexOf('questions'));
});
test('lecture guidée : parties courtes, et uniquement des mots de la leçon', () => {
  const flat = s => s.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
  for (const raw of [...EXAMPLES, ...ENGLISH1, { id: 'x', subject: 'fr', mode: 'revision', title: 't', text: COURS }]) {
    const l = fullLesson(raw), parts = guide(l), source = flat(JSON.stringify(l).replace(/\|/g, '').replace(/","/g, ' '));
    assert.ok(parts.length, l.title);
    for (const p of parts) {
      assert.ok(p.lines.length >= 1 && p.lines.length <= 9, p.title);
      for (const x of p.lines) if (x.kind !== 'titre') assert.ok(source.includes(flat(x.text)) || flat(x.text).split(' ').every(w => source.includes(w)), x.text);
    }
  }
});
test('lecture guidée : bonne voix pour chaque langue, sans donner les réponses en préparation', () => {
  const text = `The verb be\nLe verbe change avec le sujet.\nShe is happy.\npencil = un crayon`;
  const lines = guide(fullLesson({ id: 'e', subject: 'en', mode: 'revision', title: 't', text })).flatMap(p => p.lines);
  const lang = t => lines.find(x => x.text === t)?.lang;
  assert.equal(lang('Le verbe change avec le sujet.'), 'fr-FR');
  assert.equal(lang('She is happy.'), 'en-GB');
  assert.equal(lang('pencil'), 'en-GB');
  assert.equal(lang('un crayon'), 'fr-FR');
  assert.equal(langOf('Complete the sentences with am, is or are.'), 'en-GB');
  const prep = guide(fullLesson(EXAMPLES.find(l => l.mode === 'preparation'))).flatMap(p => p.lines.map(x => x.text)).join(' ');
  assert.ok(prep.includes('teacher') && prep.includes('Complete the sentences') && !prep.includes('The door is open'));
});
test('leçons du livre d’anglais : une seule bonne réponse, mots distincts, exercices variés', () => {
  assert.equal(new Set(ENGLISH1.map(l => l.id)).size, ENGLISH1.length);
  for (const l of ENGLISH1) {
    assert.ok(l.vocab.length <= 10, l.title);
    for (const k of ['fr', 'word']) assert.equal(new Set(l.vocab.map(v => v[k])).size, l.vocab.length, l.title);
    assert.ok(l.vocab.every(v => v.ex && v.exFr && v.emoji), l.title);
    const twin = Object.fromEntries(l.vocab.flatMap(v => [[v.word, v.twin], [v.fr, v.twin]]));
    for (const i of l.items) {
      if (i.type === 'match') for (const k of [0, 1]) assert.equal(new Set(i.pairs.map(p => p[k])).size, i.pairs.length, i.q);
      if (i.type === 'order') assert.match(i.answer, /^\p{Lu}.*[.?]$/u);
      if (i.notion === 'Vocabulaire de la leçon' && i.choices) assert.ok(!twin[i.answer] || i.choices.filter(c => twin[c] === twin[i.answer]).length === 1, i.choices.join());
    }
    const pos = [0, 0, 0]; for (const i of l.items) if (i.type === 'qcm') pos[i.choices.indexOf(i.answer)]++;
    assert.ok(Math.max(...pos) / (pos[0] + pos[1] + pos[2]) < .7, l.title + ' ' + pos);
    assert.ok(new Set(pickItems(l.items, [], 6).map(i => i.type)).size >= 3, l.title);
  }
  const essai = [{ lessonId: 'ex-en-be', at: Date.now(), correct: false, notion: 'n', mode: 'revision' }];
  for (const a of [[], essai]) assert.equal(dailyPlan([...EXAMPLES, ...ENGLISH1], a).find(l => l.subject === 'en').id, ENGLISH1[0].id);
});
test('mots du jour : peu de nouveaux mots, rappels espacés, questions de plus en plus exigeantes', () => {
  const words = wordsOf([...EXAMPLES, ...ENGLISH1]), t0 = new Date(2026, 11, 1, 17).getTime(), day = n => t0 + n * DAY;
  assert.ok(words.length > 100 && words.every(w => w.fr && w.lessonId.startsWith('en1-')));
  const ans = (w, at, correct = true, o = {}) => ({ itemId: 'mot:' + w.key, at, correct, ...o });
  const first = todayWords(words, [], t0);
  assert.equal(first.due.length, 0); assert.equal(first.fresh.length, 4);
  const w = first.fresh[0], log = first.fresh.map(x => ans(x, t0));
  assert.deepEqual(todayWords(words, log, t0 + 6e4), { due: [], fresh: [] }, 'rien de plus le même jour');
  const box = l => levels(l).get(w.key).box;
  assert.equal(box([ans(w, t0), ans(w, t0 + 1), ans(w, t0 + 2)]), 1, 'répéter le même jour ne fait monter qu’une fois');
  assert.equal(todayWords(words, log, day(1)).due.length, 4);
  const good = [ans(w, t0), ans(w, day(1)), ans(w, day(4))];
  assert.equal(box(good), 3); assert.equal(summary(words, good).known.length, 1);
  const miss = [...good, ans(w, day(11), false), ans(w, day(11), true, { retry: true })];
  assert.equal(box(miss), 2); assert.equal(summary(words, miss).missed[0].key, w.key); assert.ok(todayWords(words, miss, day(11) + 1).due.includes(w));
  const type = (l, audio) => wordSeries([w], words, l, { audio })[0];
  assert.ok(type([]).intro); assert.equal(wordSeries([w], words, []).length, 2);
  assert.ok(type([ans(w, t0)], true).audio); assert.equal(type([ans(w, t0)], false).audio, undefined);
  assert.equal(type(good.slice(0, 2)).type, 'spell');
  assert.ok(moreWords(words.slice(0, 8), log, t0 + 6e4).length >= 4);
});
test('mots du jour : chaque question possible est correcte', () => {
  const words = wordsOf(ENGLISH1), t0 = Date.UTC(2026, 11, 1, 12);
  for (const n of [0, 1, 2, 3, 4]) for (const v of words) {
    const at = [0, 1, 4, 11].slice(0, n).map(d => ({ itemId: 'mot:' + v.key, at: t0 + d * DAY, correct: true }));
    for (const i of wordSeries([v], words, at, { audio: true })) {
      assert.deepEqual(lintItem(i), [], i.q);
      if (i.type === 'spell') { assert.equal(i.prefix + i.parts.join(i.glue), v.word); assert.ok(i.parts.length >= 2 && i.parts.length <= 8, v.word + ' ' + i.parts.length); }
    }
  }
  assert.deepEqual(spellParts({ word: 'a firefighter', syll: 'a FIRE·figh·ter' }).parts, ['fire', 'figh', 'ter']);
});
test('leçons d’anglais : chaque question est écrite en anglais, sans français oublié', () => {
  const words = wordsOf(ENGLISH1), t0 = Date.UTC(2026, 11, 1, 12), past = n => v => [0, 1, 4].slice(0, n).map(d => ({ itemId: 'mot:' + v.key, at: t0 + d * DAY, correct: true }));
  const items = [...ENGLISH1, ...EXAMPLES.filter(l => l.subject === 'en')].flatMap(l => fullLesson(l).items)
    .concat([0, 1, 2].flatMap(n => words.flatMap(v => wordSeries([v], words, past(n)(v), { audio: true }))));
  assert.ok(items.length > 600);
  for (const i of items) {
    const en = inEnglish(i);
    assert.ok(en, 'non traduite : ' + i.q);
    const bare = en.q.replace(/“[^”]*”/g, '');
    assert.ok(!/[«»éèàêç]|\b(le|la|les|une?|des?|mots?|dans|chaque)\b/i.test(bare), en.q);
    if (en.french) assert.ok(en.q.includes(en.french) && !en.say.includes(en.french), en.q);
    if (i.bins) { assert.equal(new Set(en.bins).size, i.bins.length); assert.ok(en.bins.every(b => /^(One|More|A|In|Outside|The|Hair|She) ?/.test(b)), en.bins.join()); }
    assert.ok(frenchHelp(i).startsWith(i.q));
  }
  assert.equal(inEnglish({ q: 'Une question inconnue ?' }), null);
});
test('anglais : un cours importé n’est jamais proposé à la place du livre', () => {
  const cap = { id: 'lecon-c', subject: 'en', mode: 'revision', title: 'Capture', text: 'a castle = un château', at: Date.now() };
  const bad = [1, 2, 3].map(() => ({ lessonId: cap.id, at: Date.now(), correct: false, notion: 'n', mode: 'revision', subject: 'en' }));
  assert.equal(dailyPlan([cap, ...ENGLISH1], bad).find(l => l.subject === 'en').id, ENGLISH1[0].id);
  assert.ok(!fromBook(cap) && fromBook({ ...cap, mode: 'preparation' }) && fromBook({ ...cap, subject: 'fr' }));
});
test('correction : le sens du mot choisi par erreur est expliqué', () => {
  const v = ENGLISH1.find(l => l.id === 'en1-u1-presenter').vocab;
  for (const t of ['a nickname', 'un surnom', 'nickname']) assert.equal(meaningOf(t, v), '« a nickname » veut dire « un surnom ».');
  assert.equal(meaningOf('Where', v), null);
});
test('voix : la plus naturelle passe avant les voix robotiques', async () => {
  const { voiceScore } = await import('../app/js/learn/voice.js');
  const v = (name, lang, uri) => ({ name, lang, voiceURI: uri, localService: true });
  const best = (l, lang) => [...l].sort((a, b) => voiceScore(b, lang) - voiceScore(a, lang))[0].name;
  const fr = [v('Eddy (français (France))', 'fr-FR', 'com.apple.eloquence.fr-FR.Eddy'), v('Amélie', 'fr-CA', 'com.apple.voice.compact.fr-CA.Amelie'), v('Thomas', 'fr-FR', 'com.apple.voice.compact.fr-FR.Thomas')];
  const en = [v('Flo (anglais (R.-U.))', 'en-GB', 'com.apple.eloquence.en-GB.Flo'), v('Albert', 'en-US', 'com.apple.speech.synthesis.voice.Albert'), v('Daniel', 'en-GB', 'com.apple.voice.compact.en-GB.Daniel'), v('Samantha', 'en-US', 'com.apple.voice.compact.en-US.Samantha')];
  assert.equal(best(fr, 'fr-FR'), 'Thomas'); assert.equal(best(en, 'en-GB'), 'Daniel');
  assert.equal(best([en[0], en[1], en[3]], 'en-GB'), 'Samantha');
  assert.equal(best([...en, v('Ava (premium)', 'en-US', 'com.apple.voice.premium.en-US.Ava')], 'en-GB'), 'Daniel', 'accent britannique d’abord');
  assert.equal(best([...en, v('Serena (premium)', 'en-GB', 'com.apple.voice.premium.en-GB.Serena')], 'en-GB'), 'Serena (premium)');
});
test('oral : les mots compris et les mots à redire sont séparés', () => {
  const r = compare('Where do you live, Sam?', ['where do you leave sam', 'were you live']);
  assert.deepEqual([r.good, r.total, r.missed], [4, 5, ['live']]);
  assert.deepEqual(compare('She’s my sister.', ["she's my sister"]).missed, []);
  assert.deepEqual(compare('Où habites-tu ?', ['où habites tu']).missed, []);
  assert.equal(compare('Je lis.', ['']).good, 0);
});
test('notes : sur 10, premier essai seulement, une par série', () => {
  assert.deepEqual([[6, 6], [5, 6], [0, 6], [3, 8], [2, 3]].map(([a, b]) => noteOf(a, b)), [10, 8.5, 0, 4, null]);
  const a = (sessionId, at, correct, o = {}) => ({ sessionId, at, correct, subject: 'en', lessonId: 'l1', lessonTitle: 'Un', itemId: 'q', mode: 'revision', ...o });
  const n = seriesNotes([...[1, 1, 1, 0].map((c, i) => a('s2', 20 + i, !!c)), a('s2', 30, true, { retry: true }), ...[1, 0, 0, 0].map((c, i) => a('s1', i, !!c)), a('s3', 40, true),
    ...[1, 1, 1, 1].map((c, i) => a('p', 50 + i, true, { mode: 'preparation' })), ...[1, 1, 1, 1].map((c, i) => a('m', 60 + i, true, { itemId: 'mot:x', lessonId: 'l' + i }))]);
  assert.deepEqual(n.map(x => [x.id, x.note, x.title]), [['s1', 2.5, 'Un'], ['s2', 7.5, 'Un'], ['m', 10, 'Mes mots d’anglais']]);
});
test('bulletin : une note par compétence, puis la moyenne', () => {
  const mk = (subject, n, good, o) => Array.from({ length: n }, (_, i) => ({ at: i, subject, lessonId: 'l', lessonTitle: 'L', notion: 'Règle', itemId: 'q', format: 'qcm', mode: 'revision', correct: i >= n - good, ...o }));
  const b = bulletin([...mk('en', 4, 4, { itemId: 'mot:a' }), ...mk('en', 4, 2, { format: 'order' }), ...mk('en', 4, 3, { format: 'spell', itemId: 'mot:a' }), ...mk('en', 2, 2, { format: 'ecoute', itemId: 'mot:a' }), ...mk('fr', 20, 12, {})]);
  assert.deepEqual(b[0].skills.map(k => [k.label, k.note]), [['Vocabulaire', 10], ['Écouter un mot', null], ['Écrire un mot', 7.5], ['Construire des phrases', 5]]);
  assert.equal(b[0].mean, 7.5); assert.equal(b[1].mean, 10, 'les 12 dernières réponses seulement'); assert.equal(generalMean(b), 8.8);
});
test('voix enregistrées : chaque texte des leçons a un son valable', () => {
  const dir = new URL('../app/voix/', import.meta.url), { packs, clips } = JSON.parse(readFileSync(new URL('index.json', dir), 'utf8'));
  const data = packs.map(p => readFileSync(new URL(p, dir)));
  assert.deepEqual(allTexts().filter(t => !clips[t.key]).map(t => t.text), [], 'textes sans voix : voir docs/VOIX.md');
  for (const [n, from, size] of Object.values(clips)) {
    assert.ok(size > 800 && from + size <= data[n].length);
    assert.ok(data[n][from] === 0xff && (data[n][from + 1] & 0xe0) === 0xe0, 'début de son MP3');
  }
  assert.deepEqual(readdirSync(dir).sort(), [...packs, 'index.json'].sort());
});
test('découpe automatique en syllabes', () => {
  const fr = ['car·ta·ble', 'ca·hier', 'cho·co·lat', 'pro·fes·seur', 'or·di·na·teur', 'ta·ble'], en = ['a pen·cil', 'tea·cher', 'a sur·name', 'desk', 'straight', 'a nick·name', 'freck·les', 'glas·ses', 'a com·pu·ter'];
  for (const x of fr) assert.equal(autoSyll(x.replace(/·/g, ''), 'fr'), x);
  for (const x of en) assert.equal(autoSyll(x.replace(/·/g, ''), 'en-GB'), x);
  for (const l of [...EXAMPLES, ...ENGLISH1].map(fullLesson)) for (const v of l.vocab ?? []) // la découpe garde toujours toutes les lettres
    assert.equal(autoSyll(v.word, l.subject).replace(/·/g, ''), v.word);
});
test('paires de vocabulaire', () => {
  assert.deepEqual(pairOf('pencil = un crayon'), ['pencil', 'un crayon']);
  assert.deepEqual(pairOf('school bag - un cartable'), ['school bag', 'un cartable']);
  assert.equal(pairOf('Exemple : le chat dort'), null);
  assert.equal(pairOf('un arc-en-ciel'), null);
});
test('un sigle n’apparaît qu’une fois par fiche', () => {
  const out = ['Le groupe nominal (GN) contient un nom.', 'Le GN peut être sujet.', 'Un groupe nominal (GN) est utile.'].map(sigleFilter()).join(' ');
  assert.equal(out, 'Le groupe nominal (GN) contient un nom. Le groupe nominal peut être sujet. Un groupe nominal est utile.');
  assert.equal(lintText('Le XYZ est là. Le XYZ revient.').length, 1);
  assert.equal(lintText('LE PRÉSENT DE LE VERBE\nLe verbe change.').length, 0);
});

const now = Date.UTC(2026, 11, 20, 12);
const att = (days, correct, o = {}) => ({ at: now - days * DAY, correct, lessonId: 'l', lessonTitle: 'L', subject: 'fr', notion: 'n', itemId: 'i', sessionId: 's' + days, mode: 'revision', ...o });
const serie = (days, n, ok) => Array.from({ length: n }, (_, i) => att(days, i < ok));
test('comptage et score d’évolution', () => {
  const a = [...serie(10, 10, 5), ...serie(2, 10, 8)];
  assert.deepEqual(totals(counted(a)), { total: 20, correct: 13, rate: 65 });
  const e = evolution(a, now);
  assert.equal(e.delta, 30); assert.equal(e.status, 'up'); assert.equal(e.basis, 'week');
  const noise = [att(1, false, { retry: true }), att(1, false, { mode: 'preparation' })];
  assert.equal(evolution([...a, ...noise], now).delta, 30);
  assert.equal(evolution(a.slice(0, 3), now).status, 'none');
  const two = evolution([...serie(3, 5, 2), ...serie(1, 5, 4)], now);
  assert.equal(two.basis, 'session'); assert.equal(two.delta, 40);
  const autre = serie(1, 5, 5).map(x => ({ ...x, lessonId: 'anglais', subject: 'en' }));
  assert.equal(evolution([...serie(3, 5, 2), ...autre], now).status, 'none', 'deux leçons différentes ne se comparent pas');
  assert.deepEqual(weekly(a, 2, now).map(w => w.rate), [50, 80]);
  assert.equal(toReview([att(2, false), att(1, false)]).length, 1);
});
test('plan du jour : une leçon par matière, et la série alterne les formats', () => {
  const ls = EXAMPLES.map(fullLesson).map(l => ({ ...l, example: false, book: 'Livre' })); // présentées comme de vraies leçons
  assert.deepEqual(dailyPlan(ls, []).map(l => l.subject).sort(), ['en', 'fr']);
  // Une leçon d'exemple ne doit jamais arriver dans le programme de l'élève.
  assert.deepEqual(dailyPlan(EXAMPLES.map(fullLesson), []), []);
  // Anglais : une leçon du livre ET une fiche de vocabulaire du cours, chaque jour.
  const en = dailyPlan([...ENGLISH1, ...VOCAB_COURS], []);
  assert.equal(en.length, 2); assert.ok(en.some(l => l.book === 'Fiches de vocabulaire du cours')); assert.ok(en.some(l => l.book !== 'Fiches de vocabulaire du cours'));
  const it = pickItems(ls[0].items, [{ itemId: 'o2', correct: false, at: 1 }], 6);
  assert.equal(it.length, 6); assert.ok(it.some(i => i.id === 'o2'));
});

// ---- Scanner : photo de synthèse d'une page en perspective, éclairée de façon inégale ----
function photo(w, h, quad, blur = 0) {
  const map = homography(quad), data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([70, 55, 45, 255], i * 4);
  for (let v = 0; v < 1; v += 0.4 / h) for (let u = 0; u < 1; u += 0.4 / w) {
    const p = map(u, v), o = ((p.y | 0) * w + (p.x | 0)) * 4;
    const ink = u > .1 && u < .9 && v > .1 && v < .9 && (v * 40 | 0) % 2 === 0 && (u * 90 | 0) % 3 === 0;
    data[o] = data[o + 1] = data[o + 2] = ink ? 35 : 225 - 70 * u;
  }
  for (let k = 0; k < blur; k++) for (let y = 0; y < h; y++) {
    let prev = data[y * w * 4];
    for (let x = 1; x < w - 1; x++) { const o = (y * w + x) * 4, n = (prev + data[o] + data[o + 4]) / 3; prev = data[o]; data[o] = data[o + 1] = data[o + 2] = n; }
  }
  return { data, width: w, height: h };
}
const Q = [{ x: 45, y: 40 }, { x: 270, y: 60 }, { x: 285, y: 370 }, { x: 30, y: 350 }];
test('détection des 4 coins d’une page en perspective', () => {
  const r = detectCorners(photo(320, 420, Q));
  assert.ok(r.found);
  r.corners.forEach((c, i) => assert.ok(Math.hypot(c.x - Q[i].x, c.y - Q[i].y) < 8, `coin ${i}: ${JSON.stringify(c)}`));
});
test('sans page visible : coins par défaut, à ajuster à la main', () => {
  assert.equal(detectCorners({ data: new Uint8ClampedArray(320 * 420 * 4).fill(120), width: 320, height: 420 }).found, false);
});
test('redressement, ombres effacées et avis de lisibilité', t => {
  const big = Q.map(p => ({ x: p.x * 4, y: p.y * 4 })), flat = rectify(photo(1280, 1680, big), big), e = enhance(flat);
  const px = (u, v) => e.data[((v * e.height | 0) * e.width + (u * e.width | 0)) * 4];
  assert.ok(px(.04, .5) > 235 && px(.96, .5) > 235, 'fond blanc des deux côtés');
  const ok = legibility(flat), ko = legibility(rectify(photo(1280, 1680, big, 40), big));
  t.diagnostic(`netteté ${ok.sharp.toFixed(2)} / flou ${ko.sharp.toFixed(2)}`);
  assert.ok(ok.ok, ok.problems.join()); assert.ok(!ko.ok);
});
test('texte PDF regroupé en lignes et paragraphes', () => {
  const t = (str, x, y, width) => ({ str, width, transform: [10, 0, 0, 10, x, y] });
  assert.equal(itemsToText([t('Le', 0, 100, 10), t('chat', 13, 100, 20), t('dort.', 0, 88, 20), t('Fin', 0, 50, 15)]), 'Le chat\ndort.\n\nFin');
});
test('capture d’écran : ni barre d’adresse ni fausse traduction dans les questions', () => {
  const text = ['»ksvanin.be @ J I]', 'boardbooks.vanin.be = Explore', 'DESTINATION : CAMELOT', 'STRATEGIE : ANTICIPER LE CONTENU DU SUPPORT ECRIT', 'Stratégie : »ksvanin.be @ J I]', 'Name: Arthur', 'Arthur lives in a b|g castle.', 'Arthur is a young king.', 'a castle = un château', 'a sword : une épée', 'knight - chevalier', 'un roi = a king', 'huge = very big'].join('\n');
  const raw = { id: 'cap', subject: 'en', mode: 'revision', title: 't', text }, l = build(raw), all = JSON.stringify([l.fiche, l.vocab, l.items, l.speak]);
  assert.ok(!/ksvanin|boardbooks/.test(all), all); assert.ok(!/b\|g/.test(JSON.stringify([l.items, l.speak])));
  assert.deepEqual(l.vocab.map(v => [v.word, v.fr]), [['a castle', 'un château'], ['a sword', 'une épée'], ['knight', 'chevalier'], ['a king', 'un roi'], ['huge', 'very big']]);
  assert.deepEqual(wordsOf([raw]).map(w => w.word), ['a castle', 'a sword', 'knight', 'a king']);
  assert.ok(l.ignored.length >= 2);
  for (const ok of ['sam.lee@mail.com', 'She writes to sam.lee@mail.com.', 'Visit www.bbc.com to read the news.', 'She ____ happy.', 'We [are] friends.', 'Le GN : groupe nominal', 'J’ai 12 ans.']) assert.ok(!isNoise(ok), ok);
});
test('photo lue : paragraphes retrouvés, titres rattachés à leur contenu', async () => {
  const { linesToText } = await import('../app/js/import/ocr.js');
  const src = [['Les adjectifs', 0], ['Un adjectif précise le nom.', 125], ['Ma voisine a un chien.', 187], ['Vocabulaire', 294], ['immense = très grand', 419], ['ancien = très vieux', 481], ['rapide = qui va vite', 543]];
  const text = linesToText(src.map(([t, y]) => ({ text: t + '\n', y0: y, y1: y + 40 })));
  assert.equal(text, 'Les adjectifs\n\nUn adjectif précise le nom.\nMa voisine a un chien.\n\nVocabulaire\n\nimmense = très grand\nancien = très vieux\nrapide = qui va vite');
  const l = build({ id: 'x', subject: 'fr', mode: 'revision', title: 't', text });
  assert.deepEqual(l.fiche.map(f => [f.title, f.lines.length]), [['Les adjectifs', 2], ['Vocabulaire', 3]]);
});
test('PDF créé : table de références exacte', async () => {
  const jpeg = new Uint8Array([255, 216, 255, 217]);
  const s = Buffer.from(await buildPdf([{ jpeg, width: 10, height: 14 }, { jpeg, width: 14, height: 10 }]).arrayBuffer()).toString('latin1');
  const x = +/startxref\n(\d+)/.exec(s)[1];
  assert.ok(s.slice(x).startsWith('xref'));
  const off = [...s.slice(x).matchAll(/(\d{10}) 00000 n/g)].map(m => +m[1]);
  assert.equal(off.length, 8);
  off.forEach((o, i) => assert.ok(s.slice(o).startsWith(`${i + 1} 0 obj`)));
});
test('contraste de chaque couple texte/fond supérieur ou égal à 4,5', () => {
  const css = readFileSync(new URL('../app/css/app.css', import.meta.url), 'utf8');
  const v = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(m => [m[1], m[2]]));
  const couples = [...css.matchAll(/couple: ([\w-]+) sur ([\w-]+)/g)];
  assert.ok(couples.length >= 8);
  for (const [, t, f] of couples) { const c = contrast(v[t], v[f]); assert.ok(c >= 4.5, `${t} sur ${f}: ${c.toFixed(2)}`); }
  // Le design de Lina remplace certaines couleurs : les mêmes couples doivent rester lisibles.
  const lina = readFileSync(new URL('../app/css/lina.css', import.meta.url), 'utf8');
  const w = { ...v, ...Object.fromEntries([...lina.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(m => [m[1], m[2]])) };
  for (const [, t, f] of [...couples, ...lina.matchAll(/couple: ([\w-]+) sur ([\w-]+)/g)]) { const c = contrast(w[t], w[f]); assert.ok(c >= 4.5, `Lina : ${t} sur ${f}: ${c.toFixed(2)}`); }
});
test('le cache hors ligne liste tous les fichiers de l’application', () => {
  const root = new URL('../app/', import.meta.url), sw = readFileSync(new URL('sw.js', root), 'utf8');
  for (const f of readdirSync(new URL('js/', root), { recursive: true }).filter(f => f.endsWith('.js')))
    assert.ok(sw.includes(`'js/${f.replaceAll('\\', '/')}'`), `${f} absent de sw.js`);
  for (const [, f] of sw.matchAll(/'((?:js|css|vendor|icons)\/[^']+\.\w+)'/g)) assert.ok(existsSync(new URL(f, root)), `${f} n’existe pas`);
});
test('le numéro de version du mode hors ligne est à jour', async () => {
  const { currentVersion, writtenVersion, writtenNumbers } = await import('../tools/version.mjs');
  assert.equal(writtenVersion(), currentVersion(), 'lancer « node tools/version.mjs »');
  const [a, b] = writtenNumbers(); assert.equal(a, b);
});

// ---------- Univers des renards ----------
import { harvest, basket, village, changes, stageOf, GROWN, FOODS, fedTotal } from '../app/js/core/foxes.js';
test('renards : une bonne réponse = un aliment de la bonne sorte, les erreurs ne retirent rien', () => {
  const at = Date.now();
  const h = harvest([
    { correct: true, format: 'qcm', itemId: 'mot:a', at }, { correct: true, format: 'ecoute', itemId: 'mot:b', at },
    { correct: true, format: 'order', itemId: 'q1', at }, { correct: true, format: 'spell', itemId: 'mot:c', at },
    { correct: true, format: 'qcm', itemId: 'g1', notion: 'Le pluriel', at }, { correct: false, format: 'qcm', itemId: 'g2', at },
    { correct: true, retry: true, format: 'qcm', itemId: 'g2', at }, { correct: true, format: 'qcm', itemId: 'g3', at: at - 30 * DAY },
  ]);
  assert.deepEqual(h.by, { vocabulaire: 1, ecoute: 1, ecrire: 1, phrases: 1, miel: 0, grammaire: 3 });
  assert.equal(h.total, 7); assert.equal(h.week, 6); assert.equal(h.today, 6);
  assert.equal(basket(h, { grammaire: 2 }).total, 5);
  assert.equal(basket(h, { grammaire: 99 }).by.grammaire, 0, 'jamais négatif');
  assert.equal(FOODS.length, 6);
});
test('renards : les stades montent, un renard étoilé laisse venir un nouveau renardeau', () => {
  assert.equal(stageOf(0).stageName, 'Renardeau endormi');
  assert.equal(stageOf(8).stageName, 'Renardeau');
  assert.equal(stageOf(19).toNext, 1);
  assert.equal(stageOf(GROWN).next, null);
  assert.equal(village(0).length, 1);
  const v = village(GROWN + 3);
  assert.equal(v.length, 2); assert.equal(v[0].stageName, 'Renard étoilé'); assert.equal(v[1].name, 'Renard polaire'); assert.equal(v[1].food, 3);
  assert.deepEqual(changes(5, 9).map(n => n.kind), ['grow']);
  assert.deepEqual(changes(55, 62).map(n => n.kind), ['grow', 'arrive']);
  assert.deepEqual(changes(9, 12), [], 'manger sans changer de stade ne crée pas d’annonce');
  assert.equal(village(6 * GROWN).at(-1).name, 'Renard roux numéro 2');
});
import { toHeal, sickLevel, healed, days, streak, dayKey } from '../app/js/core/foxes.js';
test('renards malades : une erreur donne un rhume, la réussite plus tard le soigne, rien n’est retiré', () => {
  const now = Date.UTC(2026, 11, 21, 12), m = 60_000;
  const a = [
    { itemId: 'q1', correct: false, at: now - 10 * m }, { itemId: 'q1', correct: true, retry: true, at: now - 5 * m }, // soigné dans la série
    { itemId: 'q2', correct: false, at: now - 9 * m },
    { itemId: 'q3', correct: true, at: now - 8 * m },
    { itemId: 'q4', correct: false, at: now - 8 * DAY }, // trop vieux : le rhume est parti tout seul
  ];
  assert.deepEqual(toHeal(a, now).map(x => x.itemId), ['q2']);
  assert.equal(healed(a, now - DAY), 1);
  assert.deepEqual([0, 2, 3, 4, 5, 30].map(sickLevel), [0, 0, 1, 1, 2, 2]);
  assert.equal(harvest(a, now).total, 2, 'les erreurs ne retirent jamais de nourriture');
});
test('séries jour par jour : jours de suite, meilleure suite, la journée en cours reste possible', () => {
  const at = (d, h = 17) => new Date(2026, 11, d, h).getTime();
  const a = [
    { sessionId: 's1', at: at(10), correct: true, lessonTitle: 'Unit 1' }, { sessionId: 's1', at: at(10), correct: false },
    { sessionId: 's2', at: at(11), correct: true }, { sessionId: 's3', at: at(12), correct: true }, { sessionId: 's4', at: at(12, 19), correct: true, retry: true },
    { sessionId: 's5', at: at(18), correct: true }, { sessionId: 's6', at: at(19), correct: true }, { sessionId: 's7', at: at(20), correct: true },
  ];
  const d = days(a);
  assert.equal(d.get(dayKey(at(12))).length, 2);
  assert.deepEqual(d.get(dayKey(at(10)))[0], { id: 's1', title: 'Unit 1', subject: undefined, start: at(10), questions: 2, good: 1, total: 2 });
  assert.deepEqual(streak(a, at(20, 21)), { current: 3, best: 3, total: 6, today: 1, waiting: false });
  assert.deepEqual(streak(a, at(21, 9)), { current: 3, best: 3, total: 6, today: 0, waiting: true }, 'pas encore de série aujourd’hui : la suite d’hier tient');
  assert.equal(streak(a, at(22, 9)).current, 0, 'un jour sauté : nouvelle suite, sans rien retirer');
});
import { TIPS } from '../app/js/learn/exercises.js';
test('consignes des exercices : une version anglaise simple et une aide française pour chacune', () => {
  for (const [k, [fr, en]] of Object.entries(TIPS)) {
    assert.ok(fr && en, k);
    assert.ok(!/[«»éèàêç]/.test(en), en);
    assert.deepEqual(lintText(fr), [], fr);
  }
});

test('vocabulaire du cours : toutes les entrées, les coquilles signalées corrigées, pas de magasin de fleurs', () => {
  assert.ok(ALL_ENTRIES.length >= 430, 'les 5 fiches sont là');
  const words = ALL_ENTRIES.map(v => v.word.toLowerCase());
  for (const bad of ['trouses', 'firman', 'painteur', 'mousse', 'flip-flaps']) assert.ok(!words.some(w => w.includes(bad)), bad);
  for (const good of ['trousers', 'the fireman', 'the painter', 'a mouse', 'the flip-flops']) assert.ok(words.includes(good), good);
  assert.ok(!words.some(w => w.includes('flower shop')));
  assert.ok(!ALL_ENTRIES.some(v => /une livre|un style\b/.test(v.fr)));
  // Les mots du professeur restent tels qu'ils sont donnés (choix du parent).
  assert.ok(words.includes('the garageman') && words.includes('i dress up'));
  for (const l of VOCAB_COURS) {
    assert.ok(l.id.startsWith('en1-cours-') && l.book && l.vocab.length >= 5, l.title);
    assert.equal(new Set(l.items.map(i => i.id)).size, l.items.length, 'pas de question en double : ' + l.title);
    for (const it of l.items) {
      assert.deepEqual(lintItem(it), [], it.q);
      assert.ok(inEnglish(it), 'consigne anglaise : ' + it.q);
      if (it.type === 'qcm') {
        assert.equal(it.choices.length, 3);
        const opts = it.choices.map(c => ALL_ENTRIES.find(v => v.word === c || v.fr === c)).filter(Boolean);
        for (const a of opts) for (const b of opts) if (a !== b && it.answer !== undefined) assert.ok(!(twins(a, b) && [a.word, a.fr].includes(it.answer)), 'pas de piège de sens proche : ' + it.q);
      }
    }
  }
});

test('orthographe : mots simples, syllabes puis lettres, miel seulement sans aide', () => {
  assert.ok(spellable({ word: 'a rabbit' }) && !spellable({ word: 'close your books' }) && !spellable({ word: 'the shoe(s)' }));
  const v = { word: 'a rabbit', fr: 'un lapin', key: 'a rabbit', lessonId: 'x' };
  assert.deepEqual(pieces(v, 0).parts, ['rab', 'bit']);
  assert.deepEqual(pieces(v, 1).parts, [...'rabbit']);
  assert.equal(pieces(v, 0).prefix, 'a ');
  const it = spellingItem(v, []);
  assert.equal(it.id, 'ortho:a rabbit'); assert.equal(it.type, 'spell'); assert.ok(it.ortho && inEnglish(it));
  const at = Date.now();
  const lv = spellLevels([{ itemId: 'ortho:a rabbit', correct: true, at: at - 2 * DAY }, { itemId: 'ortho:a rabbit', correct: false, wrote: 'a rabit', at }]);
  assert.equal(lv.get('a rabbit').missed, true); assert.equal(lv.get('a rabbit').wrote, 'a rabit');
  const pool = wordsOf(VOCAB_COURS), picked = spellingWords(pool, []);
  assert.equal(picked.length, 5); assert.ok(picked.every(spellable));
  const h = harvest([{ correct: true, format: 'spell', itemId: 'ortho:a', rare: true, at }, { correct: true, format: 'spell', itemId: 'ortho:b', at }]);
  assert.equal(h.by.miel, 1); assert.equal(h.by.ecrire, 1);
  assert.equal(fedTotal({ miel: 1, ecrire: 1 }), 3, 'le miel compte double');
});

test('une page couchée ou à l’envers est remise à l’endroit, et le texte blanc sur couleur devient noir sur blanc', async () => {
  const { textTurn, rotateQuarter, inkMap } = await import('../app/js/import/scanner.js');
  const w = 600, h = 800, d = new Uint8ClampedArray(w * h * 4).fill(255);
  const box = (x, y, bw, bh, c = 20) => { for (let yy = y; yy < y + bh; yy++) for (let xx = x; xx < x + bw; xx++) { const i = (yy * w + xx) * 4; d[i] = d[i + 1] = d[i + 2] = c; } };
  // Fausses lignes de texte : des lettres hautes (l, d) montent, quelques-unes (p, g) descendent.
  for (let l = 0; l < 25; l++) { let x = 40; for (let c = 0; c < 30; c++) { const up = c % 4 === 0, down = c % 9 === 0; box(x, 40 + l * 28 - (up ? 6 : 0), 7, 10 + (up ? 6 : 0) + (down ? 5 : 0)); x += c % 6 === 5 ? 19 : 11; } }
  const page = { width: w, height: h, data: d };
  for (const q of [0, 1, 2, 3]) assert.equal((textTurn(rotateQuarter(page, q)) + q) % 4, 0, `page tournée de ${q} quart(s)`);
  const tiny = { width: 3, height: 2, data: new Uint8ClampedArray([1, 0, 0, 255, 2, 0, 0, 255, 3, 0, 0, 255, 4, 0, 0, 255, 5, 0, 0, 255, 6, 0, 0, 255]) };
  assert.deepEqual([...rotateQuarter(tiny, 1).data].filter((_, i) => i % 4 === 0), [4, 1, 5, 2, 6, 3]);
  // Texte blanc sur une bulle verte.
  const W = 300, H = 120, g = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { g[i * 4] = 40; g[i * 4 + 1] = 150; g[i * 4 + 2] = 80; g[i * 4 + 3] = 255; }
  for (let y = 50; y < 62; y++) for (let x = 100; x < 104; x++) { const i = (y * W + x) * 4; g[i] = g[i + 1] = g[i + 2] = 250; }
  const ink = inkMap({ width: W, height: H, data: g }).data;
  assert.ok(ink[(55 * W + 102) * 4] < 100, 'la lettre devient foncée');
  assert.ok(ink[(20 * W + 30) * 4] > 200, 'le fond devient blanc');
});

test('les leçons de français de Lina suivent sa farde, avec des explications et des questions « En plus » repérables', async () => {
  const { LINA_FR: ALL, PROG_BOOK } = await import('../app/js/content/lina-fr.js');
  const LINA_FR = ALL.filter(l => !l.programme), PROG = ALL.filter(l => l.programme);
  assert.ok(PROG.length >= 10 && PROG.every(l => l.book === PROG_BOOK && /^l5-fr-P-\d+$/.test(l.id)), 'leçons du programme repérées');
  assert.deepEqual(ALL.slice(0, LINA_FR.length), LINA_FR, 'les fiches de la farde viennent d’abord');
  for (const l of PROG.map(fullLesson)) {
    assert.ok(l.fiche.length >= 3 && l.items.length >= 10, l.title);
    assert.equal(new Set(l.items.map(i => i.id)).size, l.items.length, `${l.title} : identifiants uniques`);
    for (const t of l.items.flatMap(i => [i, i.alt]).filter(Boolean)) assert.deepEqual(lintItem(t), [], `${l.title} / ${t.q}`);
  }
  // Chaque mauvais choix a sa propre explication.
  for (const t of ALL.flatMap(l => l.items).flatMap(i => [i, i.alt]).filter(t => t?.type === 'qcm'))
    for (const c of t.choices) if (c !== t.answer) assert.ok(t.nope?.[c], `${t.q} / pourquoi pas « ${c} » ?`);
  const { struggling } = await import('../app/js/learn/extras.js');
  assert.deepEqual(LINA_FR.map(l => l.book.split(' ').at(-1)), ['I.1', 'I.2', 'I.3', 'II.1', 'II.2', 'II.3', 'II.4', 'III.1', 'III.2', 'III.3', 'IV.1']);
  assert.equal(new Set(LINA_FR.map(l => l.id)).size, LINA_FR.length);
  for (const l of LINA_FR.map(fullLesson)) {
    assert.ok(l.fiche.length >= 2 && l.items.length >= 9, l.title);
    assert.ok(l.items.some(i => i.extra) && l.items.some(i => !i.extra), `${l.title} : questions de la fiche et questions en plus`);
    assert.equal(new Set(l.items.map(i => i.id)).size, l.items.length, `${l.title} : identifiants uniques`);
    for (const i of l.items) {
      for (const t of [i, i.alt].filter(Boolean)) assert.deepEqual(lintItem(t), [], `${l.title} / ${t.q}`);
      if (i.alt) { assert.equal(i.alt.id, i.id); assert.equal(i.alt.notion, i.notion); const k = t => JSON.stringify([t.q, t.answer, t.pairs, t.cards]); assert.notEqual(k(i.alt), k(i)); }
    }
  }
  const a = (correct, extra, k) => ({ lessonId: 'x', correct, extra, retry: false, at: k });
  assert.equal(struggling('x', [a(true, true, 1), a(false, true, 2), a(false, true, 3), a(false, true, 4)]), true, 'trop d’erreurs sur les questions en plus');
  assert.equal(struggling('x', [a(true, true, 1), a(true, true, 2), a(false, true, 3), a(true, true, 4)]), false);
  assert.equal(struggling('x', [1, 2, 3, 4, 5, 6].map(k => a(k === 1, false, k))), true, 'la leçon elle-même est difficile');
});

test('les autres matières de 5e, l’arabe et la religion : leçons complètes, expliquées, sans plus de 3 choix', async () => {
  const { LINA_P5 } = await import('../app/js/content/lina-p5.js');
  const { ARABE, ARABE_MEHDI, ISLAM } = await import('../app/js/content/arabe-islam.js');
  const { guide } = await import('../app/js/learn/guide.js');
  const { SUBJECTS } = await import('../app/js/content/subjects.js');
  const { LINA_FR } = await import('../app/js/content/lina-fr.js');
  const all = [...LINA_P5, ...ARABE, ...ARABE_MEHDI.filter(l => !ARABE.some(x => x.id === l.id)), ...ISLAM];
  assert.deepEqual([...new Set(LINA_P5.map(l => l.subject))], ['math', 'sci', 'hg']);
  assert.ok(LINA_P5.every(l => l.programme && /^l5-(math|sci|hg)-P-\d+$/.test(l.id)), 'repérées comme programme de 5e');
  assert.ok([...ARABE, ...ISLAM].every(l => l.maison && !l.programme), 'arabe et religion : à la maison, pour les deux enfants');
  assert.equal(new Set(all.map(l => l.id)).size, all.length);
  for (const l of all) {
    assert.ok(SUBJECTS.some(s => s.id === l.subject), l.subject);
    assert.ok(l.fiche.length >= 2 && l.items.length >= 8, l.title);
    assert.equal(new Set(l.items.map(i => i.id)).size, l.items.length, `${l.title} : identifiants uniques`);
    for (const t of l.items) {
      assert.deepEqual(lintItem(t), [], `${l.title} / ${t.q}`);
      if (t.type === 'qcm') for (const c of t.choices) if (c !== t.answer) assert.ok(t.nope?.[c], `${t.q} / pourquoi pas « ${c} » ?`);
      if (t.type === 'match') assert.equal(new Set(t.pairs.map(p => p[1])).size, t.pairs.length, `${t.q} : réponses distinctes`);
    }
  }
  // Chaque page de leçon se construit, même une fiche faite seulement d'un tableau.
  for (const l of [...LINA_FR, ...all]) assert.ok(guide(fullLesson(l)).length, l.title);
});

test('une série quittée en route se reprend là où l’enfant s’était arrêté', async () => {
  const mem = new Map();
  globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: k => mem.delete(k) };
  const { keptSeries } = await import('../app/js/learn/exercises.js');
  const { device } = await import('../app/js/core/store.js');
  const key = k => [...mem.keys()].find(x => x.endsWith(k));
  assert.equal(keptSeries('l1'), null);
  device.set('serie:mehdi:l1', { at: Date.now(), i: 3, good: 2, first: 3, queue: [1, 2, 3, 4, 5].map(n => ({ item: { id: 'q' + n } })) });
  device.set('serie:lina:l1', { at: Date.now(), i: 3, good: 2, first: 3, queue: [1, 2, 3, 4, 5].map(n => ({ item: { id: 'q' + n } })) });
  assert.ok(key('l1'));
  const s = keptSeries('l1');
  assert.equal(s?.i, 3, 'reprise à la 4e question');
  device.set('serie:mehdi:l1', { at: Date.now() - 4 * 864e5, i: 1, queue: [{}, {}] });
  device.set('serie:lina:l1', { at: Date.now() - 4 * 864e5, i: 1, queue: [{}, {}] });
  assert.equal(keptSeries('l1'), null, 'après 3 jours, une nouvelle série commence');
});

test('arabe : la prononciation est vérifiée par la lettre, et chaque famille de lettres a sa couleur', async () => {
  const { compare } = await import('../app/js/learn/oral.js');
  const { arabicColor } = await import('../app/js/learn/arabic.js');
  const { ARABE } = await import('../app/js/content/arabe-islam.js');
  assert.equal(compare('بَاء', ['باء']).good, 1);
  assert.equal(compare('بَاء', ['تاء']).good, 0);
  assert.equal(compare('أَلِف', ['الف']).good, 1);
  assert.equal(compare('ثَاء', ['تاء']).good, 1, 'th souvent écrit t par la reconnaissance');
  assert.equal(compare('ثَاء', ['ساء']).good, 1);
  assert.equal(compare('ذَال', ['زال']).good, 1);
  assert.equal(compare('تَاء', ['باء']).good, 0, 'les autres lettres restent exactes');
  assert.equal(arabicColor('ب'), arabicColor('ت'));
  assert.notEqual(arabicColor('ب'), arabicColor('ج'));
  for (const l of ARABE) {
    assert.ok(l.speak?.length >= 6, l.id);
    for (const w of l.speak) assert.ok(arabicColor(w), w);
  }
});

test('arabe pour Mehdi : jamais plus de 4 lettres nouvelles par leçon, et assez d’exercices', async () => {
  const { ARABE_MEHDI } = await import('../app/js/content/arabe-islam.js');
  for (const l of ARABE_MEHDI) {
    for (const s of l.fiche) assert.ok((s.pairs?.length ?? 0) <= 4, `${l.id} ${s.title}`);
    for (const it of l.items) assert.ok((it.cards?.length ?? 0) <= 4 && (it.pairs?.length ?? 0) <= 4, `${l.id} ${it.q}`);
    assert.ok(l.items.length >= 6, l.id);
    assert.ok(l.speak.length <= 4 || l.id === 'ar-6' || l.id === 'ar-5', l.id);
  }
});

test('arabe : tracer, formes, atelier et reconnaissance à l’écoute', async () => {
  const { ARABE, ARABE_MEHDI, LETTRES } = await import('../app/js/content/arabe-islam.js');
  const { stepsOf } = await import('../app/js/learn/plan.js');
  const { formsOf } = await import('../app/js/learn/arabic-play.js');
  assert.equal(Object.keys(LETTRES).length, 28);
  for (const x of Object.values(LETTRES)) assert.ok(x.name && x.say, x.c);
  assert.equal(formsOf('ب').length, 4);
  assert.deepEqual(formsOf('د').map(f => f[0]), ['seule', 'à la fin'], 'د ne s’attache pas à la lettre qui suit');
  for (const l of [...ARABE, ...ARABE_MEHDI]) {
    const ids = stepsOf(l).map(s => s.id);
    if (l.letters || l.digits) assert.ok(ids.includes('ecrire'), l.id);
    if (l.atelier) assert.ok(ids.includes('atelier') && stepsOf(l).find(s => s.id === 'atelier').optional, l.id);
    for (const it of l.items.filter(i => i.hear)) for (const c of it.choices) assert.ok(it.hear[c], `${it.q} / ${c}`);
  }
  for (const l of ARABE_MEHDI) assert.ok((l.atelier ?? []).length <= 4, l.id);
});

test('arabe : chaque lettre a sa vraie voix enregistrée', async () => {
  const { nativeClip, AR_FILES, AR_ORDER } = await import('../app/js/learn/arabic-voice.js');
  const { LETTRES } = await import('../app/js/content/arabe-islam.js');
  const { existsSync, statSync, readFileSync } = await import('node:fs');
  assert.equal(AR_FILES.length, 28);
  for (const f of AR_FILES) { const p = new URL('../app/' + f, import.meta.url); assert.ok(existsSync(p) && statSync(p).size > 2000, f); }
  for (const x of Object.values(LETTRES)) { assert.ok(nativeClip(x.say), `nom de ${x.c}`); assert.equal(nativeClip(x.say), nativeClip(x.c)); }
  assert.equal(nativeClip('ب'), 'sons/ar/02.mp3'); assert.equal(nativeClip('ي'), 'sons/ar/28.mp3'); assert.equal(nativeClip('كِتَاب'), null);
  assert.equal(new Set(AR_ORDER).size, 28);
  const sw = readFileSync(new URL('../app/sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes("sons/ar/") && sw.includes('js/learn/arabic-voice.js'), 'les sons arabes marchent hors ligne');
});
test('difficulté qui s’adapte : plus dur quand c’est facile, plus simple après des erreurs', () => {
  const a = (ok, i) => ({ at: i, correct: ok, itemId: 'q' + i });
  assert.equal(levelOf([]), 1, 'au début : niveau normal');
  assert.equal(levelOf(Array.from({ length: 10 }, (_, i) => a(i !== 3, i))), 2, '9 sur 10 : un peu plus difficile');
  assert.equal(levelOf(Array.from({ length: 20 }, (_, i) => a(i !== 3, i))), 3, '19 sur 20 : encore plus');
  assert.equal(levelOf([...Array.from({ length: 20 }, (_, i) => a(true, i)), a(false, 20), a(false, 21), a(false, 22)]), 1, 'des erreurs récentes : on redescend');
  assert.equal(levelOf(Array.from({ length: 12 }, (_, i) => ({ ...a(true, i), retry: true }))), 1, 'les réponses du 2e essai ne comptent pas');
  assert.equal(levelOf([], 2), 2, 'Lina commence un cran plus haut');
  assert.equal(levelOf(Array.from({ length: 20 }, (_, i) => a(true, i)), 2), 4, 'Lina : jusqu’au niveau 4');
  assert.equal(levelOf(Array.from({ length: 10 }, (_, i) => a(i < 3, i)), 2), 1, 'Lina : beaucoup d’erreurs, plus simple');
  assert.equal(levelOf(Array.from({ length: 10 }, (_, i) => a(i < 3, i))), 1, 'Mehdi ne descend jamais sous 1');
  for (const l of ENGLISH1.filter(l => l.id.includes('-u2-'))) for (const i of l.items.filter(i => i.type === 'qcm')) {
    assert.equal(i.choices.length, 2, i.q); assert.equal(atLevel(i, 1), i);
    const hard = atLevel(i, 2).choices; assert.equal(hard.length, 3, i.q);
    assert.deepEqual(lintItem({ ...i, choices: hard }), [], i.q); assert.ok(i.choices.every(c => hard.includes(c)));
  }
  const items = [{ id: 'a', type: 'qcm' }, { id: 'b', type: 'qcm' }, { id: 'c', type: 'order' }];
  assert.deepEqual(pickItems(items, [], 2, 1).map(i => i.id).sort(), ['a', 'b']);
  assert.ok(pickItems(items, [], 2, 2).some(i => i.type === 'order'), 'plus haut niveau : une phrase à construire passe devant');
});

test('chaque phrase anglaise à remettre en ordre a sa traduction française, montrée après la réponse', async () => {
  const { COURS } = await import('../app/js/content/vocab-cours.js');
  const { PHRASES_FR } = await import('../app/js/content/phrases-fr.js');
  const all = [...ENGLISH1, ...COURS, ...EXAMPLES].flatMap(l => l.items ?? []).flatMap(i => [i, i.alt].filter(Boolean)).filter(i => i.type === 'order' && i.lang === 'en');
  assert.ok(all.length > 50);
  for (const i of all) assert.ok(i.fr ?? PHRASES_FR[i.answer], `pas de traduction pour « ${i.answer} »`);
  assert.equal(COURS.flatMap(l => l.items).find(i => i.answer === 'At the butcher shop, I buy minced meat.')?.fr, 'À la boucherie, j’achète de la viande hachée.');
});

test('les évaluations de Mehdi gardent le texte du parent et mènent à des leçons qui existent', async () => {
  const { EVALUATIONS, EVAL_LESSONS } = await import('../app/js/content/evaluations-mehdi.js');
  const ids = new Set([...ENGLISH1, ...EVAL_LESSONS].map(l => l.id));
  assert.equal(EVALUATIONS.length, 7);
  assert.equal(EVALUATIONS[4].text, 'Anglais, U5 grammaire et vocabulaire Unit 1 (sur 1), prof Loiseaux');
  for (const e of EVALUATIONS) { assert.match(e.day, /^\d{4}-\d\d-\d\d$/); assert.ok(e.lessons.length); for (const l of e.lessons) assert.ok(ids.has(l), l); }
  for (const l of EVAL_LESSONS) for (const i of l.items) { assert.deepEqual(lintItem(i), [], `${l.id} ${i.id}`); if (i.type === 'qcm') assert.ok(i.choices.length <= 3 && i.choices.includes(i.answer)); }
});

test('le fichier d’agenda des évaluations est à jour', async () => {
  const { agenda, AGENDA } = await import('../tools/agenda.mjs');
  assert.equal(readFileSync(AGENDA, 'utf8'), agenda(), 'lancer node tools/agenda.mjs');
  for (const line of agenda().split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
});

test('le programme du jour contient toujours une leçon d’une évaluation proche', async () => {
  const { EVAL_LESSONS } = await import('../app/js/content/evaluations-mehdi.js');
  const all = [...ENGLISH1, ...VOCAB_COURS, ...EVAL_LESSONS], soon = ['ev-geo-demo-1', 'ev-geo-demo-2'];
  const plan = dailyPlan(all, [], 3, soon);
  assert.ok(plan.length <= 3 && plan[0].id === 'ev-geo-demo-1');
  // La première leçon déjà travaillée : c'est la suivante qui vient.
  const done = [{ lessonId: 'ev-geo-demo-1', itemId: 'd1', at: Date.now() - 2 * DAY, correct: true, subject: 'hg' }];
  assert.equal(dailyPlan(all, done, 3, soon).find(l => soon.includes(l.id)).id, 'ev-geo-demo-2');
  assert.deepEqual(dailyPlan(all, [], 3, []).map(l => l.id), dailyPlan(all, []).map(l => l.id));
});

test('avant l’évaluation de vocabulaire, les mots du jour viennent de ses leçons (l’Unit 1)', async () => {
  const { EVALUATIONS } = await import('../app/js/content/evaluations-mehdi.js');
  const voc = EVALUATIONS.filter(e => e.vocab);
  assert.equal(voc.length, 1);
  const words = wordsOf(ENGLISH1.filter(l => voc[0].lessons.includes(l.id)));
  assert.ok(words.length > 100 && words.every(w => w.lessonId.startsWith('en1-u1-')));
});
