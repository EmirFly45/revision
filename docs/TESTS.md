# Vérifications pratiques

## Sur l'ordinateur

Tests automatiques :

```powershell
node --test tests/*.test.mjs
```

Essai avec deux téléphones simulés :

```powershell
node tests/serveur.mjs
```

Ouvrez http://localhost:8787 (parent) et http://127.0.0.1:8787 (élève). Dans **Réglages > Configurer la synchronisation**, indiquez l'adresse de la page elle-même et une clé quelconque. Le compte d'essai figure au début de `tests/serveur.mjs`. Les documents d'essai sont dans `tests/fixtures/`. Les données du serveur d'essai disparaissent quand il s'arrête.

## Sur les deux vrais téléphones

| N° | À faire | Résultat attendu |
|---|---|---|
| 1 | **Scan.** Photographier une page de cours posée sur une table foncée | Les 4 coins sont proches de la feuille. Une loupe apparaît quand on déplace un coin |
| 2 | Photographier une page claire sur une table claire | L'application demande de placer les coins soi-même |
| 3 | Bouger le téléphone pendant la photo | Un avis signale un texte flou et propose de reprendre la photo |
| 4 | **PDF.** Déposer un PDF issu d'une application de notes | Le texte apparaît pour relecture. La leçon est impossible à créer sans cocher la case |
| 5 | **Synchronisation.** Le parent, hors de la maison, ajoute un PDF et le valide | La leçon et la feuille apparaissent chez l'élève en moins de 30 secondes, application ouverte |
| 6 | L'élève ajoute une photo sans la relire | Elle apparaît chez le parent dans « À relire avant les exercices » |
| 7 | **Hors ligne.** Mettre le téléphone de l'élève en mode avion et faire une série, puis rétablir la connexion | La série fonctionne. Les réponses arrivent ensuite chez le parent |
| 8 | **Préparation.** Ajouter une feuille avec « Préparer le prochain cours » | Vocabulaire et consignes d'abord, mêmes formats ensuite. Le pourcentage de réussite ne change pas |
| 9 | **Animations et QCM.** Ouvrir « Je regarde la règle en action », puis une série | 3 choix au maximum, une explication après chaque réponse, une seule reprise des erreurs |
| 10 | **Audio.** Écouter un mot anglais normalement, lentement, puis couper le son | Voix anglaise, vitesse différente, silence une fois le son coupé |
| 11 | **Micro.** Essayer « Parler », puis refuser l'accès au micro | Message bienveillant, aucune note, possibilité de continuer |
| 12 | **Comptage.** Faire une série de 6 questions avec 2 erreurs volontaires | Le parent voit 6 questions faites et 4 correctes (67 %). Les 2 reprises ne comptent pas |
| 13 | **Score.** Faire une deuxième série d'au moins 5 questions sur la même leçon | Le score affiche l'écart entre les deux séances. Après deux semaines, il compare les semaines |
| 14 | **Lecture guidée.** Ouvrir une leçon, toucher « Fais-moi la leçon », puis « Lire cette partie » | La phrase lue est surlignée. La lecture s'arrête à la fin de la partie. Pause et lecture lente fonctionnent |
| 15 | **Captures.** Dans « Ajouter », choisir 3 captures d'écran ensemble | Chaque capture est vérifiée à son tour. « Mettre avant » change l'ordre. La leçon contient le texte des 3 images |
| 16 | **Départ des exercices.** Toucher « Faire les exercices » depuis l'accueil, « Cours » et une leçon | La première question s'ouvre directement |
| 17 | **Essai du parent.** Faire une série sur le téléphone du parent | Un message le signale. Les résultats de l'enfant ne changent pas |
| 18 | **Leçons du livre d'anglais.** Ouvrir « Cours », puis « Anglais » | Les 15 leçons de l'Unit 1 apparaissent avec les pages du livre. La première est proposée dans le plan du jour |
| 19 | **Mots du jour.** Depuis l'accueil de l'élève, toucher « Travailler mes mots » | 4 nouveaux mots au maximum, montrés avant d'être demandés. Le lendemain, ils reviennent avec une autre question |
| 20 | **Suivi du vocabulaire.** Après cette série, ouvrir le suivi du parent | Les mots connus, en cours et à retravailler sont comptés |
| 21 | **Questions en anglais.** Ouvrir un exercice d'anglais, puis toucher « Voir en français » | La question est en anglais. Le français apparaît seulement après l'appui |
| 22 | **Le livre comme source en anglais.** Importer un cours d'anglais, puis revenir à l'accueil | Le plan du jour et les mots viennent toujours du livre. Le cours importé est rangé dans « Autres cours importés » |
| 23 | **Version.** Ouvrir les réglages de chaque téléphone | Le même numéro s'affiche partout, avec « C'est la dernière version » |
| 24 | **Correction.** Choisir exprès une mauvaise réponse | La réponse choisie devient rouge, la bonne devient verte. Sous la question : ta réponse, la bonne réponse, puis l'explication |
| 25 | **Voix.** Dans les réglages, changer la voix anglaise | Un exemple est lu avec la nouvelle voix, puis les leçons l'utilisent |
| 26 | **Parler.** Ouvrir « Je m'entraîne à parler » et répéter une phrase | Un cadre rouge et un message montrent que le téléphone écoute. Ensuite, les mots à redire sont en rouge, ou l'élève compare sa voix avec le modèle |
| 27 | **Notes.** Terminer une série, puis ouvrir « Progrès » | La note sur 10 s'affiche à la fin, puis dans la courbe de l'élève et dans le suivi du parent |
| 28 | **Voix naturelle.** Écouter un mot, une question et « Voir en français » dans une leçon du livre | La voix est naturelle, britannique en anglais. « Lentement » ralentit sans déformer |
| 29 | **Correction orale.** Dans « Je m'entraîne à parler », activer la correction en Wi-Fi, puis répéter une phrase | Le téléphone affiche ce qu'il a compris, les mots justes en vert et les mots à redire en rouge, même sans internet |
| 30 | **Glisser-déposer.** Dans une question « Put the words in the right order », glisser un mot au doigt jusqu'à une case numérotée | Le mot suit le doigt, la ligne s'entoure en bleu et un trait montre où il va se poser. La page ne défile pas pendant le geste |
| 31 | **Glisser-déposer, corrections.** Déplacer un mot dans la ligne, en renvoyer un en bas, puis toucher un mot | Le mot change de place ; lâché hors de la ligne, il retourne en bas ; un simple appui le place aussi |
| 32 | **Glisser-déposer, vérification.** Placer tous les mots dans le désordre et appuyer sur « Vérifier ma phrase » | Les mots bien placés sont en vert, les autres en rouge, avec une légende, puis la correction complète |
| 33 | **Récolte.** Sur le téléphone de l'élève, répondre juste à une question | Le message « +1 … pour tes renards » s'affiche ; à la fin de la série, le bilan de la récolte et le bouton « Nourrir mes renards » |
| 34 | **Évolution des renards.** Ouvrir « Mes renards » et donner le panier | Le renard saute, la barre avance ; au passage d'un stade, l'annonce « … a grandi » s'affiche ; après 60 aliments, un nouveau renardeau arrive |
| 35 | **Renards sur deux téléphones.** Donner le panier sur le téléphone de l'élève, puis ouvrir le suivi sur celui du parent | Le parent voit le même stade, la récolte par compétence et zéro aliment en attente. Il n'a pas de bouton pour nourrir |
| 36 | **Score d'évolution.** Faire deux séances d'au moins 5 questions sur la même leçon, puis ouvrir le suivi du parent | Le score d'évolution affiche « En progrès », « Stable » ou « En baisse » avec le nombre de points ; les renards ne changent rien à ce score |
| 37 | Consignes en anglais | Ouvrir « Mes mots d’anglais » ou une leçon d’anglais. | La question, la consigne (« Tap the right answer. », « Drag the words… ») et le compteur (« Question 1 of 8 ») sont en anglais. « 🇫🇷 Aide en français » montre la question et la consigne en français, avec la voix française. |
| 38 | Renard compagnon | Faire une série, répondre juste puis faux. | Le renard parle anglais : il encourage avant chaque question, saute et reçoit l’aliment après une bonne réponse, penche la tête et dit « That’s OK… » après une erreur. Le bouton 🇫🇷 de la bulle montre le français. |
| 39 | Renard malade et soins | Manquer une question, puis la réussir à la reprise ; ouvrir « Mes renards » ; « 🩺 Soigner mon renard ». | Une erreur donne un rhume (goutte au nez ; à partir de 3 : thermomètre et poche de glace). La réussite plus tard le guérit (« Thank you, doctor! »). La nourriture et le stade ne baissent jamais. Après 7 jours, l’erreur ne compte plus. |
| 40 | Règles du jeu | Ouvrir « Mes renards », carte « How to play ». | Les règles sont en anglais simple ; l’aide en français est à un toucher. |
| 41 | Séries jour par jour | Faire une série ; regarder l’accueil, « Progrès », puis le tableau du parent. | La semaine montre une patte 🐾 sur le jour travaillé ; le calendrier du mois montre le nombre de séries par jour ; toucher un jour affiche ses séries. La suite de jours continue tant qu’aucun jour n’est sauté ; un jour sauté ne retire rien. Le parent voit aussi l’heure de chaque série. |
| 42 | Oral : plusieurs phrases de suite | Dans « Je m’entraîne à parler », parler sur la phrase 1, passer à la phrase 2, toucher « Écouter la phrase » puis « Parler » ; recommencer en changeant de phrase pendant l’écoute. | La 2e phrase est écoutée et corrigée comme la 1re. La voix du modèle s’arrête avant l’ouverture du micro. « Je vérifie ta phrase… » ou « Je corrige ta phrase… » ne reste jamais affiché : au pire, après quelques secondes, la comparaison à l’oreille s’affiche et « Parler encore » reste disponible. |
| 43 | Vocabulaire des fiches du cours | Ouvrir « Cours » : 23 leçons « Fiches de vocabulaire du cours » (magasins, santé, classe, maison, prépositions, journée, loisirs, emplois, animaux, famille, vêtements, description, émotions). Ouvrir « La santé » : fiche, mots, exercices en anglais | Les mots sont ceux des fiches ; seules les coquilles signalées sont corrigées et le magasin de fleurs en double n’apparaît pas |
| 44 | Orthographe « Spell it! » | Accueil, carte « ✍️ Spell it! », puis écrire 5 mots ; toucher « 🔊 Listen », « 🐢 Slow », « 🎵 Syllables », « 🔤 First letter », « 👀 Look (3 s) » | Pas de chrono ; un mot juste du premier coup sans aide donne 🍯 (compte double), avec aide 🍓 ; une erreur ne retire rien et le mot revient en fin de série |
| 45 | Suivi de l’orthographe (parent) | Tableau de bord parent, bloc « Orthographe anglaise » | Mots bien écrits, en cours, à retravailler (avec ce que l’enfant a écrit), pots de miel, aides utilisées, lettres difficiles, détail par thème |
| 46 | Guide du jeu des renards | Première ouverture de « Mes renards » (vue Élève) : le guide « How to play » en 7 étapes s’ouvre ; toucher « Next », « 🔊 Listen », « 🐢 Slow », « Aide en français » ; à la fin « Let’s play! » ; le rouvrir avec « How to play, step by step » | Chaque étape montre une animation (nourriture, miel, panier, 5 stades, rhume, soin, nouveau renardeau) ; le renard dit la phrase en anglais |
| 47 | Renard qui parle | Dans une série, répondre ; dans la tanière, toucher 🔊 dans la bulle ; décocher « Voix du renard » | La bouche s’ouvre et la tête bouge pendant la phrase ; avec la voix, il lit sa phrase après chaque réponse (jamais avant la question) ; sans la voix ou avec le son coupé, il parle seulement dans sa bulle |
| 48 | Que faire maintenant ? | Tanière avec un rhume, puis avec un panier plein, puis vide | Le renard dit quoi faire et le bon bouton est sous sa bulle (« Soigner mon renard » ou « Donner à manger ») ; le chemin des 5 stades montre où il en est |
| 49 | Mots arabes du renard | Tanière : donner à manger ; réussir une question manquée ; lire la carte « Les mots arabes du renard » ; décocher le réglage | Avant le repas « Bismillah! », après « Alhamdoulillah! … Chokran! » ; « Chokran, doctor! » quand il guérit ; « Alhamdoulillah, I feel great! » quand il va bien ; sans le réglage, le renard parle seulement anglais |
| 50 | Voix naturelle du renard | Dans une série, répondre juste puis faux ; dans la tanière, toucher 🔊 et 🐢 dans la bulle ; donner à manger | Le renard parle avec la voix enregistrée (même voix que les leçons), pas la voix robotique du téléphone ; les mots des fiches du cours ont aussi cette voix |
| 51 | Oral sur iPhone, plusieurs phrases | « Je m’entraîne à parler » : phrase 1 « Parler », puis « Phrase suivante », « Écouter la phrase », puis « Parler » | Le micro démarre tout de suite au toucher ; après chaque essai il se ferme, et « Écouter la phrase » repasse par le haut-parleur, à volume normal |
| 52 | Accueil du jour | Ouvrir l’accueil de l’élève | En-tête coloré avec le renard qui parle anglais (🔊 🐢 🇫🇷), suite de jours, énergie ⚡, étoiles ; liste « Mon entraînement du jour » (Vocabulary, Spell it!, Word Order, Speak, Get ready) avec ✅ Fait et « Commencer » |
| 53 | Fiche d’épreuve | Toucher une épreuve | Bandeau coloré, niveau actuel et prochain, pastilles des 8 niveaux, objectifs x/y, règles en anglais avec aide française, « Changer d’épreuve », « Jouer » |
| 54 | Bilan de fin de séance | Finir une épreuve | Courbe des séances (chiffres dans « Voir les chiffres »), semaine, niveau et objectifs, évolution par compétence comparée à soi seulement, « Rejouer » et « Suivant » ; jamais de comparaison avec d’autres joueurs ni de chrono |
| 55 | Refuge | Ouvrir « Mes renards » | Carte « Mon refuge » : énergie du jour, étoiles et accessoires débloqués ; une erreur ne retire rien |
| 56 | Le renard parle à chaque question | Lancer une série (son activé, voix du renard activée) | À chaque nouvelle question, le renard dit sa phrase en anglais à voix haute, sans toucher 🔊 ; il se tait seulement avant une question où il faut écouter un mot |
| 57 | Écriture arabe | Donner à manger au renard (mots arabes activés) ; ouvrir « Les mots arabes du renard » | « Chokran (شكرا) », « Bismillah (بسم الله) », « Alhamdoulillah (الحمد لله) » : l’écriture arabe est entre parenthèses, de droite à gauche ; la voix lit seulement le mot |
| 58 | Humeur du jour | Ouvrir l’accueil (élève) ; toucher « Not good », puis « worried » et « I had a problem with a friend. » ; « Done » | Le renard demande « How are you today? » ; réponses en anglais avec le français en petit ; toucher une réponse la fait dire en anglais ; « Why? » propose des phrases toutes prêtes ; le renard répond avec douceur ; « I’d rather not say » est toujours possible |
| 59 | Humeur côté parent | Ouvrir la vue parent | « Humeur de l’élève » : les 14 derniers jours ; une phrase douce si « pas bien » 3 fois sur les 5 dernières réponses |
| 60 | Blessures racontées | Rater une question, ouvrir « Mes renards » | Le renard a un prénom (Rusty, Snowy, Pip…) ; une petite histoire de blessure en anglais avec la traduction ; un pansement sur le renard ; il ne perd rien |
| 61 | Journal du renard | Ouvrir « Mes renards » | « La vie de Rusty » : un chapitre par stade, les suivants sont verrouillés ; chaque chapitre s’écoute en anglais, normal ou lentement |
| 62 | Question lue toute seule | Lancer une série en anglais | Le renard parle, puis la question est lue une fois ; jamais les réponses ; pas de lecture quand il faut écouter un mot ; réglage « Lire la question en anglais » dans « Mes renards » |
| 63 | But du jeu des renards | Ouvrir « Mes renards » | « The goal of the game » tout en haut : 6 étapes en anglais, chacune s’écoute ; « Aide en français » donne la traduction |
| 64 | Bouton Start | Ouvrir l’accueil (élève) | Un gros bouton blanc « ▶ Start · Commencer : … » en haut lance tout de suite la prochaine épreuve du jour ; « Continue » quand une épreuve est déjà faite ; « Play again » quand tout est fait |
| 65 | Mes renards aujourd’hui | Ouvrir l’accueil avec une question ratée et un panier plein | Le renard dit en anglais ce qu’il faut faire (« Rusty is hurt. Please heal Rusty! », « … is hungry ») ; boutons « Heal » et « Feed » ; les renards étoilés sont listés ; donner à manger se fait sans quitter l’accueil |
| 66 | Objectif des vacances | Parent : « Objectif fixé à l’élève », Terminer l’Unit 1, pour le 3 janvier, « Fixer cet objectif » ; puis accueil élève | L’élève voit « Holiday goal: Finish Unit 1 », questions réussies, leçons terminées, jours restants, réponses par jour, « Next lesson » ; le parent voit chaque leçon (✅, 🟡, ⬜) ; l’objectif passe par la synchro |

Le plus utile reste d'observer une séance de 10 minutes sans intervenir, puis de noter les consignes qu'il relit plusieurs fois et les écrans où il hésite.
