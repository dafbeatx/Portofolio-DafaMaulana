import { useState } from 'react';
import { useEducation } from '../context/EducationContext';
import { serializeEducationModule } from '../utils/educationSerializer';
import { normalizeImageUrl, slugify } from '../utils/projectsSerializer';

const PENDING_EDU_LOGOS_KEY = 'portfolio_pending_edu_logos_v1';

function loadPendingLogos() {
  try {
    const raw = localStorage.getItem(PENDING_EDU_LOGOS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function compressLogo(file, maxSize = 512, quality = 0.86) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.max(img.width, img.height) > maxSize
        ? maxSize / Math.max(img.width, img.height)
        : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Gagal memproses logo di browser.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      let dataUrl = canvas.toDataURL('image/webp', quality);
      let ext = 'webp';
      if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = canvas.toDataURL('image/png');
        ext = 'png';
      }
      const base64 = dataUrl.split(',')[1] || '';
      resolve({ dataUrl, base64, ext });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('File logo tidak dapat dibaca.'));
    };
    img.src = objectUrl;
  });
}

const emptyEduForm = {
  id: null,
  institution: '',
  degree: '',
  period: '',
  logo: '',
  description: '',
};

export default function AdminEducationSection({ auth, isDevServer, onSessionExpired }) {
  const {
    educationList,
    hasLocalEduOverride,
    addEducation,
    updateEducation,
    deleteEducation,
    resetEducationToRepo,
    markEducationSynced,
  } = useEducation();

  const [form, setForm] = useState(emptyEduForm);
  const [pendingLogos, setPendingLogos] = useState(loadPendingLogos);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const savePendingLogos = (nextMap) => {
    setPendingLogos(nextMap);
    try {
      localStorage.setItem(PENDING_EDU_LOGOS_KEY, JSON.stringify(nextMap));
    } catch {
      // Ignore quota errors
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setStatusMsg({ type: 'error', text: 'Ukuran file logo maksimal 10 MB.' });
      return;
    }

    try {
      const { dataUrl, base64, ext } = await compressLogo(file);
      const base =
        slugify(form.institution || file.name.replace(/\.[^.]+$/, '')) ||
        `institusi-${Date.now()}`;
      const safeFileName = `edu-${base}.${ext}`;
      const targetPath = `Picture/${safeFileName}`;

      savePendingLogos({
        ...pendingLogos,
        [targetPath]: { fileName: safeFileName, base64, dataUrl },
      });

      const approxKb = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));
      setForm((prev) => ({ ...prev, logo: dataUrl }));
      setStatusMsg({
        type: 'info',
        text: `Logo dikompresi ke ${ext.toUpperCase()} (~${approxKb} KB) dan siap disimpan sebagai ${targetPath}.`,
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  };

  const prepareRepoEducationAndImages = (list) => {
    const imagesToUpload = [];
    const repoReadyList = list.map((item) => {
      if (typeof item.logo === 'string' && item.logo.startsWith('data:')) {
        const matched = Object.entries(pendingLogos).find(
          ([, info]) => info.dataUrl === item.logo
        );
        if (matched) {
          const [repoPath, info] = matched;
          imagesToUpload.push({ repoPath, fileName: info.fileName, base64: info.base64 });
          return { ...item, logo: repoPath };
        }
      }
      return item;
    });
    return { repoReadyList, imagesToUpload };
  };

  const persistEducation = async (nextList, commitMessage) => {
    setIsSaving(true);
    try {
      const { repoReadyList, imagesToUpload } = prepareRepoEducationAndImages(nextList);
      const code = serializeEducationModule(repoReadyList);
      const endpoint =
        auth.mode === 'dev' && isDevServer ? '/__admin/save-projects' : '/api/admin-save';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          target: 'education',
          code,
          images: imagesToUpload,
          commitMessage,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) onSessionExpired?.();
        throw new Error(data.error || 'Gagal menyimpan data pendidikan.');
      }

      savePendingLogos({});
      markEducationSynced(repoReadyList);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const institution = form.institution.trim();
    const degree = form.degree.trim();
    if (!institution || !degree) {
      setStatusMsg({
        type: 'error',
        text: 'Nama sekolah/kampus dan jenjang/jurusan wajib diisi.',
      });
      return;
    }

    const nextId =
      form.id ??
      educationList.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;

    const cleanLogo = form.logo.trim()
      ? form.logo.trim().startsWith('data:')
        ? form.logo.trim()
        : normalizeImageUrl(form.logo)
      : null;

    const payload = {
      id: nextId,
      institution,
      degree,
      period: form.period.trim(),
      logo: cleanLogo,
      description: form.description.trim(),
    };

    try {
      let nextList;
      if (form.id) {
        updateEducation(form.id, payload);
        nextList = educationList.map((item) =>
          item.id === form.id ? { ...item, ...payload } : item
        );
      } else {
        addEducation(payload);
        nextList = [payload, ...educationList];
      }

      await persistEducation(
        nextList,
        `${form.id ? 'admin: ubah' : 'admin: tambah'} pendidikan ${payload.institution}`
      );

      setStatusMsg({
        type: 'success',
        text:
          auth.mode === 'totp'
            ? `"${payload.institution}" otomatis disimpan dan di-commit ke GitHub.`
            : `"${payload.institution}" otomatis disimpan ke src/data/education.js.`,
      });
      setForm(emptyEduForm);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (id) => {
    const target = educationList.find((item) => item.id === id);
    const nextList = educationList.filter((item) => item.id !== id);
    deleteEducation(id);
    setConfirmDeleteId(null);
    if (form.id === id) setForm(emptyEduForm);

    try {
      await persistEducation(
        nextList,
        `admin: hapus pendidikan ${target?.institution || id}`
      );
      setStatusMsg({
        type: 'success',
        text:
          auth.mode === 'totp'
            ? 'Data pendidikan dihapus dan otomatis di-commit ke GitHub.'
            : 'Data pendidikan dihapus dan src/data/education.js diperbarui.',
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  };

  const handleDownload = () => {
    const { repoReadyList } = prepareRepoEducationAndImages(educationList);
    const code = serializeEducationModule(repoReadyList);
    const blob = new Blob([code], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'education.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    'w-full min-h-11 px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm';

  const statusStyle =
    statusMsg?.type === 'error'
      ? 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800'
      : statusMsg?.type === 'success'
      ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200 border-green-200 dark:border-green-800'
      : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800';

  return (
    <div className="space-y-10">
      {statusMsg && (
        <div role="status" aria-live="polite" className={`p-3.5 rounded-lg text-sm border ${statusStyle}`}>
          {statusMsg.text}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 rounded-2xl bg-white/95 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-stone-900 dark:text-white">
            {form.id ? `Edit Pendidikan: ${form.institution}` : 'Tambah Riwayat Pendidikan'}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(emptyEduForm)}
              className="min-h-11 px-3 text-sm font-medium text-stone-600 dark:text-stone-300 hover:underline"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="edu-inst" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Nama Sekolah / Universitas *
            </label>
            <input
              id="edu-inst"
              type="text"
              required
              value={form.institution}
              onChange={(e) => setForm((prev) => ({ ...prev, institution: e.target.value }))}
              placeholder="Contoh: Universitas Ibn Khaldun Bogor"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="edu-degree" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Jenjang / Jurusan *
            </label>
            <input
              id="edu-degree"
              type="text"
              required
              value={form.degree}
              onChange={(e) => setForm((prev) => ({ ...prev, degree: e.target.value }))}
              placeholder="Contoh: S1 Pendidikan Teknologi Informasi"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="edu-period" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Tahun / Periode
            </label>
            <input
              id="edu-period"
              type="text"
              value={form.period}
              onChange={(e) => setForm((prev) => ({ ...prev, period: e.target.value }))}
              placeholder="2020 - 2024"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="edu-logo-file" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Upload Logo (otomatis WebP)
            </label>
            <input
              id="edu-logo-file"
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="w-full text-sm text-stone-600 dark:text-stone-300 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
            />
          </div>

          <div>
            <label htmlFor="edu-logo-url" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Atau Link / Path Logo
            </label>
            <input
              id="edu-logo-url"
              type="text"
              value={form.logo}
              onChange={(e) => setForm((prev) => ({ ...prev, logo: e.target.value }))}
              placeholder="https://... atau Picture/logo.webp"
              className={inputClass}
            />
          </div>
        </div>

        {form.logo && (
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 p-1.5 flex items-center justify-center overflow-hidden">
              <img
                src={normalizeImageUrl(form.logo)}
                alt="Preview logo institusi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, logo: '' }))}
              className="text-xs text-red-600 dark:text-red-400 hover:underline min-h-11 px-2"
            >
              Hapus Logo
            </button>
          </div>
        )}

        <div>
          <label htmlFor="edu-desc" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
            Catatan Singkat (opsional)
          </label>
          <textarea
            id="edu-desc"
            rows="3"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder={"Tulis 1 poin per baris atau paragraf singkat, misalnya:\nWakil Ketua Ekstrakurikuler Jurnalistik\nAnggota Palang Merah Remaja (PMR)"}
            className="w-full px-3.5 py-2.5 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-3 min-h-12 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
        >
          {isSaving ? 'Menyimpan...' : form.id ? 'Simpan Perubahan' : 'Tambah Pendidikan'}
        </button>
      </form>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-stone-900 dark:text-white">
            Daftar Pendidikan ({educationList.length})
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={handleDownload}
              className="min-h-11 px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              Download education.js
            </button>
            {hasLocalEduOverride && (
              <button
                type="button"
                onClick={() => {
                  resetEducationToRepo();
                  savePendingLogos({});
                  setStatusMsg({
                    type: 'info',
                    text: 'Daftar pendidikan dikembalikan ke versi bawaan repositori.',
                  });
                }}
                className="min-h-11 px-3 py-2 rounded-lg text-red-600 dark:text-red-400 font-semibold hover:underline"
              >
                Reset Perubahan Lokal
              </button>
            )}
          </div>
        </div>

        {educationList.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400 py-4 border-y border-stone-200 dark:border-stone-800">
            Belum ada riwayat pendidikan yang ditambahkan.
          </p>
        ) : (
          <div className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800">
            {educationList.map((edu) => (
              <div
                key={edu.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {edu.logo && (
                    <div className="w-11 h-11 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                      <img
                        src={normalizeImageUrl(edu.logo)}
                        alt={`Logo ${edu.institution}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold text-stone-900 dark:text-white truncate">
                      {edu.institution}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                      {[edu.degree, edu.period].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setForm({
                        id: edu.id,
                        institution: edu.institution || '',
                        degree: edu.degree || '',
                        period: edu.period || '',
                        logo: edu.logo || '',
                        description: edu.description || '',
                      });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center min-h-11 px-3 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    Edit
                  </button>

                  {confirmDeleteId === edu.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(edu.id)}
                        disabled={isSaving}
                        className="inline-flex items-center min-h-11 px-3 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                      >
                        Yakin Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex items-center min-h-11 px-2 text-xs text-stone-500 dark:text-stone-400"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(edu.id)}
                      className="inline-flex items-center min-h-11 px-3 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
