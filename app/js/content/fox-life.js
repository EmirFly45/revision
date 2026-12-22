// La vie des renards : leurs prénoms, leur pays, leurs petites blessures et leur journal,
// et l'humeur du jour de l'élève. Textes originaux, en anglais simple avec la traduction française.
// Aucun écran ici : ce fichier se charge aussi dans Node (outil des voix).
import { SPECIES } from '../core/foxes.js';

/** Prénom et pays de chaque renard. */
export const LIFE = {
  roux: { nick: 'Rusty', home: 'the green forest', homeFr: 'la forêt verte' },
  polaire: { nick: 'Snowy', home: 'the snowy north', homeFr: 'le grand nord enneigé' },
  fennec: { nick: 'Pip', home: 'the sandy desert', homeFr: 'le désert de sable' },
  gris: { nick: 'Ash', home: 'the rocky mountains', homeFr: 'les montagnes rocheuses' },
  argente: { nick: 'Luna', home: 'the dark pine forest', homeFr: 'la forêt de sapins' },
  corsac: { nick: 'Sandy', home: 'the wide grassland', homeFr: 'la grande prairie' },
};
export const nickOf = fox => LIFE[fox?.id]?.nick ?? 'Foxy';

/** Petites blessures (1 ou 2 questions à soigner) et grosses blessures (3 ou plus). Jamais grave, toujours soignable. */
export const INJURIES = [
  [],
  [
    { icon: '🌵', en: 'I stepped on a thorn in the forest. My paw hurts a little.', fr: 'J’ai marché sur une épine dans la forêt. J’ai un peu mal à la patte.' },
    { icon: '🐝', en: 'A bee stung my nose when I smelled a flower.', fr: 'Une abeille m’a piqué le nez quand j’ai senti une fleur.' },
    { icon: '🪨', en: 'I slipped on a wet rock by the river. I scratched my knee.', fr: 'J’ai glissé sur un rocher mouillé près de la rivière. Je me suis égratigné le genou.' },
    { icon: '🌳', en: 'I bumped my head on a branch when I was running.', fr: 'Je me suis cogné la tête contre une branche en courant.' },
  ],
  [
    { icon: '🐭', en: 'I fell from a big rock when I was hunting a mouse. My leg hurts.', fr: 'Je suis tombé d’un gros rocher en chassant une souris. J’ai mal à la patte.' },
    { icon: '🐟', en: 'I jumped over a stream to catch a fish, but I fell in the cold water.', fr: 'J’ai sauté par-dessus un ruisseau pour attraper un poisson, mais je suis tombé dans l’eau froide.' },
    { icon: '🐇', en: 'I ran after a rabbit and I rolled down a hill. My back hurts.', fr: 'J’ai couru après un lapin et j’ai roulé en bas d’une colline. J’ai mal au dos.' },
    { icon: '🌿', en: 'I got stuck in a bush during the hunt. I have lots of scratches.', fr: 'Je suis resté coincé dans un buisson pendant la chasse. J’ai plein d’égratignures.' },
  ],
];
/** La blessure ne change pas tant que la plus ancienne question à soigner n'est pas réussie. */
export function injuryOf(level, seed = 0) {
  const list = INJURIES[level] ?? [];
  return list.length ? list[Math.abs(Math.floor(seed / 1000)) % list.length] : null;
}

/** Le journal : un chapitre par stade, débloqué quand le renard grandit. */
export function chapters(fox) {
  const n = nickOf(fox), l = LIFE[fox?.id] ?? LIFE.roux;
  return [
    { icon: '🏠', titleEn: 'Born in the den', title: 'La naissance', en: `${n} was born in a warm den in ${l.home}. Mama Fox keeps ${n} close. ${n} sleeps all day.`,
      fr: `${n} est né dans une tanière bien chaude, dans ${l.homeFr}. Maman Renard garde ${n} tout près d’elle. ${n} dort toute la journée.` },
    { icon: '🍂', titleEn: 'First steps', title: 'Les premiers pas', en: `${n} opens big eyes and goes outside for the first time. ${n} chases leaves and meets Olly the owl.`,
      fr: `${n} ouvre grand les yeux et sort pour la première fois. ${n} court après les feuilles et rencontre Olly le hibou.` },
    { icon: '🐭', titleEn: 'The first hunt', title: 'La première chasse', en: `Mama Fox teaches ${n} to hunt. On the first hunt, ${n} falls from a rock and hurts a paw. Olly the owl helps ${n} get home.`,
      fr: `Maman Renard apprend à ${n} à chasser. À la première chasse, ${n} tombe d’un rocher et se fait mal à la patte. Olly le hibou l’aide à rentrer.` },
    { icon: '🏞️', titleEn: 'The great explorer', title: 'Le grand explorateur', en: `${n} is big and strong now. ${n} explores ${l.home} with Hugo the hedgehog and finds a secret river.`,
      fr: `${n} est grand et fort maintenant. ${n} explore ${l.homeFr} avec Hugo le hérisson et trouve une rivière secrète.` },
    { icon: '🌟', titleEn: 'The Star Fox', title: 'Le renard étoilé', en: `${n} is a Star Fox! ${n} helps the little foxes and tells them: be brave and take your time.`,
      fr: `${n} est un renard étoilé ! ${n} aide les petits renards et leur dit : sois courageux et prends ton temps.` },
  ];
}

// ---------- Le bilan du jour de chaque renard ----------
export const TODAY = {
  hurt: n => [`${n} is hurt. Please heal ${n}!`, `${n} est blessé. Soigne-le !`],
  hungry: n => [`${n} is hungry. Please feed ${n}!`, `${n} a faim. Donne-lui à manger !`],
  wants: n => [`${n} wants food. Play a game to get some!`, `${n} voudrait manger. Joue à une épreuve pour gagner à manger !`],
  happy: n => [`${n} is happy today!`, `${n} est content aujourd’hui !`],
  star: n => [`${n} is a Star Fox. ⭐`, `${n} est un renard étoilé. ⭐`],
};

// ---------- Le but du jeu, en anglais d'abord, l'aide en français ensuite ----------
export const GOAL = [
  ['🎯', 'Your goal: help your foxes grow up. Make each fox a Star Fox and collect all six foxes!', 'Ton but : aider tes renards à grandir. Fais de chaque renard un Renard étoilé et collectionne les six renards !'],
  ['✏️', 'Play your games and answer the questions. Every right answer gives food for your basket.', 'Joue à tes épreuves et réponds aux questions. Chaque bonne réponse met un aliment dans ton panier.'],
  ['🍽️', 'Tap “Feed” to give your basket to your fox. Your fox eats and grows.', 'Touche « Donner à manger » pour donner ton panier à ton renard. Il mange et il grandit.'],
  ['🩹', 'A mistake gives your fox a little injury. Get the question right later and your fox gets better.', 'Une erreur fait un petit bobo à ton renard. Réussis la question plus tard et il guérit.'],
  ['📖', 'When your fox grows, a new chapter of its life story opens. Read it and listen to it!', 'Quand ton renard grandit, un nouveau chapitre de sa vie s’ouvre. Lis-le et écoute-le !'],
  ['💛', 'Your fox never loses anything and there is no timer. Take your time!', 'Ton renard ne perd jamais rien et il n’y a pas de minuteur. Prends ton temps !'],
];

// ---------- Humeur du jour ----------
export const MOODS = [
  { id: 'bien', icon: '😄', fr: 'Bien', en: 'Good', reply: ['Great! I’m happy for you! 😄', 'Super ! Je suis content pour toi !'],
    feelings: [['😊', 'content', 'happy'], ['😌', 'calme', 'calm'], ['💪', 'fier', 'proud'], ['⚡', 'plein d’énergie', 'full of energy']] },
  { id: 'moyen', icon: '😐', fr: 'Moyen', en: 'Okay', reply: ['Thank you for telling me. Why? You can choose an answer.', 'Merci de me le dire. Pourquoi ? Tu peux choisir une réponse.'],
    feelings: [['😴', 'fatigué', 'tired'], ['🥱', 'ennuyé', 'bored'], ['😬', 'stressé', 'nervous'], ['🤷', 'je ne sais pas', 'I don’t know']] },
  { id: 'pasbien', icon: '😟', fr: 'Pas bien', en: 'Not good', reply: ['Thank you for telling me. I’m here with you. 🤗 Why? You can choose an answer.', 'Merci de me le dire. Je suis là avec toi. Pourquoi ? Tu peux choisir une réponse.'],
    feelings: [['😢', 'triste', 'sad'], ['😠', 'en colère', 'angry'], ['😟', 'inquiet', 'worried'], ['🤕', 'j’ai mal', 'hurt']] },
];
// Pourquoi il ne va pas bien : des phrases toutes prêtes en anglais (on garde le français pour le parent).
export const CAUSES = [
  ['🏫', 'journée difficile à l’école', 'I had a hard day at school.'],
  ['👫', 'un souci avec un copain', 'I had a problem with a friend.'],
  ['🏠', 'quelque chose à la maison', 'Something happened at home.'],
  ['😴', 'fatigué, il a mal dormi', 'I’m tired. I didn’t sleep well.'],
  ['🤒', 'il se sent malade', 'I feel sick.'],
  ['📝', 'trop de devoirs', 'I have too much homework.'],
  ['💭', 'quelqu’un lui manque', 'I miss someone.'],
  ['🤐', 'il préfère ne pas dire', 'I don’t want to say.'],
];
export const CAUSE_FR = {
  'journée difficile à l’école': 'J’ai eu une journée difficile à l’école.', 'un souci avec un copain': 'J’ai eu un souci avec un copain.',
  'quelque chose à la maison': 'Il s’est passé quelque chose à la maison.', 'fatigué, il a mal dormi': 'Je suis fatigué, j’ai mal dormi.',
  'il se sent malade': 'Je me sens malade.', 'trop de devoirs': 'J’ai trop de devoirs.', 'quelqu’un lui manque': 'Quelqu’un me manque.', 'il préfère ne pas dire': 'Je préfère ne pas le dire.',
};
export const MOOD_ASK = ['How are you today?', 'Comment tu vas aujourd’hui ?'];
export const MOOD_DONE = ['Thank you! Let’s start when you’re ready.', 'Merci ! On commence quand tu es prêt.'];
export const moodById = id => MOODS.find(m => m.id === id) ?? null;

/** Tout ce que la voix doit enregistrer. */
export function lifeLines() {
  const out = [];
  for (const sp of SPECIES) for (const f of Object.values(TODAY)) out.push(f(LIFE[sp.id].nick)[0]);
  for (const lv of INJURIES) for (const x of lv) out.push(x.en);
  for (const sp of SPECIES) for (const c of chapters(sp)) out.push(c.en);
  for (const m of MOODS) { out.push(m.reply[0]); for (const f of m.feelings) out.push(f[2]); }
  for (const c of CAUSES) out.push(c[2]);
  out.push(MOOD_ASK[0], MOOD_DONE[0], 'The goal of the game');
  for (const g of GOAL) out.push(g[1]);
  return out;
}
