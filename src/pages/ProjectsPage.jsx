import { useMemo, useState } from 'react';
import { useProjects } from '../context/ProjectsContext';
import ProjectCard from '../components/ProjectCard';
import { ScrollReveal } from '../components/LiveEditMotion';

export default function ProjectsPage() {
  const { projects, categories } = useProjects();
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProjects = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = activeFilter === 'all' || project.category === activeFilter;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        project.title.toLowerCase().includes(query) ||
        project.desc.toLowerCase().includes(query) ||
        project.tech.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [activeFilter, projects, searchTerm]);

  return (
    <div className="pt-20">
      <section className="py-12 md:py-16 bg-stone-50 dark:bg-transparent min-h-[75vh] transition-colors duration-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 pb-6 border-b border-stone-200 dark:border-stone-800">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-white mb-2">
                Galeri Proyek
              </h1>
              <p className="text-stone-600 dark:text-stone-400 max-w-xl text-sm sm:text-base">
                Karya terpilih di bidang web pendidikan, produksi video, dan fotografi.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter kategori proyek"
              >
                {categories.map((cat) => {
                  const selected = activeFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveFilter(cat.id)}
                      aria-pressed={selected}
                      className={
                        selected
                          ? 'px-3.5 py-2 min-h-11 rounded-lg text-sm font-semibold bg-indigo-600 text-white transition-colors'
                          : 'px-3.5 py-2 min-h-11 rounded-lg text-sm font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors'
                      }
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="project-search" className="sr-only">
                  Cari proyek atau alat
                </label>
                <input
                  type="search"
                  id="project-search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari proyek atau alat..."
                  className="w-full sm:w-52 min-h-11 px-3.5 py-2 rounded-lg bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-700 text-sm text-stone-800 dark:text-stone-100 placeholder-stone-400"
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-stone-500 dark:text-stone-400 mb-6" aria-live="polite">
            {filteredProjects.length > 0
              ? `Menampilkan ${filteredProjects.length} proyek.`
              : 'Tidak ada proyek yang cocok dengan pencarian atau filter.'}
          </p>

          {filteredProjects.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-stone-300 dark:border-stone-700 rounded-xl">
              <p className="text-stone-700 dark:text-stone-200 font-medium mb-1">
                Belum ada proyek yang cocok.
              </p>
              <p className="text-stone-500 dark:text-stone-400 text-sm">
                Coba ubah kata kunci atau pilih kategori &ldquo;Semua&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
              {filteredProjects.map((project, idx) => (
                <ScrollReveal key={project.id} delay={(idx % 2) * 90}>
                  <ProjectCard project={project} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
