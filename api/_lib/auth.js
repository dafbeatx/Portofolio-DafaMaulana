import crypto from 'node:crypto';

const COOKIE_NAME = 'portfolio_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 jam
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32ToBuffer(base32Input) {
  const cleaned = String(base32Input || '')
    .toUpperCase()
    .replace(/=+$/g, '')
    .replace(/\s+/g, '');

  if (!cleaned) return Buffer.alloc(0);

  let bits = 0;
  let value = 0;
  const bytes = [];

  for (let i = 0; i < cleaned.length; i += 1) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) {
      throw new Error('Format ADMIN_TOTP_SECRET bukan Base32 yang valid.');
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
}

function generateHotp(secretBuf, counter) {
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', secretBuf).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(secretBase32, userCode, windowSteps = 1) {
  const code = String(userCode || '').trim();
  if (!/^\d{6}$/.test(code)) return false;

  const secretBuf = base32ToBuffer(secretBase32);
  if (secretBuf.length === 0) return false;

  const currentStep = Math.floor(Date.now() / 1000 / 30);
  const codeBuf = Buffer.from(code, 'utf8');

  for (let offset = -windowSteps; offset <= windowSteps; offset += 1) {
    const expected = generateHotp(secretBuf, currentStep + offset);
    const expectedBuf = Buffer.from(expected, 'utf8');
    if (crypto.timingSafeEqual(codeBuf, expectedBuf)) {
      return true;
    }
  }
  return false;
}

function getSigningKey() {
  const explicit = process.env.ADMIN_SESSION_SECRET;
  if (explicit && explicit.length >= 16) return explicit;
  const totp = process.env.ADMIN_TOTP_SECRET || '';
  if (!totp) return '';
  return crypto.createHash('sha256').update(`session:${totp}`).digest('hex');
}

export function createSessionToken() {
  const key = getSigningKey();
  if (!key) throw new Error('ADMIN_SESSION_SECRET atau ADMIN_TOTP_SECRET belum diatur.');
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + SESSION_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', key).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      map[k] = decodeURIComponent(v);
    }
  });
  return map;
}

export function verifySessionRequest(req) {
  const key = getSigningKey();
  if (!key) return false;

  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes('.')) return false;

  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', key).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded?.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function buildSessionCookie(req, token, clear = false) {
  const isHttps =
    req.headers['x-forwarded-proto'] === 'https' || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=${clear ? '' : encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    clear ? 'Max-Age=0' : `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

export async function readJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error('Ukuran payload melebihi batas maksimal.');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}
