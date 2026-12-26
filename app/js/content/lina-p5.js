// Les autres matières de 5e primaire (Fédération Wallonie-Bruxelles) pour Lina : mathématiques, sciences, histoire et géographie.
// Ces leçons ne viennent pas de sa farde : elles portent l'étiquette « Programme de 5e primaire » et le parent peut les retirer.
// Notions habituelles de 5e uniquement ; chaque mauvais choix a sa propre explication.
import { progLesson, ask, match, sort, order } from './lina-fr.js';

const M = (n, t, d) => progLesson('math', n, t, d), S = (n, t, d) => progLesson('sci', n, t, d), H = (n, t, d) => progLesson('hg', n, t, d);

export const LINA_P5 = [
  // ---------- Mathématiques ----------
  M(1, 'Les grands nombres', {
    fiche: [
      { title: 'Les classes', icon: '🔢', lines: ['On groupe les chiffres par trois, en partant de la droite.', 'Classe des unités, classe des mille, classe des millions.'], ex: ['4 506 320 : 4 millions, 506 mille, 320 unités.'] },
      { title: 'La valeur d’un chiffre', icon: '📍', lines: ['Un chiffre vaut plus selon sa place : unités, dizaines, centaines…', 'Dans 3 728, le 7 vaut 7 centaines, soit 700.'] },
      { title: 'Lire et comparer', icon: '⚖️', lines: ['En Belgique, on dit septante (70) et nonante (90).', 'Pour comparer, le nombre qui a le plus de chiffres est le plus grand.', 'S’ils ont autant de chiffres, on compare de gauche à droite.'] },
    ],
    items: [
      ask('Les grands nombres', 'Que vaut le chiffre 5 dans 352 104 ?', ['50 000', ['5 000', '5 000 serait le chiffre des unités de mille ; ici, le 5 est aux dizaines de mille.'], ['500', 'Le 5 est dans la classe des mille, pas dans celle des unités.']], '352 104 : 3 centaines de mille, 5 dizaines de mille… donc 50 000.'),
      ask('Les grands nombres', 'Comment écrit-on « deux millions trois cent mille » en chiffres ?', ['2 300 000', ['2 000 300', 'Ici, il y aurait seulement trois cents unités.'], ['230 000', 'Il manque les millions : 230 000 est plus petit qu’un million.']], 'Deux millions = 2 000 000, plus 300 000 = 2 300 000.'),
      ask('Les grands nombres', 'Quel nombre est le plus grand ?', ['1 020 000', ['998 999', 'Il a 6 chiffres ; 1 020 000 en a 7.'], ['1 002 000', 'On compare de gauche à droite : 1 0 2… est plus grand que 1 0 0….']], 'Plus de chiffres = plus grand. Puis on compare chiffre par chiffre.'),
      ask('Les grands nombres', 'Comment dit-on 97 en Belgique ?', ['nonante-sept', ['quatre-vingt-dix-sept', 'C’est la façon de dire en France ; en Belgique, on dit nonante-sept.'], ['septante-sept', 'Septante-sept, c’est 77.']], 'En Belgique : septante = 70, nonante = 90.'),
      sort('Les grands nombres', 'Ce nombre est-il plus petit ou plus grand qu’un million ?', ['Plus petit', 'Plus grand'], [['999 999', 0], ['850 000', 0], ['100 000', 0], ['1 000 001', 1], ['3 400 000', 1], ['10 000 000', 1]], 'Un million = 1 000 000 : il s’écrit avec 7 chiffres.'),
      ask('Les grands nombres', 'Quel est l’arrondi de 4 763 à la centaine ?', ['4 800', ['4 700', 'Le chiffre des dizaines est 6 (5 ou plus) : on arrondit vers le haut.'], ['5 000', 'Ça, c’est l’arrondi au millier.']], '4 763 est plus proche de 4 800 que de 4 700.'),
      match('Les grands nombres', 'Relie chaque nombre à son écriture en lettres.', [['70 000', 'septante mille'], ['900 000', 'neuf cent mille'], ['1 000 000', 'un million'], ['90 000', 'nonante mille']], 'Les nombres se lisent classe par classe.'),
      ask('Les grands nombres', 'Combien de milliers y a-t-il dans 1 000 000 ?', ['1 000', ['100', '100 milliers = 100 000 seulement.'], ['10', '10 milliers = 10 000.']], 'Un million = mille milliers.'),
    ],
  }),

  M(2, 'Les nombres décimaux', {
    fiche: [
      { title: 'Après la virgule', icon: '🔸', lines: ['Le premier chiffre après la virgule : les dixièmes.', 'Le deuxième : les centièmes. Le troisième : les millièmes.'], ex: ['3,457 : 3 unités, 4 dixièmes, 5 centièmes, 7 millièmes.'] },
      { title: 'Zéros inutiles', icon: '0️⃣', lines: ['Un zéro à la fin de la partie décimale ne change rien : 2,5 = 2,50 = 2,500.'] },
      { title: 'Comparer', icon: '⚖️', lines: ['On compare d’abord la partie entière.', 'Puis les dixièmes, puis les centièmes…', '2,8 est plus grand que 2,75 : 8 dixièmes est plus que 7 dixièmes.'] },
    ],
    items: [
      ask('Les décimaux', 'Quel nombre est le plus grand ?', ['4,8', ['4,75', '4,75 a plus de chiffres, mais 7 dixièmes est moins que 8 dixièmes.'], ['4,08', '4,08 n’a aucun dixième : il est le plus petit.']], 'On compare les dixièmes : 8 est plus que 7 et que 0.'),
      ask('Les décimaux', 'Que vaut le chiffre 6 dans 12,364 ?', ['6 centièmes', ['6 dixièmes', 'Le premier chiffre après la virgule (3) est celui des dixièmes.'], ['6 millièmes', 'Le troisième chiffre (4) est celui des millièmes.']], '12,364 : 3 dixièmes, 6 centièmes, 4 millièmes.'),
      ask('Les décimaux', 'Quel nombre est égal à 3,5 ?', ['3,50', ['3,05', '3,05 = 3 unités et 5 centièmes, c’est moins que 3,5.'], ['35', '35 est dix fois plus grand.']], 'Un zéro à la fin de la partie décimale ne change pas la valeur.'),
      ask('Les décimaux', 'Combien font 2,5 + 1,25 ?', ['3,75', ['3,30', 'Il faut aligner les virgules : 2,50 + 1,25.'], ['4,75', 'Vérifie les unités : 2 + 1 = 3.']], '2,50 + 1,25 = 3,75 : on aligne les virgules.'),
      sort('Les décimaux', 'Ce nombre est-il plus petit ou plus grand que 1 ?', ['Plus petit que 1', 'Plus grand que 1'], [['0,99', 0], ['0,5', 0], ['0,125', 0], ['1,01', 1], ['1,5', 1], ['2,05', 1]], 'La partie entière (avant la virgule) dit si on dépasse 1.'),
      ask('Les décimaux', 'Comment écrit-on « 7 dixièmes » en nombre décimal ?', ['0,7', ['0,07', '0,07 = 7 centièmes.'], ['7,0', '7,0 = 7 unités.']], 'Les dixièmes sont juste après la virgule : 0,7.'),
      match('Les décimaux', 'Relie chaque fraction au nombre décimal égal.', [['1/10', '0,1'], ['1/100', '0,01'], ['5/10', '0,5'], ['25/100', '0,25']], 'Dixièmes : 1 chiffre après la virgule ; centièmes : 2 chiffres.'),
      ask('Les décimaux', 'Combien font 3,6 × 10 ?', ['36', ['3,60', '3,60 = 3,6 : le zéro à la fin ne multiplie pas.'], ['360', '360 = 3,6 × 100.']], '× 10 : chaque chiffre prend une valeur dix fois plus grande (la virgule recule d’un rang).'),
    ],
  }),

  M(3, 'Les fractions', {
    fiche: [
      { title: 'Lire une fraction', icon: '🍕', lines: ['Le dénominateur (en bas) dit en combien de parts égales on coupe.', 'Le numérateur (en haut) dit combien de parts on prend.'], ex: ['3/4 : on coupe en 4, on prend 3 parts.'] },
      { title: 'Fractions égales', icon: '🟰', lines: ['On multiplie ou on divise le haut et le bas par le même nombre.', '1/2 = 2/4 = 4/8 = 50/100.'] },
      { title: 'Fraction d’une quantité', icon: '🍬', lines: ['Pour trouver 3/4 de 20, je divise par 4, puis je multiplie par 3.', '20 : 4 = 5, et 5 × 3 = 15.'] },
    ],
    items: [
      ask('Les fractions', 'Combien font 3/4 de 20 ?', ['15', ['5', '5, c’est 1/4 de 20 ; il faut en prendre 3.'], ['12', 'Ce serait 3/5 de 20.']], '20 : 4 = 5, puis 5 × 3 = 15.'),
      ask('Les fractions', 'Quelle fraction est égale à 1/2 ?', ['3/6', ['2/3', '2/3 est plus que la moitié.'], ['1/4', '1/4 est la moitié d’une moitié.']], '1/2 = 3/6 : on multiplie le haut et le bas par 3.'),
      ask('Les fractions', 'Quelle fraction est la plus grande ?', ['5/8', ['3/8', 'Même dénominateur : on compare les numérateurs ; 3 est moins que 5.'], ['1/8', '1 part sur 8, c’est la plus petite.']], 'Avec le même dénominateur, la plus grande a le plus grand numérateur.'),
      ask('Les fractions', 'Que dit le dénominateur dans 2/5 ?', ['On partage en 5 parts égales.', ['On prend 5 parts.', 'Le nombre de parts prises, c’est le numérateur (2).'], ['On ajoute 5.', 'Une fraction n’est pas une addition.']], 'Dénominateur = nombre de parts égales.'),
      ask('Les fractions', 'Quelle fraction est égale à 0,25 ?', ['1/4', ['1/25', '1/25 = 0,04.'], ['2/5', '2/5 = 0,4.']], '0,25 = 25/100 = 1/4.'),
      sort('Les fractions', 'Cette fraction est-elle plus petite que 1, égale à 1 ou plus grande ?', ['Plus petite que 1', 'Égale à 1', 'Plus grande que 1'], [['3/4', 0], ['2/7', 0], ['5/5', 1], ['8/8', 1], ['5/3', 2], ['9/4', 2]], 'Numérateur plus petit : moins de 1. Égal : 1. Plus grand : plus de 1.'),
      match('Les fractions', 'Relie chaque fraction à son écriture en lettres.', [['1/2', 'un demi'], ['1/3', 'un tiers'], ['3/4', 'trois quarts'], ['2/10', 'deux dixièmes']], 'Demi, tiers, quart, puis cinquième, dixième…'),
      ask('Les fractions', 'Lina a 24 friandises et en donne le tiers à Lucie. Combien Lucie en reçoit-elle ?', ['8', ['12', '12, c’est la moitié.'], ['6', '6, c’est le quart.']], 'Le tiers de 24 : 24 : 3 = 8.'),
    ],
  }),

  M(4, 'Multiples, diviseurs et calcul', {
    fiche: [
      { title: 'Multiples et diviseurs', icon: '✖️', lines: ['24 est un multiple de 6, car 6 × 4 = 24.', '6 est un diviseur de 24, car 24 : 6 tombe juste.'] },
      { title: 'Caractères de divisibilité', icon: '🔎', lines: ['Par 2 : le nombre se termine par 0, 2, 4, 6 ou 8.', 'Par 5 : il se termine par 0 ou 5. Par 10 : par 0.', 'Par 3 : la somme de ses chiffres est un multiple de 3. Par 9 : un multiple de 9.'] },
      { title: '× et : par 10, 100, 1000', icon: '🚀', lines: ['× 100 : chaque chiffre prend une valeur cent fois plus grande : 45 × 100 = 4 500.', ': 10 : chaque chiffre prend une valeur dix fois plus petite : 450 : 10 = 45.'] },
    ],
    items: [
      ask('Multiples et diviseurs', 'Quel nombre est divisible par 3 ?', ['123', ['124', '1 + 2 + 4 = 7, qui n’est pas un multiple de 3.'], ['125', '1 + 2 + 5 = 8 : pas un multiple de 3.']], '1 + 2 + 3 = 6, et 6 est un multiple de 3.'),
      ask('Multiples et diviseurs', 'Quel nombre est un multiple de 7 ?', ['56', ['54', '7 × 7 = 49 et 7 × 8 = 56 : 54 est entre les deux.'], ['47', '47 est juste avant 49 (7 × 7).']], '7 × 8 = 56.'),
      ask('Multiples et diviseurs', 'Combien font 38 × 100 ?', ['3 800', ['380', '380 = 38 × 10.'], ['38 000', '38 000 = 38 × 1000.']], '× 100 : on ajoute deux zéros à un nombre entier.'),
      ask('Multiples et diviseurs', 'Quel nombre est divisible à la fois par 2 et par 5 ?', ['130', ['135', '135 se termine par 5 : il est impair, donc pas divisible par 2.'], ['132', '132 se termine par 2 : pas divisible par 5.']], 'Divisible par 2 et par 5 = divisible par 10 : il se termine par 0.'),
      sort('Multiples et diviseurs', 'Ce nombre est-il pair ou impair ?', ['Pair', 'Impair'], [['348', 0], ['1 000', 0], ['76', 0], ['459', 1], ['1 001', 1], ['83', 1]], 'Pair : il se termine par 0, 2, 4, 6 ou 8.'),
      ask('Multiples et diviseurs', 'Quel est un diviseur de 36 ?', ['9', ['8', '36 : 8 ne tombe pas juste (8 × 4 = 32, 8 × 5 = 40).'], ['5', '36 se termine par 6 : il n’est pas divisible par 5.']], '9 × 4 = 36 : 9 est un diviseur de 36.'),
      match('Multiples et diviseurs', 'Relie chaque calcul à son résultat.', [['7 × 8', '56'], ['6 × 9', '54'], ['48 : 8', '6'], ['63 : 7', '9']], 'Les tables de multiplication servent aussi pour diviser.'),
      ask('Multiples et diviseurs', 'Combien font 4 700 : 100 ?', ['47', ['470', '470 = 4 700 : 10.'], ['4,7', '4,7 = 4 700 : 1 000.']], ': 100 : on enlève deux zéros.'),
    ],
  }),

  M(5, 'Les grandeurs : longueurs, masses, capacités', {
    fiche: [
      { title: 'Les longueurs', icon: '📏', lines: ['km, hm, dam, m, dm, cm, mm.', 'Chaque unité vaut 10 fois l’unité suivante.', '1 km = 1 000 m ; 1 m = 100 cm.'] },
      { title: 'Les masses', icon: '⚖️', lines: ['kg, hg, dag, g, dg, cg, mg.', '1 kg = 1 000 g ; 1 t (tonne) = 1 000 kg.'] },
      { title: 'Les capacités', icon: '🥛', lines: ['hL, daL, L, dL, cL, mL.', '1 L = 10 dL = 100 cL = 1 000 mL.'] },
    ],
    items: [
      ask('Les grandeurs', 'Combien de mètres y a-t-il dans 3 km ?', ['3 000 m', ['300 m', '1 km = 1 000 m, pas 100 m.'], ['30 m', '30 m, c’est 3 dam.']], '1 km = 1 000 m, donc 3 km = 3 000 m.'),
      ask('Les grandeurs', 'Combien de grammes y a-t-il dans 2,5 kg ?', ['2 500 g', ['250 g', '1 kg = 1 000 g ; 2,5 × 1 000 = 2 500.'], ['25 g', '25 g, c’est beaucoup trop peu : un sachet de sucre pèse 1 000 g.']], '2,5 kg = 2 500 g.'),
      ask('Les grandeurs', 'Combien de centilitres y a-t-il dans 1 L ?', ['100 cL', ['10 cL', '10 dL = 1 L, mais pour les cL il en faut 100.'], ['1 000 cL', '1 000, ce sont les millilitres.']], '1 L = 100 cL = 1 000 mL.'),
      ask('Les grandeurs', 'Quelle unité convient pour la masse d’un cheval ?', ['le kilogramme', ['le gramme', 'Le gramme sert pour des objets légers, comme une gomme.'], ['le litre', 'Le litre mesure une capacité, pas une masse.']], 'Un cheval pèse environ 500 kg.'),
      sort('Les grandeurs', 'Range chaque unité dans sa famille.', ['Longueur', 'Masse', 'Capacité'], [['le centimètre', 0], ['le kilomètre', 0], ['le gramme', 1], ['la tonne', 1], ['le litre', 2], ['le millilitre', 2]], 'Mètre : longueur. Gramme : masse. Litre : capacité.'),
      ask('Les grandeurs', 'Quelle longueur est la plus grande ?', ['1,2 m', ['115 cm', '1,2 m = 120 cm, qui est plus que 115 cm.'], ['1 100 mm', '1 100 mm = 110 cm.']], 'On convertit dans la même unité : 120 cm, 115 cm, 110 cm.'),
      match('Les grandeurs', 'Relie les mesures qui sont égales.', [['1 m', '100 cm'], ['1 cm', '10 mm'], ['1 kg', '1 000 g'], ['1 L', '1 000 mL']], 'Chaque unité vaut 10, 100 ou 1 000 fois une plus petite.'),
      ask('Les grandeurs', 'Céleste boit 25 L d’eau par jour. Combien boit-elle en 4 jours ?', ['100 L', ['29 L', 'On ajoute 25 L chaque jour : il faut multiplier, pas ajouter 4.'], ['50 L', '50 L, c’est seulement pour 2 jours.']], '25 × 4 = 100 L.'),
    ],
  }),

  M(6, 'Périmètre et aire', {
    fiche: [
      { title: 'Le périmètre', icon: '🧵', lines: ['C’est la longueur du tour de la figure.', 'Rectangle : (longueur + largeur) × 2.', 'Carré : côté × 4.'] },
      { title: 'L’aire', icon: '🟩', lines: ['C’est la surface à l’intérieur de la figure.', 'Rectangle : longueur × largeur.', 'Carré : côté × côté.', 'On l’exprime en cm², m²…'] },
      { title: 'Ne pas confondre', icon: '⚠️', lines: ['Le périmètre est une longueur (cm, m).', 'L’aire est une surface (cm², m²).'], ex: ['Une clôture : périmètre. Une pelouse : aire.'] },
    ],
    items: [
      ask('Périmètre et aire', 'Quel est le périmètre d’un rectangle de 8 cm sur 3 cm ?', ['22 cm', ['24 cm²', '24 cm² est l’aire (8 × 3), pas le périmètre.'], ['11 cm', '11 cm, c’est seulement la moitié du tour.']], '(8 + 3) × 2 = 22 cm.'),
      ask('Périmètre et aire', 'Quelle est l’aire d’un rectangle de 8 cm sur 3 cm ?', ['24 cm²', ['22 cm', '22 cm est le périmètre.'], ['11 cm²', 'On multiplie, on n’additionne pas.']], '8 × 3 = 24 cm².'),
      ask('Périmètre et aire', 'Quel est le périmètre d’un carré de 5 m de côté ?', ['20 m', ['25 m²', '25 m² est l’aire du carré.'], ['10 m', '10 m, c’est seulement deux côtés.']], '5 × 4 = 20 m.'),
      ask('Périmètre et aire', 'Pour clôturer le pré d’Alma, que faut-il calculer ?', ['le périmètre', ['l’aire', 'L’aire dit combien d’herbe il y a ; la clôture fait le tour.'], ['la masse', 'La masse sert à peser.']], 'Une clôture fait le tour : c’est le périmètre.'),
      sort('Périmètre et aire', 'Faut-il calculer le périmètre ou l’aire ?', ['Périmètre', 'Aire'], [['le tour d’un jardin', 0], ['un ruban autour d’un cadre', 0], ['la bordure d’un tapis', 0], ['la peinture d’un mur', 1], ['la pelouse à semer', 1], ['le carrelage d’une salle', 1]], 'Le tour : périmètre. La surface : aire.'),
      ask('Périmètre et aire', 'Quelle est l’aire d’un carré de 6 cm de côté ?', ['36 cm²', ['24 cm', '24 cm est le périmètre (6 × 4).'], ['12 cm²', 'On multiplie 6 par 6, on n’additionne pas.']], '6 × 6 = 36 cm².'),
      match('Périmètre et aire', 'Relie chaque mesure à ce qu’elle mesure.', [['12 cm', 'un périmètre'], ['12 cm²', 'une aire'], ['12 kg', 'une masse'], ['12 L', 'une capacité']], 'L’unité dit ce qu’on mesure.'),
      ask('Périmètre et aire', 'Un rectangle a une aire de 40 m² et une longueur de 8 m. Quelle est sa largeur ?', ['5 m', ['32 m', 'On divise l’aire par la longueur : 40 : 8.'], ['12 m', 'On n’enlève pas 8 ; on divise.']], 'Largeur = aire : longueur = 40 : 8 = 5 m.'),
    ],
  }),

  M(7, 'Les figures et les angles', {
    fiche: [
      { title: 'Les angles', icon: '📐', lines: ['Angle droit : comme le coin d’une feuille (90°).', 'Angle aigu : plus petit qu’un angle droit.', 'Angle obtus : plus grand qu’un angle droit.'] },
      { title: 'Les quadrilatères', icon: '🔷', lines: ['Carré : 4 côtés égaux et 4 angles droits.', 'Rectangle : 4 angles droits, côtés opposés égaux.', 'Losange : 4 côtés égaux.', 'Parallélogramme : côtés opposés parallèles.', 'Trapèze : au moins deux côtés parallèles.'] },
      { title: 'Les triangles', icon: '🔺', lines: ['Équilatéral : 3 côtés égaux.', 'Isocèle : 2 côtés égaux.', 'Rectangle : un angle droit.'] },
    ],
    items: [
      ask('Les figures', 'Quel quadrilatère a 4 côtés égaux et 4 angles droits ?', ['le carré', ['le losange', 'Le losange a 4 côtés égaux, mais pas forcément d’angle droit.'], ['le rectangle', 'Le rectangle a 4 angles droits, mais ses côtés ne sont pas tous égaux.']], 'Le carré est à la fois un losange et un rectangle.'),
      ask('Les figures', 'Comment s’appelle un angle plus grand qu’un angle droit ?', ['un angle obtus', ['un angle aigu', 'L’angle aigu est plus petit que l’angle droit.'], ['un angle plat', 'Un angle plat forme une ligne droite (180°).']], 'Obtus : plus ouvert que le coin d’une feuille.'),
      ask('Les figures', 'Comment s’appelle un triangle qui a 3 côtés égaux ?', ['équilatéral', ['isocèle', 'Isocèle : seulement 2 côtés égaux.'], ['rectangle', 'Un triangle rectangle a un angle droit.']], 'Équi- = égal : 3 côtés égaux.'),
      ask('Les figures', 'Comment sont deux droites qui forment un angle droit ?', ['perpendiculaires', ['parallèles', 'Des droites parallèles ne se croisent jamais.'], ['égales', 'Des droites n’ont pas de longueur : on parle de leur position.']], 'Perpendiculaires = elles se coupent en formant un angle droit.'),
      sort('Les figures', 'Range chaque angle dans sa famille.', ['Aigu', 'Droit', 'Obtus'], [['30°', 0], ['60°', 0], ['90°', 1], ['le coin d’un livre', 1], ['120°', 2], ['150°', 2]], 'Aigu : moins de 90°. Droit : 90°. Obtus : entre 90° et 180°.'),
      ask('Les figures', 'Combien d’angles droits a un rectangle ?', ['4', ['2', 'Tous ses angles sont droits.'], ['0', 'Le rectangle a 4 angles droits.']], 'Rectangle : 4 angles droits.'),
      match('Les figures', 'Relie chaque figure à sa propriété.', [['le losange', '4 côtés égaux'], ['le trapèze', 'deux côtés parallèles'], ['le triangle isocèle', '2 côtés égaux'], ['le rectangle', '4 angles droits']], 'Chaque figure a ses propriétés.'),
      ask('Les figures', 'Comment sont les rails d’un chemin de fer ?', ['parallèles', ['perpendiculaires', 'Les rails ne se croisent jamais.'], ['sécants', 'Sécantes : des droites qui se coupent.']], 'Parallèles : toujours à la même distance, sans jamais se rencontrer.'),
    ],
  }),

  M(8, 'Les solides', {
    fiche: [
      { title: 'Faces, arêtes, sommets', icon: '🧊', lines: ['Une face est une surface plate.', 'Une arête est la ligne où deux faces se rencontrent.', 'Un sommet est un coin où les arêtes se rejoignent.'] },
      { title: 'Le cube et le pavé', icon: '📦', lines: ['Le cube a 6 faces carrées, 12 arêtes et 8 sommets.', 'Le pavé droit (comme une boîte) a 6 faces rectangulaires, 12 arêtes et 8 sommets.'] },
      { title: 'D’autres solides', icon: '🔺', lines: ['Pyramide : une base et des faces triangulaires.', 'Cylindre : deux disques et une surface courbe (une boîte de conserve).', 'Cône : un disque et une pointe. Sphère : une boule.'] },
    ],
    items: [
      ask('Les solides', 'Combien de faces a un cube ?', ['6', ['8', '8, c’est le nombre de sommets du cube.'], ['12', '12, c’est le nombre d’arêtes.']], 'Le cube a 6 faces carrées, comme un dé.'),
      ask('Les solides', 'Combien d’arêtes a un cube ?', ['12', ['6', '6, ce sont les faces.'], ['8', '8, ce sont les sommets.']], 'Le cube a 12 arêtes.'),
      ask('Les solides', 'Quel solide ressemble à une boîte de conserve ?', ['le cylindre', ['le cône', 'Le cône a une pointe, comme un cornet de glace.'], ['la sphère', 'La sphère est une boule.']], 'Le cylindre : deux disques et une surface courbe.'),
      ask('Les solides', 'Quel solide a une seule pointe et une base en disque ?', ['le cône', ['la pyramide', 'La base d’une pyramide est un polygone, pas un disque.'], ['le cylindre', 'Le cylindre a deux disques et pas de pointe.']], 'Le cône : un cornet de glace.'),
      sort('Les solides', 'Ce solide peut-il rouler ?', ['Il roule', 'Il ne roule pas'], [['une balle', 0], ['un cylindre couché', 0], ['un cône couché', 0], ['un cube', 1], ['un pavé droit', 1], ['une pyramide', 1]], 'Les solides avec une surface courbe peuvent rouler.'),
      ask('Les solides', 'Quelle forme ont les faces d’un pavé droit ?', ['des rectangles', ['des triangles', 'Les faces triangulaires sont celles des pyramides.'], ['des disques', 'Les disques sont les bases du cylindre et du cône.']], 'Le pavé droit, comme une boîte à chaussures, a 6 faces rectangulaires.'),
      match('Les solides', 'Relie chaque objet à son solide.', [['un dé', 'le cube'], ['un ballon', 'la sphère'], ['un cornet de glace', 'le cône'], ['une boîte à chaussures', 'le pavé droit']], 'Les objets de tous les jours ont des formes de solides.'),
      ask('Les solides', 'Combien de sommets a un pavé droit ?', ['8', ['6', '6, ce sont les faces.'], ['4', '4, c’est le nombre de coins d’une seule face.']], 'Comme le cube : 8 sommets.'),
    ],
  }),

  M(9, 'Le temps et les durées', {
    fiche: [
      { title: 'Les unités de temps', icon: '⏰', lines: ['1 h = 60 min ; 1 min = 60 s.', '1 jour = 24 h ; 1 semaine = 7 jours.', '1 an = 12 mois ; 1 siècle = 100 ans.'] },
      { title: 'Calculer une durée', icon: '⏳', lines: ['Je compte de l’heure de début jusqu’à l’heure de fin.', 'Je peux passer par une heure ronde.'], ex: ['De 9 h 40 à 11 h 15 : 20 min jusqu’à 10 h, puis 1 h 15 = 1 h 35.'] },
      { title: 'Lire l’heure', icon: '🕒', lines: ['14 h = 2 h de l’après-midi.', 'Un quart d’heure = 15 min ; une demi-heure = 30 min.'] },
    ],
    items: [
      ask('Le temps', 'Combien de minutes y a-t-il dans 2 h ?', ['120 min', ['200 min', 'Une heure fait 60 minutes, pas 100.'], ['60 min', '60 min, c’est une seule heure.']], '2 × 60 = 120 minutes.'),
      ask('Le temps', 'Le cours d’équitation commence à 14 h 30 et dure 1 h 15. À quelle heure finit-il ?', ['15 h 45', ['15 h 15', 'On ajoute 1 h (15 h 30), puis encore 15 min.'], ['16 h 45', 'On ajoute 1 h, pas 2 h.']], '14 h 30 + 1 h = 15 h 30 ; + 15 min = 15 h 45.'),
      ask('Le temps', 'Combien d’années y a-t-il dans un siècle ?', ['100', ['10', '10 ans = une décennie.'], ['1 000', '1 000 ans = un millénaire.']], 'Un siècle = 100 ans.'),
      ask('Le temps', 'À quelle heure correspond 19 h ?', ['7 h du soir', ['9 h du soir', '19 − 12 = 7, pas 9.'], ['7 h du matin', 'Après 12 h, c’est l’après-midi ou le soir.']], '19 h − 12 h = 7 h du soir.'),
      ask('Le temps', 'Combien de temps y a-t-il entre 8 h 45 et 10 h 15 ?', ['1 h 30', ['2 h 30', 'De 8 h 45 à 9 h : 15 min ; puis jusqu’à 10 h 15 : 1 h 15. Total 1 h 30.'], ['1 h 70', 'Il n’existe pas « 1 h 70 » : 60 min font une heure.']], '15 min + 1 h 15 = 1 h 30.'),
      match('Le temps', 'Relie chaque durée à sa valeur.', [['un quart d’heure', '15 min'], ['une demi-heure', '30 min'], ['trois quarts d’heure', '45 min'], ['une heure', '60 min']], 'L’heure se partage en quarts : 15, 30, 45, 60 minutes.'),
      sort('Le temps', 'Cette durée est-elle plus courte ou plus longue qu’une heure ?', ['Plus courte', 'Plus longue'], [['45 min', 0], ['50 min', 0], ['59 s', 0], ['75 min', 1], ['100 min', 1], ['2 h', 1]], 'Une heure = 60 minutes.'),
      ask('Le temps', 'Combien de jours y a-t-il dans 3 semaines ?', ['21', ['18', '3 × 7 = 21, pas 18.'], ['30', '30 jours, c’est environ un mois.']], 'Une semaine = 7 jours : 3 × 7 = 21.'),
    ],
  }),

  M(10, 'Résoudre des problèmes et la proportionnalité', {
    fiche: [
      { title: 'Les étapes', icon: '🪜', lines: ['Je lis bien l’énoncé et je repère la question.', 'Je cherche les données utiles.', 'Je choisis l’opération, je calcule, puis je vérifie si ma réponse a du sens.'] },
      { title: 'La proportionnalité', icon: '🔁', lines: ['Si une quantité double, l’autre double aussi.', '3 cahiers coûtent 6 € : 6 cahiers coûtent 12 €.', 'Je peux passer par l’unité : 1 cahier coûte 2 €.'] },
      { title: 'Lire un tableau', icon: '📊', lines: ['Je lis le titre de la ligne et de la colonne.', 'La case qui les croise donne l’information.'] },
    ],
    items: [
      ask('Les problèmes', '3 sacs de granulés coûtent 18 €. Combien coûtent 5 sacs ?', ['30 €', ['20 €', 'On n’ajoute pas 2 € : un sac coûte 18 : 3 = 6 €.'], ['36 €', '36 €, c’est le prix de 6 sacs.']], '1 sac = 6 € ; 5 sacs = 30 €.'),
      ask('Les problèmes', 'Lina lit 12 pages par jour. Combien de pages lit-elle en une semaine ?', ['84', ['19', 'On ne fait pas 12 + 7 : chaque jour elle lit 12 pages.'], ['72', '72 = 12 × 6 : il manque un jour.']], '12 × 7 = 84 pages.'),
      ask('Les problèmes', 'Quelle est la première étape pour résoudre un problème ?', ['Bien lire l’énoncé et la question', ['Calculer tout de suite', 'Sans comprendre la question, on risque de choisir la mauvaise opération.'], ['Écrire la réponse', 'La réponse vient à la fin, après le calcul.']], 'On lit, on cherche les données, on calcule, puis on vérifie.'),
      ask('Les problèmes', 'Une recette demande 200 g de farine pour 4 personnes. Combien faut-il pour 8 personnes ?', ['400 g', ['204 g', 'Deux fois plus de personnes : deux fois plus de farine.'], ['800 g', '800 g serait pour 16 personnes.']], 'Proportionnalité : × 2 pour les personnes, × 2 pour la farine.'),
      sort('Les problèmes', 'Ces deux quantités sont-elles proportionnelles ?', ['Proportionnelles', 'Pas proportionnelles'], [['le prix et le nombre de croissants', 0], ['la farine et le nombre de crêpes', 0], ['la distance et le temps à vitesse constante', 0], ['l’âge et la taille d’un enfant', 1], ['la pointure et l’âge', 1], ['le nombre de buts et la durée du match', 1]], 'Proportionnel : si l’une double, l’autre double toujours.'),
      ask('Les problèmes', 'Lina a 50 €. Elle achète une bride à 32 €. Combien lui reste-t-il ?', ['18 €', ['82 €', 'Il reste de l’argent : on soustrait, on n’additionne pas.'], ['28 €', 'Vérifie : 32 + 18 = 50.']], '50 − 32 = 18 €.'),
      match('Les problèmes', 'Relie chaque situation à l’opération qui convient.', [['partager en parts égales', 'la division'], ['ajouter des quantités', 'l’addition'], ['chercher ce qui reste', 'la soustraction'], ['répéter la même quantité', 'la multiplication']], 'Le sens de la situation donne l’opération.'),
      ask('Les problèmes', '24 élèves se répartissent en équipes de 4. Combien y a-t-il d’équipes ?', ['6', ['20', 'On partage en groupes de 4 : c’est une division, pas une soustraction.'], ['96', '96 = 24 × 4 : il faut diviser.']], '24 : 4 = 6 équipes.'),
    ],
  }),

  // ---------- Sciences ----------
  S(1, 'La respiration et la circulation du sang', {
    fiche: [
      { title: 'La respiration', icon: '🫁', lines: ['L’air entre par le nez ou la bouche, passe par la trachée et arrive dans les poumons.', 'Les poumons prennent l’oxygène de l’air.', 'Nous rejetons du dioxyde de carbone en expirant.'] },
      { title: 'Le cœur', icon: '❤️', lines: ['Le cœur est un muscle qui pompe le sang.', 'Il bat plus vite pendant un effort.'] },
      { title: 'Le sang', icon: '🩸', lines: ['Le sang circule dans les vaisseaux sanguins : artères et veines.', 'Il transporte l’oxygène et la nourriture vers tout le corps.'] },
    ],
    items: [
      ask('Le corps humain', 'Quel gaz nos poumons prennent-ils dans l’air ?', ['l’oxygène', ['le dioxyde de carbone', 'Le dioxyde de carbone est le gaz que nous rejetons.'], ['la vapeur', 'La vapeur d’eau est de l’eau sous forme de gaz ; ce n’est pas elle qui nous fait vivre.']], 'On inspire l’oxygène, on expire du dioxyde de carbone.'),
      ask('Le corps humain', 'Quel organe pompe le sang dans tout le corps ?', ['le cœur', ['les poumons', 'Les poumons servent à respirer.'], ['l’estomac', 'L’estomac sert à digérer.']], 'Le cœur est un muscle qui fait circuler le sang.'),
      ask('Le corps humain', 'Pourquoi le cœur bat-il plus vite quand on court ?', ['Les muscles ont besoin de plus d’oxygène.', ['Parce qu’on a peur.', 'La peur peut l’accélérer, mais en courant, ce sont les muscles qui en demandent plus.'], ['Parce qu’on a froid.', 'Le froid ne fait pas battre le cœur plus vite pendant la course.']], 'Pendant l’effort, le sang doit apporter plus d’oxygène aux muscles.'),
      ask('Le corps humain', 'Par quel tuyau l’air descend-il vers les poumons ?', ['la trachée', ['l’œsophage', 'L’œsophage conduit les aliments vers l’estomac.'], ['une veine', 'Les veines transportent le sang.']], 'Nez ou bouche → trachée → poumons.'),
      sort('Le corps humain', 'Cet organe sert-il à respirer ou à faire circuler le sang ?', ['Respirer', 'Circulation du sang'], [['les poumons', 0], ['la trachée', 0], ['le nez', 0], ['le cœur', 1], ['les artères', 1], ['les veines', 1]], 'Respiration : nez, trachée, poumons. Circulation : cœur, artères, veines.'),
      ask('Le corps humain', 'Que transporte le sang ?', ['l’oxygène et la nourriture', ['seulement de l’eau', 'Le sang transporte bien plus que de l’eau.'], ['l’air entier', 'Seul l’oxygène passe dans le sang, pas l’air entier.']], 'Le sang apporte l’oxygène et les nutriments à tout le corps.'),
      match('Le corps humain', 'Relie chaque organe à son rôle.', [['les poumons', 'prendre l’oxygène'], ['le cœur', 'pomper le sang'], ['les artères', 'transporter le sang'], ['le nez', 'faire entrer l’air']], 'Chaque organe a son travail.'),
      ask('Le corps humain', 'Quelle habitude est bonne pour les poumons ?', ['Faire du sport au grand air', ['Respirer de la fumée', 'La fumée abîme les poumons.'], ['Rester assis toute la journée', 'Bouger aide le cœur et les poumons.']], 'Bouger et respirer un air propre gardent les poumons en bonne santé.'),
    ],
  }),

  S(2, 'La digestion et l’alimentation', {
    fiche: [
      { title: 'Le trajet des aliments', icon: '🍎', lines: ['Bouche → œsophage → estomac → intestin grêle → gros intestin.', 'Dans la bouche, les dents broient et la salive mouille.'] },
      { title: 'Ce qui se passe', icon: '🔬', lines: ['L’estomac malaxe les aliments.', 'Dans l’intestin grêle, les nutriments passent dans le sang.', 'Les déchets sont rejetés.'] },
      { title: 'Bien manger', icon: '🥗', lines: ['Une alimentation variée : fruits, légumes, féculents, protéines, produits laitiers.', 'Boire de l’eau ; peu de sucre et de graisses.'] },
    ],
    items: [
      ask('La digestion', 'Où les aliments vont-ils juste après la bouche ?', ['dans l’œsophage', ['dans l’estomac', 'L’estomac vient après l’œsophage.'], ['dans les poumons', 'Les poumons reçoivent l’air, pas les aliments.']], 'Bouche → œsophage → estomac.'),
      ask('La digestion', 'Où les nutriments passent-ils dans le sang ?', ['dans l’intestin grêle', ['dans la bouche', 'Dans la bouche, on mâche ; les nutriments passent plus loin.'], ['dans le gros intestin', 'Le gros intestin s’occupe surtout des déchets.']], 'L’intestin grêle est long : les nutriments passent à travers sa paroi.'),
      ask('La digestion', 'À quoi servent les dents ?', ['À couper et broyer les aliments', ['À avaler', 'Avaler se fait avec la langue et la gorge.'], ['À digérer les nutriments', 'La digestion continue bien plus loin.']], 'Incisives : couper. Molaires : broyer.'),
      ask('La digestion', 'Quel repas est le plus équilibré ?', ['du poisson, des légumes et du riz', ['des frites et un soda', 'Trop de graisses et de sucre.'], ['des bonbons et un gâteau', 'Seulement du sucre : il manque presque tout.']], 'Un repas équilibré mélange plusieurs familles d’aliments.'),
      sort('La digestion', 'Range dans l’ordre du trajet : avant ou après l’estomac ?', ['Avant l’estomac', 'Après l’estomac'], [['la bouche', 0], ['l’œsophage', 0], ['les dents', 0], ['l’intestin grêle', 1], ['le gros intestin', 1], ['l’anus', 1]], 'Bouche, œsophage, estomac, intestin grêle, gros intestin.'),
      ask('La digestion', 'Quelle boisson est la meilleure pour le corps ?', ['l’eau', ['le soda', 'Le soda contient beaucoup de sucre.'], ['le sirop', 'Le sirop est très sucré.']], 'L’eau est la seule boisson indispensable.'),
      match('La digestion', 'Relie chaque aliment à sa famille.', [['le lait', 'produits laitiers'], ['les pâtes', 'féculents'], ['la pomme', 'fruits'], ['l’œuf', 'protéines']], 'Varier les familles, c’est bien manger.'),
      ask('La digestion', 'Quel organe malaxe les aliments comme un sac ?', ['l’estomac', ['le cœur', 'Le cœur pompe le sang.'], ['l’œsophage', 'L’œsophage est un tuyau, il transporte seulement.']], 'L’estomac malaxe les aliments et les transforme en bouillie.'),
    ],
  }),

  S(3, 'Les plantes', {
    fiche: [
      { title: 'Les parties de la plante', icon: '🌱', lines: ['Les racines prennent l’eau et les sels minéraux dans le sol.', 'La tige transporte la sève.', 'Les feuilles fabriquent la nourriture de la plante.'] },
      { title: 'Les besoins', icon: '☀️', lines: ['Une plante a besoin de lumière, d’eau et d’air.', 'Avec la lumière, les feuilles fabriquent sa nourriture et rejettent de l’oxygène.'] },
      { title: 'La reproduction', icon: '🌼', lines: ['La fleur donne un fruit qui contient des graines.', 'Les abeilles transportent le pollen de fleur en fleur : c’est la pollinisation.', 'La graine germe et donne une nouvelle plante.'] },
    ],
    items: [
      ask('Les plantes', 'Quelle partie de la plante prend l’eau dans le sol ?', ['les racines', ['les feuilles', 'Les feuilles fabriquent la nourriture avec la lumière.'], ['la fleur', 'La fleur sert à la reproduction.']], 'Les racines puisent l’eau et les sels minéraux.'),
      ask('Les plantes', 'Que rejettent les feuilles au soleil ?', ['de l’oxygène', ['du dioxyde de carbone', 'Au soleil, les feuilles absorbent ce gaz au contraire.'], ['du pollen', 'Le pollen vient des fleurs.']], 'En fabriquant leur nourriture, les plantes rejettent de l’oxygène.'),
      ask('Les plantes', 'Que se passe-t-il pour une plante dans le noir complet ?', ['Elle dépérit.', ['Elle pousse mieux.', 'Sans lumière, la plante ne peut pas fabriquer sa nourriture.'], ['Rien du tout.', 'La lumière lui est indispensable.']], 'La lumière est un besoin vital de la plante.'),
      ask('Les plantes', 'Qui transporte souvent le pollen d’une fleur à l’autre ?', ['les abeilles', ['les vers de terre', 'Les vers vivent dans le sol, pas sur les fleurs.'], ['les racines', 'Les racines restent dans la terre.']], 'Les insectes butineurs pollinisent les fleurs.'),
      sort('Les plantes', 'Est-ce un besoin de la plante ?', ['Besoin', 'Pas un besoin'], [['la lumière', 0], ['l’eau', 0], ['l’air', 0], ['la musique', 1], ['le sucre en poudre', 1], ['le plastique', 1]], 'Lumière, eau, air et sels minéraux du sol.'),
      ask('Les plantes', 'Que contient un fruit ?', ['des graines', ['des racines', 'Les racines sont sous la terre.'], ['des feuilles', 'Les feuilles sont sur la tige.']], 'Le fruit protège les graines, qui donneront de nouvelles plantes.'),
      match('Les plantes', 'Relie chaque partie à son rôle.', [['les racines', 'puiser l’eau'], ['la tige', 'transporter la sève'], ['les feuilles', 'fabriquer la nourriture'], ['la fleur', 'donner les graines']], 'Chaque partie a son rôle.'),
      ask('Les plantes', 'Comment appelle-t-on le moment où une graine commence à pousser ?', ['la germination', ['la floraison', 'La floraison, c’est quand la plante fait ses fleurs.'], ['la récolte', 'La récolte, c’est quand on cueille.']], 'La graine germe : une petite racine et une tige sortent.'),
    ],
  }),

  S(4, 'L’eau : états et cycle', {
    fiche: [
      { title: 'Les trois états', icon: '🧊', lines: ['Solide : la glace.', 'Liquide : l’eau du robinet.', 'Gazeux : la vapeur d’eau (invisible).'] },
      { title: 'Les changements', icon: '🌡️', lines: ['La glace fond à 0 °C : c’est la fusion.', 'L’eau gèle à 0 °C : c’est la solidification.', 'L’eau bout à 100 °C ; l’eau qui s’évapore devient vapeur.', 'La vapeur qui refroidit redevient liquide : c’est la condensation.'] },
      { title: 'Le cycle de l’eau', icon: '🌧️', lines: ['Le soleil chauffe l’eau des mers : elle s’évapore.', 'La vapeur forme les nuages (condensation).', 'Il pleut ou il neige (précipitations).', 'L’eau ruisselle vers les rivières et la mer.'] },
    ],
    items: [
      ask('L’eau', 'À quelle température l’eau gèle-t-elle ?', ['0 °C', ['100 °C', 'À 100 °C, l’eau bout.'], ['10 °C', 'À 10 °C, l’eau reste liquide.']], 'L’eau gèle à 0 °C.'),
      ask('L’eau', 'Comment appelle-t-on le passage de l’eau liquide à la vapeur ?', ['l’évaporation', ['la fusion', 'La fusion : de solide à liquide.'], ['la condensation', 'La condensation : de vapeur à liquide.']], 'L’eau s’évapore : elle devient vapeur.'),
      ask('L’eau', 'Que forme la vapeur d’eau en refroidissant dans le ciel ?', ['les nuages', ['le soleil', 'Le soleil chauffe l’eau, il n’est pas fait d’eau.'], ['le vent', 'Le vent est de l’air qui se déplace.']], 'La vapeur se condense en gouttelettes : ce sont les nuages.'),
      ask('L’eau', 'Pourquoi un miroir se couvre-t-il de buée après une douche chaude ?', ['La vapeur se condense sur le miroir froid.', ['Le miroir fond.', 'Le verre ne fond pas à cette température.'], ['L’eau gèle sur le miroir.', 'Il ne fait pas 0 °C dans la salle de bains.']], 'La vapeur refroidit sur le miroir et redevient liquide : la buée.'),
      sort('L’eau', 'Dans quel état est l’eau ?', ['Solide', 'Liquide', 'Gazeux'], [['un glaçon', 0], ['la neige', 0], ['la pluie', 1], ['la mer', 1], ['la vapeur', 2], ['l’eau qui s’évapore de la casserole', 2]], 'Solide, liquide ou gazeux selon la température.'),
      ask('L’eau', 'Qu’est-ce qui fait évaporer l’eau des mers ?', ['la chaleur du soleil', ['la lune', 'La lune fait les marées, pas l’évaporation.'], ['les poissons', 'Les poissons vivent dans l’eau sans la faire évaporer.']], 'Le soleil chauffe l’eau, qui s’évapore.'),
      match('L’eau', 'Relie chaque changement à son nom.', [['la glace devient eau', 'la fusion'], ['l’eau devient glace', 'la solidification'], ['l’eau devient vapeur', 'l’évaporation'], ['la vapeur devient eau', 'la condensation']], 'Quatre changements d’état de l’eau.'),
      ask('L’eau', 'Comment appelle-t-on la pluie, la neige et la grêle ?', ['les précipitations', ['les évaporations', 'L’évaporation fait monter l’eau, elle ne la fait pas tomber.'], ['les marées', 'Les marées sont des mouvements de la mer.']], 'L’eau qui tombe du ciel : les précipitations.'),
    ],
  }),

  S(5, 'Les animaux et les chaînes alimentaires', {
    fiche: [
      { title: 'Vertébrés et invertébrés', icon: '🦴', lines: ['Les vertébrés ont un squelette avec une colonne vertébrale : mammifères, oiseaux, poissons, reptiles, amphibiens.', 'Les invertébrés n’en ont pas : insectes, escargots, vers.'] },
      { title: 'Le régime alimentaire', icon: '🥕', lines: ['Herbivore : il mange des plantes (le cheval).', 'Carnivore : il mange de la viande (le chat).', 'Omnivore : il mange de tout (l’humain).'] },
      { title: 'La chaîne alimentaire', icon: '🔗', lines: ['Chaque être vivant est mangé par un autre.', 'Elle commence toujours par une plante.'], ex: ['herbe → lapin → renard'] },
    ],
    items: [
      ask('Les animaux', 'Quel est le régime alimentaire du cheval ?', ['herbivore', ['carnivore', 'Le cheval mange de l’herbe, du foin et des céréales, pas de viande.'], ['omnivore', 'Il ne mange que des végétaux.']], 'Le cheval est herbivore.'),
      ask('Les animaux', 'Quel est le régime alimentaire du chat ?', ['carnivore', ['herbivore', 'Le chat a besoin de viande.'], ['omnivore', 'Le chat se nourrit surtout de viande.']], 'Le chat est carnivore : il chasse les souris et les oiseaux.'),
      ask('Les animaux', 'Par quoi commence toujours une chaîne alimentaire ?', ['une plante', ['un carnivore', 'Le carnivore est à la fin de la chaîne.'], ['un insecte', 'L’insecte mange lui-même des plantes.']], 'Les plantes fabriquent leur nourriture : elles sont au début.'),
      ask('Les animaux', 'Quel animal est un invertébré ?', ['l’escargot', ['la grenouille', 'La grenouille est un amphibien : elle a une colonne vertébrale.'], ['le moineau', 'Le moineau est un oiseau : un vertébré.']], 'L’escargot n’a pas de squelette osseux.'),
      sort('Les animaux', 'Cet animal est-il vertébré ou invertébré ?', ['Vertébré', 'Invertébré'], [['le cheval', 0], ['la truite', 0], ['le lézard', 0], ['l’abeille', 1], ['le ver de terre', 1], ['l’araignée', 1]], 'Vertébré : il a une colonne vertébrale.'),
      ask('Les animaux', 'Quelle chaîne alimentaire est dans le bon ordre ?', ['feuille → chenille → mésange', ['mésange → chenille → feuille', 'La flèche veut dire « est mangé par » : la feuille est mangée en premier.'], ['chenille → feuille → mésange', 'La chenille ne se fait pas manger par la feuille !']], 'La feuille est mangée par la chenille, mangée par la mésange.'),
      match('Les animaux', 'Relie chaque animal à sa classe.', [['le dauphin', 'mammifère'], ['la tortue', 'reptile'], ['le saumon', 'poisson'], ['le crapaud', 'amphibien']], 'Le dauphin respire avec des poumons et allaite ses petits : c’est un mammifère.'),
      ask('Les animaux', 'Quel animal est omnivore ?', ['le sanglier', ['la vache', 'La vache est herbivore.'], ['le loup', 'Le loup est carnivore.']], 'Le sanglier mange des racines, des fruits, des vers… : il mange de tout.'),
    ],
  }),

  S(6, 'L’électricité', {
    fiche: [
      { title: 'Le circuit', icon: '🔋', lines: ['Pour qu’une ampoule s’allume, il faut un circuit fermé.', 'Il comprend une pile, des fils et une ampoule.', 'L’interrupteur ouvre ou ferme le circuit.'] },
      { title: 'Conducteurs et isolants', icon: '🔌', lines: ['Les métaux laissent passer le courant : ce sont des conducteurs.', 'Le plastique, le bois, le verre ne le laissent pas passer : ce sont des isolants.'] },
      { title: 'La sécurité', icon: '⚠️', lines: ['Le courant des prises est dangereux.', 'Je ne touche jamais une prise avec les mains mouillées.', 'Je n’introduis rien dans une prise.'] },
    ],
    items: [
      ask('L’électricité', 'Dans un circuit, pourquoi l’ampoule s’allume-t-elle ?', ['Le circuit est fermé.', ['Le circuit est ouvert.', 'Dans un circuit ouvert, le courant s’arrête.'], ['La pile est enlevée.', 'Sans pile, il n’y a pas de courant.']], 'Le courant circule seulement dans un circuit fermé.'),
      ask('L’électricité', 'Quel matériau est un conducteur ?', ['le cuivre', ['le plastique', 'Le plastique est un isolant : il entoure les fils pour nous protéger.'], ['le bois', 'Le bois sec est un isolant.']], 'Les métaux, comme le cuivre, laissent passer le courant.'),
      ask('L’électricité', 'À quoi sert un interrupteur ?', ['À ouvrir ou fermer le circuit', ['À fabriquer le courant', 'C’est la pile qui fournit le courant.'], ['À changer la couleur de la lumière', 'L’interrupteur allume ou éteint seulement.']], 'Interrupteur ouvert : éteint. Fermé : allumé.'),
      ask('L’électricité', 'Quel comportement est dangereux ?', ['Toucher une prise avec les mains mouillées', ['Débrancher une lampe en tenant la fiche', 'Tenir la fiche, et non le fil, est la bonne façon.'], ['Éteindre la lumière en sortant', 'C’est une bonne habitude pour économiser l’énergie.']], 'L’eau conduit le courant : mains mouillées et électricité ne vont pas ensemble.'),
      sort('L’électricité', 'Ce matériau est-il conducteur ou isolant ?', ['Conducteur', 'Isolant'], [['un clou en fer', 0], ['une pièce de monnaie', 0], ['du papier aluminium', 0], ['une règle en plastique', 1], ['un crayon en bois', 1], ['une gomme', 1]], 'Les métaux conduisent le courant ; le plastique, le bois et le caoutchouc l’arrêtent.'),
      ask('L’électricité', 'Pourquoi les fils électriques sont-ils entourés de plastique ?', ['Pour nous protéger du courant', ['Pour qu’ils soient plus beaux', 'La couleur aide à les reconnaître, mais le plastique sert surtout à protéger.'], ['Pour faire passer plus de courant', 'Le plastique est un isolant : il ne fait pas passer le courant.']], 'Le plastique isole le métal du fil.'),
      match('L’électricité', 'Relie chaque élément du circuit à son rôle.', [['la pile', 'fournit le courant'], ['les fils', 'conduisent le courant'], ['l’ampoule', 'éclaire'], ['l’interrupteur', 'ouvre ou ferme le circuit']], 'Chaque élément a son rôle dans le circuit.'),
      ask('L’électricité', 'Que se passe-t-il si un fil se détache de la pile ?', ['L’ampoule s’éteint.', ['L’ampoule brille plus fort.', 'Le circuit est ouvert : le courant ne passe plus.'], ['La pile se recharge.', 'Une pile ne se recharge pas ainsi.']], 'Un fil détaché ouvre le circuit.'),
    ],
  }),

  // ---------- Histoire et géographie ----------
  H(1, 'Le temps : siècles et ligne du temps', {
    fiche: [
      { title: 'La ligne du temps', icon: '📏', lines: ['Elle place les événements dans l’ordre, du plus ancien au plus récent.', 'L’an 1 est le point de départ de notre calendrier.', 'Avant l’an 1, on compte les années « avant Jésus-Christ ».'] },
      { title: 'Les siècles', icon: '💯', lines: ['Un siècle dure 100 ans.', 'Le 1er siècle va de l’an 1 à l’an 100.', 'Nous sommes au 21e siècle (de 2001 à 2100).'] },
      { title: 'Les chiffres romains', icon: '🏛️', lines: ['On écrit souvent les siècles en chiffres romains.', 'I = 1, V = 5, X = 10, L = 50, C = 100.', 'XXIe siècle = 21e siècle.'] },
    ],
    items: [
      ask('Le temps', 'Dans quel siècle se trouve l’année 1830 ?', ['le 19e siècle', ['le 18e siècle', 'Le 18e siècle va de 1701 à 1800.'], ['le 20e siècle', 'Le 20e siècle commence en 1901.']], 'Le 19e siècle va de 1801 à 1900.'),
      ask('Le temps', 'Comment écrit-on 21 en chiffres romains ?', ['XXI', ['XIX', 'XIX = 19 : le I avant le X enlève 1.'], ['IIXX', 'On écrit d’abord les plus grands chiffres : X, X, puis I.']], 'X + X + I = 21.'),
      ask('Le temps', 'Combien de temps dure un siècle ?', ['100 ans', ['1 000 ans', '1 000 ans, c’est un millénaire.'], ['10 ans', '10 ans, c’est une décennie.']], 'Un siècle = 100 ans.'),
      ask('Le temps', 'Quel événement est le plus ancien ?', ['l’an 500 avant Jésus-Christ', ['l’an 500', 'L’an 500 (après) vient bien après l’an 500 avant Jésus-Christ.'], ['l’an 1500', '1500 est bien plus récent.']], 'Avant Jésus-Christ, plus le nombre est grand, plus c’est ancien.'),
      sort('Le temps', 'Dans quel siècle se trouve cette année ?', ['19e siècle', '20e siècle', '21e siècle'], [['1830', 0], ['1890', 0], ['1914', 1], ['1969', 1], ['2010', 2], ['2026', 2]], '19e : 1801-1900. 20e : 1901-2000. 21e : 2001-2100.'),
      ask('Le temps', 'Que vaut le chiffre romain C ?', ['100', ['50', '50 s’écrit L.'], ['1 000', '1 000 s’écrit M.']], 'C = 100 (comme dans « centaine »).'),
      match('Le temps', 'Relie chaque chiffre romain à sa valeur.', [['V', '5'], ['X', '10'], ['L', '50'], ['C', '100']], 'Les chiffres romains s’additionnent : XV = 15.'),
      ask('Le temps', 'Sur une ligne du temps, où placer l’événement le plus récent ?', ['à droite, vers aujourd’hui', ['à gauche', 'À gauche, on place les événements les plus anciens.'], ['au milieu, toujours', 'La place dépend de la date.']], 'Le temps avance de gauche à droite.'),
    ],
  }),

  H(2, 'Les grandes périodes de l’histoire', {
    fiche: [
      { title: 'Cinq périodes', icon: '🗂️', lines: ['La Préhistoire : jusqu’à l’invention de l’écriture, il y a environ 5 000 ans.', 'L’Antiquité : jusqu’à la fin de l’Empire romain d’Occident, en 476.', 'Le Moyen Âge : de 476 à 1492.', 'Les Temps modernes : de 1492 à 1789.', 'L’Époque contemporaine : depuis 1789.'] },
      { title: 'Les dates repères', icon: '📌', lines: ['Vers 3000 avant Jésus-Christ : invention de l’écriture.', '1492 : Christophe Colomb arrive en Amérique.', '1789 : la Révolution française.'] },
      { title: 'Dans chaque période', icon: '🏰', lines: ['Préhistoire : chasseurs, puis premiers agriculteurs.', 'Antiquité : Égyptiens, Grecs, Romains.', 'Moyen Âge : châteaux forts, chevaliers.', 'Temps modernes : grandes découvertes, imprimerie.', 'Époque contemporaine : usines, trains, ordinateurs.'] },
    ],
    items: [
      ask('Les périodes', 'Quel événement marque la fin de la Préhistoire ?', ['l’invention de l’écriture', ['la découverte du feu', 'Le feu était déjà maîtrisé bien avant, pendant la Préhistoire.'], ['la construction des châteaux forts', 'Les châteaux forts datent du Moyen Âge.']], 'L’Histoire commence avec l’écriture.'),
      ask('Les périodes', 'À quelle période vivaient les chevaliers dans des châteaux forts ?', ['le Moyen Âge', ['l’Antiquité', 'L’Antiquité est l’époque des Égyptiens, des Grecs et des Romains.'], ['la Préhistoire', 'À la Préhistoire, il n’y avait ni châteaux ni écriture.']], 'Châteaux forts et chevaliers : le Moyen Âge.'),
      ask('Les périodes', 'Quelle date marque le début des Temps modernes ?', ['1492', ['1789', '1789 marque le début de l’Époque contemporaine.'], ['476', '476 marque le début du Moyen Âge.']], '1492 : Christophe Colomb arrive en Amérique.'),
      ask('Les périodes', 'Dans quelle période vivons-nous ?', ['l’Époque contemporaine', ['les Temps modernes', 'Les Temps modernes se terminent en 1789.'], ['le Moyen Âge', 'Le Moyen Âge s’est terminé il y a plus de 500 ans.']], 'L’Époque contemporaine a commencé en 1789 et dure toujours.'),
      sort('Les périodes', 'À quelle période cela appartient-il ?', ['Antiquité', 'Moyen Âge', 'Époque contemporaine'], [['les pyramides d’Égypte', 0], ['les gladiateurs romains', 0], ['les chevaliers', 1], ['les châteaux forts', 1], ['les ordinateurs', 2], ['les avions', 2]], 'Chaque période a ses traces et ses inventions.'),
      ask('Les périodes', 'Quelle période vient juste après l’Antiquité ?', ['le Moyen Âge', ['la Préhistoire', 'La Préhistoire est avant l’Antiquité.'], ['les Temps modernes', 'Les Temps modernes viennent après le Moyen Âge.']], 'Préhistoire, Antiquité, Moyen Âge, Temps modernes, Époque contemporaine.'),
      match('Les périodes', 'Relie chaque date à ce qu’elle marque.', [['476', 'début du Moyen Âge'], ['1492', 'début des Temps modernes'], ['1789', 'début de l’Époque contemporaine'], ['vers 3000 avant Jésus-Christ', 'invention de l’écriture']], 'Ces dates séparent les grandes périodes.'),
      ask('Les périodes', 'Quelle invention a aidé à diffuser les livres au début des Temps modernes ?', ['l’imprimerie', ['l’ordinateur', 'L’ordinateur est une invention du 20e siècle.'], ['la roue', 'La roue est bien plus ancienne.']], 'L’imprimerie de Gutenberg (vers 1450) permet de copier vite les livres.'),
    ],
  }),

  H(3, 'Les traces du passé', {
    fiche: [
      { title: 'Les sources', icon: '🔍', lines: ['Pour connaître le passé, on étudie des traces.', 'Traces écrites : lettres, journaux, registres.', 'Objets : outils, bijoux, poteries.', 'Bâtiments : églises, châteaux, maisons anciennes.', 'Témoignages : ce que racontent les personnes âgées.'] },
      { title: 'Ceux qui étudient le passé', icon: '🧑‍🔬', lines: ['L’historien étudie les traces pour raconter le passé.', 'L’archéologue fouille le sol pour retrouver des objets anciens.'] },
      { title: 'Où les voir ?', icon: '🏛️', lines: ['Dans les musées, les archives et les monuments.', 'Il faut protéger les traces du passé.'] },
    ],
    items: [
      ask('Les traces', 'Qui fouille le sol pour retrouver des objets anciens ?', ['l’archéologue', ['l’architecte', 'L’architecte dessine des bâtiments nouveaux.'], ['le géographe', 'Le géographe étudie les lieux et les paysages.']], 'L’archéologue fait des fouilles.'),
      ask('Les traces', 'Quelle trace du passé est une trace écrite ?', ['une vieille lettre', ['une épée', 'Une épée est un objet.'], ['un château', 'Un château est un bâtiment.']], 'Lettres, journaux, registres : des traces écrites.'),
      ask('Les traces', 'Où peut-on voir beaucoup d’objets anciens ?', ['dans un musée', ['dans un supermarché', 'On y vend des objets neufs.'], ['dans une gare', 'Une gare sert à prendre le train.']], 'Les musées conservent et montrent les traces du passé.'),
      sort('Les traces', 'Quelle sorte de trace est-ce ?', ['Écrite', 'Objet', 'Bâtiment'], [['un journal de 1914', 0], ['un registre de naissance', 0], ['une poterie romaine', 1], ['un outil en silex', 1], ['une cathédrale', 2], ['un beffroi', 2]], 'Les traces peuvent être écrites, des objets ou des bâtiments.'),
      ask('Les traces', 'Comment appelle-t-on le récit d’une personne qui a vécu un événement ?', ['un témoignage', ['un monument', 'Un monument est un bâtiment.'], ['une fouille', 'Une fouille, c’est creuser le sol.']], 'Le témoignage est une trace orale.'),
      ask('Les traces', 'Pourquoi faut-il protéger les monuments anciens ?', ['Ils racontent notre histoire.', ['Ils sont neufs.', 'Les monuments anciens sont justement très vieux.'], ['Ils servent de parkings.', 'Les monuments ont une autre valeur : ils sont des témoins du passé.']], 'Sans traces, on ne pourrait plus connaître le passé.'),
      match('Les traces', 'Relie chaque personne à son métier.', [['l’historien', 'raconte le passé'], ['l’archéologue', 'fouille le sol'], ['le guide de musée', 'présente les collections'], ['l’archiviste', 'garde les vieux documents']], 'Plusieurs métiers aident à connaître le passé.'),
      ask('Les traces', 'Quelle trace peut nous apprendre comment vivaient les hommes préhistoriques ?', ['un outil en pierre taillée', ['un livre', 'L’écriture n’existait pas encore à la Préhistoire.'], ['une photo', 'La photo a été inventée au 19e siècle.']], 'Sans écriture, ce sont les objets et les peintures qui nous renseignent.'),
    ],
  }),

  H(4, 'S’orienter et lire une carte', {
    fiche: [
      { title: 'Les points cardinaux', icon: '🧭', lines: ['Nord, Est, Sud, Ouest.', 'Le soleil se lève à l’est et se couche à l’ouest.', 'Sur une carte, le nord est généralement en haut.'] },
      { title: 'La légende', icon: '🗺️', lines: ['Elle explique les couleurs et les symboles de la carte.', 'Exemple : le bleu pour l’eau, un trait noir pour une route.'] },
      { title: 'L’échelle', icon: '📐', lines: ['Elle dit combien la réalité est plus grande que la carte.', 'Échelle 1/100 000 : 1 cm sur la carte = 1 km en réalité.'] },
    ],
    items: [
      ask('S’orienter', 'Où le soleil se lève-t-il ?', ['à l’est', ['à l’ouest', 'À l’ouest, le soleil se couche.'], ['au nord', 'Le soleil ne se lève pas au nord.']], 'Le soleil se lève à l’est.'),
      ask('S’orienter', 'Sur une carte, où se trouve généralement le nord ?', ['en haut', ['en bas', 'En bas, c’est le sud.'], ['à droite', 'À droite, c’est l’est.']], 'Le nord est en haut, le sud en bas, l’est à droite, l’ouest à gauche.'),
      ask('S’orienter', 'Qu’explique la légende d’une carte ?', ['les couleurs et les symboles', ['l’histoire du pays', 'La légende d’une carte n’est pas un conte.'], ['le prix de la carte', 'Elle explique ce que veulent dire les signes.']], 'La légende est la clé pour lire la carte.'),
      ask('S’orienter', 'Avec l’échelle 1 cm = 1 km, quelle est la distance réelle pour 5 cm sur la carte ?', ['5 km', ['5 cm', '5 cm, c’est la longueur sur la carte, pas dans la réalité.'], ['50 km', 'Chaque cm vaut 1 km, pas 10.']], '5 × 1 km = 5 km.'),
      sort('S’orienter', 'Sur une carte, de quel côté est ce point cardinal ?', ['En haut', 'En bas', 'À droite'], [['le nord', 0], ['le pôle Nord', 0], ['le sud', 1], ['le pôle Sud', 1], ['l’est', 2], ['là où le soleil se lève', 2]], 'Nord en haut, sud en bas, est à droite.'),
      ask('S’orienter', 'Quel objet indique toujours le nord ?', ['la boussole', ['le thermomètre', 'Le thermomètre mesure la température.'], ['la loupe', 'La loupe grossit les objets.']], 'L’aiguille de la boussole montre le nord.'),
      match('S’orienter', 'Relie chaque couleur de carte à ce qu’elle montre souvent.', [['le bleu', 'l’eau'], ['le vert', 'les forêts ou les plaines'], ['le brun', 'les montagnes'], ['le rouge', 'les grandes routes']], 'La légende confirme toujours le sens des couleurs.'),
      ask('S’orienter', 'Où le soleil se couche-t-il ?', ['à l’ouest', ['à l’est', 'À l’est, il se lève.'], ['au sud', 'À midi, le soleil est au sud ; il se couche à l’ouest.']], 'Le soleil se couche à l’ouest.'),
    ],
  }),

  H(5, 'La Belgique', {
    fiche: [
      { title: 'Un État fédéral', icon: '🇧🇪', lines: ['La capitale de la Belgique est Bruxelles.', 'Trois régions : la Région wallonne, la Région flamande et la Région de Bruxelles-Capitale.', 'Trois communautés : française, flamande et germanophone.'] },
      { title: 'Trois langues', icon: '🗣️', lines: ['On parle français, néerlandais et allemand.', 'En Wallonie, surtout le français ; en Flandre, le néerlandais.', 'L’allemand est parlé dans l’est du pays.'] },
      { title: 'Les provinces', icon: '🗺️', lines: ['La Belgique a 10 provinces : 5 en Wallonie, 5 en Flandre.', 'En Wallonie : Hainaut, Namur, Liège, Luxembourg et Brabant wallon.', 'Le chef-lieu du Brabant wallon est Wavre.'] },
    ],
    items: [
      ask('La Belgique', 'Quelle est la capitale de la Belgique ?', ['Bruxelles', ['Namur', 'Namur est la capitale de la Wallonie.'], ['Anvers', 'Anvers est une grande ville et un grand port, pas la capitale.']], 'Bruxelles est la capitale de la Belgique.'),
      ask('La Belgique', 'Combien de régions la Belgique a-t-elle ?', ['3', ['10', '10, c’est le nombre de provinces.'], ['2', 'Il ne faut pas oublier la Région de Bruxelles-Capitale.']], 'Régions wallonne, flamande et de Bruxelles-Capitale.'),
      ask('La Belgique', 'Quelles sont les trois langues officielles de la Belgique ?', ['français, néerlandais, allemand', ['français, anglais, allemand', 'L’anglais n’est pas une langue officielle de la Belgique.'], ['français, néerlandais, espagnol', 'L’espagnol n’est pas une langue officielle de la Belgique.']], 'Français, néerlandais et allemand.'),
      ask('La Belgique', 'Combien de provinces compte la Belgique ?', ['10', ['3', '3, c’est le nombre de régions ou de communautés.'], ['5', '5 provinces en Wallonie, et 5 en Flandre : 10 en tout.']], '5 provinces wallonnes et 5 provinces flamandes.'),
      sort('La Belgique', 'Cette province est-elle en Wallonie ou en Flandre ?', ['Wallonie', 'Flandre'], [['le Hainaut', 0], ['la province de Namur', 0], ['le Brabant wallon', 0], ['la Flandre-Occidentale', 1], ['la province d’Anvers', 1], ['le Brabant flamand', 1]], 'Cinq provinces de chaque côté.'),
      ask('La Belgique', 'Quel est le chef-lieu du Brabant wallon ?', ['Wavre', ['Nivelles', 'Nivelles est une grande ville du Brabant wallon, mais le chef-lieu est Wavre.'], ['Mons', 'Mons est le chef-lieu du Hainaut.']], 'Wavre est le chef-lieu du Brabant wallon.'),
      match('La Belgique', 'Relie chaque province wallonne à son chef-lieu.', [['le Hainaut', 'Mons'], ['la province de Liège', 'Liège'], ['la province de Luxembourg', 'Arlon'], ['la province de Namur', 'Namur']], 'Chaque province a son chef-lieu.'),
      ask('La Belgique', 'Dans quelle partie du pays parle-t-on allemand ?', ['à l’est', ['à l’ouest', 'À l’ouest se trouve la côte, en Flandre.'], ['au centre', 'Au centre se trouve Bruxelles.']], 'La Communauté germanophone est à l’est, près de l’Allemagne.'),
    ],
  }),

  H(6, 'Les paysages et les cours d’eau de Belgique', {
    fiche: [
      { title: 'Le relief', icon: '⛰️', lines: ['Au nord et à l’ouest : des plaines basses, jusqu’à la mer du Nord.', 'Au centre : des plateaux.', 'Au sud-est : l’Ardenne, plus haute et boisée.', 'Le point le plus haut est le signal de Botrange (694 m).'] },
      { title: 'Les cours d’eau', icon: '🌊', lines: ['Deux grands fleuves : l’Escaut et la Meuse.', 'La Meuse passe par Namur et Liège.', 'La Sambre se jette dans la Meuse à Namur.', 'L’Escaut passe par Anvers.'] },
      { title: 'Fleuve ou rivière ?', icon: '💧', lines: ['Un fleuve se jette dans la mer.', 'Une rivière se jette dans un autre cours d’eau.'] },
    ],
    items: [
      ask('Les paysages', 'Quel est le point le plus haut de Belgique ?', ['le signal de Botrange', ['le mont Blanc', 'Le mont Blanc est en France et en Italie.'], ['la côte belge', 'La côte est au niveau de la mer : c’est le plus bas.']], 'Le signal de Botrange culmine à 694 m, dans les Hautes Fagnes.'),
      ask('Les paysages', 'Quelle mer borde la Belgique ?', ['la mer du Nord', ['la mer Méditerranée', 'La Méditerranée est au sud de l’Europe.'], ['la mer Noire', 'La mer Noire est loin, à l’est de l’Europe.']], 'La côte belge est sur la mer du Nord.'),
      ask('Les paysages', 'Quel fleuve passe par Namur et Liège ?', ['la Meuse', ['l’Escaut', 'L’Escaut passe par Tournai, Gand et Anvers.'], ['la Seine', 'La Seine coule en France.']], 'La Meuse traverse Namur et Liège.'),
      ask('Les paysages', 'Comment s’appelle la région haute et boisée du sud-est de la Belgique ?', ['l’Ardenne', ['la Campine', 'La Campine est une région plate au nord-est.'], ['le littoral', 'Le littoral est au bord de la mer.']], 'L’Ardenne : forêts, collines et vallées.'),
      sort('Les paysages', 'Est-ce un fleuve ou une rivière ?', ['Fleuve (va à la mer)', 'Rivière (va dans un autre cours d’eau)'], [['la Meuse', 0], ['l’Escaut', 0], ['la Sambre', 1], ['la Lesse', 1], ['l’Ourthe', 1], ['la Dyle', 1]], 'Un fleuve se jette dans la mer ; une rivière rejoint un autre cours d’eau.'),
      ask('Les paysages', 'Où la Sambre se jette-t-elle dans la Meuse ?', ['à Namur', ['à Anvers', 'Anvers est sur l’Escaut.'], ['à Bruxelles', 'Bruxelles est traversée par la Senne.']], 'La Sambre et la Meuse se rejoignent à Namur.'),
      match('Les paysages', 'Relie chaque paysage à sa région.', [['la plage et les dunes', 'le littoral'], ['les forêts et les collines', 'l’Ardenne'], ['les grandes plaines basses', 'le nord et l’ouest'], ['les plateaux', 'le centre']], 'Le relief monte du nord-ouest vers le sud-est.'),
      ask('Les paysages', 'Dans quelle direction le relief de la Belgique monte-t-il ?', ['du nord-ouest vers le sud-est', ['du sud-est vers le nord-ouest', 'Le sud-est (l’Ardenne) est la partie la plus haute.'], ['de l’est vers l’ouest', 'L’ouest, près de la mer, est la partie la plus basse.']], 'De la mer du Nord, basse, jusqu’à l’Ardenne, haute.'),
    ],
  }),
];
