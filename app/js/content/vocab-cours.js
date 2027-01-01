// ANGLAIS, 1re secondaire : le vocabulaire des 5 fiches du cours, tel que le professeur l'a donné.
// Les mots et les traductions sont gardés exactement comme dans les fiches, avec seulement les coquilles
// signalées par le parent corrigées (trousers, un livre, un stylo, fireman, painter, mouse, flip-flops)
// et le magasin de fleurs retiré (la fiche y recopiait le magasin de jouets).
// Les questions et les phrases d'exemple de l'application sont originales.
import { shuffle } from '../learn/generator.js';

/** Une ligne : « anglais | français | image | famille de sens ». L'image et la famille sont facultatives. */
const parse = text => text.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
  const [word, fr, emoji = null, twin = null] = l.split('|').map(x => x.trim());
  return { word, fr, emoji: emoji || null, twin: twin || null };
});

// Une réponse de sens très proche n'est jamais proposée comme piège.
const bare = t => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\([^)]*\)/g, '').replace(/^(?:(?:le|la|les|l'|l’|un|une|des|du|de la|de l'|de l’|mon|ma|mes)\s*)+/u, '').replace(/[^\p{L}\d]+/gu, ' ').trim();
const stem = t => bare(t).replace(/^(?:to|a|an|the|my|i)\s+/, '');
export const twins = (a, b) => a === b || bare(a.fr) === bare(b.fr) || stem(a.word) === stem(b.word) || (a.twin && a.twin === b.twin);

const ask = (notion, q, choices, why, o = {}) => ({ type: 'qcm', notion, q, choices, answer: choices[0], why, ...o });
const order = (notion, answer, why, fr) => ({ type: 'order', lang: 'en', notion, q: `Remets les mots dans l’ordre pour former une ${answer.trim().endsWith('?') ? 'question' : 'phrase'}.`, answer, why, ...(fr && { fr }) });
const Maj = t => t[0].toUpperCase() + t.slice(1);
const match = (notion, q, pairs, why) => ({ type: 'match', lang: 'en', notion, q, pairs, why });
const itemId = it => [it.type, it.q.replace(/^Remets.*/, ''), it.answer ?? it.pairs?.map(p => p[0])].join(' ').toLowerCase().replace(/[^\p{L}\d]+/gu, '-');

/** Questions tirées des mots : relier par groupes de 4, puis le sens de chaque mot, dans un sens puis dans l'autre. */
function wordItems(words) {
  const n = 'Vocabulaire de la leçon', out = [];
  for (let i = 0; i + 2 < words.length; i += 4) {
    const g = words.slice(i, i + 4).filter((v, k, all) => all.findIndex(x => twins(x, v)) === k);
    if (g.length >= 3) out.push(match(n, 'Relie chaque mot anglais à sa traduction.', g.map(v => [v.word, v.fr]), g.map(v => `« ${v.word} » veut dire « ${v.fr} ».`).join(' ')));
  }
  words.forEach((v, i) => {
    const others = shuffle(words.filter(x => x !== v && !twins(x, v)), v.word).filter((x, k, all) => all.findIndex(y => twins(x, y)) === k).slice(0, 2), why = `« ${v.word} » veut dire « ${v.fr} ».`;
    if (others.length < 2) return;
    out.push(i % 2
      ? ask(n, `Comment dit-on « ${v.fr} » en anglais ?`, [v, ...others].map(x => x.word), why)
      : ask(n, `Que veut dire « ${v.word} » en français ?`, [v, ...others].map(x => x.fr), why, { lang: 'en' }));
  });
  return out;
}

/** Une leçon de vocabulaire du cours. groups : [titre de la fiche, icône, mots]. */
function theme(id, title, icon, groups, { extra = [], speak = [], lines = ['Voici les mots de ta fiche de cours. Écoute chaque mot, puis répète-le.'] } = {}) {
  const vocab = groups.flatMap(g => g[2]);
  const a = [...extra], b = wordItems(vocab), all = [];
  while (a.length || b.length) { if (b.length) all.push(b.shift()); if (a.length) all.push(a.shift()); }
  const seen = new Set();
  return {
    id: `en1-cours-${id}`, subject: 'en', mode: 'revision', book: 'Fiches de vocabulaire du cours', title, icon,
    fiche: groups.map(([t, ic, words], k) => ({ title: t, icon: ic, lines: k ? [] : lines, pairs: words.map(v => [v.word, v.fr]) })),
    vocab, speak: speak.length ? speak : vocab.filter(v => /\s/.test(v.word)).slice(0, 4).map(v => v.word),
    items: all.map(it => ({ id: itemId(it), ...it, ...(it.choices && { choices: shuffle(it.choices, it.q) }) })).filter(it => !seen.has(it.id) && seen.add(it.id)),
  };
}

// ---------- 1. Les magasins et la santé ----------
const SHOPS = [
  ['the bakery', 'la boulangerie', '🥖', `
    bread | du pain | 🍞
    a baguette | une baguette | 🥖
    croissants | des croissants | 🥐
    a cake | un gâteau | 🎂
    a sandwich | un sandwich | 🥪`],
  ['the butcher shop', 'la boucherie', '🥩', `
    chicken | du poulet | 🍗
    minced meat | de la viande hachée | 🍖
    sausages | des saucisses | 🌭
    steak | du steak | 🥩
    ham | du jambon | 🍖`],
  ['the supermarket', 'le supermarché', '🛒', `
    milk | du lait | 🥛
    pasta | des pâtes | 🍝
    rice | du riz | 🍚
    biscuits | des biscuits | 🍪
    fruit juice | du jus de fruits | 🧃`],
  ['the greengrocer shop', 'le magasin de fruits et légumes', '🥬', `
    apples | des pommes | 🍎
    bananas | des bananes | 🍌
    tomatoes | des tomates | 🍅
    carrots | des carottes | 🥕
    lettuce | de la laitue | 🥬`],
  ['the fish shop', 'la poissonnerie', '🐟', `
    salmon | du saumon | 🍣
    tuna | du thon | 🐟
    shrimps | des crevettes | 🦐
    cod | de la morue | 🐟
    mussels | des moules | 🦪`],
  ['the clothes shop', 'le magasin de vêtements', '👕', `
    trousers | un pantalon | 👖
    a sweater | un pull | 🧶
    a coat | un manteau | 🧥
    shoes | des chaussures | 👞
    a t-shirt | un t-shirt | 👕`],
  ['the bookshop', 'la librairie', '📚', `
    a book | un livre | 📕
    a notebook | un cahier | 📓
    a pen | un stylo | 🖊️
    a coloured pencil | un crayon de couleur | 🖍️
    a diary | un journal intime | 📔`],
  ['the pharmacy', 'la pharmacie', '💊', `
    vitamins | des vitamines | 💊
    plasters | des pansements | 🩹
    toothpaste | du dentifrice | 🪥
    shampoo | du shampoing | 🧴
    syrup | du sirop | 🍯`],
  ['the toy shop', 'le magasin de jouets', '🧸', `
    a doll | une poupée | 🪆
    a ball | un ballon | ⚽
    a puzzle | un puzzle | 🧩
    lego | des légos | 🧱
    a teddy bear | un ours en peluche | 🧸`],
  ['the shoe shop', 'le magasin de chaussures', '👟', `
    trainers | des chaussures de sport | 👟
    boots | des bottes | 🥾
    sandals | des sandales | 🩴
    slippers | des pantoufles | 🥿
    socks | des chaussettes | 🧦`],
  ['the newsagent shop', 'le kiosque à journaux', '📰', `
    a newspaper | un journal | 📰
    a magazine | un magazine | 📖
    a lottery ticket | un ticket de loterie | 🎟️
    sweets | des bonbons | 🍬
    a greeting card | une carte de vœux | 💌`],
].map(([word, fr, emoji, list]) => ({ shop: { word, fr, emoji }, words: parse(list) }));

const art = fr => /^(la|le) /.test(fr) ? fr.replace(/^la /, 'à la ').replace(/^le /, 'au ') : `à ${fr}`;
const shopItems = shops => shops.flatMap(({ shop, words }, k) => {
  const others = shuffle(SHOPS.filter(s => s.shop !== shop), shop.word).slice(0, 2).map(s => s.shop.word);
  const v = words[k % words.length];
  const at = shop.word.replace(/^the /, '');
  return [
    ask('Les magasins', `Dans quel magasin achète-t-on « ${v.fr} » ?`, [shop.word, ...others], `On achète « ${v.word} » (${v.fr}) ${art(shop.fr)} : « ${shop.word} ».`, { lang: 'en' }),
    order('Dire ce qu’on achète', `At the ${at}, I buy ${v.word}.`, `On commence par le lieu : « At the ${at} ». Puis on dit ce qu’on achète : « I buy ${v.word} ».`, `${Maj(art(shop.fr))}, j’achète ${v.fr}.`),
  ];
});
const shopLesson = (id, title, icon, shops) => theme(id, title, icon,
  [['Les magasins', '🏪', shops.map(s => s.shop)], ...shops.map(s => [`${s.shop.word} : ${s.shop.fr}`, s.shop.emoji, s.words])],
  { lines: ['« What can you buy at… ? » veut dire « Que peux-tu acheter à… ? ».', '« At the…, I buy… » veut dire « À la… / Au…, j’achète… ».'],
    extra: [...shopItems(shops), order('Dire ce qu’on achète', `What can you buy at the ${shops[0].shop.word.replace(/^the /, '')}?`, '« What can you buy » commence la question. Le magasin vient à la fin.', `Que peux-tu acheter ${art(shops[0].shop.fr)} ?`)],
    speak: [`What can you buy at the ${shops[0].shop.word.replace(/^the /, '')}?`, ...shops.slice(0, 3).map(s => `At the ${s.shop.word.replace(/^the /, '')}, I buy ${s.words[0].word}.`)] });

const HEALTH = parse(`
  a headache | un mal de tête | 🤕
  a backache | un mal de dos | 🧍
  an earache | un mal d'oreille | 👂
  a toothache | un mal de dent | 🦷
  a stomach ache | un mal de ventre | 🤢
  a sore throat | un mal de gorge | 🗣️
  sick | malade | 🤒
  a cold-flu | une grippe | 🤧
  a cough | une toux | 😷
  a cold | un rhume | 🤧
  a temperature | de la température | 🌡️
  dizzy | vertige | 😵‍💫
  chills | des frissons | 🥶
  exhausted | épuisé/fatigué | 😩
  a broken leg | une jambe cassée | 🦵
  a sprained ankle | une entorse à la cheville | 🦶
  a black eye | un œil au beurre noir | 👁️
  a bruise | un hématome / un bleu | 🟣
  a bloody-nose | un nez ensanglanté | 👃
  a cut | une coupure | 🩸`);

// ---------- 2. La classe et la maison ----------
const CLASS1 = parse(`
  a door | une porte | 🚪
  a board | un tableau | 🧑‍🏫
  a blackboard | un tableau noir | ⬛
  a cupboard | une armoire | 🗄️
  a sponge | une éponge | 🧽
  a pencil | un crayon | ✏️
  colouring pencils | des crayons de couleur | 🖍️
  a pencil box | un plumier | ✏️
  a pencil sharpener | un taille-crayon | ✏️
  a fountain pen | un stylo à encre | 🖋️
  felt pens | des marqueurs | 🖍️
  a ballpen | un stylo à bille / bic | 🖊️
  a book | un livre | 📕
  an exercise book | un cahier d'exercices | 📓`);
const CLASS2 = parse(`
  a rubber | une gomme | 🧼
  a desk | un banc | 🪑
  a ruler | une latte | 📏
  a schoolbag | un cartable | 🎒
  a map | une carte / terre | 🗺️
  a chair | une chaise | 🪑
  a clock | une horloge | 🕰️
  scissors | des ciseaux | ✂️
  a teacher | une institutrice | 👩‍🏫
  a folder | une farde | 📁
  a schooldiary | un journal de classe | 📒
  a glue stick | un tube de colle | 🧴
  a dictionary | un dictionnaire | 📖`);
const VERBS = parse(`
  to open | ouvrir | 📖
  to close | fermer | 📕
  to write | écrire | ✍️
  to read | lire | 👀
  to listen | écouter | 👂
  to take | prendre | 🤲
  on | sur | ⬆️
  in | dans | 📥`);
const ORDERS = parse(`
  Listen | Écoutez | 👂
  close your books | fermez vos livres | 📕
  open your books | ouvrez vos livres | 📖
  pick up your pens! | prenez votre stylo! | 🖊️
  look | regardez | 👀
  don't look | ne regardez pas | 🙈
  get up | levez-vous | 🧍
  sit down | asseyez-vous | 🪑
  be quiet! | taisez-vous / soyez calme | 🤫
  come here! | venez ici! | 👋
  put up your hand/finger | levez le doigt | ✋
  write! | écrivez | ✍️
  read! | lisez! | 👀
  draw! | dessinez! | 🎨
  give me your copybooks/sheets! | donnez-moi votre cahier / feuille | 📄`);
const CONSIGNES1 = parse(`
  to circle | entourer | ⭕
  to complete / to fill in | compléter | ✏️
  to correct | corriger | ✅
  to fold | plier | 📄
  to highlight | surligner | 🖍️
  to underline | souligner | ➖
  to look | regarder | 👀
  to search | chercher | 🔍
  to speak / to talk | parler | 🗣️
  to think | penser | 🤔
  to tick | cocher | ☑️
  to match / to link | relier | 🔗
  to repeat | répéter | 🔁
  to draw | dessiner | 🎨
  false/wrong | FAUX | ❌
  true/correct | VRAI | ✅`);
const CONSIGNES2 = parse(`
  work in pair! | travaillez par deux! | 👫
  watch the video! | regardez la vidéo! | 📺
  play the dialogue! | jouez le dialogue! | 🎭
  raise your hand! | levez la main! | ✋
  exchange roles! | échangez les rôles! | 🔄
  speak loudly! | parlez fort! | 📢
  speak louder! | parlez plus fort! | 📣
  stand up! | levez-vous! | 🧍
  write the date and your name! | écrivez la date et votre nom | 📅
  work! | travaillez! | 💪
  keep silent / be quiet! | gardez le silence / soyez calme! | 🤫
  take a sheet of paper | prenez une feuille de papier | 📄
  take a pen | prenez un stylo | 🖊️
  take your schooldiary | prenez votre journal de classe | 📒
  are you ready? | êtes-vous prêts? | 🙋
  to open the window | ouvrir la fenêtre | 🪟
  to close the door | fermer la porte | 🚪
  come here | viens ici | 👋
  give me your schooldiary | donne-moi ton journal de classe | 📒`);
const HOUSE = parse(`
  the toilet | les toilettes | 🚽
  the hall | le hall | 🚪
  the living room | le salon | 🛋️
  the dining room | la salle à manger | 🍽️
  the kitchen | la cuisine | 🍳
  the laundry room | la buanderie | 🧺
  the garage | le garage | 🚗
  the bedroom | la chambre | 🛏️
  the bathroom | la salle de bain | 🛁
  the playroom | la salle de jeux | 🧸
  the office | le bureau | 💻
  the guest room | la chambre d'amis | 🛏️
  the basement | la cave / le sous-sol | 🪜
  the attic | le grenier | 🏠
  the garden | le jardin | 🌳`);
const PREPOSITIONS = parse(`
  in | dans | 📥
  on | sur | ⬆️
  under | sous | ⬇️
  in front of | devant | ⏩
  behind | derrière | ⏪
  between | entre | ↔️
  above | au-dessus de | 🔝
  next to | à côté de | ➡️
  to the left of | à gauche de | ⬅️
  to the right of | à droite de | ➡️
  opposite | en face de | 🔁
  in the middle of | au milieu de | 🎯
  against | contre | 🧱`);

// ---------- 3. La journée, après l'école, les loisirs ----------
const ROUTINE = parse(`
  I wake up | je me réveille | ⏰
  I get up | je me lève | 🛏️
  I have a shower | je prends une douche | 🚿
  I dress up | je m'habille | 👕
  I have breakfast | je prends mon petit-déjeuner | 🥣
  I brush my teeth | je me brosse les dents | 🪥
  I go to school | je vais à l'école | 🏫
  I have English | j'ai anglais | 🇬🇧
  I have maths | j'ai maths | ➗
  I have a break | j'ai une pause | ⏸️
  I have lunch | je dîne | 🍽️
  I have gymnastics | j'ai gymnastique | 🤸
  I go back home | je rentre à la maison | 🏠
  I do my homework | je fais mes devoirs | 📝
  I study my lessons | j'étudie mes leçons | 📚
  I play outside | je joue dehors | ⚽
  I have supper | je soupe | 🍲
  I read a book | je lis un livre | 📖
  I go to sleep | je vais dormir | 😴`);
const AFTER = parse(`
  What do you do after the school? | Que fais-tu après l'école? | ❓
  I draw | je dessine | ✏️
  I paint | je peins | 🎨
  I surf on the internet | je surfe sur internet | 💻
  I chat on Facebook | je discute sur Facebook | 💬
  I play videogames | je joue aux jeux vidéo | 🎮
  I go swimming | je vais nager | 🏊
  I cycle | je fais du vélo | 🚲
  I do sport | je fais du sport | 🏃
  I garden | je jardine | 🌱
  I watch TV | je regarde la TV | 📺
  I listen to music | j'écoute de la musique | 🎧
  I play with my cat/dog | je joue avec mon chat / chien | 🐕
  I have a dance class | j'ai un cours de danse | 💃
  I meet my friends | je rencontre mes amis | 👫`);
const HOBBIES1 = parse(`
  running | courir | 🏃
  playing football/soccer | jouer au football | ⚽
  going skiing | faire du ski | ⛷️
  boxing | faire de la boxe | 🥊
  playing baseball | jouer au baseball | ⚾
  riding my bicycle | faire du vélo | 🚲
  playing table tennis | faire du tennis de table | 🏓
  going rollerblading | faire du roller | 🛼
  riding horse | faire de l'équitation | 🏇
  playing golf | faire du golf | ⛳
  swimming | nager | 🏊
  playing volleyball | jouer au volleyball | 🏐
  playing basketball | jouer au basketball | 🏀
  going to the gym | aller à la gym | 🏋️
  playing tennis | jouer au tennis | 🎾`);
const HOBBIES2 = parse(`
  playing cards | jouer aux cartes | 🃏
  playing chess | jouer aux échecs | ♟️
  reading | lire | 📖
  drawing | dessiner | ✏️
  going to the cinema | aller au cinéma | 🎬
  doing crosswords | faire des mots croisés | 🔠
  gardening | jardiner | 🌱
  going to concerts | aller à des concerts | 🎤
  watching TV | regarder la TV | 📺
  travelling | voyager | ✈️
  visiting museums | visiter des musées | 🏛️
  dancing | danser | 💃
  playing board games | jouer aux jeux de société | 🎲
  playing music | jouer de la musique | 🎸`);

// ---------- 4. Les métiers ----------
const JOBS1 = parse(`
  the baker | le boulanger | 🧑‍🍳
  the cook | le cuisinier | 👨‍🍳
  the butcher | le boucher | 🥩
  the seller | le vendeur | 🛍️
  the hairdresser | le coiffeur | 💇
  the postman | le facteur | 📮
  the teacher | le professeur | 🧑‍🏫
  the driver | le chauffeur | 🚗
  the secretary | le secrétaire | 🗂️
  the musician | le musicien | 🎻
  the doctor | le docteur | 🩺
  the nurse | l'infirmier | 💉
  the dentist | le dentiste | 🦷
  the vet/veterinary | le vétérinaire | 🐾
  the fireman | le pompier | 🧑‍🚒
  the electrician | l'électricien | 💡
  the plumber | le plombier | 🔧
  the painter | le peintre | 🖌️
  the joiner | le menuisier | 🪚`);
const JOBS2 = parse(`
  the singer | le chanteur | 🎤
  the mechanic | le mécanicien | 🔩
  the policeman | le policier | 👮
  the garageman | le garagiste | 🚙
  the actor | l'acteur | 🎭
  the architect | l'architecte | 📐
  the biologist | le biologiste | 🔬
  the carpenter | le charpentier | 🪵
  the cashier | le caissier | 💶
  the chemist | le chimiste | ⚗️
  the engineer | l'ingénieur | ⚙️
  the farmer | le fermier | 🚜
  the fisherman | le pêcheur | 🎣
  the florist | le fleuriste | 💐
  the informatician | l'informaticien | 💻
  the journalist | le journaliste | 📰
  the pilot | le pilote | ✈️
  the soldier | le soldat | 🪖
  the unemployed | le chômeur | 🪧`);

// ---------- 5. Animaux, famille, vêtements, description, émotions ----------
const ANIMALS1 = parse(`
  a pig | un cochon | 🐖
  a guinea pig | un cochon d'Inde | 🐹
  a goat | une chèvre | 🐐
  a snake | un serpent | 🐍
  a canary | un canari | 🐤
  a chicken | un poulet | 🐔
  a rabbit | un lapin | 🐇
  a donkey | un âne | 🫏
  a duck | un canard | 🦆
  a parrot | un perroquet | 🦜
  a rat | un rat | 🐀
  a sheep | un mouton | 🐑
  a cat | un chat | 🐈
  a lizard | un lézard | 🦎
  a cow | une vache | 🐄
  a goldfish | un poisson rouge | 🐠
  a mouse | une souris | 🐁
  a penguin | un pingouin | 🐧
  a camel | un chameau | 🐫
  a pony | un poney | 🐴`);
const ANIMALS2 = parse(`
  a bear | un ours | 🐻
  a cockerel | un coq | 🐓
  a kangaroo | un kangourou | 🦘
  a monkey | un singe | 🐒
  a crocodile | un crocodile | 🐊
  an elephant | un éléphant | 🐘
  a dog | un chien | 🐕
  a zebra | un zèbre | 🦓
  a horse | un cheval | 🐎
  an ostrich | une autruche | 🪶
  a tortoise | une tortue | 🐢
  a giraffe | une girafe | 🦒
  a rhinoceros | un rhinocéros | 🦏
  a tiger | un tigre | 🐅
  a lion | un lion | 🦁
  an hippopotamus | un hippopotame | 🦛
  a wolf | un loup | 🐺
  a fox | un renard | 🦊
  an eagle | un aigle | 🦅`);
const FAMILY1 = parse(`
  my mother | ma mère | 👩 | mere
  my father | mon père | 👨 | pere
  my mum | ma maman | 👩 | mere
  my dad | mon papa | 👨 | pere
  my parents | mes parents | 👫 | parents
  my grandmother | ma grand-mère | 👵
  my grandfather | mon grand-père | 👴
  my grandparents | mes grands-parents | 👵
  my uncle | mon oncle | 👨
  my aunt | ma tante | 👩
  my cousin | mon cousin | 🧒
  my niece | ma nièce | 👧
  my nephew | mon neveu | 👦
  my brother | mon frère | 👦 | frere
  my sister | ma sœur | 👧 | soeur
  my baby brother | mon petit frère | 👶 | frere
  my baby sister | ma petite sœur | 👶 | soeur`);
const FAMILY2 = parse(`
  my grand-son | mon petit-fils | 👦 | petit
  my grand-daughter | ma petite-fille | 👧 | petit
  my son | mon fils | 👦
  my daughter | ma fille | 👧
  the child | l'enfant | 🧒
  the parents | les parents | 👫 | parents
  the grandchildren | les petits-enfants | 👧 | petit
  the wife | l'épouse | 👰
  the husband | le mari | 🤵
  the mother-in-law | la belle-mère | 👩 | belle-mere
  the father-in-law | le beau-frère | 👨 | beau
  the sister-in-law | la belle-sœur | 👩
  the brother-in-law | beau-frère | 👨 | beau
  the stepfather | beau-père | 👨 | beau
  stepmother | belle-mère | 👩 | belle-mere
  the son-in-law | demi-frère | 👦`);
const CLOTHES = parse(`
  the shirt | la chemise | 👔
  the T-shirt | le T-shirt | 👕
  the shorts | le short | 🩳
  the dress | la robe | 👗
  the skirt | la jupe | 👗
  jeans | le jeans | 👖
  the socks | les chaussettes | 🧦
  the trousers | le pantalon | 👖
  the coat | le manteau | 🧥
  the jumper | le pull | 🧶
  the anorak | l'anorak | 🧥
  the scarf | l'écharpe | 🧣
  the glasses | les lunettes | 👓
  the sunglasses | les lunettes de soleil | 🕶️
  the gloves | les gants | 🧤
  the shoe(s) | la/les chaussure(s) | 👞
  the boots | les bottes | 🥾
  the flip-flops | les claquettes | 🩴
  the hat | le chapeau | 🎩
  the cap | la casquette | 🧢
  the bikini | le bikini | 👙
  the swimsuit | le maillot de bain fille | 🩱
  the swimming trunks | le maillot de bain garçon | 🩲`);
const LOOKS = parse(`
  tall | grand | 🦒
  small | petit | 🐭
  big | gros | 🐘
  slim | mince | 🧍
  muscular | musclé | 💪
  beautiful | beau/belle | 🌸
  ugly | moche | 👹
  young | jeune | 🧒
  old | vieux/âgé | 👴
  blond hair | cheveux blonds | 👱
  brown hair | cheveux bruns | 🧑
  black hair | cheveux noirs | 🧑
  red hair | cheveux roux | 🧑‍🦰
  fair skin | peau claire | 🖐🏻
  dark skin | peau foncée | 🖐🏿`);
const FEEL = parse(`
  I feel… | Je me sens… | 💭
  happy | content | 😊
  sad | triste | 😢
  sick | malade | 🤒
  stressed | stressé | 😰
  angry | fâché | 😠
  calm | calme | 😌
  And you? How do you feel today? | Et toi ? Comment te sens-tu aujourd'hui ? | ❓`);
const IAM = parse(`
  I am… | Je suis… | 🙋
  afraid | effrayé/peur | 😨
  tired | fatigué | 🥱
  on top form | en pleine forme | 💪
  nervous | nerveux | 😬
  smart | intelligent | 🧠
  good-tempered | de bonne humeur | 😄
  bad-tempered | de mauvaise humeur | 😤
  kind | gentil | 🤗
  shy | timide | 🙈
  in love | amoureux | 😍
  surprised | surpris | 😮
  hungry | affamé | 🍽️
  thirsty | assoiffé | 🥤
  grumpy | grincheux | 😾
  proud | fier | 🦁
  cold | froid | 🥶
  warm | chaud | 🥵`);

const say = (n, words, why) => words.filter(v => v.word.split(/\s+/).length >= 3 && /^[\p{L}' ,?!/-]+$/u.test(v.word) && !v.word.includes('/')).map(v => order(n, v.word, why(v), v.fr));

export const COURS = [
  shopLesson('magasins-1', 'Les magasins de nourriture', '🛒', SHOPS.slice(0, 5)),
  shopLesson('magasins-2', 'Les autres magasins', '🛍️', SHOPS.slice(5)),
  theme('sante', 'La santé', '🩺', [['The health : la santé', '🩺', HEALTH]]),
  theme('classe-1', 'Dans la classe : le matériel (1)', '✏️', [['In the classroom', '🏫', CLASS1]]),
  theme('classe-2', 'Dans la classe : le matériel (2)', '🎒', [['In the classroom', '🏫', CLASS2]]),
  theme('classe-ordres', 'Les ordres en classe', '🧑‍🏫', [['Verbes de base et prépositions', '📖', VERBS], ['Ordres courts', '📣', ORDERS]],
    { extra: say('Les ordres en classe', ORDERS, v => `« ${v.word} » veut dire « ${v.fr} ».`) }),
  theme('consignes-1', 'Les consignes de la classe (1)', '📝', [['Consignes', '📝', CONSIGNES1]]),
  theme('consignes-2', 'Les consignes de la classe (2)', '🙋', [['Phrases de classe', '🙋', CONSIGNES2]],
    { extra: say('Les consignes de la classe', CONSIGNES2, v => `« ${v.word} » veut dire « ${v.fr} ».`) }),
  theme('maison', 'Les pièces de la maison', '🏠', [['The house : la maison', '🏠', HOUSE]]),
  theme('prepositions', 'Les prépositions de lieu', '📦', [['Où est-ce ?', '📦', PREPOSITIONS]]),
  theme('routine', 'Ma journée', '⏰', [['My daily routine', '⏰', ROUTINE]],
    { extra: say('Raconter sa journée', ROUTINE, v => `« ${v.word} » veut dire « ${v.fr} ». « I » commence la phrase.`) }),
  theme('apres-ecole', 'Après l’école', '🎮', [['After school', '🎮', AFTER]],
    { extra: say('Raconter son après-midi', AFTER, v => `« ${v.word} » veut dire « ${v.fr} ».`) }),
  theme('loisirs-1', 'Les sports', '⚽', [['Hobbies and sports', '⚽', HOBBIES1]]),
  theme('loisirs-2', 'Les loisirs', '🎲', [['Hobbies and sports', '🎲', HOBBIES2]]),
  theme('metiers-cours-1', 'Les emplois (1)', '🧑‍🔧', [['The jobs : les emplois', '🧑‍🔧', JOBS1]]),
  theme('metiers-cours-2', 'Les emplois (2)', '👷', [['The jobs : les emplois', '👷', JOBS2]]),
  theme('animaux-1', 'Les animaux (1)', '🐄', [['Animals', '🐄', ANIMALS1]]),
  theme('animaux-2', 'Les animaux (2)', '🦁', [['Animals', '🦁', ANIMALS2]]),
  theme('famille-1', 'La famille (1)', '👨‍👩‍👧', [['Family', '👨‍👩‍👧', FAMILY1]]),
  theme('famille-2', 'La famille (2)', '👪', [['Family', '👪', FAMILY2]]),
  theme('vetements', 'Les vêtements', '👕', [['Clothes', '👕', CLOTHES]]),
  theme('description', 'La description physique', '🧍', [['Physical description', '🧍', LOOKS]]),
  theme('emotions', 'Les émotions', '😊', [['I feel… : je me sens…', '💭', FEEL], ['I am… : je suis…', '🙋', IAM]],
    { speak: ['I feel happy.', 'I am tired.', 'And you? How do you feel today?', 'I am on top form.'] }),
];

/** Toutes les entrées des fiches, pour les tests. */
export const ALL_ENTRIES = [...SHOPS.flatMap(s => [s.shop, ...s.words]), ...HEALTH, ...CLASS1, ...CLASS2, ...VERBS, ...ORDERS, ...CONSIGNES1, ...CONSIGNES2, ...HOUSE, ...PREPOSITIONS, ...ROUTINE, ...AFTER, ...HOBBIES1, ...HOBBIES2, ...JOBS1, ...JOBS2, ...ANIMALS1, ...ANIMALS2, ...FAMILY1, ...FAMILY2, ...CLOTHES, ...LOOKS, ...FEEL, ...IAM];
