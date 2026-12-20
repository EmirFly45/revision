// À lancer après chaque modification et avant chaque mise en ligne : node tools/version.mjs
// Le numéro dépend du contenu : les téléphones reçoivent la mise à jour seulement si quelque chose a changé.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../app/', import.meta.url);
export function currentVersion() {
  const hash = createHash('sha256');
  const files = readdirSync(root, { recursive: true }).map(f => f.replaceAll('\\', '/'))
    .filter(f => !f.startsWith('vendor') && /\.\w+$/.test(f)).sort();
  for (const f of files) {
    let data = readFileSync(new URL(f, root));
    if (f === 'sw.js') data = data.toString().replace(/const VERSION = '[^']*'/, '');
    hash.update(f).update(data);
  }
  return hash.digest('hex').slice(0, 10);
}
export const writtenVersion = () => /const VERSION = '([^']*)'/.exec(readFileSync(new URL('sw.js', root), 'utf8'))[1];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const v = currentVersion(), sw = new URL('sw.js', root);
  writeFileSync(sw, readFileSync(sw, 'utf8').replace(/const VERSION = '[^']*'/, `const VERSION = '${v}'`));
  console.log('Version', v);
}
