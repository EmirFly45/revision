// Client Supabase minimal : connexion, table « records », stockage « cours ».
export class AuthError extends Error {}

export function createApi({ url, key, loadSession, saveSession, fetch = globalThis.fetch.bind(globalThis) }) {
  url = url.replace(/\/+$/, '');
  let refreshing = null;

  async function token(grant, body) {
    const r = await fetch(`${url}/auth/v1/token?grant_type=${grant}`, {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    if (!r.ok) {
      if (r.status === 400 || r.status === 401 || r.status === 403) throw new AuthError('Connexion refusée');
      throw new Error(`Serveur indisponible (${r.status})`);
    }
    const j = await r.json();
    const s = { access: j.access_token, refresh: j.refresh_token, expires: Date.now() + j.expires_in * 1000, uid: j.user.id, email: j.user.email };
    await saveSession(s);
    return s;
  }

  async function session() {
    const s = await loadSession();
    if (!s) throw new AuthError('Non connecté');
    if (s.expires - Date.now() > 60_000) return s;
    refreshing ??= token('refresh_token', { refresh_token: s.refresh }).finally(() => { refreshing = null; });
    return refreshing;
  }

  async function call(path, opt = {}) {
    const s = await session();
    const r = await fetch(url + path, { ...opt, headers: { apikey: key, Authorization: `Bearer ${s.access}`, ...opt.headers } });
    if (r.status === 401) throw new AuthError('Session expirée');
    if (!r.ok) throw Object.assign(new Error(`Erreur du serveur (${r.status}) : ${(await r.text()).slice(0, 200)}`), { status: r.status });
    return r;
  }

  return {
    signIn: (email, password) => token('password', { email, password }),
    session,
    async push(rows) {
      const { uid } = await session();
      await call('/rest/v1/records?on_conflict=user_id,id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(rows.map(r => ({ user_id: uid, ...r }))),
      });
    },
    async pull(since, offset, limit) {
      const q = new URLSearchParams({ select: 'id,kind,data,updated_at,deleted,synced_at', order: 'synced_at.asc,id.asc', limit, offset });
      if (since) q.set('synced_at', `gte.${since}`);
      return (await call(`/rest/v1/records?${q}`)).json();
    },
    async upload(id, blob) {
      const { uid } = await session();
      await call(`/storage/v1/object/cours/${uid}/${id}.pdf`, { method: 'POST', headers: { 'Content-Type': 'application/pdf', 'x-upsert': 'true' }, body: blob });
    },
    async download(id) {
      const { uid } = await session();
      return (await call(`/storage/v1/object/authenticated/cours/${uid}/${id}.pdf`)).blob();
    },
  };
}
