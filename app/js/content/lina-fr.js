// FRANÇAIS, 5e primaire (Lina) : une leçon par fiche de sa « Farde de synthèses » (I.1, I.2…).
// Les règles et le vocabulaire viennent des fiches de l'institutrice ; les phrases d'exercice sont originales.
// Les questions marquées extra: true viennent du programme de 5e primaire (Fédération Wallonie-Bruxelles),
// pas des fiches : elles portent l'étiquette « En plus » et sont mises de côté si Lina a du mal.
// À la fin, des leçons entières du programme de 5e (programme: true) pour les notions qui ne sont pas dans la farde.
// alt : la même notion demandée autrement, montrée quand une question ratée revient.
import { shuffle } from '../learn/generator.js';

/**
 * La bonne réponse est écrite en premier ; l'ordre est mélangé plus bas.
 * Un mauvais choix peut s'écrire [texte, pourquoi ce n'est pas lui] : l'explication est montrée si Lina le choisit.
 */
const ask = (notion, q, choices, why, o = {}) => {
  const c = choices.map(x => [x].flat()), nope = Object.fromEntries(c.slice(1).filter(x => x[1]).map(x => [x[0], x[1]]));
  return { type: 'qcm', notion, q, choices: c.map(x => x[0]), answer: c[0][0], why, ...(Object.keys(nope).length && { nope }), ...o };
};
const match = (notion, q, pairs, why, o = {}) => ({ type: 'match', notion, q, pairs, why, ...o });
const sort = (notion, q, bins, cards, why, o = {}) => ({ type: 'sort', notion, q, bins, cards, why, ...o });
const order = (notion, answer, why, o = {}) => ({ type: 'order', notion, q: `Remets les mots dans l’ordre pour former ${answer.endsWith('?') ? 'une question' : answer.endsWith('!') ? 'une phrase qui donne un ordre' : 'une phrase'}.`, answer, why, ...o });
const plus = it => ({ ...it, extra: true });

const itemId = it => [it.type, it.q.replace(/^Remets.*/, ''), it.answer ?? it.pairs?.map(p => p[0]) ?? it.cards.map(c => c[0])].join(' ').toLowerCase().replace(/[^\p{L}\d]+/gu, '-');
const mix = (it, seed) => it.choices ? { ...it, choices: shuffle(it.choices, seed) } : it;

function lesson(code, title, data, subject = 'fr') {
  return bookLesson(`l5-${subject}-${code.replace('.', '-')}`, subject, `Farde de synthèses, fiche ${code}`, title, data);
}
/** Une leçon toute faite (pour Lina ou pour Mehdi) : chaque question reçoit son identifiant, les choix sont mélangés. */
export function bookLesson(id, subject, book, title, { fiche, vocab = [], items }) {
  return { id, subject, mode: 'revision', book, title, fiche, vocab,
    items: items.map(it => { const id = itemId(it); return { id, ...mix(it, it.q), ...(it.alt && { alt: { id, notion: it.notion, extra: it.extra, ...mix(it.alt, it.alt.q) } }) }; }) };
}

const SUJ = 'Trouver le sujet', NAT = 'La nature du sujet', PLACE = 'La place du sujet';
const TYPE = 'Les types de phrases', STRUCT = 'La structure de la phrase';
const TOT = 'Question totale ou partielle', ECR = 'Écrire une question';
const ID = 'Carte d’identité du verbe', GR = 'Les trois groupes';
const PRES = 'Les terminaisons du présent', PART = 'Les verbes particuliers au présent', IRR = 'Les verbes irréguliers';
const IMP = 'L’impératif présent', TRAIT = 'Le trait d’union';
const PC = 'Le passé composé', AUX = 'Avoir ou être ?', ACC = 'L’accord du participe passé';
const CARD = 'Le déterminant cardinal';
const FEM = 'Le féminin des noms';
const PLU = 'Le pluriel des noms', VOC = 'Le vocabulaire de la fiche';
const SYN = 'Les synonymes', ANT = 'Les antonymes';
// Notions du programme de 5e primaire hors farde.
const CLASSE = 'Les classes de mots', CVERBE = 'Les compléments du verbe', CPH = 'Le complément de phrase', EXP = 'Épithète, attribut, complément du nom';
const IMPF = 'L’imparfait', FUT = 'Le futur simple', PPR = 'Le participe présent', GN = 'Les accords dans le groupe nominal', PPA = 'L’accord du participe passé';
const HOMO = 'Les homophones', MOTS = 'Familles, préfixes et sens des mots', PONCT = 'La ponctuation', GENRE = 'Les genres de textes';
export const PROG_BOOK = '⭐ Programme de 5e primaire (pas dans la farde)';
/** Leçon du programme de 5e primaire (FWB) qui n'est pas dans la farde : repérée, et retirable par le parent. */
const prog = (n, title, data) => ({ ...lesson(`P.${n}`, title, data), book: PROG_BOOK, programme: true });
/** Les mêmes outils pour les autres matières de 5e (mathématiques, sciences, histoire et géographie). */
export const progLesson = (subject, n, title, data) => ({ ...lesson(`P.${n}`, title, data, subject), book: PROG_BOOK, programme: true });
export { ask, match, sort, order };

export const LINA_FR = [
  lesson('I.1', 'Le groupe sujet', {
    fiche: [
      { title: 'Comment trouver le sujet ?', icon: '🔎', lines: ['Je cherche d’abord le verbe.', 'Je l’encadre avec « C’est… qui » ou « Ce sont… qui ».', 'Je peux aussi poser la question « Qui est-ce qui ? » ou « Qu’est-ce qui ? » + le verbe.'], ex: ['Le poney mange du foin.', 'C’est le poney qui mange du foin. Le sujet est « le poney ».'] },
      { title: 'Le sujet ne peut pas être supprimé', icon: '🚫', lines: ['Si j’enlève le sujet, la phrase n’a plus de sens.'], ex: ['Calinette dort au soleil.', 'Dort au soleil. Il manque quelqu’un : la phrase est incomplète.'] },
      { title: 'Le sujet a différentes natures', icon: '🧩', lines: ['Un pronom : il, elle, nous…', 'Un groupe nominal : les chevaux de l’écurie.', 'Un nom propre : Céleste.', 'Un infinitif ou un groupe infinitif : nager, monter à cheval.', 'Une proposition : qui veut partir.'] },
      { title: 'Où se place le sujet ?', icon: '↔️', lines: ['Il se place souvent devant le verbe.', 'Il peut aussi se trouver derrière le verbe.'], ex: ['Dans le pré galopent les juments.', 'Qui est-ce qui galope ? Les juments. Le sujet est derrière le verbe.'] },
    ],
    items: [
      ask(SUJ, 'Quel est le sujet dans la phrase « Mon frère prépare son sac. » ?', ['Mon frère', ['prépare', '« Prépare » est le verbe : c’est l’action, pas celui qui la fait.'], ['son sac', '« Son sac » est ce qu’on prépare : c’est un complément, pas le sujet.']], 'C’est mon frère qui prépare son sac. Le sujet est « mon frère ».',
        { alt: ask(SUJ, 'Dans « Les élèves rangent la classe. », qui est-ce qui range ?', ['Les élèves', ['la classe', 'On range la classe : c’est un complément, pas le sujet.'], ['rangent', '« Rangent » est le verbe : c’est l’action.']], 'Ce sont les élèves qui rangent la classe. Le sujet est « les élèves ».') }),
      ask(SUJ, 'Quel est le sujet dans la phrase « Au bout du chemin se trouve une vieille ferme. » ?', ['une vieille ferme', ['Au bout du chemin', '« Au bout du chemin » dit où. On peut le déplacer ou l’enlever : ce n’est pas le sujet.'], ['le chemin', '« Le chemin » fait partie de « au bout du chemin », qui dit où. Ce n’est pas lui qui se trouve là.']], 'Qu’est-ce qui se trouve au bout du chemin ? Une vieille ferme. Ici, le sujet est placé derrière le verbe.',
        { alt: ask(SUJ, 'Quel est le sujet dans la phrase « Sur la branche chantent deux merles. » ?', ['deux merles', ['la branche', '« La branche » fait partie de « sur la branche », qui dit où.'], ['Sur la branche', '« Sur la branche » dit où : on peut l’enlever. Ce n’est pas le sujet.']], 'Ce sont deux merles qui chantent. Le sujet est derrière le verbe « chantent ».') }),
      ask(SUJ, 'Quelle façon permet de trouver le sujet de « Lucie joue avec une pelote. » ?', ['C’est Lucie qui joue avec une pelote.', ['Lucie joue avec quoi ?', 'Cette question trouve le complément (« une pelote »), pas le sujet.'], ['Quand Lucie joue-t-elle ?', 'Cette question cherche un moment, pas le sujet.']], 'On encadre le sujet avec « C’est… qui ». La réponse est « Lucie ».'),
      sort(NAT, 'Range chaque phrase selon la nature de son sujet.', ['Pronom', 'Groupe nominal', 'Nom propre'], [['Elle aime les chevaux.', 0], ['Nous partons demain.', 0], ['Le vieux cheval boite.', 1], ['Les enfants du village chantent.', 1], ['Siggy saute la haie.', 2], ['Namur est une belle ville.', 2]],
        'Un pronom remplace un nom : elle, nous. Un groupe nominal est construit autour d’un nom : le vieux cheval. Un nom propre commence par une majuscule : Siggy, Namur.'),
      ask(NAT, 'Quelle est la nature du sujet dans « Monter à cheval demande de l’équilibre. » ?', ['Un groupe infinitif', ['Un nom propre', 'Un nom propre nomme une personne ou un lieu, comme Céleste. « Monter à cheval » est un verbe.'], ['Un pronom', 'Un pronom remplace un nom : il, elle, nous… « Monter à cheval » est un verbe à l’infinitif.']], 'Qu’est-ce qui demande de l’équilibre ? « Monter à cheval ». C’est un verbe à l’infinitif avec ses compléments : un groupe infinitif.',
        { alt: ask(NAT, 'Dans « Lire me détend. », quelle est la nature du sujet « Lire » ?', ['Un infinitif', ['Un groupe nominal', 'Un groupe nominal est construit autour d’un nom. « Lire » est un verbe.'], ['Un nom propre', '« Lire » a une majuscule seulement parce qu’il commence la phrase.']], '« Lire » est un verbe à l’infinitif. Ici, il est sujet de « détend ».') }),
      ask(NAT, 'Quelle est la nature du sujet dans « Qui veut gagner doit s’entraîner. » ?', ['Une proposition', ['Un pronom', '« Qui » est un pronom, mais le sujet entier est « qui veut gagner ». Il contient un verbe : c’est une proposition.'], ['Un groupe nominal', 'Au centre de « qui veut gagner », il n’y a pas de nom mais un verbe : « veut ».']], 'Qui est-ce qui doit s’entraîner ? « Qui veut gagner ». Ce sujet contient lui-même un verbe : c’est une proposition.'),
      ask(SUJ, 'Pourquoi « Isis » est-il le sujet dans « Isis galope. » ?', ['Sans « Isis », la phrase est incomplète.', ['Parce qu’il est à la fin.', '« Isis » est au début. Et la place ne suffit pas : on trouve le sujet avec « C’est… qui ».'], ['Parce qu’il est en gras.', 'Rien n’est en gras ici. On trouve le sujet avec « C’est… qui ».']], 'Le sujet ne peut pas être supprimé. « Galope. » tout seul n’a pas de sens.'),
      ask(PLACE, 'Dans quelle phrase le sujet est-il placé derrière le verbe ?', ['Dans l’écurie dorment les chevaux.', ['Les chevaux dorment dans l’écurie.', 'Ici, « les chevaux » est devant le verbe « dorment ».'], ['Ils dorment dans l’écurie.', '« Ils » est devant le verbe « dorment ».']], 'Qui est-ce qui dort ? Les chevaux. Dans la première phrase, « les chevaux » vient après « dorment ».'),
      order(SUJ, 'Le facteur apporte un colis.', 'Le sujet « le facteur » est devant le verbe « apporte ».'),
      plus(ask('Accorder le verbe avec le sujet', 'Quel verbe complète la phrase « Les chats de la voisine … sur le mur. » ?', ['dorment', ['dort', '« Dort » va avec un sujet singulier. Ici, il y a plusieurs chats.'], ['dormez', '« Dormez » va avec « vous ». Le sujet « les chats », c’est « ils ».']], 'Le sujet est « les chats de la voisine » : il y a plusieurs chats. Le verbe se termine par -ent.',
        { alt: ask('Accorder le verbe avec le sujet', 'Quel verbe complète la phrase « Au loin … les cloches. » ?', ['sonnent', ['sonne', '« Sonne » va avec une seule cloche. Ici, il y a « les cloches ».'], ['sonnes', '« Sonnes » va avec « tu ».']], 'Qu’est-ce qui sonne ? Les cloches : sujet pluriel placé derrière le verbe. Le verbe se termine par -ent.') })),
      plus(ask('Accorder le verbe avec le sujet', 'Quel verbe complète la phrase « Toi et moi … au manège. » ?', ['allons', ['vont', '« Vont » va avec « ils ». Mais « toi et moi », c’est « nous ».'], ['allez', '« Allez » va avec « vous », comme « toi et lui ». Ici, c’est « toi et moi ».']], '« Toi et moi », c’est comme « nous ». Le verbe se conjugue avec « nous » : allons.')),
      plus(ask('Le groupe sujet', 'Quel est le groupe sujet complet dans « La petite jument grise de mon cousin hennit. » ?', ['La petite jument grise de mon cousin', ['La petite jument', 'Il manque « grise de mon cousin » : le groupe sujet va jusqu’au verbe.'], ['mon cousin', 'Ce n’est pas le cousin qui hennit, c’est la jument.']], 'C’est la petite jument grise de mon cousin qui hennit. Tout ce groupe est le sujet ; le nom principal est « jument ».')),
    ],
  }),

  lesson('I.2', 'Les types de phrases', {
    fiche: [
      { title: 'Le type déclaratif ou assertif', icon: '💬', lines: ['Les faits sont énoncés simplement.', 'Il se termine par un point, ou par un point d’exclamation selon l’intention.', 'Structure : S + V + C.'], ex: ['Alma vit dans un grand pré.'] },
      { title: 'Le type impératif ou injonctif', icon: '👉', lines: ['C’est un ordre ou un souhait.', 'Il se termine par un point ou un point d’exclamation.', 'Structure : V + C. Il n’y a pas de sujet écrit.'], ex: ['Range ta chambre.', 'Ferme la porte !'] },
      { title: 'Le type interrogatif', icon: '❓', lines: ['Ce sont des questions.', 'Il se termine par un point d’interrogation.', 'Structures : S + V + C, V + S + C, mot interrogatif + V + S + C, mot interrogatif + S + V + C.'], ex: ['Tu viens ?', 'Viens-tu ?', 'Où vas-tu ?'] },
      { title: 'Et le type exclamatif ?', icon: '❗', lines: ['Certaines grammaires parlent de quatre types de phrases, avec le type exclamatif.', 'Il exprime un sentiment : joie, colère, surprise… Il se termine par un point d’exclamation.', 'D’autres grammaires n’en gardent que trois : déclaratif, impératif, interrogatif.'], ex: ['Quel beau cheval !'] },
    ],
    items: [
      sort(TYPE, 'Range chaque phrase dans le bon type.', ['Déclaratif', 'Impératif', 'Interrogatif'], [['Le chat dort sur le canapé.', 0], ['Nous partons en vacances.', 0], ['Mets ton manteau.', 1], ['Sortez vos cahiers !', 1], ['As-tu fini tes devoirs ?', 2], ['Où habite ta tante ?', 2]],
        'Le type déclaratif raconte un fait. Le type impératif donne un ordre, sans sujet écrit. Le type interrogatif pose une question et finit par « ? ».'),
      ask(TYPE, 'De quel type est la phrase « Brosse bien le poney avant de le seller. » ?', ['Impératif', ['Déclaratif', 'Une phrase déclarative a un sujet écrit et raconte un fait. Ici, il n’y a pas de sujet : c’est un ordre ou un conseil.'], ['Interrogatif', 'Il n’y a pas de point d’interrogation : ce n’est pas une question.']], 'C’est un ordre ou un conseil, sans sujet écrit : type impératif (ou injonctif).',
        { alt: ask(TYPE, 'De quel type est la phrase « Prenez votre temps. » ?', ['Impératif', ['Interrogatif', 'Il n’y a pas de point d’interrogation : ce n’est pas une question.'], ['Déclaratif', 'Une phrase déclarative a un sujet écrit et raconte un fait. Ici, il n’y a pas de sujet : c’est un ordre ou un conseil.']], 'On donne un conseil et il n’y a pas de sujet écrit : type impératif.') }),
      ask(TYPE, 'De quel type est la phrase « Ma sœur adore les crêpes. » ?', ['Déclaratif', ['Impératif', 'Il y a un sujet, « ma sœur », et personne ne donne d’ordre.'], ['Interrogatif', 'Ce n’est pas une question : la phrase finit par un point.']], 'Elle énonce simplement un fait : c’est le type déclaratif, aussi appelé assertif.'),
      ask(TYPE, 'Quel autre nom porte le type impératif ?', ['Injonctif', ['Assertif', '« Assertif » est l’autre nom du type déclaratif.'], ['Exclamatif', 'Le type exclamatif exprime un sentiment, pas un ordre.']], 'Sur la fiche : type impératif ou injonctif. « Assertif » est l’autre nom du type déclaratif.',
        { alt: ask(TYPE, 'Quel autre nom porte le type déclaratif ?', ['Assertif', ['Injonctif', '« Injonctif » est l’autre nom du type impératif.'], ['Interrogatif', 'Interrogatif, c’est le type des questions.']], 'Sur la fiche : type déclaratif ou assertif.') }),
      ask(STRUCT, 'Quelle est la structure de la phrase « Range tes jouets. » ?', ['V + C', ['S + V + C', 'Il n’y a pas de sujet écrit : rien avant « Range ».'], ['V + S + C', 'Il n’y a pas non plus de sujet après le verbe.']], '« Range » est le verbe, « tes jouets » le complément. Il n’y a pas de sujet : V + C, comme toutes les phrases impératives.'),
      ask(STRUCT, 'Quelle est la structure de la question « Viendras-tu au manège ? » ?', ['V + S + C', ['S + V + C', 'Le sujet « tu » vient après le verbe « viendras », pas avant.'], ['V + C', 'Il y a bien un sujet : « tu ».']], 'Le verbe « viendras » vient d’abord, puis le sujet « tu », puis le complément « au manège ».'),
      ask(TYPE, 'Quelle ponctuation termine toujours une phrase interrogative ?', ['Un point d’interrogation', ['Un point', 'Le point termine une phrase déclarative ou impérative.'], ['Un point d’exclamation', 'Le point d’exclamation montre un sentiment ou un ordre fort.']], 'Une question se termine toujours par un point d’interrogation.'),
      ask(TYPE, 'Que veut exprimer la phrase « Quelle magnifique jument ! » ?', ['Un sentiment', ['Un ordre', 'Il n’y a pas de verbe à l’impératif : on ne demande rien.'], ['Une question', 'Il n’y a pas de point d’interrogation.']], 'Elle exprime l’admiration. Dans certaines grammaires, on parle alors de type exclamatif.'),
      order(TYPE, 'Ferme la fenêtre de ta chambre !', 'La phrase commence par le verbe « Ferme » : c’est un ordre, sans sujet écrit.'),
      plus(match('La forme négative', 'Relie chaque phrase à sa forme négative.', [['Je mange.', 'Je ne mange pas.'], ['Il pleut encore.', 'Il ne pleut plus.'], ['Elle voit quelqu’un.', 'Elle ne voit personne.'], ['Tu entends quelque chose.', 'Tu n’entends rien.']],
        'À la forme négative, on entoure le verbe : ne… pas, ne… plus, ne… personne, ne… rien.')),
      plus(ask('La forme négative', 'Quelle phrase est correctement écrite à la forme négative ?', ['On n’a pas le temps.', ['On a pas le temps.', 'Il manque « n’ » : à l’écrit, la négation a toujours deux mots.'], ['On n’a le temps pas.', '« Pas » se place juste après le verbe : on n’a pas.']], 'À l’écrit, il faut toujours les deux mots : « n’ » et « pas ». Devant une voyelle, « ne » devient « n’ ».')),
      plus(ask(TYPE, 'Quelle phrase est de type impératif et de forme négative ?', ['Ne cours pas dans le couloir.', ['Tu ne cours pas.', 'Il y a un sujet, « tu » : la phrase est déclarative.'], ['Cours dans le couloir.', 'Elle est bien impérative, mais sans « ne… pas » : c’est la forme positive.']], 'Pas de sujet écrit : c’est impératif. « ne… pas » : c’est la forme négative.')),
    ],
  }),

  lesson('I.3', 'La phrase interrogative', {
    fiche: [
      { title: 'À quoi sert-elle ?', icon: '❓', lines: ['La phrase interrogative sert à poser directement une question.', 'Elle se termine par un point d’interrogation.', 'Il y a deux types : la question totale et la question partielle.'] },
      { title: 'La question totale', icon: '✅', lines: ['On y répond par « oui » ou « non ». On dit aussi question fermée.', 'On peut l’écrire de trois manières :', 'Avec un « ? » seulement : Tu aimes le chocolat ?', 'Avec « Est-ce que » : Est-ce que tu aimes le chocolat ?', 'Avec l’inversion verbe-sujet, plus jolie à l’écrit : Aimes-tu le chocolat ?'] },
      { title: 'La question partielle', icon: '🔍', lines: ['La réponse ne peut pas être « oui » ou « non ». On dit aussi question ouverte.', 'Elle commence par un mot interrogatif : quel, qui, que, pourquoi, comment, où, quand…', 'À l’écrit : mot interrogatif, puis inversion verbe-sujet, avec le trait d’union.'], ex: ['Pourquoi pleures-tu ?', 'Où se trouve la gare ?'] },
      { title: 'Quand j’écris une question, je n’oublie pas…', icon: '📝', lines: ['l’inversion,', 'le trait d’union,', 'le point d’interrogation.'], ex: ['Quand l’école a-t-elle ouvert ?', 'Le « t » entre deux traits d’union évite deux voyelles qui se touchent.'] },
    ],
    items: [
      sort(TOT, 'Range chaque question : on y répond par oui ou non, ou bien autrement ?', ['Totale (oui ou non)', 'Partielle (ouverte)'], [['Aimes-tu les pommes ?', 0], ['Est-ce que Lucie dort ?', 0], ['Tu viens demain ?', 0], ['Où as-tu mis mes clés ?', 1], ['Pourquoi ris-tu ?', 1], ['Quand part le train ?', 1]],
        'On répond par oui ou non à une question totale (fermée). Une question partielle (ouverte) commence par un mot interrogatif.'),
      ask(TOT, 'Quelle question est une question partielle ?', ['Comment s’appelle ton cheval ?', ['As-tu un cheval ?', 'On peut répondre « oui » ou « non » : c’est une question totale.'], ['Est-ce que ton cheval est gris ?', 'On répond « oui » ou « non » : c’est une question totale.']], 'On ne peut pas répondre « oui » ou « non » à « Comment s’appelle ton cheval ? ». Elle commence par le mot interrogatif « comment ».',
        { alt: ask(TOT, 'À quelle question peut-on répondre par « oui » ou « non » ?', ['Viens-tu au cinéma ?', ['Qui vient au cinéma ?', 'On répond par un nom, pas par oui ou non : question partielle.'], ['Quand viens-tu au cinéma ?', 'On répond par un moment : question partielle.']], '« Viens-tu au cinéma ? » est une question totale, aussi appelée question fermée.') }),
      ask(ECR, 'Quelle question utilise l’inversion verbe-sujet ?', ['Aimez-vous la neige ?', ['Vous aimez la neige ?', 'Le sujet reste devant le verbe : il y a seulement le point d’interrogation.'], ['Est-ce que vous aimez la neige ?', 'C’est la manière avec « Est-ce que », sans inversion.']], 'Le verbe « aimez » passe avant le sujet « vous », relié par un trait d’union. C’est la manière la plus jolie à l’écrit.'),
      ask(ECR, 'Quelle question est bien écrite ?', ['Quand le spectacle commence-t-il ?', ['Quand le spectacle commence-il ?', 'Il manque le « -t- » entre les deux voyelles.'], ['Quand le spectacle commence t’il ?', 'Pas d’apostrophe : on écrit « -t- » entre deux traits d’union.']], 'Entre deux voyelles, on ajoute un « t » entouré de deux traits d’union : commence-t-il.',
        { alt: ask(ECR, 'Quelle question est bien écrite ?', ['Où va-t-elle ?', ['Où va-elle ?', 'Il manque le « -t- » entre « va » et « elle ».'], ['Où va t’elle ?', 'Pas d’apostrophe : on écrit « -t- » entre deux traits d’union.']], '« va » finit par une voyelle et « elle » commence par une voyelle : on ajoute -t- avec deux traits d’union.') }),
      ask(ECR, 'Quel mot interrogatif complète la question « … habites-tu ? » ?', ['Où', ['Quel', '« Quel » s’emploie devant un nom : quel livre ?'], ['Que', '« Que » demande une chose : que fais-tu ?']], 'On demande un lieu : on utilise « où ».'),
      ask(ECR, 'Quel mot complète la question « … chaussures vais-je porter demain ? » ?', ['Quelles', ['Quels', '« Quels » est masculin. « Chaussures » est féminin.'], ['Quelle', '« Quelle » est singulier. Il y a plusieurs chaussures.']], '« Chaussures » est féminin pluriel : on écrit « quelles ».',
        { alt: ask(ECR, 'Quel mot complète la question « … livre lis-tu ? » ?', ['Quel', ['Quelle', '« Quelle » est féminin. « Livre » est masculin.'], ['Quels', '« Quels » est pluriel. Il y a un seul livre.']], '« Livre » est masculin singulier : on écrit « quel ».') }),
      match(ECR, 'Relie chaque mot interrogatif à ce qu’il demande.', [['Où ?', 'un lieu'], ['Quand ?', 'un moment'], ['Pourquoi ?', 'une raison'], ['Comment ?', 'une manière']], 'Où = lieu, quand = moment, pourquoi = raison, comment = manière.'),
      order(ECR, 'Pourquoi as-tu caché mon cahier ?', 'Le mot interrogatif d’abord, puis le verbe « as » et le sujet « tu » reliés par un trait d’union.'),
      ask(ECR, 'Quelle question transforme correctement « Le chat dort. » avec l’inversion ?', ['Le chat dort-il ?', ['Dort le chat ?', 'On garde le nom devant et on ajoute le pronom « il » après le verbe.'], ['Le chat dort-t-il ?', '« Dort » finit déjà par un « t » : pas besoin d’en ajouter.']], 'Quand le sujet est un nom, on le garde devant et on ajoute le pronom après le verbe : le chat dort-il ? Pas de -t- car « dort » finit par une consonne.'),
      plus(ask('Interrogation et pronoms', 'Quelle est la bonne question pour « Tu as vu Céleste. » ?', ['As-tu vu Céleste ?', ['As tu vu Céleste ?', 'Il manque le trait d’union entre « as » et « tu ».'], ['A-tu vu Céleste ?', 'Avec « tu », le verbe avoir s’écrit « as » : il garde son « s ».']], 'On inverse « tu as » en « as-tu », avec un trait d’union. Le verbe garde son « s ».')),
      plus(ask('Interrogation et pronoms', 'Quelle question demande une personne ?', ['Qui a sonné ?', ['Que dis-tu ?', '« Que » demande une chose.'], ['Combien coûte ce livre ?', '« Combien » demande une quantité ou un prix.']], '« Qui » demande une personne, « que » une chose, « combien » une quantité.')),
    ],
  }),

  lesson('II.1', 'Le verbe : carte d’identité', {
    fiche: [
      { title: 'Le verbe exprime une action ou un état', icon: '🏃', lines: ['Une action : tu fais du bruit.', 'Un état : tu deviendras ce que tu aimes.', 'Les verbes d’état : être, paraître, sembler, devenir, rester, se trouver, demeurer, avoir l’air.'] },
      { title: 'Le verbe est un mot variable', icon: '🔄', lines: ['Il se conjugue à un temps, un mode et une personne.', 'Il s’accorde en nombre et en personne avec le sujet.'], ex: ['Elle envahit. Elles envahissent.'] },
      { title: 'Il se conjugue à un temps simple ou composé', icon: '⏱️', lines: ['Temps simple : un seul mot (la sorcière envahit l’écran).', 'Temps composé : un auxiliaire + un participe passé (elle avait envahi l’écran).'] },
      { title: 'Le verbe peut être…', icon: '🪪', lines: ['transitif : il a un complément (CD ou CI) ;', 'intransitif : il n’a pas de complément (le gnome grogne) ;', 'copule ou d’état : il semble effrayé ;', 'pronominal : il s’accroupit ;', 'impersonnel : il faut partir ;', 'auxiliaire : être et avoir (j’ai perdu, je suis parti).'] },
    ],
    items: [
      sort(ID, 'Ce verbe exprime-t-il une action ou un état ?', ['Action', 'État'], [['Lina court vers le pré.', 0], ['Le cheval saute.', 0], ['Nous écrivons une lettre.', 0], ['Le ciel paraît gris.', 1], ['Tu sembles fatiguée.', 1], ['Elle reste calme.', 1]],
        'Paraître, sembler, rester sont des verbes d’état : ils disent comment est le sujet. Courir, sauter, écrire sont des actions.'),
      ask(ID, 'Dans quelle liste les trois mots sont-ils des verbes d’état ?', ['être, sembler, devenir', ['courir, sembler, rester', '« Courir » est une action.'], ['paraître, manger, être', '« Manger » est une action.']], 'Les verbes d’état de la fiche : être, paraître, sembler, devenir, rester, se trouver, demeurer, avoir l’air.',
        { alt: ask(ID, 'Quel verbe est un verbe d’état ?', ['demeurer', ['galoper', 'Galoper est une action.'], ['dessiner', 'Dessiner est une action.']], '« Demeurer » fait partie des verbes d’état, comme être, sembler ou rester.') }),
      ask(ID, 'Dans « Elles envahissent la cour. », avec quoi s’accorde le verbe ?', ['Avec le sujet « Elles »', ['Avec « la cour »', '« La cour » est un complément : le verbe ne s’accorde pas avec lui.'], ['Avec rien, il est invariable', 'Le verbe varie : elle envahit, elles envahissent.']], 'Le verbe est un mot variable : il s’accorde en nombre et en personne avec son sujet.'),
      ask(ID, 'Quelle phrase contient un verbe conjugué à un temps composé ?', ['Elle avait fini son dessin.', ['Elle finit son dessin.', 'Le verbe a un seul mot : c’est un temps simple, le présent.'], ['Elle finira son dessin.', 'Le verbe a un seul mot : c’est un temps simple, le futur.']], 'Un temps composé a deux mots : l’auxiliaire « avait » + le participe passé « fini ».',
        { alt: ask(ID, 'Comment est construit un temps composé ?', ['Un auxiliaire + un participe passé', ['Un seul mot', 'Un seul mot, c’est un temps simple.'], ['Un verbe + un adjectif', 'Le deuxième mot est un participe passé, pas un adjectif.']], 'Exemple : « elle avait envahi » = auxiliaire « avait » + participe passé « envahi ».') }),
      match(ID, 'Relie chaque phrase à la sorte de verbe qu’elle contient.', [['Il faut partir.', 'impersonnel'], ['Il s’accroupit.', 'pronominal'], ['Le gnome grogne.', 'intransitif'], ['Elle mange une pomme.', 'transitif']],
        '« Il faut » : impersonnel. « S’accroupir » : pronominal (avec « se »). « Grogner » sans complément : intransitif. « Manger une pomme » a un CD : transitif.'),
      ask(ID, 'Pourquoi le verbe « grogne » est-il intransitif dans « Le chien grogne. » ?', ['Il n’a pas de complément.', ['Il a un complément direct.', 'Il n’y a rien après « grogne ».'], ['Il est conjugué avec « être ».', '« Grogne » est au présent, sans auxiliaire.']], 'Un verbe intransitif s’emploie sans complément (CD ou CI).'),
      ask(ID, 'Quels sont les deux verbes auxiliaires ?', ['être et avoir', ['aller et venir', 'Aller et venir sont des verbes de mouvement, pas des auxiliaires.'], ['faire et dire', 'Faire et dire ne servent pas à former les temps composés.']], 'Être et avoir servent à former les temps composés : j’ai perdu, je suis parti.'),
      ask(ID, 'Dans « Il semble effrayé. », quelle sorte de verbe est « semble » ?', ['Un verbe copule (d’état)', ['Un verbe pronominal', 'Un verbe pronominal se conjugue avec « se » : se lever. Ici, il n’y en a pas.'], ['Un verbe impersonnel', 'Ici, « il » désigne quelqu’un. Un verbe impersonnel : il faut, il pleut.']], '« Sembler » relie le sujet à un mot qui le décrit : c’est un verbe copule, aussi appelé verbe d’état.'),
      plus(ask('L’infinitif', 'Quel est l’infinitif de « nous prenions » ?', ['prendre', ['prenir', 'Ce verbe n’existe pas : on dit « il faut prendre ».'], ['prener', 'Ce verbe n’existe pas : on dit « il faut prendre ».']], 'L’infinitif est le nom du verbe : on dit « il faut prendre ». Le verbe « prendre » appartient au 3e groupe.',
        { alt: ask('L’infinitif', 'Quel est l’infinitif de « vous saviez » ?', ['savoir', ['saver', 'Ce verbe n’existe pas : on dit « il faut savoir ».'], ['savir', 'Ce verbe n’existe pas : on dit « il faut savoir ».']], 'On dit « il faut savoir ». L’infinitif est « savoir ».') })),
      plus(ask('Le verbe dans la phrase', 'Combien de verbes conjugués compte la phrase « Le chat miaule, saute et disparaît. » ?', ['Trois', ['Deux', 'Compte bien : miaule, saute, disparaît.'], ['Un', 'Il y a trois actions : miaule, saute, disparaît.']], 'Miaule, saute, disparaît : trois verbes conjugués avec le même sujet « le chat ».')),
    ],
  }),

  lesson('II.2', 'L’indicatif présent', {
    fiche: [
      { title: 'Les trois groupes', icon: '🗂️', lines: ['1er groupe : les verbes en « -er », sauf « aller ». Exemples : aimer, sauter, s’appeler.', '2e groupe : les verbes en « -ir » dont le participe présent se termine en « -issant ». Exemples : rougir (en rougissant), fleurir.', '3e groupe : tous les autres verbes. Les verbes en « -ir » avec « -ant » (courir, en courant), en « -oir » (vouloir, devoir), en « -re » (dire, écrire), et « aller ».', 'Remarque : selon les grammaires, « être » et « avoir » sont à part, ou classés dans le 3e groupe.'] },
      { title: '1er groupe : chanter', icon: '1️⃣', table: [['je', 'chant|e'], ['tu', 'chant|es'], ['il, elle, on', 'chant|e'], ['nous', 'chant|ons'], ['vous', 'chant|ez'], ['ils, elles', 'chant|ent']] },
      { title: '2e groupe : finir', icon: '2️⃣', table: [['je', 'fin|is'], ['tu', 'fin|is'], ['il, elle, on', 'fin|it'], ['nous', 'fin|issons'], ['vous', 'fin|issez'], ['ils, elles', 'fin|issent']] },
      { title: '3e groupe', icon: '3️⃣', lines: ['Je : -s, -x ou -e. Tu : -s, -x ou -es. Il : -d, -t ou -e.', 'Nous : -ons. Vous : -ez. Ils : -ent.'], ex: ['je prends, tu peux, il prend, elle met, il ouvre'] },
      { title: 'Quelques remarques', icon: '⚠️', lines: ['-cer : « ç » devant « a » et « o » : nous commençons.', '-ger : « e » après le « g » devant « a » et « o » : nous mangeons.', 'appeler, jeter : on double le « l » ou le « t » devant un « e » muet : j’appelle, tu jettes.', '-yer : le « y » devient « i » devant un « e » muet : j’essuie. Les verbes en -ayer acceptent les deux : il paye ou il paie.', '-é.er et -e.er : le « é » ou le « e » devient « è » : il lèche, je sème.'] },
    ],
    items: [
      sort(GR, 'Range chaque verbe dans son groupe.', ['1er groupe', '2e groupe', '3e groupe'], [['sauter', 0], ['s’appeler', 0], ['rougir', 1], ['fleurir', 1], ['courir', 2], ['aller', 2], ['devoir', 2]],
        'Rougir → en rougissant : 2e groupe. Courir → en courant : 3e groupe. « Aller » finit par -er mais appartient au 3e groupe.'),
      ask(GR, 'À quel groupe appartient le verbe « aller » ?', ['3e groupe', ['1er groupe', '« Aller » finit par -er, mais c’est l’exception : il est du 3e groupe.'], ['2e groupe', 'Le 2e groupe, ce sont les verbes en -ir avec -issant.']], 'C’est l’exception de la fiche : les verbes en « -er » sont du 1er groupe, sauf « aller ».'),
      ask(GR, 'Pourquoi « partir » est-il du 3e groupe ?', ['On dit « en partant » et pas « en partissant ».', ['Parce qu’il finit par -ir.', 'Finir par -ir ne suffit pas : « finir » est du 2e groupe.'], ['Parce qu’il est court.', 'La longueur du verbe ne compte pas.']], 'Un verbe en -ir est du 2e groupe seulement si son participe présent se termine par -issant.',
        { alt: ask(GR, 'Quel verbe en -ir appartient au 2e groupe ?', ['choisir', ['venir', 'On dit « en venant » : 3e groupe.'], ['sortir', 'On dit « en sortant » : 3e groupe.']], 'On dit « en choisissant » : 2e groupe. « En venant », « en sortant » : 3e groupe.') }),
      ask(PRES, 'Quelle forme complète la phrase « Nous … la vaisselle. » (finir) ?', ['finissons', ['finons', 'Au 2e groupe, on ajoute -iss- avec « nous ».'], ['finissez', '-issez va avec « vous ».']], 'Au 2e groupe, avec « nous » : -issons.'),
      ask(PRES, 'Quelle forme complète la phrase « Tu … du piano. » (jouer) ?', ['joues', ['joue', '« Joue » va avec je ou il. Avec tu, il faut un -s.'], ['jouent', '-ent va avec ils ou elles.']], '1er groupe, avec « tu » : -es.'),
      ask(PART, 'Comment écrit-on « commencer » avec « nous » ?', ['nous commençons', ['nous commencons', 'Sans cédille, on lirait « commenkons ».'], ['nous commenceons', 'Le « e » sert aux verbes en -ger, pas en -cer.']], 'Les verbes en -cer prennent un « ç » devant « a » et « o » pour garder le son [s].',
        { alt: ask(PART, 'Comment écrit-on « placer » avec « nous » ?', ['nous plaçons', ['nous placons', 'Sans cédille, on lirait « plakons ».'], ['nous placeons', 'Pour -cer, on met une cédille, pas un « e ».']], 'Devant « o », le « c » prend une cédille : nous plaçons.') }),
      ask(PART, 'Comment écrit-on « nager » avec « nous » ?', ['nous nageons', ['nous nagons', 'Sans le « e », on lirait un « g » dur : « nagons ».'], ['nous najons', 'Le verbe s’écrit avec un « g » : nager.']], 'Les verbes en -ger gardent un « e » après le « g » devant « a » et « o », pour garder le son [j].'),
      ask(PART, 'Quelle forme est correcte ?', ['j’appelle', ['j’appele', 'Il faut doubler le « l » devant le « e » muet.'], ['j’apèle', '« Appeler » ne prend pas d’accent : on double le « l ».']], '« Appeler » double le « l » devant une syllabe avec un « e » muet : j’appelle.',
        { alt: ask(PART, 'Quelle forme est correcte ?', ['tu jettes', ['tu jetes', 'Il faut doubler le « t ».'], ['tu jètes', '« Jeter » ne prend pas d’accent : on double le « t ».']], '« Jeter » double le « t » devant un « e » muet : tu jettes.') }),
      ask(PART, 'Quelle forme est correcte pour « essuyer » avec « ils » ?', ['ils essuient', ['ils essuyent', 'Devant le « e » muet, le « y » devient « i ».'], ['ils essuyient', 'On ne garde pas le « y » : il devient « i ».']], 'Le « y » devient « i » devant un « e » muet : ils essuient.'),
      ask(PART, 'Quelle forme est correcte pour « semer » avec « je » ?', ['je sème', ['je seme', 'Il manque l’accent grave.'], ['je séme', 'C’est un accent grave, pas aigu.']], 'Les verbes en e.er changent le « e » en « è » : je sème, tu sèmes.'),
      ask(IRR, 'Quelle forme complète la phrase « Vous … vos devoirs. » (faire) ?', ['faites', ['faisez', 'Ce mot n’existe pas : « faire » est irrégulier.'], ['faisiez', '« Faisiez » est l’imparfait.']], '« Faire » est irrégulier : vous faites.',
        { alt: ask(IRR, 'Quelle forme complète la phrase « Vous … la vérité. » (dire) ?', ['dites', ['disez', 'Ce mot n’existe pas : « dire » est irrégulier.'], ['disiez', '« Disiez » est l’imparfait.']], '« Dire » est irrégulier : vous dites.') }),
      match(IRR, 'Relie chaque sujet à la bonne forme du verbe « pouvoir ».', [['je', 'peux'], ['il', 'peut'], ['nous', 'pouvons'], ['ils', 'peuvent']], 'Pouvoir : je peux, tu peux, il peut, nous pouvons, vous pouvez, ils peuvent.'),
      ask(IRR, 'Quelle forme complète la phrase « Ils … rentrer à la maison. » (devoir) ?', ['doivent', ['devent', 'Le radical change : ils doivent.'], ['doient', 'Il manque le « v » : ils doivent.']], 'Devoir : je dois, tu dois, il doit, nous devons, vous devez, ils doivent.'),
      plus(ask(IRR, 'Quelle forme complète la phrase « Mes cousins … en vacances. » (aller) ?', ['vont', ['allent', 'Ce mot n’existe pas : « aller » est très irrégulier.'], ['vas', '« Vas » va avec « tu ».']], '« Aller » est très irrégulier : je vais, tu vas, il va, nous allons, vous allez, ils vont.')),
      plus(ask(IRR, 'Quelle forme complète la phrase « Je … un dessin. » (peindre) ?', ['peins', ['peind', 'Avec « je », il faut un -s, et le « d » disparaît.'], ['peinds', 'Le « d » disparaît au singulier.']], 'Les verbes en -indre perdent le « d » au singulier : je peins, tu peins, il peint.')),
    ],
  }),

  lesson('II.3', 'L’impératif présent', {
    fiche: [
      { title: 'À quoi sert l’impératif ?', icon: '👉', lines: ['Le mode impératif exprime un ordre, un conseil, un souhait ou une prière.', 'On l’utilise dans les phrases impératives.', 'Il se conjugue à trois personnes seulement, et sans sujet (en général).'], ex: ['Viens me rejoindre !', 'Soyez prudents !'] },
      { title: 'Les terminaisons', icon: '🧩', lines: ['2e personne du singulier : -e (1er groupe) ou -s.', '1re personne du pluriel : -ons.', '2e personne du pluriel : -ez (ou -tes).', '1er groupe : range, rangeons, rangez.', '2e groupe : finis, finissons, finissez.', '3e groupe : recouvre, recouvrons, recouvrez ; fais, faisons, faites.'] },
      { title: 'Le trait d’union', icon: '➖', lines: ['Les verbes pronominaux prennent un trait d’union entre le verbe et le pronom : lève-toi.', 'Souvent, un trait d’union relie le verbe au pronom qui le suit. Pour savoir s’il en faut un, je reviens à la phrase déclarative :', 'le pronom est devant le verbe → trait d’union ;', 'le pronom est derrière le verbe → pas de trait d’union.', 'À la forme négative, le trait d’union disparaît : ne lui demande pas.'], ex: ['Tu lui demandes de m’appeler. → Demande-lui de m’appeler.', 'Vous venez le chercher. → Venez le chercher.'] },
      { title: 'Le « s » devant « en » et « y »', icon: '🔤', lines: ['Quand la terminaison est « e » ou « a » et que le verbe est suivi de « en » ou « y », on ajoute un « s ».'], ex: ['Mange de la tarte. → Manges-en.', 'Va à la piscine. → Vas-y.'] },
      { title: 'Verbes particuliers', icon: '⭐', lines: ['Être : sois, soyons, soyez.', 'Avoir : aie, ayons, ayez.', 'Dire : dis, disons, dites.', 'Faire : fais, faisons, faites.', 'Aller : va, allons, allez.', 'Savoir : sache, sachons, sachez.', 'Vouloir : veuille, voulons, veuillez.'] },
    ],
    items: [
      ask(IMP, 'Combien de personnes a l’impératif présent ?', ['Trois', ['Six', 'Six personnes, c’est l’indicatif présent. L’impératif n’a ni je, ni il, ni ils.'], ['Une', 'Il y en a trois : range, rangeons, rangez.']], 'Seulement trois : 2e du singulier (range), 1re du pluriel (rangeons), 2e du pluriel (rangez).'),
      ask(IMP, 'Quelle forme est à l’impératif ?', ['Range ta chambre.', ['Tu ranges ta chambre.', 'Il y a un sujet, « tu » : c’est l’indicatif présent.'], ['Ranger ta chambre.', '« Ranger » est l’infinitif : il n’est pas conjugué.']], 'À l’impératif, il n’y a pas de sujet écrit, et au 1er groupe, la 2e personne du singulier finit par -e.',
        { alt: ask(IMP, 'Quelle phrase contient un verbe à l’impératif ?', ['Finissons ce puzzle.', ['Nous finissons ce puzzle.', 'Il y a un sujet, « nous » : c’est l’indicatif présent.'], ['Finir ce puzzle.', '« Finir » est l’infinitif.']], '« Finissons » est sans sujet : c’est l’impératif, 1re personne du pluriel.') }),
      ask(IMP, 'Quelle forme complète l’ordre « … ton cheval avant la balade ! » (brosser) ?', ['Brosse', ['Brosses', 'Au 1er groupe, l’impératif ne prend pas de « s » : brosse.'], ['Brossez-tu', 'L’impératif n’a pas de sujet, et « brossez » va avec vous.']], '1er groupe, 2e personne du singulier : -e, sans « s ».'),
      ask(IMP, 'Quelle forme complète le conseil « … vos devoirs avant de jouer. » (faire) ?', ['Faites', ['Faisez', 'Ce mot n’existe pas : on dit « faites ».'], ['Faisons-vous', 'L’impératif n’a pas de sujet, et « faisons » va avec nous.']], 'Faire à l’impératif : fais, faisons, faites.'),
      match(IMP, 'Relie chaque verbe à sa forme de l’impératif (2e personne du singulier).', [['être', 'sois'], ['avoir', 'aie'], ['savoir', 'sache'], ['aller', 'va']], 'Ces verbes ont une conjugaison particulière à l’impératif : sois, aie, sache, va.'),
      ask(TRAIT, 'Quelle forme est bien écrite ?', ['Lève-toi !', ['Lève toi !', 'Il manque le trait d’union.'], ['Lèves-toi !', '1er groupe : pas de « s » à l’impératif.']], '« Se lever » est pronominal : trait d’union entre le verbe et le pronom. 1er groupe : pas de « s ».'),
      ask(TRAIT, 'Quelle phrase est bien écrite ?', ['Venez le chercher tantôt.', ['Venez-le chercher tantôt.', 'En déclaratif : « vous venez le chercher ». « Le » est derrière « venez » : pas de trait d’union.'], ['Venez-le-chercher tantôt.', 'On ne relie jamais l’infinitif « chercher » par un trait d’union.']], 'Phrase déclarative : « vous venez le chercher ». Le pronom « le » est derrière le verbe « venez » : pas de trait d’union.',
        { alt: ask(TRAIT, 'Quelle phrase est bien écrite ?', ['Demande-lui de venir.', ['Demande lui de venir.', 'Il manque le trait d’union : « tu lui demandes », le pronom était devant le verbe.'], ['Demandes-lui de venir.', 'Pas de « s » au 1er groupe : demande-lui.']], 'Phrase déclarative : « tu lui demandes ». Le pronom est devant le verbe : on met un trait d’union.') }),
      ask(TRAIT, 'Que devient « Demande-lui de m’appeler. » à la forme négative ?', ['Ne lui demande pas de m’appeler.', ['Ne demande-lui pas de m’appeler.', 'À la forme négative, le pronom repasse devant le verbe.'], ['Demande-lui ne pas de m’appeler.', '« Ne… pas » entoure le verbe.']], 'À la forme négative, le pronom repasse devant le verbe et le trait d’union disparaît.'),
      ask(TRAIT, 'Quelle forme est correcte ?', ['Vas-y !', ['Va-y !', 'Devant « y », on ajoute un « s » : vas-y.'], ['Vas y !', 'Il manque le trait d’union.']], 'Devant « y », on ajoute un « s » à « va » pour faciliter la prononciation, avec un trait d’union.',
        { alt: ask(TRAIT, 'Quelle forme est correcte pour dire de manger des fraises ?', ['Manges-en !', ['Mange-en !', 'Devant « en », on ajoute un « s » : manges-en.'], ['Manges en !', 'Il manque le trait d’union.']], 'Terminaison « e » suivie de « en » : on ajoute un « s » : manges-en.') }),
      order(IMP, 'Rangeons nos affaires avant de partir.', 'L’impératif commence directement par le verbe, sans sujet : « Rangeons ».'),
      plus(ask(IMP, 'Quelle forme complète « … patients, s’il vous plaît. » (être) ?', ['Soyez', ['Êtes', '« Êtes » est l’indicatif présent : vous êtes.'], ['Soyiez', 'Jamais de « i » après le « y » : soyez.']], '« Être » à l’impératif : sois, soyons, soyez. Il n’y a jamais de « i » après le « y ».')),
      plus(ask(IMP, 'Quelle phrase de type impératif exprime une prière, une demande polie ?', ['Veuillez fermer la porte.', ['Ferme cette porte tout de suite !', 'C’est un ordre ferme, pas une demande polie.'], ['Tu fermes la porte.', 'C’est une phrase déclarative.']], '« Veuillez » (du verbe vouloir) sert à demander poliment.')),
    ],
  }),

  lesson('II.4', 'L’indicatif passé composé', {
    fiche: [
      { title: 'Passé composé', icon: '⏪', lines: ['C’est un temps du passé.', 'C’est un temps composé : deux mots.', 'Il indique qu’un fait est achevé au moment où l’on parle.'] },
      { title: 'Comment le former ?', icon: '🧱', lines: ['Auxiliaire AVOIR au présent + participe passé : Nathalie a fini ses devoirs.', 'Auxiliaire ÊTRE au présent + participe passé : Justine est passée nous dire bonjour.'] },
      { title: 'La dernière lettre du participe passé', icon: '🔚', lines: ['Pour trouver la dernière lettre, je mets le participe au féminin.'], ex: ['j’ai compris (féminin : comprise)', 'tu as offert (féminin : offerte)'] },
      { title: 'L’accord avec être', icon: '🔗', lines: ['Avec l’auxiliaire ÊTRE, le participe passé s’accorde avec le sujet.'], ex: ['Les filles sont parties. Elle est rentrée.'] },
      { title: 'La maison d’être', icon: '🏠', lines: ['Ces verbes utilisent l’auxiliaire être : naître, mourir, monter, descendre, rester, tomber, entrer, sortir, partir, arriver, venir, aller, retourner, rentrer, revenir.'] },
    ],
    items: [
      ask(PC, 'Quelle phrase est au passé composé ?', ['Nous avons gagné le match.', ['Nous gagnons le match.', 'Le verbe a un seul mot : c’est le présent.'], ['Nous gagnerons le match.', 'Le verbe a un seul mot : c’est le futur.']], 'Le passé composé = auxiliaire au présent (avons) + participe passé (gagné).',
        { alt: ask(PC, 'Combien de mots faut-il pour conjuguer un verbe au passé composé ?', ['Deux : un auxiliaire et un participe passé', ['Un seul', 'Un seul mot, c’est un temps simple.'], ['Trois', 'Il en faut deux : elle a chanté.']], 'C’est un temps composé : elle a chanté, ils sont venus.') }),
      sort(AUX, 'Ce verbe se conjugue-t-il avec avoir ou avec être au passé composé ?', ['Avoir', 'Être'], [['manger', 0], ['finir', 0], ['prendre', 0], ['tomber', 1], ['arriver', 1], ['naître', 1], ['rester', 1]],
        'Tomber, arriver, naître et rester habitent dans la maison d’être. Les autres verbes de la liste se conjuguent avec avoir.'),
      ask(AUX, 'Quelle forme complète la phrase « Hier, Céleste … tombée dans la boue. » ?', ['est', ['a', '« Tomber » est dans la maison d’être : on n’utilise pas avoir.'], ['ont', '« Ont » est le verbe avoir, au pluriel.']], '« Tomber » est dans la maison d’être : elle est tombée.'),
      ask(AUX, 'Quelle forme complète la phrase « Les enfants … mangé leur goûter. » ?', ['ont', ['sont', '« Manger » ne fait pas partie de la maison d’être.'], ['est', '« Manger » se conjugue avec avoir, et le sujet est pluriel.']], '« Manger » se conjugue avec avoir : ils ont mangé.'),
      ask(ACC, 'Quelle forme est correcte ?', ['Les filles sont parties.', ['Les filles sont parti.', 'Avec être, il faut accorder : féminin pluriel, -ies.'], ['Les filles sont partis.', 'Il manque le « e » du féminin.']], 'Avec être, le participe s’accorde avec le sujet. « Les filles » : féminin pluriel, donc -ies.',
        { alt: ask(ACC, 'Quelle forme complète la phrase « Ma tante est … hier soir. » ?', ['arrivée', ['arrivé', 'Il manque le « e » : « ma tante » est féminin.'], ['arrivés', '« -és » est masculin pluriel. Il y a une seule tante.']], 'Avec être, accord avec le sujet « ma tante » : féminin singulier, on ajoute -e.') }),
      ask(ACC, 'Quelle forme est correcte ?', ['Mes frères sont venus.', ['Mes frères sont venu.', 'Il manque le « s » du pluriel.'], ['Mes frères sont venues.', '« -ues » est féminin. « Mes frères » est masculin.']], '« Mes frères » : masculin pluriel. Avec être, on ajoute -s : venus.'),
      ask(PC, 'Quelle est la dernière lettre du participe passé dans « J’ai pri… mon sac » ?', ['s (prise)', ['t (prite)', 'On ne dit pas « prite » : au féminin, c’est « prise ».'], ['rien', 'Au féminin, on dit « prise » : il y a donc une lettre muette, le « s ».']], 'Je mets au féminin : « prise ». On entend le « s », donc on écrit « pris ».',
        { alt: ask(PC, 'Comment écrit-on le participe passé dans « Il a écri… une lettre » ?', ['écrit', ['écris', 'Au féminin, on dit « écrite » : on entend [t], pas [z].'], ['écri', 'Il manque la lettre muette : écrite → écrit.']], 'Au féminin, on dit « écrite » : on entend le « t », donc « écrit ».') }),
      ask(PC, 'Comment écrit-on le participe passé dans « Tu as fini… ton puzzle » ?', ['fini', ['finit', '« Finit » est le verbe au présent : il finit. Le participe passé est « fini ».'], ['finis', 'Au féminin, on dit « finie » : pas de consonne à ajouter.']], 'Au féminin : « finie ». On n’entend aucune consonne : le participe passé est « fini ».'),
      match(AUX, 'Relie chaque verbe de la maison d’être à son contraire.', [['monter', 'descendre'], ['entrer', 'sortir'], ['naître', 'mourir'], ['arriver', 'partir']], 'Dans la maison d’être, beaucoup de verbes vont par paires de contraires : on les retient mieux ainsi.'),
      ask(PC, 'Que signifie le passé composé dans « Nathalie a fini ses devoirs. » ?', ['L’action est terminée.', ['L’action va commencer.', 'Pour ce qui va arriver, on utilise le futur.'], ['L’action dure encore.', 'Une action qui dure se dit au présent.']], 'Le passé composé indique que le fait est achevé au moment où l’on parle.'),
      plus(ask(AUX, 'Quelle phrase est correcte ?', ['Il a monté les valises.', ['Il est monté les valises.', 'Quand « monter » a un complément direct, on prend avoir.'], ['Il a monter les valises.', 'Après « a », il faut le participe passé « monté », pas l’infinitif.']], 'Avec un complément direct (« les valises »), « monter » se conjugue avec avoir. Sans complément : il est monté au grenier.')),
      plus(ask(PC, 'Quel est le participe passé de « voir » ?', ['vu', ['voit', '« Voit » est le présent : il voit.'], ['voyé', 'Ce mot n’existe pas.']], 'J’ai vu, tu as vu… Le participe passé de « voir » est « vu ».',
        { alt: ask(PC, 'Quel est le participe passé de « mettre » ?', ['mis', ['metté', 'Ce mot n’existe pas.'], ['mit', 'Au féminin, on dit « mise » : on entend [z], donc « s ».']], 'J’ai mis. Au féminin : « mise ». On entend le « s », donc « mis ».') })),
    ],
  }),

  lesson('III.1', 'L’accord du déterminant cardinal', {
    fiche: [
      { title: 'À quoi sert-il ?', icon: '🔢', lines: ['Le déterminant cardinal indique le nombre précis d’êtres ou d’objets désignés par le nom.', 'Les déterminants cardinaux sont invariables, sauf quelques-uns.'] },
      { title: 'Les exceptions', icon: '⚠️', lines: ['UN / UNE prend la marque du féminin : un biscuit, une babelutte.', 'VINGT et CENT prennent un « s » quand ils sont multipliés et non suivis (= à la fin) : quatre-vingts pages, cinq-cents kilomètres.', 'MILLION et MILLIARD sont des noms : ils varient. Soixante-sept millions, vingt-trois milliards.'] },
      { title: 'Les nombres composés', icon: '🔗', lines: ['Devant « un », on coordonne avec le mot « et », sauf pour 81 : quarante-et-un, mais quatre-vingt-un.', 'On place un trait d’union entre tous les chiffres, sauf avant et après « million » et « milliard ».'], ex: ['trois-cent-quatre millions cinq-cent-dix-mille-quatre-vingt-trois'] },
    ],
    items: [
      ask(CARD, 'Quelle forme est correcte ?', ['quatre-vingts pages', ['quatre-vingt pages', '« Vingt » est multiplié et à la fin : il faut un « s ».'], ['quatres-vingts pages', '« Quatre » ne prend jamais de « s ».']], '« Vingt » est multiplié (quatre × vingt) et il est à la fin : il prend un « s ».',
        { alt: ask(CARD, 'Quelle forme est correcte ?', ['trois-cents élèves', ['trois-cent élèves', '« Cent » est multiplié et à la fin : il faut un « s ».'], ['troiscents élèves', 'Il manque le trait d’union.']], '« Cent » est multiplié (trois × cent) et il n’est suivi d’aucun autre nombre : il prend un « s ».') }),
      ask(CARD, 'Quelle forme est correcte ?', ['quatre-vingt-deux pages', ['quatre-vingts-deux pages', '« Vingt » est suivi de « deux » : pas de « s ».'], ['quatre-vingts deux pages', 'Pas de « s », et il manque le trait d’union.']], '« Vingt » est suivi de « deux » : il n’est pas à la fin, donc pas de « s ».'),
      ask(CARD, 'Quelle forme est correcte ?', ['deux-cent-cinq euros', ['deux-cents-cinq euros', '« Cent » est suivi de « cinq » : pas de « s ».'], ['deux cents cinq euros', 'Pas de « s », et il faut des traits d’union.']], '« Cent » est suivi de « cinq » : pas de « s ». Et un trait d’union relie tous les chiffres.'),
      ask(CARD, 'Quelle forme est correcte ?', ['cent euros', ['cents euros', '« Cent » n’est pas multiplié : pas de « s ».'], ['un-cents euros', 'On dit simplement « cent ».']], '« Cent » tout seul n’est pas multiplié : pas de « s ».'),
      ask(CARD, 'Quelle forme est correcte ?', ['trente-et-un jours', ['trente-un jours', 'Devant « un », on ajoute « et ».'], ['trente-et-une jours', '« Jour » est masculin : « un ».']], 'Devant « un », on ajoute « et » : trente-et-un. « Jours » est masculin, donc « un ».'),
      ask(CARD, 'Comment écrit-on le nombre 81 en lettres ?', ['quatre-vingt-un', ['quatre-vingt-et-un', '81 est l’exception : pas de « et ».'], ['quatre-vingts-un', '« Vingt » est suivi de « un » : pas de « s ».']], '81 est l’exception : pas de « et ». Et « vingt » est suivi de « un » : pas de « s ».',
        { alt: ask(CARD, 'Quel nombre s’écrit SANS le mot « et » ?', ['81', ['21', 'On écrit vingt-et-un, avec « et ».'], ['41', 'On écrit quarante-et-un, avec « et ».']], 'On écrit vingt-et-un, quarante-et-un, mais quatre-vingt-un.') }),
      ask(CARD, 'Quelle forme est correcte ?', ['vingt-et-une pages', ['vingt-et-un pages', '« Page » est féminin : « une ».'], ['vingt-une pages', 'Il manque « et ».']], '« Un » prend la marque du féminin devant un nom féminin : une page, donc vingt-et-une pages.'),
      ask(CARD, 'Quelle forme est correcte ?', ['trois millions d’habitants', ['trois million d’habitants', '« Million » est un nom : il prend un « s ».'], ['trois-millions d’habitants', 'Pas de trait d’union avant « million ».']], '« Million » est un nom : il prend un « s » au pluriel. Pas de trait d’union avant ni après « million ».'),
      sort(CARD, 'Ce nombre prend-il un « s » ?', ['Avec « s »', 'Sans « s »'], [['deux-cent(s) pages', 0], ['quatre-vingt(s) ans', 0], ['six-cent(s) moutons', 0], ['cent(s) euros', 1], ['quatre-vingt(s)-dix chevaux', 1], ['trois-cent(s)-dix jours', 1]],
        'Vingt et cent prennent un « s » seulement s’ils sont multipliés ET à la fin du nombre.'),
      plus(ask(CARD, 'Comment écrit-on 1 200 en lettres ?', ['mille-deux-cents', ['milles-deux-cents', '« Mille » ne prend jamais de « s ».'], ['mille-deux-cent', '« Cent » est multiplié et à la fin : « cents ».']], '« Mille » est toujours invariable. « Cent » est multiplié (deux × cent) et à la fin : « cents ».')),
      plus(ask(CARD, 'Quelle forme est correcte ?', ['deux-mille chevaux', ['deux-milles chevaux', '« Mille » ne prend jamais de « s ».'], ['deux mille chevals', 'Le pluriel de cheval est chevaux, et il faut un trait d’union.']], '« Mille » ne prend jamais de « s ». Et le pluriel de « cheval » est « chevaux ».')),
    ],
  }),

  lesson('III.2', 'Le genre des noms', {
    fiche: [
      { title: 'Règle générale', icon: '➕', lines: ['Pour former le féminin d’un nom, j’ajoute un « e ».'], table: [['un ami', 'une ami|e'], ['un lapin', 'une lapin|e'], ['un remplaçant', 'une remplaçant|e']] },
      { title: 'Quelques autres cas', icon: '🧩', table: [['un fermier', 'une fermi|ère'], ['un nageur', 'une nag|euse'], ['un acteur', 'une ac|trice'], ['un gardien', 'une gardie|nne'], ['un prince', 'une princ|esse']] },
      { title: 'Même forme ou mot différent', icon: '🔀', lines: ['Parfois, le féminin a la même forme que le masculin : un dentiste, une dentiste.', 'Parfois, le féminin est un mot tout à fait différent : un homme, une femme.'] },
      { title: 'Mais aussi…', icon: '🐴', table: [['un garçon', 'une |fille'], ['un oncle', 'une |tante'], ['un neveu', 'une |nièce'], ['un roi', 'une |reine'], ['un étalon', 'une |jument'], ['un mouton', 'une |brebis'], ['un bouc', 'une |chèvre'], ['un taureau', 'une |vache'], ['un coq', 'une |poule'], ['un singe', 'une |guenon']] },
    ],
    items: [
      match(FEM, 'Relie chaque nom masculin à son féminin.', [['un étalon', 'une jument'], ['un bouc', 'une chèvre'], ['un mouton', 'une brebis'], ['un singe', 'une guenon']], 'Pour ces animaux, le féminin est un mot tout à fait différent.',
        { alt: match(FEM, 'Relie chaque nom masculin à son féminin.', [['un taureau', 'une vache'], ['un coq', 'une poule'], ['un parrain', 'une marraine'], ['un neveu', 'une nièce']], 'Le féminin est ici un mot différent du masculin.') }),
      ask(FEM, 'Quel est le féminin de « un nageur » ?', ['une nageuse', ['une nageure', 'On ne dit pas « nageure » : -eur devient -euse.'], ['une nagrice', 'Ce mot n’existe pas.']], 'Les noms en -eur deviennent souvent -euse : un nageur, une nageuse.'),
      ask(FEM, 'Quel est le féminin de « un acteur » ?', ['une actrice', ['une acteuse', 'Ce mot n’existe pas : -teur devient -trice.'], ['une acteure', 'On dit « actrice ».']], 'Un acteur, une actrice : féminin en -trice.',
        { alt: ask(FEM, 'Quel est le féminin de « un directeur » ?', ['une directrice', ['une directeuse', 'Ce mot n’existe pas.'], ['une directeure', 'On dit « directrice ».']], 'Comme acteur → actrice : directeur → directrice.') }),
      ask(FEM, 'Quel est le féminin de « un gardien » ?', ['une gardienne', ['une gardiene', 'Il faut doubler le « n ».'], ['une gardiène', 'Pas d’accent : on double le « n ».']], 'On double le « n » et on ajoute « e » : gardienne.'),
      ask(FEM, 'Quel est le féminin de « un fermier » ?', ['une fermière', ['une fermiere', 'Il manque l’accent grave.'], ['une fermiée', '-ier devient -ière, pas -iée.']], '-ier devient -ière, avec un accent grave.'),
      ask(FEM, 'Quel est le féminin de « un prince » ?', ['une princesse', ['une princière', '« Princière » est un adjectif : une fête princière.'], ['une prince', 'Le féminin de prince change : princesse.']], 'Un prince, une princesse : féminin en -esse.'),
      ask(FEM, 'Quel nom a la même forme au masculin et au féminin ?', ['dentiste', ['nageur', '« Nageur » devient « nageuse ».'], ['roi', '« Roi » devient « reine ».']], 'Un dentiste, une dentiste : seul le déterminant change.'),
      ask(FEM, 'Quel est le féminin de « un empereur » ?', ['une impératrice', ['une empereuse', 'Ce mot n’existe pas : on dit « impératrice ».'], ['une emperesse', 'Ce mot n’existe pas : on dit « impératrice ».']], 'Le féminin d’empereur est un mot différent : impératrice.'),
      sort(FEM, 'Range chaque nom selon la façon de former son féminin.', ['J’ajoute « e »', 'Mot différent'], [['un ami', 0], ['un voisin', 0], ['un lapin', 0], ['un oncle', 1], ['un papa', 1], ['un frère', 1]],
        'Ami → amie, voisin → voisine, lapin → lapine : règle générale. Oncle → tante, papa → maman, frère → sœur : mots différents.'),
      plus(ask(FEM, 'Quel est le féminin de « un chat » ?', ['une chatte', ['une chate', 'Il faut doubler le « t ».'], ['une chatesse', 'Ce mot n’existe pas.']], 'On double le « t » : une chatte, comme Calinette !')),
      plus(ask(FEM, 'Quel est le féminin de « un loup » ?', ['une louve', ['une loupe', 'Une loupe sert à voir les choses en plus grand : ce n’est pas un animal !'], ['une louette', 'Ce mot n’existe pas.']], 'Un loup, une louve : le « p » devient « v ».')),
    ],
  }),

  lesson('III.3', 'Le pluriel des noms', {
    fiche: [
      { title: 'En général : + S', icon: '➕', table: [['une valise', 'des valise|s'], ['un ami', 'des ami|s']], lines: ['Attention : un œil, des yeux.'] },
      { title: 'Les noms en « ou » : + S', icon: '🔤', lines: ['un trou, des trous ; un clou, des clous ; un fou, des fous.', 'Exceptions en + X : chou, genou, caillou, hibou, pou, joujou, bijou.'] },
      { title: 'Les noms en « ail » : + S', icon: '🔤', lines: ['un rail, des rails ; un chandail, des chandails ; un détail, des détails.', 'Exceptions en « aux » : travail, soupirail, émail, corail, bail, vitrail (+ 4 exceptions).'] },
      { title: 'Pour certains noms : + X', icon: '✖️', lines: ['Les noms en « au » : un tuyau, des tuyaux. Exceptions en + S : landau, sarrau.', 'Les noms en « eau » : un cadeau, des cadeaux.', 'Les noms en « eu » : un feu, des feux. Exceptions en + S : bleu, pneu.'] },
      { title: 'Les noms en « al » → « aux »', icon: '🔤', lines: ['un journal, des journaux ; un cheval, des chevaux.', 'Exceptions en + S : bal, carnaval, chacal, festival, récital (+ 7 exceptions).'] },
      { title: 'S, X ou Z au singulier', icon: '🔒', lines: ['Les noms qui se terminent déjà par « s », « x » ou « z » ne changent pas au pluriel : un nez, des nez ; une souris, des souris.'] },
    ],
    vocab: [
      { word: 'un festival', emoji: '🎪', ex: 'Un festival est une grande fête musicale.' },
      { word: 'un récital', emoji: '🎹', ex: 'Un récital est une séance musicale d’un artiste.' },
      { word: 'un chacal', emoji: '🦊', ex: 'Le chacal est un mammifère qui ressemble au renard.' },
      { word: 'un landau', emoji: '👶', ex: 'Un landau est une poussette.' },
      { word: 'un sarrau', emoji: '🥼', ex: 'Un sarrau est une blouse de travail courte.' },
      { word: 'un bail', emoji: '📄', ex: 'Un bail est un contrat pour la location d’une maison.' },
      { word: 'un soupirail', emoji: '🪟', ex: 'Un soupirail est une petite fenêtre d’une cave.' },
      { word: 'un vitrail', emoji: '⛪', ex: 'Un vitrail est un panneau formé de verres colorés, souvent dans les églises.' },
    ],
    items: [
      sort(PLU, 'Range chaque nom en « ou » selon son pluriel.', ['+ S', '+ X'], [['un clou', 0], ['un trou', 0], ['un verrou', 0], ['un bisou', 0], ['un hibou', 1], ['un genou', 1], ['un bijou', 1], ['un caillou', 1]],
        'Les noms en « ou » prennent un « s », sauf les sept exceptions en « x » : chou, genou, caillou, hibou, pou, joujou, bijou.'),
      ask(PLU, 'Quel est le pluriel de « un cheval » ?', ['des chevaux', ['des chevals', 'Les noms en « al » font « aux » : chevaux.'], ['des chevauxs', 'On n’ajoute jamais un « s » après le « x ».']], 'Les noms en « al » font leur pluriel en « aux ».'),
      ask(PLU, 'Quel est le pluriel de « un festival » ?', ['des festivals', ['des festivaux', '« Festival » est une exception : il prend un « s ».'], ['des festivales', 'On ajoute seulement un « s ».']], '« Festival » fait partie des exceptions en « al » qui prennent un « s » : bal, carnaval, chacal, festival, récital.',
        { alt: ask(PLU, 'Quel nom en « al » prend un « s » au pluriel ?', ['un carnaval', ['un journal', 'Des journaux : il suit la règle en « aux ».'], ['un bocal', 'Des bocaux : il suit la règle en « aux ».']], 'Des carnavals. Mais des journaux, des bocaux.') }),
      ask(PLU, 'Quel est le pluriel de « un travail » ?', ['des travaux', ['des travails', '« Travail » est une exception en « aux ».'], ['des travailx', 'Ce pluriel n’existe pas.']], '« Travail » est une exception : les noms en « ail » prennent un « s », sauf travail, soupirail, émail, corail, bail, vitrail…',
        { alt: ask(PLU, 'Quel est le pluriel de « un détail » ?', ['des détails', ['des détaux', '« Détail » suit la règle : + S.'], ['des détailx', 'Ce pluriel n’existe pas.']], 'Règle des noms en « ail » : + S. « Détail » suit la règle.') }),
      ask(PLU, 'Quel est le pluriel de « un pneu » ?', ['des pneus', ['des pneux', '« Pneu » est une exception : + S.'], ['des pneu', 'Il faut une marque du pluriel.']], 'Les noms en « eu » prennent un « x », sauf bleu et pneu.'),
      ask(PLU, 'Quel est le pluriel de « un landau » ?', ['des landaus', ['des landaux', '« Landau » est une exception : + S.'], ['des landeaux', 'Le mot s’écrit « landau », sans « e ».']], 'Les noms en « au » prennent un « x », sauf landau et sarrau.'),
      ask(PLU, 'Quel est le pluriel de « une souris » ?', ['des souris', ['des sourisx', 'Un nom en « s » ne change pas au pluriel.'], ['des sourises', 'Ce pluriel n’existe pas.']], 'Un nom terminé par « s », « x » ou « z » ne change pas au pluriel.'),
      ask(PLU, 'Quel est le pluriel de « un œil » ?', ['des yeux', ['des œils', 'C’est un cas à part : des yeux.'], ['des œux', 'Ce mot n’existe pas.']], 'C’est un cas à retenir : un œil, des yeux.'),
      match(VOC, 'Relie chaque mot à sa définition.', [['un soupirail', 'petite fenêtre d’une cave'], ['un sarrau', 'blouse de travail courte'], ['un bail', 'contrat de location'], ['un vitrail', 'panneau de verres colorés']], 'Ce sont les définitions du vocabulaire de la fiche III.3.'),
      ask(VOC, 'Que désigne le mot « chacal » ?', ['Un mammifère qui ressemble au renard', ['Une grande fête musicale', 'C’est un festival.'], ['Une poussette', 'C’est un landau.']], 'Le chacal ressemble au renard. Son pluriel est une exception : des chacals.'),
      sort(PLU, 'Range chaque nom selon son pluriel.', ['+ S', '+ X', 'Ne change pas'], [['un bal', 0], ['un bleu', 0], ['un cadeau', 1], ['un feu', 1], ['un tuyau', 1], ['un nez', 2], ['un malheureux', 2]],
        'Bal et bleu sont des exceptions en + S. Cadeau, feu, tuyau prennent un « x ». Nez et malheureux finissent déjà par « z » ou « x ».'),
      plus(ask(PLU, 'Quel est le pluriel de « un corail » ?', ['des coraux', ['des corails', '« Corail » est une exception en « aux ».'], ['des coralx', 'Ce pluriel n’existe pas.']], 'Corail fait partie des exceptions en « ail » qui font leur pluriel en « aux », comme émail et vitrail.')),
      plus(ask(PLU, 'Quelle phrase est bien écrite ?', ['Les hiboux chassent la nuit.', ['Les hibous chassent la nuit.', '« Hibou » est une exception en « x ».'], ['Les hiboux chasse la nuit.', 'Le sujet est pluriel : chassent.']], 'Hibou est une exception en « x ». Le sujet est pluriel : le verbe prend -ent.')),
    ],
  }),

  lesson('IV.1', 'Synonymes et antonymes', {
    fiche: [
      { title: 'Un synonyme', icon: '🟰', lines: ['Un synonyme est un mot qui a le même sens ou un sens proche d’un autre.', 'Il sert à éviter les répétitions dans un texte.', 'Dans le dictionnaire, il est souvent noté SYN.'], ex: ['drôle = amusant', 'bateau, embarcation, paquebot, voilier'] },
      { title: 'Un antonyme', icon: '↔️', lines: ['L’antonyme d’un mot est un mot de sens contraire.', 'On peut parfois le trouver en ajoutant un préfixe : mal-, in-, dé-, sur-…', 'Dans le dictionnaire, il est souvent noté ANT ou CONTR.'], ex: ['premier ≠ dernier', 'heureux ≠ malheureux, actif ≠ inactif, faire ≠ défaire', 'clair ≠ sombre, grand ≠ petit'] },
    ],
    items: [
      ask(SYN, 'Quel mot est un synonyme de « drôle » ?', ['amusant', ['triste', '« Triste » est plutôt le contraire de « drôle ».'], ['sérieux', '« Sérieux » est un antonyme de « drôle ».']], 'Un synonyme a le même sens ou un sens proche : drôle = amusant.',
        { alt: ask(SYN, 'Quel mot est un synonyme de « rapide » ?', ['vif', ['lent', '« Lent » est l’antonyme de « rapide ».'], ['lourd', '« Lourd » parle du poids, pas de la vitesse.']], 'Rapide et vif ont un sens proche. Lent est son antonyme.') }),
      ask(ANT, 'Quel est l’antonyme de « premier » ?', ['dernier', ['deuxième', '« Deuxième » suit « premier » : ce n’est pas son contraire.'], ['meilleur', '« Meilleur » parle de la qualité, pas de l’ordre.']], 'Un antonyme est de sens contraire : premier ≠ dernier.'),
      sort(SYN, 'Ces deux mots sont-ils synonymes ou antonymes ?', ['Synonymes', 'Antonymes'], [['bateau / embarcation', 0], ['joyeux / gai', 0], ['commencer / débuter', 0], ['clair / sombre', 1], ['grand / petit', 1], ['ouvrir / fermer', 1]],
        'Synonymes : même sens. Antonymes : sens contraire.'),
      ask(ANT, 'Quel préfixe forme l’antonyme de « heureux » ?', ['mal-', ['in-', '« Inheureux » n’existe pas.'], ['dé-', '« Déheureux » n’existe pas.']], 'Heureux ≠ malheureux.'),
      match(ANT, 'Relie chaque mot à son antonyme formé avec un préfixe.', [['actif', 'inactif'], ['faire', 'défaire'], ['heureux', 'malheureux'], ['visible', 'invisible']], 'On ajoute un préfixe : in-, dé-, mal-.',
        { alt: match(ANT, 'Relie chaque mot à son antonyme.', [['monter', 'descendre'], ['vide', 'plein'], ['propre', 'sale'], ['ancien', 'neuf']], 'Ici, l’antonyme est un mot tout à fait différent.') }),
      ask(SYN, 'À quoi sert un synonyme dans un texte ?', ['À éviter les répétitions', ['À dire le contraire', 'Dire le contraire, c’est le rôle de l’antonyme.'], ['À allonger les mots', 'Un synonyme n’allonge pas les mots.']], 'Pour ne pas répéter le même mot, on le remplace par un synonyme.'),
      ask(SYN, 'Quel mot peut remplacer « cheval » pour éviter une répétition ?', ['monture', ['chien', 'Un chien est un autre animal.'], ['écurie', 'L’écurie est la maison du cheval.']], 'Une monture est un animal sur lequel on monte : pour un cheval, c’est un synonyme proche.'),
      ask(ANT, 'Dans le dictionnaire, quelle abréviation annonce un antonyme ?', ['CONTR.', ['SYN.', 'SYN. annonce un synonyme.'], ['EX.', 'EX. annonce un exemple.']], 'ANT ou CONTR annoncent un antonyme ; SYN annonce un synonyme.'),
      ask(SYN, 'Quel mot est un synonyme de « débuter » ?', ['commencer', ['terminer', '« Terminer » est l’antonyme.'], ['continuer', 'Continuer, c’est poursuivre après le début.']], 'Débuter et commencer ont le même sens. Terminer est un antonyme.'),
      plus(ask(SYN, 'Quel mot remplace le mieux « dit » dans « « Au secours ! » dit-il très fort. » ?', ['cria', ['chuchota', 'Chuchoter, c’est parler tout bas.'], ['murmura', 'Murmurer, c’est parler doucement.']], 'Il parle très fort et appelle à l’aide : « cria » est le synonyme le plus précis.')),
      plus(ask(ANT, 'Quel est l’antonyme de « tôt » ?', ['tard', ['vite', '« Vite » parle de la vitesse.'], ['souvent', '« Souvent » parle du nombre de fois.']], 'Tôt ≠ tard.')),
    ],
  }),

  // ── Programme de 5e primaire (FWB) : les notions qui ne sont pas (encore) dans la farde ──
  // Règles et exemples rédigés pour l'application. Leçons repérées par « programme: true » et retirables par le parent.

  prog(1, 'Les classes de mots', {
    fiche: [
      { title: 'Les mots variables', icon: '🔄', lines: ['Le nom désigne une personne, un animal, une chose : cheval, Lina.', 'Le déterminant se place devant le nom : le, une, mes, trois.', 'L’adjectif précise le nom : grand, grise.', 'Le pronom remplace un nom : il, elle, nous, leur.', 'Le verbe se conjugue : galoper, je galope.'] },
      { title: 'Les mots invariables', icon: '🔒', lines: ['L’adverbe précise un verbe ou un adjectif : vite, très, hier, souvent.', 'La préposition introduit un complément : à, de, dans, pour, avec, sur.', 'La conjonction de coordination relie deux mots ou deux phrases : mais, ou, et, donc, or, ni, car.'] },
      { title: 'Un exemple', icon: '🔎', lines: ['Le petit chat dort tranquillement sur le lit.'], ex: ['le : déterminant ; petit : adjectif ; chat : nom ; dort : verbe ; tranquillement : adverbe ; sur : préposition.'] },
    ],
    items: [
      sort(CLASSE, 'Range chaque mot selon sa classe.', ['Nom', 'Adjectif', 'Verbe'], [['jument', 0], ['écurie', 0], ['courageux', 1], ['gris', 1], ['galoper', 2], ['hennir', 2]],
        'Jument et écurie désignent un animal et un lieu : ce sont des noms. Courageux et gris précisent un nom : adjectifs. Galoper et hennir se conjuguent : verbes.'),
      ask(CLASSE, 'Dans « Le petit chat dort. », quelle est la classe du mot « petit » ?', ['Un adjectif', ['Un nom', 'Le nom est « chat ». « Petit » dit comment il est.'], ['Un verbe', 'Le verbe est « dort ».']], '« Petit » précise le nom « chat » : c’est un adjectif.',
        { alt: ask(CLASSE, 'Dans « Une jument noire galope. », quelle est la classe du mot « noire » ?', ['Un adjectif', ['Un déterminant', 'Le déterminant est « une », placé devant le nom.'], ['Un adverbe', 'Un adverbe est invariable. « Noire » s’accorde avec « jument ».']], '« Noire » précise le nom « jument » et s’accorde avec lui : c’est un adjectif.') }),
      ask(CLASSE, 'Dans « Elle soigne Alma. », quelle est la classe du mot « Elle » ?', ['Un pronom', ['Un nom propre', 'Le nom propre de la phrase est « Alma ».'], ['Un déterminant', 'Un déterminant est toujours suivi d’un nom.']], '« Elle » remplace le nom d’une personne : c’est un pronom.'),
      ask(CLASSE, 'Quel mot de la phrase « Siggy court vite. » est un adverbe ?', ['vite', ['Siggy', '« Siggy » est un nom propre.'], ['court', '« Court » est le verbe.']], '« Vite » dit comment Siggy court. Il ne change jamais : c’est un adverbe.'),
      ask(CLASSE, 'Quel mot est une préposition dans « Lucie dort dans son panier. » ?', ['dans', ['son', '« Son » est un déterminant, devant le nom « panier ».'], ['dort', '« Dort » est le verbe.']], '« Dans » introduit le complément « son panier » : c’est une préposition.'),
      ask(CLASSE, 'Quelle liste contient seulement des conjonctions de coordination ?', ['mais, ou, et, donc', ['dans, sur, avec, pour', 'Ce sont des prépositions.'], ['vite, hier, très, bien', 'Ce sont des adverbes.']], 'Les conjonctions de coordination : mais, ou, et, donc, or, ni, car. Elles relient des mots ou des phrases.'),
      match(CLASSE, 'Relie chaque mot à sa classe.', [['les', 'déterminant'], ['nous', 'pronom'], ['souvent', 'adverbe'], ['avec', 'préposition']], 'Les : devant un nom. Nous : remplace des noms. Souvent : précise le verbe. Avec : introduit un complément.'),
      ask(CLASSE, 'Quelle classe de mots est toujours invariable ?', ['L’adverbe', ['Le nom', 'Le nom varie : un cheval, des chevaux.'], ['L’adjectif', 'L’adjectif s’accorde : gris, grise, grises.']], 'L’adverbe ne change jamais : vite reste vite.'),
      ask(CLASSE, 'Dans « Nous partirons demain. », quelle est la classe de « demain » ?', ['Un adverbe', ['Un nom', '« Demain » est sans déterminant et dit quand : c’est un adverbe.'], ['Un verbe', 'Le verbe est « partirons ».']], '« Demain » dit quand : c’est un adverbe de temps.'),
      order(CLASSE, 'Le vieux cheval mange lentement son foin.', 'Déterminant, adjectif, nom, verbe, adverbe, déterminant, nom.'),
    ],
  }),

  prog(2, 'Les compléments du verbe : direct et indirect', {
    fiche: [
      { title: 'Le complément du verbe', icon: '🎯', lines: ['Il complète le verbe et vient souvent juste après lui.', 'On ne peut pas le déplacer.'], ex: ['Calinette attrape une souris.'] },
      { title: 'Le complément direct (CD)', icon: '➡️', lines: ['Il est relié au verbe sans préposition.', 'Je le trouve avec « qui ? » ou « quoi ? » après le verbe.'], ex: ['Lina brosse Alma. Lina brosse qui ? Alma : complément direct.'] },
      { title: 'Le complément indirect (CI)', icon: '↪️', lines: ['Il est relié au verbe par une préposition : à, de…', 'Je le trouve avec « à qui ? », « à quoi ? », « de qui ? », « de quoi ? ».'], ex: ['Je parle à ma sœur. Je parle à qui ? À ma sœur : complément indirect.'] },
      { title: 'Les pronoms compléments', icon: '🔁', lines: ['Le complément direct devient le, la, les : je la brosse.', 'Le complément indirect devient lui, leur : je lui parle.', 'Le pronom se place devant le verbe.'] },
    ],
    items: [
      ask(CVERBE, 'Quel est le complément direct dans « Lina prépare une carotte. » ?', ['une carotte', ['Lina', '« Lina » est le sujet : c’est elle qui prépare.'], ['prépare', '« Prépare » est le verbe.']], 'Lina prépare quoi ? Une carotte. Il n’y a pas de préposition : c’est un complément direct.',
        { alt: ask(CVERBE, 'Quel est le complément direct dans « Le chat regarde les oiseaux. » ?', ['les oiseaux', ['Le chat', '« Le chat » est le sujet.'], ['regarde', '« Regarde » est le verbe.']], 'Le chat regarde quoi ? Les oiseaux : complément direct.') }),
      ask(CVERBE, 'Quel est le complément indirect dans « Je pense à mes vacances. » ?', ['à mes vacances', ['Je', '« Je » est le sujet.'], ['pense', '« Pense » est le verbe.']], 'Je pense à quoi ? À mes vacances. Il commence par la préposition « à » : complément indirect.'),
      sort(CVERBE, 'Range chaque complément après la flèche : direct ou indirect ?', ['Direct', 'Indirect'], [['Elle chante une chanson. → une chanson', 0], ['Tu caresses Lucie. → Lucie', 0], ['Nous rangeons nos affaires. → nos affaires', 0], ['Il obéit à son maître. → à son maître', 1], ['Je parle de mon cheval. → de mon cheval', 1], ['Elle téléphone à sa mamie. → à sa mamie', 1]],
        'Le complément direct suit le verbe sans préposition. Le complément indirect commence par « à » ou « de ».'),
      ask(CVERBE, 'Comment trouver le complément direct du verbe ?', ['Je pose « qui ? » ou « quoi ? » après le verbe.', ['Je pose « qui est-ce qui ? » avant le verbe.', 'Cette question trouve le sujet.'], ['Je cherche le mot qui dit où ou quand.', 'Cela trouve souvent un complément de phrase.']], 'Lina brosse quoi ? Lina brosse qui ? La réponse est le complément direct.'),
      ask(CVERBE, 'Quelle phrase contient un complément indirect ?', ['Le poney obéit à sa cavalière.', ['Le poney mange du foin.', '« Du foin » répond à « quoi ? » sans préposition : c’est un complément direct.'], ['Le poney galope.', 'Il n’y a aucun complément du verbe.']], 'Le poney obéit à qui ? À sa cavalière : préposition « à », complément indirect.'),
      ask(CVERBE, 'Quel pronom remplace le complément direct dans « Je brosse la jument. » ?', ['Je la brosse.', ['Je lui brosse.', '« Lui » remplace un complément indirect, introduit par « à ».'], ['Je brosse elle.', 'Le pronom complément se place devant le verbe.']], 'Le complément direct « la jument » devient « la », devant le verbe.',
        { alt: ask(CVERBE, 'Quel pronom remplace « à mon oncle » dans « J’écris à mon oncle. » ?', ['Je lui écris.', ['Je le écris.', '« Le » remplace un complément direct, sans « à ».'], ['J’écris lui.', 'Le pronom se place devant le verbe.']], '« À mon oncle » est indirect : on le remplace par « lui ».') }),
      ask(CVERBE, 'Que se passe-t-il si on déplace le complément du verbe au début de la phrase ?', ['La phrase devient bizarre.', ['Rien, la phrase reste juste.', '« Une pomme, je mange » ne se dit pas : le complément du verbe reste près du verbe.'], ['Il devient le sujet.', 'Le sujet ne change pas quand on déplace un mot.']], 'Le complément du verbe est attaché au verbe : on ne peut pas le déplacer.'),
      match(CVERBE, 'Relie chaque verbe à son complément.', [['obéir', 'à ses parents'], ['parler', 'de son voyage'], ['caresser', 'le chat'], ['ressembler', 'à sa mère']], 'Obéir à, parler de, ressembler à : compléments indirects. Caresser le chat : complément direct.'),
      ask(CVERBE, 'Combien de compléments du verbe y a-t-il dans « Lina offre un dessin à sa maman. » ?', ['Deux', ['Un', 'Il y a « un dessin » (quoi ?) et « à sa maman » (à qui ?).'], ['Trois', '« Lina » est le sujet, pas un complément.']], 'Un dessin : complément direct. À sa maman : complément indirect.'),
      order(CVERBE, 'Mon frère donne une carotte à son poney.', 'Une carotte : complément direct. À son poney : complément indirect.'),
    ],
  }),

  prog(3, 'Le complément de phrase', {
    fiche: [
      { title: 'À quoi sert-il ?', icon: '🕰️', lines: ['Il apporte une précision à toute la phrase : le lieu, le temps, la manière, le but…', 'Il répond aux questions où ?, quand ?, comment ?, pourquoi ?'] },
      { title: 'Comment le reconnaître ?', icon: '🔀', lines: ['On peut le déplacer : Ce matin, Lina monte Alma. Lina monte Alma ce matin.', 'On peut souvent le supprimer : la phrase garde du sens.', 'Placé au début, il est souvent suivi d’une virgule.'] },
      { title: 'Sa nature', icon: '🧩', lines: ['Un groupe nominal : ce matin.', 'Un groupe qui commence par une préposition : dans le pré.', 'Un adverbe : hier, ici, doucement.'] },
    ],
    items: [
      ask(CPH, 'Quel est le complément de phrase dans « Dans le jardin, Calinette chasse un papillon. » ?', ['Dans le jardin', ['Calinette', '« Calinette » est le sujet.'], ['un papillon', 'Calinette chasse quoi ? Un papillon : complément direct du verbe.']], 'On peut déplacer ou supprimer « dans le jardin » : c’est un complément de phrase. Il dit où.',
        { alt: ask(CPH, 'Quel est le complément de phrase dans « Les élèves dessinent après la récréation. » ?', ['après la récréation', ['Les élèves', '« Les élèves » est le sujet.'], ['dessinent', '« Dessinent » est le verbe.']], 'Après la récréation, les élèves dessinent : on peut le déplacer. Il dit quand.') }),
      sort(CPH, 'Que précise ce complément de phrase ?', ['Le lieu', 'Le temps', 'La manière'], [['dans la forêt', 0], ['sous le pont', 0], ['hier soir', 1], ['pendant les vacances', 1], ['avec douceur', 2], ['en silence', 2]],
        'Où ? Dans la forêt, sous le pont. Quand ? Hier soir, pendant les vacances. Comment ? Avec douceur, en silence.'),
      ask(CPH, 'Quel test permet de reconnaître un complément de phrase ?', ['Je peux le déplacer dans la phrase.', ['Je peux le remplacer par « il ».', 'C’est un test pour le sujet.'], ['Il vient toujours juste après le verbe.', 'Le complément de phrase peut être au début, au milieu ou à la fin.']], 'Le complément de phrase est mobile : on peut le déplacer, et souvent le supprimer.'),
      ask(CPH, 'Que devient « Demain, nous rangerons le grenier. » si on déplace le complément de phrase ?', ['Nous rangerons le grenier demain.', ['Le grenier, demain nous rangerons.', 'On a déplacé « le grenier », qui complète le verbe. Il doit rester près du verbe.'], ['Nous demain rangerons le grenier.', 'On ne place pas le complément entre le sujet et le verbe.']], '« Demain » est le complément de phrase : on peut le mettre à la fin.'),
      ask(CPH, 'Quelle est la nature du complément de phrase dans « Hier, Isis a sauté une haie. » ?', ['Un adverbe', ['Un groupe nominal', 'Un groupe nominal contient un nom, comme « ce matin ». « Hier » est un seul mot invariable.'], ['Un pronom', '« Hier » ne remplace aucun nom.']], '« Hier » est un adverbe de temps.'),
      ask(CPH, 'Quel complément de phrase répond à la question « pourquoi ? » ?', ['pour gagner la course', ['à midi', '« À midi » répond à « quand ? ».'], ['au bord de la mer', '« Au bord de la mer » répond à « où ? ».']], 'Il donne le but : il répond à « pourquoi ? ».'),
      ask(CPH, 'Dans « Le matin, je bois un chocolat chaud. », quel groupe complète le verbe ?', ['un chocolat chaud', ['Le matin', '« Le matin » peut se déplacer : c’est un complément de phrase.'], ['je', '« Je » est le sujet.']], 'Je bois quoi ? Un chocolat chaud : complément direct. On ne peut pas le déplacer.'),
      match(CPH, 'Relie chaque complément de phrase à la question qui le trouve.', [['dans le pré', 'Où ?'], ['à huit heures', 'Quand ?'], ['doucement', 'Comment ?'], ['à cause de la pluie', 'Pourquoi ?']], 'Le complément de phrase répond à où, quand, comment ou pourquoi.'),
      ask(CPH, 'Quelle phrase est bien ponctuée ?', ['Ce matin, il pleut.', ['Ce, matin il pleut.', 'On ne sépare pas « ce » de « matin » : ils forment un groupe.'], ['Ce matin il, pleut.', 'On ne sépare pas le sujet de son verbe.']], 'Placé au début, le complément de phrase est suivi d’une virgule.'),
      order(CPH, 'Chaque samedi, Lina nourrit les chevaux.', '« Chaque samedi » est un complément de phrase. Au début, il est suivi d’une virgule.'),
    ],
  }),

  prog(4, 'Épithète, attribut et complément du nom', {
    fiche: [
      { title: 'Enrichir le nom', icon: '🧱', lines: ['Dans un groupe nominal, le nom peut être précisé par un adjectif ou par un complément du nom.'] },
      { title: 'L’adjectif épithète', icon: '🏷️', lines: ['Il est placé tout près du nom, sans verbe entre les deux.'], ex: ['une jument grise, un petit chat'] },
      { title: 'L’attribut du sujet', icon: '🔗', lines: ['Il est relié au sujet par un verbe d’état : être, paraître, sembler, devenir, rester…'], ex: ['La jument est grise. Le ciel devient sombre.'] },
      { title: 'Le complément du nom', icon: '➕', lines: ['Il complète un nom, souvent avec une préposition : de, à, en…', 'Il ne s’accorde pas avec le nom.'], ex: ['la selle de Céleste, un gâteau au chocolat, une tasse en porcelaine'] },
      { title: 'Les accords', icon: '✔️', lines: ['L’épithète s’accorde avec le nom ; l’attribut s’accorde avec le sujet, en genre et en nombre.'], ex: ['des juments grises ; les juments sont grises'] },
    ],
    items: [
      ask(EXP, 'Dans « Lucie est câline. », quelle est la fonction de « câline » ?', ['Attribut du sujet', ['Épithète', 'Une épithète est collée au nom. Ici, le verbe « est » sépare « Lucie » et « câline ».'], ['Complément du nom', 'Un complément du nom commence souvent par une préposition, comme « de ».']], '« Câline » est relié au sujet « Lucie » par le verbe d’état « est » : c’est un attribut du sujet.',
        { alt: ask(EXP, 'Dans « Le ciel devient sombre. », quelle est la fonction de « sombre » ?', ['Attribut du sujet', ['Épithète', 'Le verbe « devient » sépare le nom et l’adjectif.'], ['Complément direct', 'Après un verbe d’état, on trouve un attribut, pas un complément direct.']], '« Devenir » est un verbe d’état : « sombre » est attribut du sujet « le ciel ».') }),
      ask(EXP, 'Dans « Une petite souris grise passe. », quelle est la fonction de « grise » ?', ['Épithète', ['Attribut du sujet', 'Il n’y a pas de verbe d’état entre « souris » et « grise ».'], ['Sujet', 'Le sujet est tout le groupe « une petite souris grise » ; « grise » le précise.']], '« Grise » est collé au nom « souris » : c’est une épithète.'),
      sort(EXP, 'Range chaque adjectif après la flèche selon sa fonction.', ['Épithète', 'Attribut'], [['un cheval rapide → rapide', 0], ['une belle journée → belle', 0], ['des chats noirs → noirs', 0], ['Le cheval semble rapide. → rapide', 1], ['La journée est belle. → belle', 1], ['Ces chats restent calmes. → calmes', 1]],
        'Collé au nom : épithète. Relié au sujet par un verbe d’état (sembler, être, rester) : attribut.'),
      ask(EXP, 'Quel est le complément du nom dans « la crinière du poney » ?', ['du poney', ['la crinière', '« Crinière » est le nom que l’on complète.'], ['la', '« La » est le déterminant.']], '« Du poney » précise de quelle crinière on parle : c’est le complément du nom.',
        { alt: ask(EXP, 'Quel est le complément du nom dans « un gâteau au chocolat » ?', ['au chocolat', ['un gâteau', '« Gâteau » est le nom que l’on complète.'], ['un', '« Un » est le déterminant.']], '« Au chocolat » précise le nom « gâteau ». Il commence par « au » (à + le).') }),
      ask(EXP, 'Quelle phrase est bien accordée ?', ['Les juments sont fatiguées.', ['Les juments sont fatigué.', 'L’attribut s’accorde avec le sujet : féminin pluriel.'], ['Les juments sont fatigués.', '« Juments » est féminin : il faut -ées.']], 'L’attribut s’accorde avec le sujet « les juments » : féminin pluriel.'),
      ask(EXP, 'Quelle phrase contient un complément du nom ?', ['J’ai perdu la clé de l’écurie.', ['J’ai perdu la clé hier.', '« Hier » est un complément de phrase : il dit quand.'], ['J’ai perdu ma petite clé.', '« Petite » est un adjectif épithète.']], '« De l’écurie » complète le nom « clé ».'),
      ask(EXP, 'Quel verbe permet d’avoir un attribut du sujet ?', ['sembler', ['manger', 'Manger est un verbe d’action.'], ['courir', 'Courir est un verbe d’action.']], 'Sembler est un verbe d’état, comme être, paraître, devenir et rester.'),
      match(EXP, 'Relie chaque nom à son complément du nom.', [['une tasse', 'en porcelaine'], ['un pull', 'en laine'], ['la queue', 'du chat'], ['une boîte', 'à outils']], 'Le complément du nom précise le nom, avec une préposition : en, de, à.'),
      ask(EXP, 'Quelle forme complète « Ces histoires sont … » (amusant) ?', ['amusantes', ['amusants', '« Histoires » est féminin.'], ['amusante', 'Il y a plusieurs histoires.']], 'L’attribut s’accorde avec le sujet « ces histoires » : féminin pluriel.'),
      order(EXP, 'La jument blanche de ma tante est calme.', 'Blanche : épithète. De ma tante : complément du nom. Calme : attribut du sujet.'),
    ],
  }),

  prog(5, 'L’indicatif imparfait', {
    fiche: [
      { title: 'À quoi sert-il ?', icon: '🕰️', lines: ['C’est un temps simple du passé.', 'Il décrit une situation ou une habitude du passé.'], ex: ['Autrefois, les chevaux tiraient les charrues.'] },
      { title: 'Les terminaisons', icon: '🧩', table: [['je', 'chant|ais'], ['tu', 'chant|ais'], ['il, elle, on', 'chant|ait'], ['nous', 'chant|ions'], ['vous', 'chant|iez'], ['ils, elles', 'chant|aient']] },
      { title: 'Comment le former ?', icon: '🔧', lines: ['Je prends le radical de « nous » au présent et j’ajoute les terminaisons.', 'nous finissons → je finissais ; nous prenons → je prenais.', 'Seul « être » est différent : j’étais.'] },
      { title: 'Attention', icon: '⚠️', lines: ['-cer : je commençais (« ç » devant « a »).', '-ger : je mangeais (« e » devant « a »).', 'Avec nous et vous, -ions et -iez : nous criions, vous payiez.'] },
    ],
    items: [
      ask(IMPF, 'Quelle forme complète « Quand j’étais petite, je … avec des poupées. » (jouer) ?', ['jouais', ['jouait', '-ait va avec il ou elle. Avec je : -ais.'], ['jouai', 'Il manque le « s » de l’imparfait avec « je ».']], 'Imparfait, avec « je » : -ais. Je jouais.'),
      ask(IMPF, 'Quelle forme complète « Nous … dans la cour. » (courir, imparfait) ?', ['courions', ['courrions', 'À l’imparfait, « courir » garde un seul « r » : nous courions.'], ['couriont', 'Avec « nous », la terminaison est -ions.']], 'Nous courons → nous courions.'),
      ask(IMPF, 'Quel radical sert à conjuguer « finir » à l’imparfait ?', ['finiss-', ['fin-', 'On part de « nous finissons » : le radical est « finiss- ».'], ['finir-', 'On ne part pas de l’infinitif.']], 'Nous finissons → je finissais, tu finissais…'),
      ask(IMPF, 'Quelle forme complète « Les chevaux … dans le pré. » (être, imparfait) ?', ['étaient', ['était', 'Le sujet est pluriel : -aient.'], ['sontaient', 'L’imparfait d’être est à part : ils étaient.']], 'Être à l’imparfait : j’étais, tu étais, il était, nous étions, vous étiez, ils étaient.'),
      ask(IMPF, 'Quelle forme de « manger » est correcte à l’imparfait ?', ['je mangeais', ['je mangais', 'Sans le « e », on lirait un « g » dur : il faut garder le son [j].'], ['je mangeai', 'Il manque le « s » de l’imparfait avec « je ».']], 'Les verbes en -ger gardent le « e » devant « a ».',
        { alt: ask(IMPF, 'Quelle forme de « placer » est correcte avec « il » à l’imparfait ?', ['il plaçait', ['il placait', 'Sans cédille, on lirait « plakait ».'], ['il plaçeait', 'Le « e » sert aux verbes en -ger, pas en -cer.']], 'Les verbes en -cer prennent une cédille devant « a ».') }),
      ask(IMPF, 'Que décrit l’imparfait dans « Chaque été, nous allions à la mer. » ?', ['Une habitude du passé', ['Une action future', 'Pour le futur, on dirait « nous irons ».'], ['Une action en ce moment', 'Pour maintenant, on dirait « nous allons ».']], '« Chaque été » montre que cela se répétait : c’est une habitude du passé.'),
      match(IMPF, 'Relie chaque sujet à la bonne terminaison de l’imparfait.', [['je', '-ais'], ['il', '-ait'], ['nous', '-ions'], ['ils', '-aient']], 'Je -ais, tu -ais, il -ait, nous -ions, vous -iez, ils -aient.'),
      ask(IMPF, 'Quelle forme complète « Vous … la vérité. » (dire, imparfait) ?', ['disiez', ['dites', '« Dites » est le présent.'], ['disez', 'Ce mot n’existe pas.']], 'Nous disons → vous disiez.'),
      sort(IMPF, 'Ce verbe est-il au présent ou à l’imparfait ?', ['Présent', 'Imparfait'], [['il chante', 0], ['nous rions', 0], ['tu finis', 0], ['il chantait', 1], ['nous riions', 1], ['tu finissais', 1]],
        'L’imparfait a les terminaisons -ais, -ait, -ions, -iez, -aient.'),
      order(IMPF, 'Autrefois, les enfants allaient à l’école à pied.', '« Allaient » est à l’imparfait : c’est une habitude du passé.'),
    ],
  }),

  prog(6, 'L’indicatif futur simple', {
    fiche: [
      { title: 'À quoi sert-il ?', icon: '🔮', lines: ['Il indique une action qui se passera plus tard.'], ex: ['Demain, Lina montera Alma.'] },
      { title: 'Les terminaisons', icon: '🧩', table: [['je', 'chanter|ai'], ['tu', 'chanter|as'], ['il, elle, on', 'chanter|a'], ['nous', 'chanter|ons'], ['vous', 'chanter|ez'], ['ils, elles', 'chanter|ont']] },
      { title: 'Comment le former ?', icon: '🔧', lines: ['Pour beaucoup de verbes : l’infinitif + la terminaison : je finirai.', 'Les verbes en -re perdent le « e » : prendre → je prendrai.', 'On entend toujours le son [r] avant la terminaison.'] },
      { title: 'Des verbes irréguliers', icon: '⭐', lines: ['être : je serai ; avoir : j’aurai ; aller : j’irai ; faire : je ferai.', 'venir : je viendrai ; voir : je verrai ; pouvoir : je pourrai ; vouloir : je voudrai.'] },
    ],
    items: [
      ask(FUT, 'Quelle forme complète « Demain, j’… mes amies. » (inviter, futur) ?', ['inviterai', ['inviterais', 'Avec un « s », ce n’est plus le futur. Au futur, avec « je » : -ai.'], ['invitrai', 'Il manque le « e » de l’infinitif : inviter + ai.']], 'Infinitif + terminaison : j’inviterai.'),
      ask(FUT, 'Quelle forme complète « Nous … au parc. » (aller, futur) ?', ['irons', ['allerons', '« Aller » est irrégulier au futur : nous irons.'], ['allons', '« Allons » est le présent.']], 'Aller au futur : j’irai, tu iras, il ira, nous irons, vous irez, ils iront.'),
      ask(FUT, 'Quelle forme complète « Tu … ton exposé lundi. » (faire, futur) ?', ['feras', ['fairas', 'Au futur, « faire » devient « fer- » : tu feras.'], ['fais', '« Fais » est le présent.']], 'Faire au futur : je ferai, tu feras, il fera…'),
      ask(FUT, 'Quelle forme complète « Ils … le train. » (prendre, futur) ?', ['prendront', ['prenderont', 'Les verbes en -re perdent le « e » : prendr- + ont.'], ['prendrons', '-ons va avec « nous ».']], 'Prendre → prendr- + ont : ils prendront.'),
      match(FUT, 'Relie chaque verbe à sa forme au futur avec « je ».', [['être', 'je serai'], ['avoir', 'j’aurai'], ['voir', 'je verrai'], ['venir', 'je viendrai']], 'Ces verbes changent de radical au futur.'),
      sort(FUT, 'Ce verbe est-il au futur ou à l’imparfait ?', ['Futur', 'Imparfait'], [['il chantera', 0], ['nous finirons', 0], ['vous serez', 0], ['il chantait', 1], ['nous finissions', 1], ['vous étiez', 1]],
        'Au futur, on entend [r] avant la terminaison : chanter-a. L’imparfait a -ait, -ions, -iez.'),
      ask(FUT, 'Quel son entend-on toujours au futur avant la terminaison ?', ['Le son [r]', ['Le son [s]', 'Le son [s] n’est pas la marque du futur.'], ['Le son [è] de -ais', '-ais est une terminaison de l’imparfait.']], 'Je chanterai, je finirai, je prendrai : on entend toujours [r].'),
      ask(FUT, 'Quelle forme complète « Vous … contents du spectacle. » (être, futur) ?', ['serez', ['êtes', '« Êtes » est le présent.'], ['étrez', 'Au futur, « être » devient « ser- ».']], 'Être au futur : je serai, tu seras, il sera, nous serons, vous serez, ils seront.'),
      ask(FUT, 'Quelle forme de « pouvoir » est correcte au futur ?', ['je pourrai', ['je pouvrai', 'Au futur, « pouvoir » devient « pourr- ».'], ['je pourai', 'Il faut deux « r » : je pourrai.']], 'Pouvoir au futur : je pourrai, avec deux « r ».',
        { alt: ask(FUT, 'Quelle forme de « voir » est correcte avec « nous » au futur ?', ['nous verrons', ['nous voirons', 'Au futur, « voir » devient « verr- ».'], ['nous verons', 'Il faut deux « r » : nous verrons.']], 'Voir au futur : je verrai, nous verrons.') }),
      order(FUT, 'L’été prochain, nous partirons à la mer.', '« Partirons » est au futur : l’action se passera plus tard.'),
    ],
  }),

  prog(7, 'Le participe présent', {
    fiche: [
      { title: 'Qu’est-ce que c’est ?', icon: '🏃', lines: ['C’est une forme du verbe qui se termine toujours par -ant.', 'Il est invariable : il ne s’accorde jamais.'], ex: ['En rentrant, Lina a vu Calinette.'] },
      { title: 'Comment le former ?', icon: '🔧', lines: ['Je prends le radical de « nous » au présent et j’ajoute -ant.', 'nous chantons → chantant ; nous finissons → finissant ; nous prenons → prenant.'] },
      { title: 'Trois exceptions', icon: '⚠️', lines: ['être → étant ; avoir → ayant ; savoir → sachant.'] },
      { title: 'Le gérondif', icon: '🔗', lines: ['C’est le participe présent précédé de « en » : en marchant, en souriant.', 'Il dit souvent ce qui se passe en même temps.', 'Il aide aussi à trouver le groupe : en rougissant (2e groupe), en courant (3e groupe).'] },
    ],
    items: [
      ask(PPR, 'Quel est le participe présent de « finir » ?', ['finissant', ['finant', 'On part de « nous finissons » : le radical est « finiss- ».'], ['finisant', 'Il faut deux « s » : finissant.']], 'Nous finissons → finissant.'),
      ask(PPR, 'Quel est le participe présent de « avoir » ?', ['ayant', ['avant', '« Avant » est une préposition de temps.'], ['avoyant', 'Ce mot n’existe pas.']], 'Avoir fait partie des trois exceptions : ayant.'),
      ask(PPR, 'Quel est le participe présent de « manger » ?', ['mangeant', ['mangant', 'Il faut garder le « e » pour le son [j].'], ['mangent', '« Mangent » est le présent avec « ils ».']], 'Nous mangeons → mangeant.',
        { alt: ask(PPR, 'Quel est le participe présent de « commencer » ?', ['commençant', ['commencant', 'Sans cédille, on lirait « commenkant ».'], ['commenceant', 'Pour -cer, on met une cédille, pas un « e ».']], 'Nous commençons → commençant.') }),
      ask(PPR, 'Par quoi se termine toujours le participe présent ?', ['-ant', ['-ent', '-ent est la terminaison du présent avec « ils ».'], ['-é', '-é est la terminaison du participe passé du 1er groupe.']], 'Chantant, finissant, prenant : toujours -ant.'),
      ask(PPR, 'Quelle phrase contient un gérondif ?', ['Lina sourit en caressant Lucie.', ['Lina a caressé Lucie.', '« Caressé » est un participe passé.'], ['Lina caresse Lucie.', '« Caresse » est au présent.']], '« En caressant » : « en » + participe présent, c’est un gérondif.'),
      ask(PPR, 'Quelle phrase est bien écrite ?', ['Les enfants, riant aux éclats, couraient.', ['Les enfants, riants aux éclats, couraient.', 'Le participe présent est invariable : pas de « s ».'], ['Les enfants, riente aux éclats, couraient.', 'Ce mot n’existe pas : on écrit « riant ».']], 'Le participe présent ne s’accorde pas : riant.'),
      sort(PPR, 'Ce verbe en -ir est-il du 2e ou du 3e groupe ? Pense au participe présent.', ['2e groupe', '3e groupe'], [['grandir', 0], ['bâtir', 0], ['obéir', 0], ['dormir', 1], ['sentir', 1], ['venir', 1]],
        'En grandissant, en bâtissant, en obéissant : 2e groupe. En dormant, en sentant, en venant : 3e groupe.'),
      match(PPR, 'Relie chaque verbe à son participe présent.', [['être', 'étant'], ['savoir', 'sachant'], ['voir', 'voyant'], ['faire', 'faisant']], 'Être et savoir sont des exceptions. Nous voyons → voyant ; nous faisons → faisant.'),
      ask(PPR, 'Quel est le participe présent de « prendre » ?', ['prenant', ['prendant', 'On part de « nous prenons » : le radical est « pren- ».'], ['prennent', '« Prennent » est le présent avec « ils ».']], 'Nous prenons → prenant.'),
      order(PPR, 'En arrivant au manège, Lina salue son moniteur.', '« En arrivant » est un gérondif : il dit ce qui se passe en même temps.'),
    ],
  }),

  prog(8, 'Les accords dans le groupe nominal', {
    fiche: [
      { title: 'La règle', icon: '🤝', lines: ['Dans le groupe nominal, le déterminant et l’adjectif s’accordent en genre et en nombre avec le nom.'], ex: ['un petit chat, une petite chatte, des petits chats, des petites chattes'] },
      { title: 'Le féminin des adjectifs', icon: '♀️', lines: ['En général, j’ajoute « e » : grand → grande.', 'Un adjectif en -e ne change pas : rapide.', '-er → -ère : léger → légère. -eux → -euse : heureux → heureuse. -if → -ive : sportif → sportive.', 'Parfois, je double la consonne : bon → bonne, gentil → gentille.'] },
      { title: 'Le pluriel des adjectifs', icon: '➕', lines: ['En général, j’ajoute « s » : vert → verts.', '-eau → -eaux : beau → beaux. -al → -aux : amical → amicaux.', 'Un adjectif en -s ou en -x ne change pas : un gros sac, des gros sacs.'] },
      { title: 'Deux noms', icon: '👫', lines: ['Un adjectif qui précise un nom masculin et un nom féminin se met au masculin pluriel.'], ex: ['un chat et une souris blancs'] },
    ],
    items: [
      ask(GN, 'Quelle forme complète « une jument … » (courageux) ?', ['courageuse', ['courageuxe', '-eux devient -euse au féminin.'], ['courageux', '« Jument » est féminin : il faut accorder.']], 'Les adjectifs en -eux font -euse au féminin.'),
      ask(GN, 'Quelle forme complète « de … paysages » (beau) ?', ['beaux', ['beaus', '-eau fait -eaux au pluriel.'], ['belles', '« Paysages » est masculin.']], 'Masculin pluriel de beau : beaux.'),
      ask(GN, 'Quelle forme complète « une amie … » (gentil) ?', ['gentille', ['gentile', 'On double le « l » : gentille.'], ['gentil', '« Amie » est féminin : il faut accorder.']], 'Gentil → gentille : on double le « l » et on ajoute « e ».'),
      ask(GN, 'Quelle forme complète « des conseils … » (amical) ?', ['amicaux', ['amicals', '-al devient -aux : amicaux.'], ['amicales', '« Conseils » est masculin.']], 'Les adjectifs en -al font -aux au masculin pluriel.'),
      ask(GN, 'Quel groupe nominal est bien accordé ?', ['des chattes noires', ['des chattes noirs', '« Chattes » est féminin : noires.'], ['des chattes noire', 'Il y a plusieurs chattes : il faut un « s ».']], 'Féminin pluriel : on ajoute « e » et « s ».',
        { alt: ask(GN, 'Quel groupe nominal est bien accordé ?', ['de longues balades', ['de longs balades', '« Balade » est féminin : longues.'], ['de longue balades', 'Il y a plusieurs balades : longues.']], 'Long → longue → longues.') }),
      sort(GN, 'Comment forme-t-on le féminin de cet adjectif ?', ['J’ajoute « e »', 'Je change la fin'], [['grand', 0], ['bleu', 0], ['joli', 0], ['sportif', 1], ['léger', 1], ['heureux', 1]],
        'Grande, bleue, jolie : on ajoute « e ». Sportive, légère, heureuse : la fin change.'),
      ask(GN, 'Quelle forme complète « un chat et une souris … » (blanc) ?', ['blancs', ['blanches', 'Avec un nom masculin et un nom féminin, l’adjectif se met au masculin pluriel.'], ['blanc', 'Il y a deux animaux : il faut le pluriel.']], 'Un nom masculin + un nom féminin : masculin pluriel.'),
      match(GN, 'Relie chaque adjectif masculin à son féminin.', [['léger', 'légère'], ['vif', 'vive'], ['bon', 'bonne'], ['doux', 'douce']], '-er → -ère, -if → -ive, on double le « n », et doux devient douce.'),
      ask(GN, 'Quelle forme complète « des sacs … » (gros) ?', ['gros', ['grosses', '« Sacs » est masculin.'], ['grosx', 'Un adjectif en -s ne change pas au pluriel.']], 'Gros finit déjà par « s » : il ne change pas.'),
      order(GN, 'Les petites juments grises dorment.', 'Le déterminant, les adjectifs et le nom sont au féminin pluriel.'),
    ],
  }),

  prog(9, 'L’accord du participe passé', {
    fiche: [
      { title: 'Trois cas', icon: '🧭', lines: ['Employé seul, le participe passé s’accorde comme un adjectif : des feuilles tombées.', 'Avec être, il s’accorde avec le sujet : elles sont tombées.', 'Avec avoir, il ne s’accorde pas avec le sujet : elles ont mangé.'] },
      { title: 'Comment faire ?', icon: '🔎', lines: ['Je regarde s’il y a un auxiliaire, et lequel.', 'Avec être, je cherche le sujet pour accorder.'] },
      { title: '-é ou -er ?', icon: '💡', lines: ['Je remplace par « vendu » ou « vendre ».', 'Elles ont vendu → elles ont mangé. Il faut vendre → il faut manger.'] },
    ],
    items: [
      ask(PPA, 'Quelle phrase est correcte ?', ['Les filles ont mangé.', ['Les filles ont mangées.', 'Avec avoir, le participe passé ne s’accorde pas avec le sujet.'], ['Les filles ont mangés.', 'Avec avoir, pas d’accord avec le sujet.']], 'Avec l’auxiliaire avoir, le participe passé ne s’accorde pas avec le sujet.'),
      ask(PPA, 'Quelle forme complète « Les feuilles … couvrent le sol. » (tomber) ?', ['tombées', ['tombé', 'Employé seul, il s’accorde comme un adjectif : féminin pluriel.'], ['tombés', '« Feuilles » est féminin : -ées.']], 'Sans auxiliaire, le participe passé s’accorde avec le nom « feuilles ».'),
      ask(PPA, 'Quelle forme complète « Mes cousines sont … » (venir) ?', ['venues', ['venu', 'Avec être, on accorde avec le sujet féminin pluriel.'], ['venus', '« Cousines » est féminin.']], 'Avec être, accord avec « mes cousines » : -ues.'),
      ask(PPA, 'Quelle forme complète « Elles ont … le gâteau. » (partager) ?', ['partagé', ['partagées', 'Avec avoir, pas d’accord avec le sujet.'], ['partager', 'Remplace par « vendu » : elles ont vendu. Il faut le participe passé.']], 'Avec avoir, pas d’accord avec le sujet : partagé.'),
      sort(PPA, 'Le participe passé s’accorde-t-il avec le sujet ?', ['Oui (avec être)', 'Non (avec avoir)'], [['Elles sont parties.', 0], ['Ils sont arrivés.', 0], ['La porte est fermée.', 0], ['Elles ont chanté.', 1], ['Ils ont couru.', 1], ['Lina a gagné.', 1]],
        'Avec être, accord avec le sujet. Avec avoir, pas d’accord avec le sujet.'),
      ask(PPA, 'Quelle forme complète « Une porte … grince. » (ouvrir) ?', ['ouverte', ['ouvert', 'Employé seul, il s’accorde avec « porte », féminin.'], ['ouvertes', 'Il y a une seule porte.']], 'Sans auxiliaire, il s’accorde comme un adjectif : une porte ouverte.'),
      ask(PPA, 'Quelle forme complète « Nous avons … nos chevaux. » (soigner) ?', ['soigné', ['soignés', 'Avec avoir, pas d’accord avec le sujet « nous ».'], ['soigner', 'Remplace par « vendu » : nous avons vendu. C’est le participe passé : soigné.']], 'Avec avoir, le participe passé reste « soigné ».',
        { alt: ask(PPA, 'Quelle forme complète « Tu as … ta chambre. » (ranger) ?', ['rangé', ['ranger', 'Remplace par « vendu » : tu as vendu. C’est le participe passé : rangé.'], ['rangés', 'Avec avoir, pas d’accord avec le sujet.']], 'Après « as », on écrit le participe passé : rangé.') }),
      ask(PPA, 'Quelle forme complète « Ma sœur est … tard. » (rentrer) ?', ['rentrée', ['rentré', 'Avec être, on accorde avec « ma sœur », féminin.'], ['rentrer', 'Après « est », il faut le participe passé, pas l’infinitif.']], 'Avec être, accord avec le sujet : rentrée.'),
      match(PPA, 'Relie chaque début de phrase à la bonne fin.', [['Les chattes sont', 'sorties.'], ['Les chattes ont', 'miaulé.'], ['Le chat est', 'sorti.'], ['Les chats sont', 'sortis.']], 'Avec être, accord avec le sujet. Avec avoir, pas d’accord.'),
      order(PPA, 'Les juments sont rentrées à l’écurie.', 'Avec être, « rentrées » s’accorde avec « les juments ».'),
    ],
  }),

  prog(10, 'Les homophones grammaticaux', {
    fiche: [
      { title: 'a ou à ?', icon: '🅰️', lines: ['a : verbe avoir, je peux dire « avait ».', 'à : préposition, je ne peux pas dire « avait ».'], ex: ['Lina a un cheval. Elle va à l’écurie.'] },
      { title: 'et ou est ?', icon: '🔗', lines: ['est : verbe être, je peux dire « était ».', 'et : relie deux mots, je peux dire « et puis ».'] },
      { title: 'son ou sont ? on ou ont ?', icon: '👥', lines: ['sont : verbe être, je peux dire « étaient ». son : je peux dire « mon ».', 'ont : verbe avoir, je peux dire « avaient ». on : je peux dire « il ».'] },
      { title: 'ou ou où ? ces ou ses ? ce ou se ?', icon: '🧩', lines: ['ou : je peux dire « ou bien ». où : indique un lieu ou un moment.', 'ses : à lui, à elle (son, sa). ces : je montre (ce, cette).', 'se : devant un verbe (il se lave). ce : devant un nom (ce cheval).'] },
    ],
    items: [
      ask(HOMO, 'Quel mot complète « Calinette … faim. » ?', ['a', ['à', 'On peut dire « Calinette avait faim » : c’est le verbe avoir, sans accent.'], ['as', '« As » va avec « tu ».']], 'Je peux dire « avait » : j’écris « a ».',
        { alt: ask(HOMO, 'Quel mot complète « Mon cheval … soif. » ?', ['a', ['à', 'On peut dire « mon cheval avait soif » : c’est le verbe avoir.'], ['ah', '« Ah » est une exclamation.']], 'Je peux dire « avait » : j’écris « a ».') }),
      ask(HOMO, 'Quel mot complète « Lina va … la piscine. » ?', ['à', ['a', 'On ne peut pas dire « Lina va avait la piscine » : ce n’est pas le verbe avoir.'], ['as', '« As » est le verbe avoir avec « tu ».']], 'Impossible de dire « avait » : c’est la préposition « à ».'),
      ask(HOMO, 'Quel mot complète « Le poney … très calme. » ?', ['est', ['et', 'On peut dire « le poney était très calme » : c’est le verbe être.'], ['ai', '« Ai » est le verbe avoir avec « je ».']], 'Je peux dire « était » : j’écris « est ».'),
      ask(HOMO, 'Quel mot complète « Mes amies … en retard. » ?', ['sont', ['son', 'On peut dire « étaient en retard » : c’est le verbe être.'], ['sons', '« Sons » est un nom : des bruits.']], 'Je peux dire « étaient » : j’écris « sont ».'),
      ask(HOMO, 'Quel mot complète « … ira au manège demain. » ?', ['On', ['Ont', '« Ont » est le verbe avoir : on ne peut pas dire « avaient ira ».']], 'Je peux dire « il ira » : j’écris « on ».'),
      ask(HOMO, 'Quel mot complète « … est mon cahier ? » ?', ['Où', ['Ou', 'On demande un lieu : il faut l’accent.']], 'On demande le lieu : « où », avec un accent.'),
      ask(HOMO, 'Quel mot complète « Le chevalier prend … armes. » ?', ['ses', ['ces', 'Les armes sont à lui : « ses », comme « son, sa ».'], ['c’est', '« C’est » veut dire « cela est ».']], 'Les armes sont à lui : ses.'),
      ask(HOMO, 'Quel mot complète « Il … lave les mains. » ?', ['se', ['ce', 'Devant le verbe « lave », il faut « se ».'], ['ceux', '« Ceux » est un pronom, il désigne des personnes ou des choses.']], 'Devant un verbe pronominal : se.'),
      sort(HOMO, 'Quel mot faut-il écrire à la place des points ?', ['a', 'à'], [['Elle … onze ans.', 0], ['Il … perdu sa clé.', 0], ['Mon frère … un vélo.', 0], ['Je vais … Namur.', 1], ['une tarte … la pomme', 1], ['Il pense … toi.', 1]],
        'Si je peux dire « avait », j’écris « a ». Sinon, j’écris « à ».'),
      match(HOMO, 'Relie chaque mot à son astuce.', [['est', 'était'], ['sont', 'étaient'], ['ont', 'avaient'], ['a', 'avait']], 'Pour reconnaître le verbe être ou avoir, je le mets à l’imparfait.'),
    ],
  }),

  prog(11, 'Les mots : familles, préfixes, suffixes, sens', {
    fiche: [
      { title: 'La famille de mots', icon: '🌳', lines: ['Ce sont des mots construits à partir du même radical : terre, terrain, enterrer, souterrain.', 'Elle aide à trouver une lettre muette : grand → grande.'] },
      { title: 'Le préfixe et le suffixe', icon: '🧱', lines: ['Le préfixe se place devant le radical : refaire, décoller, inconnu, prévoir.', 'Le suffixe se place après le radical : jardinier, chanteur, lentement.'] },
      { title: 'Sens propre et sens figuré', icon: '🎭', lines: ['Sens propre : le premier sens, concret : il a les mains froides.', 'Sens figuré : un sens imagé : un accueil froid, pas chaleureux.'] },
      { title: 'Le dictionnaire', icon: '📖', lines: ['Les mots sont rangés dans l’ordre alphabétique.', 'Les mots repères en haut de la page aident à chercher vite.'] },
    ],
    items: [
      ask(MOTS, 'Quel mot appartient à la famille de « cheval » ?', ['chevalier', ['chevet', 'Le chevet est le côté du lit où se met la tête.'], ['chevelure', 'La chevelure, ce sont les cheveux.']], 'Chevalier, chevaucher et cheval ont le même radical.'),
      ask(MOTS, 'Quel mot appartient à la famille de « dent » ?', ['dentiste', ['danse', '« Danse » commence par le même son, mais n’a rien à voir avec les dents.'], ['dindon', 'Le dindon est un oiseau.']], 'Le dentiste soigne les dents : dent, dentiste, dentifrice.'),
      ask(MOTS, 'Quel est le préfixe dans « refaire » ?', ['re-', ['-faire', '« Faire » est le radical.'], ['ref-', 'Le préfixe est « re- », qui veut dire « encore ».']], 'Refaire = faire encore : le préfixe est « re- ».'),
      ask(MOTS, 'Quel suffixe ajouté à « jardin » donne un nom de métier ?', ['-ier', ['-ment', '« Jardinement » n’existe pas.'], ['-able', 'Un mot en -able n’est pas une personne.']], 'Jardin + -ier = jardinier.'),
      ask(MOTS, 'Dans « Il a un cœur de pierre. », dans quel sens est employé le mot « pierre » ?', ['Au sens figuré', ['Au sens propre', 'Son cœur n’est pas vraiment fait de pierre !']], 'C’est une image : il est dur, sans pitié. C’est le sens figuré.'),
      sort(MOTS, 'Ce mot est-il employé au sens propre ou au sens figuré ?', ['Sens propre', 'Sens figuré'], [['Je bois de l’eau froide.', 0], ['Le chat dort dans son panier.', 0], ['Le cheval mange une pomme.', 0], ['Elle a un caractère de cochon.', 1], ['Il pleut des cordes.', 1], ['Elle dévore les livres.', 1]],
        'Sens propre : ce qui se passe vraiment. Sens figuré : une image (il ne pleut pas vraiment des cordes).'),
      ask(MOTS, 'Quel mot vient en premier dans l’ordre alphabétique ?', ['cheval', ['chevreuil', 'Cheva… et chevr… : « a » vient avant « r ».'], ['chien', 'Che… vient avant chi… : « e » vient avant « i ».']], 'On compare lettre par lettre : cheval, chevreuil, chien.'),
      match(MOTS, 'Relie chaque préfixe à son sens.', [['re-', 'encore, de nouveau'], ['in-', 'le contraire'], ['pré-', 'avant'], ['sous-', 'en dessous']], 'Refaire, inconnu, prévoir, sous-marin.'),
      ask(MOTS, 'Comment savoir que « grand » se termine par un « d » muet ?', ['Je pense à « grande ».', ['Je l’entends à la fin.', 'On n’entend pas le « d » dans « grand ».'], ['Je mets un « t » par habitude.', 'On ne devine pas : le féminin « grande » montre le « d ».']], 'Le féminin ou un mot de la famille fait entendre la lettre muette.'),
      order(MOTS, 'Le jardinier arrose les fleurs du parc.', '« Jardinier » = jardin + le suffixe -ier : c’est un métier.'),
    ],
  }),

  prog(12, 'La ponctuation et le dialogue', {
    fiche: [
      { title: 'Les signes de fin', icon: '⏹️', lines: ['Le point termine une phrase déclarative.', 'Le point d’interrogation termine une question.', 'Le point d’exclamation exprime un sentiment ou un ordre fort.', 'Les points de suspension montrent que la phrase est inachevée.'] },
      { title: 'Dans la phrase', icon: '✒️', lines: ['La virgule sépare les éléments d’une énumération ou un complément déplacé.', 'Les deux points annoncent une explication, une liste ou des paroles.'] },
      { title: 'Le dialogue', icon: '💬', lines: ['Les guillemets « » ouvrent et ferment le dialogue.', 'Le tiret signale qu’un autre personnage parle.', 'Le verbe de parole (dit, demanda, répondit…) indique qui parle.'], ex: ['Lina demanda : « Tu viens au manège ? »', '— Oui, répondit son frère.'] },
    ],
    items: [
      ask(PONCT, 'Quel signe annonce les paroles d’un personnage ?', ['Les deux points', ['La virgule', 'La virgule sépare des mots ; elle n’annonce pas des paroles.'], ['Le point', 'Le point termine la phrase.']], 'Lina demanda : « … » Les deux points annoncent les paroles.'),
      ask(PONCT, 'Que signale un tiret dans un dialogue ?', ['Un autre personnage prend la parole.', ['La fin de l’histoire.', 'Le tiret apparaît au milieu du dialogue.'], ['Une question.', 'Une question se reconnaît au point d’interrogation.']], 'Chaque nouveau tiret = un nouveau personnage qui parle.'),
      ask(PONCT, 'Quelle phrase est bien ponctuée ?', ['J’ai acheté des pommes, des poires et des prunes.', ['J’ai acheté des pommes des poires et des prunes.', 'Dans une énumération, on sépare les éléments par des virgules.'], ['J’ai acheté, des pommes des poires, et des prunes.', 'On ne sépare pas le verbe de son complément par une virgule.']], 'Virgule entre les éléments, et « et » avant le dernier.'),
      ask(PONCT, 'Quel signe termine la phrase « Quelle belle surprise » ?', ['!', ['?', 'Ce n’est pas une question : on exprime la joie.'], ['.', 'La phrase exprime un sentiment fort.']], 'Un sentiment fort se termine par un point d’exclamation.'),
      ask(PONCT, 'Quel mot est un verbe de parole ?', ['répondit', ['galopa', 'Galoper est un verbe de mouvement.'], ['mangea', 'Manger est un verbe d’action.']], 'Dire, demander, répondre, crier, chuchoter… sont des verbes de parole.'),
      sort(PONCT, 'Quel signe faut-il à la fin de la phrase ?', ['Point', 'Point d’interrogation', 'Point d’exclamation'], [['Le chat dort sur le lit', 0], ['Il pleut depuis ce matin', 0], ['Où est ma brosse', 1], ['Viens-tu demain', 1], ['Quel joli poney', 2], ['Au secours', 2]],
        'Un fait : point. Une question : point d’interrogation. Un sentiment ou un appel : point d’exclamation.'),
      ask(PONCT, 'À quoi servent les guillemets « » dans un récit ?', ['À encadrer les paroles des personnages', ['À poser une question', 'Pour une question, on utilise le point d’interrogation.'], ['À séparer une énumération', 'On sépare une énumération avec des virgules.']], 'Les guillemets ouvrent et ferment les paroles.'),
      match(PONCT, 'Relie chaque signe à son rôle.', [['…', 'la phrase est inachevée'], [':', 'annonce une explication'], [',', 'sépare des éléments'], ['?', 'pose une question']], 'Chaque signe a son rôle : il aide le lecteur à comprendre.'),
      ask(PONCT, 'Quelle phrase est bien écrite ?', ['Lina cria : « Attention, Calinette ! »', ['Lina cria « Attention, Calinette ! »', 'Il manque les deux points avant les guillemets.'], ['Lina cria : Attention, Calinette !', 'Il manque les guillemets autour des paroles.']], 'Verbe de parole, deux points, puis les paroles entre guillemets.'),
      ask(PONCT, 'Quel signe montre que la phrase est inachevée ?', ['Les points de suspension', ['Le point', 'Le point termine une phrase complète.'], ['La virgule', 'La virgule est au milieu de la phrase.']], 'Les points de suspension… laissent la phrase en suspens.'),
    ],
  }),

  prog(13, 'Lire : les genres de textes', {
    fiche: [
      { title: 'Raconter', icon: '📚', lines: ['Le récit, le conte, la fable et la bande dessinée racontent une histoire avec des personnages.', 'Le conte commence souvent par « Il était une fois ».', 'La fable se termine souvent par une morale.'] },
      { title: 'Informer', icon: '🔍', lines: ['Le texte documentaire donne des informations vraies : un article, une page d’encyclopédie.'] },
      { title: 'Dire comment faire', icon: '🧁', lines: ['La recette, le mode d’emploi et la règle du jeu expliquent comment faire.', 'Les verbes y sont souvent à l’impératif ou à l’infinitif.'] },
      { title: 'Le poème', icon: '🎵', lines: ['Il est écrit en vers, souvent avec des rimes.'] },
    ],
    items: [
      ask(GENRE, 'Quel genre de texte commence souvent par « Il était une fois » ?', ['Le conte', ['La recette', 'Une recette commence par la liste des ingrédients.'], ['Le documentaire', 'Un documentaire donne des informations vraies.']], '« Il était une fois » ouvre souvent un conte.'),
      ask(GENRE, 'Quel texte sert à donner des informations sur les chevaux ?', ['Un texte documentaire', ['Une fable', 'Une fable raconte une histoire avec une morale.'], ['Un poème', 'Un poème joue avec les mots et les rimes.']], 'Le texte documentaire informe.'),
      ask(GENRE, 'Dans quel texte trouve-t-on « Mélangez la farine et les œufs. » ?', ['Une recette', ['Un conte', 'Un conte raconte une histoire.'], ['Un poème', 'Un poème est écrit en vers.']], 'Un verbe à l’impératif qui dit quoi faire : c’est une recette.'),
      sort(GENRE, 'Ce texte raconte-t-il, informe-t-il ou dit-il comment faire ?', ['Raconter', 'Informer', 'Dire comment faire'], [['un conte', 0], ['une bande dessinée', 0], ['un article sur les chats', 1], ['une page d’encyclopédie', 1], ['une recette de crêpes', 2], ['une règle de jeu', 2]],
        'Chaque genre de texte a son but : raconter, informer, ou expliquer comment faire.'),
      ask(GENRE, 'Comment appelle-t-on une ligne d’un poème ?', ['Un vers', ['Un paragraphe', 'Le paragraphe appartient aux textes écrits en prose.'], ['Une rime', 'La rime est le son répété à la fin des vers.']], 'Un poème est fait de vers.'),
      ask(GENRE, 'Qu’apprend-on souvent à la fin d’une fable ?', ['Une morale', ['Une recette', 'Une recette dit comment cuisiner.'], ['Un mode d’emploi', 'Le mode d’emploi explique comment utiliser un objet.']], 'La morale est la leçon de la fable.'),
      ask(GENRE, 'Dans une consigne, quel mot dit ce qu’il faut faire ?', ['Le verbe, comme « souligne »', ['Le titre', 'Le titre annonce le sujet, pas la tâche.'], ['Le numéro', 'Le numéro dit seulement l’ordre des exercices.']], 'Entoure, souligne, relie, complète : le verbe dit ce qu’il faut faire.'),
      match(GENRE, 'Relie chaque texte à son but.', [['une recette', 'dire comment faire'], ['un conte', 'raconter une histoire'], ['un documentaire', 'informer'], ['un poème', 'jouer avec les mots']], 'Le but du texte aide à savoir comment le lire.'),
      ask(GENRE, 'Quel mot rime avec « jument » ?', ['doucement', ['jumelle', '« Jumelle » se termine par le son [èl].'], ['jupe', '« Jupe » commence pareil, mais la rime se trouve à la fin du mot.']], 'Jument et doucement se terminent par le même son [an].'),
      ask(GENRE, 'Quels verbes trouve-t-on souvent dans une recette ?', ['Des verbes à l’impératif ou à l’infinitif', ['Des verbes au passé composé', 'Le passé composé raconte ce qui est fini.'], ['Des verbes à l’imparfait', 'L’imparfait décrit le passé.']], 'Mélangez, verser, cuire : on dit quoi faire.'),
    ],
  }),
  // ---------- Orthographe (programme de 5e primaire) ----------
  prog(14, 'Orthographe : les accents sur le « e »', {
    fiche: [
      { title: 'Trois accents', icon: '✏️', lines: ['L’accent aigu : é, comme dans « été ».', 'L’accent grave : è, comme dans « mère ».', 'L’accent circonflexe : ê, comme dans « forêt ».'] },
      { title: 'Quand le « e » n’a pas d’accent', icon: '🚫', lines: ['Devant une consonne double : belle, terre, chouette.', 'Devant un « x » : exemple, examen.', 'Quand la consonne qui suit est dans la même syllabe : mer, sec, cerf.'] },
      { title: 'Accent grave ou aigu ?', icon: '⚖️', lines: ['On met « è » quand la syllabe suivante contient un « e » muet : mère, chèvre, fidèle.', 'On met « é » à la fin d’une syllabe : é-lé-phant, é-cu-rie.'], ex: ['Une chèvre. Un élève.'] },
    ],
    items: [
      ask('Les accents', 'Quel mot est bien écrit ?', ['la rivière', ['la riviére', 'La syllabe suivante « re » contient un « e » muet : on met un accent grave.'], ['la riviere', 'Sans accent, on lirait « riv-ieur ». Le son [è] demande ici un accent grave.']], 'Ri-viè-re : avant une syllabe avec « e » muet, on écrit « è ».'),
      ask('Les accents', 'Quel mot est bien écrit ?', ['la terre', ['la tèrre', 'Devant une consonne double, le « e » ne prend jamais d’accent.'], ['la térre', 'Devant « rr », pas d’accent : le son [è] est déjà là.']], 'Devant une consonne double, le « e » n’a pas d’accent.'),
      ask('Les accents', 'Quel mot est bien écrit ?', ['un exemple', ['un éxemple', 'Devant un « x », le « e » ne prend pas d’accent.'], ['un èxemple', 'Devant « x », jamais d’accent sur le « e ».']], 'Le « e » devant un « x » se lit [è] sans accent : exemple, examen.'),
      ask('Les accents', 'Quel mot est bien écrit ?', ['une écurie', ['une ecurie', 'On entend [é] au début : il faut l’accent aigu.'], ['une ècurie', 'L’accent grave fait [è] ; on entend [é].']], 'É-cu-rie : le son [é] en fin de syllabe s’écrit « é ».'),
      ask('Les accents', 'Quel mot porte un accent circonflexe ?', ['la fête', ['la fète', 'Ce mot s’écrit avec « ê ». On pense à « festin », avec un « s » ancien.'], ['la féte', 'On entend [è], pas [é], et le mot prend « ê ».']], 'Fête, forêt, tête : l’accent circonflexe remplace souvent un ancien « s » (festin, forestier).'),
      sort('Les accents', 'Range les mots selon leur accent.', ['é', 'è', 'ê'], [['un élève (le premier e)', 0], ['le café', 0], ['la mère', 1], ['une chèvre', 1], ['la forêt', 2], ['la tête', 2]], 'é : son [é]. è : son [è] devant une syllabe muette. ê : souvent un ancien « s ».'),
      ask('Les accents', 'Pourquoi « belle » s’écrit sans accent ?', ['À cause de la consonne double « ll »', ['Parce que c’est un adjectif', 'La classe du mot ne change rien ; c’est la lettre qui suit qui compte.'], ['Parce qu’il est féminin', 'Le genre ne change rien à l’accent.']], 'Devant une consonne double, le « e » se lit [è] sans accent.'),
      ask('Les accents', 'Quel mot est bien écrit ?', ['la mer', ['la mèr', 'Le « r » est dans la même syllabe : pas d’accent.'], ['la mér', 'La syllabe se termine par « r » : le « e » n’a pas d’accent.']], 'Mer : la consonne qui suit est dans la même syllabe, donc pas d’accent.'),
      match('Les accents', 'Relie chaque mot à son accent.', [['une flèche', 'accent grave'], ['l’été', 'accent aigu'], ['une guêpe', 'accent circonflexe'], ['une pelle', 'pas d’accent']], 'Fl-è-che, é-té, gu-ê-pe, pe-lle (consonne double).'),
      ask('Les accents', 'Quelle phrase est bien écrite ?', ['Mon frère préfère le thé.', ['Mon frére préfère le thé.', 'Frè-re : la syllabe suivante contient un « e » muet, donc « è ».'], ['Mon frère préfére le thé.', 'Pré-fè-re : avant la syllabe muette « re », on met « è ».']], 'Frère et préfère : « è » devant la syllabe muette « re ».'),
    ],
  }),

  prog(15, 'Orthographe : s, ss, c, ç', {
    fiche: [
      { title: 'Le son [s]', icon: '🐍', lines: ['« s » au début d’un mot : sac, souris.', '« ss » entre deux voyelles : poisson, tasse.', '« c » devant e, i, y : cerise, cinéma, cygne.', '« ç » devant a, o, u : garçon, leçon, reçu.'] },
      { title: 'Le son [z]', icon: '🐝', lines: ['Un seul « s » entre deux voyelles fait [z] : poison, maison, rose.'], ex: ['poisson [s] / poison [z]', 'un dessert [s] / un désert [z]'] },
      { title: 'La cédille', icon: '🪝', lines: ['Sans cédille, « c » devant a, o, u fait [k] : carte, col, cube.', 'La cédille le transforme en [s] : ça, garçon, déçu.'] },
    ],
    items: [
      ask('Les sons s et z', 'Quel mot est bien écrit ?', ['un garçon', ['un garcon', 'Sans cédille, « co » se lit [ko] : « gar-kon ».'], ['un garsson', 'Devant « o », le son [s] s’écrit « ç » dans ce mot.']], 'Garçon : « ç » devant « o » pour entendre [s].'),
      ask('Les sons s et z', 'Quel mot fait entendre le son [z] ?', ['la maison', ['la tasse', '« ss » fait toujours [s].'], ['le sac', 'Le « s » au début du mot fait [s].']], 'Un seul « s » entre deux voyelles fait [z] : mai-son.'),
      ask('Les sons s et z', 'Comment écrire le mot qui désigne l’animal qui nage ?', ['poisson', ['poison', 'Avec un seul « s », on lit [z] : c’est le produit dangereux !'], ['poiçon', 'Devant « o », on utilise « ç » seulement dans certains mots ; ici, c’est « ss ».']], 'Poisson : « ss » entre deux voyelles pour garder le son [s].'),
      ask('Les sons s et z', 'Quel mot est bien écrit ?', ['une leçon', ['une lecon', 'Sans cédille, on lirait « le-kon ».'], ['une lesson', '« Lesson » est un mot anglais ; en français, on écrit « leçon ».']], 'Le-çon : la cédille donne le son [s] devant « o ».'),
      ask('Les sons s et z', 'Quel mot est bien écrit ?', ['une cerise', ['une serise', 'Ce mot s’écrit avec « c » : le « c » devant « e » fait déjà [s].'], ['une çerise', 'On ne met jamais de cédille devant « e » ou « i ».']], 'Devant e et i, le « c » fait [s] sans cédille.'),
      sort('Les sons s et z', 'Entends-tu [s] ou [z] dans ces mots ?', ['[s]', '[z]'], [['un poisson', 0], ['une glace', 0], ['un maçon', 0], ['une rose', 1], ['le désert', 1], ['un oiseau', 1]], 'Un seul « s » entre deux voyelles fait [z] ; ss, c (e, i) et ç font [s].'),
      ask('Les sons s et z', 'Pourquoi met-on une cédille dans « il reçoit » ?', ['Pour lire [s] devant le « o »', ['Pour faire joli', 'La cédille change le son : sans elle, on lirait « re-koit ».'], ['Parce que c’est un verbe', 'La cédille dépend de la voyelle qui suit, pas de la classe du mot.']], 'Devant a, o, u, le « c » a besoin d’une cédille pour faire [s].'),
      match('Les sons s et z', 'Relie chaque mot à la règle qui l’explique.', [['un cygne', 'c devant y fait [s]'], ['une tasse', 'ss entre deux voyelles'], ['un reçu', 'ç devant u'], ['une valise', 's entre deux voyelles fait [z]']], 'Chaque écriture du son a sa règle.'),
      ask('Les sons s et z', 'Quel mot complète la phrase « Calinette dort dans le … du salon. » ?', ['coussin', ['cousin', 'Un cousin est un membre de la famille ; et le « s » seul fait [z].'], ['couçin', 'On ne met pas de cédille devant « i ».']], 'Cous-sin : « ss » pour garder le son [s] entre deux voyelles.'),
      ask('Les sons s et z', 'Quel mot est bien écrit ?', ['un glaçon', ['un glasson', 'Ce mot vient de « glace » : on garde le « c », avec une cédille devant « o ».'], ['un glacon', 'Sans cédille, on lirait « gla-kon ».']], 'Glace → glaçon : on garde le « c » de la famille et on ajoute une cédille.'),
    ],
  }),

  prog(16, 'Orthographe : g, ge, gu, c, qu', {
    fiche: [
      { title: 'Le son [g]', icon: '🎸', lines: ['« g » devant a, o, u : gare, gomme, aigu.', '« gu » devant e, i, y : guide, langue, guitare.'] },
      { title: 'Le son [j]', icon: '🦒', lines: ['« g » devant e, i, y : girafe, genou, gymnastique.', '« ge » devant a, o, u : nous mangeons, un pigeon, il bougea.'], ex: ['manger → nous mangeons'] },
      { title: 'Le son [k]', icon: '🔑', lines: ['« c » devant a, o, u : carotte, cour, cube.', '« qu » le plus souvent devant e, i : quelque, quinze, qui.', '« k » dans quelques mots : kayak, kilo.'] },
    ],
    items: [
      ask('Les sons g, j, k', 'Quelle forme est bien écrite ?', ['nous mangeons', ['nous mangons', 'Sans « e », on lirait [gon] : « man-gon ».'], ['nous manjons', 'Le verbe « manger » garde son « g ».']], 'On ajoute un « e » après le « g » devant « o » pour garder le son [j].'),
      ask('Les sons g, j, k', 'Quel mot est bien écrit ?', ['une guitare', ['une gitare', 'Devant « i », le « g » fait [j] : on lirait « ji-tare ».'], ['une gguitare', 'Pas de double « g » ; on ajoute seulement un « u ».']], 'Devant « i », on écrit « gu » pour entendre [g].'),
      ask('Les sons g, j, k', 'Dans quel mot entends-tu le son [j] ?', ['une girafe', ['une gare', 'Devant « a », le « g » fait [g].'], ['une bague', '« gu » fait [g].']], 'Devant « i », le « g » fait [j] : gi-rafe.'),
      ask('Les sons g, j, k', 'Quel mot est bien écrit ?', ['un pigeon', ['un pigon', 'Sans « e », on lirait « pi-gon ».'], ['un pijon', 'Ce mot s’écrit avec « ge ».']], 'Pi-geon : « ge » devant « o » pour garder le son [j].'),
      ask('Les sons g, j, k', 'Quel mot est bien écrit ?', ['quinze', ['kinze', 'Le « k » est rare en français ; ce nombre s’écrit avec « qu ».'], ['cinze', 'Devant « i », le « c » fait [s] : on lirait « sinze ».']], 'Devant « i », le son [k] s’écrit souvent « qu ».'),
      sort('Les sons g, j, k', 'Entends-tu [g] ou [j] ?', ['[g]', '[j]'], [['une gomme', 0], ['la langue', 0], ['un légume', 0], ['le genou', 1], ['une page', 1], ['il nageait', 1]], 'g + a, o, u ou gu : [g]. g + e, i, y ou ge : [j].'),
      ask('Les sons g, j, k', 'Comment écrire le verbe « bouger » avec « nous » au présent ?', ['nous bougeons', ['nous bougons', 'Sans « e », « go » se lit [go].'], ['nous boujons', 'Le verbe « bouger » garde son « g ».']], 'Comme « manger » : nous bougeons, nous nageons, nous rangeons.'),
      match('Les sons g, j, k', 'Relie le début du mot à sa fin.', [['une ba…', 'gue'], ['un ca…', 'deau'], ['un ki…', 'lo'], ['une ci…', 'gale']], 'Bague, cadeau, kilo, cigale.'),
      ask('Les sons g, j, k', 'Quel mot est bien écrit ?', ['une carotte', ['une quarotte', 'Devant « a », on écrit simplement « c » pour [k] : ca-rotte.'], ['une karotte', 'Le « k » est rare ; carotte s’écrit avec « c ».']], 'Devant a, o, u, le son [k] s’écrit le plus souvent « c ».'),
      ask('Les sons g, j, k', 'Quelle phrase est bien écrite ?', ['Le cheval mangeait de l’herbe.', ['Le cheval mangait de l’herbe.', 'Sans « e » après le « g », on lirait [gè].'], ['Le cheval manjait de l’herbe.', 'Le verbe « manger » garde toujours son « g ».']], 'Mangeait : on ajoute « e » après « g » devant « a ».'),
    ],
  }),

  prog(17, 'Orthographe : m devant m, b, p', {
    fiche: [
      { title: 'La règle', icon: '📏', lines: ['Devant m, b, p, on écrit « m » au lieu de « n ».', 'Cela vaut pour an, en, in, on : jambe, temps, timbre, pompier.'] },
      { title: 'Des exemples', icon: '🔍', lines: ['am : jambe, champ, lampe.', 'em : emmener, ensemble, trembler.', 'im : imperméable, timbre, simple.', 'om : ombre, pompier, nombre.'] },
      { title: 'Une exception', icon: '⚠️', lines: ['Le mot « bonbon » garde « n » devant « b ».', 'Aussi « bonbonne » et « embonpoint ».'] },
    ],
    items: [
      ask('m devant m, b, p', 'Quel mot est bien écrit ?', ['la jambe', ['la janbe', 'Devant « b », on écrit « m » : jambe.'], ['la jembe', 'Le son [an] de ce mot s’écrit « am ».']], 'Devant b, on écrit « m ».'),
      ask('m devant m, b, p', 'Quel mot est bien écrit ?', ['un pompier', ['un ponpier', 'Devant « p », on écrit « m ».'], ['un pommpier', 'Un seul « m » suffit.']], 'Pom-pier : « m » devant « p ».'),
      ask('m devant m, b, p', 'Quel mot fait exception à la règle ?', ['bonbon', ['ombre', '« Ombre » suit la règle : « m » devant « b ».'], ['tambour', '« Tambour » suit la règle : « m » devant « b ».']], 'Bonbon garde son « n » devant « b » : c’est l’exception à retenir.'),
      ask('m devant m, b, p', 'Quel mot est bien écrit ?', ['le temps', ['le tenps', 'Devant « p », on écrit « m ».'], ['le tamps', 'Le son [an] s’écrit ici « em ».']], 'Temps : « m » devant « p ».'),
      sort('m devant m, b, p', 'Faut-il écrire « m » ou « n » ?', ['m', 'n'], [['la la…pe', 0], ['un ti…bre', 0], ['e…mener', 0], ['un e…fant', 1], ['la ce…dre', 1], ['un bo…bon', 1]], 'Devant m, b, p : « m » (sauf bonbon). Devant les autres lettres : « n ».'),
      ask('m devant m, b, p', 'Quel mot est bien écrit ?', ['simple', ['sinple', 'Devant « p », on écrit « m ».'], ['saimple', 'Le son [in] s’écrit ici « im ».']], 'Sim-ple : « m » devant « p ».'),
      ask('m devant m, b, p', 'Pourquoi écrit-on « emmener » avec « em » ?', ['Parce que la lettre suivante est un « m »', ['Parce que c’est un verbe', 'La règle dépend de la lettre qui suit, pas de la classe du mot.'], ['Par habitude', 'Ce n’est pas une habitude : c’est la règle de « m » devant m, b, p.']], 'Devant m, b, p, on écrit « m ».'),
      match('m devant m, b, p', 'Complète chaque mot avec le bon son.', [['ch…p', 'am'], ['tr…bler', 'em'], ['…perméable', 'im'], ['n…bre', 'om']], 'Champ, trembler, imperméable, nombre.'),
      ask('m devant m, b, p', 'Quelle phrase est bien écrite ?', ['Lina a cueilli des framboises.', ['Lina a cueilli des franboises.', 'Devant « b », on écrit « m ».'], ['Lina a cueilli des framboizes.', 'Framboise s’écrit avec un « s » qui fait [z] entre deux voyelles.']], 'Fram-boise : « m » devant « b ».'),
      ask('m devant m, b, p', 'Quel mot est bien écrit ?', ['ensemble', ['ansemble', 'Le premier son s’écrit « en » (devant « s »).'], ['ensenble', 'Devant « b », il faut « m » : ensemble.']], 'En-sem-ble : « n » devant « s », puis « m » devant « b ».'),
    ],
  }),

  prog(18, 'Orthographe : é, er, ez, ait ?', {
    fiche: [
      { title: 'Le truc du verbe « vendre »', icon: '💡', lines: ['Je remplace le verbe par « vendre » ou « vendu ».', 'Si je peux dire « vendre », j’écris l’infinitif : -er.', 'Si je peux dire « vendu », j’écris le participe passé : -é.'], ex: ['Il va jouer (il va vendre) → -er.', 'Il a joué (il a vendu) → -é.'] },
      { title: 'Avec vous et avec je, tu, il', icon: '🗣️', lines: ['Avec « vous », au présent : -ez (vous jouez).', 'À l’imparfait : -ais, -ait, -aient (il jouait).'] },
      { title: 'Après une préposition', icon: '➡️', lines: ['Après à, de, pour, sans, le verbe est à l’infinitif : pour jouer, sans parler.'] },
    ],
    items: [
      ask('é ou er', 'Quelle forme complète « Lina va … son cheval. » (brosser) ?', ['brosser', ['brossé', 'On peut dire « va vendre » : c’est l’infinitif, en -er.'], ['brossez', '-ez va avec « vous ».']], 'Va brosser = va vendre : infinitif en -er.'),
      ask('é ou er', 'Quelle forme complète « Elle a … son cheval. » (brosser) ?', ['brossé', ['brosser', 'On dit « elle a vendu », pas « elle a vendre » : c’est le participe passé.'], ['brossait', 'Après « a », on met le participe passé.']], 'A brossé = a vendu : participe passé en -é.'),
      ask('é ou er', 'Quelle forme complète « Vous … le chat. » (caresser) ?', ['caressez', ['caresser', 'Avec « vous » au présent, la terminaison est -ez.'], ['caressé', 'Il manque l’auxiliaire pour un passé composé.']], 'Vous caressez : -ez avec « vous ».'),
      ask('é ou er', 'Quelle forme complète « Avant, il … tous les jours. » (marcher) ?', ['marchait', ['marcher', 'Le verbe conjugué avec « il » au passé : imparfait en -ait.'], ['marché', 'Il manque l’auxiliaire : sans lui, on écrit l’imparfait.']], '« Avant » + habitude : imparfait, il marchait.'),
      ask('é ou er', 'Quelle forme complète « Elle part sans … . » (parler) ?', ['parler', ['parlé', 'Après « sans », on met l’infinitif : sans vendre.'], ['parlez', 'Le verbe suit une préposition : il reste à l’infinitif.']], 'Après une préposition (sans, pour, de, à), le verbe est à l’infinitif.'),
      sort('é ou er', 'Faut-il « é » ou « er » ?', ['-é (vendu)', '-er (vendre)'], [['Il a mang…', 0], ['Le travail est termin…', 0], ['J’ai rêv… de toi.', 0], ['Je vais nag…', 1], ['Pour gagn…', 1], ['Il faut rang…', 1]], 'Vendu → -é. Vendre → -er.'),
      ask('é ou er', 'Quelle phrase est bien écrite ?', ['Nous avons regardé un film.', ['Nous avons regarder un film.', 'On dit « avons vendu » : participe passé en -é.'], ['Nous avons regardez un film.', '-ez va avec « vous », pas après « avons ».']], 'Avons regardé = avons vendu : -é.'),
      ask('é ou er', 'Quelle forme complète « Je dois … mes devoirs. » (terminer) ?', ['terminer', ['terminé', 'On dit « je dois vendre » : infinitif.'], ['terminait', 'Après « dois », le verbe reste à l’infinitif.']], 'Deux verbes qui se suivent : le second est à l’infinitif.'),
      match('é ou er', 'Relie chaque début de phrase à la bonne fin.', [['Elle a sauté', 'par-dessus la barrière.'], ['Elle veut sauter', 'plus haut.'], ['Vous sautez', 'ensemble.'], ['Elle sautait', 'tous les jours.']], 'Participe passé, infinitif, présent avec vous, imparfait.'),
      ask('é ou er', 'Quelle forme complète « Les juments ont … dans le pré. » (galoper) ?', ['galopé', ['galoper', 'On dit « ont vendu » : participe passé.'], ['galopaient', 'Après « ont », on met le participe passé.']], 'Ont galopé = ont vendu : -é.'),
    ],
  }),

  prog(19, 'Orthographe : les fins de mots', {
    fiche: [
      { title: 'La lettre muette finale', icon: '🤫', lines: ['Pour trouver la lettre muette, je cherche le féminin ou un mot de la même famille.'], ex: ['grand → grande', 'le lait → laitier', 'le sport → sportif'] },
      { title: 'Les noms féminins en -té et -tié', icon: '❤️', lines: ['Ils s’écrivent -é sans « e » : la liberté, l’amitié, la moitié.', 'Sauf : la dictée, la montée, la jetée, la portée, la pâtée.'] },
      { title: 'Les noms en -eur et -oir', icon: '🧭', lines: ['Les noms en -eur s’écrivent sans « e » : la peur, la couleur (sauf l’heure, le beurre, la demeure).', 'Les noms masculins en -oir s’écrivent souvent sans « e » : le couloir, le miroir.', 'Les noms féminins en -oire prennent un « e » : la mémoire, l’histoire.'] },
    ],
    items: [
      ask('Les fins de mots', 'Quel mot est bien écrit ?', ['la liberté', ['la libertée', 'Les noms féminins en -té s’écrivent sans « e » final.'], ['la liberter', '-er est une fin de verbe à l’infinitif.']], 'Les noms féminins en -té se terminent par « é ».'),
      ask('Les fins de mots', 'Quel mot fait exception et prend « -ée » ?', ['la dictée', ['la beauté', '« Beauté » suit la règle : -té sans « e ».'], ['l’amitié', '« Amitié » suit la règle : -tié sans « e ».']], 'Dictée, montée, jetée, portée, pâtée : les exceptions à retenir.'),
      ask('Les fins de mots', 'Quelle lettre muette termine « le lait » ?', ['t', ['d', 'On pense à « laitier » : on entend le « t ».'], ['s', 'Le mot de la famille « laitage » montre un « t ».']], 'Lait → laitier, laitage : la lettre muette est « t ».'),
      ask('Les fins de mots', 'Quel mot est bien écrit ?', ['la couleur', ['la couleure', 'Les noms en -eur s’écrivent sans « e », sauf heure, beurre et demeure.'], ['la couleurt', 'Aucun mot de la famille ne fait entendre un « t ».']], 'Couleur, peur, odeur : -eur sans « e ».'),
      ask('Les fins de mots', 'Quel mot est bien écrit ?', ['une histoire', ['une histoir', 'Les noms féminins en -oire prennent un « e ».'], ['une histouare', 'Le son [wa] s’écrit « oi ».']], 'Histoire, mémoire, victoire : noms féminins en -oire.'),
      sort('Les fins de mots', 'Ce nom se termine-t-il par « -oir » ou « -oire » ?', ['-oir', '-oire'], [['le coul…', 0], ['le mir…', 0], ['le tir…', 0], ['la mém…', 1], ['la vict…', 1], ['l’arm…', 1]], 'Souvent : masculin -oir, féminin -oire.'),
      ask('Les fins de mots', 'Comment trouver la lettre muette de « gris » ?', ['Je pense au féminin « grise ».', ['Je l’entends à la fin du mot.', 'On ne l’entend pas : c’est pour ça qu’elle est muette !'], ['Je mets toujours un « t ».', 'Le féminin « grise » montre un « s ».']], 'Gris → grise : le féminin fait entendre la lettre muette.'),
      match('Les fins de mots', 'Relie chaque mot au mot qui montre sa lettre muette.', [['le galop', 'galoper'], ['le bord', 'border'], ['le sirop', 'sirupeux'], ['le chat', 'chaton']], 'Un mot de la même famille fait entendre la lettre muette.'),
      ask('Les fins de mots', 'Quel mot est bien écrit ?', ['l’heure', ['l’heur', '« Heure » fait partie des exceptions qui prennent un « e ».'], ['l’heurt', 'Ce mot désigne un choc ; pour le temps, on écrit « heure ».']], 'Heure, beurre, demeure : les exceptions des noms en -eur.'),
      ask('Les fins de mots', 'Quelle phrase est bien écrite ?', ['La moitié du gâteau est pour toi.', ['La moitiée du gâteau est pour toi.', 'Les noms féminins en -tié s’écrivent sans « e ».'], ['La moitier du gâteau est pour toi.', '-er est une fin de verbe ; ici, c’est un nom.']], 'Moitié, amitié, pitié : -tié sans « e ».'),
    ],
  }),
];
