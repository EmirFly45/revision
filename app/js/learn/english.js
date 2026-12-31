// Questions des leçons d'anglais, écrites en anglais simple. La version française reste disponible comme aide.
// Une question sans traduction connue reste en français : rien n'est traduit au hasard.

const FIXED = {
  'Relie chaque mot anglais à sa traduction.': 'Match the English words with the French words.',
  'Relie chaque groupe anglais à sa traduction.': 'Match the English phrases with the French phrases.',
  'Remets les mots dans l’ordre pour former une phrase.': 'Put the words in the right order to make a sentence.',
  'Remets les mots dans l’ordre pour former la phrase.': 'Put the words in the right order to make the sentence.',
  'Remets les mots dans l’ordre pour former une question.': 'Put the words in the right order to make a question.',
  'Remets les mots dans l’ordre pour retrouver la phrase de ton cours.': 'Put the words in the right order to find the sentence from your lesson.',
  'Relie chaque question à la réponse qui va avec elle.': 'Match each question with the right answer.',
  'Range chaque groupe dans le bon panier. Combien de personnes possèdent la chose ?': 'Put each phrase in the right basket. How many owners are there?',
  'Range chaque mot dans le bon panier.': 'Put each word in the right basket.',
  'Range chaque mot avec le verbe qui lui convient le mieux.': 'Put each word with the best verb.',
  'Ce pays fait-il partie du Royaume-Uni ? Range-le dans le bon panier.': 'Is this country in the United Kingdom? Put it in the right basket.',
  'Relie chaque pays à sa nationalité.': 'Match each country with its nationality.',
  'Relie chaque métier à son lieu de travail.': 'Match each job with its workplace.',
  'Relie chaque métier à ce que la personne vend ou fabrique.': 'Match each job with what the person sells or makes.',
  'Relie chaque nom anglais à son signe.': 'Match each English name with its sign.',
  'Relie chaque partie du visage à ce qu’elle permet de faire.': 'Match each part of the face with what it can do.',
  'Relie chaque adjectif à son contraire.': 'Match each adjective with its opposite.',
  'Relie chaque accessoire à la partie du corps où on le porte.': 'Match each accessory with the right part of the body.',
  'Relie chaque sujet à la bonne forme du verbe « be ».': 'Match each subject with the right form of the verb “be”.',
  'Relie les éléments qui vont ensemble.': 'Match the items that go together.',
  'Quels pays font partie de la Grande-Bretagne ?': 'Which countries are in Great Britain?',
  'Quelle langue parle-t-on surtout aux Pays-Bas ?': 'What is the main language in the Netherlands?',
  'Quelle langue parle-t-on surtout en Argentine ?': 'What is the main language in Argentina?',
  'Quelle langue de cette liste parle-t-on au Maroc ?': 'Which of these languages do people speak in Morocco?',
  'Quel groupe de mots est dans le bon ordre ?': 'Which group of words is in the right order?',
  'Écoute le mot anglais, puis choisis sa traduction.': 'Listen to the English word. Choose the French word.',
  'Construis la phrase avec ces mots. La réponse sera vérifiée avec un adulte ou en classe.': 'Make a sentence with these words. You can check the answer in class or with an adult.',
  'Complète la phrase. La réponse sera vérifiée avec un adulte ou en classe.': 'Complete the sentence. You can check the answer in class or with an adult.',
  // Unit 2
  'Dans quel cours fait-on des calculs ?': 'In which lesson do you do sums?',
  'Dans quel cours parle-t-on du passé ?': 'In which lesson do you learn about the past?',
  'Relie chaque image à sa matière.': 'Match each picture with its subject.',
  'Quel jour vient juste après « Monday » ?': 'Which day comes just after Monday?',
  'Quel jour vient avant « Sunday » ?': 'Which day comes before Sunday?',
  'Range chaque jour dans le bon panier.': 'Put each day in the right basket.',
  'Ta professeure s’appelle « Mrs Brown ». Est-ce un homme ou une femme ?': 'Your teacher is “Mrs Brown”. Is it a man or a woman?',
};

// [question française, question anglaise, question lue par la voix anglaise si elle contient du français]
const PATTERNS = [
  [/^Quel mot complète la phrase « (.+) » \?$/, t => `Which word completes the sentence “${t}”?`],
  [/^Dans ton cours, quel mot complète la phrase « (.+) » \?$/, t => `Which word from your lesson completes the sentence “${t}”?`],
  [/^Dans ton cours, qu’est-ce qui correspond à « (.+) » \?$/, t => `What goes with “${t}” in your lesson?`],
  [/^Que veut dire « (.+) » dans la phrase « (.+) » \?$/, (a, b) => `What does “${a}” mean in the sentence “${b}”?`],
  [/^Que veut dire « (.+) » en français \?$/, t => `What does “${t}” mean in French?`],
  [/^Comment lit-on le signe « (.+) » en anglais \?$/, t => `How do you say the sign “${t}” in English?`, 'How do you say this sign in English?'],
  [/^Comment dit-on « (.+) », la langue, en anglais \?$/, t => `What is “${t}” in English? Choose the language.`, 'What is this in English? Choose the language.'],
  [/^Comment dit-on « (.+) » en anglais \?$/, t => `How do you say “${t}” in English?`, 'How do you say this in English?'],
  [/^Écris « (.+) » en anglais, morceau par morceau\.$/, t => `Write “${t}” in English.`, 'Write this in English.'],
  [/^Dans quel magasin achète-t-on « (.+) » \?$/, t => `Where can you buy “${t}”?`, 'Where can you buy this?'],
  [/^Quelle adresse correspond à « (.+) » \?$/, t => `Which address is “${t}”?`],
  [/^Quel est le pluriel du mot « (.+) » en anglais \?$/, t => `What is the plural of “${t}”?`],
];

const BINS = {
  'Une seule personne': 'One person', 'Plusieurs personnes': 'More than one person', 'Un pays': 'A country', 'Une nationalité': 'A nationality',
  'Dans le Royaume-Uni': 'In the United Kingdom', 'En dehors du Royaume-Uni': 'Outside the United Kingdom',
  'Le haut du corps': 'The top of the body', 'Le bas du corps': 'The bottom of the body',
  'Des poils ou des cheveux': 'Hair', 'Une marque sur la peau': 'A mark on the skin',
  'Une langue': 'A language', 'Une autre matière': 'Another subject', 'Un jour d’école': 'A school day', 'Le weekend': 'The weekend',
};

/**
 * Version anglaise d'une question, ou null si elle n'est pas connue.
 * say : texte pour la voix anglaise ; french : mots français de la question, à lire avec la voix française.
 */
export function inEnglish(item) {
  const bins = item.bins?.map(b => BINS[b] ?? b);
  if (FIXED[item.q]) return { q: FIXED[item.q], say: FIXED[item.q], french: null, bins };
  for (const [re, make, say] of PATTERNS) {
    const m = re.exec(item.q);
    if (!m) continue;
    const q = make(...m.slice(1));
    return { q, say: say ?? q, french: say && /\p{L}/u.test(m[1]) ? m[1] : null, bins };
  }
  return null;
}

const noArticle = t => t.toLowerCase().replace(/^(?:an?|the|to)\s+/, '');
/** Sens d'un mot proposé par erreur, s'il fait partie des mots de la leçon. */
export function meaningOf(text, vocab) {
  const v = vocab.find(v => v.fr && (v.word === text || v.fr === text)) ?? vocab.find(v => v.fr && noArticle(v.word) === noArticle(text));
  return v ? `« ${v.word} » veut dire « ${v.fr} ».` : null;
}

/** Aide en français : la question, et le nom des paniers s'ils ont été traduits. */
export const frenchHelp = item => {
  const bins = (item.bins ?? []).filter(b => BINS[b]);
  return item.q + (bins.length ? ` Les paniers : ${bins.map(b => `« ${b} »`).join(' et ')}.` : '');
};
