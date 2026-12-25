// Ce que dit Calinette, en français : des phrases courtes, enregistrées à l'avance (voir docs/VOIX.md).
import { COLLECTION } from '../core/cats.js';

export const C = {
  hello: 'Coucou Lina ! On travaille ensemble ?',
  half: 'Déjà la moitié ! Continue comme ça.',
  last: 'Dernière question !',
  saved: 'Merci, c’est noté !',
  three: 'Trois bonnes réponses de suite !',
  five: 'Cinq de suite, bravo !',
  eight: 'Huit de suite, quelle championne !',
  all: 'Tu as toute la collection. Tu es incroyable !',
};
export const GO = ['À toi de jouer !', 'Je suis avec toi.', 'Prends ton temps.', 'Tu vas y arriver.', 'Allez, on continue !'];
export const YES = ['Bravo !', 'Miaou, c’est juste !', 'Super, Lina !', 'Tu es trop forte !', 'Ronron… parfait !', 'Exactement !'];
export const SOFT = ['Ce n’est pas grave. Regarde bien la correction.', 'Presque ! On apprend en se trompant.', 'Pas de souci, la prochaine sera la bonne.'];
export const PURR = ['Rrrr… J’adore les câlins !', 'Ronron… Merci Lina !', 'Miaou ! Encore un câlin ?'];
export const welcome = a => `Bienvenue à ${a.name.replace(/^(Le |L’)/, m => m === 'Le ' ? 'le ' : 'l’')} dans ta collection !`;
export const rowLine = n => n === 3 ? C.three : n === 5 ? C.five : n === 8 ? C.eight : null;

/** Toutes les phrases que Calinette peut dire : chacune a son enregistrement. */
export const catLines = () => [...Object.values(C), ...GO, ...YES, ...SOFT, ...PURR, ...COLLECTION.slice(1).map(welcome)];
