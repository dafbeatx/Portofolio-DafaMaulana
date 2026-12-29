import { Link } from 'react-router-dom';
import { profileData } from '../data/profile';
import { useProjects } from '../context/ProjectsContext';
import { getYouTubeThumbnail, normalizeImageUrl } from '../utils/projectsSerializer';
import { EditorRunningText, LiveEditHeadline, ScrollReveal } from '../components/LiveEditMotion';

export default function HomePage() {
  const { projects } = useProjects();
  const featured = projects.slice(0, 2);

  return (
    <>
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto flex flex-col items-center text-center overflow-hidden">
        <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none dark:hidden">
          <div className="absolute top-0 left-10 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob" />
          <div className="absolute top-0 right-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob animation-delay-2000" />
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob animation-delay-4000" />
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="relative w-28 h-28 md:w-36 md:h-36 mb-6 rounded-full overflow-hidden border-2 border-white dark:border-stone-700 shadow-lg ring-1 ring-stone-200 dark:ring-stone-700">
            <img
              src={profileData.photoUrl}
              alt={`Foto ${profileData.name}`}
              width="832"
              height="831"
              fetchPriority="high"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = profileData.photoFallbackUrl;
              }}
            />
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 dark:text-white tracking-tight mb-4">
            {profileData.headlinePrefix}{' '}
            <span className="text-indigo-600 dark:text-indigo-400">
              <LiveEditHeadline text={profileData.name} />
            </span>
          </h1>
          <p className="max-w-xl text-base sm:text-lg text-stone-600 dark:text-stone-300 mb-8 leading-relaxed">
            {profileData.tagline}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              to="/proyek"
              className="px-7 py-3 min-h-12 inline-flex items-center justify-center rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              Lihat Karya
            </Link>
            <Link
              to="/kontak"
              className="px-7 py-3 min-h-12 inline-flex items-center justify-center rounded-lg bg-white/90 dark:bg-stone-900/80 text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700 text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              Hubungi Saya
            </Link>
          </div>
        </div>
      </section>

      <EditorRunningText />

      <section className="py-14 md:py-20 bg-white/90 dark:bg-stone-950/70 border-b border-stone-200 dark:border-stone-800/80 transition-colors duration-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between gap-4 mb-10 pb-4 border-b border-stone-200 dark:border-stone-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                Karya Pilihan
              </h2>
              <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
                {projects.length} karya tersedia di galeri.
              </p>
            </div>
            <Link
              to="/proyek"
              className="inline-flex items-center min-h-11 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Semua Proyek
            </Link>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {featured.map((project, idx) => {
              const customCover = project.image ? normalizeImageUrl(project.image) : null;
              const ytThumb = !customCover ? getYouTubeThumbnail(project.youtubeId) : null;
              const coverImage = customCover || ytThumb;
              return (
              <ScrollReveal key={project.id} delay={idx * 90}>
                <article
                  className="py-8 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
                >
                {coverImage && (
                  <Link
                    to={`/proyek/${project.slug}`}
                    className="relative md:col-span-5 block aspect-video rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 group"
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
                    {ytThumb && (
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-black/75 text-white text-xs font-medium">
                        Video YouTube
                      </span>
                    )}
                  </Link>
                )}

                <div className={coverImage ? 'md:col-span-7 space-y-2.5' : 'md:col-span-12 space-y-2.5'}>
                  <span className="text-xs font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {project.categoryLabel}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                    {project.title}
                  </h3>
                  <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
                    {project.desc}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {project.tech.slice(0, 5).join(' · ')}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <Link
                      to={`/proyek/${project.slug}`}
                      className="inline-flex items-center min-h-11 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {project.caseStudy
                        ? 'Baca Studi Kasus'
                        : project.youtubeId
                        ? 'Putar Video'
                        : project.gallery?.length
                        ? 'Lihat Galeri'
                        : 'Lihat Detail'}
                    </Link>
                    {project.youtubeUrl && (
                      <a
                        href={project.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center min-h-11 text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white"
                      >
                        Tonton di YouTube
                      </a>
                    )}
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center min-h-11 text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white"
                      >
                        Buka Website
                      </a>
                    )}
                  </div>
                </div>
                </article>
              </ScrollReveal>
              );
            })}
          </div>

          <div className="mt-12 pt-6 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-4 text-sm">
            <Link
              to="/tentang"
              className="inline-flex items-center min-h-11 font-medium text-stone-700 dark:text-stone-300 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Lihat Profil &amp; Peta Keahlian
            </Link>
            <Link
              to="/kontak"
              className="inline-flex items-center min-h-11 font-medium text-stone-700 dark:text-stone-300 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Diskusi &amp; Kolaborasi
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
