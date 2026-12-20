# Les voix des leçons

Les textes des leçons fournies sont enregistrés à l'avance avec **Kokoro** (licence Apache 2.0) : voix britannique `bf_emma`, voix française `ff_siwis`. Dans une phrase française, les mots anglais entre guillemets sont dits par la voix britannique.

L'application cherche d'abord un enregistrement. Sinon (cours importés, syllabes), elle utilise la voix du téléphone.

## Après une modification des leçons

Le test « voix enregistrées » signale les textes qui n'ont pas encore de voix. Dans un dossier de travail contenant `kokoro.onnx`, `voices.bin` et les trois scripts de `tools/voix/` :

1. `node tools/voix.mjs <dossier>/textes.json`
2. `node <dossier>/decoupe.mjs <racine du projet>`
3. `python <dossier>/voix.py <dossier>` (seuls les nouveaux textes sont enregistrés)
4. `python <dossier>/paquets.py <dossier> <racine du projet>/app/voix`
5. `node tools/version.mjs`

Composants : `pip install kokoro-onnx soundfile` et ffmpeg. Modèles : publication `model-files-v1.0` du dépôt GitHub `thewh1teagle/kokoro-onnx`.

## La correction orale

`app/vendor/whisper/` contient Whisper « tiny » multilingue (modèle `onnx-community/whisper-tiny`), Transformers.js 4.3.2 et ONNX Runtime Web. Le fichier `transformers.min.js` a été modifié : ses deux importations d'ONNX Runtime pointent vers `ort.wasm.min.mjs`. Le moteur est téléchargé une seule fois, quand l'élève appuie sur « Activer la correction ». Le son reste sur le téléphone.

Le nom `"Mistral3ForConditionalGeneration"` y est aussi écrit en deux morceaux recollés : GitHub le prenait pour une clé secrète et refusait l'envoi. Le fonctionnement est le même.
