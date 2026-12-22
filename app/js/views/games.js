// Écrans des épreuves : l'accueil du jour, la fiche d'une épreuve, le jeu « Word Order », l'oral « Speak »
// et le bilan de fin de séance. Aucun chrono, aucune comparaison avec d'autres joueurs, rien ne se perd.
import { h, s, add, btn, bar, accordion, plural } from '../core/ui.js';
import { list, get, save, uid, device } from '../core/store.js';
import { GAMES, gameById, gameStats, playedToday, totalStars, energy, unlocked, nextAccessory, ACCESSORIES, levelOf, LEVELS, curve } from '../core/games.js';
import { streak } from '../core/foxes.js';
import { evolution, skillOf, counted } from '../core/score.js';
import { L } from '../content/fox-lines.js';
import { fullLesson } from '../learn/generator.js';
import { fromBook, pickItems, dayKey } from '../learn/plan.js';
import { runSeries, frenchToggle } from '../learn/exercises.js';
import { oralSeries } from '../learn/oral.js';
import { listenMini } from '../learn/voice.js';
import { spellable } from '../learn/spelling.js';
import { foxSvg, englishBubble, current, health, harvestNote } from './foxes.js';
import { weekStrip } from './days.js';
import { endNote } from './notes.js';
import { wordsToDo, bookWords } from './words.js';
import { lessons, PARENT_NOTE } from './student.js';
import { ENGLISH1 } from '../content/english1.js';
import { GOAL_ID, goalProgress, daysLeft, perDay } from '../core/goals.js';

const go = p => { location.hash = '#/' + p; };
const parent = () => device.get('role') === 'parent';
const orals = () => list('oral');
const enLessons = () => lessons().filter(l => l.subject === 'en' && l.mode !== 'preparation' && fromBook(l)).map(fullLesson);
const prepLessons = () => lessons().filter(l => l.mode === 'preparation');

/** Les phrases à remettre dans l'ordre, avec leur leçon d'origine. */
export const orderItems = () => enLessons().flatMap(l => l.items.filter(i => i.type === 'order').map(i => ({ ...i, lessonId: l.id, lessonTitle: l.title })));
/** Les phrases à dire, 4 par séance, qui changent chaque jour. */
const hash = t => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
export function speakSentences(n = 4, day = dayKey()) {
  const all = [...new Set(enLessons().flatMap(l => (l.speak ?? []).filter(t => t && t.trim().split(/\s+/).length >= 3)))];
  return all.sort((a, b) => hash(day + a) - hash(day + b)).slice(0, n);
}

/** Épreuves possibles aujourd'hui : seulement celles qui ont du contenu. */
// ---------- Unit 1 en 10 jours ----------
// La date de fin est posée le premier jour (aujourd'hui + 9 jours), puis gardée : la dose du jour = ce qui reste / jours restants.
let asked = false;
function unitGoal() {
  const g = get(GOAL_ID);
  if (g || parent()) return g;
  const until = dayKey(Date.now() + 9 * 86_400_000), auto = { label: 'Unit 1 en 10 jours', preset: 'unit1', until, at: Date.now(), auto: true };
  if (!asked) { asked = true; save('objectif', GOAL_ID, auto); }
  return auto;
}
/** Où il en est aujourd'hui : la dose du jour et les nouvelles questions réussies aujourd'hui. */
let paceMemo = null;
export function unitPace() {
  const attempts = list('attempt'), key = `${attempts.length}:${attempts.at(-1)?.at ?? 0}:${dayKey()}:${get(GOAL_ID)?.until ?? ''}`;
  if (paceMemo?.key === key) return paceMemo.value;
  const value = computePace(attempts);
  paceMemo = { key, value };
  return value;
}
function computePace(attempts) {
  const g = unitGoal() ?? { preset: 'unit1', until: dayKey(Date.now() + 9 * 86_400_000) };
  const p = goalProgress(g, attempts, fullLesson), today = dayKey(), firstRight = new Map();
  for (const a of [...attempts].sort((x, y) => x.at - y.at)) if (a.correct && !firstRight.has(a.itemId)) firstRight.set(a.itemId, a.at);
  const ids = new Set(ENGLISH1.flatMap(l => (fullLesson(l).items ?? []).map(i => i.id)));
  const todayNew = [...firstRight].filter(([id, at]) => ids.has(id) && dayKey(at) === today).length;
  const left = p.total - p.done, days = daysLeft(g.until) || 1, target = perDay(left + todayNew, days);
  return { p, target, todayNew, rest: Math.max(0, target - todayNew), done: p.complete || todayNew >= target };
}

export function available() {
  const ok = { unit1: !unitPace().p.complete, mots: wordsToDo() != null, ortho: bookWords().filter(spellable).length >= 3, phrases: orderItems().length >= 3, parler: speakSentences().length > 0, prepa: prepLessons().length > 0 };
  return GAMES.filter(g => ok[g.id]);
}
const statsOf = id => gameStats(id, list('attempt'), orals());
const doneToday = id => id === 'unit1' ? unitPace().done : playedToday(id, list('attempt'), orals());
const playRoute = g => g.play ?? (prepLessons()[0] ? `lecon/${prepLessons()[0].id}` : '');
/** La prochaine épreuve pas encore jouée aujourd'hui. */
export const nextGame = (after = null) => { const a = available(), i = a.findIndex(g => g.id === after); return [...a.slice(i + 1), ...a.slice(0, i + 1)].find(g => g.id !== after && !doneToday(g.id)) ?? null; };

const tile = (g, done = false) => h('span', { class: `g-tile g-${g.id}`, 'aria-hidden': 'true' }, done ? '✓' : g.icon);
const levelChip = st => h('small', { class: 'lv-chip' }, `Niveau ${st.level.n}`);

/** Le renard, avec ses accessoires gagnés autour de lui. */
function foxWithToys(stars) {
  const toys = unlocked(stars);
  return h('div', { class: 'hero-fox' }, h('div', { class: 'buddy-fox' }, foxSvg(current(), { sick: health().level, awake: true })),
    toys.length ? h('div', { class: 'toys', 'aria-label': `Accessoires : ${toys.map(t => t.fr).join(', ')}` }, toys.map(t => h('span', { 'aria-hidden': 'true' }, t.emoji))) : null);
}

// ---------- Accueil du jour ----------
export function dailyHero() {
  const games = available(), attempts = list('attempt'), o = orals(), st = streak(attempts), stars = totalStars(attempts, o), en = energy(games.map(g => g.id), attempts, o);
  const name = get('reglages')?.name, left = en.max - en.have, fox = foxWithToys(stars), b = englishBubble(fox.querySelector('.buddy-fox'));
  const day = new Date().toLocaleDateString('fr-BE', { weekday: 'long' });
  b.say([!games.length ? L.morning : left ? (en.have ? L.left(left) : L.morning) : L.dayDone],
    [!games.length || (left && !en.have) ? 'Bonjour ! Prêt pour l’entraînement du jour ?' : left ? `Encore ${plural(left, 'épreuve', 'épreuves')} aujourd’hui. On joue ensemble !` : 'Tu as fait toutes tes épreuves aujourd’hui. Je suis très fier de toi !']);
  return h('section', { class: 'hero-day' },
    h('span', { class: 'day-chip' }, day),
    h('h1', {}, name ? `Bonjour ${name} !` : 'Bonjour !'),
    h('div', { class: 'hero-row' }, fox, b.node),
    h('div', { class: 'hero-chips' },
      h('a', { class: 'hchip', href: '#/series' }, `🐾 ${st.current ? plural(st.current, 'jour', 'jours') + ' de suite' : 'Commence ta suite'}`),
      h('span', { class: 'hchip', role: 'img', 'aria-label': `Énergie du renard : ${en.have} sur ${en.max}` }, '⚡', h('span', { class: 'cells', 'aria-hidden': 'true' }, Array.from({ length: en.max }, (_, i) => h('i', { class: i < en.have ? 'on' : '' })))),
      h('a', { class: 'hchip', href: '#/renards' }, `⭐ ${plural(stars, 'étoile', 'étoiles')}`)));
}

/** Le gros bouton du haut, comme « Commencer » : il lance tout de suite la prochaine épreuve du jour. */
export function startButton(games = available()) {
  const g = nextGame();
  if (g) return h('a', { class: 'hero-start start-main', href: '#/' + playRoute(g) }, `▶ ${games.some(x => doneToday(x.id)) ? 'Continue' : 'Start'}`, h('small', {}, ` · ${games.some(x => doneToday(x.id)) ? 'Continuer' : 'Commencer'} : ${g.en}`));
  return games.length ? h('a', { class: 'hero-start start-main', href: `#/epreuve/${games[0].id}` }, '🔁 Play again', h('small', {}, ' · Rejouer')) : null;
}

export function dailyTraining() {
  const games = available();
  if (!games.length) return null;
  const first = games.find(g => !doneToday(g.id)), done = games.filter(g => doneToday(g.id)).length;
  return h('section', { class: 'training' },
    h('h2', {}, '🏋️ Mon entraînement du jour', h('small', {}, `${done} sur ${games.length}`)),
    h('ul', { class: 'game-list' }, games.map(g => {
      const ok = doneToday(g.id), st = statsOf(g.id);
      return h('li', {}, h('a', { class: `game-row ${ok ? 'done' : ''} ${g === first ? 'next' : ''}`, href: `#/epreuve/${g.id}` }, tile(g, ok),
        h('span', { class: 'g-name' }, h('strong', { lang: 'en' }, g.en), h('small', { class: `g-sub g-${g.id}-t` }, g.fr)),
        h('span', { class: 'g-state' }, ok ? '✅ Fait' : g.id === 'unit1' ? (p => h('small', { class: 'lv-chip', lang: 'en' }, `${p.todayNew}/${p.target} today`))(unitPace()) : levelChip(st))));
    })),
    first ? btn(done ? `Continuer : ${first.en}` : 'Commencer', () => go(`epreuve/${first.id}`), 'big-btn')
      : h('p', { class: 'feedback yes' }, '🌟 Ton entraînement du jour est terminé. Bravo ! Tu peux rejouer une épreuve si tu veux.'));
}

// ---------- Fiche d'une épreuve ----------
/** Les 8 niveaux en pastilles : faits, actuel, à venir. */
function levelSteps(lv) {
  return h('div', { class: 'lv-steps', role: 'img', 'aria-label': `Niveau ${lv.n} sur ${LEVELS.length}` }, LEVELS.map((x, i) =>
    h('span', { class: i + 1 < lv.n ? 'past' : i + 1 === lv.n ? 'now' : '' }, i + 1 < lv.n ? '✓' : String(i + 1))));
}
function levelCard(g, st) {
  const lv = st.level;
  return h('section', { class: 'card level' },
    h('div', { class: 'lv-head' }, h('div', {}, h('small', {}, 'Niveau actuel'), h('strong', {}, `${lv.n}. ${lv.fr}`), h('small', { lang: 'en' }, lv.en)),
      lv.next ? h('div', { class: 'right' }, h('small', {}, 'Prochain niveau'), h('strong', {}, `${lv.n + 1}. ${lv.next.fr}`)) : h('div', { class: 'right' }, h('strong', {}, '🌟 Niveau maximum'))),
    levelSteps(lv),
    lv.next ? bar(st.points - lv.from, lv.next.need - lv.from, `Encore ${plural(lv.toNext, g.id === 'parler' ? 'phrase' : 'bonne réponse', g.id === 'parler' ? 'phrases' : 'bonnes réponses')} pour le niveau ${lv.n + 1}`) : null,
    lv.next && lv.toNext <= 3 ? h('p', { class: 'soon' }, '⬆️ Le niveau suivant est tout proche !') : null,
    h('h3', { class: 'goals-title' }, 'Objectifs', h('small', {}, `⭐ ${plural(st.stars, 'étoile gagnée', 'étoiles gagnées')} ici`)),
    goalsList(st));
}
function goalsList(st) {
  return h('ul', { class: 'goals' }, st.goals.map(x => h('li', {}, h('span', { class: 'goal-ico', 'aria-hidden': 'true' }, x.icon),
    h('span', {}, h('span', {}, `${x.fr} : `, h('strong', {}, `${x.value}/${x.target}`)), h('small', { lang: 'en' }, x.en),
      h('span', { class: 'mini-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.min(100, 100 * (x.value - x.from) / (x.target - x.from))}%` }))),
    h('span', { class: 'goal-stars', 'aria-label': plural(x.reached, 'étoile gagnée', 'étoiles gagnées') }, `⭐ ${x.reached}`))));
}
function rulesBox(g) {
  const help = frenchToggle(g.rulesFr);
  return accordion('Rules of the game · Règles du jeu', [g.rules.map(r => h('p', { class: 'ficheline', lang: 'en' }, listenMini(r, 'en-GB'), h('span', {}, r))), h('div', { class: 'row tight' }, help.toggle), help.box], { emoji: '🎓' });
}

export function gameView(root, id) {
  const g = gameById(id);
  if (!g) return go('');
  const st = statsOf(id), can = available().some(x => x.id === id), others = available().filter(x => x.id !== id);
  const pic = h('div', { class: 'buddy-fox' }, foxSvg(current(), { sick: health().level, awake: true })), b = englishBubble(pic);
  b.say([L.ready(g.en)], [`Prêt ? On joue à « ${g.en} » !`], { auto: true });
  const change = h('div', { class: 'change', hidden: true }, others.map(o => h('a', { class: 'game-row small', href: `#/epreuve/${o.id}` }, tile(o, doneToday(o.id)), h('span', { class: 'g-name' }, h('strong', { lang: 'en' }, o.en), h('small', {}, o.fr)))));
  const changeBtn = btn('🔁 Changer d’épreuve', () => { change.hidden = !change.hidden; changeBtn.setAttribute('aria-expanded', String(!change.hidden)); }, 'soft pill', { 'aria-expanded': 'false' });
  add(root,
    h('header', { class: `g-banner g-${id}` }, h('div', {}, h('h1', { lang: 'en' }, g.en, doneToday(id) ? ' ✅' : ''), h('p', {}, g.fr)), h('span', { class: 'g-big', 'aria-hidden': 'true' }, g.icon)),
    h('div', { class: 'buddy' }, pic, b.node),
    levelCard(g, st),
    can ? null : h('p', { class: 'info' }, 'Il n’y a pas encore assez de contenu pour cette épreuve.'),
    h('div', { class: 'row pills' }, h('span', { class: 'rules-wrap' }, rulesBox(g)), others.length ? changeBtn : null),
    change,
    can ? btn('▶ Jouer', () => go(playRoute(g)), `big-btn play g-${id}`) : null);
}

// ---------- Les épreuves qui ont leur propre écran ----------
export function playGame(root, id) {
  if (id === 'unit1') return playUnit(root);
  if (id === 'phrases') return playPhrases(root);
  if (id === 'parler') return playSpeak(root);
  go(`epreuve/${id}`);
}

/** Une série courte de l'Unit 1 : les questions pas encore réussies, leçon après leçon, dans l'ordre du livre. */
function playUnit(root) {
  const trying = parent(), sessionId = uid(), before = statsSnapshot(), pace = unitPace();
  const right = new Set(list('attempt').filter(a => a.correct).map(a => a.itemId)), of = new Map();
  const todo = [];
  for (const l of ENGLISH1) { const full = fullLesson(l); for (const it of full.items ?? []) { of.set(it.id, full); if (!right.has(it.id)) todo.push(it); } }
  const size = Math.max(5, Math.min(10, pace.rest || 8)), items = todo.slice(0, size);
  const lesson = of.get(items[0]?.id);
  add(root, h('h1', { lang: 'en' }, '📘 Unit 1'), lesson ? h('p', { class: 'tag' }, lesson.title) : null);
  if (trying) add(root, h('p', { class: 'info' }, PARENT_NOTE));
  if (!items.length) return add(root, h('section', { class: 'card end' }, h('h2', { lang: 'en' }, '🏆 Unit 1 is finished!'), h('p', {}, 'Tu as réussi toutes les questions de l’Unit 1. Bravo !')));
  const box = h('div', {}); add(root, box);
  const vocab = [...new Set(items.map(i => of.get(i.id)))].flatMap(l => l.vocab ?? []);
  runSeries(box, items, {
    english: true, vocab, reward: !trying,
    onAnswer: ({ item, correct, retry }) => { const l = of.get(item.id); return trying || save('attempt', uid(), { at: Date.now(), subject: 'en', lessonId: l.id, lessonTitle: l.title, notion: item.notion, itemId: item.id, format: item.type, correct, retry, mode: 'revision', sessionId }); },
    onFree: ({ item, answer }) => { const l = of.get(item.id); return trying || save('answer', uid(), { at: Date.now(), lessonId: l.id, lessonTitle: l.title, prompt: item.sentence ?? item.tiles?.join(' / '), answer }); },
    onEnd: end => { const after = unitPace();
      box.replaceChildren(h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '📘'),
        h('h2', { lang: 'en' }, after.done ? 'Today’s Unit 1 is done!' : `Well done! ${after.rest} more ${after.rest > 1 ? 'questions' : 'question'} today.`),
        h('p', {}, after.done ? 'Ta dose de l’Unit 1 est faite pour aujourd’hui. Bravo !' : `Bravo ! Encore ${plural(after.rest, 'question', 'questions')} aujourd’hui pour rester sur le chemin des 10 jours.`),
        h('p', { class: 'hint' }, `Unit 1 : ${after.p.finishedLessons} leçons terminées sur ${after.p.lessons.length}.`),
        endNote(end, sessionId), harvestNote(end.gained, end.cured)),
      gameReport('unit1', { before, replay: () => { root.replaceChildren(); playUnit(root); } })); },
  });
}

function playPhrases(root) {
  const trying = parent(), attempts = list('attempt'), sessionId = uid(), all = orderItems();
  add(root, h('h1', { lang: 'en' }, '🧩 Word Order'));
  if (trying) add(root, h('p', { class: 'info' }, PARENT_NOTE));
  const box = h('div', {}); add(root, box);
  const before = statsSnapshot();
  runSeries(box, pickItems(all, attempts, 5), {
    english: true, vocab: [], reward: !trying,
    onAnswer: ({ item, correct, retry }) => trying || save('attempt', uid(), { at: Date.now(), subject: 'en', lessonId: item.lessonId, lessonTitle: item.lessonTitle, notion: item.notion, itemId: item.id, format: 'order', correct, retry, mode: 'revision', sessionId }),
    onEnd: end => box.replaceChildren(h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '🧩'), h('h2', {}, 'Bravo, tu as construit tes phrases !'), endNote(end, sessionId), harvestNote(end.gained, end.cured)),
      gameReport('phrases', { before, replay: () => { root.replaceChildren(); playPhrases(root); } })),
  });
}

function playSpeak(root) {
  const sentences = speakSentences(), before = statsSnapshot();
  add(root, h('h1', { lang: 'en' }, '🎤 Speak'));
  if (!sentences.length) return add(root, h('p', { class: 'info' }, 'Il n’y a pas encore de phrases à dire.'));
  if (parent()) add(root, h('p', { class: 'info' }, PARENT_NOTE));
  const box = h('div', {}); add(root, box);
  const end = btn('J’ai fini', async () => {
    end.disabled = true;
    if (!parent()) await save('oral', uid(), { at: Date.now(), n: sentences.length, day: dayKey() }); // seulement « fait » : ce qui est dit n'est ni noté ni enregistré
    box.replaceChildren(h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '🎤'), h('h2', {}, 'Bravo, tu as parlé anglais !'),
      h('p', {}, `Tu as dit ${plural(sentences.length, 'phrase', 'phrases')}. Il n’y a pas de note : chaque essai t’aide à progresser.`)),
      gameReport('parler', { before, replay: () => { root.replaceChildren(); playSpeak(root); } }));
    scrollTo(0, 0);
  });
  oralSeries(box, sentences, 'en-GB', end);
}

// ---------- Bilan de fin de séance ----------
export const statsSnapshot = () => ({ stars: totalStars(list('attempt'), orals()), levels: Object.fromEntries(GAMES.map(g => [g.id, statsOf(g.id).level.n])) });

/** Courbe de la réussite, une valeur par séance. Une seule série : pas de légende, les valeurs restent lisibles dans le tableau. */
export function curveChart(points, title = 'Mon évolution') {
  if (points.length < 2) return h('p', { class: 'hint' }, 'La courbe apparaît après deux séances. Continue !');
  const W = 320, H = 150, P = 28, x = i => P + (W - 2 * P) * i / (points.length - 1), y = r => H - 22 - (H - 44) * r / 100;
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.rate).toFixed(1)}`).join(' ');
  const date = at => new Date(at).toLocaleDateString('fr-BE', { day: 'numeric', month: 'short' });
  const last = points.at(-1);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'curve', role: 'img', 'aria-label': `${title} : ${points.map(p => p.rate + ' %').join(', ')}` },
    ...[0, 50, 100].flatMap(r => [s('line', { x1: P, x2: W - P, y1: y(r), y2: y(r), class: 'grid' }), s('text', { x: 2, y: y(r) + 4, class: 'axis' }, `${r}%`)]),
    s('path', { d: `${path} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z`, class: 'area' }),
    s('path', { d: path, class: 'line' }),
    ...points.map((p, i) => s('circle', { cx: x(i), cy: y(p.rate), r: i === points.length - 1 ? 6 : 4.5, class: i === points.length - 1 ? 'dot last' : 'dot' }, s('title', {}, `${date(p.at)} : ${p.good} sur ${p.total} (${p.rate} %)`))),
    s('text', { x: Math.min(x(points.length - 1), W - 40), y: Math.max(14, y(last.rate) - 10), class: 'val' }, `${last.rate} %`),
    s('text', { x: P, y: H - 4, class: 'axis' }, date(points[0].at)), s('text', { x: W - P, y: H - 4, class: 'axis end' }, date(last.at)));
  return h('div', { class: 'curve-box' }, svg,
    accordion('Voir les chiffres', h('table', { class: 'pairs' }, h('tbody', {}, points.map(p => h('tr', {}, h('td', {}, date(p.at)), h('td', {}, `${p.good} sur ${p.total} du premier coup (${p.rate} %)`)))))));
}

const SKILL_FR = { vocabulaire: 'Vocabulaire', ecoute: 'Écouter un mot', ecrire: 'Écrire un mot', phrases: 'Construire des phrases', grammaire: 'Grammaire et règles' };
const SAY = e => e.status === 'up' ? `📈 +${e.delta} points` : e.status === 'stable' ? '🟰 Stable' : e.status === 'down' ? '🌱 On continue à s’entraîner' : '⏳ Pas encore assez de réponses';
/** Évolution par compétence : ta séance d'aujourd'hui comparée à TES séances d'avant. Jamais aux autres. */
export function skillsTable(attempts = list('attempt')) {
  const by = new Map(); for (const a of counted(attempts)) { const k = skillOf(a); by.set(k, [...(by.get(k) ?? []), a]); }
  const rows = Object.keys(SKILL_FR).filter(k => by.has(k));
  if (!rows.length) return null;
  return h('section', { class: 'card skills' }, h('h3', {}, '🧭 Mon évolution par compétence'),
    h('p', { class: 'hint' }, 'Tes résultats récents comparés à tes résultats d’avant. Jamais aux autres joueurs.'),
    h('ul', { class: 'skill-rows' }, rows.map(k => { const e = evolution(by.get(k)); return h('li', {}, h('span', {}, SKILL_FR[k]), h('strong', { class: `trend ${e.status}` }, SAY(e))); })));
}

/** Bilan d'une épreuve : niveau, objectifs, courbe, série de jours, compétences, puis « Rejouer » et « Suivant ». */
export function gameReport(id, { before = null, replay } = {}) {
  const g = gameById(id), st = statsOf(id), after = statsSnapshot(), up = before && after.levels[id] > before.levels[id];
  const toy = before ? ACCESSORIES.find(a => before.stars < a.need && after.stars >= a.need) : null, next = nextGame(id);
  const pic = h('div', { class: 'buddy-fox' }, foxSvg(current(), { sick: health().level, awake: true })), b = englishBubble(pic);
  if (toy) b.say([L.newToy], [`Regarde ! J’ai un nouvel objet pour ma tanière : ${toy.fr}. Merci !`], { auto: true });
  else if (up) b.say([L.levelUp], ['Niveau supérieur ! Bravo !'], { auto: true });
  else if (!next) b.say([L.dayDone], ['Tu as fait toutes tes épreuves aujourd’hui. Je suis très fier de toi !'], { auto: true });
  else b.say([L.replay], ['Bon travail ! Tu veux rejouer ?'], { auto: true });
  const mine = id === 'parler' ? [] : list('attempt').filter(a => ({ mots: x => x.itemId?.startsWith('mot:'), ortho: x => x.itemId?.startsWith('ortho:'), phrases: x => x.format === 'order', prepa: x => x.mode === 'preparation' })[id]?.(a));
  const stars = after.stars, na = nextAccessory(stars);
  return h('div', { class: 'report' },
    h('section', { class: `report-head g-${id}` }, h('h2', {}, `${g.icon} Bilan · `, h('span', { lang: 'en' }, g.en)),
      up ? h('p', { class: 'big-news' }, `🎉 Nouveau niveau : ${st.level.n}. ${st.level.fr} !`) : null,
      toy ? h('p', { class: 'big-news' }, `🎁 Nouvel accessoire pour ton renard : ${toy.emoji} ${toy.fr} !`) : null,
      h('div', { class: 'buddy' }, pic, b.node)),
    id === 'parler' ? h('section', { class: 'card' }, h('h3', {}, '📈 Mon évolution'), h('p', {}, `Tu as dit ${plural(st.points, 'phrase', 'phrases')} en anglais depuis le début, en ${plural(st.sessions, 'séance', 'séances')}.`))
      : h('section', { class: 'card' }, h('h3', {}, '📈 Mon évolution'), curveChart(curve(mine))),
    weekStrip(),
    levelCard(g, st),
    h('p', { class: 'hint center' }, na ? `⭐ ${plural(stars, 'étoile', 'étoiles')}. Encore ${na.need - stars} pour débloquer ${na.emoji} ${na.fr}.` : `⭐ ${plural(stars, 'étoile', 'étoiles')}. Tous les accessoires sont débloqués !`),
    skillsTable(),
    h('div', { class: 'row end-btns' }, replay ? btn('🔁 Rejouer', replay, 'soft pill') : null,
      next ? btn(`Suivant : ${next.en} ›`, () => go(`epreuve/${next.id}`), 'pill') : btn('Retour à l’accueil ›', () => go(''), 'pill')));
}

// ---------- Refuge du renard ----------
export function refugeCard() {
  const attempts = list('attempt'), o = orals(), stars = totalStars(attempts, o), games = available(), en = energy(games.map(g => g.id), attempts, o);
  return h('section', { class: 'card refuge' }, h('h2', {}, '🏕️ Mon refuge'),
    h('p', {}, `⚡ Énergie de jeu aujourd’hui : ${en.have} sur ${en.max}. Chaque épreuve jouée donne de l’énergie à ton renard.`),
    h('p', {}, `⭐ ${plural(stars, 'étoile gagnée', 'étoiles gagnées')}. Chaque objectif atteint dans une épreuve donne une étoile.`),
    h('ul', { class: 'toys-grid' }, ACCESSORIES.map(a => h('li', { class: stars >= a.need ? 'got' : 'locked' }, h('span', { class: 'toy', 'aria-hidden': 'true' }, stars >= a.need ? a.emoji : '🔒'),
      h('small', {}, stars >= a.need ? a.fr : `${a.fr} : ${plural(a.need, 'étoile', 'étoiles')}`)))),
    h('p', { class: 'hint' }, 'Les étoiles et les accessoires ne se perdent jamais, même après une erreur.'));
}

// ---------- Vue parent ----------
export function parentGames() {
  const games = available();
  if (!games.length) return null;
  return h('section', { class: 'card' }, h('h2', {}, '🏋️ Épreuves du jour (motivation)'),
    h('p', { class: 'hint' }, 'Les niveaux montent avec les bonnes réponses du premier essai (pour l’oral : les phrases dites). Ils ne descendent jamais. Pas de chrono, pas de comparaison avec d’autres enfants.'),
    h('ul', { class: 'list' }, games.map(g => { const st = statsOf(g.id); return h('li', {}, `${g.icon} ${g.fr} (${g.en}) : niveau ${st.level.n} ${st.level.fr}, ${plural(st.sessions, 'séance', 'séances')}, ${plural(st.days, 'jour', 'jours')}, ${plural(st.stars, 'objectif atteint', 'objectifs atteints')}${doneToday(g.id) ? ', fait aujourd’hui ✅' : ''}.`); })),
    h('p', { class: 'hint' }, `Étoiles en tout : ${totalStars(list('attempt'), orals())}. Accessoires débloqués : ${unlocked(totalStars(list('attempt'), orals())).map(a => a.emoji).join(' ') || 'aucun pour le moment'}.`));
}
export { levelOf };
