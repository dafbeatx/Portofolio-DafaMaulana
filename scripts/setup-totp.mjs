import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function toBase32(buf) {
  let bits = 0;
  let value = 0;
  let out = '';
  for (let i = 0; i < buf.length; i += 1) {
    value = (value << 8) | buf[i];
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += ALPHABET[(value << (5 - bits)) & 31];
  }
  return out;
}

const totpSecret = toBase32(crypto.randomBytes(20));
const sessionSecret = crypto.randomBytes(32).toString('hex');
const issuer = encodeURIComponent('Portofolio Dafa Maulana');
const account = encodeURIComponent('admin');
const otpauthUrl = `otpauth://totp/${issuer}:${account}?secret=${totpSecret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;

console.log('\n=== SETUP GOOGLE AUTHENTICATOR ===');
console.log('1. Buka aplikasi Google Authenticator di HP Anda');
console.log('2. Pilih (+) -> "Masukkan kunci penyiapan" (Enter a setup key)');
console.log('3. Nama akun : Portofolio Dafa Maulana');
console.log(`4. Kunci anda: ${totpSecret}`);
console.log('5. Jenis kunci: Berbasis waktu (Time based)\n');
console.log('=== ENVIRONMENT VARIABLES UNTUK VERCEL / .env.local ===');
console.log(`ADMIN_TOTP_SECRET=${totpSecret}`);
console.log(`ADMIN_SESSION_SECRET=${sessionSecret}`);
console.log(`GITHUB_TOKEN=isi_token_github_anda_disini`);
console.log(`\nURI otpauth (opsional untuk generator QR offline):\n${otpauthUrl}\n`);
