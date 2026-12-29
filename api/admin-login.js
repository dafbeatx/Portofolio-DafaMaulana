import {
  buildSessionCookie,
  createSessionToken,
  readJsonBody,
  verifyTotpCode,
} from './_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const secret = process.env.ADMIN_TOTP_SECRET;
  if (!secret) {
    res.status(500).json({
      error: 'ADMIN_TOTP_SECRET belum diatur di Environment Variables Vercel.',
    });
    return;
  }

  try {
    const body = await readJsonBody(req, 16 * 1024);
    const valid = verifyTotpCode(secret, body?.code, 1);

    if (!valid) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      res.status(401).json({
        error: 'Kode 6 digit Google Authenticator salah atau sudah kedaluwarsa.',
      });
      return;
    }

    const token = createSessionToken();
    res.setHeader('Set-Cookie', buildSessionCookie(req, token, false));
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Permintaan login tidak valid.' });
  }
}
