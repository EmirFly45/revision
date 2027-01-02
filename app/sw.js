// Mode hors ligne. VERSION est calculée par « node tools/version.mjs » : ne pas la modifier à la main.
const VERSION = 'a685b82415';
const NUMBER = 63; // numéro lisible, affiché dans les réglages
const SHELL = 'revision-' + VERSION, LIBS = 'revision-bibliotheques-1', VOICES = 'revision-voix';
const FILES = [
  './', 'config.js', 'manifest.webmanifest', 'css/app.css', 'css/lina.css', 'js/app.js',
  'js/core/db.js', 'js/core/quality.js', 'js/core/foxes.js', 'js/core/cats.js', 'js/core/score.js', 'js/core/store.js', 'js/core/supabase.js', 'js/core/sync.js', 'js/core/ui.js', 'js/core/update.js', 'js/core/version.js',
  'js/content/english1.js', 'js/content/lina-fr.js', 'js/content/lina-p5.js', 'js/content/arabe-islam.js', 'js/content/vocab-cours.js', 'js/content/phrases-fr.js',
  'js/content/evaluations-mehdi.js',
  'js/views/evaluations.js', 'js/content/fox-lines.js', 'js/content/cat-lines.js', 'js/content/lessons.js', 'js/content/subjects.js',
  'js/import/ocr.js', 'js/import/pdf.js', 'js/import/photo.js', 'js/import/scan.js', 'js/import/scanner.js',
  'js/learn/animations.js', 'js/learn/exercises.js', 'js/learn/generator.js', 'js/learn/guide.js', 'js/learn/plan.js', 'js/learn/reader.js', 'js/learn/oral.js', 'js/learn/recorded.js', 'js/learn/syllables.js', 'js/learn/spelling.js', 'js/learn/voice.js', 'js/learn/whisper.js', 'js/learn/whisper-worker.js', 'js/learn/english.js', 'js/learn/words.js', 'js/learn/extras.js', 'js/learn/arabic.js', 'js/learn/arabic-play.js', 'js/learn/arabic-voice.js',
  'js/views/days.js', 'js/views/foxes.js', 'js/views/cats.js', 'js/views/import.js', 'js/views/notes.js', 'js/views/parent.js', 'js/views/settings.js', 'js/views/soins.js', 'js/views/student.js', 'js/views/words.js',
  'vendor/fonts/atkinson-hyperlegible-latin-400-normal.woff2', 'vendor/fonts/atkinson-hyperlegible-latin-700-normal.woff2',
  'voix/index.json',
  ...Array.from({ length: 28 }, (_, i) => `sons/ar/${String(i + 1).padStart(2, '0')}.mp3`), // les lettres arabes, vraie voix

  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

// Tous les fichiers d'une version sont installés ensemble : jamais de mélange ancien/nouveau.
self.addEventListener('install', e => e.waitUntil((async () => {
  await (await caches.open(SHELL)).addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('revision-') && k !== SHELL && k !== LIBS && k !== VOICES) await caches.delete(k);
  // Les voix déjà téléchargées restent d'une version à l'autre ; seules celles qui ont changé sont effacées.
  const { packs } = await (await caches.match(new URL('voix/index.json', self.registration.scope).href)).json(), box = await caches.open(VOICES);
  for (const r of await box.keys()) if (!packs.includes(r.url.split('/').pop())) await box.delete(r);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  // Supabase et tout autre site passent directement par le réseau : aucune donnée personnelle n'est mise en cache ici.
  if (e.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length);
  if (/^(auth|rest|storage)\/v1\//.test(path)) return;
  if (path.startsWith('agenda/')) return; // le fichier d'agenda s'ouvre tel quel, toujours à jour, dans le calendrier du téléphone
  e.respondWith((async () => {
    const hit = await caches.match(e.request.mode === 'navigate' ? scope.href : e.request, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    // Les grosses bibliothèques (lecture des PDF et des photos) sont gardées après leur première utilisation.
    if (res.ok && path.startsWith('vendor/')) { const copy = res.clone(); e.waitUntil(caches.open(LIBS).then(c => c.put(e.request, copy))); }
    if (res.ok && /^voix\/.+\.bin$/.test(path)) { const copy = res.clone(); e.waitUntil(caches.open(VOICES).then(c => c.put(e.request, copy))); }
    return res;
  })());
});
