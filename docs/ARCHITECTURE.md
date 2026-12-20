# Architecture et plan par étapes

## Vue d'ensemble

```
Téléphone A (parent)                         Téléphone B (élève)
┌────────────────────────┐                  ┌────────────────────────┐
│ Écrans (views/)        │                  │ Écrans (views/)        │
│ Pédagogie (learn/)     │                  │ Pédagogie (learn/)     │
│ Import (import/)       │                  │ Import (import/)       │
│ Stockage local         │                  │ Stockage local         │
└──────────┬─────────────┘                  └──────────┬─────────────┘
           └────────────►   Supabase privé   ◄─────────┘
                     compte familial, table, PDF
```

Chaque téléphone écrit d'abord dans son propre stockage. L'application reste donc utilisable sans connexion. La synchronisation se fait à l'ouverture, après chaque modification, au retour de la connexion et toutes les 25 secondes tant que l'application est affichée.

## Modules

| Module | Fichiers | Rôle |
|---|---|---|
| Front | `app/index.html`, `app/js/app.js`, `app/js/views/`, `app/css/` | Navigation, vue Parent, vue Élève, réglages |
| Hors ligne | `app/sw.js`, `app/manifest.webmanifest` | Installation sur l'écran d'accueil, mise à jour complète ou rien |
| Stockage et synchronisation | `app/js/core/db.js`, `sync.js`, `supabase.js`, `store.js`, `supabase/schema.sql` | Données locales, envoi, réception, fichiers PDF |
| Import | `app/js/import/` | Bords, 4 coins, redressement, contraste, lisibilité, PDF, lecture du texte sur le téléphone |
| Pédagogie | `app/js/learn/`, `app/js/content/` | Fiches, vocabulaire, exercices, animations, voix, plan du jour |
| Lecture guidée | `learn/guide.js`, `learn/reader.js` | « Fais-moi la leçon » : lit la fiche partie par partie, sans rien ajouter au cours |
| Mode préparation | `learn/generator.js` (`CONSIGNES`), `learn/plan.js` | Reconnaît les consignes d'une feuille, les explique et reprend le même format |
| Suivi et score | `app/js/core/score.js`, `views/parent.js` | Totaux, évolution, points à revoir |
| Garde-fous | `app/js/core/quality.js`, `tests/` | Sigles, formulations, contrastes, non-régression |

Ajouter une matière revient à ajouter une ligne dans `app/js/content/subjects.js`.

## Choix importants

**Rien n'est inventé.** Les exercices viennent uniquement du texte relu et validé par une personne. Les mauvaises réponses proposées sont d'autres mots du même cours. Quand la réponse d'une feuille à venir n'est pas connue, l'application ne corrige pas : elle garde la réponse dans « Réponses à vérifier ensemble ».

**Lecture sur le téléphone.** Les photos et les PDF sont lus par l'application elle-même. Ils sont envoyés uniquement dans votre espace Supabase privé.

**Conflits entre les deux téléphones.** Une réponse à une question est ajoutée, jamais modifiée : les réponses des deux téléphones s'additionnent. Pour une leçon ou un réglage, la modification la plus récente est gardée.

## Comment les chiffres sont calculés

- **Questions faites et correctes** : seul le premier essai de chaque question d'une série compte. Les reprises après une erreur et la préparation sont exclues.
- **Score d'évolution** : réussite des 7 derniers jours moins réussite des 7 jours précédents, en points. Il faut au moins 5 questions dans chaque période. Sinon, l'application compare les deux dernières séances de la même leçon.
- **Stable** : écart de moins de 5 points.
- **Point à revoir** : moins de 70 % sur les 6 dernières réponses d'une notion, avec au moins 2 réponses.

## Plan par étapes

| Étape | Contenu | État |
|---|---|---|
| 1 | Socle installable, stockage local, synchronisation | Prototype fait, testé avec un serveur d'essai |
| 2 | Scan, 4 coins, PDF, lecture et relecture du texte | Prototype fait |
| 3 | Fiches, vocabulaire, animations, exercices, voix, micro | Prototype fait |
| 4 | Mode préparation, vue Parent, score d'évolution | Prototype fait |
| 5 | Mise en ligne, essai sur les deux vrais téléphones | À faire, avec `INSTALLATION.md` et `TESTS.md` |
| 6 | Premiers vrais cours, ajustements selon ses réactions | À faire |
| 7 | Davantage d'animations, choisies d'après ses leçons | À faire |
| 8 | Option : aide d'une intelligence artificielle pour proposer des fiches et des découpes de syllabes, toujours validées par le parent | À décider : service payant et envoi des cours à un tiers |

## Limites connues du prototype

- L'écriture manuscrite est mal reconnue. Il faut alors corriger ou recopier le texte pendant la relecture.
- La découpe en syllabes et l'image des mots importés s'ajoutent à la main sur chaque carte : l'application ne les devine pas.
- Les images des leçons d'exemple sont des pictogrammes, remplaçables par vos photos.
- L'écoute d'une syllabe seule dépend de la voix du téléphone et peut être approximative, surtout en anglais.
- Une page très courbée se redresse seulement en partie : il vaut mieux l'aplatir et reprendre la photo.
- Passer de la vue Élève à la vue Parent n'est pas protégé par un code.
- Supprimer un cours le retire des deux téléphones, mais son PDF reste dans l'espace Supabase.

## Faire évoluer sans casser

1. Modifier le code.
2. Lancer `node tools/version.mjs`, puis `node --test tests/*.test.mjs`.
3. Mettre en ligne uniquement si tous les tests passent.

La structure des données se complète, elle ne se remplace pas : un nouveau champ doit toujours avoir une valeur par défaut.

## Leçons alignées sur le livre d'anglais

`app/js/content/english1.js` contient les leçons de l'Unit 1. Seuls les thèmes, les mots à connaître et les numéros de page viennent du livre. Les phrases et les exercices sont originaux : le site est public, il ne faut jamais y recopier une page du livre. Pour ajouter une unité, créer un fichier du même format, puis l'ajouter à `lessons()` dans `student.js`, à `FILES` dans `sw.js` et aux tests.

## Vocabulaire espacé

`learn/words.js` choisit les mots et prépare les questions, `views/words.js` les affiche. Le niveau d'un mot se calcule à partir des réponses déjà synchronisées (`itemId` commençant par `mot:`) : aucune nouvelle table. Rappels après 1, 3, 7, 14 et 30 jours. Un mot est « bien connu » au niveau 3.

## Questions d'anglais en anglais

Les questions restent rédigées en français dans les leçons. `learn/english.js` donne leur version anglaise à l'affichage. Une nouvelle formulation doit y être ajoutée : un test échoue si une question de leçon n'a pas de version anglaise.
