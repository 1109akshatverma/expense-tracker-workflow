import { dbGetJson, dbSetJson, hashPassword, setSessionCookie, normalizeUsername, defaultUserData } from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { name, username, password } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanUser = normalizeUsername(username);
    const cleanPass = String(password || '');

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!cleanUser || cleanUser.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 letters/numbers.' });
    }
    if (cleanPass.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const userKey = `wf:user:${cleanUser}`;
    const existing = await dbGetJson(userKey);
    if (existing) {
      return res.status(409).json({ error: 'Username already exists. Please sign in.' });
    }

    const userRecord = {
      name: cleanName,
      username: cleanUser,
      passwordHash: hashPassword(cleanPass),
      createdAt: new Date().toISOString()
    };
    const initialData = defaultUserData();

    await dbSetJson(userKey, userRecord);
    await dbSetJson(`wf:data:${cleanUser}`, initialData);

    setSessionCookie(res, cleanUser);
    return res.status(201).json({
      user: { name: userRecord.name, username: userRecord.username },
      data: initialData
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Registration failed' });
  }
}
