import {
  dbDelete,
  dbGetJson,
  dbSetJson,
  generateApiToken,
  hashApiToken,
  parseSessionCookie
} from './_lib/store.js';

export default async function handler(req, res) {
  const username = parseSessionCookie(req);
  if (!username) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
  }

  const userTokenKey = `wf:user-token:${username}`;

  try {
    if (req.method === 'GET') {
      const meta = await dbGetJson(userTokenKey);
      if (!meta || !meta.hash) {
        return res.status(200).json({ hasToken: false });
      }
      return res.status(200).json({
        hasToken: true,
        hint: meta.hint || 'wf_••••',
        createdAt: meta.createdAt || null,
        lastUsedAt: meta.lastUsedAt || null
      });
    }

    if (req.method === 'POST') {
      // Revoke old token if regenerating
      const oldMeta = await dbGetJson(userTokenKey);
      if (oldMeta && oldMeta.hash) {
        await dbDelete(`wf:token:${oldMeta.hash}`);
      }

      const rawToken = generateApiToken();
      const hash = hashApiToken(rawToken);
      const createdAt = new Date().toISOString();
      const hint = `${rawToken.slice(0, 7)}••••${rawToken.slice(-4)}`;

      await dbSetJson(`wf:token:${hash}`, { username, createdAt });
      await dbSetJson(userTokenKey, { hash, hint, createdAt, lastUsedAt: null });

      return res.status(201).json({
        ok: true,
        token: rawToken,
        hint,
        createdAt
      });
    }

    if (req.method === 'DELETE') {
      const oldMeta = await dbGetJson(userTokenKey);
      if (oldMeta && oldMeta.hash) {
        await dbDelete(`wf:token:${oldMeta.hash}`);
      }
      await dbDelete(userTokenKey);
      return res.status(200).json({ ok: true, hasToken: false });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Token error' });
  }
}
