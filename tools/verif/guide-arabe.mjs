// Fait un guide en images d'une leçon d'arabe, étape par étape, pour Lina (ar-1) et Mehdi (ar-1a).
// node tools/verif/guide-arabe.mjs [adresse]   → guide-arabe.html à la racine du projet (images incluses).
// Comme ecrans.mjs : Chrome sans tête, profil neuf effacé à la fin, rien n'est envoyé.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const base = (process.argv[2] ?? 'http://127.0.0.1:8791/').replace(/\/?$/, '/');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Ce que l'enfant fait à chaque étape, et le geste simulé pour la capture.
const hideToast = `document.getElementById('toast') && (document.getElementById('toast').hidden = true);`;
const click = t => `void [...document.querySelectorAll('button')].find(b => b.textContent.includes(${JSON.stringify(t)}))?.click();`;
const trace = `(async () => {
  const [guide, ink] = document.querySelectorAll('.trace canvas');
  const r = ink.getBoundingClientRect(), n = guide.width, d = guide.getContext('2d').getImageData(0, 0, n, n).data;
  const ev = (type, fx, fy) => ink.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: r.left + fx * r.width, clientY: r.top + fy * r.height }));
  for (let y = 0; y < n; y += 8) for (let x = 0; x < n; x += 8) { const i = (y * n + x) * 4; if (d[i + 3] > 0 && d[i] > 200) { ev('pointerdown', x / n, y / n); ev('pointerup', x / n, y / n); } }
  ${click('J’ai fini')}
  await new Promise(r => setTimeout(r, 300));
  document.querySelector('.feedback')?.scrollIntoView({ block: 'center' }); 1 })()`;

const STEPS = kid => [
  { hash: '', title: 'Ouvrir la leçon', text: 'Dans « Cours », choisir Arabe puis la leçon. La page montre les étapes dans l’ordre : toucher la première, « Je découvre les lettres ».' },
  { hash: '/fiche', title: '1. Je découvre les lettres', text: 'La fiche est rangée en parties. Toucher un titre pour l’ouvrir.' },
  { stay: true, title: '1. Écouter chaque lettre', text: 'Chaque lettre a son nom écrit en lettres françaises et un haut-parleur : toucher le haut-parleur, écouter, répéter à voix haute. Ensuite, « Continuer vers l’étape suivante ».', after: `(() => { [...document.querySelectorAll('summary, button')].find(b => b.textContent.includes('Écoute chaque lettre'))?.click(); setTimeout(() => [...document.querySelectorAll('summary, button')].find(b => b.textContent.includes('Écoute chaque lettre'))?.scrollIntoView({ block: 'start' }), 100); return 1; })()` },
  { hash: '/questions', title: '2. Je reconnais les lettres', text: 'Répondre aux questions en touchant la bonne réponse. On peut toucher « Écouter la question » ou « Lentement ». Une erreur n’est jamais punie : l’explication s’affiche et la question revient plus tard autrement.', fresh: true },
  { stay: true, title: '2. Après une réponse', text: 'Le compagnon dit si c’est juste et explique pourquoi. Toucher « Continuer » pour la question suivante.', after: `(async () => { [...document.querySelectorAll('.choices .btn, .choice-row > .btn')][0]?.click(); await new Promise(r => setTimeout(r, 500)); document.querySelector('.feedback')?.scrollIntoView({ block: 'center' }); return 1; })()` },
  { hash: '/ecrire', title: '3. Je trace les lettres', text: 'Toucher le haut-parleur pour entendre la lettre. Puis repasser avec le doigt sur la lettre grise, en commençant par le haut et sans oublier les points. « Effacer » pour recommencer.', after: `(async () => { ${click('Lettre suivante')} await new Promise(r => setTimeout(r, 300)); return 1; })()` },
  { stay: true, title: '3. Toucher « J’ai fini »', text: 'L’application regarde si le trait suit bien la lettre : « Bravo », ou un conseil gentil pour continuer.', after: trace },
  { stay: true, title: '3. Les formes de la lettre', text: 'En dessous : la lettre seule, au début, au milieu et à la fin d’un mot. Toucher une forme pour l’entendre. Puis « Lettre suivante », jusqu’à la dernière lettre.', after: `(() => { document.querySelector('.ar-forms')?.scrollIntoView({ block: 'start' }); return 1; })()` },
  { hash: '/atelier', title: '4. Je fabrique des syllabes (facultatif)', text: `Toucher une lettre : on entend son nom et elle va dans une case. Choisir sa voyelle : a, i ou ou. Puis « Lire le mot » ou « Syllabe par syllabe ». « Au hasard » propose un mot, « Effacer » vide les cases.${kid === 'mehdi' ? ' Mehdi a 2 cases et 4 lettres au plus.' : ' Lina a 3 cases.'}`, after: `(async () => { const t = [...document.querySelectorAll('.tile')]; t[1]?.click(); t[2]?.click(); const s = document.querySelectorAll('.slot'); s[1]?.querySelectorAll('.vw')[1]?.click(); await new Promise(r => setTimeout(r, 200)); document.querySelector('.palette')?.scrollIntoView({ block: 'start' }); return 1; })()` },
  { hash: '/oral', title: '5. Je m’entraîne à parler (facultatif)', text: 'Toucher « Écouter la lettre », puis le micro, et dire la lettre. L’application dit si elle a reconnu le son. C’est un entraînement : on peut passer.' },
];

const profile = mkdtempSync(join(tmpdir(), 'guide-arabe-'));
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--headless=new', '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const out = {};
try {
  let tabs;
  for (let i = 0; i < 50 && !tabs; i++) { await sleep(200); tabs = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).catch(() => null); }
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0; const wait = new Map();
  const send = (method, params = {}) => new Promise(res => { const n = ++id; wait.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result ?? m); wait.delete(m.id); } });
  const run = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1.5, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  for (const [kid, lesson] of [['lina', 'ar-1'], ['mehdi', 'ar-1a']]) {
    await send('Page.navigate', { url: base }); await sleep(2500);
    await run(`localStorage.setItem('dev:role', '"eleve"'); localStorage.setItem('dev:child', '"${kid}"'); location.reload(); 1`);
    await sleep(3500);
    out[kid] = [];
    for (const s of STEPS(kid)) {
      if (!s.stay) {
        await run(`location.hash = '#/'; 1`); await sleep(300);
        await run(`location.hash = '#/lecon/${lesson}${s.hash}'; 1`); await sleep(1500);
        if (s.fresh) { await run(`(() => { ${click('Commencer une nouvelle')} return 1; })()`); await sleep(800); }
      }
      if (s.after) { await run(s.after); await sleep(700); }
      await run(`${hideToast} 1`); await sleep(200);
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 72 });
      out[kid].push({ ...s, img: r.data });
    }
  }
  ws.close();
} finally {
  chrome.kill(); await sleep(800);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* le système le nettoiera */ }
}

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const part = (kid, name, intro) => `<h2>${name}</h2><p class="intro">${intro}</p>` + out[kid].map(s => `<section><img src="data:image/jpeg;base64,${s.img}" alt=""><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></section>`).join('');
writeFileSync(new URL('../../guide-arabe.html', import.meta.url), `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guide : une leçon d’arabe</title>
<style>body{font:17px/1.5 system-ui,sans-serif;margin:0 auto;max-width:760px;padding:16px;color:#14263a;background:#eef3f7}h1{font-size:1.5rem}h2{margin-top:2rem;border-bottom:3px solid #2b6cb0}.intro{background:#fff;border-radius:12px;padding:10px 14px}section{display:grid;grid-template-columns:minmax(0,260px) 1fr;gap:16px;align-items:start;background:#fff;border-radius:14px;padding:12px;margin:12px 0}section img{width:100%;border-radius:10px;border:1px solid #c3d0dc}h3{margin:.2rem 0}@media(max-width:560px){section{grid-template-columns:1fr}section img{max-width:300px;justify-self:center}}</style>
<h1>Une leçon d’arabe, étape par étape</h1>
<p class="intro">L’ordre est toujours le même : <b>découvrir</b> les lettres, les <b>reconnaître</b>, les <b>tracer</b>, puis, si l’enfant en a envie, <b>fabriquer des syllabes</b> et <b>les dire</b>. Pas de minuterie, pas de note : on peut revenir en arrière avec la flèche en haut à gauche, et reprendre plus tard là où on s’était arrêté.</p>
${part('lina', 'Lina — leçon 1 (7 lettres)', 'Lina voit 7 lettres par leçon et a plus de questions.')}
${part('mehdi', 'Mehdi — leçon 1a (4 lettres)', 'Mehdi voit au plus 4 lettres à la fois, avec des questions courtes et 3 choix au plus. Il peut refaire une étape autant de fois qu’il veut.')}
</html>`);
console.log('guide-arabe.html écrit :', Object.entries(out).map(([k, v]) => `${k} ${v.length} images`).join(', '));
