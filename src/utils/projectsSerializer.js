export function normalizeImageUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';

  // Convert Google Drive share links into direct embeddable image URLs
  const driveFileMatch = raw.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1600`;
  }

  try {
    const url = new URL(raw);
    if (url.hostname === 'drive.google.com' && url.searchParams.get('id')) {
      return `https://drive.google.com/thumbnail?id=${url.searchParams.get('id')}&sz=w1600`;
    }
  } catch {
    // Keep relative paths like "Picture/thumb-nawasena.jpg" as-is
  }

  return raw;
}

export function parseImageLinks(multilineText) {
  return String(multilineText || '')
    .split('\n')
    .map((line) => normalizeImageUrl(line))
    .filter(Boolean);
}

export function extractYouTubeId(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;

  // Already a bare ID or ID with query (e.g. "6PHsYmT0fXA" or "rR6xw9Fztng?si=...")
  if (!raw.includes('http') && !raw.includes('/')) {
    return raw.split('?')[0].split('&')[0];
  }

  try {
    const url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace(/^\//, '').split('/')[0] || null;
    }
    if (url.pathname.includes('/embed/')) {
      return url.pathname.split('/embed/')[1]?.split(/[/?]/)[0] || null;
    }
    if (url.pathname.includes('/shorts/')) {
      return url.pathname.split('/shorts/')[1]?.split(/[/?]/)[0] || null;
    }
    if (url.pathname.includes('/live/')) {
      return url.pathname.split('/live/')[1]?.split(/[/?]/)[0] || null;
    }
    return url.searchParams.get('v') || null;
  } catch {
    return raw;
  }
}

export function getYouTubeThumbnail(youtubeId) {
  const cleanId = extractYouTubeId(youtubeId);
  return cleanId ? `https://i.ytimg.com/vi/${cleanId}/hqdefault.jpg` : null;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function serializeProjectsModule(categories, projectList) {
  const header = `/**
 * DAFTAR KARYA / PROYEK PORTOFOLIO
 *
 * File ini dapat diedit manual atau diperbarui otomatis melalui halaman /#/admin.
 */

`;
  return (
    header +
    `export const projectCategories = ${JSON.stringify(categories, null, 2)};\n\n` +
    `export const projects = ${JSON.stringify(projectList, null, 2)};\n`
  );
}
