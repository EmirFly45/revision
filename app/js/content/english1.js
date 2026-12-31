// ANGLAIS, 1re secondaire : leçons de révision alignées sur l'Unit 1 du livre-cahier de l'élève.
// Seuls les THÈMES, les mots à connaître et les numéros de page viennent du livre.
// Les phrases, les explications et les exercices sont originaux : ne jamais recopier une page du livre ici.
import { shuffle } from '../learn/generator.js';

/** Mot : anglais, français, image, syllabes (accent en MAJUSCULES), phrase, traduction, famille de sens proche. */
const w = (word, fr, emoji, syll, ex, exFr, twin) => ({ word, fr, emoji, syll, ex, exFr, twin });
/** La bonne réponse est écrite en premier ; l'ordre est mélangé plus bas. */
const ask = (notion, q, choices, why, o = {}) => ({ type: 'qcm', notion, q, choices, answer: choices[0], why, ...o });
const fill = (notion, text, choices, why) => ask(notion, `Quel mot complète la phrase « ${text} » ?`, choices, why, { lang: 'en', sentence: text.replace('…', choices[0]) });
const order = (notion, answer, why) => ({ type: 'order', lang: 'en', notion, q: `Remets les mots dans l’ordre pour former une ${answer.endsWith('?') ? 'question' : 'phrase'}.`, answer, why });
const match = (notion, q, pairs, why) => ({ type: 'match', lang: 'en', notion, q, pairs, why });

/** Questions de vocabulaire tirées des mots de la leçon. Deux mots de sens proche ne sont jamais proposés ensemble. */
function wordItems(words) {
  const n = 'Vocabulaire de la leçon', out = [];
  for (let i = 0; i + 2 < words.length; i += 4) {
    const g = words.slice(i, i + 4);
    out.push(match(n, 'Relie chaque mot anglais à sa traduction.', g.map(v => [v.word, v.fr]), g.map(v => `« ${v.word} » veut dire « ${v.fr} ».`).join(' ')));
  }
  words.forEach((v, i) => {
    const others = shuffle(words.filter(x => x !== v && !(v.twin && x.twin === v.twin)), v.word).slice(0, 2), why = `« ${v.word} » veut dire « ${v.fr} ».`;
    out.push(i % 2
      ? ask(n, `Comment dit-on « ${v.fr} » en anglais ?`, [v, ...others].map(x => x.word), why)
      : ask(n, `Que veut dire « ${v.word} » en français ?`, [v, ...others].map(x => x.fr), why, { lang: 'en' }));
  });
  return out;
}

/** L'identifiant d'une question vient de son contenu : en ajouter une ne mélange pas les résultats déjà enregistrés. */
const itemId = it => [it.type, it.q.replace(/^Remets.*/, ''), it.answer ?? it.pairs?.map(p => p[0]) ?? it.cards.map(c => c[0])].join(' ').toLowerCase().replace(/[^\p{L}\d]+/gu, '-');

// unit : l'unité du livre. easy : deux choix seulement, pour une unité pas encore vue en classe.
// Le troisième choix est gardé dans « hard » : il apparaît quand l'enfant réussit bien (learn/plan.js, atLevel).
function lesson(id, title, pages, { fiche, vocab, anim, items, unit = 1, easy = false }) {
  // On alterne une question écrite pour la leçon et une question de vocabulaire.
  const two = it => easy && it.choices?.length === 3 ? { ...it, choices: it.choices.slice(0, 2), hard: it.choices } : it;
  const a = items.map(two), b = wordItems(vocab).map(two), all = [];
  while (a.length || b.length) { if (a.length) all.push(a.shift()); if (b.length) all.push(b.shift()); }
  return { id: `en1-u${unit}-${id}`, subject: 'en', mode: 'revision', book: `Unit ${unit} du livre, ${pages}`, title, fiche, vocab, anim,
    items: all.map(it => ({ id: itemId(it), ...it, ...(it.choices && { choices: shuffle(it.choices, it.q) }), ...(it.hard && { hard: shuffle(it.hard, it.q) }) })) };
}
const P = 'Poser une question', C = 'Construire la phrase';

export const ENGLISH1 = [
  lesson('presenter', 'Me présenter', 'pages 22, 32 et 33', {
    fiche: [
      { title: 'Comment parler de moi ?', icon: '🙋', lines: ['Je commence par mon nom, puis je dis où j’habite.'], pairs: [['My first name is Lina.', 'Mon prénom est Lina.'], ['My surname is Dupont.', 'Mon nom de famille est Dupont.'], ['I come from Belgium.', 'Je viens de Belgique.'], ['I live in Namur.', 'J’habite à Namur.']] },
      { title: 'Quelles questions poser ?', icon: '❓', lines: ['« What » veut dire « quel » ou « quoi ».', '« Where » veut dire « où ».', '« Who » veut dire « qui ».'], pairs: [['What is your name?', 'Quel est ton nom ?'], ['Where do you live?', 'Où habites-tu ?'], ['Where do you come from?', 'D’où viens-tu ?'], ['Who are you?', 'Qui es-tu ?']] },
    ],
    vocab: [
      w('a first name', 'un prénom', '🙋', null, 'Her first name is Emma.', 'Son prénom est Emma.'),
      w('a surname', 'un nom de famille', '👨‍👩‍👧', 'a SUR·name', 'Our surname is Martin.', 'Notre nom de famille est Martin.'),
      w('a nickname', 'un surnom', '😎', 'a NICK·name', 'Tom has a funny nickname.', 'Tom a un surnom amusant.'),
      w('an address', 'une adresse', '🏠', 'an ad·DRESS', 'Write your address here.', 'Écris ton adresse ici.'),
      w('a phone number', 'un numéro de téléphone', '📱', 'a PHONE num·ber', 'This is my new phone number.', 'Voici mon nouveau numéro de téléphone.'),
      w('to live', 'habiter', '🏘️', null, 'We live in a small village.', 'Nous habitons dans un petit village.'),
      w('to come from', 'venir de', '🧳', null, 'They come from Spain.', 'Ils viennent d’Espagne.'),
      w('to spell', 'épeler', '🔤', null, 'Can you spell this word?', 'Peux-tu épeler ce mot ?'),
    ],
    anim: { type: 'build', title: 'Regarde comment la phrase se construit', rule: 'Les mots arrivent un par un, dans le bon ordre.', lang: 'en', sentences: ['My first name is Lina.', 'I live in Namur.', 'Where do you live?', 'What is your phone number?'] },
    items: [
      fill(P, '… is your name? My name is Sam.', ['What', 'Where', 'Who'], 'On demande un nom. On commence donc par « What ».'),
      order(C, 'My first name is Lina.', '« My first name » vient en premier. Le verbe « is » vient juste après.'),
      fill(P, '… do you live? I live in Liège.', ['Where', 'What', 'Who'], 'La réponse donne un lieu. On commence donc par « Where », qui veut dire « où ».'),
      match(P, 'Relie chaque question à la réponse qui va avec elle.', [['What is your name?', 'My name is Adam.'], ['Where do you live?', 'I live in Mons.'], ['What is your phone number?', 'It is 0470 12 34 56.']], 'Le nom répond à « What is your name? ». Le lieu répond à « Where do you live? ». Les chiffres répondent à « What is your phone number? ».'),
      order(P, 'Where do you come from?', '« Where » commence la question. Ensuite viennent « do », « you », puis « come from ».'),
      fill(C, 'I come … Belgium.', ['from', 'in', 'is'], 'On dit « come from » pour parler du pays d’où on vient.'),
      fill(C, 'I live … Brussels.', ['in', 'from', 'is'], 'On dit « live in » devant le nom d’une ville ou d’un pays.'),
      order(P, 'What is your surname?', '« What » commence la question. Le verbe « is » vient juste après.'),
    ],
  }),

  lesson('possessif', 'Le cas possessif : dire à qui c’est', 'pages 25 à 28', {
    fiche: [
      { title: 'À quoi sert le cas possessif ?', icon: '💡', lines: ['Il sert à dire à qui appartient une chose.', 'On l’utilise surtout avec une personne ou un animal.'], pairs: [['Emma’s bike', 'le vélo d’Emma'], ['the dog’s ball', 'la balle du chien']] },
      { title: 'Dans quel ordre mettre les mots ?', icon: '🔄', lines: ['En anglais, la personne vient en premier.', 'La chose qui lui appartient vient après.', 'En français, c’est l’ordre inverse.'], pairs: [['my brother’s phone', 'le téléphone de mon frère']] },
      { title: 'Faut-il ajouter ’s ou seulement l’apostrophe ?', icon: '🧩', lines: ['Une seule personne : j’ajoute ’s.', 'Plusieurs personnes et le mot finit par -s : j’ajoute seulement l’apostrophe.', 'Plusieurs personnes et le mot finit autrement : j’ajoute ’s.'], pairs: [['the boy’s room', 'la chambre du garçon'], ['the boys’ room', 'la chambre des garçons'], ['the children’s room', 'la chambre des enfants']] },
      { title: 'Et pour une chose ?', icon: '🚪', lines: ['Quand le premier nom est une chose, on utilise souvent « of ».'], pairs: [['the door of the house', 'la porte de la maison'], ['the end of the film', 'la fin du film']] },
      { title: 'Attention, ’s peut aussi être un verbe', icon: '⚠️', lines: ['Parfois, ’s est le raccourci de « is » ou de « has ».'], pairs: [['My sister’s tired.', 'Ma sœur est fatiguée.'], ['Tom’s got a cat.', 'Tom a un chat.']] },
    ],
    vocab: [
      w('a sword', 'une épée', '🗡️', null, 'The sword is very old.', 'L’épée est très vieille.'),
      w('a knight', 'un chevalier', '🛡️', null, 'The knight has a horse.', 'Le chevalier a un cheval.'),
      w('a king', 'un roi', '🤴', null, 'The king lives in a castle.', 'Le roi vit dans un château.'),
      w('a queen', 'une reine', '👸', null, 'The queen is kind.', 'La reine est gentille.'),
      w('a castle', 'un château', '🏰', 'a CAS·tle', 'We visit a castle today.', 'Nous visitons un château aujourd’hui.'),
      w('a crown', 'une couronne', '👑', null, 'Her crown is gold.', 'Sa couronne est en or.'),
      w('a hat', 'un chapeau', '🎩', null, 'My hat is blue.', 'Mon chapeau est bleu.'),
      w('a friend', 'un ami, une amie', '🧑‍🤝‍🧑', null, 'Leo is my best friend.', 'Leo est mon meilleur ami.'),
    ],
    anim: { type: 'morph', lang: 'en', title: 'Change la personne et regarde la fin du mot', rule: 'La personne vient en premier. On ajoute ’s ou seulement une apostrophe.', frames: [
      { label: 'un garçon', parts: [['the', ''], ['boy', 's'], ['’s', 'e'], ['bike', '']], note: 'Il y a un seul garçon. J’ajoute ’s : « the boy’s bike ».' },
      { label: 'des garçons', parts: [['the', ''], ['boys', 's'], ['’', 'e'], ['bike', '']], note: 'Il y a plusieurs garçons et le mot finit par -s. J’ajoute seulement l’apostrophe : « the boys’ bike ».' },
      { label: 'des enfants', parts: [['the', ''], ['children', 's'], ['’s', 'e'], ['bike', '']], note: '« Children » est un pluriel qui finit par -n. J’ajoute ’s : « the children’s bike ».' },
      { label: 'Emma', parts: [['Emma', 's'], ['’s', 'e'], ['bike', '']], note: '« Emma » est une seule personne. J’ajoute ’s : « Emma’s bike ».' },
    ] },
    items: [
      ask('Ordre des mots', 'Comment dit-on « le chapeau de Lucas » en anglais ?', ['Lucas’s hat', 'the hat Lucas', 'hat’s Lucas'], 'La personne vient en premier : « Lucas ». J’ajoute ’s, puis je dis la chose : « hat ».'),
      order('Ordre des mots', 'This is my sister’s room.', '« My sister » vient avant « room », car la chambre appartient à ma sœur.'),
      ask('Choisir ’s ou l’apostrophe', 'Comment dit-on « la voiture de mes parents » en anglais ?', ['my parents’ car', 'my parent’s car', 'the car my parents'], 'Il y a deux parents. Le mot « parents » finit par -s. J’ajoute seulement l’apostrophe.'),
      { type: 'sort', notion: 'Une ou plusieurs personnes', q: 'Range chaque groupe dans le bon panier. Combien de personnes possèdent la chose ?', bins: ['Une seule personne', 'Plusieurs personnes'], cards: [['the girl’s bag', 0], ['the girls’ bag', 1], ['my friend’s dog', 0], ['the children’s game', 1]], why: 'Dans « girl’s » et « friend’s », il y a une seule personne. « Girls’ » et « children’s » parlent de plusieurs personnes.' },
      ask('Choisir ’s ou l’apostrophe', 'Comment dit-on « le jeu des enfants » en anglais ?', ['the children’s game', 'the childrens’ game', 'the game children'], '« Children » est déjà un pluriel et il finit par -n. J’ajoute ’s.'),
      match('Comprendre le cas possessif', 'Relie chaque groupe anglais à sa traduction.', [['the king’s horse', 'le cheval du roi'], ['the kings’ horse', 'le cheval des rois'], ['the queen’s horse', 'le cheval de la reine']], '« King’s » parle d’un seul roi. « Kings’ » parle de plusieurs rois. « Queen’s » parle d’une reine.'),
      ask('Utiliser of', 'Comment dit-on « la fin de l’histoire » en anglais ?', ['the end of the story', 'the story of the end', 'end the story'], 'Une histoire est une chose. On utilise « of » et on garde le même ordre qu’en français.'),
      ask('Comprendre le cas possessif', 'Que veut dire « ’s » dans la phrase « My brother’s tall. » ?', ['is (est)', 'has (a)', 'de (à qui c’est)'], 'La phrase veut dire « Mon frère est grand ». Ici, ’s est le raccourci de « is ».'),
      order('Ordre des mots', 'The knight’s sword is old.', '« The knight’s sword » veut dire « l’épée du chevalier ». Le verbe « is » vient après.'),
    ],
  }),

  lesson('pays-europe', 'Les pays d’Europe et leurs langues', 'pages 36, 57 et 58', {
    fiche: [
      { title: 'Pays, nationalité, langue : quelle différence ?', icon: '💡', lines: ['Le pays dit où on habite ou d’où on vient.', 'La nationalité dit ce qu’on est.', 'La langue dit ce qu’on parle.'], pairs: [['She comes from Spain.', 'Elle vient d’Espagne.'], ['She is Spanish.', 'Elle est espagnole.'], ['She speaks Spanish.', 'Elle parle espagnol.']] },
      { title: 'Attention à la majuscule', icon: '🔠', lines: ['En anglais, le pays, la nationalité et la langue prennent toujours une majuscule.'], pairs: [['I speak French.', 'Je parle français.']] },
      { title: 'Nationalités à retenir', icon: '🌍', lines: ['Le mot de la nationalité est souvent proche du nom du pays.'], pairs: [['Belgium, Belgian', 'la Belgique, belge'], ['France, French', 'la France, français'], ['Germany, German', 'l’Allemagne, allemand'], ['The Netherlands, Dutch', 'les Pays-Bas, néerlandais'], ['Spain, Spanish', 'l’Espagne, espagnol']] },
      { title: 'D’autres nationalités à retenir', icon: '🌍', lines: ['Pour ces pays, la langue porte le même nom que la nationalité.'], pairs: [['Italy, Italian', 'l’Italie, italien'], ['Portugal, Portuguese', 'le Portugal, portugais'], ['Greece, Greek', 'la Grèce, grec'], ['Poland, Polish', 'la Pologne, polonais']] },
    ],
    vocab: [
      w('Belgium', 'la Belgique', '🇧🇪', 'BEL·gium', 'Belgium is a small country.', 'La Belgique est un petit pays.'),
      w('France', 'la France', '🇫🇷', null, 'Paris is in France.', 'Paris est en France.'),
      w('Germany', 'l’Allemagne', '🇩🇪', 'GER·ma·ny', 'My uncle lives in Germany.', 'Mon oncle habite en Allemagne.'),
      w('The Netherlands', 'les Pays-Bas', '🇳🇱', 'the NE·ther·lands', 'The Netherlands is near Belgium.', 'Les Pays-Bas sont près de la Belgique.'),
      w('Spain', 'l’Espagne', '🇪🇸', null, 'It is hot in Spain.', 'Il fait chaud en Espagne.'),
      w('Italy', 'l’Italie', '🇮🇹', 'IT·a·ly', 'Rome is in Italy.', 'Rome est en Italie.'),
      w('Portugal', 'le Portugal', '🇵🇹', 'POR·tu·gal', 'Anna comes from Portugal.', 'Anna vient du Portugal.'),
      w('Greece', 'la Grèce', '🇬🇷', null, 'Greece has many islands.', 'La Grèce a beaucoup d’îles.'),
      w('Poland', 'la Pologne', '🇵🇱', 'PO·land', 'His family lives in Poland.', 'Sa famille habite en Pologne.'),
    ],
    items: [
      fill('Pays, nationalité ou langue', 'I come from … .', ['Belgium', 'Belgian', 'Dutch'], 'Après « come from », on donne le nom du pays : « Belgium ».'),
      match('Pays et nationalité', 'Relie chaque pays à sa nationalité.', [['Belgium', 'Belgian'], ['Germany', 'German'], ['Italy', 'Italian'], ['Spain', 'Spanish']], 'On dit « Belgian », « German », « Italian » et « Spanish ».'),
      order(C, 'She speaks Spanish with her mother.', 'Le sujet « she » vient en premier. Le verbe « speaks » vient juste après.'),
      fill('Pays, nationalité ou langue', 'Marco comes from Italy. He is … .', ['Italian', 'Italy', 'Spanish'], 'Après « he is », on donne la nationalité : « Italian ».'),
      ask('Pays et langue', 'Quelle langue parle-t-on surtout aux Pays-Bas ?', ['Dutch', 'German', 'French'], 'Aux Pays-Bas, on parle néerlandais. En anglais, on dit « Dutch ».'),
      { type: 'sort', notion: 'Pays, nationalité ou langue', q: 'Range chaque mot dans le bon panier.', bins: ['Un pays', 'Une nationalité'], cards: [['Greece', 0], ['Polish', 1], ['France', 0], ['Portuguese', 1]], why: '« Greece » et « France » sont des pays. « Polish » et « Portuguese » sont des nationalités.' },
      ask('Pays, nationalité ou langue', 'Comment dit-on « le français », la langue, en anglais ?', ['French', 'France', 'Frenchs'], 'La langue se dit « French », avec une majuscule. « France » est le nom du pays.'),
      order(C, 'My friend comes from Poland.', '« My friend » vient en premier. On dit « comes from » devant le pays.'),
    ],
  }),

  lesson('pays-anglais', 'Les pays où on parle anglais', 'pages 33, 34, 57 et 58', {
    fiche: [
      { title: 'Le Royaume-Uni et la Grande-Bretagne', icon: '🇬🇧', lines: ['La Grande-Bretagne contient trois pays : l’Angleterre, l’Écosse et le pays de Galles.', 'Le Royaume-Uni contient ces trois pays et aussi l’Irlande du Nord.', 'La République d’Irlande est un autre pays.'], pairs: [['Great Britain', 'la Grande-Bretagne'], ['The United Kingdom', 'le Royaume-Uni'], ['Northern Ireland', 'l’Irlande du Nord']] },
      { title: 'Nationalités à retenir', icon: '🌍', lines: ['Dans ces pays, beaucoup de personnes parlent anglais.'], pairs: [['The United Kingdom, British', 'le Royaume-Uni, britannique'], ['The United States, American', 'les États-Unis, américain'], ['Canada, Canadian', 'le Canada, canadien'], ['Australia, Australian', 'l’Australie, australien'], ['India, Indian', 'l’Inde, indien']] },
      { title: 'D’autres nationalités à retenir', icon: '🌍', lines: ['Ces trois mots finissent par « -ish » ou « -sh ».'], pairs: [['Ireland, Irish', 'l’Irlande, irlandais'], ['Scotland, Scottish', 'l’Écosse, écossais'], ['Wales, Welsh', 'le pays de Galles, gallois']] },
    ],
    vocab: [
      w('England', 'l’Angleterre', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'ENG·land', 'London is in England.', 'Londres est en Angleterre.'),
      w('Scotland', 'l’Écosse', '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'SCOT·land', 'Scotland has many lakes.', 'L’Écosse a beaucoup de lacs.'),
      w('Wales', 'le pays de Galles', '🏴󠁧󠁢󠁷󠁬󠁳󠁿', null, 'Wales is next to England.', 'Le pays de Galles est à côté de l’Angleterre.'),
      w('Ireland', 'l’Irlande', '🇮🇪', 'IRE·land', 'Ireland is very green.', 'L’Irlande est très verte.'),
      w('The United States', 'les États-Unis', '🇺🇸', 'the u·NI·ted STATES', 'New York is in the United States.', 'New York est aux États-Unis.'),
      w('Canada', 'le Canada', '🇨🇦', 'CA·na·da', 'It is cold in Canada.', 'Il fait froid au Canada.'),
      w('Australia', 'l’Australie', '🇦🇺', 'aus·TRA·lia', 'Kangaroos live in Australia.', 'Les kangourous vivent en Australie.'),
      w('New Zealand', 'la Nouvelle-Zélande', '🇳🇿', 'new ZEA·land', 'New Zealand is far away.', 'La Nouvelle-Zélande est loin.'),
      w('India', 'l’Inde', '🇮🇳', 'IN·dia', 'India is a big country.', 'L’Inde est un grand pays.'),
    ],
    items: [
      match('Pays et nationalité', 'Relie chaque pays à sa nationalité.', [['Canada', 'Canadian'], ['Ireland', 'Irish'], ['Australia', 'Australian'], ['Scotland', 'Scottish']], 'On dit « Canadian », « Irish », « Australian » et « Scottish ».'),
      fill('Pays et nationalité', 'Kate comes from the United States. She is … .', ['American', 'Australian', 'British'], 'Une personne des États-Unis est américaine : « American ».'),
      order(C, 'He comes from New Zealand.', 'Le sujet « he » vient en premier. On dit « comes from » devant le pays.'),
      { type: 'sort', notion: 'Le Royaume-Uni', q: 'Ce pays fait-il partie du Royaume-Uni ? Range-le dans le bon panier.', bins: ['Dans le Royaume-Uni', 'En dehors du Royaume-Uni'], cards: [['Scotland', 0], ['Canada', 1], ['Wales', 0], ['Australia', 1]], why: 'L’Écosse et le pays de Galles font partie du Royaume-Uni. Le Canada et l’Australie sont d’autres pays.' },
      ask('Le Royaume-Uni', 'Quels pays font partie de la Grande-Bretagne ?', ['England, Scotland, Wales', 'England, Ireland, France', 'Scotland, Canada, Wales'], 'La Grande-Bretagne contient l’Angleterre, l’Écosse et le pays de Galles.'),
      fill('Pays et nationalité', 'Megan comes from Wales. She is … .', ['Welsh', 'Irish', 'Indian'], 'Une personne du pays de Galles est galloise : « Welsh ».'),
      order(C, 'They speak English in Australia.', 'Le sujet « they » vient en premier. Le verbe « speak » vient juste après.'),
    ],
  }),

  lesson('pays-monde', 'D’autres pays du monde', 'pages 36, 57 et 58', {
    fiche: [
      { title: 'Nationalités à retenir', icon: '🌍', lines: ['Je dis « I come from » avec le pays.', 'Je dis « I am » avec la nationalité.'], pairs: [['Morocco, Moroccan', 'le Maroc, marocain'], ['Turkey, Turkish', 'la Turquie, turc'], ['China, Chinese', 'la Chine, chinois'], ['Russia, Russian', 'la Russie, russe'], ['Argentina, Argentinian', 'l’Argentine, argentin']] },
      { title: 'La langue a parfois un autre nom', icon: '🗣️', lines: ['Au Maroc, on parle arabe.', 'En Argentine, on parle espagnol.'], pairs: [['He is Moroccan. He speaks Arabic.', 'Il est marocain. Il parle arabe.'], ['She is Argentinian. She speaks Spanish.', 'Elle est argentine. Elle parle espagnol.']] },
    ],
    vocab: [
      w('Morocco', 'le Maroc', '🇲🇦', 'mo·ROC·co', 'Her cousins live in Morocco.', 'Ses cousins habitent au Maroc.'),
      w('Turkey', 'la Turquie', '🇹🇷', 'TUR·key', 'We go to Turkey in July.', 'Nous allons en Turquie en juillet.'),
      w('China', 'la Chine', '🇨🇳', 'CHI·na', 'China is a very big country.', 'La Chine est un très grand pays.'),
      w('Russia', 'la Russie', '🇷🇺', 'RUS·sia', 'It is cold in Russia.', 'Il fait froid en Russie.'),
      w('Argentina', 'l’Argentine', '🇦🇷', 'ar·gen·TI·na', 'This player comes from Argentina.', 'Ce joueur vient d’Argentine.'),
    ],
    items: [
      match('Pays et nationalité', 'Relie chaque pays à sa nationalité.', [['Morocco', 'Moroccan'], ['China', 'Chinese'], ['Turkey', 'Turkish']], 'On dit « Moroccan », « Chinese » et « Turkish ».'),
      fill('Pays et nationalité', 'Li comes from China. She is … .', ['Chinese', 'China', 'Russian'], 'Après « she is », on donne la nationalité : « Chinese ».'),
      order(C, 'My cousin comes from Turkey.', '« My cousin » vient en premier. On dit « comes from » devant le pays.'),
      ask('Pays et langue', 'Quelle langue parle-t-on surtout en Argentine ?', ['Spanish', 'Arabic', 'Chinese'], 'En Argentine, on parle espagnol. En anglais, on dit « Spanish ».'),
      ask('Pays et langue', 'Quelle langue de cette liste parle-t-on au Maroc ?', ['Arabic', 'Turkish', 'Russian'], 'Au Maroc, on parle arabe. En anglais, on dit « Arabic ».'),
      order(C, 'She goes to China in July.', 'Le sujet « she » vient en premier. Le lieu vient avant le mois.'),
    ],
  }),

  lesson('metiers-1', 'Les métiers, première partie', 'pages 35, 37, 56 et 57', {
    fiche: [
      { title: 'Je mets toujours « a » ou « an »', icon: '💡', lines: ['En français, on dit « Elle est professeur ».', 'En anglais, il faut un petit mot devant le métier.'], pairs: [['She is a teacher.', 'Elle est professeur.'], ['He is a cook.', 'Il est cuisinier.']] },
      { title: 'Comment choisir entre « a » et « an » ?', icon: '🧩', lines: ['Le métier commence par le son d’une consonne : je mets « a ».', 'Le métier commence par le son d’une voyelle : je mets « an ».'], pairs: [['a doctor', 'un docteur'], ['an actor', 'un acteur'], ['an architect', 'un architecte']] },
    ],
    vocab: [
      w('a teacher', 'un professeur', '🧑‍🏫', 'a TEA·cher', 'The teacher writes on the board.', 'Le professeur écrit au tableau.'),
      w('a doctor', 'un docteur', '🧑‍⚕️', 'a DOC·tor', 'The doctor helps my grandfather.', 'Le docteur aide mon grand-père.'),
      w('a nurse', 'un infirmier, une infirmière', '💉', null, 'The nurse works at night.', 'L’infirmière travaille la nuit.'),
      w('a vet', 'un vétérinaire', '🐶', null, 'The vet looks at my cat.', 'Le vétérinaire regarde mon chat.'),
      w('a firefighter', 'un pompier', '🧑‍🚒', 'a FIRE·figh·ter', 'The firefighter is very brave.', 'Le pompier est très courageux.'),
      w('a police officer', 'un policier, une policière', '👮', 'a po·LICE of·fi·cer', 'The police officer stops the car.', 'Le policier arrête la voiture.'),
      w('an actor', 'un acteur', '🎭', 'an AC·tor', 'This actor is famous.', 'Cet acteur est célèbre.'),
      w('a singer', 'un chanteur, une chanteuse', '🎤', 'a SIN·ger', 'The singer has a nice voice.', 'La chanteuse a une belle voix.'),
    ],
    items: [
      fill('Choisir a ou an', 'My aunt is … nurse.', ['a', 'an'], '« Nurse » commence par le son d’une consonne. On met donc « a ».'),
      match('Reconnaître un métier', 'Relie chaque métier à son lieu de travail.', [['a teacher', 'a school'], ['a doctor', 'a hospital'], ['an actor', 'a theatre']], 'Le professeur travaille dans une école. Le docteur travaille dans un hôpital. L’acteur joue dans un théâtre.'),
      order(C, 'My mother is a police officer.', '« My mother » vient en premier. Le petit mot « a » vient devant le métier.'),
      fill('Choisir a ou an', 'Her brother is … actor.', ['an', 'a'], '« Actor » commence par le son d’une voyelle. On met donc « an ».'),
      fill('Reconnaître un métier', 'My dog is sick. I call the … .', ['vet', 'singer', 'teacher'], 'Le chien est malade. La personne qui soigne les animaux est le vétérinaire : « vet ».'),
      fill('Reconnaître un métier', 'There is a fire! Call a … !', ['firefighter', 'singer', 'teacher'], '« Fire » veut dire « feu ». La personne qui éteint le feu est le pompier : « firefighter ».'),
      order(C, 'The nurse works in a hospital.', 'Le sujet « the nurse » vient en premier. Le verbe « works » vient juste après.'),
    ],
  }),

  lesson('metiers-2', 'Les métiers, deuxième partie', 'pages 35, 37, 56 et 57', {
    fiche: [
      { title: 'Dire ce que fait une personne', icon: '💡', lines: ['Avec « he » ou « she », le verbe prend un -s au présent.'], pairs: [['A baker makes bread.', 'Un boulanger fait du pain.'], ['She sells flowers.', 'Elle vend des fleurs.']] },
      { title: 'Demander le métier de quelqu’un', icon: '❓', lines: ['La question commence par « What ».'], pairs: [['What is your job?', 'Quel est ton métier ?'], ['I am an architect.', 'Je suis architecte.']] },
    ],
    vocab: [
      w('a baker', 'un boulanger', '🥖', 'a BA·ker', 'The baker starts very early.', 'Le boulanger commence très tôt.'),
      w('a butcher', 'un boucher', '🥩', 'a BUT·cher', 'The butcher has a big knife.', 'Le boucher a un grand couteau.'),
      w('a cook', 'un cuisinier', '🧑‍🍳', null, 'The cook makes a good soup.', 'Le cuisinier fait une bonne soupe.'),
      w('a florist', 'un fleuriste', '💐', 'a FLO·rist', 'The florist loves roses.', 'Le fleuriste adore les roses.'),
      w('an architect', 'un architecte', '📐', 'an AR·chi·tect', 'The architect draws a school.', 'L’architecte dessine une école.'),
      w('a banker', 'un banquier', '🏦', 'a BAN·ker', 'The banker works in an office.', 'Le banquier travaille dans un bureau.'),
      w('a salesman', 'un vendeur', '🛍️', 'a SALES·man', 'The salesman helps the customer.', 'Le vendeur aide le client.', 'vente'),
      w('a saleswoman', 'une vendeuse', '👩‍💼', 'a SALES·wo·man', 'The saleswoman is friendly.', 'La vendeuse est sympathique.', 'vente'),
    ],
    items: [
      fill('Reconnaître un métier', 'The … makes bread.', ['baker', 'banker', 'butcher'], '« Bread » veut dire « pain ». La personne qui fait le pain est le boulanger : « baker ».'),
      match('Reconnaître un métier', 'Relie chaque métier à ce que la personne vend ou fabrique.', [['a florist', 'flowers'], ['a butcher', 'meat'], ['a baker', 'bread']], 'Le fleuriste vend des fleurs. Le boucher vend de la viande. Le boulanger fait du pain.'),
      order(C, 'The cook works in a restaurant.', 'Le sujet « the cook » vient en premier. Le verbe « works » vient juste après.'),
      fill('Choisir a ou an', 'My uncle is … architect.', ['an', 'a'], '« Architect » commence par le son d’une voyelle. On met donc « an ».'),
      fill('Reconnaître un métier', 'The … draws plans for new houses.', ['architect', 'cook', 'florist'], 'La personne qui dessine les plans des maisons est l’architecte : « architect ».'),
      fill('Le -s au présent', 'She … flowers in a shop.', ['sells', 'sell'], 'Avec « she », le verbe prend un -s au présent : « sells ».'),
      order(P, 'What is your job?', '« What » commence la question. Le verbe « is » vient juste après.'),
    ],
  }),

  lesson('identite-numerique', 'Mon adresse e-mail et mes comptes', 'pages 31, 32 et 56', {
    fiche: [
      { title: 'Comment lire une adresse e-mail ?', icon: '📧', lines: ['Je lis les lettres, puis le nom de chaque signe.', 'Le signe @ se lit « at ».', 'Le point se lit « dot ».', 'Le tiret du bas se lit « underscore ».', 'Le tiret se lit « hyphen » ou « dash ».'] },
      { title: 'Un exemple lu pas à pas', icon: '👣', lines: ['L’adresse écrite est : lina_dupont@mail.com'], en: ['Lina, underscore, Dupont, at, mail, dot, com.'] },
      { title: 'Demander l’adresse de quelqu’un', icon: '❓', lines: ['Je donne mes vraies coordonnées seulement aux personnes que je connais.'], pairs: [['Do you have an email address?', 'As-tu une adresse e-mail ?'], ['How do you spell it?', 'Comment l’épelles-tu ?']] },
    ],
    vocab: [
      w('at', 'arobase', '@', null, 'We say at in an email address.', 'On dit « at » dans une adresse e-mail.'),
      w('a dot', 'un point', '•', null, 'There is a dot in the address.', 'Il y a un point dans l’adresse.'),
      w('an underscore', 'un tiret du bas', '_', 'an UN·der·score', 'Type an underscore after my name.', 'Tape un tiret du bas après mon nom.'),
      w('a hyphen', 'un tiret', '-', 'a HY·phen', 'This word has a hyphen.', 'Ce mot a un tiret.'),
      w('a hashtag', 'un hashtag, un mot-dièse', '#', 'a HASH·tag', 'She writes a hashtag under the photo.', 'Elle écrit un hashtag sous la photo.'),
      w('a space', 'un espace', '↔️', null, 'Leave a space between the words.', 'Laisse un espace entre les mots.'),
      w('a capital letter', 'une lettre majuscule', '🔠', 'a CA·pi·tal let·ter', 'My name starts with a capital letter.', 'Mon nom commence par une majuscule.'),
      w('a lowercase letter', 'une lettre minuscule', '🔡', 'a LO·wer·case let·ter', 'Type a lowercase letter here.', 'Tape une lettre minuscule ici.'),
      w('to add', 'ajouter', '➕', null, 'Add me to the group, please.', 'Ajoute-moi au groupe, s’il te plaît.'),
    ],
    items: [
      ask('Lire une adresse', 'Comment lit-on le signe « @ » en anglais ?', ['at', 'dot', 'space'], 'Le signe « @ » se lit « at » en anglais.'),
      match('Lire une adresse', 'Relie chaque nom anglais à son signe.', [['at', '@'], ['underscore', '_'], ['hashtag', '#']], 'On lit « at » pour @, « underscore » pour le tiret du bas et « hashtag » pour #.'),
      order(P, 'Do you have an email address?', '« Do you have » commence la question. Ensuite vient « an email address ».'),
      ask('Lire une adresse', 'Quelle adresse correspond à « sam, dot, lee, at, mail, dot, com » ?', ['sam.lee@mail.com', 'sam_lee@mail.com', 'sam-lee@mail.com'], '« Dot » est un point. Il y a donc un point entre « sam » et « lee ».', { lang: 'en' }),
      ask('Lire une adresse', 'Quelle adresse correspond à « zoe, underscore, king, at, mail, dot, com » ?', ['zoe_king@mail.com', 'zoe.king@mail.com', 'zoe-king@mail.com'], '« Underscore » est le tiret du bas. Il se trouve entre « zoe » et « king ».', { lang: 'en' }),
      fill('Majuscule ou minuscule', 'The word Belgium starts with a … letter.', ['capital', 'lowercase'], 'En anglais, le nom d’un pays commence par une majuscule : « capital letter ».'),
      order(P, 'How do you spell your name?', '« How » commence la question. Ensuite viennent « do you spell » et « your name ».'),
    ],
  }),

  lesson('visage', 'Le visage et la tête', 'pages 42 et 54', {
    fiche: [
      { title: 'Une ou plusieurs ?', icon: '💡', lines: ['Pour parler de plusieurs choses, j’ajoute souvent un -s.', 'Le mot « tooth » change au pluriel.'], pairs: [['one eye, two eyes', 'un œil, deux yeux'], ['one tooth, two teeth', 'une dent, deux dents']] },
      { title: 'Le mot « hair » est au singulier', icon: '💇', lines: ['En français, on dit « les cheveux sont ».', 'En anglais, on dit « hair is ».'], pairs: [['My hair is short.', 'Mes cheveux sont courts.']] },
    ],
    vocab: [
      w('a head', 'une tête', '🙂', null, 'He has a hat on his head.', 'Il a un chapeau sur la tête.'),
      w('hair', 'les cheveux', '💇', null, 'Your hair is nice today.', 'Tes cheveux sont beaux aujourd’hui.'),
      w('an eye', 'un œil', '👁️', null, 'Close one eye.', 'Ferme un œil.'),
      w('an ear', 'une oreille', '👂', null, 'My left ear hurts.', 'Mon oreille gauche me fait mal.'),
      w('a nose', 'un nez', '👃', null, 'The clown has a red nose.', 'Le clown a un nez rouge.'),
      w('a mouth', 'une bouche', '👄', null, 'The baby opens his mouth.', 'Le bébé ouvre la bouche.'),
      w('a tooth', 'une dent', '🦷', null, 'I have a new tooth.', 'J’ai une nouvelle dent.'),
      w('a cheek', 'une joue', '😊', null, 'Grandma kisses my cheek.', 'Mamie embrasse ma joue.'),
      w('a neck', 'un cou', '🦒', null, 'A giraffe has a long neck.', 'Une girafe a un long cou.'),
      w('skin', 'la peau', '🧴', null, 'This cream is good for my skin.', 'Cette crème est bonne pour ma peau.'),
    ],
    items: [
      fill('Utiliser hair', 'Her hair … long.', ['is', 'are', 'am'], 'En anglais, « hair » est au singulier. On dit donc « hair is ».'),
      match('À quoi ça sert', 'Relie chaque partie du visage à ce qu’elle permet de faire.', [['my eyes', 'voir'], ['my ears', 'entendre'], ['my nose', 'sentir une odeur']], 'Je vois avec mes yeux. J’entends avec mes oreilles. Je sens une odeur avec mon nez.'),
      order(C, 'She has got green eyes.', 'Le sujet « she » vient en premier. La couleur « green » vient devant « eyes ».'),
      fill('Singulier ou pluriel', 'I have one … and two ears.', ['nose', 'noses', 'eyes'], 'Après « one », le mot est au singulier : « nose ».'),
      ask('Singulier ou pluriel', 'Quel est le pluriel du mot « tooth » en anglais ?', ['teeth', 'tooths', 'toothes'], 'Le mot change au pluriel : « one tooth », « two teeth ».', { lang: 'en' }),
      fill('À quoi ça sert', 'I brush my … every morning.', ['teeth', 'ears', 'cheeks'], '« Brush » veut dire « brosser ». Le matin, je me brosse les dents : « teeth ».'),
      order(C, 'My hair is very short.', '« My hair » vient en premier. On utilise « is », car « hair » est au singulier.'),
    ],
  }),

  lesson('corps', 'Les parties du corps', 'pages 42 et 54', {
    fiche: [
      { title: 'Une ou plusieurs ?', icon: '💡', lines: ['Pour parler de plusieurs choses, j’ajoute souvent un -s.', 'Le mot « foot » change au pluriel.'], pairs: [['one hand, two hands', 'une main, deux mains'], ['one foot, two feet', 'un pied, deux pieds']] },
      { title: 'À qui est cette partie du corps ?', icon: '🧩', lines: ['« My » veut dire « mon, ma, mes ».', '« His » parle d’un garçon.', '« Her » parle d’une fille.'], pairs: [['my arm', 'mon bras'], ['his arm', 'son bras, à lui'], ['her arm', 'son bras, à elle']] },
    ],
    vocab: [
      w('an arm', 'un bras', '💪', null, 'Lift your right arm.', 'Lève ton bras droit.'),
      w('a hand', 'une main', '✋', null, 'Give me your hand.', 'Donne-moi ta main.'),
      w('a finger', 'un doigt', '☝️', 'a FIN·ger', 'He points with his finger.', 'Il montre avec son doigt.'),
      w('a shoulder', 'une épaule', '🤷', 'a SHOUL·der', 'The bird is on her shoulder.', 'L’oiseau est sur son épaule.'),
      w('a back', 'un dos', '🎒', null, 'My bag is on my back.', 'Mon sac est sur mon dos.'),
      w('a leg', 'une jambe', '🦵', null, 'My left leg is tired.', 'Ma jambe gauche est fatiguée.'),
      w('a foot', 'un pied', '🦶', null, 'Kick the ball with your left foot.', 'Tape dans la balle avec ton pied gauche.'),
      w('a toe', 'un orteil', '👣', null, 'My big toe is cold.', 'Mon gros orteil a froid.'),
    ],
    items: [
      ask('Singulier ou pluriel', 'Quel est le pluriel du mot « foot » en anglais ?', ['feet', 'foots', 'footes'], 'Le mot change au pluriel : « one foot », « two feet ».', { lang: 'en' }),
      { type: 'sort', notion: 'Reconnaître une partie du corps', q: 'Range chaque mot dans le bon panier.', bins: ['Le haut du corps', 'Le bas du corps'], cards: [['shoulder', 0], ['toe', 1], ['arm', 0], ['foot', 1]], why: '« Shoulder » est l’épaule et « arm » est le bras. « Toe » est l’orteil et « foot » est le pied.' },
      order(C, 'My left foot is cold.', '« My left foot » vient en premier. Le verbe « is » vient juste après.'),
      fill('Singulier ou pluriel', 'I have two … .', ['hands', 'hand'], 'Après « two », j’ajoute un -s : « hands ».'),
      fill('Choisir his ou her', 'Tom lifts … leg.', ['his', 'her', 'he'], 'Tom est un garçon. On dit donc « his leg ».'),
      fill('Choisir his ou her', 'Julie lifts … arm.', ['her', 'his', 'she'], 'Julie est une fille. On dit donc « her arm ».'),
      fill('Reconnaître une partie du corps', 'I write with my … .', ['hand', 'toe', 'back'], '« Write » veut dire « écrire ». J’écris avec ma main : « hand ».'),
      order(C, 'She has a bag on her back.', 'Le sujet « she » vient en premier. Le lieu « on her back » vient à la fin.'),
    ],
  }),

  lesson('allure', 'L’allure d’une personne', 'pages 38 à 43, 54 et 55', {
    fiche: [
      { title: 'Où placer l’adjectif ?', icon: '💡', lines: ['En anglais, l’adjectif vient avant le nom.', 'Il reste toujours pareil, même au pluriel.'], pairs: [['a tall boy', 'un grand garçon'], ['two tall boys', 'deux grands garçons']] },
      { title: 'Dire de quoi une personne a l’air', icon: '👀', lines: ['J’utilise « look » devant l’adjectif.', 'Avec « he » ou « she », je dis « looks ».'], pairs: [['You look happy.', 'Tu as l’air heureux.'], ['He looks serious.', 'Il a l’air sérieux.']] },
    ],
    vocab: [
      w('tall', 'grand', '🦒', null, 'My cousin is very tall.', 'Mon cousin est très grand.'),
      w('slim', 'mince', '🏃', null, 'The runner is slim.', 'Le coureur est mince.'),
      w('muscular', 'musclé', '💪', 'MUS·cu·lar', 'The swimmer is muscular.', 'Le nageur est musclé.'),
      w('medium-sized', 'de taille moyenne', '🐕', 'ME·dium sized', 'We have a medium-sized dog.', 'Nous avons un chien de taille moyenne.'),
      w('chubby', 'potelé', '🧸', 'CHUB·by', 'The baby has chubby cheeks.', 'Le bébé a des joues potelées.'),
      w('beautiful', 'beau, belle', '✨', 'BEAU·ti·ful', 'What a beautiful photo!', 'Quelle belle photo !'),
      w('ugly', 'laid', '👹', 'UG·ly', 'The monster in the film is ugly.', 'Le monstre du film est laid.'),
      w('to look', 'avoir l’air', '👀', null, 'You look happy today.', 'Tu as l’air heureux aujourd’hui.'),
    ],
    items: [
      ask('Placer l’adjectif', 'Comment dit-on « un grand garçon » en anglais ?', ['a tall boy', 'a boy tall', 'a talls boy'], 'L’adjectif « tall » vient avant le nom « boy ». Il reste toujours pareil.'),
      order(C, 'My sister is tall and slim.', '« My sister » vient en premier. Les deux adjectifs sont reliés par « and ».'),
      match('Trouver le contraire', 'Relie chaque adjectif à son contraire.', [['tall', 'short'], ['beautiful', 'ugly'], ['young', 'old']], '« Tall » et « short » sont des contraires. C’est pareil pour « beautiful » et « ugly », et pour « young » et « old ».'),
      fill('Utiliser look', 'You … tired. Go to bed!', ['look', 'have', 'wear'], '« Look tired » veut dire « avoir l’air fatigué ».'),
      ask('Placer l’adjectif', 'Comment dit-on « deux grands garçons » en anglais ?', ['two tall boys', 'two talls boys', 'two boys tall'], 'L’adjectif « tall » reste toujours pareil. Seul le nom prend un -s : « boys ».'),
      fill('Utiliser look', 'She … serious in this photo.', ['looks', 'look'], 'Avec « she », le verbe prend un -s au présent : « looks ».'),
      order(C, 'He looks happy today.', 'Le sujet « he » vient en premier. Le verbe « looks » vient juste après.'),
    ],
  }),

  lesson('cheveux', 'Décrire les cheveux et la peau', 'pages 38 à 43 et 55', {
    fiche: [
      { title: 'Où placer l’adjectif ?', icon: '💡', lines: ['L’adjectif vient avant le mot « hair ».'], pairs: [['long hair', 'des cheveux longs'], ['curly hair', 'des cheveux bouclés']] },
      { title: 'Dans quel ordre mettre plusieurs adjectifs ?', icon: '🔢', lines: ['Étape 1 : je donne mon avis.', 'Étape 2 : je dis la longueur.', 'Étape 3 : je dis la forme.', 'Étape 4 : je dis la couleur.'], pairs: [['nice long curly black hair', 'de beaux cheveux longs, bouclés et noirs']] },
      { title: '« Fair » ou « light » ?', icon: '🎨', lines: ['Les deux mots veulent dire « clair ».', '« Fair » parle surtout de la peau ou des cheveux.', '« Light » parle surtout d’une couleur.'], pairs: [['fair skin', 'une peau claire'], ['light green eyes', 'des yeux vert clair']] },
    ],
    vocab: [
      w('curly', 'bouclé', '👩‍🦱', 'CUR·ly', 'The baby has curly hair.', 'Le bébé a les cheveux bouclés.'),
      w('straight', 'lisse', '💇‍♀️', null, 'Her hair is long and straight.', 'Ses cheveux sont longs et lisses.'),
      w('wavy', 'ondulé', '🌊', 'WA·vy', 'I like your wavy hair.', 'J’aime tes cheveux ondulés.'),
      w('bald', 'chauve', '👨‍🦲', null, 'My grandfather is bald.', 'Mon grand-père est chauve.'),
      w('blond', 'blond', '👱', null, 'Both brothers are blond.', 'Les deux frères sont blonds.', 'clair'),
      w('dark', 'foncé', '🌑', null, 'He wears a dark jacket.', 'Il porte une veste foncée.'),
      w('mid-length', 'mi-long', '✂️', 'MID-length', 'She wants mid-length hair.', 'Elle veut des cheveux mi-longs.'),
      w('tied back', 'attaché', '🎀', null, 'My hair is tied back for sport.', 'Mes cheveux sont attachés pour le sport.'),
      w('fair', 'clair', '🧴', null, 'He has got fair skin.', 'Il a la peau claire.', 'clair'),
    ],
    anim: { type: 'build', title: 'Regarde l’ordre des adjectifs', rule: 'L’avis, puis la longueur, puis la forme, puis la couleur, et enfin le nom.', lang: 'en', sentences: ['He has nice long black hair.', 'She has short curly brown hair.', 'You have beautiful long straight hair.'] },
    items: [
      ask('Placer l’adjectif', 'Comment dit-on « des cheveux longs » en anglais ?', ['long hair', 'hair long', 'longs hair'], 'L’adjectif « long » vient avant le nom « hair ». Il reste toujours pareil.'),
      match('Trouver le contraire', 'Relie chaque adjectif à son contraire.', [['long', 'short'], ['curly', 'straight'], ['dark', 'fair']], '« Long » et « short » sont des contraires. C’est pareil pour « curly » et « straight », et pour « dark » et « fair ».'),
      order('Ordre des adjectifs', 'She has long curly brown hair.', 'On dit la longueur « long », puis la forme « curly », puis la couleur « brown ».'),
      fill('Décrire les cheveux', 'He has no hair. He is … .', ['bald', 'curly', 'blond'], '« No hair » veut dire « pas de cheveux ». Il est donc chauve : « bald ».'),
      ask('Ordre des adjectifs', 'Quel groupe de mots est dans le bon ordre ?', ['long straight black hair', 'black straight long hair', 'straight black long hair'], 'On dit la longueur, puis la forme, puis la couleur : « long straight black hair ».'),
      ask('Choisir fair ou light', 'Comment dit-on « des yeux bleu clair » en anglais ?', ['light blue eyes', 'fair blue eyes', 'eyes light blue'], 'On parle d’une couleur. On utilise donc « light » devant la couleur « blue ».'),
      order('Ordre des adjectifs', 'He has short black hair.', 'On dit la longueur « short », puis la couleur « black », puis le nom « hair ».'),
    ],
  }),

  lesson('signes', 'Les signes particuliers du visage', 'pages 41, 55 et 56', {
    fiche: [
      { title: 'Dire ce que la personne a', icon: '💡', lines: ['« Has got » veut dire « a ».', 'On l’utilise avec « he » ou « she ».'], pairs: [['He has got a beard.', 'Il a une barbe.'], ['She has got freckles.', 'Elle a des taches de rousseur.']] },
      { title: 'Le mot « braces » est toujours au pluriel', icon: '😁', lines: ['En français, on dit « un appareil dentaire ».'], pairs: [['His braces are blue.', 'Son appareil dentaire est bleu.']] },
    ],
    vocab: [
      w('a beard', 'une barbe', '🧔', null, 'My dad has got a short beard.', 'Mon papa a une courte barbe.'),
      w('a moustache', 'une moustache', '👨', 'a mous·TACHE', 'My uncle has got a moustache.', 'Mon oncle a une moustache.'),
      w('freckles', 'des taches de rousseur', '🔸', 'FREC·kles', 'She has got freckles on her nose.', 'Elle a des taches de rousseur sur le nez.'),
      w('a fringe', 'une frange', '💇‍♀️', null, 'Your fringe is too long.', 'Ta frange est trop longue.'),
      w('a ponytail', 'une queue de cheval', '🐴', 'a PO·ny·tail', 'I make a ponytail for sport.', 'Je fais une queue de cheval pour le sport.'),
      w('a scar', 'une cicatrice', '🩹', null, 'The pirate has got a scar.', 'Le pirate a une cicatrice.'),
      w('a birthmark', 'une tache de naissance', '👶', 'a BIRTH·mark', 'The baby has got a small birthmark.', 'Le bébé a une petite tache de naissance.'),
      w('a beauty spot', 'un grain de beauté', '⚫', 'a BEAU·ty spot', 'She has got a beauty spot near her eye.', 'Elle a un grain de beauté près de l’œil.'),
      w('braces', 'un appareil dentaire', '😁', 'BRA·ces', 'My friend has got new braces.', 'Mon ami a un nouvel appareil dentaire.'),
    ],
    items: [
      fill('Utiliser has got', 'My uncle … got a beard.', ['has', 'is', 'have'], 'Avec « my uncle », on dit « has got ». C’est la même forme qu’avec « he ».'),
      order(C, 'She has got freckles.', 'Le sujet « she » vient en premier. Ensuite viennent « has got », puis « freckles ».'),
      { type: 'sort', notion: 'Reconnaître un signe particulier', q: 'Range chaque mot dans le bon panier.', bins: ['Des poils ou des cheveux', 'Une marque sur la peau'], cards: [['a beard', 0], ['a scar', 1], ['a fringe', 0], ['a birthmark', 1]], why: 'La barbe et la frange sont faites de poils ou de cheveux. La cicatrice et la tache de naissance sont sur la peau.' },
      fill('Reconnaître un signe particulier', 'The dentist checks my … .', ['braces', 'beard', 'fringe'], 'Le dentiste s’occupe des dents. Il vérifie l’appareil dentaire : « braces ».'),
      fill('Utiliser has got', 'I … got a scar on my knee.', ['have', 'has', 'am'], 'Avec « I », on dit « have got ».'),
      order(C, 'My uncle has got a moustache.', '« My uncle » vient en premier. Ensuite viennent « has got », puis « a moustache ».'),
    ],
  }),

  lesson('accessoires', 'Les accessoires', 'pages 41, 55 et 56', {
    fiche: [
      { title: '« Has got » ou « wears » ?', icon: '💡', lines: ['« Has got » dit ce que la personne a sur le visage ou sur le corps.', '« Wears » dit ce que la personne porte et peut enlever.'], pairs: [['He has got a scar.', 'Il a une cicatrice.'], ['She wears a ring.', 'Elle porte une bague.']] },
      { title: 'Le mot « glasses » est toujours au pluriel', icon: '👓', lines: ['On utilise donc « are » après ce mot.'], pairs: [['My glasses are new.', 'Mes lunettes sont neuves.']] },
    ],
    vocab: [
      w('a bracelet', 'un bracelet', '📿', 'a BRACE·let', 'This bracelet is a present.', 'Ce bracelet est un cadeau.'),
      w('an earring', 'une boucle d’oreille', '👂', 'an EAR·ring', 'I have one earring.', 'J’ai une boucle d’oreille.'),
      w('a ring', 'une bague', '💍', null, 'The ring is too small.', 'La bague est trop petite.'),
      w('a necklace', 'un collier', '🧣', 'a NECK·lace', 'Her necklace is silver.', 'Son collier est en argent.'),
      w('glasses', 'des lunettes', '👓', 'GLAS·ses', 'I need my glasses to read.', 'J’ai besoin de mes lunettes pour lire.', 'lunettes'),
      w('sunglasses', 'des lunettes de soleil', '🕶️', 'SUN·glas·ses', 'Take your sunglasses to the beach.', 'Prends tes lunettes de soleil à la plage.', 'lunettes'),
      w('a tattoo', 'un tatouage', '🐉', 'a tat·TOO', 'The sailor has got a tattoo.', 'Le marin a un tatouage.'),
      w('to wear', 'porter', '👕', null, 'We wear a uniform at school.', 'Nous portons un uniforme à l’école.'),
    ],
    items: [
      fill('Choisir has got ou wears', 'Nina … sunglasses in summer.', ['wears', 'is', 'has got'], 'On peut enlever des lunettes de soleil. On utilise donc « wears ».'),
      match('Où porter l’accessoire', 'Relie chaque accessoire à la partie du corps où on le porte.', [['a ring', 'finger'], ['a necklace', 'neck'], ['an earring', 'ear']], 'La bague se porte au doigt. Le collier se porte autour du cou. La boucle d’oreille se porte à l’oreille.'),
      order(C, 'She wears a ring on her finger.', 'Le sujet « she » vient en premier. Le lieu « on her finger » vient à la fin.'),
      fill('Utiliser glasses', 'My glasses … new.', ['are', 'is', 'am'], '« Glasses » est toujours au pluriel. On utilise donc « are ».'),
      { type: 'sort', notion: 'Choisir has got ou wears', q: 'Range chaque mot avec le verbe qui lui convient le mieux.', bins: ['She has got', 'She wears'], cards: [['a scar', 0], ['a necklace', 1], ['green eyes', 0], ['a ring', 1]], why: 'Une cicatrice et des yeux verts font partie du corps : « has got ». On peut enlever un collier et une bague : « wears ».' },
      order(C, 'He wears glasses at school.', 'Le sujet « he » vient en premier. Le lieu « at school » vient à la fin.'),
    ],
  }),

  lesson('decrire', 'Décrire quelqu’un', 'pages 38 à 44', {
    fiche: [
      { title: 'Choisir « is », « has got » ou « wears »', icon: '🧩', lines: ['« Is » dit comment est la personne.', '« Has got » dit ce que la personne a.', '« Wears » dit ce que la personne porte.'], pairs: [['He is tall.', 'Il est grand.'], ['He has got blue eyes.', 'Il a les yeux bleus.'], ['He wears a cap.', 'Il porte une casquette.']] },
      { title: '« His » ou « her » ?', icon: '👫', lines: ['« His » veut dire « son, sa, ses » pour un garçon ou un homme.', '« Her » veut dire « son, sa, ses » pour une fille ou une femme.'], pairs: [['His hair is brown.', 'Ses cheveux, à lui, sont bruns.'], ['Her hair is brown.', 'Ses cheveux, à elle, sont bruns.']] },
      { title: 'Dire l’âge d’une personne', icon: '🎂', lines: ['En français, on utilise le verbe « avoir ».', 'En anglais, on utilise le verbe « be ».'], pairs: [['She is twelve years old.', 'Elle a douze ans.']] },
      { title: 'Poser des questions', icon: '❓', lines: ['Ces questions aident à deviner une personne.'], pairs: [['What does she look like?', 'À quoi ressemble-t-elle ?'], ['How old is he?', 'Quel âge a-t-il ?'], ['How tall is he?', 'Combien mesure-t-il ?'], ['Does she wear glasses?', 'Porte-t-elle des lunettes ?']] },
    ],
    vocab: [
      w('young', 'jeune', '🧒', null, 'Our teacher looks young.', 'Notre professeur a l’air jeune.'),
      w('old', 'vieux, âgé', '👴', null, 'The old man walks slowly.', 'Le vieil homme marche lentement.'),
      w('short', 'petit, court', '🤏', null, 'Her brother is short.', 'Son frère est petit.'),
      w('tall', 'grand', '🦒', null, 'The basketball player is tall.', 'Le joueur de basket est grand.'),
    ],
    anim: { type: 'swap', title: 'Transforme la phrase en question', rule: 'Pour poser une question, « is », « are » ou « has » passe devant le sujet.', lang: 'en', pairs: [
      { from: [['She', 's'], ['is', 'v'], ['tall', '']], to: [1, 0, 2], a: 'She is tall.', b: 'Is she tall?' },
      { from: [['He', 's'], ['has', 'v'], ['got a beard', '']], to: [1, 0, 2], a: 'He has got a beard.', b: 'Has he got a beard?' },
      { from: [['They', 's'], ['are', 'v'], ['young', '']], to: [1, 0, 2], a: 'They are young.', b: 'Are they young?' },
    ] },
    items: [
      fill('Choisir is, has ou wears', 'My cousin … got brown eyes.', ['has', 'is', 'wears'], 'On dit ce que la personne a. On utilise « has got ».'),
      match(P, 'Relie chaque question à la réponse qui va avec elle.', [['How old is she?', 'She is twelve.'], ['Is he tall?', 'Yes, he is.'], ['Has she got freckles?', 'Yes, she has.']], '« How old » demande l’âge. On répond « he is » à « Is he ». On répond « she has » à « Has she got ».'),
      order(P, 'What does she look like?', '« What » commence la question. Ensuite viennent « does she », puis « look like ».'),
      fill('Choisir is, has ou wears', 'She … twelve years old.', ['is', 'has', 'wears'], 'En anglais, on utilise le verbe « be » pour dire l’âge : « she is twelve ».'),
      fill('Choisir his ou her', 'This is Paul. … hair is black.', ['His', 'Her', 'He'], 'Paul est un garçon. On dit donc « his hair ».'),
      order(P, 'Has he got a tattoo?', 'Dans une question, « has » vient avant le sujet « he ».'),
      fill('Choisir his ou her', 'This is Sara. … eyes are blue.', ['Her', 'His', 'She'], 'Sara est une fille. On dit donc « her eyes ».'),
      fill('Choisir is, has ou wears', 'He … a red cap today.', ['wears', 'is', 'got'], 'On peut enlever une casquette. On utilise donc « wears ».'),
      order(P, 'Does she wear glasses?', '« Does » commence la question. Ensuite viennent le sujet « she » et le verbe « wear ».'),
    ],
  }),
  // UNIT 2 : « A Trip to the Future ». Pas encore vue en classe : on commence par des leçons faciles, avec deux choix.
  lesson('matieres-1', 'Les matières à l’école', 'pages 64 et 68', { unit: 2, easy: true,
    fiche: [
      { title: 'Les matières en anglais', icon: '📚', lines: ['Une matière se dit « a subject ».', 'Beaucoup de noms ressemblent au français.'], pairs: [['maths', 'les maths'], ['history', 'l’histoire'], ['geography', 'la géographie'], ['science', 'les sciences']] },
      { title: 'Les langues prennent une majuscule', icon: '🔠', lines: ['En anglais, le nom d’une langue commence toujours par une majuscule.', 'C’est vrai aussi quand c’est le nom du cours.'], pairs: [['English', 'l’anglais'], ['French', 'le français'], ['Dutch', 'le néerlandais']] },
      { title: 'Dire ma matière préférée', icon: '⭐', lines: ['« Favourite » veut dire « préféré ».'], pairs: [['My favourite subject is art.', 'Ma matière préférée est le dessin.']] },
    ],
    vocab: [
      w('maths', 'les maths', '🔢', null, 'We count and measure in maths.', 'On compte et on mesure en maths.'),
      w('English', 'l’anglais', '🇬🇧', 'ENG·lish', 'We have English every day.', 'Nous avons anglais chaque jour.'),
      w('French', 'le français', '🇫🇷', null, 'I read a story in French.', 'Je lis une histoire en français.'),
      w('Dutch', 'le néerlandais', '🇳🇱', null, 'My cousin speaks Dutch.', 'Mon cousin parle néerlandais.'),
      w('history', 'l’histoire', '🏛️', 'HIS·to·ry', 'In history, we learn about kings and queens.', 'En histoire, on apprend des choses sur les rois et les reines.'),
      w('geography', 'la géographie', '🗺️', 'ge·OG·ra·phy', 'We look at maps in geography.', 'On regarde des cartes en géographie.'),
      w('science', 'les sciences', '🔬', 'SCI·ence', 'We look at plants in science.', 'On observe des plantes en sciences.'),
      w('art', 'le dessin, l’art', '🎨', null, 'In art, I paint a tree.', 'Au cours de dessin, je peins un arbre.'),
    ],
    items: [
      ask('Reconnaître une matière', 'Dans quel cours fait-on des calculs ?', ['maths', 'history', 'art'], 'On fait des calculs au cours de maths : « maths ».'),
      { type: 'sort', notion: 'Les langues', q: 'Range chaque mot dans le bon panier.', bins: ['Une langue', 'Une autre matière'], cards: [['English', 0], ['maths', 1], ['Dutch', 0], ['geography', 1]], why: '« English » et « Dutch » sont des langues. « Maths » et « geography » sont d’autres matières.' },
      match('Reconnaître une matière', 'Relie chaque image à sa matière.', [['🎨', 'art'], ['🔬', 'science'], ['🗺️', 'geography']], '🎨 c’est le dessin : « art ». 🔬 ce sont les sciences : « science ». 🗺️ c’est la géographie : « geography ».'),
      ask('Reconnaître une matière', 'Dans quel cours parle-t-on du passé ?', ['history', 'science', 'art'], 'Le passé, c’est le cours d’histoire : « history ».'),
      fill('Les langues', 'My teacher comes from London. She teaches … .', ['English', 'Dutch', 'French'], 'À Londres, on parle anglais. Elle donne donc le cours d’anglais : « English ».'),
      fill('Les langues', 'In Amsterdam, people speak … .', ['Dutch', 'French', 'English'], 'À Amsterdam, aux Pays-Bas, on parle néerlandais : « Dutch », avec une majuscule.'),
      order(C, 'My favourite subject is art.', 'On commence par « My favourite subject ». Le verbe « is » vient juste après, puis la matière.'),
    ],
  }),

  lesson('jours', 'Les jours de la semaine', 'page 73', { unit: 2, easy: true,
    fiche: [
      { title: 'Les jours de la semaine', icon: '📅', lines: ['En anglais, la semaine commence aussi le lundi.', 'Tous les jours finissent par « day ».'], pairs: [['Monday', 'lundi'], ['Tuesday', 'mardi'], ['Wednesday', 'mercredi'], ['Thursday', 'jeudi'], ['Friday', 'vendredi'], ['Saturday', 'samedi'], ['Sunday', 'dimanche']] },
      { title: 'Toujours une majuscule', icon: '🔠', lines: ['En français, on écrit « lundi » sans majuscule.', 'En anglais, un jour commence toujours par une majuscule.'], pairs: [['Monday', 'lundi']] },
      { title: 'Dire « le lundi »', icon: '💡', lines: ['Devant un jour, on met « on ».'], pairs: [['I play football on Saturday.', 'Je joue au foot le samedi.'], ['We have art on Friday.', 'Nous avons dessin le vendredi.']] },
      { title: 'Attention : Tuesday et Thursday', icon: '⚠️', lines: ['Ces deux jours se ressemblent.', '« Tue » comme mardi, le 2e jour.', '« Thu » comme jeudi, le 4e jour.'] },
    ],
    vocab: [
      w('Monday', 'lundi', '1️⃣', 'MON·day', 'School starts on Monday.', 'L’école commence le lundi.'),
      w('Tuesday', 'mardi', '2️⃣', 'TUES·day', 'I have English on Tuesday.', 'J’ai anglais le mardi.', 'tu-th'),
      w('Wednesday', 'mercredi', '3️⃣', 'WEDNES·day', 'On Wednesday, school finishes early.', 'Le mercredi, l’école finit tôt.'),
      w('Thursday', 'jeudi', '4️⃣', 'THURS·day', 'We go swimming on Thursday.', 'Nous allons nager le jeudi.', 'tu-th'),
      w('Friday', 'vendredi', '5️⃣', 'FRI·day', 'Friday is my favourite day.', 'Le vendredi est mon jour préféré.'),
      w('Saturday', 'samedi', '6️⃣', 'SAT·ur·day', 'I sleep late on Saturday.', 'Je dors tard le samedi.'),
      w('Sunday', 'dimanche', '7️⃣', 'SUN·day', 'We visit Grandma on Sunday.', 'Nous rendons visite à Mamie le dimanche.'),
      w('the weekend', 'le weekend', '🛋️', 'the week·END', 'I play games at the weekend.', 'Je joue à des jeux le weekend.'),
    ],
    items: [
      ask('L’ordre des jours', 'Quel jour vient juste après « Monday » ?', ['Tuesday', 'Thursday', 'Sunday'], 'Après lundi vient mardi : « Tuesday ».'),
      fill('Tuesday ou Thursday', 'Monday, Tuesday, Wednesday, … , Friday.', ['Thursday', 'Tuesday', 'Monday'], 'Entre mercredi et vendredi vient jeudi : « Thursday ». « Tuesday », c’est mardi. Regarde les deux premières lettres : « Tu » pour mardi, « Th » pour jeudi.'),
      { type: 'sort', notion: 'La semaine et le weekend', q: 'Range chaque jour dans le bon panier.', bins: ['Un jour d’école', 'Le weekend'], cards: [['Monday', 0], ['Saturday', 1], ['Wednesday', 0], ['Sunday', 1]], why: 'On va à l’école du lundi au vendredi. Le samedi (« Saturday ») et le dimanche (« Sunday ») forment le weekend.' },
      ask('L’ordre des jours', 'Quel jour vient avant « Sunday » ?', ['Saturday', 'Friday', 'Monday'], 'Avant dimanche vient samedi : « Saturday ».'),
      fill('Dire « le lundi »', 'I play tennis … Saturday.', ['on', 'in', 'at'], 'Devant un jour, on met « on » : « on Saturday ».'),
      fill('L’ordre des jours', 'Today is Tuesday. Tomorrow is … .', ['Wednesday', 'Monday', 'Friday'], '« Tomorrow » veut dire demain. Après mardi vient mercredi : « Wednesday ».'),
      order(C, 'I have English on Friday.', 'Le sujet « I » vient en premier, puis « have English ». Le jour vient à la fin, avec « on ».'),
    ],
  }),

  lesson('mon-ecole', 'Parler de mon école', 'pages 62 et 67', { unit: 2, easy: true,
    fiche: [
      { title: 'Dire ce que je préfère', icon: '⭐', lines: ['« My favourite » veut dire « mon préféré » ou « ma préférée ».'], pairs: [['My favourite subject is science.', 'Ma matière préférée, ce sont les sciences.'], ['My favourite teacher is Mr Smith.', 'Mon professeur préféré est M. Smith.']] },
      { title: 'Dire si je suis fort ou pas', icon: '💪', lines: ['« Good at » veut dire « doué en ».', '« Bad at » veut dire « nul en ».'], pairs: [['I am good at English.', 'Je suis doué en anglais.'], ['I am bad at Dutch.', 'Je suis nul en néerlandais.']] },
      { title: 'Dire comment je vais à l’école', icon: '🚌', lines: ['Avec un moyen de transport, je dis « by ».', 'À pied, je dis « on foot ».'], pairs: [['I go to school by bus.', 'Je vais à l’école en bus.'], ['I go to school on foot.', 'Je vais à l’école à pied.']] },
      { title: 'Mr, Mrs, Ms, Miss', icon: '🧑‍🏫', lines: ['« Mr » pour un homme.', '« Mrs » pour une femme mariée.', '« Ms » pour une femme, mariée ou non.', '« Miss » pour une jeune femme, ou pour une professeure.', 'Après Mr, Mrs ou Ms, on dit le nom de famille.'] },
    ],
    vocab: [
      w('a subject', 'une matière', '📚', 'a SUB·ject', 'Maths is a subject.', 'Les maths sont une matière.'),
      w('a teacher', 'un professeur', '🧑‍🏫', 'a TEA·cher', 'Our teacher is very kind.', 'Notre professeur est très gentil.'),
      w('favourite', 'préféré', '⭐', 'FA·vou·rite', 'Blue is my favourite colour.', 'Le bleu est ma couleur préférée.'),
      w('good at', 'doué en', '💪', null, 'Sam is good at sport.', 'Sam est doué en sport.', 'niveau'),
      w('bad at', 'nul en', '😕', null, 'I am bad at drawing.', 'Je suis nul en dessin.', 'niveau'),
      w('by bus', 'en bus', '🚌', null, 'Lea goes to school by bus.', 'Léa va à l’école en bus.', 'trajet'),
      w('by bike', 'à vélo', '🚲', null, 'My brother goes to school by bike.', 'Mon frère va à l’école à vélo.', 'trajet'),
      w('on foot', 'à pied', '🚶', null, 'We go to the park on foot.', 'Nous allons au parc à pied.', 'trajet'),
    ],
    items: [
      fill('Dire comment je vais à l’école', 'I go to school … bus.', ['by', 'on', 'in'], 'Avec un moyen de transport, on dit « by » : « by bus ».'),
      order(C, 'My favourite subject is science.', 'On commence par « My favourite subject ». Le verbe « is » vient juste après, puis la matière.'),
      ask('Dire si je suis fort ou pas', 'Comment dit-on « Je suis doué en maths » en anglais ?', ['I am good at maths.', 'I am bad at maths.', 'I like maths.'], '« Good at » veut dire « doué en ». « Bad at » veut dire « nul en ».'),
      fill('Dire comment je vais à l’école', 'I go to school … foot.', ['on', 'by', 'with'], 'À pied se dit « on foot ». C’est le seul qui prend « on ».'),
      match(P, 'Relie chaque question à la réponse qui va avec elle.', [['What is your favourite subject?', 'It is art.'], ['How do you get to school?', 'By bike.'], ['Who is your favourite teacher?', 'Mrs Brown.']], '« What » demande une chose : la matière. « How » demande comment : à vélo. « Who » demande une personne : Mrs Brown.'),
      ask('Mr, Mrs, Ms, Miss', 'Ta professeure s’appelle « Mrs Brown ». Est-ce un homme ou une femme ?', ['une femme', 'un homme', 'un enfant'], '« Mrs » s’utilise pour une femme. Pour un homme, on dit « Mr ».'),
      order(P, 'How do you get to school?', '« How » commence la question. Ensuite viennent « do you », puis « get to school ».'),
    ],
  }),
];
