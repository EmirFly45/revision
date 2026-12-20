// LEÇONS D'EXEMPLE : elles servent à essayer l'application. Elles ne viennent PAS des cours importés
// et sont signalées comme telles à l'écran. Elles se masquent dans les réglages.
// Découpe : « · » sépare les syllabes ; en anglais, la syllabe accentuée est en MAJUSCULES.
const qcm = (id, notion, q, choices, answer, why) => ({ id, type: 'qcm', notion, q, choices, answer, why });

export const EXAMPLES = [
  {
    id: 'ex-fr-sujet', subject: 'fr', mode: 'revision', example: true, title: 'Le verbe s’accorde avec le sujet',
    fiche: [
      { title: 'À quoi sert cette règle ?', icon: '💡', lines: ['Dans une phrase, la fin du verbe change.', 'La fin du verbe dépend du sujet de la phrase.'], ex: ['Le chien joue.', 'Les chiens jouent.'] },
      { title: 'Comment trouver le sujet ?', icon: '🔎', lines: ['Étape 1 : je cherche le verbe de la phrase.', 'Étape 2 : je pose la question « Qui est-ce qui ? » devant le verbe.', 'Étape 3 : la réponse à ma question est le sujet.'], ex: ['Les élèves écoutent la consigne.', 'Qui est-ce qui écoute la consigne ? Ce sont les élèves.'] },
      { title: 'Les terminaisons des verbes en -er au présent', icon: '🧩', lines: ['Voici le verbe « regarder » au présent.'], table: [['je', 'regard|e'], ['tu', 'regard|es'], ['il, elle', 'regard|e'], ['nous', 'regard|ons'], ['vous', 'regard|ez'], ['ils, elles', 'regard|ent']] },
    ],
    vocab: [
      { word: 'le cartable', emoji: '🎒', syll: 'le car·ta·ble', ex: 'Je range mes livres dans mon cartable.' },
      { word: 'le cahier', emoji: '📓', syll: 'le ca·hier', ex: 'J’écris la leçon dans mon cahier.' },
      { word: 'la consigne', emoji: '📋', syll: 'la con·si·gne', ex: 'Je lis la consigne avant de commencer l’exercice.' },
      { word: 'la récréation', emoji: '⚽', syll: 'la ré·cré·a·tion', ex: 'Les élèves jouent dehors pendant la récréation.' },
    ],
    anim: { type: 'morph', title: 'Change le sujet et regarde la fin du verbe', rule: 'Quand le sujet change, la fin du verbe change aussi.', frames: [
      { label: 'Le chat', parts: [['Le chat', 's'], ['saut', 'v'], ['e', 'e'], ['sur la table.', '']], note: 'Le sujet est « le chat ». Il y a un seul chat. Le verbe se termine par -e.' },
      { label: 'Les chats', parts: [['Les chats', 's'], ['saut', 'v'], ['ent', 'e'], ['sur la table.', '']], note: 'Le sujet est « les chats ». Il y a plusieurs chats. Le verbe se termine par -ent.' },
      { label: 'Nous', parts: [['Nous', 's'], ['saut', 'v'], ['ons', 'e'], ['sur la table.', '']], note: 'Le sujet est « nous ». Le verbe se termine par -ons.' },
      { label: 'Tu', parts: [['Tu', 's'], ['saut', 'v'], ['es', 'e'], ['sur la table.', '']], note: 'Le sujet est « tu ». Le verbe se termine par -es.' },
    ] },
    items: [
      qcm('s1', 'Trouver le sujet', 'Quel est le sujet dans la phrase « Ma sœur regarde un film. » ?', ['Ma sœur', 'regarde', 'un film'], 'Ma sœur', 'Qui est-ce qui regarde un film ? C’est ma sœur. Le sujet est donc « ma sœur ».'),
      qcm('s2', 'Trouver le sujet', 'Quel est le sujet dans la phrase « Les joueurs entrent sur le terrain. » ?', ['Les joueurs', 'entrent', 'le terrain'], 'Les joueurs', 'Qui est-ce qui entre sur le terrain ? Ce sont les joueurs. Le sujet est donc « les joueurs ».'),
      qcm('a1', 'Accorder le verbe', 'Quel verbe complète la phrase « Les enfants … au ballon. » ?', ['joue', 'jouent', 'jouons'], 'jouent', 'Le sujet est « les enfants ». Il y a plusieurs enfants. Le verbe se termine donc par -ent.'),
      qcm('a2', 'Accorder le verbe', 'Quel verbe complète la phrase « Tu … une chanson. » ?', ['chante', 'chantes', 'chantent'], 'chantes', 'Le sujet est « tu ». Le verbe se termine donc par -es.'),
      qcm('a3', 'Accorder le verbe', 'Quel verbe complète la phrase « Nous … la télévision. » ?', ['regardons', 'regardez', 'regardent'], 'regardons', 'Le sujet est « nous ». Le verbe se termine donc par -ons.'),
      { id: 'm1', type: 'match', notion: 'Accorder le verbe', q: 'Relie chaque sujet au verbe qui va avec lui.', pairs: [['Je', 'parle'], ['Nous', 'parlons'], ['Vous', 'parlez']], why: 'Avec « je », le verbe se termine par -e. Avec « nous », il se termine par -ons. Avec « vous », il se termine par -ez.' },
      { id: 'o1', type: 'order', notion: 'Construire la phrase', q: 'Remets les mots dans l’ordre pour former une phrase.', answer: 'Les élèves écoutent le professeur.', why: 'Le sujet « les élèves » vient en premier. Le verbe « écoutent » vient juste après.' },
      { id: 'o2', type: 'order', notion: 'Construire la phrase', q: 'Remets les mots dans l’ordre pour former une phrase.', answer: 'Mon frère range sa chambre.', why: 'Le sujet « mon frère » vient en premier. Le verbe « range » vient juste après.' },
    ],
  },
  {
    id: 'ex-fr-gn', subject: 'fr', mode: 'revision', example: true, title: 'L’accord dans le groupe nominal',
    fiche: [
      { title: 'Qu’est-ce qu’un groupe nominal ?', icon: '💡', lines: ['Un groupe nominal (GN) est un groupe de mots construit autour d’un nom.', 'On y trouve souvent un déterminant, un nom et un adjectif.'], ex: ['un grand jardin', 'Déterminant : « un ». Adjectif : « grand ». Nom : « jardin ».'] },
      { title: 'La règle de l’accord', icon: '🧩', lines: ['Le nom commande le groupe.', 'Le déterminant et l’adjectif prennent le genre et le nombre du nom.'], ex: ['un pull vert', 'une veste verte', 'des vestes vertes'] },
    ],
    vocab: [
      { word: 'la veste', emoji: '🧥', syll: 'la ves·te', ex: 'Je mets ma veste verte quand il fait froid.' },
      { word: 'le jardin', emoji: '🏡', syll: 'le jar·din', ex: 'Il y a un grand jardin derrière la maison.' },
      { word: 'la fleur', emoji: '🌸', syll: 'la fleur', ex: 'Une fleur blanche pousse dans le jardin.' },
    ],
    anim: { type: 'morph', title: 'Change le nom et regarde l’adjectif', rule: 'L’adjectif prend le genre et le nombre du nom.', frames: [
      { label: 'un pull', parts: [['un', 's'], ['pull', 's'], ['vert', 'v']], note: '« Pull » est masculin singulier. L’adjectif s’écrit « vert ».' },
      { label: 'une veste', parts: [['une', 's'], ['veste', 's'], ['vert', 'v'], ['e', 'e']], note: '« Veste » est féminin singulier. J’ajoute un -e : « verte ».' },
      { label: 'des pulls', parts: [['des', 's'], ['pulls', 's'], ['vert', 'v'], ['s', 'e']], note: '« Pulls » est masculin pluriel. J’ajoute un -s : « verts ».' },
      { label: 'des vestes', parts: [['des', 's'], ['vestes', 's'], ['vert', 'v'], ['es', 'e']], note: '« Vestes » est féminin pluriel. J’ajoute -es : « vertes ».' },
    ] },
    items: [
      { id: 't1', type: 'sort', notion: 'Singulier ou pluriel', q: 'Range chaque groupe de mots dans le bon panier.', bins: ['Singulier : un seul', 'Pluriel : plusieurs'], cards: [['une fleur blanche', 0], ['des chats noirs', 1], ['mon petit frère', 0], ['les grandes maisons', 1]], why: 'Les mots « une » et « mon » annoncent le singulier. Les mots « des » et « les » annoncent le pluriel.' },
      qcm('g1', 'Accorder l’adjectif', 'Quel adjectif complète le groupe « une porte … » ?', ['ouvert', 'ouverte', 'ouvertes'], 'ouverte', 'Le nom « porte » est féminin singulier. L’adjectif prend donc un -e : « ouverte ».'),
      qcm('g2', 'Accorder l’adjectif', 'Quel adjectif complète le groupe « des crayons … » ?', ['bleu', 'bleue', 'bleus'], 'bleus', 'Le nom « crayons » est masculin pluriel. L’adjectif prend donc un -s : « bleus ».'),
      qcm('g3', 'Accorder l’adjectif', 'Quel adjectif complète le groupe « des fleurs … » ?', ['blanc', 'blanche', 'blanches'], 'blanches', 'Le nom « fleurs » est féminin pluriel. L’adjectif s’écrit donc « blanches ».'),
      qcm('g4', 'Reconnaître le nom', 'Quel mot est le nom dans le groupe « un petit chien » ?', ['un', 'petit', 'chien'], 'chien', '« Chien » désigne un animal. C’est le nom. Le mot « petit » dit comment est le chien.'),
      { id: 'o1', type: 'order', notion: 'Construire la phrase', q: 'Remets les mots dans l’ordre pour former une phrase.', answer: 'Elle porte une veste verte.', why: 'Le sujet « elle » vient en premier, puis le verbe « porte », puis le groupe « une veste verte ».' },
    ],
  },
  {
    id: 'ex-en-be', subject: 'en', mode: 'revision', example: true, title: 'Le verbe « be » : am, is, are',
    fiche: [
      { title: 'À quoi sert le verbe « be » ?', icon: '💡', lines: ['Le verbe « be » veut dire « être ».', 'Il sert à dire qui est une personne ou comment est une chose.'], en: ['I am a student.', 'The ruler is yellow.'] },
      { title: 'Quelle forme choisir ?', icon: '🧩', lines: ['La forme du verbe dépend du sujet.'], lang: 'en', table: [['I', '|am'], ['he, she, it', '|is'], ['you, we, they', '|are']] },
      { title: 'Comment poser une question ?', icon: '❓', lines: ['Pour poser une question, je mets le verbe « be » devant le sujet.'], en: ['You are ready.', 'Are you ready?'] },
    ],
    vocab: [
      { word: 'pencil', fr: 'un crayon', emoji: '✏️', syll: 'PEN·cil', ex: 'The pencil is red.', exFr: 'Le crayon est rouge.' },
      { word: 'ruler', fr: 'une règle', emoji: '📏', syll: 'RU·ler', ex: 'The ruler is on the desk.', exFr: 'La règle est sur le bureau.' },
      { word: 'teacher', fr: 'un professeur', emoji: '🧑‍🏫', syll: 'TEA·cher', ex: 'The teacher is in the classroom.', exFr: 'Le professeur est dans la classe.' },
      { word: 'computer', fr: 'un ordinateur', emoji: '💻', syll: 'com·PU·ter', ex: 'My computer is new.', exFr: 'Mon ordinateur est neuf.' },
      { word: 'window', fr: 'une fenêtre', emoji: '🪟', syll: 'WIN·dow', ex: 'The window is open.', exFr: 'La fenêtre est ouverte.' },
    ],
    anim: { type: 'swap', title: 'Transforme la phrase en question', rule: 'Pour poser une question, le verbe « be » passe devant le sujet.', lang: 'en', pairs: [
      { from: [['You', 's'], ['are', 'v'], ['happy', '']], to: [1, 0, 2], a: 'You are happy.', b: 'Are you happy?' },
      { from: [['She', 's'], ['is', 'v'], ['at school', '']], to: [1, 0, 2], a: 'She is at school.', b: 'Is she at school?' },
      { from: [['They', 's'], ['are', 'v'], ['in the garden', '']], to: [1, 0, 2], a: 'They are in the garden.', b: 'Are they in the garden?' },
    ] },
    items: [
      qcm('b1', 'Choisir am, is ou are', 'Quel mot complète la phrase « I … a student. » ?', ['am', 'is', 'are'], 'am', 'Le sujet est « I ». Avec « I », on utilise toujours « am ».'),
      qcm('b2', 'Choisir am, is ou are', 'Quel mot complète la phrase « The teacher … in the classroom. » ?', ['am', 'is', 'are'], 'is', 'Le sujet est « the teacher ». C’est une seule personne. On utilise donc « is ».'),
      qcm('b3', 'Choisir am, is ou are', 'Quel mot complète la phrase « We … friends. » ?', ['am', 'is', 'are'], 'are', 'Le sujet est « we ». Avec « we », on utilise « are ».'),
      { id: 'm1', type: 'match', notion: 'Vocabulaire de la classe', q: 'Relie chaque mot anglais à sa traduction.', lang: 'en', pairs: [['pencil', 'un crayon'], ['ruler', 'une règle'], ['window', 'une fenêtre']], why: '« Pencil » veut dire « un crayon ». « Ruler » veut dire « une règle ». « Window » veut dire « une fenêtre ».' },
      { id: 'm2', type: 'match', notion: 'Choisir am, is ou are', q: 'Relie chaque sujet à la bonne forme du verbe « be ».', lang: 'en', pairs: [['I', 'am'], ['She', 'is'], ['They', 'are']], why: 'On dit « I am », « she is » et « they are ».' },
      { id: 'o1', type: 'order', notion: 'Poser une question', lang: 'en', q: 'Remets les mots dans l’ordre pour former une question.', answer: 'Are you ready?', why: 'Dans une question, le verbe « are » vient avant le sujet « you ».' },
      { id: 'o2', type: 'order', notion: 'Construire la phrase', lang: 'en', q: 'Remets les mots dans l’ordre pour former une phrase.', answer: 'The ruler is yellow.', why: 'Le sujet « the ruler » vient en premier. Le verbe « is » vient juste après.' },
    ],
  },
  {
    id: 'ex-en-prepa', subject: 'en', mode: 'preparation', example: true, title: 'Feuille d’exemple : In my classroom',
    text: `In my classroom

teacher = un professeur
desk = un bureau
board = un tableau
door = une porte

Complete the sentences with am, is or are.
1. The door [is] open.
2. The books [are] on the desk.
3. I [am] next to the window.
4. My teacher [is] very kind.

Put the words in order.
is / The / green / board => The board is green.
are / We / classroom / in / the => We are in the classroom.`,
    art: { teacher: '🧑‍🏫', desk: '🪑', board: '🟩', door: '🚪' },
  },
];
