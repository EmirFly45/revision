// Les évaluations de Mehdi (1re secondaire) et les leçons pour s'y préparer.
// BROUILLON : les réponses doivent être vérifiées par le parent avant d'être mises dans l'application.
// Les mots de la leçon peuvent changer d'un professeur à l'autre : on garde ceux du cours de Mehdi.

const qcm = (id, notion, q, choices, answer, why) => ({ id, type: 'qcm', notion, q, choices, answer, why });
const match = (id, notion, q, pairs, why) => ({ id, type: 'match', notion, q, pairs, why });
const sort = (id, notion, q, bins, cards, why) => ({ id, type: 'sort', notion, q, bins, cards, why });
const order = (id, notion, answer, why) => ({ id, type: 'order', notion, q: 'Remets les mots dans l’ordre pour former une phrase.', answer, why });
// Une phrase anglaise : lue en anglais, et sa traduction s'affiche après la réponse.
const orderEn = (id, notion, answer, why, fr) => ({ id, type: 'order', lang: 'en', notion, q: 'Remets les mots dans l’ordre pour former une phrase.', answer, why, fr });

/**
 * Les évaluations, telles que le parent les a données : « text » est recopié mot pour mot, sans rien changer.
 * subject ne sert qu'à la couleur ; vocab : jusqu'à cette évaluation, les mots du jour viennent de ses leçons ; lessons : les leçons de l'application pour réviser.
 */
export const EVALUATIONS = [
  { id: 'ev-1', day: '2027-01-11', date: 'Lun 11/01', subject: 'fr', text: 'Français, chapitre 1, schéma narratif et actanciel (sur 1), prof Godefroid', lessons: ['ev-fr-narratif', 'ev-fr-actanciel'] },
  { id: 'ev-2', day: '2027-01-13', date: 'Mer 13/01', subject: 'hg', text: 'FHGES Géographie, la croissance démographique (sur 1), prof Gaban', lessons: ['ev-geo-demo-1', 'ev-geo-demo-2'] },
  { id: 'ev-3', day: '2027-01-18', date: 'Lun 18/01', subject: 'fr', text: 'Français, vidéo d’1 min 30 à 2 min pour résumer un conte, à rendre sur Teams avant 23h59, prof Godefroid', lessons: ['ev-fr-video'] },
  { id: 'ev-4', day: '2027-01-21', date: 'Jeu 21/01', subject: 'hg', text: 'FHGES Formation économique et sociale, l’offre et la demande (sur 1), prof Gaban', lessons: ['ev-fes-marche'] },
  { id: 'ev-5', day: '2027-01-22', date: 'Ven 22/01', subject: 'en', vocab: true, text: 'Anglais, U5 grammaire et vocabulaire Unit 1 (sur 1), prof Loiseaux', lessons: ['en1-u1-presenter', 'en1-u1-possessif', 'en1-u1-pays-europe', 'en1-u1-pays-anglais', 'en1-u1-pays-monde', 'en1-u1-metiers-1', 'en1-u1-metiers-2', 'en1-u1-identite-numerique', 'en1-u1-visage', 'en1-u1-corps', 'en1-u1-allure', 'en1-u1-cheveux', 'en1-u1-signes', 'en1-u1-accessoires', 'en1-u1-decrire'] }, // tout le vocabulaire et la grammaire de l'Unit 1
  { id: 'ev-6', day: '2027-01-22', date: 'Ven 22/01', subject: 'en', text: 'Anglais, CA Unit 1 (sur 1), prof Loiseaux', lessons: ['en1-u1-presenter', 'en1-u1-decrire', 'en1-u1-pays-anglais'] },
  { id: 'ev-7', day: '2027-01-25', date: 'Lun 25/01', subject: 'en', text: 'Anglais, EE Unit 1 (sur 1), prof Loiseaux', lessons: ['ev-en-u1-ecrire'] },
];

const lesson = (id, subject, title, fiche, items) => ({ id, subject, mode: 'revision', title, fiche, vocab: [], items });

export const EVAL_LESSONS = [
  // ---------- FRANÇAIS : le schéma narratif ----------
  lesson('ev-fr-narratif', 'fr', 'Le schéma narratif : les 5 étapes d’une histoire', [
    { title: 'Les 5 étapes', icon: '🪜', lines: [
      '1. La situation initiale : au début, tout est calme. On présente le héros, le lieu et le moment.',
      '2. L’élément perturbateur : un problème arrive. L’histoire commence vraiment.',
      '3. Les péripéties : ce sont les actions et les aventures du héros.',
      '4. Le dénouement : le problème est réglé, en bien ou en mal.',
      '5. La situation finale : à la fin, tout redevient calme.'] },
    { title: 'Un truc pour retenir', icon: '💡', lines: ['Calme → problème → aventures → solution → calme.'], ex: ['Il était une fois… → Un jour… → Alors… → Finalement… → Depuis ce jour…'] },
  ], [
    match('n1', 'Les 5 étapes', 'Relie chaque étape à ce qui se passe.', [['La situation initiale', 'Tout est calme au début.'], ['L’élément perturbateur', 'Un problème arrive.'], ['La situation finale', 'Tout redevient calme.']], 'L’histoire commence calme, un problème arrive, puis tout redevient calme à la fin.'),
    match('n2', 'Les 5 étapes', 'Relie chaque étape à ce qui se passe.', [['Les péripéties', 'Les aventures du héros.'], ['Le dénouement', 'Le problème est réglé.'], ['La situation initiale', 'On présente le héros.']], 'Les péripéties sont les aventures. Au dénouement, le problème est réglé.'),
    qcm('n3', 'Les 5 étapes', 'Quelle étape vient juste après la situation initiale ?', ['L’élément perturbateur', 'Le dénouement', 'La situation finale'], 'L’élément perturbateur', 'Après le début calme, un problème arrive : c’est l’élément perturbateur.'),
    qcm('n4', 'Les 5 étapes', 'Quelle étape vient juste avant la situation finale ?', ['Le dénouement', 'Les péripéties', 'L’élément perturbateur'], 'Le dénouement', 'Le problème est d’abord réglé (le dénouement), puis tout redevient calme (la situation finale).'),
    qcm('n5', 'Le Petit Chaperon rouge', '« Il était une fois une petite fille qui vivait avec sa mère près d’une forêt. » Quelle étape est-ce ?', ['La situation initiale', 'Les péripéties', 'Le dénouement'], 'La situation initiale', '« Il était une fois » : c’est le début calme. On présente le héros et le lieu.'),
    qcm('n6', 'Le Petit Chaperon rouge', '« Sa mère lui demande d’apporter une galette à sa grand-mère malade. » Quelle étape est-ce ?', ['L’élément perturbateur', 'La situation finale', 'Le dénouement'], 'L’élément perturbateur', 'Quelque chose change : la petite fille doit partir. L’histoire commence vraiment.'),
    qcm('n7', 'Le Petit Chaperon rouge', '« Dans la forêt, elle rencontre le loup. Le loup court chez la grand-mère et la mange. » Quelle étape est-ce ?', ['Les péripéties', 'La situation initiale', 'La situation finale'], 'Les péripéties', 'Ce sont les aventures et les actions de l’histoire : les péripéties.'),
    qcm('n8', 'Le Petit Chaperon rouge', '« Un chasseur entend le loup, ouvre son ventre et sauve la grand-mère et la petite fille. » Quelle étape est-ce ?', ['Le dénouement', 'L’élément perturbateur', 'La situation initiale'], 'Le dénouement', 'Le problème est réglé : c’est le dénouement. (Cette fin est celle des frères Grimm.)'),
    qcm('n9', 'Les mots qui aident', 'Quels mots annoncent souvent l’élément perturbateur ?', ['Soudain, un jour…', 'Il était une fois…', 'Depuis ce jour…'], 'Soudain, un jour…', '« Soudain » ou « un jour » annoncent qu’un problème arrive.'),
    sort('n10', 'Début ou fin ?', 'Range chaque phrase dans le bon panier.', ['Situation initiale', 'Situation finale'], [['Il était une fois un roi très riche.', 0], ['Ils vécurent heureux pour toujours.', 1], ['Dans un petit village vivait un meunier.', 0], ['Depuis ce jour, le village est en paix.', 1]], '« Il était une fois » et « vivait » présentent le début. « Pour toujours » et « depuis ce jour » racontent la fin.'),
  ]),

  // ---------- FRANÇAIS : le schéma actanciel ----------
  lesson('ev-fr-actanciel', 'fr', 'Le schéma actanciel : le rôle de chaque personnage', [
    { title: 'Les 6 rôles', icon: '🎭', lines: [
      'Le sujet : le héros. C’est lui qui cherche quelque chose.',
      'L’objet : ce que le héros cherche ou veut faire.',
      'Le destinateur : ce qui pousse le héros à agir (une personne ou un sentiment).',
      'Le destinataire : celui qui profite de la réussite.',
      'Les adjuvants : ceux qui aident le héros.',
      'Les opposants : ceux qui empêchent le héros de réussir.'] },
    { title: 'Les questions à poser', icon: '🔎', lines: ['Qui est le héros ? → le sujet', 'Que cherche-t-il ? → l’objet', 'Qui l’aide ? → les adjuvants', 'Qui le gêne ? → les opposants'] },
  ], [
    match('a1', 'Les 6 rôles', 'Relie chaque rôle à sa question.', [['Le sujet', 'Qui est le héros ?'], ['L’objet', 'Que cherche le héros ?'], ['Les adjuvants', 'Qui aide le héros ?']], 'Le sujet est le héros, l’objet est ce qu’il cherche, les adjuvants l’aident.'),
    match('a2', 'Les 6 rôles', 'Relie chaque rôle à sa question.', [['Les opposants', 'Qui gêne le héros ?'], ['Le destinateur', 'Qui pousse le héros à agir ?'], ['Le destinataire', 'Qui profite de la réussite ?']], 'Les opposants gênent, le destinateur pousse à agir, le destinataire profite.'),
    qcm('a3', 'Le Petit Chaperon rouge', 'Dans le Petit Chaperon rouge, qui est le sujet (le héros) ?', ['Le Petit Chaperon rouge', 'Le loup', 'Le chasseur'], 'Le Petit Chaperon rouge', 'C’est elle qui part et qui veut faire quelque chose : c’est l’héroïne, le sujet.'),
    qcm('a4', 'Le Petit Chaperon rouge', 'Dans le Petit Chaperon rouge, quel est le rôle du loup ?', ['Opposant', 'Adjuvant', 'Destinataire'], 'Opposant', 'Le loup empêche la petite fille de réussir : c’est un opposant.'),
    qcm('a5', 'Le Petit Chaperon rouge', 'Dans le Petit Chaperon rouge (fin des frères Grimm), quel est le rôle du chasseur ?', ['Adjuvant', 'Opposant', 'Sujet'], 'Adjuvant', 'Le chasseur aide en sauvant la petite fille et sa grand-mère : c’est un adjuvant.'),
    qcm('a6', 'Le Petit Chaperon rouge', 'Quel est l’objet : que veut faire le Petit Chaperon rouge ?', ['Apporter la galette à sa grand-mère', 'Manger la grand-mère', 'Se promener avec le chasseur'], 'Apporter la galette à sa grand-mère', 'L’objet, c’est ce que l’héroïne veut faire : apporter la galette à sa grand-mère.'),
    qcm('a7', 'Le Petit Chaperon rouge', 'Qui est le destinateur, qui pousse la petite fille à partir ?', ['Sa mère', 'Le loup', 'Le chasseur'], 'Sa mère', 'C’est sa mère qui lui demande d’aller chez la grand-mère : c’est le destinateur.'),
    qcm('a8', 'Cendrillon', 'Dans Cendrillon, quel est le rôle de la fée marraine ?', ['Adjuvant', 'Opposant', 'Objet'], 'Adjuvant', 'La fée donne à Cendrillon une robe et un carrosse : elle l’aide. C’est un adjuvant.'),
    sort('a9', 'Cendrillon', 'Dans Cendrillon, qui aide et qui gêne l’héroïne ?', ['Adjuvants : ils aident', 'Opposants : ils gênent'], [['la fée marraine', 0], ['la belle-mère', 1], ['les demi-sœurs', 1], ['les souris et le rat transformés', 0]], 'La fée et les animaux transformés aident Cendrillon. La belle-mère et les demi-sœurs la gênent.'),
  ]),

  // ---------- FRANÇAIS : préparer la vidéo ----------
  lesson('ev-fr-video', 'fr', 'Préparer ma vidéo : résumer un conte', [
    { title: 'Mon plan en 5 phrases', icon: '🎬', lines: [
      'Je dis le titre du conte.',
      'Je fais une ou deux phrases pour chaque étape du schéma narratif.',
      'Je raconte au présent.',
      'Je garde l’essentiel : pas de petits détails.',
      'Je m’entraîne à voix haute avec un chronomètre : de 1 min 30 à 2 min.'] },
    { title: 'Avant de rendre', icon: '✅', lines: ['Je regarde ma vidéo une fois en entier.', 'Je la dépose sur Teams avant 23 h 59, avec un adulte si j’ai besoin.'] },
  ], [
    qcm('v1', 'Le résumé', 'Un résumé, qu’est-ce que c’est ?', ['Raconter l’histoire en plus court.', 'Raconter tous les détails.', 'Donner seulement mon avis.'], 'Raconter l’histoire en plus court.', 'Un résumé garde l’essentiel de l’histoire, en plus court.'),
    qcm('v2', 'Le résumé', 'Que dis-tu en premier dans ta vidéo ?', ['Le titre du conte', 'La fin de l’histoire', 'Le nom du méchant'], 'Le titre du conte', 'On commence par présenter le conte : son titre.'),
    qcm('v3', 'Le résumé', 'Quel temps utilises-tu pour raconter ?', ['Le présent', 'Le futur', 'Tous les temps mélangés'], 'Le présent', 'Au présent, c’est plus simple et plus clair : « Le loup arrive chez la grand-mère. »'),
    qcm('v4', 'Le résumé', 'Quelle phrase est un bon résumé de la situation initiale du Petit Chaperon rouge ?', ['Une petite fille vit avec sa mère près d’une forêt.', 'Le chasseur ouvre le ventre du loup.', 'La galette est très bonne.'], 'Une petite fille vit avec sa mère près d’une forêt.', 'La situation initiale présente le héros et le lieu.'),
    order('v5', 'Construire une phrase du résumé', 'Un jour, sa mère l’envoie chez sa grand-mère.', '« Un jour » annonce l’élément perturbateur. Puis le sujet, le verbe et la suite.'),
  ]),

  // ---------- GÉOGRAPHIE : la croissance démographique ----------
  lesson('ev-geo-demo-1', 'hg', 'La croissance démographique : les mots', [
    { title: 'Les mots à connaître', icon: '📖', lines: [
      'La démographie : l’étude de la population (le nombre d’habitants et son évolution).',
      'La natalité : les naissances.',
      'La mortalité : les décès.',
      'L’accroissement naturel = les naissances moins les décès.',
      'La croissance démographique : l’augmentation de la population.'] },
    { title: 'Le calcul', icon: '🧮', lines: ['Accroissement naturel = naissances − décès.', 'Plus de naissances que de décès : la population augmente.', 'Plus de décès que de naissances : la population diminue.'], ex: ['1 000 naissances − 600 décès = 400 habitants en plus.'] },
  ], [
    match('d1', 'Les mots', 'Relie chaque mot à son sens.', [['La natalité', 'les naissances'], ['La mortalité', 'les décès'], ['La démographie', 'l’étude de la population']], 'Natalité = naître. Mortalité = mourir. Démographie = l’étude de la population.'),
    qcm('d2', 'Le calcul', 'Comment calcule-t-on l’accroissement naturel ?', ['naissances − décès', 'naissances + décès', 'décès − naissances'], 'naissances − décès', 'On enlève les décès aux naissances.'),
    qcm('d3', 'Le calcul', 'Une ville a 500 naissances et 300 décès en un an. Quel est l’accroissement naturel ?', ['+ 200', '+ 800', '− 200'], '+ 200', '500 − 300 = 200. La population augmente de 200 personnes.'),
    qcm('d4', 'Le calcul', 'Un pays a plus de décès que de naissances. Que fait sa population (sans compter les migrations) ?', ['Elle diminue', 'Elle augmente', 'Elle ne change pas'], 'Elle diminue', 'Plus de personnes meurent qu’il n’en naît : la population diminue.'),
    qcm('d5', 'Le calcul', '2 000 naissances et 2 000 décès : que fait la population (sans les migrations) ?', ['Elle reste stable', 'Elle augmente', 'Elle diminue'], 'Elle reste stable', '2 000 − 2 000 = 0 : autant de naissances que de décès.'),
    sort('d6', 'Augmente ou diminue ?', 'Range chaque pays imaginaire dans le bon panier.', ['La population augmente', 'La population diminue'], [['900 naissances, 400 décès', 0], ['300 naissances, 700 décès', 1], ['1 200 naissances, 1 000 décès', 0], ['500 naissances, 600 décès', 1]], 'Plus de naissances que de décès : elle augmente. Plus de décès : elle diminue.'),
  ]),
  lesson('ev-geo-demo-2', 'hg', 'La croissance démographique dans le monde', [
    { title: 'La population du monde', icon: '🌍', lines: [
      'Vers 1800 : environ 1 milliard d’habitants.',
      'En 1950 : environ 2,5 milliards.',
      'Aujourd’hui : plus de 8 milliards.',
      'La population a beaucoup augmenté depuis 1950 : on parle d’explosion démographique.'] },
    { title: 'Pourquoi ?', icon: '🏥', lines: ['La mortalité a baissé grâce aux médicaments, aux vaccins, à l’hygiène et à une meilleure nourriture.', 'Pendant longtemps, les naissances sont restées nombreuses.'] },
    { title: 'Pas partout pareil', icon: '🗺️', lines: ['En Afrique, la population augmente vite : beaucoup de naissances.', 'En Europe, elle augmente très peu : peu de naissances.'] },
  ], [
    qcm('w1', 'Les chiffres', 'Combien d’habitants y a-t-il aujourd’hui sur la Terre ?', ['Plus de 8 milliards', 'Environ 1 milliard', 'Environ 80 millions'], 'Plus de 8 milliards', 'Aujourd’hui, la Terre compte plus de 8 milliards d’habitants.'),
    qcm('w2', 'Les chiffres', 'Depuis quand la population du monde augmente-t-elle très vite ?', ['Depuis 1950 environ', 'Depuis l’an 1000', 'Depuis 2020'], 'Depuis 1950 environ', 'Depuis 1950, la population a plus que triplé : c’est l’explosion démographique.'),
    qcm('w3', 'Les causes', 'Pourquoi la population a-t-elle beaucoup augmenté ?', ['La mortalité a baissé', 'Les naissances ont disparu', 'Les gens ont quitté la Terre'], 'La mortalité a baissé', 'Grâce aux médicaments, aux vaccins et à l’hygiène, moins de gens meurent jeunes.'),
    sort('w4', 'Les causes', 'Qu’est-ce qui fait baisser la mortalité ?', ['Fait baisser la mortalité', 'N’a rien à voir'], [['les vaccins', 0], ['l’eau propre', 0], ['la couleur des maisons', 1], ['les médicaments', 0]], 'Vaccins, médicaments et eau propre protègent la santé. La couleur des maisons ne change rien.'),
    qcm('w5', 'Pas partout pareil', 'Sur quel continent la population augmente-t-elle le plus vite ?', ['L’Afrique', 'L’Europe', 'L’Antarctique'], 'L’Afrique', 'En Afrique, il y a beaucoup de naissances : la population augmente vite.'),
    qcm('w6', 'Pas partout pareil', 'Que fait la population en Europe ?', ['Elle augmente très peu.', 'Elle augmente très vite.', 'Elle double chaque année.'], 'Elle augmente très peu.', 'En Europe, il y a peu de naissances : la population augmente très peu.'),
  ]),

  // ---------- FES : l'offre et la demande ----------
  lesson('ev-fes-marche', 'hg', 'L’offre et la demande', [
    { title: 'Les mots', icon: '🛒', lines: [
      'Le marché : le lieu où les vendeurs et les acheteurs se rencontrent.',
      'L’offre : ce que les vendeurs proposent à vendre.',
      'La demande : ce que les acheteurs veulent acheter.',
      'Le prix : ce qu’on paie pour un bien ou un service.'] },
    { title: 'La règle', icon: '⚖️', lines: [
      'Beaucoup d’acheteurs, peu de produits : le prix monte.',
      'Beaucoup de produits, peu d’acheteurs : le prix baisse.',
      'Quand l’offre et la demande sont égales, on parle de prix d’équilibre.'], ex: ['En été, il y a beaucoup de fraises : elles coûtent moins cher.', 'En hiver, il y en a peu : elles coûtent plus cher.'] },
  ], [
    match('e1', 'Les mots', 'Relie chaque mot à son sens.', [['L’offre', 'ce que les vendeurs proposent'], ['La demande', 'ce que les acheteurs veulent'], ['Le marché', 'le lieu où ils se rencontrent']], 'L’offre vient des vendeurs, la demande vient des acheteurs, ils se rencontrent sur le marché.'),
    qcm('e2', 'Les mots', 'Le boulanger prépare 100 pains à vendre. Qu’est-ce que c’est ?', ['l’offre', 'la demande', 'le prix'], 'l’offre', 'Le boulanger est un vendeur. Ce qu’il propose, c’est l’offre.'),
    qcm('e3', 'Les mots', '200 clients veulent acheter du pain. Qu’est-ce que c’est ?', ['la demande', 'l’offre', 'le marché'], 'la demande', 'Ce sont des acheteurs. Ce qu’ils veulent acheter, c’est la demande.'),
    qcm('e4', 'La règle', 'Une nouvelle console sort. Tout le monde la veut, mais il y en a peu. Que fait le prix ?', ['Il monte.', 'Il baisse.', 'Il ne change pas.'], 'Il monte.', 'La demande est plus grande que l’offre : le prix monte.'),
    qcm('e5', 'La règle', 'Le marchand a trop de tomates et peu de clients. Que fait le prix ?', ['Il baisse.', 'Il monte.', 'Il ne change pas.'], 'Il baisse.', 'L’offre est plus grande que la demande : le prix baisse pour vendre quand même.'),
    sort('e6', 'La règle', 'Le prix monte ou baisse ?', ['Le prix monte', 'Le prix baisse'], [['Beaucoup d’acheteurs, peu de produits', 0], ['Peu d’acheteurs, beaucoup de produits', 1], ['Des fraises en hiver', 0], ['Des fraises en été', 1]], 'Peu de produits pour beaucoup d’acheteurs : plus cher. Beaucoup de produits : moins cher.'),
    qcm('e7', 'La règle', 'Quand l’offre et la demande sont égales, comment appelle-t-on le prix ?', ['Le prix d’équilibre', 'Le prix cassé', 'Le prix de départ'], 'Le prix d’équilibre', 'Autant de produits que d’acheteurs : c’est le prix d’équilibre.'),
  ]),

  // ---------- ANGLAIS : écrire (EE Unit 1), avec les phrases de l'Unit 1 ----------
  lesson('ev-en-u1-ecrire', 'en', 'Unit 1 : écrire un petit texte pour me présenter', [
    { title: 'Mon plan', icon: '✍️', lines: ['1. Mon prénom.', '2. D’où je viens et où j’habite.', '3. Ma description : mes cheveux, mes yeux.', '4. Une personne de ma famille et son métier.'], ex: ['My first name is Tom.', 'I come from Belgium. I live in Brussels.', 'My hair is short and brown. My eyes are blue.', 'My mum is a nurse.'] },
    { title: 'À vérifier', icon: '✅', lines: ['Une majuscule au début, un point à la fin.', '« I » s’écrit toujours en majuscule.', 'Les pays et les nationalités prennent une majuscule : Belgium, Belgian.'] },
  ], [
    orderEn('t1', 'Me présenter', 'My first name is Tom.', '« My first name is » + le prénom.', 'Mon prénom est Tom.'),
    orderEn('t2', 'Mon pays', 'I come from Belgium.', '« I come from » + le pays.', 'Je viens de Belgique.'),
    orderEn('t3', 'Ma ville', 'I live in Brussels.', '« I live in » + la ville.', 'J’habite à Bruxelles.'),
    orderEn('t4', 'Ma description', 'My hair is short and brown.', '« My hair is » + comment sont mes cheveux.', 'Mes cheveux sont courts et bruns.'),
    orderEn('t5', 'Ma famille', 'My dad is a bus driver.', 'Devant un métier, on met « a » : « a bus driver ».', 'Mon papa est chauffeur de bus.'),
    qcm('t6', 'Ma famille', 'Quelle phrase est juste ?', ['My mum is a teacher.', 'My mum is teacher.', 'My mum are a teacher.'], 'My mum is a teacher.', 'Avec un métier, on met « a ». Avec « my mum », on dit « is ».'),
    qcm('t7', 'Les majuscules', 'Quel mot prend toujours une majuscule en anglais ?', ['I', 'my', 'from'], 'I', '« I » (je) s’écrit toujours en majuscule, même au milieu d’une phrase.'),
  ]),
];
