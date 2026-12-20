// Serveur local d'essai : il sert l'application ET imite les quelques fonctions de Supabase utilisées.
// node tests/serveur.mjs  ->  http://localhost:8787 (téléphone A) et http://127.0.0.1:8787 (téléphone B)
// Ces deux adresses ont des stockages séparés dans un navigateur, comme deux vrais téléphones.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const APP = fileURLToPath(new URL('../app/', import.meta.url));
export const TEST_ACCOUNT = { email: 'famille@exemple.test', password: 'essai-local' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.gz': 'application/octet-stream' };
const body = req => new Promise((ok, ko) => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => ok(Buffer.concat(c))); req.on('error', ko); });

export function createServer() {
  const rows = new Map(), files = new Map(), tokens = new Set(), refresh = new Set();
  let clock = Date.now(), n = 0;
  const state = { rows, files, down: false };
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x'), send = (code, data, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }); res.end(type === 'application/json' ? JSON.stringify(data) : data); };
    try {
      if (req.method === 'OPTIONS') return send(204, '');
      const api = /^\/(auth|rest|storage)\/v1\//.test(url.pathname);
      if (api && state.down) return req.socket.destroy();
      if (url.pathname === '/auth/v1/token') {
        const b = JSON.parse(await body(req)), g = url.searchParams.get('grant_type');
        const ok = g === 'password' ? b.email === TEST_ACCOUNT.email && b.password === TEST_ACCOUNT.password : refresh.delete(b.refresh_token);
        if (!ok) return send(400, { error_code: 'invalid_credentials' });
        const t = `a${++n}`, r = `r${n}`; tokens.add(t); refresh.add(r);
        return send(200, { access_token: t, refresh_token: r, expires_in: 3600, user: { id: 'u1', email: TEST_ACCOUNT.email } });
      }
      if (api) {
        if (!tokens.has((req.headers.authorization ?? '').replace('Bearer ', ''))) return send(401, { message: 'JWT' });
        if (url.pathname === '/rest/v1/records' && req.method === 'POST') {
          for (const r of JSON.parse(await body(req))) {
            const old = rows.get(r.id);
            if (old && r.updated_at <= old.updated_at) continue; // même règle que records_guard dans schema.sql
            clock = Math.max(clock + 1, Date.now());
            rows.set(r.id, { ...r, synced_at: new Date(clock).toISOString() });
          }
          return send(201, null);
        }
        if (url.pathname === '/rest/v1/records') {
          const q = url.searchParams, since = q.get('synced_at')?.replace('gte.', ''), off = +q.get('offset');
          const all = [...rows.values()].filter(r => !since || Date.parse(r.synced_at) >= Date.parse(since)).sort((a, b) => a.synced_at < b.synced_at ? -1 : a.synced_at > b.synced_at ? 1 : a.id < b.id ? -1 : 1);
          return send(200, all.slice(off, off + +q.get('limit')));
        }
        const m = /^\/storage\/v1\/object\/(?:authenticated\/)?cours\/(.+)$/.exec(url.pathname);
        if (m && req.method === 'POST') { files.set(m[1], await body(req)); return send(200, {}); }
        if (m) return files.has(m[1]) ? send(200, files.get(m[1]), 'application/pdf') : send(400, { error: 'not_found' });
        return send(404, {});
      }
      const p = normalize(decodeURIComponent(url.pathname)).replace(/^[\\/]+/, '') || 'index.html';
      if (p.startsWith('..')) return send(403, {});
      if (p.startsWith('essai')) return send(200, await readFile(fileURLToPath(new URL('./fixtures/', import.meta.url)) + p.slice(6)), 'application/octet-stream'); // documents d'essai
      send(200, await readFile(APP + p), TYPES[extname(p)] ?? 'application/octet-stream');
    } catch (e) { send(e.code === 'ENOENT' || e.code === 'EISDIR' ? 404 : 500, { error: e.code ?? String(e) }); }
  });
  return { server, state };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { server } = createServer();
  server.listen(8787, '127.0.0.1', () => console.log('Téléphone A : http://localhost:8787\nTéléphone B : http://127.0.0.1:8787'));
}
