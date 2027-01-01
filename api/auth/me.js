import { dbGetJson, parseSessionCookie, defaultUserData } from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const username = parseSessionCookie(req);
    if (!username) {
      return res.status(200).json({ authenticated: false });
    }

    const userRecord = await dbGetJson(`wf:user:${username}`);
    if (!userRecord) {
      return res.status(200).json({ authenticated: false });
    }

    const data = (await dbGetJson(`wf:data:${username}`)) || defaultUserData();
    return res.status(200).json({
      authenticated: true,
      user: { name: userRecord.name, username: userRecord.username },
      data
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Session check failed' });
  }
}
