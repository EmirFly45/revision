// Vérifie que chaque écran s'affiche, pour Mehdi et pour Lina, dans un vrai Chrome au format iPhone.
// node tools/verif/ecrans.mjs [adresse]      (par défaut : le serveur local, http://127.0.0.1:8791/)
// Ouvre l'accueil, les cours, les animaux, les progrès, puis chaque leçon toute faite et chacune de ses étapes.
// Rien n'est envoyé : le profil Chrome est neuf et effacé à la fin, l'élève n'est relié à aucun compte.
// À la fin : la liste des erreurs (vide si tout va bien) et des captures dans tools/verif/captures/.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ENGLISH1 } from '../../app/js/content/english1.js';
import { COURS } from '../../app/js/content/vocab-cours.js';
import { EVAL_LESSONS } from '../../app/js/content/evaluations-mehdi.js';
import { LINA_FR } from '../../app/js/content/lina-fr.js';
import { LINA_P5 } from '../../app/js/content/lina-p5.js';
import { ARABE, ARABE_MEHDI, ISLAM } from '../../app/js/content/arabe-islam.js';
import { fullLesson } from '../../app/js/learn/generator.js';
import { stepsOf } from '../../app/js/learn/plan.js';

const base = (process.argv[2] ?? 'http://127.0.0.1:8791/').replace(/\/?$/, '/');
const only = process.argv[3]; // facultatif : seulement les leçons dont l'id commence ainsi (ex. ar-)
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
const shots = new URL('./captures/', import.meta.url);
mkdirSync(shots, { recursive: true });

const KIDS = {
  mehdi: [...ENGLISH1, ...COURS, ...EVAL_LESSONS, ...ARABE_MEHDI, ...ISLAM],
  lina: [...LINA_FR, ...LINA_P5, ...ARABE, ...ISLAM],
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), 'verif-ecrans-'));
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--headless=new', '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const errors = [];
try {
  let tabs;
  for (let i = 0; i < 50 && !tabs; i++) { await sleep(200); tabs = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).catch(() => null); }
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0; const wait = new Map();
  const send = (method, params = {}) => new Promise(res => { const n = ++id; wait.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
  let where = '';
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result ?? m); wait.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(`${where} : ${m.params.exceptionDetails.exception?.description?.split('\n')[0] ?? m.params.exceptionDetails.text}`);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(`${where} : ${m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 200)}`);
  });
  const run = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const go = async (hash, ms = 900) => { where = hash; await run(`location.hash = ${JSON.stringify(hash)}; 1`); await sleep(ms); };
  const look = async () => run(`(() => { const t = document.querySelector('main')?.innerText ?? ''; return { t: t.slice(0, 300), broken: /n’a pas pu s’afficher/.test(t), empty: t.trim().length < 20 }; })()`);
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); writeFileSync(new URL(name + '.jpg', shots), Buffer.from(r.data, 'base64')); };

  let screens = 0;
  for (const [kid, lessons] of Object.entries(KIDS)) {
    await send('Page.navigate', { url: base }); await sleep(2500);
    await run(`localStorage.setItem('dev:role', '"eleve"'); localStorage.setItem('dev:child', '"${kid}"'); location.hash = '#/'; location.reload(); 1`);
    await sleep(3500);
    for (const p of ['#/', '#/cours', '#/renards', '#/progres']) {
      await go(p, 1500); const v = await look(); screens++;
      if (v?.broken || v?.empty) errors.push(`${kid} ${p} : écran vide ou cassé`);
      await shot(`${kid}${p.replace(/[#/]+/g, '-') || '-accueil'}`);
    }
    for (const raw of lessons.filter(l => !only || l.id.startsWith(only))) {
      const l = fullLesson(raw);
      for (const s of ['', ...stepsOf(l).map(s => '/' + s.id)]) {
        await go(`#/lecon/${l.id}${s}`); const v = await look(); screens++;
        if (v?.broken || v?.empty) errors.push(`${kid} ${l.id}${s} : écran vide ou cassé`);
      }
    }
  }
  console.log(`${screens} écrans ouverts sur ${base}`);
  ws.close();
} finally {
  chrome.kill(); await sleep(800);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome tient encore un fichier : le système le nettoiera */ }
}
console.log('erreurs:', JSON.stringify([...new Set(errors)], null, 1));
process.exitCode = errors.length ? 1 : 0;
