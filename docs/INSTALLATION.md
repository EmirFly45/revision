# Installation sur les deux téléphones

Les noms des menus de Supabase peuvent légèrement changer.

## 1. Créer l'espace partagé (Supabase)

1. Créez un compte sur https://supabase.com, puis un nouveau projet. Choisissez une région en Europe.
2. Ouvrez **SQL Editor**, créez une requête, collez tout le contenu de `supabase/schema.sql`, puis cliquez sur **Run**.
3. Ouvrez **Authentication > Users**, puis **Add user > Create new user**. Saisissez une adresse e-mail et un mot de passe solide, et cochez **Auto Confirm User**. C'est le compte familial, commun aux deux téléphones.
4. Dans les réglages de connexion de la partie **Authentication**, désactivez les nouvelles inscriptions (**Allow new users to sign up**). Personne d'autre ne pourra créer de compte.
5. Cliquez sur **Connect** en haut du projet et notez deux valeurs : l'adresse du projet (`https://….supabase.co`) et la clé **publishable** (`sb_publishable_…`).

N'utilisez jamais la clé **secret** ou **service_role** dans l'application.

## 2. Compléter la configuration

Ouvrez `app/config.js` et collez les deux valeurs entre les guillemets :

```js
export const SUPABASE_URL = 'https://votre-projet.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_...';
```

Lancez ensuite cette commande dans le dossier du projet. Elle est nécessaire après chaque modification :

```powershell
node tools/version.mjs
```

## 3. Mettre l'application en ligne

La caméra, le micro et le mode hors ligne exigent une adresse en `https://`. GitHub Pages la fournit gratuitement pour un dépôt public.

1. Publiez ce dossier avec GitHub Desktop (**Publish repository**), en décochant **Keep this code private**.
2. Sur github.com, ouvrez le dépôt, puis **Settings > Pages**. Dans **Source**, choisissez **GitHub Actions**.
3. Ouvrez l'onglet **Actions**, puis **Tester et publier**, et lancez **Run workflow**. Quand la coche verte apparaît, l'adresse est affichée : `https://votre-compte.github.io/nom-du-depot/`.

Ensuite, chaque envoi (**Push origin**) lance les tests et met à jour la même adresse. Si un test échoue, la version en ligne ne change pas.

L'adresse est publique, mais elle affiche seulement une application vide : vos cours et vos résultats demandent le compte familial.

## 4. Installer sur chaque téléphone

1. Ouvrez l'adresse dans **Safari** (iPhone) ou **Chrome** (Android).
2. iPhone : **Partager > Sur l'écran d'accueil**. Android : menu **⋮ > Ajouter à l'écran d'accueil** ou **Installer l'application**.
3. Ouvrez l'application **depuis la nouvelle icône**, puis choisissez « Le téléphone du parent » ou « Le téléphone de l'élève ».
4. Ouvrez les réglages et connectez-vous avec le compte familial. Le nuage en haut doit indiquer **Synchronisé**.

Sur iPhone, connectez-vous bien après l'ouverture par l'icône : Safari et l'icône peuvent garder des données séparées.

## 5. Voix anglaise

Si l'application annonce que la voix anglaise est absente :

- iPhone : **Réglages > Accessibilité**, puis la rubrique de lecture du contenu, puis **Voix > Anglais**.
- Android : cherchez « synthèse vocale » dans les paramètres, puis installez les données vocales anglaises.

## À savoir

- **Pause du projet gratuit** : Supabase met un projet gratuit en pause après une semaine sans activité, par exemple pendant les vacances. L'application continue de marcher sur chaque téléphone. Pour relancer le partage, ouvrez Supabase et réactivez le projet.
- **Sauvegarde** : l'offre gratuite ne comprend pas de sauvegarde automatique. Utilisez de temps en temps **Réglages > Sauvegarde** dans la vue Parent.
- **Espace gratuit** : 1 Go de fichiers au total et 50 Mo maximum par PDF dans cette application.
- **Micro** : la reconnaissance vocale (« Parler ») peut envoyer la voix à Google ou à Apple, selon le téléphone. Le bouton « M'enregistrer et me réécouter » garde la voix sur le téléphone.
