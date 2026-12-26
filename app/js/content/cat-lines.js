// Ce que dit Calinette, en français : des phrases courtes, enregistrées à l'avance (voir docs/VOIX.md).
import { COLLECTION } from '../core/cats.js';

export const C = {
  hello: 'Miaou ! Coucou Lina, on travaille ensemble ?',
  half: 'Déjà la moitié ! Je remue la queue de joie.',
  last: 'Dernière question ! Je dresse les oreilles.',
  saved: 'Merci, c’est noté !',
  three: 'Trois bonnes réponses de suite !',
  five: 'Cinq de suite, bravo !',
  eight: 'Huit de suite, quelle championne !',
  all: 'Tu as toute la collection. Tu es incroyable !',
};
export const GO = ['À toi de jouer !', 'Je suis avec toi.', 'Prends ton temps, comme un chat qui guette.', 'Tu vas y arriver.', 'Allez, on continue !', 'J’ouvre grand mes yeux de chat avec toi.', 'Pattes de velours, on y va !'];
export const YES = ['Bravo !', 'Miaou, c’est juste !', 'Super, Lina !', 'Tu es trop forte !', 'Ronron… parfait !', 'Exactement !', 'Tu as l’œil du chat !', 'Ça mérite un câlin !', 'Mes moustaches frétillent, bravo !'];
export const SOFT = ['Ce n’est pas grave. Regarde bien la correction.', 'Presque ! On apprend en se trompant.', 'Pas de souci, la prochaine sera la bonne.', 'Même les chats ratent parfois leur saut. On réessaie !', 'Doucement, je te montre la bonne réponse.'];
/** Textes de l'écran pour Lina (lus par la voix du téléphone si elle appuie sur « Écouter »). */
export const SCREEN = {
  hello: name => `Miaou, bonjour ${name || 'Lina'} ! 🐾`,
  plan: name => `${name} a préparé ton programme du jour. Tu avances à ton rythme.`,
  right: ['Miaou, c’est juste ! 🐾', 'Ronron… bonne réponse ! 😺', 'Bravo, tu as l’œil du chat ! 🐱'],
  almost: 'Presque parfait ! Ronron… 😺',
  wrong: name => `Pas encore. ${name} te montre la correction. 🐾`,
  end: 'Ronron… la série est terminée ! 🐾',
  proud: name => `Tu peux être fière de ton travail, ${name.replace(/^(Le |L’)/, m => m === 'Le ' ? 'le ' : 'l’')} ronronne !`,
  again: 'Les questions à revoir reviendront dans une prochaine série. Les chats aussi s’entraînent tous les jours !',
  more: '🐾 Encore une série pour gagner plus',
  moreHint: 'Si tu en as envie : chaque bonne réponse rapporte encore à manger à tes chats et à tes chevaux. Tu peux aussi t’arrêter ici.',
};
export const PURR = ['Rrrr… J’adore les câlins !', 'Ronron… Merci Lina !', 'Miaou ! Encore un câlin ?'];
export const welcome = a => `Bienvenue à ${a.name.replace(/^(Le |L’)/, m => m === 'Le ' ? 'le ' : 'l’')} dans ta collection !`;
export const rowLine = n => n === 3 ? C.three : n === 5 ? C.five : n === 8 ? C.eight : null;

/** Toutes les phrases que Calinette peut dire : chacune a son enregistrement. */
export const catLines = () => [...Object.values(C), ...GO, ...YES, ...SOFT, ...PURR, ...COLLECTION.slice(1).map(welcome)];
