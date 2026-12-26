// Arabe et religion islamique, pour Mehdi et pour Lina : apprentissage à la maison, en plus de l'école.
// Arabe : d'abord la prononciation des lettres, des voyelles courtes et des chiffres. Les mots arabes sont lus par la voix arabe du téléphone.
// Religion : les bases communes de l'islam sunnite (piliers, foi, prière, prophètes, Coran, fêtes, bon comportement).
// Au plus trois choix par question, et chaque mauvais choix a son explication.
import { bookLesson, ask, match, sort } from './lina-fr.js';

export const AR_BOOK = '🌙 Arabe à la maison', ISL_BOOK = '🕌 Religion islamique à la maison';
// À dire à voix haute à la fin de chaque leçon : le nom de chaque lettre (ou la syllabe, le nombre). Le téléphone vérifie la lettre entendue.
const SPEAK = { 1: ['أَلِف', 'بَاء', 'تَاء', 'ثَاء', 'جِيم', 'حَاء', 'خَاء'], 2: ['دَال', 'ذَال', 'رَاء', 'زَاي', 'سِين', 'شِين', 'صَاد'], 3: ['ضَاد', 'طَاء', 'ظَاء', 'عَيْن', 'غَيْن', 'فَاء', 'قَاف'], 4: ['كَاف', 'لَام', 'مِيم', 'نُون', 'هَاء', 'وَاو', 'يَاء'], 5: ['بَ', 'بِ', 'بُ', 'بَا', 'بِي', 'بُو'], 6: ['وَاحِد', 'اِثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة'] };
const A = (n, title, data) => ({ ...bookLesson(`ar-${n}`, 'ar', AR_BOOK, title, data), speak: SPEAK[n], maison: true });
const R = (n, title, data) => ({ ...bookLesson(`isl-${n}`, 'isl', ISL_BOOK, title, data), maison: true });
const ar = it => ({ ...it, lang: 'ar' }); // les mots arabes d'un exercice à relier se font entendre quand on les touche

/** Une lettre : la lettre seule (lue par la voix arabe), puis son nom et son son en français. */
const L = (letter, name, sound) => [letter, `On dit « ${name} ». Son : ${sound}`];

export const ARABE = [
  A(1, 'Les lettres arabes (1) : ا ب ت ث ج ح خ', {
    fiche: [
      { title: 'Comment lire l’arabe', icon: '👉', lines: ['L’arabe s’écrit et se lit de droite à gauche.', 'L’alphabet a 28 lettres.', 'Beaucoup de lettres ont la même forme : seuls les points changent.', 'Les lettres d’une même famille ont la même couleur.', 'Sous chaque lettre, tu lis comment on la dit, écrit avec nos lettres. Une majuscule (Ha, Sad, Dad, Ta, Dha) veut dire : un son plus lourd ou plus soufflé.', 'À la fin de la leçon, tu prononces chaque lettre : le téléphone t’écoute et te dit si c’est juste.'] },
      { title: 'Écoute chaque lettre', icon: '🔊', lines: ['Touche le haut-parleur pour entendre la lettre.'], pairs: [L('ا', 'alif', 'porte le son « a » long'), L('ب', 'ba', '« b » comme bateau, un point dessous'), L('ت', 'ta', '« t » comme table, deux points dessus'), L('ث', 'tha', '« th » de l’anglais « think », trois points dessus')] },
      { title: 'Les sons de la gorge', icon: '🗣️', lines: ['Certaines lettres se prononcent plus au fond de la bouche.'], pairs: [L('ج', 'djim', '« dj » comme djinn'), L('ح', 'Ha', '« h » soufflé fort, du fond de la gorge'), L('خ', 'kha', '« kh », comme un « r » raclé, un point dessus')] },
    ],
    items: [
      ask('Les lettres', 'Quelle lettre se prononce « b » ?', ['ب', ['ت', 'ت a deux points dessus : c’est « t ».'], ['ث', 'ث a trois points dessus : c’est « th ».']], 'ب (ba) a un seul point, en dessous.'),
      ask('Les lettres', 'Combien de points a la lettre ت (ta) ?', ['deux points dessus', ['un point dessous', 'Un point dessous, c’est ب (ba).'], ['trois points dessus', 'Trois points dessus, c’est ث (tha).']], 'ت : deux points au-dessus.'),
      ask('Les lettres', 'Dans quel sens lit-on l’arabe ?', ['de droite à gauche', ['de gauche à droite', 'C’est le sens du français, pas de l’arabe.'], ['de haut en bas', 'L’arabe s’écrit en lignes, comme le français.']], 'On commence à droite de la page.'),
      ask('Les lettres', 'Quelle lettre se prononce « dj » ?', ['ج', ['ح', 'ح a la même forme, mais sans point : c’est le « h » soufflé.'], ['خ', 'خ a un point dessus : c’est « kh ».']], 'ج (djim) a un point à l’intérieur, en dessous.'),
      ar(match('Les lettres', 'Relie chaque lettre à son nom.', [['ب', 'ba'], ['ت', 'ta'], ['ث', 'tha'], ['ا', 'alif']], 'Les trois lettres ب ت ث ont la même forme : seuls les points changent.')),
      sort('Les lettres', 'Où sont les points de cette lettre ?', ['Dessus', 'Dessous', 'Pas de point'], [['ت', 0], ['ث', 0], ['خ', 0], ['ب', 1], ['ج', 1], ['ح', 2]], 'Les points font la différence entre les lettres qui se ressemblent.'),
      ask('Les lettres', 'Quelle lettre se prononce comme un « r » raclé (kh) ?', ['خ', ['ح', 'ح est sans point : c’est un « h » soufflé.'], ['ج', 'ج a son point dessous : c’est « dj ».']], 'خ (kha) : un point au-dessus.'),
      ask('Les lettres', 'Combien de lettres a l’alphabet arabe ?', ['28', ['26', '26, c’est l’alphabet français.'], ['10', '10, c’est le nombre de chiffres.']], 'L’alphabet arabe compte 28 lettres.'),
    ],
  }),

  A(2, 'Les lettres arabes (2) : د ذ ر ز س ش ص', {
    fiche: [
      { title: 'Deux paires de jumelles', icon: '👯', lines: ['د et ذ ont la même forme ; ذ a un point.', 'ر et ز ont la même forme ; ز a un point.'], pairs: [L('د', 'dal', '« d » comme dent'), L('ذ', 'dhal', '« th » de l’anglais « this »'), L('ر', 'ra', '« r » roulé, comme en espagnol'), L('ز', 'zay', '« z » comme zèbre')] },
      { title: 'Les sifflantes', icon: '🐍', lines: ['Ces lettres sifflent ou chuintent.'], pairs: [L('س', 'sine', '« s » comme serpent'), L('ش', 'chine', '« ch » comme chat, trois points dessus'), L('ص', 'Sad', '« s » plus lourd, la langue reculée')] },
      { title: 'Le truc', icon: '💡', lines: ['س sans point fait « s » ; avec trois points (ش), il fait « ch ».'] },
    ],
    items: [
      ask('Les lettres', 'Quelle lettre se prononce « ch » ?', ['ش', ['س', 'س n’a pas de point : c’est « s ».'], ['ص', 'ص est un « s » lourd.']], 'ش (chine) : trois points au-dessus.'),
      ask('Les lettres', 'Quelle lettre se prononce « z » ?', ['ز', ['ر', 'ر est sans point : c’est le « r » roulé.'], ['ذ', 'ذ fait « th » comme dans « this ».']], 'ز (zay) : la forme de ر avec un point.'),
      ask('Les lettres', 'Quelle lettre se prononce « r » roulé ?', ['ر', ['ز', 'ز a un point : c’est « z ».'], ['د', 'د se prononce « d ».']], 'ر (ra) : sans point.'),
      ask('Les lettres', 'Quelle est la différence entre د et ذ ?', ['ذ a un point dessus.', ['ذ est plus grand.', 'Elles ont la même taille ; seul le point change.'], ['ذ se lit de gauche à droite.', 'Toutes les lettres arabes se lisent de droite à gauche.']], 'د (dal) = « d » ; ذ (dhal) = « th » de « this ».'),
      ar(match('Les lettres', 'Relie chaque lettre à son nom.', [['د', 'dal'], ['ر', 'ra'], ['س', 'sine'], ['ش', 'chine']], 'Écoute chaque lettre en la touchant.')),
      sort('Les lettres', 'Cette lettre a-t-elle des points ?', ['Avec point(s)', 'Sans point'], [['ذ', 0], ['ز', 0], ['ش', 0], ['د', 1], ['ر', 1], ['س', 1]], 'Le point change le son : د/ذ, ر/ز, س/ش.'),
      ask('Les lettres', 'Quelle lettre est un « s » lourd, prononcé avec la langue reculée ?', ['ص', ['س', 'س est le « s » léger.'], ['ش', 'ش fait « ch ».']], 'ص (Sad) est une lettre « emphatique » : le son est plus lourd.'),
      ask('Les lettres', 'Combien de points a la lettre ش ?', ['trois', ['un', 'Un seul point, ce serait une autre lettre.'], ['aucun', 'Sans point, c’est س (sine).']], 'ش (chine) : trois points au-dessus.'),
    ],
  }),

  A(3, 'Les lettres arabes (3) : ض ط ظ ع غ ف ق', {
    fiche: [
      { title: 'Les lettres lourdes', icon: '🏋️', lines: ['Ces lettres se prononcent avec la langue reculée : le son est plus grave.'], pairs: [L('ض', 'Dad', '« d » lourd'), L('ط', 'Ta', '« t » lourd'), L('ظ', 'Dha', '« dh » lourd, un point dessus')] },
      { title: 'Les sons de la gorge', icon: '🗣️', lines: ['ع et غ ont la même forme ; غ a un point.'], pairs: [L('ع', 'ayne', 'un son serré du fond de la gorge, qui n’existe pas en français'), L('غ', 'ghayne', '« r » comme dans « Paris », un point dessus')] },
      { title: 'f et q', icon: '🔤', pairs: [L('ف', 'fa', '« f » comme fleur, un point dessus'), L('ق', 'qaf', '« k » très profond, deux points dessus')] },
    ],
    items: [
      ask('Les lettres', 'Quelle lettre se prononce « f » ?', ['ف', ['ق', 'ق a deux points : c’est le « k » profond.'], ['غ', 'غ fait « r » comme dans Paris.']], 'ف (fa) : un point au-dessus.'),
      ask('Les lettres', 'Quelle lettre se prononce comme le « r » de « Paris » ?', ['غ', ['ع', 'ع est sans point : c’est le son serré de la gorge.'], ['ر', 'ر est le « r » roulé.']], 'غ (ghayne) : la forme de ع avec un point.'),
      ask('Les lettres', 'Quelle est la différence entre ف et ق ?', ['ق a deux points, ف en a un.', ['ف est plus grand.', 'Elles ont presque la même forme ; regarde les points.'], ['ق se lit en premier.', 'L’ordre de lecture ne change pas les lettres.']], 'ف = « f » (1 point) ; ق = « k » profond (2 points).'),
      ask('Les lettres', 'Quelle lettre est un « t » lourd ?', ['ط', ['ت', 'ت est le « t » léger, avec deux points.'], ['ظ', 'ظ a un point : c’est le « dh » lourd.']], 'ط (Ta) : sans point.'),
      ar(match('Les lettres', 'Relie chaque lettre à son nom.', [['ع', 'ayne'], ['غ', 'ghayne'], ['ف', 'fa'], ['ق', 'qaf']], 'Écoute chaque lettre en la touchant.')),
      sort('Les lettres', 'Cette lettre a-t-elle des points ?', ['Avec point(s)', 'Sans point'], [['ظ', 0], ['غ', 0], ['ق', 0], ['ط', 1], ['ع', 1], ['ص', 1]], 'Regarde bien au-dessus des lettres.'),
      ask('Les lettres', 'Quelle lettre est un son serré de la gorge, sans équivalent en français ?', ['ع', ['غ', 'غ a un point et fait « r » comme dans Paris.'], ['ح', 'ح est un « h » soufflé.']], 'ع (ayne) s’apprend en écoutant et en répétant.'),
      ask('Les lettres', 'Quelle lettre est un « d » lourd ?', ['ض', ['د', 'د est le « d » léger.'], ['ذ', 'ذ fait « th » comme dans « this ».']], 'ض (Dad) : l’arabe est parfois appelé « la langue du Dad ».'),
    ],
  }),

  A(4, 'Les lettres arabes (4) : ك ل م ن ه و ي', {
    fiche: [
      { title: 'Des sons faciles', icon: '😀', lines: ['Ces lettres ressemblent aux sons du français.'], pairs: [L('ك', 'kaf', '« k » comme koala'), L('ل', 'lam', '« l » comme lune'), L('م', 'mime', '« m » comme maman'), L('ن', 'noune', '« n » comme nez, un point dessus')] },
      { title: 'Le dernier groupe', icon: '🏁', pairs: [L('ه', 'ha', '« h » léger, comme un souffle sur une vitre'), L('و', 'waw', '« w » ou « ou »'), L('ي', 'ya', '« y » ou « i », deux points dessous')] },
      { title: 'Bravo !', icon: '🎉', lines: ['Avec ces 7 lettres, tu connais les 28 lettres de l’alphabet arabe.'] },
    ],
    items: [
      ask('Les lettres', 'Quelle lettre se prononce « m » ?', ['م', ['ن', 'ن se prononce « n ».'], ['ل', 'ل se prononce « l ».']], 'م (mime) : comme dans maman.'),
      ask('Les lettres', 'Quelle lettre a deux points dessous ?', ['ي', ['ن', 'ن a un point dessus.'], ['و', 'و n’a pas de point.']], 'ي (ya) : « y » ou « i », deux points sous la lettre.'),
      ask('Les lettres', 'Quelle lettre se prononce « n » ?', ['ن', ['ب', 'ب a son point dessous : c’est « b ».'], ['ت', 'ت a deux points : c’est « t ».']], 'ن (noune) : un point au-dessus.'),
      ask('Les lettres', 'Quelle lettre se prononce « w » ou « ou » ?', ['و', ['ي', 'ي fait « y » ou « i ».'], ['ه', 'ه est un « h » léger.']], 'و (waw).'),
      ar(match('Les lettres', 'Relie chaque lettre à son nom.', [['ك', 'kaf'], ['ل', 'lam'], ['ه', 'ha'], ['ي', 'ya']], 'Écoute chaque lettre en la touchant.')),
      sort('Les lettres', 'Ce son existe-t-il aussi en français ?', ['Oui, il existe en français', 'Non, c’est un son de l’arabe'], [['م', 0], ['ل', 0], ['ن', 0], ['ع', 1], ['ح', 1], ['ق', 1]], 'Certains sons arabes sont nouveaux : on les apprend en écoutant.'),
      ask('Les lettres', 'Quelle lettre se prononce « k » comme koala ?', ['ك', ['ق', 'ق est le « k » très profond.'], ['خ', 'خ fait « kh ».']], 'ك (kaf) : le « k » du français.'),
      ask('Les lettres', 'Quelle lettre se prononce « l » ?', ['ل', ['ك', 'ك se prononce « k ».'], ['ا', 'ا (alif) porte le son « a ».']], 'ل (lam) : comme dans lune.'),
    ],
  }),

  A(5, 'Les voyelles courtes : a, i, ou', {
    fiche: [
      { title: 'De petits signes', icon: '✨', lines: ['En arabe, les voyelles courtes sont de petits signes au-dessus ou en dessous des lettres.'], pairs: [['بَ', 'fatha (petit trait dessus) : « ba »'], ['بِ', 'kasra (petit trait dessous) : « bi »'], ['بُ', 'damma (petit و dessus) : « bou »']] },
      { title: 'Le soukoun', icon: '⭕', lines: ['Un petit rond au-dessus veut dire : pas de voyelle.'], pairs: [['بْ', 'soukoun : « b » seul']] },
      { title: 'Les voyelles longues', icon: '➖', lines: ['Pour allonger le son, on ajoute une lettre.'], pairs: [['بَا', 'a long : « baa »'], ['بِي', 'i long : « bii »'], ['بُو', 'ou long : « bouu »']] },
    ],
    items: [
      ask('Les voyelles', 'Comment se lit « بَ » ?', ['ba', ['bi', '« bi » s’écrit avec le trait en dessous : بِ.'], ['bou', '« bou » s’écrit avec le petit و au-dessus : بُ.']], 'Fatha (trait au-dessus) = « a ».'),
      ask('Les voyelles', 'Comment se lit « تِ » ?', ['ti', ['ta', '« ta » aurait le trait au-dessus.'], ['tou', '« tou » aurait le petit و au-dessus.']], 'Kasra (trait en dessous) = « i ».'),
      ask('Les voyelles', 'Comment se lit « مُ » ?', ['mou', ['ma', '« ma » aurait la fatha (trait au-dessus).'], ['mi', '« mi » aurait la kasra (trait en dessous).']], 'Damma (petit و au-dessus) = « ou ».'),
      ask('Les voyelles', 'Que veut dire le petit rond (soukoun) sur une lettre ?', ['La lettre se lit sans voyelle.', ['La lettre se lit deux fois.', 'Le signe qui double une lettre s’appelle la chadda.'], ['La lettre est muette.', 'La lettre se prononce, mais sans voyelle après elle.']], 'بْ se lit « b » tout seul.'),
      ar(match('Les voyelles', 'Relie chaque syllabe à sa lecture.', [['بَ', 'ba'], ['بِ', 'bi'], ['بُ', 'bou'], ['بَا', 'baa']], 'Le signe et la lettre longue changent le son.')),
      sort('Les voyelles', 'Quel son entends-tu dans cette syllabe ?', ['a', 'i', 'ou'], [['دَ', 0], ['سَ', 0], ['لِ', 1], ['نِ', 1], ['كُ', 2], ['رُ', 2]], 'Trait dessus = a ; trait dessous = i ; petit و = ou.'),
      ask('Les voyelles', 'Quelle syllabe se lit « baa », avec un « a » long ?', ['بَا', ['بِي', 'بِي se lit « bii ».'], ['بُو', 'بُو se lit « bouu ».']], 'Fatha + alif = « a » long.'),
      ask('Les voyelles', 'Où se place la kasra ?', ['sous la lettre', ['sur la lettre', 'Au-dessus, ce sont la fatha et la damma.'], ['à côté de la lettre', 'Les voyelles courtes se placent dessus ou dessous.']], 'Kasra = petit trait en dessous = « i ».'),
    ],
  }),

  A(6, 'Les chiffres arabes de 0 à 10', {
    fiche: [
      { title: 'Deux façons d’écrire', icon: '🔢', lines: ['Nos chiffres 0, 1, 2… s’appellent « chiffres arabes ».', 'Au Moyen-Orient, on écrit aussi ces formes : ٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩.', 'Les nombres se lisent de gauche à droite, même en arabe.'] },
      { title: 'De 0 à 5', icon: '🖐️', pairs: [['صِفْر', '٠ = 0 : sifr'], ['وَاحِد', '١ = 1 : wahid'], ['اِثْنَان', '٢ = 2 : ithnane'], ['ثَلَاثَة', '٣ = 3 : thalatha'], ['أَرْبَعَة', '٤ = 4 : arba’a'], ['خَمْسَة', '٥ = 5 : khamsa']] },
      { title: 'De 6 à 10', icon: '🙌', pairs: [['سِتَّة', '٦ = 6 : sitta'], ['سَبْعَة', '٧ = 7 : sab’a'], ['ثَمَانِيَة', '٨ = 8 : thamania'], ['تِسْعَة', '٩ = 9 : tis’a'], ['عَشَرَة', '١٠ = 10 : ’ashara']] },
    ],
    items: [
      ask('Les chiffres', 'Quel nombre s’écrit « ٣ » ?', ['3', ['2', '2 s’écrit ٢.'], ['7', '7 s’écrit ٧.']], '٣ = 3 : thalatha.'),
      ask('Les chiffres', 'Comment écrit-on 5 avec les chiffres arabes orientaux ?', ['٥', ['٠', '٠ = 0 (un petit point).'], ['٤', '٤ = 4.']], '٥ = 5 : khamsa.'),
      ask('Les chiffres', 'Comment dit-on 1 en arabe ?', ['wahid', ['ithnane', 'ithnane = 2.'], ['khamsa', 'khamsa = 5.']], '١ = wahid.'),
      ask('Les chiffres', 'Quel nombre se dit « ’ashara » ?', ['10', ['8', '8 se dit thamania.'], ['6', '6 se dit sitta.']], '١٠ = ’ashara.'),
      ar(match('Les chiffres', 'Relie chaque mot arabe à son nombre.', [['وَاحِد', '1'], ['اِثْنَان', '2'], ['ثَلَاثَة', '3'], ['أَرْبَعَة', '4']], 'Touche un mot pour l’entendre.')),
      sort('Les chiffres', 'Ce chiffre est-il plus petit ou plus grand que 5 ?', ['Plus petit que 5', 'Plus grand que 5'], [['١', 0], ['٢', 0], ['٣', 0], ['٦', 1], ['٨', 1], ['٩', 1]], '١ ٢ ٣ = 1 2 3 ; ٦ ٨ ٩ = 6 8 9.'),
      ask('Les chiffres', 'Comment écrit-on 0 avec les chiffres arabes orientaux ?', ['٠', ['٥', '٥ = 5 : il ressemble à un petit rond, mais c’est 5.'], ['١', '١ = 1.']], '٠ (un petit point) = 0 : sifr.'),
      ask('Les chiffres', 'Quel nombre s’écrit « ٧ » ?', ['7', ['8', '8 s’écrit ٨ (la pointe en haut).'], ['2', '2 s’écrit ٢.']], '٧ = 7 : sab’a (la pointe en bas).'),
    ],
  }),
];

export const ISLAM = [
  R(1, 'Les cinq piliers de l’islam', {
    fiche: [
      { title: 'Les cinq piliers', icon: '🕌', lines: ['La shahada : témoigner qu’il n’y a de dieu qu’Allah et que Muhammad est Son messager.', 'La prière (salat) : cinq fois par jour.', 'L’aumône (zakat) : donner une part de ses biens aux pauvres.', 'Le jeûne du mois de Ramadan (sawm).', 'Le pèlerinage à La Mecque (hajj), une fois dans la vie si on le peut.'] },
      { title: 'Pourquoi des piliers ?', icon: '🏛️', lines: ['Comme les piliers d’une maison, ils soutiennent la pratique du musulman.'] },
    ],
    items: [
      ask('Les piliers', 'Combien de piliers l’islam a-t-il ?', ['5', ['6', '6, ce sont les piliers de la foi.'], ['3', 'Il y en a plus : 5.']], 'Shahada, prière, zakat, jeûne, pèlerinage.'),
      ask('Les piliers', 'Quel est le premier pilier de l’islam ?', ['la shahada', ['le pèlerinage', 'Le pèlerinage est le cinquième pilier.'], ['le jeûne', 'Le jeûne est le quatrième pilier.']], 'La shahada est le témoignage de foi.'),
      ask('Les piliers', 'Pendant quel mois les musulmans jeûnent-ils ?', ['Ramadan', ['Mouharram', 'Mouharram est le premier mois de l’année musulmane.'], ['Chawwal', 'Chawwal commence avec l’Aïd al-Fitr, après le jeûne.']], 'Le jeûne du mois de Ramadan est le quatrième pilier.'),
      ask('Les piliers', 'Dans quelle ville se fait le pèlerinage (hajj) ?', ['La Mecque', ['Médine', 'Médine est la ville du Prophète, mais le hajj se fait à La Mecque.'], ['Jérusalem', 'Le hajj ne se fait pas à Jérusalem.']], 'Le hajj se fait à La Mecque, une fois dans la vie si on le peut.'),
      match('Les piliers', 'Relie chaque pilier à ce qu’il veut dire.', [['la salat', 'la prière'], ['la zakat', 'l’aumône'], ['le sawm', 'le jeûne'], ['le hajj', 'le pèlerinage']], 'Les cinq piliers ont des noms arabes.'),
      ask('Les piliers', 'Combien de fois par jour le musulman prie-t-il ?', ['5', ['3', 'Il y a cinq prières obligatoires.'], ['7', 'Il y a cinq prières obligatoires.']], 'Cinq prières par jour.'),
      ask('Les piliers', 'À qui donne-t-on la zakat ?', ['aux pauvres et à ceux qui en ont besoin', ['à soi-même', 'La zakat se donne aux autres.'], ['aux personnes riches', 'Elle sert à aider ceux qui manquent.']], 'La zakat purifie les biens et aide les plus pauvres.'),
      sort('Les piliers', 'Est-ce un des cinq piliers de l’islam ?', ['Un pilier', 'Pas un pilier'], [['la prière', 0], ['le jeûne de Ramadan', 0], ['le pèlerinage', 0], ['aller à l’école', 1], ['faire du sport', 1], ['regarder la télévision', 1]], 'Les cinq piliers : shahada, prière, zakat, jeûne, hajj.'),
    ],
  }),

  R(2, 'Les six piliers de la foi', {
    fiche: [
      { title: 'Croire en…', icon: '💚', lines: ['Allah, le Dieu unique.', 'Ses anges.', 'Ses livres révélés.', 'Ses prophètes et messagers.', 'Le Jour dernier.', 'Le destin (al-qadar).'] },
      { title: 'Les anges', icon: '✨', lines: ['Les anges obéissent à Allah.', 'L’ange Jibril (Gabriel) a transmis le Coran au Prophète Muhammad ﷺ.'] },
      { title: 'Les livres', icon: '📖', lines: ['La Torah (Tawrat) révélée à Moïse (Moussa).', 'Les Psaumes (Zabour) révélés à David (Daoud).', 'L’Évangile (Injil) révélé à Jésus (Issa).', 'Le Coran révélé à Muhammad ﷺ.'] },
    ],
    items: [
      ask('La foi', 'Combien y a-t-il de piliers de la foi ?', ['6', ['5', '5, ce sont les piliers de l’islam (la pratique).'], ['4', 'Il y en a six.']], 'Allah, les anges, les livres, les prophètes, le Jour dernier, le destin.'),
      ask('La foi', 'Quel ange a transmis le Coran au Prophète ﷺ ?', ['Jibril', ['Mikaïl', 'Mikaïl est un autre ange.'], ['Israfil', 'Israfil est un autre ange.']], 'L’ange Jibril (Gabriel) a transmis la révélation.'),
      ask('La foi', 'À quel prophète l’Évangile (Injil) a-t-il été révélé ?', ['Issa (Jésus)', ['Moussa (Moïse)', 'À Moussa a été révélée la Torah.'], ['Daoud (David)', 'À Daoud ont été révélés les Psaumes.']], 'L’Injil a été révélé à Issa.'),
      match('La foi', 'Relie chaque livre au prophète qui l’a reçu.', [['la Torah', 'Moussa'], ['les Psaumes', 'Daoud'], ['l’Évangile', 'Issa'], ['le Coran', 'Muhammad ﷺ']], 'Quatre livres révélés.'),
      ask('La foi', 'Quel est le premier pilier de la foi ?', ['croire en Allah', ['croire aux anges', 'C’est le deuxième.'], ['croire au destin', 'C’est le sixième.']], 'Tout commence par la foi en Allah, le Dieu unique.'),
      sort('La foi', 'Est-ce un pilier de la foi ou un pilier de l’islam ?', ['Pilier de la foi', 'Pilier de l’islam'], [['croire aux anges', 0], ['croire aux livres', 0], ['croire au Jour dernier', 0], ['la prière', 1], ['la zakat', 1], ['le hajj', 1]], 'La foi : ce que l’on croit. L’islam : ce que l’on pratique.'),
      ask('La foi', 'Comment appelle-t-on le destin en arabe ?', ['al-qadar', ['al-hajj', 'Le hajj est le pèlerinage.'], ['as-salat', 'As-salat est la prière.']], 'Croire au destin (al-qadar) est le sixième pilier de la foi.'),
      ask('La foi', 'Que font les anges ?', ['Ils obéissent à Allah.', ['Ils mangent et dorment.', 'Les anges ne mangent pas et ne dorment pas comme nous.'], ['Ils désobéissent.', 'Les anges obéissent toujours à Allah.']], 'Les anges sont des créatures d’Allah qui Lui obéissent.'),
    ],
  }),

  R(3, 'La prière et les ablutions', {
    fiche: [
      { title: 'Les cinq prières', icon: '🕰️', lines: ['Al-Fajr : à l’aube, avant le lever du soleil.', 'Ad-Dohr : après midi.', 'Al-Asr : l’après-midi.', 'Al-Maghrib : au coucher du soleil.', 'Al-Icha : la nuit.'] },
      { title: 'Avant de prier', icon: '💧', lines: ['On fait les ablutions (woudou) pour être en état de pureté.', 'On lave notamment les mains, la bouche, le nez, le visage, les bras jusqu’aux coudes, on passe les mains mouillées sur la tête, et on lave les pieds.'] },
      { title: 'Pendant la prière', icon: '🧭', lines: ['On se tourne vers la Kaaba, à La Mecque : c’est la qibla.', 'On récite la sourate Al-Fatiha à chaque unité de prière.'] },
    ],
    items: [
      ask('La prière', 'Quelle prière se fait à l’aube ?', ['al-Fajr', ['al-Maghrib', 'Al-Maghrib se fait au coucher du soleil.'], ['al-Icha', 'Al-Icha se fait la nuit.']], 'Al-Fajr est la prière de l’aube.'),
      ask('La prière', 'Quelle prière se fait au coucher du soleil ?', ['al-Maghrib', ['ad-Dohr', 'Ad-Dohr se fait après midi.'], ['al-Fajr', 'Al-Fajr se fait à l’aube.']], 'Al-Maghrib : au coucher du soleil.'),
      ask('La prière', 'Que fait-on avant de prier ?', ['les ablutions (woudou)', ['un repas', 'Ce n’est pas une condition de la prière.'], ['une sieste', 'Avant la prière, on se purifie avec les ablutions.']], 'Les ablutions mettent en état de pureté.'),
      ask('La prière', 'Vers où se tourne-t-on pour prier ?', ['vers la Kaaba, à La Mecque', ['vers Médine', 'La qibla est la Kaaba, à La Mecque.'], ['vers le soleil', 'On se tourne vers la Kaaba, quelle que soit l’heure.']], 'La direction de la prière s’appelle la qibla.'),
      sort('La prière', 'Range les prières : avant ou après midi ?', ['Avant midi', 'Après midi'], [['al-Fajr', 0], ['ad-Dohr', 1], ['al-Asr', 1], ['al-Maghrib', 1], ['al-Icha', 1]], 'Seule al-Fajr se fait le matin ; les quatre autres viennent après midi.'),
      match('La prière', 'Relie chaque prière à son moment.', [['al-Fajr', 'l’aube'], ['ad-Dohr', 'après midi'], ['al-Maghrib', 'le coucher du soleil'], ['al-Icha', 'la nuit']], 'Cinq prières réparties dans la journée.'),
      ask('La prière', 'Quelle sourate récite-t-on à chaque unité de prière ?', ['Al-Fatiha', ['Al-Ikhlas', 'Al-Ikhlas peut être récitée en plus, mais Al-Fatiha est obligatoire.'], ['Al-Baqara', 'Al-Baqara est la plus longue sourate.']], 'Al-Fatiha, « l’Ouverture », est récitée à chaque unité.'),
      ask('La prière', 'Jusqu’où lave-t-on les bras pendant les ablutions ?', ['jusqu’aux coudes', ['jusqu’aux poignets', 'Les mains seules ne suffisent pas pour les bras.'], ['jusqu’aux épaules', 'On s’arrête aux coudes, en les incluant.']], 'On lave les bras jusqu’aux coudes compris.'),
    ],
  }),

  R(4, 'Les prophètes', {
    fiche: [
      { title: 'Les messagers d’Allah', icon: '🌟', lines: ['Allah a envoyé des prophètes pour guider les hommes.', 'Adam (Adam) est le premier homme et le premier prophète.', 'Muhammad ﷺ est le dernier prophète, « le sceau des prophètes ».'] },
      { title: 'Quelques prophètes', icon: '📜', lines: ['Nouh (Noé) et l’arche.', 'Ibrahim (Abraham), qui a construit la Kaaba avec son fils Ismaïl.', 'Moussa (Moïse), Youssouf (Joseph), Issa (Jésus).'] },
      { title: 'Le Prophète Muhammad ﷺ', icon: '🕋', lines: ['Il est né à La Mecque, vers l’an 570.', 'En 622, il part de La Mecque pour Médine : c’est l’Hégire.', 'L’Hégire est le début du calendrier musulman.', 'Après son nom, on dit : « que la paix et le salut d’Allah soient sur lui » (ﷺ).'] },
    ],
    items: [
      ask('Les prophètes', 'Qui est le premier prophète ?', ['Adam', ['Nouh', 'Nouh est venu bien après Adam.'], ['Ibrahim', 'Ibrahim est venu après Adam et Nouh.']], 'Adam est le premier homme et le premier prophète.'),
      ask('Les prophètes', 'Qui est le dernier prophète ?', ['Muhammad ﷺ', ['Issa', 'Issa est venu avant Muhammad ﷺ.'], ['Moussa', 'Moussa est venu bien avant.']], 'Muhammad ﷺ est le sceau des prophètes.'),
      ask('Les prophètes', 'Quel prophète a construit l’arche ?', ['Nouh', ['Youssouf', 'Youssouf est connu pour son histoire en Égypte.'], ['Moussa', 'Moussa a traversé la mer avec son peuple.']], 'Nouh (Noé) a construit l’arche.'),
      ask('Les prophètes', 'Qui a construit la Kaaba avec son fils Ismaïl ?', ['Ibrahim', ['Adam', 'La tradition retient Ibrahim et Ismaïl comme bâtisseurs.'], ['Daoud', 'Daoud a reçu les Psaumes.']], 'Ibrahim et Ismaïl ont élevé la Kaaba.'),
      ask('Les prophètes', 'Comment appelle-t-on le départ du Prophète ﷺ de La Mecque vers Médine ?', ['l’Hégire', ['le hajj', 'Le hajj est le pèlerinage.'], ['le Ramadan', 'Le Ramadan est le mois du jeûne.']], 'L’Hégire (622) marque le début du calendrier musulman.'),
      match('Les prophètes', 'Relie chaque nom arabe à son nom français.', [['Ibrahim', 'Abraham'], ['Moussa', 'Moïse'], ['Nouh', 'Noé'], ['Youssouf', 'Joseph']], 'Beaucoup de prophètes ont un nom en arabe et un nom en français.'),
      ask('Les prophètes', 'Dans quelle ville est né le Prophète Muhammad ﷺ ?', ['La Mecque', ['Médine', 'Il a émigré à Médine plus tard, en 622.'], ['Le Caire', 'Le Caire est en Égypte.']], 'Il est né à La Mecque vers 570.'),
      sort('Les prophètes', 'Ce prophète est-il venu avant ou après Ibrahim ?', ['Avant Ibrahim', 'Après Ibrahim'], [['Adam', 0], ['Nouh', 0], ['Moussa', 1], ['Issa', 1], ['Muhammad ﷺ', 1]], 'Adam, Nouh, puis Ibrahim, puis Moussa, Issa et enfin Muhammad ﷺ.'),
    ],
  }),

  R(5, 'Le Coran', {
    fiche: [
      { title: 'Le livre d’Allah', icon: '📖', lines: ['Le Coran est la parole d’Allah, révélée au Prophète Muhammad ﷺ par l’ange Jibril.', 'Il a été révélé en langue arabe.', 'La révélation a commencé pendant le mois de Ramadan, lors de la Nuit du Destin (Laylat al-Qadr).'] },
      { title: 'Comment il est fait', icon: '🧩', lines: ['Le Coran a 114 sourates (chapitres).', 'Chaque sourate est faite de versets (ayat).', 'La première sourate est Al-Fatiha, « l’Ouverture ».'] },
      { title: 'Le respect du Coran', icon: '🤲', lines: ['On le lit avec respect, en état de pureté.', 'Avant de lire, on dit « Bismillah ar-Rahmane ar-Rahim ».'] },
    ],
    items: [
      ask('Le Coran', 'Combien de sourates compte le Coran ?', ['114', ['30', '30, c’est le nombre de parties (juz’) du Coran.'], ['99', '99, c’est le nombre des beaux noms d’Allah que l’on cite souvent.']], 'Le Coran a 114 sourates.'),
      ask('Le Coran', 'Quelle est la première sourate du Coran ?', ['Al-Fatiha', ['An-Nas', 'An-Nas est la dernière sourate.'], ['Al-Baqara', 'Al-Baqara est la deuxième sourate.']], 'Al-Fatiha veut dire « l’Ouverture ».'),
      ask('Le Coran', 'En quelle langue le Coran a-t-il été révélé ?', ['en arabe', ['en hébreu', 'La Torah est liée à l’hébreu ; le Coran est en arabe.'], ['en français', 'On lit des traductions, mais le Coran a été révélé en arabe.']], 'Le Coran a été révélé en arabe.'),
      ask('Le Coran', 'Comment appelle-t-on un verset du Coran ?', ['une aya', ['une sourate', 'La sourate est un chapitre, faite de plusieurs versets.'], ['un juz’', 'Un juz’ est une des 30 parties du Coran.']], 'Une sourate contient des ayat (versets).'),
      ask('Le Coran', 'Pendant quel mois la révélation du Coran a-t-elle commencé ?', ['Ramadan', ['Dhou al-Hijja', 'Dhou al-Hijja est le mois du pèlerinage.'], ['Rajab', 'Rajab est un autre mois.']], 'La révélation a commencé pendant Laylat al-Qadr, en Ramadan.'),
      match('Le Coran', 'Relie chaque mot à son sens.', [['sourate', 'chapitre'], ['aya', 'verset'], ['Al-Fatiha', 'l’Ouverture'], ['Laylat al-Qadr', 'la Nuit du Destin']], 'Le vocabulaire du Coran.'),
      ask('Le Coran', 'Que dit-on avant de commencer à lire le Coran ?', ['Bismillah ar-Rahmane ar-Rahim', ['Allahou akbar', 'On le dit notamment pour commencer la prière.'], ['Al-hamdou lillah', 'On le dit pour remercier Allah.']], '« Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux. »'),
      sort('Le Coran', 'Est-ce la première ou la dernière sourate ?', ['La première', 'La dernière'], [['Al-Fatiha', 0], ['l’Ouverture', 0], ['An-Nas', 1], ['la sourate 114', 1]], 'Le Coran commence par Al-Fatiha et se termine par An-Nas.'),
    ],
  }),

  R(6, 'Les fêtes et le calendrier musulman', {
    fiche: [
      { title: 'Le calendrier lunaire', icon: '🌙', lines: ['Le calendrier musulman suit la lune : 12 mois de 29 ou 30 jours.', 'Il commence avec l’Hégire, en 622.', 'Comme il est plus court que notre année, les fêtes avancent d’environ 11 jours chaque année.'] },
      { title: 'Les deux grandes fêtes', icon: '🎉', lines: ['L’Aïd al-Fitr : la fête de la fin du jeûne, à la fin du Ramadan.', 'L’Aïd al-Adha : la fête du sacrifice, pendant la période du pèlerinage. Elle rappelle l’histoire d’Ibrahim.'] },
      { title: 'Des mois à retenir', icon: '📅', lines: ['Mouharram : le premier mois.', 'Ramadan : le neuvième mois, celui du jeûne.', 'Dhou al-Hijja : le douzième mois, celui du pèlerinage.'] },
    ],
    items: [
      ask('Les fêtes', 'Quelle fête marque la fin du Ramadan ?', ['l’Aïd al-Fitr', ['l’Aïd al-Adha', 'L’Aïd al-Adha est la fête du sacrifice.'], ['le Nouvel An', 'Le Nouvel An musulman est le 1er Mouharram.']], 'L’Aïd al-Fitr, la fête de la rupture du jeûne.'),
      ask('Les fêtes', 'Quelle fête rappelle l’histoire d’Ibrahim ?', ['l’Aïd al-Adha', ['l’Aïd al-Fitr', 'L’Aïd al-Fitr termine le Ramadan.'], ['Laylat al-Qadr', 'C’est la Nuit du Destin, en Ramadan.']], 'L’Aïd al-Adha, la fête du sacrifice.'),
      ask('Les fêtes', 'Sur quoi est basé le calendrier musulman ?', ['la lune', ['le soleil', 'Notre calendrier habituel suit le soleil.'], ['les saisons', 'Le calendrier lunaire ne suit pas les saisons.']], 'Chaque mois commence avec la nouvelle lune.'),
      ask('Les fêtes', 'Quel est le numéro du mois de Ramadan ?', ['le 9e', ['le 1er', 'Le 1er mois est Mouharram.'], ['le 12e', 'Le 12e mois est Dhou al-Hijja.']], 'Ramadan est le neuvième mois.'),
      ask('Les fêtes', 'Pourquoi l’Aïd tombe-t-il à une date différente chaque année ?', ['L’année lunaire est plus courte d’environ 11 jours.', ['Parce qu’on choisit la date au hasard.', 'La date suit la lune, elle n’est pas choisie au hasard.'], ['Parce que les mois ont 40 jours.', 'Les mois lunaires ont 29 ou 30 jours.']], 'Les fêtes avancent d’environ 11 jours chaque année.'),
      match('Les fêtes', 'Relie chaque mois à ce qu’il représente.', [['Mouharram', 'le premier mois'], ['Ramadan', 'le mois du jeûne'], ['Dhou al-Hijja', 'le mois du pèlerinage'], ['Chawwal', 'le mois de l’Aïd al-Fitr']], 'Quelques mois importants du calendrier musulman.'),
      ask('Les fêtes', 'En quelle année commence le calendrier musulman ?', ['622', ['570', '570 est l’année de naissance du Prophète ﷺ.'], ['1492', '1492 est la date de l’arrivée de Christophe Colomb en Amérique.']], 'Le calendrier commence avec l’Hégire, en 622.'),
      sort('Les fêtes', 'Est-ce lié à l’Aïd al-Fitr ou à l’Aïd al-Adha ?', ['Aïd al-Fitr', 'Aïd al-Adha'], [['la fin du jeûne', 0], ['le mois de Chawwal', 0], ['le sacrifice', 1], ['le pèlerinage', 1], ['Ibrahim', 1]], 'Al-Fitr : fin du Ramadan. Al-Adha : le sacrifice, pendant le hajj.'),
    ],
  }),

  R(7, 'Le bon comportement', {
    fiche: [
      { title: 'Les belles paroles', icon: '💬', lines: ['On salue en disant « As-salamou alaykoum » (que la paix soit sur vous).', 'On répond « Wa alaykoum as-salam ».', 'Avant de manger, on dit « Bismillah ». Après, on dit « Al-hamdou lillah ».'] },
      { title: 'Le bon comportement', icon: '🤝', lines: ['Dire la vérité et tenir ses promesses.', 'Respecter et aider ses parents.', 'Être gentil avec les autres et avec les animaux.'] },
      { title: 'Prendre soin', icon: '🐱', lines: ['L’islam demande de bien traiter les animaux : les nourrir, leur donner à boire, ne pas leur faire de mal.'] },
    ],
    items: [
      ask('Le comportement', 'Que dit-on avant de manger ?', ['Bismillah', ['Al-hamdou lillah', 'On le dit après le repas, pour remercier.'], ['As-salamou alaykoum', 'C’est la salutation.']], 'Bismillah : « au nom d’Allah ».'),
      ask('Le comportement', 'Que répond-on à « As-salamou alaykoum » ?', ['Wa alaykoum as-salam', ['Bismillah', 'Bismillah se dit avant de commencer quelque chose.'], ['Al-hamdou lillah', 'On le dit pour remercier Allah.']], '« Et sur vous la paix. »'),
      ask('Le comportement', 'Que veut dire « Al-hamdou lillah » ?', ['Louange à Allah', ['Au nom d’Allah', 'Au nom d’Allah se dit « Bismillah ».'], ['Que la paix soit sur vous', 'C’est le sens de « As-salamou alaykoum ».']], 'On remercie Allah pour ce qu’Il nous donne.'),
      ask('Le comportement', 'Comment faut-il traiter les animaux ?', ['avec douceur, en les nourrissant et en leur donnant à boire', ['en les laissant sans eau', 'Laisser un animal sans eau lui fait du mal.'], ['en leur faisant peur pour jouer', 'Faire peur à un animal le fait souffrir.']], 'Être bon avec les animaux fait partie du bon comportement.'),
      sort('Le comportement', 'Est-ce un bon comportement ?', ['Bon comportement', 'À éviter'], [['dire la vérité', 0], ['aider ses parents', 0], ['saluer les autres', 0], ['mentir', 1], ['se moquer des autres', 1], ['casser une promesse', 1]], 'Le bon comportement (akhlaq) est important en islam.'),
      match('Le comportement', 'Relie chaque parole au moment où on la dit.', [['Bismillah', 'avant de manger'], ['Al-hamdou lillah', 'après le repas'], ['As-salamou alaykoum', 'quand on rencontre quelqu’un'], ['Wa alaykoum as-salam', 'quand on répond au salut']], 'De belles paroles pour chaque moment.'),
      ask('Le comportement', 'Que faire si on a fait une promesse ?', ['la tenir', ['l’oublier', 'Une promesse donnée doit être tenue.'], ['en faire une autre', 'Il faut d’abord tenir celle qu’on a donnée.']], 'Tenir ses promesses est une qualité du croyant.'),
      ask('Le comportement', 'Comment se comporter avec ses parents ?', ['avec respect et en les aidant', ['en leur répondant mal', 'Répondre mal à ses parents blesse.'], ['en les ignorant', 'Ignorer ses parents est le contraire du respect.']], 'Le respect et la bonté envers les parents sont très importants en islam.'),
    ],
  }),
];

// Les lettres de chaque leçon, pour les tracer, voir leurs formes et fabriquer des syllabes : la lettre, comment on la dit (écrit avec nos lettres), et son nom en arabe.
export const LETTRES = {};
for (const l of ARABE) {
  const m = l.title.match(/\(\d\) : (.+)$/);
  if (!m) continue;
  const names = Object.fromEntries(l.fiche.flatMap(sec => sec.pairs ?? []).map(([c, label]) => [c, label.match(/« (.+?) »/)?.[1]]));
  l.letters = m[1].split(' ').map((c, i) => (LETTRES[c] = { c, name: names[c], say: l.speak[i] }));
  l.atelier = l.letters.map(x => x.c);
}
ARABE.find(l => l.id === 'ar-5').atelier = ['ب', 'ت', 'د', 'ل', 'م', 'ن'];
ARABE.find(l => l.id === 'ar-6').digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

// Pour Mehdi (dysphasie) : jamais plus de 4 lettres arabes nouvelles à la fois.
// Chaque leçon de 7 lettres devient deux petites leçons (4 lettres, puis 3), avec seulement les exercices sur ces lettres.
const BASE = c => (c ?? '').replace(/[أإآٱ]/g, 'ا');
const lettersIn = t => [...new Set((BASE(t ?? '').normalize('NFD').match(/[\u0627-\u064A]/g) ?? []))];
const shown = it => [it.q, ...(it.choices ?? []), ...(it.pairs ?? []).map(p => p[0]), ...(it.cards ?? []).map(c => c[0])].join(' ');
function small(l) {
  const m = l.title.match(/^(.*\(\d\)) : (.+)$/);
  if (!m) return [{ ...l, atelier: l.atelier?.slice(0, 4), fiche: l.fiche.flatMap(sec => (sec.pairs?.length ?? 0) > 4 ? [{ ...sec, pairs: sec.pairs.slice(0, 3) }, { ...sec, title: sec.title + ' (suite)', lines: [], pairs: sec.pairs.slice(3) }] : [sec]),
    items: l.items.map(it => it.cards?.length > 4 ? { ...it, cards: it.bins.flatMap((_, b) => it.cards.filter(c => c[1] === b).slice(0, Math.max(1, Math.floor(4 / it.bins.length)))) } : it) }];
  const all = m[2].split(' '), groups = [all.slice(0, 4), all.slice(4)];
  return groups.map((g, k) => {
    const ok = t => { const ls = lettersIn(t); return ls.every(x => g.includes(x)); };
    const fiche = l.fiche.map(sec => sec.pairs ? { ...sec, pairs: sec.pairs.filter(p => g.includes(BASE(p[0]))) } : sec)
      .filter(sec => sec.pairs ? sec.pairs.length : sec.title === 'Bravo !' ? l.id === 'ar-4' && k === 1 : k === 0);
    if (fiche.length < 2) fiche.unshift({ title: 'Petit rappel', icon: '👉', lines: ['L’arabe se lit de droite à gauche.', 'Touche une lettre pour l’entendre.', 'Ensuite, dis-la à voix haute.'] });
    const items = l.items.filter(it => !it.drill).filter(it => { const ls = lettersIn(shown(it)); return ls.length ? ok(shown(it)) : k === 0; })
      .map(it => it.cards ? { ...it, cards: it.cards.filter(c => g.includes(BASE(c[0]))) } : it)
      .filter(it => !it.cards || it.cards.length >= 2);
    const said = fiche.flatMap(sec => sec.pairs ?? []).map(([letter, label]) => ({ letter, name: label.match(/« (.+?) »/)?.[1] })).filter(x => x.name);
    return { ...l, id: `${l.id}${'ab'[k]}`, title: `${m[1].replace(')', `${'ab'[k]})`)} : ${g.join(' ')}`, letters: l.letters.filter(x => g.includes(x.c)), atelier: l.atelier.filter(c => g.includes(c)), fiche, items: [...bookLesson('', 'ar', AR_BOOK, '', { fiche: [], items: drill(said) }).items, ...items], speak: l.speak.filter(w => g.includes(BASE(w)[0])) };
  });
}
/** Exercices simples sur un petit groupe de lettres : la lettre vers son nom, le nom vers la lettre, puis tout relier. */
function drill(said) {
  const others = (x, n = 2) => said.filter(y => y !== x).slice(0, n);
  return [
    ...hearIt(said),
    ...said.map(x => ask('Les lettres', `Quelle lettre se dit « ${x.name} » ?`, [x.letter, ...others(x).map(y => [y.letter, `Cette lettre se dit « ${y.name} ».`])], `${x.letter} se dit « ${x.name} ».`)),
    ar(match('Les lettres', 'Relie chaque lettre à la façon de la dire.', said.slice(0, 4).map(x => [x.letter, x.name]), 'Touche une lettre pour l’entendre.')),
  ];
}
/** Reconnaître une lettre à l'écoute : chaque réponse a son haut-parleur, qui dit le nom en arabe. */
function hearIt(said) {
  const others = x => { const i = said.indexOf(x); return [said[(i + 1) % said.length], said[(i + 2) % said.length]]; }; // les voisines : souvent la même forme, d'autres points
  return said.map(x => ask('Les lettres', `Comment se dit la lettre ${x.letter} ?`, [x.name, ...others(x).map(y => [y.name, `« ${y.name} », c’est la lettre ${y.letter}.`])],
    `${x.letter} se dit « ${x.name} ». Touche le haut-parleur pour l’entendre encore.`, { drill: true, show: x.letter, hear: Object.fromEntries([x, ...others(x)].map(y => [y.name, LETTRES[y.letter]?.say ?? y.letter])) }));
}
// Lina aussi reconnaît chaque lettre à l'écoute (7 questions de plus par leçon de lettres).
for (const l of ARABE) if (l.letters) l.items.push(...bookLesson('', 'ar', AR_BOOK, '', { fiche: [], items: hearIt(l.letters.map(x => ({ letter: x.c, name: x.name }))) }).items);
export const ARABE_MEHDI = ARABE.flatMap(small);
