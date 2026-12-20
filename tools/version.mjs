// À lancer après chaque modification et avant chaque mise en ligne : node tools/version.mjs
// Le numéro dépend du contenu : les téléphones reçoivent la mise à jour seulement si quelque chose a changé.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = new URL('../app/', import.meta.url);
export function currentVersion() {
  const hash = createHash('sha256');
  const files = readdirSync(root, { recursive: true }).map(f => f.replaceAll('\\', '/'))
    .filter(f => !f.startsWith('vendor') && f !== 'js/core/version.js' && /\.\w+$/.test(f)).sort();
  for (const f of files) {
    let data = readFileSync(new URL(f, root));
    if (f === 'sw.js') data = data.toString().replace(/const VERSION = '[^']*'/, '').replace(/const NUMBER = \d+/, '');
    hash.update(f).update(data);
  }
  return hash.digest('hex').slice(0, 10);
}
const read = s => ({ code: /const VERSION = '([^']*)'/.exec(s)[1], number: +(/const NUMBER = (\d+)/.exec(s)?.[1] ?? 9) }); // 9 versions avant la numérotation
export const writtenVersion = () => read(readFileSync(new URL('sw.js', root), 'utf8')).code;
export const writtenNumbers = () => [read(readFileSync(new URL('sw.js', root), 'utf8')).number, +/NUMBER = (\d+)/.exec(readFileSync(new URL('js/core/version.js', root), 'utf8'))[1]];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const v = currentVersion(), sw = new URL('sw.js', root);
  // Le numéro avance d'un cran par rapport à la dernière version enregistrée dans git.
  const last = read(execFileSync('git', ['show', 'HEAD:app/sw.js'], { cwd: root, encoding: 'utf8' })), n = last.code === v ? last.number : last.number + 1;
  writeFileSync(sw, readFileSync(sw, 'utf8').replace(/const VERSION = '[^']*'/, `const VERSION = '${v}'`).replace(/const NUMBER = \d+/, `const NUMBER = ${n}`));
  writeFileSync(new URL('js/core/version.js', root), `// Écrit par « node tools/version.mjs » : ne pas modifier à la main.\nexport const NUMBER = ${n};\n`);
  console.log('Version', n, v);
}
