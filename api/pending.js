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

    if (req.method === 'POST') {
      // Used by Recurring Bills / SIP Reminders to queue items into Pending Review safely
      const body = req.body || {};
      const incoming = Array.isArray(body.items) ? body.items : (body.item ? [body.item] : []);
      if (incoming.length === 0) {
        return res.status(400).json({ error: 'Provide item or items array' });
      }
      const current = (await dbGetJson(pendingKey)) || [];
      const list = Array.isArray(current) ? current : [];
      const existingIds = new Set(list.map(x => String(x?.id || '')));
      const toAdd = [];
      for (const raw of incoming) {
        if (!raw || !raw.title) continue;
        const amt = Number(raw.amount) || 0;
        if (amt <= 0) continue;
        const id = String(raw.id || `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
        if (existingIds.has(id)) continue;
        existingIds.add(id);
        toAdd.push({
          id,
          title: String(raw.title).trim().slice(0, 80),
          amount: Math.round(amt * 100) / 100,
          category: String(raw.category || 'Other'),
          date: /^\d{4}-\d{2}-\d{2}$/.test(String(raw.date || '')) ? String(raw.date) : new Date().toISOString().slice(0, 10),
          rawText: String(raw.rawText || raw.title).slice(0, 160),
          source: String(raw.source || 'recurring').slice(0, 20),
          createdAt: new Date().toISOString()
        });
      }
      const next = [...toAdd, ...list].slice(0, 200);
      await dbSetJson(pendingKey, next);
      return res.status(201).json({ ok: true, added: toAdd.length, pending: next });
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
