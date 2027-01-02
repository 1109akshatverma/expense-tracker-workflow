import { dbGetJson, dbSetJson, parseSessionCookie, defaultUserData } from './_lib/store.js';

export default async function handler(req, res) {
  const username = parseSessionCookie(req);
  if (!username) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
  }

  const dataKey = `wf:data:${username}`;

  try {
    if (req.method === 'GET') {
      const data = (await dbGetJson(dataKey)) || defaultUserData();
      return res.status(200).json({ data });
    }

    if (req.method === 'PUT') {
      const body = req.body || {};
      const cleanData = {
        darkMode: Boolean(body.darkMode),
        monthlyBudget: Number(body.monthlyBudget) || 40000,
        holdings: Array.isArray(body.holdings) ? body.holdings : [],
        expenses: Array.isArray(body.expenses) ? body.expenses : [],
        incomes: Array.isArray(body.incomes) ? body.incomes : [],
        recurringItems: Array.isArray(body.recurringItems) ? body.recurringItems : [],
        netWorthHistory: Array.isArray(body.netWorthHistory) ? body.netWorthHistory : [],
        updatedAt: new Date().toISOString()
      };
      await dbSetJson(dataKey, cleanData);
      return res.status(200).json({ ok: true, updatedAt: cleanData.updatedAt });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Storage error' });
  }
}
