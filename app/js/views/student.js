import { h, add, btn, bar, accordion, icon, toast, plural, fmtDate, toTop } from '../core/ui.js';
import { list, get, save, remove, uid, device, child } from '../core/store.js';
import { EXAMPLES } from '../content/lessons.js';
import { ENGLISH1 } from '../content/english1.js';
import { COURS } from '../content/vocab-cours.js';
import { EVAL_LESSONS } from '../content/evaluations-mehdi.js';
import { evalCard, soonLessons } from './evaluations.js';
import { LINA_FR } from '../content/lina-fr.js';
import { LINA_P5 } from '../content/lina-p5.js';
import { ARABE, ARABE_MEHDI, ISLAM } from '../content/arabe-islam.js';
import { SCREEN } from '../content/cat-lines.js';
import { withExtras, extrasWanted } from '../learn/extras.js';
import { subject, SUBJECTS } from '../content/subjects.js';
import { fullLesson, pairOf, shuffle } from '../learn/generator.js';
import { guide, langOf } from '../learn/guide.js';
import { reader } from '../learn/reader.js';
import { stepsOf, stepId, dailyPlan, pickItems, dayKey, fromBook, levelOf, atLevel } from '../learn/plan.js';
import { autoSyll } from '../learn/syllables.js';
import { runSeries, keptSeries } from '../learn/exercises.js';
import { arabicStyle, arabicColor } from '../learn/arabic.js';
import { animation } from '../learn/animations.js';
import { listen, listenMini, speak } from '../learn/voice.js';
import { oralSeries } from '../learn/oral.js';
import { writeStep, workshop } from '../learn/arabic-play.js';
import { endNote, notesSection } from './notes.js';
import { foxCard, harvestNote } from './foxes.js';
import { buddyName } from './cats.js';
import { weekStrip, seriesSection } from './days.js';
import { wordsCard, lessonWords, wordsToDo, spellingCard, dailyDone, spellToDo } from './words.js';
import { sigleFilter } from '../core/quality.js';
import { totals, counted, evolution, DAY } from '../core/score.js';
import { shrinkPhoto } from '../import/photo.js';

// Les leçons d'exemple servent seulement à essayer l'application : cachées tant que le parent ne les montre pas.
export const showExamples = () => get('reglages')?.examples === true;
// Leçons intégrées : livre d'anglais et vocabulaire du cours pour Mehdi ; fiches de français de la farde pour Lina.
const builtIn = () => child() === 'mehdi' ? [...ENGLISH1, ...COURS, ...EVAL_LESSONS, ...ARABE_MEHDI, ...ISLAM] : child() === 'lina' ? [...[...LINA_FR, ...LINA_P5].filter(l => !l.programme || extrasWanted()).map(l => withExtras(l)), ...ARABE, ...ISLAM] : [];
export const lessons = () => [...list('lesson').sort((a, b) => b.at - a.at), ...builtIn(), ...(showExamples() ? EXAMPLES : [])];
export const findLesson = id => lessons().find(l => l.id === id) ?? null;
const go = p => { location.hash = '#/' + p; };
/** Sur le téléphone du parent, on essaie les exercices : rien n'entre dans les résultats de l'élève. */
export const PARENT_NOTE = 'Vous êtes sur le téléphone du parent. Vos réponses ne comptent pas dans les résultats de votre enfant.';
const trying = () => device.get('role') === 'parent';
// Une seule série de mots par jour : « Mes mots du jour » vaut aussi l'étape des mots de la leçon, et l'inverse.
const isDone = (l, s) => !!get(stepId(l.id, s)) || (s === 'mots' && dailyDone());

export const badge = id => { const s = subject(id); return h('span', { class: `badge ${s.css}` }, `${s.icon} ${s.label}`); };
/** Accès direct aux exercices, sans passer par les étapes précédentes. */
const exBtn = (l, cls = '') => fullLesson(l).items?.length ? btn('✏️ Faire les exercices', () => go(`lecon/${l.id}/questions`), cls) : null;
/** Exercices commencés puis quittés (par « Cours », l'accueil…) : on y revient toujours là où l'enfant s'est arrêté. */
const paused = l => trying() ? null : keptSeries(l.id) ?? keptSeries(l.id + ':defi');
const pausedText = p => `question ${Math.min(p.i + 1, p.queue.length)} sur ${p.queue.length}`;
const resumeBtn = (l, p) => btn(['▶️ Continuer mes exercices', h('small', {}, `Tu t’es arrêté${child() === 'lina' ? 'e' : ''} à la ${pausedText(p)}.`)], () => go(`lecon/${l.id}/questions`), 'choice');
const exampleTag = l => l.example && h('span', { class: 'badge plain' }, 'Leçon d’exemple');
const bookTag = l => l.book && h('span', { class: 'badge plain' }, l.book);

function lessonCard(l, { withPlan } = {}) {
  const steps = stepsOf(fullLesson(l)).filter(s => !s.optional), done = steps.filter(s => isDone(l, s.id)).length, p = paused(l);
  return h('article', { class: 'card lesson' }, h('div', { class: 'row tight' }, badge(l.subject), exampleTag(l), bookTag(l)), h('h3', {}, l.title),
    withPlan && bar(done, steps.length, `${plural(done, 'étape faite', 'étapes faites')} sur ${steps.length}`),
    p ? resumeBtn(l, p) : btn(done === 0 ? 'Commencer' : done < steps.length ? 'Continuer' : 'Revoir la leçon', () => go('lecon/' + l.id), withPlan ? '' : 'soft'),
    l.mode === 'preparation' || p ? null : exBtn(l, 'soft'));
}

/** Programme du jour : les mots d'abord, puis les leçons, dans l'ordre. Un seul gros bouton dit par quoi continuer. */
function todayCard(plan) {
  const words = wordsToDo(), tasks = [];
  if (words != null) tasks.push({ icon: '🧠', title: 'Mes mots d’anglais du jour', detail: words ? `${plural(words, 'mot', 'mots')}, environ 5 minutes` : 'C’est fait pour aujourd’hui.', done: !words, href: 'mots' });
  const spell = spellToDo();
  if (spell != null) tasks.push({ icon: '✍️', title: 'Spell it! J’écris mes mots', detail: spell ? `${plural(spell, 'mot', 'mots')} à bien écrire, sans chrono` : 'C’est fait pour aujourd’hui.', done: !spell, href: 'orthographe' });
  for (const raw of plan) {
    const l = fullLesson(raw), must = stepsOf(l).filter(s => !s.optional), next = must.find(s => !isDone(l, s.id)), left = must.filter(s => !isDone(l, s.id)).length, p = paused(l);
    if (p) { tasks.push({ icon: subject(l.subject).icon, title: `${subject(l.subject).label} : ${l.title}`, detail: `Exercices commencés : tu continues à la ${pausedText(p)}`, done: false, paused: true, href: l.subject === 'ar' ? `lecon/${l.id}` : `lecon/${l.id}/questions` }); continue; }
    tasks.push({ icon: subject(l.subject).icon, title: `${subject(l.subject).label} : ${l.title}`, detail: next ? `Étape suivante : ${next.label.charAt(0).toLowerCase() + next.label.slice(1)} (${left} sur ${must.length} à faire)` : 'Toutes les étapes sont faites aujourd’hui.', done: !next, href: next && l.subject !== 'ar' ? `lecon/${l.id}/${next.id}` : `lecon/${l.id}` });
  }
  const first = tasks.find(t => !t.done);
  return h('section', { class: 'card today' }, h('h2', {}, '📋 Mon programme du jour'),
    h('ol', { class: 'steps' }, tasks.map((t, i) => h('li', {}, h('a', { href: '#/' + t.href, class: `step ${t.done ? 'done' : ''} ${t === first ? 'next' : ''}` },
      h('span', { class: 'num' }, t.done ? icon('check') : String(i + 1)), h('span', { class: 'emoji', 'aria-hidden': 'true' }, t.icon), h('span', {}, t.title, h('small', {}, t.detail)))))),
    first ? btn(`${tasks.indexOf(first) === 0 && !tasks.some(t => t.done) && !first.paused ? 'Commencer' : 'Continuer'} : ${first.title}`, () => go(first.href)) : h('p', { class: 'feedback yes' }, '🌟 Ton programme du jour est terminé. Bravo ! Tu peux t’arrêter ou refaire une série.'));
}

/** Le programme est choisi une fois par jour, puis il ne bouge plus : rien ne change sous les yeux de l'élève. */
function todayPlan(all) {
  const key = `pas:${dayKey()}:programme:plan`, saved = get(key);
  const kept = saved?.ids?.map(id => all.find(l => l.id === id)).filter(Boolean) ?? [];
  if (kept.length) return kept;
  const plan = dailyPlan(all, list('attempt'), 3, soonLessons());
  if (!trying() && plan.length) save('step', key, { lessonId: 'programme', step: 'plan', day: dayKey(), ids: plan.map(l => l.id) });
  return plan;
}

export function home(root) {
  const all = lessons(), plan = todayPlan(all), prep = all.filter(l => l.mode === 'preparation' && !l.example), name = get('reglages')?.name;
  const pending = list('document').filter(d => !d.ready).length;
  add(root, 
    h('h1', {}, child() === 'lina' ? SCREEN.hello(name) : name ? `Bonjour ${name} !` : 'Bonjour !'),
    h('p', { class: 'lead' }, plan.length ? (child() === 'lina' ? SCREEN.plan(buddyName()) : 'Voici ton plan du jour. Tu avances à ton rythme.') : 'Aucune leçon n’est encore prête. Ajoute une page de cours pour commencer.'),
    plan.length ? todayCard(plan) : null,
    evalCard(),
    foxCard(),
    weekStrip(),
    plan.length ? h('h2', {}, 'Le détail') : null,
    wordsCard(),
    spellingCard(),
    ...plan.map(l => lessonCard(l, { withPlan: true })),
    prep.length ? h('section', { class: 'prep' }, h('h2', {}, '🧭 Préparer le prochain cours'), h('p', {}, 'Ici, tu découvres une feuille avant de la faire en classe. Ce n’est pas une révision.'), prep.slice(0, 3).map(l => lessonCard(l))) : null,
    pending ? h('p', { class: 'info' }, `${plural(pending, 'document attend', 'documents attendent')} une relecture. Tu les trouves dans « Cours ».`) : null);
}

export function lessonView(root, id) {
  const raw = findLesson(id);
  if (!raw) return add(root, h('h1', {}, 'Cette leçon n’existe plus.'), btn('Retour à l’accueil', () => go('')));
  const l = fullLesson(raw), steps = stepsOf(l), must = steps.filter(s => !s.optional), done = must.filter(s => isDone(l, s.id)).length, next = steps.find(s => !isDone(l, s.id));
  if (l.subject === 'ar') return arabicPage(root, l, steps);
  add(root, h('div', { class: 'row tight' }, badge(l.subject), exampleTag(l), bookTag(l), l.mode === 'preparation' && h('span', { class: 'badge prepa' }, '🧭 Préparation')),
    h('h1', {}, l.title),
    l.example && h('p', { class: 'info' }, 'Cette leçon sert à essayer l’application. Elle ne vient pas de tes cours.'),
    bar(done, must.length, done === must.length ? 'Toutes les étapes sont faites aujourd’hui. Bravo !' : `${plural(done, 'étape faite', 'étapes faites')} sur ${must.length}`),
    paused(l) ? resumeBtn(l, paused(l)) : exBtn(raw, l.mode === 'preparation' ? 'soft' : ''),
    guide(l).length ? btn(['🔊 Fais-moi la leçon', h('small', {}, l.mode === 'preparation' ? 'J’écoute les mots et les consignes, une partie à la fois.' : 'J’écoute la fiche, une partie à la fois.')], () => go(`lecon/${id}/ecouter`), 'choice') : null,
    h('ol', { class: 'steps' }, steps.map((s, i) => h('li', {}, h('a', { href: `#/lecon/${l.id}/${s.id}`, class: `step ${isDone(l, s.id) ? 'done' : ''} ${s === next ? 'next' : ''}` },
      h('span', { class: 'num' }, isDone(l, s.id) ? icon('check') : String(i + 1)), h('span', { class: 'emoji', 'aria-hidden': 'true' }, s.icon),
      h('span', {}, s.label, s.optional && h('small', {}, 'Cette étape est facultative.')))))),
    raw.docId && get(raw.docId) ? btn('Voir la feuille d’origine', () => go('document/' + raw.docId), 'soft') : null);
}

/** Écouter toute la fiche vaut l'étape « Je lis la fiche repère ». En préparation, aucune étape n'est cochée. */
function listenView(root, l, steps) {
  const parts = guide(l);
  if (!parts.length) return lessonView(root, l.id);
  add(root, h('p', { class: 'crumb' }, l.title), h('h1', {}, 'Fais-moi la leçon'), reader(parts, { onEnd: async () => {
    if (!trying() && steps.some(s => s.id === 'fiche')) await save('step', stepId(l.id, 'fiche'), { lessonId: l.id, step: 'fiche', day: dayKey() });
    toast('Tu as écouté toute la leçon. Bravo !');
    go('lecon/' + l.id);
  } }));
}

export function stepView(root, id, step) {
  const raw = findLesson(id);
  if (!raw) return lessonView(root, id);
  const l = fullLesson(raw), steps = stepsOf(l), k = steps.findIndex(s => s.id === step);
  if (step === 'ecouter') return listenView(root, l, steps);
  if (k < 0) return lessonView(root, id);
  const finish = async () => {
    if (!trying()) await save('step', stepId(id, step), { lessonId: id, step, day: dayKey() });
    go(steps[k + 1] ? `lecon/${id}/${steps[k + 1].id}` : `lecon/${id}`);
  };
  const body = h('div', {});
  add(root, h('p', { class: 'crumb' }, `Étape ${k + 1} sur ${steps.length} : ${steps[k].label}`), body);
  const nextBtn = btn(steps[k + 1] ? 'Continuer vers l’étape suivante' : 'Terminer la leçon', finish);
  STEP[step](body, l, { finish, nextBtn });
}

const STEP = {
  fiche(root, l, { nextBtn }) {
    const f = sigleFilter(), en = l.subject === 'en', imported = !l.items?.length || !(l.example || l.book);
    add(root, h('p', { class: 'lead' }, 'Appuie sur un titre pour ouvrir une partie.'),
      ...l.fiche.map(sec => {
        const lines = (sec.lines ?? []).map(f);
        // Dans un cours d'anglais, une explication en français est lue par la voix française.
        const lang = t => imported && en && (pairOf(t) || langOf(t) === 'en-GB') ? 'en-GB' : 'fr-FR';
        return accordion(sec.title, [
          lines.map(t => h('p', { class: 'ficheline' }, listenMini(t, lang(t)), h('span', {}, t))),
          sec.table && h('table', { class: 'conj', lang: sec.lang }, h('tbody', {}, sec.table.map(([a, b]) => { const [x, y] = b.split('|'); return h('tr', {}, h('th', { scope: 'row' }, a), h('td', {}, x, h('mark', {}, y)), h('td', {}, listenMini(`${a.split(',')[0]} ${x}${y}`, sec.lang === 'en' ? 'en-GB' : 'fr-FR'))); }))),
          sec.pairs && h('table', { class: 'pairs' }, h('tbody', {}, sec.pairs.map(([a, b]) => h('tr', {}, h('td', {}, listenMini(a, subject(l.subject).voice)), h('td', {}, h('strong', { lang: subject(l.subject).voice.slice(0, 2), style: arabicStyle(a) }, a), h('span', {}, b)))))),
          sec.ex && h('div', { class: 'exemple' }, h('strong', {}, 'Exemple'), sec.ex.map(e => h('p', { class: 'ficheline' }, listenMini(f(e), 'fr-FR'), h('span', {}, f(e))))),
          sec.en && h('div', { class: 'exemple' }, h('strong', {}, 'Exemple en anglais'), sec.en.map(e => h('p', { class: 'ficheline', lang: 'en' }, listenMini(e, 'en-GB'), h('span', {}, e)))),
        ], { emoji: sec.icon });
      }), nextBtn);
  },

  vocab(root, l, { nextBtn }) {
    let i = 0;
    const lang = subject(l.subject).voice, code = l.subject === 'en' ? 'en' : 'fr';
    const draw = () => {
      const v = l.vocab[i], cid = `carte:${l.id}:${v.word}`, own = get(cid) ?? {}, auto = v.syll || autoSyll(v.word, code), syll = own.syll || auto, parent = device.get('role') === 'parent';
      const pic = own.image ? h('img', { src: own.image, alt: v.fr || v.word }) : v.emoji ? h('span', { class: 'pic', role: 'img', 'aria-label': v.fr || v.word }, v.emoji) : h('span', { class: 'nopic' }, 'Ajoute une photo pour mieux retenir ce mot.');
      const file = h('input', { type: 'file', accept: 'image/*', class: 'sr', onchange: async e => { const f = e.target.files[0]; if (f) { try { await save('card', cid, { ...own, image: await shrinkPhoto(f, 480) }); draw(); } catch { toast('Cette image n’a pas pu être lue. Choisis une autre photo.'); } } } });
      const inSyll = h('input', { type: 'text', value: syll, autocapitalize: 'off', spellcheck: false });
      root.replaceChildren(bar(i + 1, l.vocab.length, `Mot ${i + 1} sur ${l.vocab.length}`),
        h('article', { class: 'card vocab' }, h('div', { class: 'picture' }, pic),
          h('h2', { lang: code }, v.word), code === 'en' || v.fr ? h('p', { class: 'trad' }, v.fr) : null,
          syll && h('div', { class: 'sylls', lang: code, 'aria-label': 'Syllabes' }, syll.split(/(·|\s+)/).filter(x => x.trim() && x !== '·').map(p => {
            const strong = code === 'en' && p.length > 1 && p === p.toUpperCase() && syll.includes('·');
            return h('button', { type: 'button', class: `syll ${strong ? 'stress' : ''}`, onclick: () => speak(p.toLowerCase(), lang, true) }, p.toLowerCase(), strong && h('small', {}, 'accent'));
          })),
          listen(v.word, lang, 'Écouter le mot'),
          v.ex && h('div', { class: 'exemple' }, h('p', { lang: code }, v.ex), v.exFr && h('p', { class: 'trad' }, v.exFr), listen(v.ex, lang, 'Écouter la phrase')),
          // Replié par défaut. L'élève peut seulement ajouter une photo ; la découpe se corrige sur le téléphone du parent.
          accordion(parent ? 'Personnaliser cette carte' : 'Ajouter ma photo', [
            h('label', { class: 'btn soft' }, own.image ? 'Changer la photo' : 'Choisir une photo', file),
            own.image && btn('Retirer la photo', async () => { await save('card', cid, { ...own, image: null }); draw(); }, 'soft'),
            parent && h('label', {}, code === 'en' ? 'Découpe en syllabes de « ' + v.word + ' ». Séparez avec un point ; mettez en majuscules la syllabe accentuée.' : 'Découpe en syllabes de « ' + v.word + ' ». Séparez les syllabes avec un point.', inSyll),
            parent && h('p', { class: 'hint' }, own.syll ? 'Cette découpe a été corrigée à la main.' : v.syll ? 'Cette découpe vient de la leçon.' : 'Cette découpe a été faite automatiquement. Vérifiez-la.'),
            parent && btn('Enregistrer la découpe', async () => { const t = inSyll.value.trim().replace(/[.\-•]/g, '·'); if (t.replace(/[·\s]/g, '').toLowerCase() !== v.word.replace(/[\s-]/g, '').toLowerCase()) return toast(`La découpe doit garder toutes les lettres de « ${v.word} ».`); await save('card', cid, { ...own, syll: t === auto ? null : t }); toast('La découpe est enregistrée. Elle sera envoyée sur les autres téléphones.'); draw(); }, 'soft'),
            parent && own.syll && btn('Revenir à la découpe d’origine', async () => { await save('card', cid, { ...own, syll: null }); draw(); }, 'soft'),
          ])),
        h('div', { class: 'row' }, i > 0 && btn('Mot précédent', () => { i--; draw(); }, 'soft'), i + 1 < l.vocab.length ? btn('Mot suivant', () => { i++; draw(); }) : nextBtn));
    };
    draw();
  },

  mots(root, l, { nextBtn }) {
    if (!dailyDone() || trying()) return lessonWords(root, l, nextBtn);
    // Les mots sont déjà faits aujourd'hui : on ne refait pas la même série une deuxième fois.
    const more = btn('Encore quelques mots, si tu veux', () => { root.replaceChildren(); lessonWords(root, l, nextBtn); }, 'soft');
    add(root, h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '✅'), h('h2', {}, 'Tes mots sont déjà faits aujourd’hui !'),
      h('p', {}, 'Tu as déjà fait ta série de mots. Tu peux passer à la suite.'), nextBtn, more));
  },

  anim(root, l, { nextBtn }) { add(root, animation(l.anim), nextBtn); },

  consignes(root, l, { nextBtn }) {
    const lang = l.subject === 'en' ? 'en-GB' : 'fr-FR';
    add(root, h('p', { class: 'lead' }, 'Voici les consignes de ta prochaine feuille. Chaque consigne est expliquée avec un exemple.'),
      ...l.consignes.map(c => {
        const solved = l.items.find(i => i.sentence && i.answer && c.samples.some(x => x.replace('…', i.answer) === i.sentence));
        return accordion(c.text, [
          listen(c.text, lang, 'Écouter la consigne'),
          h('p', { class: 'rule' }, `${c.icon} ${c.say}`),
          solved ? h('div', { class: 'exemple' }, h('strong', {}, 'Exemple guidé, déjà fait pour toi'),
            h('p', {}, '1. Je lis la phrase : ', h('b', { lang: 'en' }, c.samples.find(x => x.replace('…', solved.answer) === solved.sentence))),
            h('p', {}, '2. Je choisis parmi ces mots : ', h('b', {}, solved.choices.join(', '))),
            h('p', {}, '3. J’obtiens la phrase complète : ', h('b', {}, solved.sentence)), listen(solved.sentence, lang, 'Écouter la phrase'))
            : c.samples.length ? h('div', { class: 'exemple' }, h('strong', {}, 'Voici à quoi ressemble l’exercice'), h('p', {}, c.samples[0])) : null,
        ], { emoji: c.icon });
      }), nextBtn);
  },

  questions(root, l, { finish }) {
    const cat = child() === 'lina';
    if (trying()) add(root, h('p', { class: 'info' }, PARENT_NOTE));
    else if (l.mode === 'preparation') add(root, h('p', { class: 'info' }, 'Tu t’entraînes pour le prochain cours. Ces réponses ne changent pas ton pourcentage de réussite.'));
    const lvl = h('p', { class: 'info', hidden: true }), box = h('div', {}); add(root, lvl, box);
    // Lina peut choisir de refaire une série tout de suite, pour gagner plus de nourriture : jamais obligatoire.
    // Lina : 12 questions, les choix dans un autre ordre à chaque série, et un « Défi » qui mélange toutes les leçons de la matière.
    const run = (defi = false) => {
      let sessionId = uid();
      const mine = list('attempt'), pool = defi ? shuffle(builtIn().filter(x => x.subject === l.subject && x.mode !== 'preparation').flatMap(x => x.items.map(it => ({ ...it, from: { id: x.id, title: x.title } }))), sessionId) : l.items;
      const turn = it => it.choices ? { ...it, choices: shuffle(it.choices, sessionId + it.id) } : it;
      // Quand c'est facile pour l'enfant, la série devient doucement plus difficile : un peu plus longue, plus de phrases à construire, un troisième choix.
      const done = defi ? mine.filter(a => a.subject === l.subject) : mine.filter(a => a.lessonId === l.id), base = cat ? 2 : 1, level = levelOf(done, base);
      const items = pickItems(pool, done, (defi ? 15 : cat ? 12 : 6) + (level - 1) * (cat ? 2 : 1), level).map(it => atLevel(it, level)).map(it => cat ? { ...turn(it), ...(it.alt && { alt: turn(atLevel(it.alt, level)) }) } : it)
        .map(it => l.subject === 'ar' ? { ...it, noCold: true, ...(it.alt && { alt: { ...it.alt, noCold: true } }) } : it); // en arabe, une erreur ne touche jamais l'animal
      lvl.hidden = level <= base || trying(); lvl.textContent = level > base + 1 ? '⭐⭐ Tu réussis très bien : voici une série plus difficile.' : '⭐ Tu réussis bien : la série est un peu plus difficile.';
      toTop(box);
      runSeries(box, items, {
      keep: trying() ? null : l.id + (defi ? ':defi' : ''), meta: { sessionId }, onResume: m => { if (m?.sessionId) sessionId = m.sessionId; }, // sortie en cours de série : elle peut reprendre
      english: l.subject === 'en', vocab: l.subject === 'en' ? l.vocab : [], reward: !trying(),
      onAnswer: ({ item, correct, retry }) => trying() || save('attempt', uid(), { at: Date.now(), subject: l.subject, lessonId: item.from?.id ?? l.id, lessonTitle: item.from?.title ?? l.title, notion: item.notion, itemId: item.id, format: item.type, correct, retry, mode: l.mode, sessionId, ...(item.extra && { extra: true }) }),
      onFree: ({ item, answer }) => trying() || save('answer', uid(), { at: Date.now(), lessonId: l.id, lessonTitle: l.title, prompt: item.sentence ?? item.tiles.join(' / '), answer }),
      onEnd: ({ good, total, gained, cured }) => { if (!trying()) save('step', stepId(l.id, 'questions'), { lessonId: l.id, step: 'questions', day: dayKey() }); box.replaceChildren(h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, cat ? '😺' : '🌟'), h('h2', {}, cat ? SCREEN.end : 'La série est terminée !'),
        l.mode === 'preparation' ? null : endNote({ good, total }, sessionId),
        h('p', {}, total ? `Tu as trouvé ${plural(good, 'bonne réponse', 'bonnes réponses')} du premier coup, sur ${plural(total, 'question', 'questions')}.` : 'Tes réponses sont gardées pour les vérifier ensemble.'),
        h('p', {}, total && good < total ? (cat ? SCREEN.again : 'Les questions à revoir reviendront dans une prochaine série.') : cat ? SCREEN.proud(buddyName()) : 'Tu peux être fier de ton travail.'), harvestNote(gained, cured),
        cat && l.mode !== 'preparation' ? [h('p', { class: 'hint' }, SCREEN.moreHint), btn(SCREEN.more, () => run(), 'soft'),
          btn(`🏆 Défi : 15 questions de toutes tes leçons de ${subject(l.subject).label.toLowerCase()}`, () => run(true), 'soft')] : null, btn('Continuer', finish))); },
    }); };
    run(!keptSeries(l.id) && !!keptSeries(l.id + ':defi')); // un Défi laissé en route reprend aussi là où il s'était arrêté
  },

  ecrire(root, l, { nextBtn }) { writeStep(root, l, nextBtn); },
  atelier(root, l, { nextBtn }) { workshop(root, l, nextBtn, { slots: child() === 'mehdi' ? 2 : 3 }); },

  oral(root, l, { nextBtn }) {
    oralSeries(root, l.speak.filter(Boolean).slice(0, l.subject === 'ar' && child() === 'lina' ? 12 : 4), subject(l.subject).voice, nextBtn);
  },
};

// ---------- L'arabe sur une seule page ----------
// Ordre des leçons d'arabe de l'enfant (Mehdi : petits groupes de 4 lettres).
const arabicLessons = () => builtIn().filter(l => l.subject === 'ar');
/** Une leçon est finie quand ses étapes obligatoires ont été faites, un jour ou l'autre. */
const everDone = (l, s) => list('step').some(x => x.lessonId === l.id && x.step === s);
const finished = l => stepsOf(fullLesson(l)).filter(s => !s.optional).every(s => everDone(l, s.id));
/** La leçon d'arabe du jour : celle commencée aujourd'hui, sinon la première pas encore finie, sinon la première. */
export function arabicToday() {
  const all = arabicLessons();
  return all.find(l => stepsOf(fullLesson(l)).some(s => isDone(l, s.id))) ?? all.find(l => !finished(l)) ?? all[0] ?? null;
}

/** Tout sur la même page : ① écouter et dire, ② une explication si besoin, ③ s'exercer, ④ écrire, ⑤ bonus syllabes. */
function arabicPage(root, l, steps) {
  const must = steps.filter(s => !s.optional), num = ['①', '②', '③', '④', '⑤', '⑥'];
  const head = h('div', {}), end = h('div', {}), all = arabicLessons(), after = all[all.findIndex(x => x.id === l.id) + 1];
  const checks = {};
  let intro = null; // l'entrée des exercices, redessinée quand ① est fait
  const paint = () => {
    intro?.();
    const done = must.filter(s => isDone(l, s.id)).length;
    head.replaceChildren(bar(done, must.length, done === must.length ? 'Toute la leçon est faite aujourd’hui. Bravo !' : `${plural(done, 'partie faite', 'parties faites')} sur ${must.length}`));
    for (const [id, el] of Object.entries(checks)) el.replaceChildren(isDone(l, id) ? ' ✅' : '');
    end.replaceChildren(done === must.length ? h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '🌟'), h('h2', {}, 'Leçon finie ! Bravo.'),
      after ? btn(`Leçon suivante : ${after.title}`, () => go('lecon/' + after.id)) : h('p', {}, 'Tu as fini toutes les leçons d’arabe. Tu peux revoir celle que tu veux dans « Cours ».'),
      btn('Revenir à l’accueil', () => go(''), 'soft')) : '');
  };
  const mark = async id => { if (!trying()) await save('step', stepId(l.id, id), { lessonId: l.id, step: id, day: dayKey() }); paint(); };
  const goTo = id => { const el = document.getElementById('sec-' + id) ?? end; el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  const nextOf = id => steps.slice(steps.findIndex(s => s.id === id) + 1).find(s => s.id !== 'fiche')?.id;
  // L'étape finie se voit tout de suite, à l'endroit du bouton : ce qu'il reste à faire, puis on y va.
  const doneBtn = (id, label) => {
    const b = btn(label, async () => {
      await mark(id);
      const todo = must.find(s => !isDone(l, s.id));
      b.replaceWith(h('div', { class: 'feedback yes', 'aria-live': 'polite' }, h('strong', {}, todo ? `✅ C’est noté ! Il te reste : ${num[steps.indexOf(todo)]} ${todo.label}.` : '✅ C’est noté ! Toute la leçon est faite. Bravo !')));
      setTimeout(() => goTo(todo?.id ?? 'fin'), 900);
    });
    return b;
  };
  const section = (s, i, hint) => {
    const body = h('div', { class: 'sec-body' });
    checks[s.id] = h('span', {});
    return [h('section', { class: 'card onepage-sec', id: 'sec-' + s.id, 'data-quiet': '1' }, h('h2', {}, `${num[i]} ${s.icon} ${s.label}`, checks[s.id]), hint ? h('p', { class: 'hint' }, hint) : null, body), body];
  };
  const say = subject(l.subject).voice;
  const strip = l.letters?.length ? h('div', { class: 'ar-strip', role: 'group', 'aria-label': 'Les lettres du jour' }, l.letters.map(x => h('button', { type: 'button', class: 'ar-chip', style: `color:${arabicColor(x.c) ?? ''};border-color:${arabicColor(x.c) ?? ''}`, 'aria-label': `${x.c}, ${x.name}`, onclick: () => speak(x.say, say) }, h('span', { lang: 'ar' }, x.c), h('small', {}, x.name)))) : null;
  add(root, h('div', { class: 'row tight' }, badge(l.subject), bookTag(l)), h('h1', {}, l.title), strip, head);
  steps.forEach((s, i) => {
    if (s.id === 'fiche') {
      const box = h('div', {}); STEP.fiche(box, l, { nextBtn: null });
      checks.fiche = h('span', {});
      return add(root, h('section', { class: 'onepage-sec', id: 'sec-fiche' }, accordion(`${num[i]} ${s.label}`, [h('p', { class: 'hint' }, 'Ouvre seulement si tu en as besoin : comment lire, les points, les sons…'), box], { emoji: '💡' })));
    }
    if (s.id === 'atelier') {
      const box = h('div', {}); workshop(box, l, '', { slots: child() === 'mehdi' ? 2 : 3 });
      checks.atelier = h('span', {});
      return add(root, h('section', { class: 'onepage-sec', id: 'sec-atelier' }, accordion(`${num[i]} ${s.label}`, [h('p', { class: 'hint' }, 'Si tu as envie : ce n’est pas obligatoire.'), box], { emoji: '🧩' })));
    }
    const [sec, body] = section(s, i, s.id === 'questions' && trying() ? PARENT_NOTE : null);
    add(root, sec);
    if (s.id === 'oral') oralSeries(body, l.speak.filter(Boolean).slice(0, l.letters?.length || (child() === 'lina' ? 12 : 4)), say, doneBtn('oral', l.letters?.length ? '✔️ J’ai écouté et dit toutes les lettres' : '✔️ J’ai fini'));
    // Les exercices commencent quand l'enfant arrive ici : le compagnon ne parle pas pendant qu'il écoute les lettres.
    const go3 = () => { intro = null; body.replaceChildren(); delete sec.dataset.quiet; STEP.questions(body, l, { finish: async () => { await mark('questions'); goTo(nextOf('questions')); } }); };
    // On apprend les lettres avant de s'exercer : si ① n'a jamais été fait, un rappel doux, jamais un cadenas.
    const heard = () => !steps.some(x => x.id === 'oral') || isDone(l, 'oral') || everDone(l, 'oral') || paused(l);
    if (s.id === 'questions') (intro = () => body.replaceChildren(...(paused(l)
      ? [h('p', {}, `Tu avais commencé tes exercices. Tu t’es arrêté${child() === 'lina' ? 'e' : ''} à la ${pausedText(paused(l))}.`), btn('▶️ Continuer mes exercices', go3)]
      : heard()
      ? [h('p', {}, child() === 'mehdi' ? 'Des questions courtes sur les lettres du jour.' : 'Des questions sur les lettres du jour. Tu peux écouter chaque réponse.'), btn('▶️ Commencer les exercices', go3)]
      : [h('p', { class: 'ar-first' }, '👂 Avant les exercices, écoute d’abord les lettres du jour en ①. Comme ça, tu les connais !'), btn('⬆️ Écouter d’abord les lettres ①', () => goTo('oral')), btn('Je les connais déjà', go3, 'soft small')])))();
    if (s.id === 'ecrire') writeStep(body, l, doneBtn('ecrire', l.digits?.length ? '✔️ J’ai écrit tous les chiffres' : '✔️ J’ai écrit toutes les lettres'));
  });
  add(root, end);
  paint();
}

// ---------- Bibliothèque ----------
export function courses(root) {
  const docs = list('document').sort((a, b) => b.at - a.at), all = lessons(), parent = device.get('role') === 'parent';
  add(root, h('h1', {}, 'Les cours'), btn('Ajouter une page ou un PDF', () => go('ajouter')));
  const wait = docs.filter(d => !d.ready);
  if (wait.length) add(root, h('h2', {}, 'À relire avant les exercices'), ...wait.map(d => h('article', { class: 'card' }, badge(d.subject), h('h3', {}, d.title),
    h('p', {}, `Document ajouté le ${fmtDate(d.at)}. Il faut vérifier que le texte est bien lu.`), h('div', { class: 'row' }, btn('Relire le texte', () => go('relire/' + d.id)), btn('Voir le document', () => go('document/' + d.id), 'soft')))));
  for (const s of SUBJECTS) {
    const mine = all.filter(l => l.subject === s.id);
    if (!mine.length) continue;
    const row = l => h('li', {}, h('a', { class: 'step', href: `#/lecon/${l.id}` }, h('span', {}, l.title, (l.example || l.book) && h('small', {}, l.book ?? 'Leçon d’exemple'))),
      h('div', { class: 'row tight' }, exBtn(l, 'soft small'), !l.example && l.docId && get(l.docId) && btn('Voir la feuille', () => go('document/' + l.docId), 'soft small'), parent && l.docId && btn('Corriger le texte', () => go('relire/' + l.docId), 'soft small')));
    const rev = mine.filter(l => l.mode !== 'preparation' && fromBook(l)), extra = mine.filter(l => !fromBook(l)), prep = mine.filter(l => l.mode === 'preparation');
    const today = s.id === 'ar' && !parent ? arabicToday() : null;
    if (today) add(root, h('section', { class: 'card ar-today' }, h('h2', {}, `${s.icon} Ta leçon d’arabe du jour`), h('h3', {}, today.title),
      h('p', { class: 'hint' }, 'Tout est sur la même page : écouter et dire, une explication si besoin, s’exercer, écrire.'),
      btn(stepsOf(fullLesson(today)).some(x => isDone(today, x.id)) ? '▶️ Continuer' : '▶️ Commencer', () => go('lecon/' + today.id))));
    add(root, accordion(today ? `${s.label} : revoir une autre leçon (${mine.length})` : `${s.label} (${plural(mine.length, 'leçon', 'leçons')})`, [
      rev.length ? [h('h3', {}, 'Réviser un cours déjà vu'), h('ul', { class: 'steps' }, rev.map(row))] : null,
      extra.length ? [h('h3', {}, 'Autres cours importés'), h('p', { class: 'hint' }, 'L’application ne les propose pas dans le plan du jour. Elle utilise les leçons du livre.'), h('ul', { class: 'steps' }, extra.map(row))] : null,
      prep.length ? [h('h3', {}, '🧭 Préparer le prochain cours'), h('ul', { class: 'steps' }, prep.map(row))] : null,
    ], { emoji: s.icon }));
  }
}

// ---------- Progrès, version sobre ----------
export function progress(root) {
  const all = counted(list('attempt')), t = totals(all), week = totals(all.filter(a => a.at > Date.now() - 7 * DAY)), e = evolution(all);
  const say = { up: `Tu progresses : ton score a gagné ${e.delta} points.`, stable: 'Ton travail est régulier. Continue comme ça !', down: 'Certaines notions demandent encore un peu d’entraînement. On les revoit ensemble.', none: 'Continue quelques exercices pour voir ton évolution ici.' }[e.status];
  add(root, h('h1', {}, 'Mes progrès'),
    h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, { up: '🌱', stable: '🌿', down: '🤝', none: '🌰' }[e.status]), h('h2', {}, say)),
    notesSection(),
    foxCard(),
    seriesSection(),
    t.total ? h('div', { class: 'tiles-stat' }, stat('Bonnes réponses depuis le début', t.correct), stat('Questions faites depuis le début', t.total), stat('Réussite depuis le début', `${t.rate} %`), stat('Questions faites ces 7 derniers jours', week.total)) : null,
    ...SUBJECTS.map(s => [s, totals(all.filter(a => a.subject === s.id))]).filter(([, x]) => x.total).map(([s, x]) => h('section', { class: 'card' }, badge(s.id), bar(x.correct, x.total, `${plural(x.correct, 'bonne réponse', 'bonnes réponses')} sur ${x.total}`))));
}
export const stat = (label, value) => h('div', { class: 'stat' }, h('span', {}, label), h('strong', {}, String(value)));
export { remove };
