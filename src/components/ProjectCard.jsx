import { Link } from 'react-router-dom';
import { normalizeImageUrl } from '../utils/projectsSerializer';

export default function ProjectCard({ project }) {
  const actionUrl = project.link || project.youtubeUrl || project.repoUrl;
  const actionLabel = project.link
    ? 'Buka Website'
    : project.youtubeUrl
    ? 'Tonton di YouTube'
    : 'Lihat GitHub';

  const hasDetailPage = Boolean(project.caseStudy || project.gallery?.length);
  const coverImage = project.image ? normalizeImageUrl(project.image) : null;
  const totalPhotos = (coverImage ? 1 : 0) + (project.gallery?.length || 0);

  return (
    <article className="flex flex-col h-full group">
      {project.youtubeId && (
        <div className="aspect-video w-full bg-black rounded-xl overflow-hidden mb-4 border border-stone-200 dark:border-stone-800">
          <iframe
            className="w-full h-full border-0"
            src={`https://www.youtube.com/embed/${project.youtubeId}`}
            title={project.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      )}

      {!project.youtubeId && coverImage && (
        hasDetailPage ? (
          <Link
            to={`/proyek/${project.slug}`}
            className="relative block aspect-video w-full bg-stone-100 dark:bg-stone-900 rounded-xl overflow-hidden mb-4 border border-stone-200 dark:border-stone-800"
          >
            <img
              src={coverImage}
              alt={`Thumbnail ${project.title}`}
              width="1280"
              height="720"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
            />
            {totalPhotos > 1 && (
              <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-black/75 text-white text-xs font-medium">
                {totalPhotos} Foto
              </span>
            )}
          </Link>
        ) : project.link ? (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block aspect-video w-full bg-stone-100 dark:bg-stone-900 rounded-xl overflow-hidden mb-4 border border-stone-200 dark:border-stone-800"
          >
            <img
              src={coverImage}
              alt={`Thumbnail ${project.title}`}
              width="1280"
              height="720"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
            />
          </a>
        ) : (
          <div className="block aspect-video w-full bg-stone-100 dark:bg-stone-900 rounded-xl overflow-hidden mb-4 border border-stone-200 dark:border-stone-800">
            <img
              src={coverImage}
              alt={`Thumbnail ${project.title}`}
              width="1280"
              height="720"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )
      )}

      {!project.youtubeId && !coverImage && project.link && (
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className="aspect-video w-full bg-stone-100 dark:bg-stone-900/90 rounded-xl flex items-center justify-center mb-4 border border-stone-200 dark:border-stone-800 hover:border-indigo-500 transition-colors"
        >
          <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            Buka Website
          </span>
        </a>
      )}

      <div className="flex flex-col grow space-y-2 px-0.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-white leading-snug">
            {project.title}
          </h3>
          <span className="shrink-0 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {project.categoryLabel}
          </span>
        </div>

        <p className="text-stone-600 dark:text-stone-300 text-sm leading-relaxed">
          {project.desc}
        </p>

        <p className="text-xs text-stone-500 dark:text-stone-400 pt-0.5">
          {project.tech.join(' · ')}
        </p>

        <div className="mt-auto pt-2 flex flex-wrap items-center gap-4">
          {hasDetailPage && (
            <Link
              to={`/proyek/${project.slug}`}
              className="inline-flex items-center min-h-11 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {project.caseStudy ? 'Studi Kasus' : 'Lihat Galeri'}
            </Link>
          )}
          {actionUrl && (
            <a
              href={actionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-11 text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white"
            >
              {actionLabel}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
