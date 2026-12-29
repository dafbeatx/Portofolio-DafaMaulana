import { useState } from 'react';

export default function AdminLogin({ onLoginSuccess }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = code.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setError('Masukkan tepat 6 digit angka dari Google Authenticator.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Kode Google Authenticator tidak valid.');
      }

      onLoginSuccess({ mode: 'totp', label: 'Google Authenticator' });
    } catch (err) {
      setError(err.message || 'Gagal memverifikasi kode.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-20 bg-stone-50 dark:bg-transparent min-h-[80vh] flex items-center justify-center px-4 transition-colors duration-500">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-white/95 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Verifikasi 2 Langkah
          </p>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-white">
            Login Admin Portofolio
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Buka aplikasi <strong>Google Authenticator</strong> di HP Anda lalu masukkan 6 digit kode yang sedang aktif.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="admin-totp-code"
              className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5"
            >
              Kode 6 Digit Google Authenticator
            </label>
            <input
              id="admin-totp-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              required
              className="w-full min-h-12 px-4 py-2.5 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-center text-xl font-bold tracking-[0.35em] tabular-nums"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg text-sm bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full min-h-12 px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
          >
            {loading ? 'Memverifikasi...' : 'Masuk ke Admin'}
          </button>
        </form>

        {import.meta.env.DEV && (
          <div className="pt-4 border-t border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={() => onLoginSuccess({ mode: 'dev', label: 'Dev Lokal (localhost)' })}
              className="w-full min-h-11 px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              Masuk Mode Dev Lokal (khusus localhost)
            </button>
          </div>
        )}

        <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
          Sesi aktif selama 12 jam lewat cookie terenkripsi di Vercel API (0% Supabase).
        </p>
      </div>
    </div>
  );
}
