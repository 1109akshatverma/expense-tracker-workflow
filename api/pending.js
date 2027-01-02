import { dbGetJson, dbSetJson, parseSessionCookie } from './_lib/store.js';

export default async function handler(req, res) {
  const username = parseSessionCookie(req);
  if (!username) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
  }

  const pendingKey = `wf:pending:${username}`;

  try {
    if (req.method === 'GET') {
      const items = (await dbGetJson(pendingKey)) || [];
      return res.status(200).json({
        pending: Array.isArray(items) ? items : []
      });
    }

    if (req.method === 'DELETE') {
      const id = String(req.query.id || (req.body && req.body.id) || '').trim();
      const all = req.query.all === '1' || Boolean(req.body && req.body.all);
      const current = (await dbGetJson(pendingKey)) || [];
      const list = Array.isArray(current) ? current : [];

      if (all) {
        await dbSetJson(pendingKey, []);
        return res.status(200).json({ ok: true, pending: [] });
      }
      if (!id) {
        return res.status(400).json({ error: 'Provide id or all=1' });
      }
      const next = list.filter(x => x && x.id !== id);
      await dbSetJson(pendingKey, next);
      return res.status(200).json({ ok: true, pending: next });
    }

    if (req.method === 'PATCH') {
      // Allow approving/removing a list of IDs cleanly in one request
      const body = req.body || {};
      const ids = Array.isArray(body.removeIds) ? new Set(body.removeIds.map(String)) : null;
      if (!ids) {
        return res.status(400).json({ error: 'Provide removeIds array' });
      }
      const current = (await dbGetJson(pendingKey)) || [];
      const next = (Array.isArray(current) ? current : []).filter(x => x && !ids.has(String(x.id)));
      await dbSetJson(pendingKey, next);
      return res.status(200).json({ ok: true, pending: next });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Pending queue error' });
  }
}
