// Tout ce que dit le renard, en anglais. Un seul endroit : l'écran s'en sert, et l'outil des voix
// enregistre chaque phrase à l'avance avec la voix naturelle (voir docs/VOIX.md).
// Aucun écran ici, aucune donnée : ce fichier se charge aussi dans Node.
import { GROWN, STAGES, SPECIES } from '../core/foxes.js';
import { GAMES } from '../core/games.js';
import { LIFE, lifeLines } from './fox-life.js';

export const STAGE_EN = ['sleepy baby fox', 'baby fox', 'young fox', 'big fox', 'Star Fox'];
export const SICK_EN = ['I feel great', 'I got a little hurt', 'I am hurt, I need care'];
export const YUM = [['Yum, thank you! 😋', 'Miam, merci !'], ['Delicious! One more?', 'Délicieux ! Encore une ?'], ['Well done! Now I can grow.', 'Bien joué ! Je peux grandir.'], ['Great answer!', 'Super réponse !'], ['I love it, thank you!', 'Je me régale, merci !']];
export const SOFT = [['That’s OK. We learn from mistakes.', 'Ce n’est pas grave. On apprend en se trompant.'], ['No problem. Read the correction with me.', 'Pas de souci. Lis la correction avec moi.'], ['Everybody makes mistakes. You can do it!', 'Tout le monde se trompe. Tu vas y arriver !']];
export const GO = [['Your turn! Take your time.', 'À toi ! Prends ton temps.'], ['I’m here with you.', 'Je suis avec toi.'], ['Read the question carefully. There is no hurry.', 'Lis bien la question. Rien ne presse.'], ['Let’s keep going together!', 'On continue ensemble !']];

/** Les mots arabes : écrits comme à la maison ; « say » est l'écriture que la voix anglaise prononce bien. */
export const AR_WORDS = [
  { word: 'Chokran', ar: 'شكرا', say: 'Shukran', fr: 'merci', when: 'Le renard le dit pour remercier.' },
  { word: 'Bismillah', ar: 'بسم الله', say: 'Bismillah', fr: 'au nom de Dieu', when: 'Le renard le dit avant de manger.' },
  { word: 'Alhamdoulillah', ar: 'الحمد لله', say: 'Alhamdulillah', fr: 'louange à Dieu', when: 'Le renard le dit quand il a fini de manger, ou pour dire qu’il va bien.' },
];
const thanks = ar => ar ? 'Chokran' : 'Thank you';

/** Les phrases qui changent (un nombre, un nom) : chaque variante possible est enregistrée. */
export const L = {
  hello: (sp, nick) => `Hi! I’m ${nick}, your ${sp}. Let’s do this together!`,
  sickHint: lvl => `${SICK_EN[lvl]}. Get a question right after a mistake to make me better.`,
  retry: 'Here is a question to try again. Get it right to make me better! 🩺',
  last: 'Last question! You’re nearly there.',
  row: n => `${n} right answers in a row. Well done! 🌟`,
  half: 'Halfway there. Keep going!',
  saved: 'Thank you! Your answer is saved.',
  better: ar => `✨ ${thanks(ar)}, doctor! I feel better.`,
  allBetter: ar => ar ? '✨ Alhamdoulillah, I’m all better! Chokran, doctor!' : '✨ I’m all better! Thank you, doctor!',
  chokranYum: 'Chokran! 😋 That was yummy.',
  cold: 'Ouch! 🩹 I got a little hurt. Get this question right later and I’ll feel better.',
  comeBack: 'This question will come back. You can make me better then.',
  cured: (n, ar) => `🩺 You made me better ${n} ${n > 1 ? 'times' : 'time'}. ${thanks(ar)}, doctor!`,
  newFox: (sp, nick) => `🎁 A new baby fox is here! Say hello to me: I’m ${nick}, your ${sp}.`,
  grew: st => `🎉 Look! I grew up. I’m a ${STAGE_EN[st]} now!`,
  delicious: ar => `😋 That was delicious. ${thanks(ar)}!`,
  bismillah: '🤲 Bismillah!', letsEat: 'Let’s eat!', hamd: 'Alhamdoulillah!',
  coachCold: n => `I’m hurt 🩹. Please help me! Tap “Heal my fox” and get ${n > 1 ? 'the questions' : 'the question'} right.`,
  medicine: 'Every right answer is a bandage.',
  hungry: 'I’m hungry! Tap “Feed” to give me your basket. Then I can grow. 😋',
  great: 'Alhamdoulillah, I feel great! 💚',
  more: (n, st) => `Answer questions to get food. ${n} more and I become a ${STAGE_EN[st]}!`,
  star: 'I’m a Star Fox! 🌟 Keep going: a new baby fox is coming.',
  // Accueil du jour et épreuves
  morning: 'Hello! Ready for today’s training? 🦊',
  left: n => n === 1 ? 'Only one game left today. You can do it!' : `${n} games left today. Let’s play together!`,
  dayDone: 'You did all your games today. I’m so proud of you! 🌟',
  ready: game => `Ready? Let’s play ${game.replace(/!$/, '')}!`,
  replay: 'Good job! Do you want to play again?',
  levelUp: 'Level up! Well done! 🎉',
  newToy: 'Look! I have a new toy for my den. Thank you! 🎁',
};

export const GUIDE_EN = [
  'Answer the questions. Every right answer gives food to your fox.',
  'Spell a word right the first time, with no hint: you get honey. Honey counts double!',
  'Food goes into your basket. Tap “Feed” to give your basket to your fox.',
  `Your fox eats and grows. There are 5 steps. After ${GROWN} pieces of food, your fox is a Star Fox!`,
  'A mistake gives your fox a little injury. Don’t worry: your fox loses nothing.',
  'To make your fox better, get the missed question right. Tap “Heal my fox” to try again now.',
  'When your fox is a Star Fox, a new baby fox arrives. Collect them all!',
];

export const MAX_ROW = 20, MAX_CURED = 20; // au-delà, le renard dit la phrase sans le nombre
export const rowLine = n => n <= MAX_ROW ? L.row(n) : 'So many right answers in a row. Well done! 🌟';
export const curedLine = (n, ar) => n <= MAX_CURED ? L.cured(n, ar) : `🩺 You made me better so many times. ${thanks(ar)}, doctor!`;

/** Ce que la voix lit : sans emoji, sans « +1 … », les mots arabes écrits pour être bien prononcés. */
export const spoken = text => AR_WORDS.reduce((x, w) => x.split(w.word).join(w.say), (text ?? '').replace(/\s*\([\u0600-\u06FF\s]+\)/gu, ''))
  .replace(/\+1 .*$/u, '').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();

/** Toutes les phrases que le renard peut dire, telles que la voix les lit. */
export function foxLines() {
  const out = new Set(), put = t => { const s = spoken(t); if (/\p{L}/u.test(s)) out.add(s); };
  for (const list of [YUM, SOFT, GO]) for (const [en] of list) put(en);
  for (const w of AR_WORDS) put(w.word);
  for (const s of SPECIES) { put(L.hello(s.en, LIFE[s.id].nick)); put(L.newFox(s.en, LIFE[s.id].nick)); }
  for (const t of lifeLines()) put(t);
  for (const lvl of [1, 2]) put(L.sickHint(lvl));
  for (let n = 3; n <= MAX_ROW; n++) put(L.row(n));
  put(rowLine(MAX_ROW + 1));
  for (const ar of [false, true]) {
    put(L.better(ar)); put(L.allBetter(ar)); put(L.delicious(ar)); put(curedLine(MAX_CURED + 1, ar));
    for (let n = 1; n <= MAX_CURED; n++) put(L.cured(n, ar));
  }
  for (let st = 1; st < STAGE_EN.length; st++) { put(L.grew(st)); for (let n = 1; n <= STAGES[st].need - STAGES[st - 1].need; n++) put(L.more(n, st)); }
  for (const k of ['retry', 'last', 'half', 'saved', 'chokranYum', 'cold', 'comeBack', 'bismillah', 'letsEat', 'hamd', 'medicine', 'hungry', 'great', 'star']) put(L[k]);
  for (const n of [1, 2]) put(L.coachCold(n));
  for (const t of GUIDE_EN) put(t);
  for (let n = 1; n <= GAMES.length; n++) put(L.left(n));
  for (const k of ['morning', 'dayDone', 'replay', 'levelUp', 'newToy']) put(L[k]);
  for (const g of GAMES) { put(L.ready(g.en)); g.rules.forEach(put); }
  return [...out];
}
