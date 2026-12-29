import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../context/ProjectsContext';
import { useEducation } from '../context/EducationContext';
import { useOrganizations } from '../context/OrganizationsContext';
import { useWorkHistory } from '../context/WorkHistoryContext';
import AdminLogin from '../components/AdminLogin';
import AdminTimelineSection from '../components/AdminTimelineSection';
import {
  serializeEducationModule,
  serializeOrganizationsModule,
  serializeWorkHistoryModule,
} from '../utils/timelineSerializer';
import {
  extractYouTubeId,
  normalizeImageUrl,
  parseImageLinks,
  serializeProjectsModule,
  slugify,
} from '../utils/projectsSerializer';

const CATEGORY_OPTIONS = [
  { id: 'web', label: 'Web & App' },
  { id: 'video', label: 'Video' },
  { id: 'foto', label: 'Foto' },
  { id: 'desain', label: 'Desain Visual' },
];

const PENDING_IMAGES_KEY = 'portfolio_pending_images_v1';

function loadPendingImages() {
  try {
    const raw = localStorage.getItem(PENDING_IMAGES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function compressThumbnail(file, maxWidth = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Gagal memproses gambar di browser.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      let dataUrl = canvas.toDataURL('image/webp', quality);
      let ext = 'webp';
      if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = canvas.toDataURL('image/jpeg', quality);
        ext = 'jpg';
      }
      const base64 = dataUrl.split(',')[1] || '';
      resolve({ dataUrl, base64, ext, width, height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('File gambar tidak dapat dibaca.'));
    };
    img.src = objectUrl;
  });
}

const emptyForm = {
  id: null,
  title: '',
  slug: '',
  category: 'web',
  categoryLabel: 'Web & App',
  desc: '',
  techInput: '',
  image: '',
  galleryInput: '',
  youtubeInput: '',
  link: '',
  repoUrl: '',
  role: '',
  goals: '',
  context: '',
  problem: '',
  problemSource: '',
  framework: '',
  userNeedsInput: '',
  requirementsInput: '',
  solution: '',
  challenge: '',
  impact: '',
};

const EDU_CONFIG = {
  target: 'education',
  noun: 'pendidikan',
  pendingLogosKey: 'portfolio_pending_edu_logos_v1',
  logoPrefix: 'edu-',
  downloadName: 'education.js',
  localFile: 'src/data/education.js',
  addTitle: 'Tambah Riwayat Pendidikan',
  editPrefix: 'Edit Pendidikan',
  nameLabel: 'Nama Sekolah / Universitas *',
  namePlaceholder: 'Contoh: Universitas Ibn Khaldun Bogor',
  roleLabel: 'Jenjang / Jurusan *',
  rolePlaceholder: 'Contoh: S1 Pendidikan Teknologi Informasi',
  periodPlaceholder: '2020 - 2024',
  logoPreviewAlt: 'Preview logo institusi',
  descriptionPlaceholder:
    'Tulis 1 poin per baris atau paragraf singkat, misalnya:\nWakil Ketua Ekstrakurikuler Jurnalistik\nAnggota Palang Merah Remaja (PMR)',
  submitLabel: 'Tambah Pendidikan',
  listTitle: 'Daftar Pendidikan',
  emptyText: 'Belum ada riwayat pendidikan yang ditambahkan.',
  requiredError: 'Nama sekolah/kampus dan jenjang/jurusan wajib diisi.',
};

const ORG_CONFIG = {
  target: 'organizations',
  noun: 'organisasi',
  pendingLogosKey: 'portfolio_pending_org_logos_v1',
  logoPrefix: 'org-',
  downloadName: 'organizations.js',
  localFile: 'src/data/organizations.js',
  addTitle: 'Tambah Pengalaman Organisasi',
  editPrefix: 'Edit Organisasi',
  nameLabel: 'Nama Organisasi *',
  namePlaceholder: 'Contoh: Mafindo Bogor',
  roleLabel: 'Jabatan / Peran *',
  rolePlaceholder: 'Contoh: Ketua Bidang Komunikasi dan Kampanye (Periode 2026 - 2029)',
  periodPlaceholder: '2024 - Sekarang',
  logoPreviewAlt: 'Preview logo organisasi',
  descriptionPlaceholder:
    'Tulis 1 poin per baris atau paragraf singkat, misalnya:\nBergabung sejak 2024 di tim dokumenter\nMenjabat Ketua Bidang Komunikasi dan Kampanye',
  submitLabel: 'Tambah Organisasi',
  listTitle: 'Daftar Organisasi',
  emptyText: 'Belum ada pengalaman organisasi yang ditambahkan.',
  requiredError: 'Nama organisasi dan jabatan/peran wajib diisi.',
};

const WORK_CONFIG = {
  target: 'work',
  noun: 'pekerjaan',
  pendingLogosKey: 'portfolio_pending_work_logos_v1',
  logoPrefix: 'work-',
  downloadName: 'workHistory.js',
  localFile: 'src/data/workHistory.js',
  addTitle: 'Tambah Riwayat Pekerjaan',
  editPrefix: 'Edit Pekerjaan',
  nameLabel: 'Nama Instansi / Perusahaan *',
  namePlaceholder: 'Contoh: SMP Terpadu Al-Ittihadiyah Bogor',
  roleLabel: 'Jabatan / Posisi *',
  rolePlaceholder: 'Contoh: Guru Informatika',
  periodPlaceholder: '2023 - Sekarang',
  logoPreviewAlt: 'Preview logo instansi atau perusahaan',
  descriptionPlaceholder:
    'Tulis 1 poin per baris atau paragraf singkat, misalnya:\nMengajar mata pelajaran Informatika\nMengembangkan sistem digital sekolah',
  submitLabel: 'Tambah Pekerjaan',
  listTitle: 'Daftar Riwayat Pekerjaan',
  emptyText: 'Belum ada riwayat pekerjaan yang ditambahkan.',
  requiredError: 'Nama instansi/perusahaan dan jabatan/posisi wajib diisi.',
};

export default function AdminPage() {
  const {
    projects,
    categories,
    hasLocalOverride,
    addProject,
    updateProject,
    deleteProject,
    resetToRepoData,
    markSyncedWithRepo,
  } = useProjects();
  const educationCtx = useEducation();
  const organizationCtx = useOrganizations();
  const workCtx = useWorkHistory();

  const [auth, setAuth] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activeTab, setActiveTab] = useState('projects');
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [pendingImages, setPendingImages] = useState(loadPendingImages);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [aiNotes, setAiNotes] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [caseStudyOpen, setCaseStudyOpen] = useState(false);

  const isDevServer = import.meta.env.DEV;

  useEffect(() => {
    let active = true;
    fetch('/api/admin-session', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data) => {
        if (active && data.authenticated) {
          setAuth({ mode: 'totp', label: 'Google Authenticator' });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoginSuccess = (authPayload) => {
    setAuth(authPayload);
  };

  const handleGenerateCaseStudy = async () => {
    if (!form.title.trim() || !form.desc.trim()) {
      setStatusMsg({
        type: 'error',
        text: 'Isi Judul Proyek dan Deskripsi Singkat dulu sebelum menyusun studi kasus dengan Groq AI.',
      });
      return;
    }

    setIsGeneratingAi(true);
    setStatusMsg(null);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (isDevServer && auth?.mode === 'dev') {
        headers['x-local-dev-admin'] = '1';
      }

      const res = await fetch('/api/admin-generate-case-study', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          title: form.title,
          categoryLabel: form.categoryLabel,
          desc: form.desc,
          tech: form.techInput,
          notes: aiNotes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) setAuth(null);
        throw new Error(data.error || 'Gagal menyusun studi kasus dengan Groq AI.');
      }

      const cs = data.caseStudy || {};
      setForm((prev) => ({
        ...prev,
        role: cs.role || prev.role,
        goals: cs.goals || prev.goals,
        context: cs.context || prev.context,
        problem: cs.problem || prev.problem,
        problemSource: cs.problemSource || prev.problemSource,
        framework: cs.framework || prev.framework,
        userNeedsInput: Array.isArray(cs.userNeeds) ? cs.userNeeds.join('\n') : prev.userNeedsInput,
        requirementsInput: Array.isArray(cs.requirements)
          ? cs.requirements.join('\n')
          : prev.requirementsInput,
        solution: cs.solution || prev.solution,
        challenge: cs.challenge || prev.challenge,
        impact: cs.impact || prev.impact,
      }));
      setCaseStudyOpen(true);
      setStatusMsg({
        type: 'success',
        text: 'Draf studi kasus disusun oleh Groq AI. Periksa atau edit isinya sebelum menyimpan proyek.',
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin-session', {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch {
      // Ignore network errors during logout cleanup
    }
    setAuth(null);
    setStatusMsg(null);
  };

  if (checkingSession) {
    return (
      <div className="pt-28 pb-20 text-center text-stone-500 dark:text-stone-400">
        Memeriksa sesi login...
      </div>
    );
  }

  if (!auth) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  const savePendingImages = (nextMap) => {
    setPendingImages(nextMap);
    try {
      localStorage.setItem(PENDING_IMAGES_KEY, JSON.stringify(nextMap));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleTitleChange = (val) => {
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: slugTouched || prev.id ? prev.slug : slugify(val),
    }));
  };

  const handleCategoryChange = (catId) => {
    const matched = CATEGORY_OPTIONS.find((c) => c.id === catId);
    setForm((prev) => ({
      ...prev,
      category: catId,
      categoryLabel: matched ? matched.label : prev.categoryLabel,
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      setStatusMsg({
        type: 'error',
        text: 'Ukuran file sumber maksimal 12 MB.',
      });
      return;
    }

    try {
      const { dataUrl, base64, ext } = await compressThumbnail(file);
      const base =
        slugify(form.slug || form.title || file.name.replace(/\.[^.]+$/, '')) ||
        `karya-${Date.now()}`;
      const safeFileName = `thumb-${base}.${ext}`;
      const targetPath = `Picture/${safeFileName}`;

      const nextPending = {
        ...pendingImages,
        [targetPath]: { fileName: safeFileName, base64, dataUrl },
      };
      savePendingImages(nextPending);

      const approxKb = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));
      setForm((prev) => ({ ...prev, image: dataUrl }));
      setStatusMsg({
        type: 'info',
        text: `Gambar dikompresi ke ${ext.toUpperCase()} (~${approxKb} KB) dan siap disimpan sebagai ${targetPath}.`,
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  };

  const buildCleanedProjectPayload = (existingList) => {
    const cleanTitle = form.title.trim();
    const cleanDesc = form.desc.trim();
    if (!cleanTitle || !cleanDesc) {
      throw new Error('Judul proyek dan deskripsi singkat wajib diisi.');
    }

    let cleanSlug = slugify(form.slug || cleanTitle);
    if (!cleanSlug) cleanSlug = `proyek-${Date.now()}`;

    const slugConflict = existingList.some(
      (p) => p.slug === cleanSlug && p.id !== form.id
    );
    if (slugConflict) {
      cleanSlug = `${cleanSlug}-${Date.now().toString().slice(-4)}`;
    }

    const youtubeId = extractYouTubeId(form.youtubeInput);
    const tech = form.techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const hasCaseStudyFields = [
      form.role,
      form.goals,
      form.context,
      form.problem,
      form.solution,
      form.challenge,
      form.impact,
    ].some((v) => v.trim());

    const parseLines = (str) =>
      str
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    const nextId =
      form.id ??
      existingList.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;

    const existingProject = form.id
      ? existingList.find((item) => item.id === form.id)
      : null;
    const preservedDeliverables = existingProject?.caseStudy?.deliverables || [];

    const normalizedImage = form.image.trim()
      ? form.image.trim().startsWith('data:')
        ? form.image.trim()
        : normalizeImageUrl(form.image)
      : null;
    const gallery = parseImageLinks(form.galleryInput);

    return {
      id: nextId,
      slug: cleanSlug,
      title: cleanTitle,
      category: form.category.trim() || 'web',
      categoryLabel: form.categoryLabel.trim() || 'Lainnya',
      desc: cleanDesc,
      tech: tech.length ? tech : ['Project'],
      youtubeId,
      youtubeUrl: youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : null,
      image: normalizedImage,
      gallery,
      link: form.link.trim() || null,
      repoUrl: form.repoUrl.trim() || null,
      caseStudy:
        hasCaseStudyFields || preservedDeliverables.length > 0
          ? {
              role: form.role.trim() || 'Creator & Developer',
              goals: form.goals.trim(),
              context: form.context.trim() || cleanDesc,
              problem: form.problem.trim(),
              problemSource: form.problemSource.trim(),
              framework: form.framework.trim(),
              userNeeds: parseLines(form.userNeedsInput),
              requirements: parseLines(form.requirementsInput),
              solution: form.solution.trim(),
              deliverables: preservedDeliverables,
              challenge: form.challenge.trim(),
              impact: form.impact.trim(),
            }
          : null,
    };
  };

  const prepareRepoProjectsAndImages = (projectList) => {
    const imagesToUpload = [];
    const repoReadyProjects = projectList.map((p) => {
      if (typeof p.image === 'string' && p.image.startsWith('data:')) {
        const matched = Object.entries(pendingImages).find(
          ([, info]) => info.dataUrl === p.image
        );
        if (matched) {
          const [repoPath, info] = matched;
          imagesToUpload.push({ repoPath, fileName: info.fileName, base64: info.base64 });
          return { ...p, image: repoPath };
        }
      }
      return p;
    });
    return { repoReadyProjects, imagesToUpload };
  };

  const persistProjects = async (nextProjectsList, commitMessage) => {
    setIsSaving(true);
    try {
      const { repoReadyProjects, imagesToUpload } = prepareRepoProjectsAndImages(nextProjectsList);
      const code = serializeProjectsModule(categories, repoReadyProjects);

      const endpoint =
        auth.mode === 'dev' && isDevServer ? '/__admin/save-projects' : '/api/admin-save';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code, images: imagesToUpload, commitMessage }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) setAuth(null);
        throw new Error(data.error || 'Gagal menyimpan perubahan.');
      }

      savePendingImages({});
      markSyncedWithRepo(repoReadyProjects);
      return data;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = buildCleanedProjectPayload(projects);
      let nextList;
      if (form.id) {
        updateProject(form.id, payload);
        nextList = projects.map((p) => (p.id === form.id ? { ...p, ...payload } : p));
      } else {
        addProject(payload);
        nextList = [payload, ...projects];
      }

      await persistProjects(
        nextList,
        `${form.id ? 'admin: ubah' : 'admin: tambah'} proyek ${payload.title}`
      );

      setStatusMsg({
        type: 'success',
        text:
          auth.mode === 'totp'
            ? `"${payload.title}" otomatis disimpan dan di-commit ke GitHub (web live akan terbarui).`
            : `"${payload.title}" ditambahkan dan otomatis tersimpan ke src/data/projects.js.`,
      });

      setForm(emptyForm);
      setSlugTouched(false);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  };

  const handleEditSelect = (project) => {
    const cs = project.caseStudy || {};
    setForm({
      id: project.id,
      title: project.title || '',
      slug: project.slug || '',
      category: project.category || 'web',
      categoryLabel: project.categoryLabel || '',
      desc: project.desc || '',
      techInput: (project.tech || []).join(', '),
      image: project.image || '',
      galleryInput: Array.isArray(project.gallery) ? project.gallery.join('\n') : '',
      youtubeInput: project.youtubeUrl || project.youtubeId || '',
      link: project.link || '',
      repoUrl: project.repoUrl || '',
      role: cs.role || '',
      goals: cs.goals || '',
      context: cs.context || '',
      problem: cs.problem || '',
      problemSource: cs.problemSource || '',
      framework: cs.framework || '',
      userNeedsInput: Array.isArray(cs.userNeeds) ? cs.userNeeds.join('\n') : '',
      requirementsInput: Array.isArray(cs.requirements) ? cs.requirements.join('\n') : '',
      solution: cs.solution || '',
      challenge: cs.challenge || '',
      impact: cs.impact || '',
    });
    setSlugTouched(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    const target = projects.find((p) => p.id === id);
    const nextList = projects.filter((p) => p.id !== id);
    deleteProject(id);
    setConfirmDeleteId(null);

    if (form.id === id) {
      setForm(emptyForm);
      setSlugTouched(false);
    }

    try {
      await persistProjects(nextList, `admin: hapus proyek ${target?.title || id}`);
      setStatusMsg({
        type: 'success',
        text:
          auth.mode === 'totp'
            ? 'Proyek dihapus dan perubahan otomatis di-commit ke GitHub.'
            : 'Proyek dihapus dan src/data/projects.js diperbarui otomatis.',
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  };

  const handleDownloadFile = () => {
    const { repoReadyProjects } = prepareRepoProjectsAndImages(projects);
    const code = serializeProjectsModule(categories, repoReadyProjects);
    const blob = new Blob([code], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'projects.js';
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
    <div className="pt-20 pb-20 bg-stone-50 dark:bg-transparent min-h-[80vh] transition-colors duration-500">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
              Login: {auth.label}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white">
              Kelola Konten Portofolio
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
              {auth.mode === 'totp'
                ? 'Terhubung via Vercel API: setiap simpan/hapus langsung meng-upload aset terkompresi dan memperbarui GitHub (0% Supabase).'
                : 'Mode Dev Lokal aktif: perubahan otomatis tersimpan ke file data lokal.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <Link
              to={activeTab === 'projects' ? '/proyek' : '/tentang'}
              className="inline-flex items-center min-h-11 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              {activeTab === 'projects' ? 'Lihat Galeri' : 'Lihat Tentang & Data'}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center min-h-11 px-4 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              Keluar
            </button>
          </div>
        </header>

        <div role="tablist" aria-label="Bagian admin" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'projects'}
            onClick={() => setActiveTab('projects')}
            className={
              activeTab === 'projects'
                ? 'min-h-11 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold transition-colors'
                : 'min-h-11 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors'
            }
          >
            Proyek ({projects.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'education'}
            onClick={() => setActiveTab('education')}
            className={
              activeTab === 'education'
                ? 'min-h-11 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold transition-colors'
                : 'min-h-11 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors'
            }
          >
            Pendidikan &amp; Logo ({educationCtx.educationList.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'organizations'}
            onClick={() => setActiveTab('organizations')}
            className={
              activeTab === 'organizations'
                ? 'min-h-11 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold transition-colors'
                : 'min-h-11 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors'
            }
          >
            Organisasi &amp; Logo ({organizationCtx.organizationList.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'work'}
            onClick={() => setActiveTab('work')}
            className={
              activeTab === 'work'
                ? 'min-h-11 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold transition-colors'
                : 'min-h-11 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors'
            }
          >
            Pekerjaan &amp; Logo ({workCtx.workHistoryList.length})
          </button>
        </div>

        {activeTab === 'education' ? (
          <AdminTimelineSection
            key="education"
            config={EDU_CONFIG}
            items={educationCtx.educationList}
            hasLocalOverride={educationCtx.hasLocalEduOverride}
            onAdd={educationCtx.addEducation}
            onUpdate={educationCtx.updateEducation}
            onDelete={educationCtx.deleteEducation}
            onResetToRepo={educationCtx.resetEducationToRepo}
            onMarkSynced={educationCtx.markEducationSynced}
            serializeModule={serializeEducationModule}
            auth={auth}
            isDevServer={isDevServer}
            onSessionExpired={() => setAuth(null)}
          />
        ) : activeTab === 'organizations' ? (
          <AdminTimelineSection
            key="organizations"
            config={ORG_CONFIG}
            items={organizationCtx.organizationList}
            hasLocalOverride={organizationCtx.hasLocalOrgOverride}
            onAdd={organizationCtx.addOrganization}
            onUpdate={organizationCtx.updateOrganization}
            onDelete={organizationCtx.deleteOrganization}
            onResetToRepo={organizationCtx.resetOrganizationsToRepo}
            onMarkSynced={organizationCtx.markOrganizationsSynced}
            serializeModule={serializeOrganizationsModule}
            auth={auth}
            isDevServer={isDevServer}
            onSessionExpired={() => setAuth(null)}
          />
        ) : activeTab === 'work' ? (
          <AdminTimelineSection
            key="work"
            config={WORK_CONFIG}
            items={workCtx.workHistoryList}
            hasLocalOverride={workCtx.hasLocalWorkOverride}
            onAdd={workCtx.addWorkHistory}
            onUpdate={workCtx.updateWorkHistory}
            onDelete={workCtx.deleteWorkHistory}
            onResetToRepo={workCtx.resetWorkHistoryToRepo}
            onMarkSynced={workCtx.markWorkHistorySynced}
            serializeModule={serializeWorkHistoryModule}
            auth={auth}
            isDevServer={isDevServer}
            onSessionExpired={() => setAuth(null)}
          />
        ) : (
          <>
        {statusMsg && (
          <div role="status" aria-live="polite" className={`p-3.5 rounded-lg text-sm border ${statusStyle}`}>
            {statusMsg.text}
          </div>
        )}

        {/* Form Tambah / Edit */}
        <form
          onSubmit={handleSubmit}
          className="p-6 sm:p-8 rounded-2xl bg-white/95 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 space-y-5"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">
              {form.id ? `Edit Proyek: ${form.title}` : 'Tambah Karya Baru'}
            </h2>
            {form.id && (
              <button
                type="button"
                onClick={() => {
                  setForm(emptyForm);
                  setSlugTouched(false);
                }}
                className="min-h-11 px-3 text-sm font-medium text-stone-600 dark:text-stone-300 hover:underline"
              >
                Batal Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="proj-title" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Judul Proyek *
              </label>
              <input
                id="proj-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Contoh: Aplikasi Jadwal Pelajaran"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="proj-slug" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Slug URL
              </label>
              <input
                id="proj-slug"
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="otomatis-dari-judul"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="proj-category" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Kategori
              </label>
              <select
                id="proj-category"
                value={form.category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className={inputClass}
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="proj-tech" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Tools / Teknologi (pisah koma)
              </label>
              <input
                id="proj-tech"
                type="text"
                value={form.techInput}
                onChange={(e) => setForm((prev) => ({ ...prev, techInput: e.target.value }))}
                placeholder="React, Vite, Tailwind CSS"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="proj-desc" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Deskripsi Singkat *
            </label>
            <textarea
              id="proj-desc"
              rows="2"
              required
              value={form.desc}
              onChange={(e) => setForm((prev) => ({ ...prev, desc: e.target.value }))}
              placeholder="Ringkasan singkat tujuan dan fungsi karya ini..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
            />
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="proj-image-url" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  Link Foto Utama / Thumbnail (URL gambar atau Google Drive)
                </label>
                <input
                  id="proj-image-url"
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
                  placeholder="https://... atau https://drive.google.com/file/d/..."
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="proj-image-file" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  Atau Upload File Gambar (opsional, kompresi WebP)
                </label>
                <input
                  id="proj-image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="w-full text-sm text-stone-600 dark:text-stone-300 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="proj-gallery" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Link Galeri Foto Tambahan (opsional, 1 link per baris untuk kategori Foto)
              </label>
              <textarea
                id="proj-gallery"
                rows="3"
                value={form.galleryInput}
                onChange={(e) => setForm((prev) => ({ ...prev, galleryInput: e.target.value }))}
                placeholder={"https://i.ibb.co/.../foto-1.jpg\nhttps://drive.google.com/file/d/.../view"}
                className="w-full px-3.5 py-2.5 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
              />
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Jika memakai link Google Drive, pastikan akses file diatur ke &ldquo;Siapa saja yang memiliki link dapat melihat&rdquo;.
              </p>
            </div>
          </div>

          {(form.image || form.galleryInput.trim()) && (
            <div className="flex flex-wrap gap-3">
              {form.image && (
                <div className="w-48 aspect-video rounded-lg overflow-hidden border border-stone-200 dark:border-stone-700">
                  <img
                    src={normalizeImageUrl(form.image)}
                    alt="Preview foto utama"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {parseImageLinks(form.galleryInput).map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="w-36 aspect-video rounded-lg overflow-hidden border border-stone-200 dark:border-stone-700"
                >
                  <img
                    src={url}
                    alt={`Preview galeri ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="proj-yt" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Link / ID YouTube
              </label>
              <input
                id="proj-yt"
                type="text"
                value={form.youtubeInput}
                onChange={(e) => setForm((prev) => ({ ...prev, youtubeInput: e.target.value }))}
                placeholder="https://youtu.be/..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="proj-link" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Link Website Live
              </label>
              <input
                id="proj-link"
                type="url"
                value={form.link}
                onChange={(e) => setForm((prev) => ({ ...prev, link: e.target.value }))}
                placeholder="https://..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="proj-repo" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Link Repo GitHub
              </label>
              <input
                id="proj-repo"
                type="url"
                value={form.repoUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, repoUrl: e.target.value }))}
                placeholder="https://github.com/..."
                className={inputClass}
              />
            </div>
          </div>

          <details
            open={caseStudyOpen}
            onToggle={(e) => setCaseStudyOpen(e.currentTarget.open)}
            className="pt-2 border-t border-stone-200 dark:border-stone-800"
          >
            <summary className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 py-2">
              Tambah Detail Studi Kasus (Opsional / Dibantu Groq AI)
            </summary>
            <div className="mt-4 space-y-4">
              <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-3">
                <div>
                  <label htmlFor="ai-notes" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    Catatan Fakta untuk Groq AI (opsional)
                  </label>
                  <textarea
                    id="ai-notes"
                    rows="2"
                    value={aiNotes}
                    onChange={(e) => setAiNotes(e.target.value)}
                    placeholder="Contoh: Dipakai oleh guru kelas X, masalah awal format nilai berantakan, kendala waktu pengerjaan..."
                    className="w-full px-3.5 py-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
                <button
                  type="button"
                  disabled={isGeneratingAi}
                  onClick={handleGenerateCaseStudy}
                  className="min-h-11 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  {isGeneratingAi ? 'Menyusun dengan Groq AI...' : 'Susun Studi Kasus dengan Groq AI'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cs-role" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    Peran (Role)
                  </label>
                  <input
                    id="cs-role"
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                    placeholder="Lead Developer & UI Designer"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="cs-framework" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    Pendekatan / Framework
                  </label>
                  <input
                    id="cs-framework"
                    type="text"
                    value={form.framework}
                    onChange={(e) => setForm((prev) => ({ ...prev, framework: e.target.value }))}
                    placeholder="Design Thinking / Iterative Prototyping"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cs-goals" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  Tujuan Proyek (Goals)
                </label>
                <input
                  id="cs-goals"
                  type="text"
                  value={form.goals}
                  onChange={(e) => setForm((prev) => ({ ...prev, goals: e.target.value }))}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="cs-context" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  Context
                </label>
                <textarea
                  id="cs-context"
                  rows="2"
                  value={form.context}
                  onChange={(e) => setForm((prev) => ({ ...prev, context: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cs-problem" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    Problem Statement
                  </label>
                  <textarea
                    id="cs-problem"
                    rows="2"
                    value={form.problem}
                    onChange={(e) => setForm((prev) => ({ ...prev, problem: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cs-source" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    Sumber Temuan Masalah
                  </label>
                  <textarea
                    id="cs-source"
                    rows="2"
                    value={form.problemSource}
                    onChange={(e) => setForm((prev) => ({ ...prev, problemSource: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cs-needs" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    User Needs (1 per baris)
                  </label>
                  <textarea
                    id="cs-needs"
                    rows="3"
                    value={form.userNeedsInput}
                    onChange={(e) => setForm((prev) => ({ ...prev, userNeedsInput: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cs-req" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    Requirements (1 per baris)
                  </label>
                  <textarea
                    id="cs-req"
                    rows="3"
                    value={form.requirementsInput}
                    onChange={(e) => setForm((prev) => ({ ...prev, requirementsInput: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cs-solution" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  Solusi &amp; Proses
                </label>
                <textarea
                  id="cs-solution"
                  rows="2"
                  value={form.solution}
                  onChange={(e) => setForm((prev) => ({ ...prev, solution: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cs-challenge" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    Tantangan &amp; Solusi
                  </label>
                  <textarea
                    id="cs-challenge"
                    rows="2"
                    value={form.challenge}
                    onChange={(e) => setForm((prev) => ({ ...prev, challenge: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cs-impact" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                    Dampak (Impact)
                  </label>
                  <textarea
                    id="cs-impact"
                    rows="2"
                    value={form.impact}
                    onChange={(e) => setForm((prev) => ({ ...prev, impact: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
              </div>
            </div>
          </details>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 min-h-12 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
            >
              {isSaving
                ? 'Menyimpan...'
                : form.id
                ? 'Simpan Perubahan'
                : 'Tambah Proyek'}
            </button>
          </div>
        </form>

        {/* Daftar Proyek */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">
              Daftar Proyek Aktif ({projects.length})
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={handleDownloadFile}
                className="min-h-11 px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                Download projects.js
              </button>
              {hasLocalOverride && (
                <button
                  type="button"
                  onClick={() => {
                    resetToRepoData();
                    savePendingImages({});
                    setStatusMsg({
                      type: 'info',
                      text: 'Daftar proyek dikembalikan ke versi bawaan file repositori.',
                    });
                  }}
                  className="min-h-11 px-3 py-2 rounded-lg text-red-600 dark:text-red-400 font-semibold hover:underline"
                >
                  Reset Perubahan Lokal
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800">
            {projects.map((p) => (
              <div
                key={p.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-stone-900 dark:text-white truncate">
                      {p.title}
                    </h3>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 shrink-0">
                      {p.categoryLabel}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                    {p.tech.join(' · ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {p.caseStudy && (
                    <Link
                      to={`/proyek/${p.slug}`}
                      className="inline-flex items-center min-h-11 px-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Lihat
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleEditSelect(p)}
                    className="inline-flex items-center min-h-11 px-3 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    Edit
                  </button>

                  {confirmDeleteId === p.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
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
                      onClick={() => setConfirmDeleteId(p.id)}
                      className="inline-flex items-center min-h-11 px-3 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
          </>
        )}
      </div>
    </div>
  );
}
