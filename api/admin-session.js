import { buildSessionCookie, verifySessionRequest } from './_lib/auth.js';

export default function handler(req, res) {
  if (req.method === 'GET') {
    const authenticated = verifySessionRequest(req);
    res.status(200).json({ authenticated });
    return;
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', buildSessionCookie(req, '', true));
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
