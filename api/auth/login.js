import { dbGetJson, verifyPassword, setSessionCookie, normalizeUsername, defaultUserData } from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { username, password } = req.body || {};
    const cleanUser = normalizeUsername(username);
    const cleanPass = String(password || '');

    if (!cleanUser || !cleanPass) {
      return res.status(400).json({ error: 'Enter both username and password.' });
    }

    const userRecord = await dbGetJson(`wf:user:${cleanUser}`);
    if (!userRecord || !verifyPassword(cleanPass, userRecord.passwordHash)) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const data = (await dbGetJson(`wf:data:${cleanUser}`)) || defaultUserData();
    setSessionCookie(res, cleanUser);

    return res.status(200).json({
      user: { name: userRecord.name, username: userRecord.username },
      data
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Login failed' });
  }
}
