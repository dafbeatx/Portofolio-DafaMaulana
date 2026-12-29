import { Link, useParams } from 'react-router-dom';
import { useProjects } from '../context/ProjectsContext';
import { normalizeImageUrl } from '../utils/projectsSerializer';
import { ScrollReveal } from '../components/LiveEditMotion';

export default function ProjectDetailPage() {
  const { projects } = useProjects();
  const { slug } = useParams();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return (
      <div className="pt-28 pb-20 px-4 max-w-3xl mx-auto text-center">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-white mb-3">
          Proyek Tidak Ditemukan
        </h1>
        <p className="text-stone-600 dark:text-stone-400 mb-6">
          Karya yang Anda cari tidak tersedia atau tautannya sudah berubah.
        </p>
        <Link
          to="/proyek"
          className="inline-flex items-center min-h-11 px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
        >
          Kembali ke Galeri Proyek
        </Link>
      </div>
    );
  }

  const cs = project.caseStudy;
  const coverImage = project.image ? normalizeImageUrl(project.image) : null;
  const galleryPhotos = Array.isArray(project.gallery)
    ? project.gallery.map(normalizeImageUrl).filter(Boolean)
    : [];

  return (
    <div className="pt-24 pb-16 bg-stone-50 dark:bg-transparent min-h-[75vh] transition-colors duration-500">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            to="/proyek"
            className="inline-flex items-center min-h-11 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            &larr; Kembali ke Galeri Proyek
          </Link>
        </div>

        <article className="bg-white/95 dark:bg-stone-900/90 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 sm:p-10 space-y-8">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {project.categoryLabel}
              </span>
              {cs?.role && (
                <span className="text-stone-500 dark:text-stone-400">
                  Peran: {cs.role}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-stone-900 dark:text-white">
              {project.title}
            </h1>
            <p className="text-base text-stone-600 dark:text-stone-300 leading-relaxed">
              {project.desc}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {project.tech.join(' · ')}
            </p>
          </header>

          {project.youtubeId && (
            <div className="aspect-video w-full bg-black rounded-xl overflow-hidden">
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
            <div className="rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800">
              <img
                src={coverImage}
                alt={`Thumbnail ${project.title}`}
                width="1280"
                height="720"
                referrerPolicy="no-referrer"
                className="w-full h-auto"
              />
            </div>
          )}

          {galleryPhotos.length > 0 && (
            <ScrollReveal>
              <section className="space-y-4">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                Galeri Foto ({galleryPhotos.length})
              </h2>
              <div className="columns-1 sm:columns-2 gap-4 space-y-4">
                {galleryPhotos.map((photoUrl, idx) => (
                  <a
                    key={`${photoUrl}-${idx}`}
                    href={photoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block break-inside-avoid rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-950 group"
                  >
                    <img
                      src={photoUrl}
                      alt={`${project.title} - foto ${idx + 1}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                  </a>
                ))}
              </div>
              </section>
            </ScrollReveal>
          )}

          {cs && (
            <div className="divide-y divide-stone-200 dark:divide-stone-800">
              <ScrollReveal>
                <section className="py-6 space-y-2">
                <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                  1. Context &amp; Goals
                </h2>
                <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
                  {cs.context}
                </p>
                {cs.goals && (
                  <p className="text-sm text-stone-700 dark:text-stone-200 pt-1">
                    <strong>Tujuan:</strong> {cs.goals}
                  </p>
                )}
                </section>
              </ScrollReveal>

              <ScrollReveal>
                <section className="py-6 space-y-2">
                <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                  2. Problem Statement
                </h2>
                <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
                  {cs.problem}
                </p>
                {cs.problemSource && (
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    <strong>Sumber temuan:</strong> {cs.problemSource}
                  </p>
                )}
                </section>
              </ScrollReveal>

              <ScrollReveal>
                <section className="py-6 space-y-4">
                <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                  3. Solusi &amp; Proses Pengerjaan
                </h2>
                {cs.framework && (
                  <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                    {cs.framework}
                  </p>
                )}
                <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
                  {cs.solution}
                </p>

                {cs.userNeeds?.length > 0 && (
                  <div className="pt-2">
                    <h3 className="text-sm font-bold text-stone-900 dark:text-white mb-1.5">
                      Kebutuhan Pengguna
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-stone-600 dark:text-stone-300">
                      {cs.userNeeds.map((need) => (
                        <li key={need}>{need}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {cs.requirements?.length > 0 && (
                  <div className="pt-1">
                    <h3 className="text-sm font-bold text-stone-900 dark:text-white mb-1.5">
                      Kebutuhan Teknis
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-stone-600 dark:text-stone-300">
                      {cs.requirements.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
                </section>
              </ScrollReveal>

              {Array.isArray(cs.deliverables) && cs.deliverables.length > 0 && (
                <ScrollReveal>
                  <section className="py-6 space-y-6">
                  <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                    4. Deliverables
                  </h2>
                  {cs.deliverables.map((item, idx) => {
                    if (typeof item === 'string') {
                      return (
                        <p key={item} className="text-sm text-stone-600 dark:text-stone-300">
                          • {item}
                        </p>
                      );
                    }
                    return (
                      <figure key={item.title || idx} className="space-y-2.5">
                        {item.image && (
                          <div className="rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-950 p-2 flex justify-center">
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              className="max-h-100 w-auto rounded-lg object-contain"
                            />
                          </div>
                        )}
                        <figcaption className="space-y-0.5">
                          <h3 className="font-semibold text-stone-900 dark:text-white text-sm sm:text-base">
                            {item.title}
                          </h3>
                          <p className="text-sm text-stone-600 dark:text-stone-400">{item.desc}</p>
                        </figcaption>
                      </figure>
                    );
                  })}
                  </section>
                </ScrollReveal>
              )}

              <ScrollReveal>
                <section className="py-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-base font-bold text-stone-900 dark:text-white mb-1.5">
                    5. Tantangan &amp; Solusi
                  </h2>
                  <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    {cs.challenge}
                  </p>
                </div>
                <div>
                  <h2 className="text-base font-bold text-stone-900 dark:text-white mb-1.5">
                    Dampak (Impact)
                  </h2>
                  <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    {cs.impact}
                  </p>
                </div>
                </section>
              </ScrollReveal>
            </div>
          )}

          {(project.link || project.youtubeUrl || project.repoUrl) && (
            <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-wrap gap-3">
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center min-h-12 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                >
                  Buka Website
                </a>
              )}
              {project.youtubeUrl && (
                <a
                  href={project.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center min-h-12 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                >
                  Tonton di YouTube
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center min-h-12 px-5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 text-sm font-semibold transition-colors"
                >
                  Lihat Repositori GitHub
                </a>
              )}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
