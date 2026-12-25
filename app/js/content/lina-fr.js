// FRANÇAIS, 5e primaire (Lina) : une leçon par fiche de sa « Farde de synthèses » (I.1, I.2…).
// Les règles et le vocabulaire viennent des fiches de l'institutrice ; les phrases d'exercice sont originales.
// Les questions marquées extra: true viennent du programme de 5e primaire (Fédération Wallonie-Bruxelles),
// pas des fiches : elles portent l'étiquette « En plus » et sont mises de côté si Lina a du mal.
// alt : la même notion demandée autrement, montrée quand une question ratée revient.
import { shuffle } from '../learn/generator.js';

/** La bonne réponse est écrite en premier ; l'ordre est mélangé plus bas. */
const ask = (notion, q, choices, why, o = {}) => ({ type: 'qcm', notion, q, choices, answer: choices[0], why, ...o });
const match = (notion, q, pairs, why, o = {}) => ({ type: 'match', notion, q, pairs, why, ...o });
const sort = (notion, q, bins, cards, why, o = {}) => ({ type: 'sort', notion, q, bins, cards, why, ...o });
const order = (notion, answer, why, o = {}) => ({ type: 'order', notion, q: `Remets les mots dans l’ordre pour former ${answer.endsWith('?') ? 'une question' : answer.endsWith('!') ? 'une phrase qui donne un ordre' : 'une phrase'}.`, answer, why, ...o });
const plus = it => ({ ...it, extra: true });

const itemId = it => [it.type, it.q.replace(/^Remets.*/, ''), it.answer ?? it.pairs?.map(p => p[0]) ?? it.cards.map(c => c[0])].join(' ').toLowerCase().replace(/[^\p{L}\d]+/gu, '-');
const mix = (it, seed) => it.choices ? { ...it, choices: shuffle(it.choices, seed) } : it;

function lesson(code, title, { fiche, vocab = [], items }) {
  return { id: `l5-fr-${code.replace('.', '-')}`, subject: 'fr', mode: 'revision', book: `Farde de synthèses, fiche ${code}`, title, fiche, vocab,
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

export const LINA_FR = [
  lesson('I.1', 'Le groupe sujet', {
    fiche: [
      { title: 'Comment trouver le sujet ?', icon: '🔎', lines: ['Je cherche d’abord le verbe.', 'Je l’encadre avec « C’est… qui » ou « Ce sont… qui ».', 'Je peux aussi poser la question « Qui est-ce qui ? » ou « Qu’est-ce qui ? » + le verbe.'], ex: ['Le poney mange du foin.', 'C’est le poney qui mange du foin. Le sujet est « le poney ».'] },
      { title: 'Le sujet ne peut pas être supprimé', icon: '🚫', lines: ['Si j’enlève le sujet, la phrase n’a plus de sens.'], ex: ['Calinette dort au soleil.', 'Dort au soleil. Il manque quelqu’un : la phrase est incomplète.'] },
      { title: 'Le sujet a différentes natures', icon: '🧩', lines: ['Un pronom : il, elle, nous…', 'Un groupe nominal : les chevaux de l’écurie.', 'Un nom propre : Céleste.', 'Un infinitif ou un groupe infinitif : nager, monter à cheval.', 'Une proposition : qui veut partir.'] },
      { title: 'Où se place le sujet ?', icon: '↔️', lines: ['Il se place souvent devant le verbe.', 'Il peut aussi se trouver derrière le verbe.'], ex: ['Dans le pré galopent les juments.', 'Qui est-ce qui galope ? Les juments. Le sujet est derrière le verbe.'] },
    ],
    items: [
      ask(SUJ, 'Quel est le sujet dans la phrase « Mon frère prépare son sac. » ?', ['Mon frère', 'prépare', 'son sac'], 'C’est mon frère qui prépare son sac. Le sujet est « mon frère ».',
        { alt: ask(SUJ, 'Dans « Les élèves rangent la classe. », qui est-ce qui range ?', ['Les élèves', 'la classe', 'rangent'], 'Ce sont les élèves qui rangent la classe. Le sujet est « les élèves ».') }),
      ask(SUJ, 'Quel est le sujet dans la phrase « Au bout du chemin se trouve une vieille ferme. » ?', ['une vieille ferme', 'Au bout du chemin', 'le chemin'], 'Qu’est-ce qui se trouve au bout du chemin ? Une vieille ferme. Ici, le sujet est placé derrière le verbe.',
        { alt: ask(SUJ, 'Quel est le sujet dans la phrase « Sur la branche chantent deux merles. » ?', ['deux merles', 'la branche', 'Sur la branche'], 'Ce sont deux merles qui chantent. Le sujet est derrière le verbe « chantent ».') }),
      ask(SUJ, 'Quelle façon permet de trouver le sujet de « Lucie joue avec une pelote. » ?', ['C’est Lucie qui joue avec une pelote.', 'Lucie joue avec quoi ?', 'Quand Lucie joue-t-elle ?'], 'On encadre le sujet avec « C’est… qui ». La réponse est « Lucie ».'),
      sort(NAT, 'Range chaque phrase selon la nature de son sujet.', ['Pronom', 'Groupe nominal', 'Nom propre'], [['Elle aime les chevaux.', 0], ['Nous partons demain.', 0], ['Le vieux cheval boite.', 1], ['Les enfants du village chantent.', 1], ['Siggy saute la haie.', 2], ['Namur est une belle ville.', 2]],
        'Un pronom remplace un nom : elle, nous. Un groupe nominal est construit autour d’un nom : le vieux cheval. Un nom propre commence par une majuscule : Siggy, Namur.'),
      ask(NAT, 'Quelle est la nature du sujet dans « Monter à cheval demande de l’équilibre. » ?', ['Un groupe infinitif', 'Un nom propre', 'Un pronom'], 'Qu’est-ce qui demande de l’équilibre ? « Monter à cheval ». C’est un verbe à l’infinitif avec ses compléments : un groupe infinitif.',
        { alt: ask(NAT, 'Dans « Lire me détend. », quelle est la nature du sujet « Lire » ?', ['Un infinitif', 'Un groupe nominal', 'Un nom propre'], '« Lire » est un verbe à l’infinitif. Ici, il est sujet de « détend ».') }),
      ask(NAT, 'Quelle est la nature du sujet dans « Qui veut gagner doit s’entraîner. » ?', ['Une proposition', 'Un pronom', 'Un groupe nominal'], 'Qui est-ce qui doit s’entraîner ? « Qui veut gagner ». Ce sujet contient lui-même un verbe : c’est une proposition.'),
      ask(SUJ, 'Pourquoi « Isis » est-il le sujet dans « Isis galope. » ?', ['Sans « Isis », la phrase est incomplète.', 'Parce qu’il est à la fin.', 'Parce qu’il est en gras.'], 'Le sujet ne peut pas être supprimé. « Galope. » tout seul n’a pas de sens.'),
      ask(PLACE, 'Dans quelle phrase le sujet est-il placé derrière le verbe ?', ['Dans l’écurie dorment les chevaux.', 'Les chevaux dorment dans l’écurie.', 'Ils dorment dans l’écurie.'], 'Qui est-ce qui dort ? Les chevaux. Dans la première phrase, « les chevaux » vient après « dorment ».'),
      order(SUJ, 'Le facteur apporte un colis.', 'Le sujet « le facteur » est devant le verbe « apporte ».'),
      plus(ask('Accorder le verbe avec le sujet', 'Quel verbe complète la phrase « Les chats de la voisine … sur le mur. » ?', ['dorment', 'dort', 'dormez'], 'Le sujet est « les chats de la voisine » : il y a plusieurs chats. Le verbe se termine par -ent.',
        { alt: ask('Accorder le verbe avec le sujet', 'Quel verbe complète la phrase « Au loin … les cloches. » ?', ['sonnent', 'sonne', 'sonnes'], 'Qu’est-ce qui sonne ? Les cloches : sujet pluriel placé derrière le verbe. Le verbe se termine par -ent.') })),
      plus(ask('Accorder le verbe avec le sujet', 'Quel verbe complète la phrase « Toi et moi … au manège. » ?', ['allons', 'vont', 'allez'], '« Toi et moi », c’est comme « nous ». Le verbe se conjugue avec « nous » : allons.')),
      plus(ask('Le groupe sujet', 'Quel est le groupe sujet complet dans « La petite jument grise de mon cousin hennit. » ?', ['La petite jument grise de mon cousin', 'La petite jument', 'mon cousin'], 'C’est la petite jument grise de mon cousin qui hennit. Tout ce groupe est le sujet ; le nom principal est « jument ».')),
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
      ask(TYPE, 'De quel type est la phrase « Brosse bien le poney avant de le seller. » ?', ['Impératif', 'Déclaratif', 'Interrogatif'], 'C’est un ordre ou un conseil, sans sujet écrit : type impératif (ou injonctif).',
        { alt: ask(TYPE, 'De quel type est la phrase « Prenez votre temps. » ?', ['Impératif', 'Interrogatif', 'Déclaratif'], 'On donne un conseil et il n’y a pas de sujet écrit : type impératif.') }),
      ask(TYPE, 'De quel type est la phrase « Ma sœur adore les crêpes. » ?', ['Déclaratif', 'Impératif', 'Interrogatif'], 'Elle énonce simplement un fait : c’est le type déclaratif, aussi appelé assertif.'),
      ask(TYPE, 'Quel autre nom porte le type impératif ?', ['Injonctif', 'Assertif', 'Exclamatif'], 'Sur la fiche : type impératif ou injonctif. « Assertif » est l’autre nom du type déclaratif.',
        { alt: ask(TYPE, 'Quel autre nom porte le type déclaratif ?', ['Assertif', 'Injonctif', 'Interrogatif'], 'Sur la fiche : type déclaratif ou assertif.') }),
      ask(STRUCT, 'Quelle est la structure de la phrase « Range tes jouets. » ?', ['V + C', 'S + V + C', 'V + S + C'], '« Range » est le verbe, « tes jouets » le complément. Il n’y a pas de sujet : V + C, comme toutes les phrases impératives.'),
      ask(STRUCT, 'Quelle est la structure de la question « Viendras-tu au manège ? » ?', ['V + S + C', 'S + V + C', 'V + C'], 'Le verbe « viendras » vient d’abord, puis le sujet « tu », puis le complément « au manège ».'),
      ask(TYPE, 'Quelle ponctuation termine toujours une phrase interrogative ?', ['Un point d’interrogation', 'Un point', 'Un point d’exclamation'], 'Une question se termine toujours par un point d’interrogation.'),
      ask(TYPE, 'Que veut exprimer la phrase « Quelle magnifique jument ! » ?', ['Un sentiment', 'Un ordre', 'Une question'], 'Elle exprime l’admiration. Dans certaines grammaires, on parle alors de type exclamatif.'),
      order(TYPE, 'Ferme la fenêtre de ta chambre !', 'La phrase commence par le verbe « Ferme » : c’est un ordre, sans sujet écrit.'),
      plus(match('La forme négative', 'Relie chaque phrase à sa forme négative.', [['Je mange.', 'Je ne mange pas.'], ['Il pleut encore.', 'Il ne pleut plus.'], ['Elle voit quelqu’un.', 'Elle ne voit personne.'], ['Tu entends quelque chose.', 'Tu n’entends rien.']],
        'À la forme négative, on entoure le verbe : ne… pas, ne… plus, ne… personne, ne… rien.')),
      plus(ask('La forme négative', 'Quelle phrase est correctement écrite à la forme négative ?', ['On n’a pas le temps.', 'On a pas le temps.', 'On n’a le temps pas.'], 'À l’écrit, il faut toujours les deux mots : « n’ » et « pas ». Devant une voyelle, « ne » devient « n’ ».')),
      plus(ask(TYPE, 'Quelle phrase est de type impératif et de forme négative ?', ['Ne cours pas dans le couloir.', 'Tu ne cours pas.', 'Cours dans le couloir.'], 'Pas de sujet écrit : c’est impératif. « ne… pas » : c’est la forme négative.')),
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
      ask(TOT, 'Quelle question est une question partielle ?', ['Comment s’appelle ton cheval ?', 'As-tu un cheval ?', 'Est-ce que ton cheval est gris ?'], 'On ne peut pas répondre « oui » ou « non » à « Comment s’appelle ton cheval ? ». Elle commence par le mot interrogatif « comment ».',
        { alt: ask(TOT, 'À quelle question peut-on répondre par « oui » ou « non » ?', ['Viens-tu au cinéma ?', 'Qui vient au cinéma ?', 'Quand viens-tu au cinéma ?'], '« Viens-tu au cinéma ? » est une question totale, aussi appelée question fermée.') }),
      ask(ECR, 'Quelle question utilise l’inversion verbe-sujet ?', ['Aimez-vous la neige ?', 'Vous aimez la neige ?', 'Est-ce que vous aimez la neige ?'], 'Le verbe « aimez » passe avant le sujet « vous », relié par un trait d’union. C’est la manière la plus jolie à l’écrit.'),
      ask(ECR, 'Quelle question est bien écrite ?', ['Quand le spectacle commence-t-il ?', 'Quand le spectacle commence-il ?', 'Quand le spectacle commence t’il ?'], 'Entre deux voyelles, on ajoute un « t » entouré de deux traits d’union : commence-t-il.',
        { alt: ask(ECR, 'Quelle question est bien écrite ?', ['Où va-t-elle ?', 'Où va-elle ?', 'Où va t’elle ?'], '« va » finit par une voyelle et « elle » commence par une voyelle : on ajoute -t- avec deux traits d’union.') }),
      ask(ECR, 'Quel mot interrogatif complète la question « … habites-tu ? » ?', ['Où', 'Quel', 'Que'], 'On demande un lieu : on utilise « où ».'),
      ask(ECR, 'Quel mot complète la question « … chaussures vais-je porter demain ? » ?', ['Quelles', 'Quels', 'Quelle'], '« Chaussures » est féminin pluriel : on écrit « quelles ».',
        { alt: ask(ECR, 'Quel mot complète la question « … livre lis-tu ? » ?', ['Quel', 'Quelle', 'Quels'], '« Livre » est masculin singulier : on écrit « quel ».') }),
      match(ECR, 'Relie chaque mot interrogatif à ce qu’il demande.', [['Où ?', 'un lieu'], ['Quand ?', 'un moment'], ['Pourquoi ?', 'une raison'], ['Comment ?', 'une manière']], 'Où = lieu, quand = moment, pourquoi = raison, comment = manière.'),
      order(ECR, 'Pourquoi as-tu caché mon cahier ?', 'Le mot interrogatif d’abord, puis le verbe « as » et le sujet « tu » reliés par un trait d’union.'),
      ask(ECR, 'Quelle question transforme correctement « Le chat dort. » avec l’inversion ?', ['Le chat dort-il ?', 'Dort le chat ?', 'Le chat dort-t-il ?'], 'Quand le sujet est un nom, on le garde devant et on ajoute le pronom après le verbe : le chat dort-il ? Pas de -t- car « dort » finit par une consonne.'),
      plus(ask('Interrogation et pronoms', 'Quelle est la bonne question pour « Tu as vu Céleste. » ?', ['As-tu vu Céleste ?', 'As tu vu Céleste ?', 'A-tu vu Céleste ?'], 'On inverse « tu as » en « as-tu », avec un trait d’union. Le verbe garde son « s ».')),
      plus(ask('Interrogation et pronoms', 'Quelle question demande une personne ?', ['Qui a sonné ?', 'Que dis-tu ?', 'Combien coûte ce livre ?'], '« Qui » demande une personne, « que » une chose, « combien » une quantité.')),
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
      ask(ID, 'Dans quelle liste les trois mots sont-ils des verbes d’état ?', ['être, sembler, devenir', 'courir, sembler, rester', 'paraître, manger, être'], 'Les verbes d’état de la fiche : être, paraître, sembler, devenir, rester, se trouver, demeurer, avoir l’air.',
        { alt: ask(ID, 'Quel verbe est un verbe d’état ?', ['demeurer', 'galoper', 'dessiner'], '« Demeurer » fait partie des verbes d’état, comme être, sembler ou rester.') }),
      ask(ID, 'Dans « Elles envahissent la cour. », avec quoi s’accorde le verbe ?', ['Avec le sujet « Elles »', 'Avec « la cour »', 'Avec rien, il est invariable'], 'Le verbe est un mot variable : il s’accorde en nombre et en personne avec son sujet.'),
      ask(ID, 'Quelle phrase contient un verbe conjugué à un temps composé ?', ['Elle avait fini son dessin.', 'Elle finit son dessin.', 'Elle finira son dessin.'], 'Un temps composé a deux mots : l’auxiliaire « avait » + le participe passé « fini ».',
        { alt: ask(ID, 'Comment est construit un temps composé ?', ['Un auxiliaire + un participe passé', 'Un seul mot', 'Un verbe + un adjectif'], 'Exemple : « elle avait envahi » = auxiliaire « avait » + participe passé « envahi ».') }),
      match(ID, 'Relie chaque phrase à la sorte de verbe qu’elle contient.', [['Il faut partir.', 'impersonnel'], ['Il s’accroupit.', 'pronominal'], ['Le gnome grogne.', 'intransitif'], ['Elle mange une pomme.', 'transitif']],
        '« Il faut » : impersonnel. « S’accroupir » : pronominal (avec « se »). « Grogner » sans complément : intransitif. « Manger une pomme » a un CD : transitif.'),
      ask(ID, 'Pourquoi le verbe « grogne » est-il intransitif dans « Le chien grogne. » ?', ['Il n’a pas de complément.', 'Il a un complément direct.', 'Il est conjugué avec « être ».'], 'Un verbe intransitif s’emploie sans complément (CD ou CI).'),
      ask(ID, 'Quels sont les deux verbes auxiliaires ?', ['être et avoir', 'aller et venir', 'faire et dire'], 'Être et avoir servent à former les temps composés : j’ai perdu, je suis parti.'),
      ask(ID, 'Dans « Il semble effrayé. », quelle sorte de verbe est « semble » ?', ['Un verbe copule (d’état)', 'Un verbe pronominal', 'Un verbe impersonnel'], '« Sembler » relie le sujet à un mot qui le décrit : c’est un verbe copule, aussi appelé verbe d’état.'),
      plus(ask('L’infinitif', 'Quel est l’infinitif de « nous prenions » ?', ['prendre', 'prenir', 'prener'], 'L’infinitif est le nom du verbe : on dit « il faut prendre ». Le verbe « prendre » appartient au 3e groupe.',
        { alt: ask('L’infinitif', 'Quel est l’infinitif de « vous saviez » ?', ['savoir', 'saver', 'savir'], 'On dit « il faut savoir ». L’infinitif est « savoir ».') })),
      plus(ask('Le verbe dans la phrase', 'Combien de verbes conjugués compte la phrase « Le chat miaule, saute et disparaît. » ?', ['Trois', 'Deux', 'Un'], 'Miaule, saute, disparaît : trois verbes conjugués avec le même sujet « le chat ».')),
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
      ask(GR, 'À quel groupe appartient le verbe « aller » ?', ['3e groupe', '1er groupe', '2e groupe'], 'C’est l’exception de la fiche : les verbes en « -er » sont du 1er groupe, sauf « aller ».'),
      ask(GR, 'Pourquoi « partir » est-il du 3e groupe ?', ['On dit « en partant » et pas « en partissant ».', 'Parce qu’il finit par -ir.', 'Parce qu’il est court.'], 'Un verbe en -ir est du 2e groupe seulement si son participe présent se termine par -issant.',
        { alt: ask(GR, 'Quel verbe en -ir appartient au 2e groupe ?', ['choisir', 'venir', 'sortir'], 'On dit « en choisissant » : 2e groupe. « En venant », « en sortant » : 3e groupe.') }),
      ask(PRES, 'Quelle forme complète la phrase « Nous … la vaisselle. » (finir) ?', ['finissons', 'finons', 'finissez'], 'Au 2e groupe, avec « nous » : -issons.'),
      ask(PRES, 'Quelle forme complète la phrase « Tu … du piano. » (jouer) ?', ['joues', 'joue', 'jouent'], '1er groupe, avec « tu » : -es.'),
      ask(PART, 'Comment écrit-on « commencer » avec « nous » ?', ['nous commençons', 'nous commencons', 'nous commenceons'], 'Les verbes en -cer prennent un « ç » devant « a » et « o » pour garder le son [s].',
        { alt: ask(PART, 'Comment écrit-on « placer » avec « nous » ?', ['nous plaçons', 'nous placons', 'nous placeons'], 'Devant « o », le « c » prend une cédille : nous plaçons.') }),
      ask(PART, 'Comment écrit-on « nager » avec « nous » ?', ['nous nageons', 'nous nagons', 'nous najons'], 'Les verbes en -ger gardent un « e » après le « g » devant « a » et « o », pour garder le son [j].'),
      ask(PART, 'Quelle forme est correcte ?', ['j’appelle', 'j’appele', 'j’apèle'], '« Appeler » double le « l » devant une syllabe avec un « e » muet : j’appelle.',
        { alt: ask(PART, 'Quelle forme est correcte ?', ['tu jettes', 'tu jetes', 'tu jètes'], '« Jeter » double le « t » devant un « e » muet : tu jettes.') }),
      ask(PART, 'Quelle forme est correcte pour « essuyer » avec « ils » ?', ['ils essuient', 'ils essuyent', 'ils essuyient'], 'Le « y » devient « i » devant un « e » muet : ils essuient.'),
      ask(PART, 'Quelle forme est correcte pour « semer » avec « je » ?', ['je sème', 'je seme', 'je séme'], 'Les verbes en e.er changent le « e » en « è » : je sème, tu sèmes.'),
      ask(IRR, 'Quelle forme complète la phrase « Vous … vos devoirs. » (faire) ?', ['faites', 'faisez', 'faisiez'], '« Faire » est irrégulier : vous faites.',
        { alt: ask(IRR, 'Quelle forme complète la phrase « Vous … la vérité. » (dire) ?', ['dites', 'disez', 'disiez'], '« Dire » est irrégulier : vous dites.') }),
      match(IRR, 'Relie chaque sujet à la bonne forme du verbe « pouvoir ».', [['je', 'peux'], ['il', 'peut'], ['nous', 'pouvons'], ['ils', 'peuvent']], 'Pouvoir : je peux, tu peux, il peut, nous pouvons, vous pouvez, ils peuvent.'),
      ask(IRR, 'Quelle forme complète la phrase « Ils … rentrer à la maison. » (devoir) ?', ['doivent', 'devent', 'doient'], 'Devoir : je dois, tu dois, il doit, nous devons, vous devez, ils doivent.'),
      plus(ask(IRR, 'Quelle forme complète la phrase « Mes cousins … en vacances. » (aller) ?', ['vont', 'allent', 'vas'], '« Aller » est très irrégulier : je vais, tu vas, il va, nous allons, vous allez, ils vont.')),
      plus(ask(IRR, 'Quelle forme complète la phrase « Je … un dessin. » (peindre) ?', ['peins', 'peind', 'peinds'], 'Les verbes en -indre perdent le « d » au singulier : je peins, tu peins, il peint.')),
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
      ask(IMP, 'Combien de personnes a l’impératif présent ?', ['Trois', 'Six', 'Une'], 'Seulement trois : 2e du singulier (range), 1re du pluriel (rangeons), 2e du pluriel (rangez).'),
      ask(IMP, 'Quelle forme est à l’impératif ?', ['Range ta chambre.', 'Tu ranges ta chambre.', 'Ranger ta chambre.'], 'À l’impératif, il n’y a pas de sujet écrit, et au 1er groupe, la 2e personne du singulier finit par -e.',
        { alt: ask(IMP, 'Quelle phrase contient un verbe à l’impératif ?', ['Finissons ce puzzle.', 'Nous finissons ce puzzle.', 'Finir ce puzzle.'], '« Finissons » est sans sujet : c’est l’impératif, 1re personne du pluriel.') }),
      ask(IMP, 'Quelle forme complète l’ordre « … ton cheval avant la balade ! » (brosser) ?', ['Brosse', 'Brosses', 'Brossez-tu'], '1er groupe, 2e personne du singulier : -e, sans « s ».'),
      ask(IMP, 'Quelle forme complète le conseil « … vos devoirs avant de jouer. » (faire) ?', ['Faites', 'Faisez', 'Faisons-vous'], 'Faire à l’impératif : fais, faisons, faites.'),
      match(IMP, 'Relie chaque verbe à sa forme de l’impératif (2e personne du singulier).', [['être', 'sois'], ['avoir', 'aie'], ['savoir', 'sache'], ['aller', 'va']], 'Ces verbes ont une conjugaison particulière à l’impératif : sois, aie, sache, va.'),
      ask(TRAIT, 'Quelle forme est bien écrite ?', ['Lève-toi !', 'Lève toi !', 'Lèves-toi !'], '« Se lever » est pronominal : trait d’union entre le verbe et le pronom. 1er groupe : pas de « s ».'),
      ask(TRAIT, 'Quelle phrase est bien écrite ?', ['Venez le chercher tantôt.', 'Venez-le chercher tantôt.', 'Venez-le-chercher tantôt.'], 'Phrase déclarative : « vous venez le chercher ». Le pronom « le » est derrière le verbe « venez » : pas de trait d’union.',
        { alt: ask(TRAIT, 'Quelle phrase est bien écrite ?', ['Demande-lui de venir.', 'Demande lui de venir.', 'Demandes-lui de venir.'], 'Phrase déclarative : « tu lui demandes ». Le pronom est devant le verbe : on met un trait d’union.') }),
      ask(TRAIT, 'Que devient « Demande-lui de m’appeler. » à la forme négative ?', ['Ne lui demande pas de m’appeler.', 'Ne demande-lui pas de m’appeler.', 'Demande-lui ne pas de m’appeler.'], 'À la forme négative, le pronom repasse devant le verbe et le trait d’union disparaît.'),
      ask(TRAIT, 'Quelle forme est correcte ?', ['Vas-y !', 'Va-y !', 'Vas y !'], 'Devant « y », on ajoute un « s » à « va » pour faciliter la prononciation, avec un trait d’union.',
        { alt: ask(TRAIT, 'Quelle forme est correcte pour dire de manger des fraises ?', ['Manges-en !', 'Mange-en !', 'Manges en !'], 'Terminaison « e » suivie de « en » : on ajoute un « s » : manges-en.') }),
      order(IMP, 'Rangeons nos affaires avant de partir.', 'L’impératif commence directement par le verbe, sans sujet : « Rangeons ».'),
      plus(ask(IMP, 'Quelle forme complète « … patients, s’il vous plaît. » (être) ?', ['Soyez', 'Êtes', 'Soyiez'], '« Être » à l’impératif : sois, soyons, soyez. Il n’y a jamais de « i » après le « y ».')),
      plus(ask(IMP, 'Quelle phrase de type impératif exprime une prière, une demande polie ?', ['Veuillez fermer la porte.', 'Ferme cette porte tout de suite !', 'Tu fermes la porte.'], '« Veuillez » (du verbe vouloir) sert à demander poliment.')),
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
      ask(PC, 'Quelle phrase est au passé composé ?', ['Nous avons gagné le match.', 'Nous gagnons le match.', 'Nous gagnerons le match.'], 'Le passé composé = auxiliaire au présent (avons) + participe passé (gagné).',
        { alt: ask(PC, 'Combien de mots faut-il pour conjuguer un verbe au passé composé ?', ['Deux : un auxiliaire et un participe passé', 'Un seul', 'Trois'], 'C’est un temps composé : elle a chanté, ils sont venus.') }),
      sort(AUX, 'Ce verbe se conjugue-t-il avec avoir ou avec être au passé composé ?', ['Avoir', 'Être'], [['manger', 0], ['finir', 0], ['prendre', 0], ['tomber', 1], ['arriver', 1], ['naître', 1], ['rester', 1]],
        'Tomber, arriver, naître et rester habitent dans la maison d’être. Les autres verbes de la liste se conjuguent avec avoir.'),
      ask(AUX, 'Quelle forme complète la phrase « Hier, Céleste … tombée dans la boue. » ?', ['est', 'a', 'ont'], '« Tomber » est dans la maison d’être : elle est tombée.'),
      ask(AUX, 'Quelle forme complète la phrase « Les enfants … mangé leur goûter. » ?', ['ont', 'sont', 'est'], '« Manger » se conjugue avec avoir : ils ont mangé.'),
      ask(ACC, 'Quelle forme est correcte ?', ['Les filles sont parties.', 'Les filles sont parti.', 'Les filles sont partis.'], 'Avec être, le participe s’accorde avec le sujet. « Les filles » : féminin pluriel, donc -ies.',
        { alt: ask(ACC, 'Quelle forme complète la phrase « Ma tante est … hier soir. » ?', ['arrivée', 'arrivé', 'arrivés'], 'Avec être, accord avec le sujet « ma tante » : féminin singulier, on ajoute -e.') }),
      ask(ACC, 'Quelle forme est correcte ?', ['Mes frères sont venus.', 'Mes frères sont venu.', 'Mes frères sont venues.'], '« Mes frères » : masculin pluriel. Avec être, on ajoute -s : venus.'),
      ask(PC, 'Quelle est la dernière lettre du participe passé dans « J’ai pri… mon sac » ?', ['s (prise)', 't (prite)', 'rien'], 'Je mets au féminin : « prise ». On entend le « s », donc on écrit « pris ».',
        { alt: ask(PC, 'Comment écrit-on le participe passé dans « Il a écri… une lettre » ?', ['écrit', 'écris', 'écri'], 'Au féminin, on dit « écrite » : on entend le « t », donc « écrit ».') }),
      ask(PC, 'Comment écrit-on le participe passé dans « Tu as fini… ton puzzle » ?', ['fini', 'finit', 'finis'], 'Au féminin : « finie ». On n’entend aucune consonne : le participe passé est « fini ».'),
      match(AUX, 'Relie chaque verbe de la maison d’être à son contraire.', [['monter', 'descendre'], ['entrer', 'sortir'], ['naître', 'mourir'], ['arriver', 'partir']], 'Dans la maison d’être, beaucoup de verbes vont par paires de contraires : on les retient mieux ainsi.'),
      ask(PC, 'Que signifie le passé composé dans « Nathalie a fini ses devoirs. » ?', ['L’action est terminée.', 'L’action va commencer.', 'L’action dure encore.'], 'Le passé composé indique que le fait est achevé au moment où l’on parle.'),
      plus(ask(AUX, 'Quelle phrase est correcte ?', ['Il a monté les valises.', 'Il est monté les valises.', 'Il a monter les valises.'], 'Avec un complément direct (« les valises »), « monter » se conjugue avec avoir. Sans complément : il est monté au grenier.')),
      plus(ask(PC, 'Quel est le participe passé de « voir » ?', ['vu', 'voit', 'voyé'], 'J’ai vu, tu as vu… Le participe passé de « voir » est « vu ».',
        { alt: ask(PC, 'Quel est le participe passé de « mettre » ?', ['mis', 'metté', 'mit'], 'J’ai mis. Au féminin : « mise ». On entend le « s », donc « mis ».') })),
    ],
  }),

  lesson('III.1', 'L’accord du déterminant cardinal', {
    fiche: [
      { title: 'À quoi sert-il ?', icon: '🔢', lines: ['Le déterminant cardinal indique le nombre précis d’êtres ou d’objets désignés par le nom.', 'Les déterminants cardinaux sont invariables, sauf quelques-uns.'] },
      { title: 'Les exceptions', icon: '⚠️', lines: ['UN / UNE prend la marque du féminin : un biscuit, une babelutte.', 'VINGT et CENT prennent un « s » quand ils sont multipliés et non suivis (= à la fin) : quatre-vingts pages, cinq-cents kilomètres.', 'MILLION et MILLIARD sont des noms : ils varient. Soixante-sept millions, vingt-trois milliards.'] },
      { title: 'Les nombres composés', icon: '🔗', lines: ['Devant « un », on coordonne avec le mot « et », sauf pour 81 : quarante-et-un, mais quatre-vingt-un.', 'On place un trait d’union entre tous les chiffres, sauf avant et après « million » et « milliard ».'], ex: ['trois-cent-quatre millions cinq-cent-dix-mille-quatre-vingt-trois'] },
    ],
    items: [
      ask(CARD, 'Quelle forme est correcte ?', ['quatre-vingts pages', 'quatre-vingt pages', 'quatres-vingts pages'], '« Vingt » est multiplié (quatre × vingt) et il est à la fin : il prend un « s ».',
        { alt: ask(CARD, 'Quelle forme est correcte ?', ['trois-cents élèves', 'trois-cent élèves', 'troiscents élèves'], '« Cent » est multiplié (trois × cent) et il n’est suivi d’aucun autre nombre : il prend un « s ».') }),
      ask(CARD, 'Quelle forme est correcte ?', ['quatre-vingt-deux pages', 'quatre-vingts-deux pages', 'quatre-vingts deux pages'], '« Vingt » est suivi de « deux » : il n’est pas à la fin, donc pas de « s ».'),
      ask(CARD, 'Quelle forme est correcte ?', ['deux-cent-cinq euros', 'deux-cents-cinq euros', 'deux cents cinq euros'], '« Cent » est suivi de « cinq » : pas de « s ». Et un trait d’union relie tous les chiffres.'),
      ask(CARD, 'Quelle forme est correcte ?', ['cent euros', 'cents euros', 'un-cents euros'], '« Cent » tout seul n’est pas multiplié : pas de « s ».'),
      ask(CARD, 'Quelle forme est correcte ?', ['trente-et-un jours', 'trente-un jours', 'trente-et-une jours'], 'Devant « un », on ajoute « et » : trente-et-un. « Jours » est masculin, donc « un ».'),
      ask(CARD, 'Comment écrit-on le nombre 81 en lettres ?', ['quatre-vingt-un', 'quatre-vingt-et-un', 'quatre-vingts-un'], '81 est l’exception : pas de « et ». Et « vingt » est suivi de « un » : pas de « s ».',
        { alt: ask(CARD, 'Quel nombre s’écrit SANS le mot « et » ?', ['81', '21', '41'], 'On écrit vingt-et-un, quarante-et-un, mais quatre-vingt-un.') }),
      ask(CARD, 'Quelle forme est correcte ?', ['vingt-et-une pages', 'vingt-et-un pages', 'vingt-une pages'], '« Un » prend la marque du féminin devant un nom féminin : une page, donc vingt-et-une pages.'),
      ask(CARD, 'Quelle forme est correcte ?', ['trois millions d’habitants', 'trois million d’habitants', 'trois-millions d’habitants'], '« Million » est un nom : il prend un « s » au pluriel. Pas de trait d’union avant ni après « million ».'),
      sort(CARD, 'Ce nombre prend-il un « s » ?', ['Avec « s »', 'Sans « s »'], [['deux-cent(s) pages', 0], ['quatre-vingt(s) ans', 0], ['six-cent(s) moutons', 0], ['cent(s) euros', 1], ['quatre-vingt(s)-dix chevaux', 1], ['trois-cent(s)-dix jours', 1]],
        'Vingt et cent prennent un « s » seulement s’ils sont multipliés ET à la fin du nombre.'),
      plus(ask(CARD, 'Comment écrit-on 1 200 en lettres ?', ['mille-deux-cents', 'milles-deux-cents', 'mille-deux-cent'], '« Mille » est toujours invariable. « Cent » est multiplié (deux × cent) et à la fin : « cents ».')),
      plus(ask(CARD, 'Quelle forme est correcte ?', ['deux-mille chevaux', 'deux-milles chevaux', 'deux mille chevals'], '« Mille » ne prend jamais de « s ». Et le pluriel de « cheval » est « chevaux ».')),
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
      ask(FEM, 'Quel est le féminin de « un nageur » ?', ['une nageuse', 'une nageure', 'une nagrice'], 'Les noms en -eur deviennent souvent -euse : un nageur, une nageuse.'),
      ask(FEM, 'Quel est le féminin de « un acteur » ?', ['une actrice', 'une acteuse', 'une acteure'], 'Un acteur, une actrice : féminin en -trice.',
        { alt: ask(FEM, 'Quel est le féminin de « un directeur » ?', ['une directrice', 'une directeuse', 'une directeure'], 'Comme acteur → actrice : directeur → directrice.') }),
      ask(FEM, 'Quel est le féminin de « un gardien » ?', ['une gardienne', 'une gardiene', 'une gardiène'], 'On double le « n » et on ajoute « e » : gardienne.'),
      ask(FEM, 'Quel est le féminin de « un fermier » ?', ['une fermière', 'une fermiere', 'une fermiée'], '-ier devient -ière, avec un accent grave.'),
      ask(FEM, 'Quel est le féminin de « un prince » ?', ['une princesse', 'une princière', 'une prince'], 'Un prince, une princesse : féminin en -esse.'),
      ask(FEM, 'Quel nom a la même forme au masculin et au féminin ?', ['dentiste', 'nageur', 'roi'], 'Un dentiste, une dentiste : seul le déterminant change.'),
      ask(FEM, 'Quel est le féminin de « un empereur » ?', ['une impératrice', 'une empereuse', 'une emperesse'], 'Le féminin d’empereur est un mot différent : impératrice.'),
      sort(FEM, 'Range chaque nom selon la façon de former son féminin.', ['J’ajoute « e »', 'Mot différent'], [['un ami', 0], ['un voisin', 0], ['un lapin', 0], ['un oncle', 1], ['un papa', 1], ['un frère', 1]],
        'Ami → amie, voisin → voisine, lapin → lapine : règle générale. Oncle → tante, papa → maman, frère → sœur : mots différents.'),
      plus(ask(FEM, 'Quel est le féminin de « un chat » ?', ['une chatte', 'une chate', 'une chatesse'], 'On double le « t » : une chatte, comme Calinette !')),
      plus(ask(FEM, 'Quel est le féminin de « un loup » ?', ['une louve', 'une loupe', 'une louette'], 'Un loup, une louve : le « p » devient « v ».')),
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
      ask(PLU, 'Quel est le pluriel de « un cheval » ?', ['des chevaux', 'des chevals', 'des chevauxs'], 'Les noms en « al » font leur pluriel en « aux ».'),
      ask(PLU, 'Quel est le pluriel de « un festival » ?', ['des festivals', 'des festivaux', 'des festivales'], '« Festival » fait partie des exceptions en « al » qui prennent un « s » : bal, carnaval, chacal, festival, récital.',
        { alt: ask(PLU, 'Quel nom en « al » prend un « s » au pluriel ?', ['un carnaval', 'un journal', 'un bocal'], 'Des carnavals. Mais des journaux, des bocaux.') }),
      ask(PLU, 'Quel est le pluriel de « un travail » ?', ['des travaux', 'des travails', 'des travailx'], '« Travail » est une exception : les noms en « ail » prennent un « s », sauf travail, soupirail, émail, corail, bail, vitrail…',
        { alt: ask(PLU, 'Quel est le pluriel de « un détail » ?', ['des détails', 'des détaux', 'des détailx'], 'Règle des noms en « ail » : + S. « Détail » suit la règle.') }),
      ask(PLU, 'Quel est le pluriel de « un pneu » ?', ['des pneus', 'des pneux', 'des pneu'], 'Les noms en « eu » prennent un « x », sauf bleu et pneu.'),
      ask(PLU, 'Quel est le pluriel de « un landau » ?', ['des landaus', 'des landaux', 'des landeaux'], 'Les noms en « au » prennent un « x », sauf landau et sarrau.'),
      ask(PLU, 'Quel est le pluriel de « une souris » ?', ['des souris', 'des sourisx', 'des sourises'], 'Un nom terminé par « s », « x » ou « z » ne change pas au pluriel.'),
      ask(PLU, 'Quel est le pluriel de « un œil » ?', ['des yeux', 'des œils', 'des œux'], 'C’est un cas à retenir : un œil, des yeux.'),
      match(VOC, 'Relie chaque mot à sa définition.', [['un soupirail', 'petite fenêtre d’une cave'], ['un sarrau', 'blouse de travail courte'], ['un bail', 'contrat de location'], ['un vitrail', 'panneau de verres colorés']], 'Ce sont les définitions du vocabulaire de la fiche III.3.'),
      ask(VOC, 'Que désigne le mot « chacal » ?', ['Un mammifère qui ressemble au renard', 'Une grande fête musicale', 'Une poussette'], 'Le chacal ressemble au renard. Son pluriel est une exception : des chacals.'),
      sort(PLU, 'Range chaque nom selon son pluriel.', ['+ S', '+ X', 'Ne change pas'], [['un bal', 0], ['un bleu', 0], ['un cadeau', 1], ['un feu', 1], ['un tuyau', 1], ['un nez', 2], ['un malheureux', 2]],
        'Bal et bleu sont des exceptions en + S. Cadeau, feu, tuyau prennent un « x ». Nez et malheureux finissent déjà par « z » ou « x ».'),
      plus(ask(PLU, 'Quel est le pluriel de « un corail » ?', ['des coraux', 'des corails', 'des coralx'], 'Corail fait partie des exceptions en « ail » qui font leur pluriel en « aux », comme émail et vitrail.')),
      plus(ask(PLU, 'Quelle phrase est bien écrite ?', ['Les hiboux chassent la nuit.', 'Les hibous chassent la nuit.', 'Les hiboux chasse la nuit.'], 'Hibou est une exception en « x ». Le sujet est pluriel : le verbe prend -ent.')),
    ],
  }),

  lesson('IV.1', 'Synonymes et antonymes', {
    fiche: [
      { title: 'Un synonyme', icon: '🟰', lines: ['Un synonyme est un mot qui a le même sens ou un sens proche d’un autre.', 'Il sert à éviter les répétitions dans un texte.', 'Dans le dictionnaire, il est souvent noté SYN.'], ex: ['drôle = amusant', 'bateau, embarcation, paquebot, voilier'] },
      { title: 'Un antonyme', icon: '↔️', lines: ['L’antonyme d’un mot est un mot de sens contraire.', 'On peut parfois le trouver en ajoutant un préfixe : mal-, in-, dé-, sur-…', 'Dans le dictionnaire, il est souvent noté ANT ou CONTR.'], ex: ['premier ≠ dernier', 'heureux ≠ malheureux, actif ≠ inactif, faire ≠ défaire', 'clair ≠ sombre, grand ≠ petit'] },
    ],
    items: [
      ask(SYN, 'Quel mot est un synonyme de « drôle » ?', ['amusant', 'triste', 'sérieux'], 'Un synonyme a le même sens ou un sens proche : drôle = amusant.',
        { alt: ask(SYN, 'Quel mot est un synonyme de « rapide » ?', ['vif', 'lent', 'lourd'], 'Rapide et vif ont un sens proche. Lent est son antonyme.') }),
      ask(ANT, 'Quel est l’antonyme de « premier » ?', ['dernier', 'deuxième', 'meilleur'], 'Un antonyme est de sens contraire : premier ≠ dernier.'),
      sort(SYN, 'Ces deux mots sont-ils synonymes ou antonymes ?', ['Synonymes', 'Antonymes'], [['bateau / embarcation', 0], ['joyeux / gai', 0], ['commencer / débuter', 0], ['clair / sombre', 1], ['grand / petit', 1], ['ouvrir / fermer', 1]],
        'Synonymes : même sens. Antonymes : sens contraire.'),
      ask(ANT, 'Quel préfixe forme l’antonyme de « heureux » ?', ['mal-', 'in-', 'dé-'], 'Heureux ≠ malheureux.'),
      match(ANT, 'Relie chaque mot à son antonyme formé avec un préfixe.', [['actif', 'inactif'], ['faire', 'défaire'], ['heureux', 'malheureux'], ['visible', 'invisible']], 'On ajoute un préfixe : in-, dé-, mal-.',
        { alt: match(ANT, 'Relie chaque mot à son antonyme.', [['monter', 'descendre'], ['vide', 'plein'], ['propre', 'sale'], ['ancien', 'neuf']], 'Ici, l’antonyme est un mot tout à fait différent.') }),
      ask(SYN, 'À quoi sert un synonyme dans un texte ?', ['À éviter les répétitions', 'À dire le contraire', 'À allonger les mots'], 'Pour ne pas répéter le même mot, on le remplace par un synonyme.'),
      ask(SYN, 'Quel mot peut remplacer « cheval » pour éviter une répétition ?', ['monture', 'chien', 'écurie'], 'Une monture est un animal sur lequel on monte : pour un cheval, c’est un synonyme proche.'),
      ask(ANT, 'Dans le dictionnaire, quelle abréviation annonce un antonyme ?', ['CONTR.', 'SYN.', 'EX.'], 'ANT ou CONTR annoncent un antonyme ; SYN annonce un synonyme.'),
      ask(SYN, 'Quel mot est un synonyme de « débuter » ?', ['commencer', 'terminer', 'continuer'], 'Débuter et commencer ont le même sens. Terminer est un antonyme.'),
      plus(ask(SYN, 'Quel mot remplace le mieux « dit » dans « « Au secours ! » dit-il très fort. » ?', ['cria', 'chuchota', 'murmura'], 'Il parle très fort et appelle à l’aide : « cria » est le synonyme le plus précis.')),
      plus(ask(ANT, 'Quel est l’antonyme de « tôt » ?', ['tard', 'vite', 'souvent'], 'Tôt ≠ tard.')),
    ],
  }),
];
