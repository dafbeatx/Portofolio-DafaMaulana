import path from 'node:path';
import { readJsonBody, verifySessionRequest } from './_lib/auth.js';

const TARGET_CONFIG = {
  projects: {
    repoPath: 'src/data/projects.js',
    requiredMarker: 'export const projects',
    defaultMessage: 'admin: perbarui daftar proyek portofolio',
  },
  education: {
    repoPath: 'src/data/education.js',
    requiredMarker: 'export const educationList',
    defaultMessage: 'admin: perbarui riwayat pendidikan',
  },
  organizations: {
    repoPath: 'src/data/organizations.js',
    requiredMarker: 'export const organizationList',
    defaultMessage: 'admin: perbarui riwayat organisasi',
  },
  work: {
    repoPath: 'src/data/workHistory.js',
    requiredMarker: 'export const workHistoryList',
    defaultMessage: 'admin: perbarui riwayat pekerjaan',
  },
};

async function githubUpsertFile({ owner, repo, branch, token, repoPath, base64Content, message }) {
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${repoPath}`;
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  let sha;
  const getRes = await fetch(`${apiUrl}?ref=${branch}`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  } else if (getRes.status !== 404) {
    const errData = await getRes.json().catch(() => ({}));
    throw new Error(errData.message || `Gagal membaca ${repoPath} (${getRes.status})`);
  }

  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message,
      content: base64Content,
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errData = await putRes.json().catch(() => ({}));
    throw new Error(errData.message || `Gagal mengunggah ${repoPath} (${putRes.status})`);
  }

  return putRes.json();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!verifySessionRequest(req)) {
    res.status(401).json({ error: 'Sesi login tidak valid atau telah berakhir. Silakan login ulang.' });
    return;
  }

  const githubToken = process.env.GITHUB_TOKEN;
  if (!githubToken) {
    res.status(500).json({
      error: 'GITHUB_TOKEN belum diatur di Environment Variables Vercel.',
    });
    return;
  }

  const owner = process.env.GITHUB_OWNER || 'dafbeatx';
  const repo = process.env.GITHUB_REPO || 'Portofolio-DafaMaulana';
  const branch = process.env.GITHUB_BRANCH || 'main';

  try {
    const payload = await readJsonBody(req, 5 * 1024 * 1024);
    const targetKey = TARGET_CONFIG[payload?.target] ? payload.target : 'projects';
    const targetCfg = TARGET_CONFIG[targetKey];

    if (typeof payload.code !== 'string' || !payload.code.includes(targetCfg.requiredMarker)) {
      res.status(400).json({ error: `Format kode ${targetCfg.repoPath} tidak valid.` });
      return;
    }

    if (Array.isArray(payload.images)) {
      for (const img of payload.images) {
        if (!img?.fileName || !img?.base64) continue;
        const safeName = path.basename(String(img.fileName)).replace(/[^a-zA-Z0-9._-]/g, '-');
        if (!safeName) continue;
        await githubUpsertFile({
          owner,
          repo,
          branch,
          token: githubToken,
          repoPath: `public/Picture/${safeName}`,
          base64Content: img.base64,
          message: `admin: tambah aset ${safeName}`,
        });
      }
    }

    const result = await githubUpsertFile({
      owner,
      repo,
      branch,
      token: githubToken,
      repoPath: targetCfg.repoPath,
      base64Content: Buffer.from(payload.code, 'utf8').toString('base64'),
      message: payload.commitMessage || targetCfg.defaultMessage,
    });

    res.status(200).json({
      ok: true,
      commitUrl: result?.commit?.html_url || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Gagal menyimpan perubahan ke GitHub.' });
  }
}
