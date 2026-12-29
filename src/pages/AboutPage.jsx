import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { profileData } from '../data/profile';
import { useProjects } from '../context/ProjectsContext';
import { useEducation } from '../context/EducationContext';
import { useOrganizations } from '../context/OrganizationsContext';
import { useWorkHistory } from '../context/WorkHistoryContext';
import { SkillsRadarChart, ToolsBarChart } from '../components/SkillCharts';
import { ScrollReveal } from '../components/LiveEditMotion';
import { normalizeImageUrl } from '../utils/projectsSerializer';

function TimelineSection({ title, subtitle, items, emptyText, fallbackChar, sectionClassName }) {
  return (
    <section className={sectionClassName}>
      <ScrollReveal className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-stone-900 dark:text-white">{title}</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">{subtitle}</p>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400 py-6 border-y border-stone-200 dark:border-stone-800">
            {emptyText}
          </p>
        ) : (
          <div className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800">
            {items.map((item) => {
              const logoSrc = item.logo ? normalizeImageUrl(item.logo) : null;
              const initial = (item.institution || fallbackChar).trim().charAt(0).toUpperCase();
              const noteLines = String(item.description || '')
                .split('\n')
                .map((line) => line.replace(/^\s*(?:\d+[.)]|[-•*])\s*/, '').trim())
                .filter(Boolean);

              return (
                <article key={item.id} className="py-6 flex items-start gap-4 sm:gap-5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                    {logoSrc ? (
                      <img
                        src={logoSrc}
                        alt={`Logo ${item.institution}`}
                        width="56"
                        height="56"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                        {initial}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                      <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white">
                        {item.institution}
                      </h3>
                      {item.period && (
                        <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 shrink-0">
                          {item.period}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                      {item.degree}
                    </p>
                    {noteLines.length === 1 && (
                      <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed pt-1">
                        {noteLines[0]}
                      </p>
                    )}
                    {noteLines.length > 1 && (
                      <ul className="pt-1.5 space-y-1 text-sm text-stone-600 dark:text-stone-400 list-disc pl-5">
                        {noteLines.map((line, i) => (
                          <li key={i} className="leading-relaxed">
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </ScrollReveal>
    </section>
  );
}

export default function AboutPage({ isDark }) {
  const { projects } = useProjects();
  const { educationList } = useEducation();
  const { organizationList } = useOrganizations();
  const { workHistoryList } = useWorkHistory();

  const stats = useMemo(() => {
    const uniqueTools = new Set();
    const activeCategories = new Set();
    projects.forEach((p) => {
      if (p.category) activeCategories.add(p.category);
      (p.tech || []).forEach((t) => uniqueTools.add(t.trim().toLowerCase()));
    });
    return {
      projectCount: projects.length,
      toolCount: uniqueTools.size,
      categoryCount: activeCategories.size,
    };
  }, [projects]);

  return (
    <div className="pt-20">
      <section className="py-12 md:py-16 bg-white/90 dark:bg-stone-950/70 border-b border-stone-200 dark:border-stone-800/80 transition-colors duration-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-white mb-3">
              Profil &amp; Analisis Keahlian
            </h1>
            <p className="text-stone-600 dark:text-stone-400 max-w-2xl text-sm sm:text-base">
              Latar belakang profesional dan peta kompetensi yang dihitung langsung dari proyek yang tercatat di portofolio.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <ScrollReveal className="space-y-6">
              <div className="space-y-4">
                {profileData.bio.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-base sm:text-lg leading-relaxed text-stone-700 dark:text-stone-300"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-200 dark:border-stone-800">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                    {stats.projectCount}
                  </div>
                  <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1">
                    Karya Tercatat
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                    {stats.categoryCount}
                  </div>
                  <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1">
                    Kategori Aktif
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                    {stats.toolCount}
                  </div>
                  <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1">
                    Tools Digunakan
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100} className="p-4 sm:p-6 rounded-2xl bg-stone-50/80 dark:bg-stone-900/75 border border-stone-200 dark:border-stone-800">
              <h2 className="text-base font-semibold text-stone-800 dark:text-stone-200 mb-4 text-center">
                Peta Kompetensi (Radar Skill)
              </h2>
              <SkillsRadarChart isDark={isDark} />
              <p className="text-center text-xs text-stone-500 dark:text-stone-400 mt-3">
                Dihitung otomatis dari {stats.projectCount} karya aktif (otomatis berubah saat menambah proyek di /admin).
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <TimelineSection
        title="Riwayat Pekerjaan"
        subtitle="Pengalaman kerja dan peran profesional yang pernah maupun sedang dijalani."
        items={workHistoryList}
        emptyText="Riwayat pekerjaan belum ditambahkan."
        fallbackChar="K"
        sectionClassName="py-14 bg-white/75 dark:bg-stone-950/50 border-b border-stone-200 dark:border-stone-800/80 transition-colors duration-500"
      />

      <TimelineSection
        title="Pendidikan"
        subtitle="Riwayat pendidikan formal dan kegiatan organisasi sekolah."
        items={educationList}
        emptyText="Riwayat pendidikan belum ditambahkan."
        fallbackChar="P"
        sectionClassName="py-14 bg-white/90 dark:bg-stone-950/70 border-b border-stone-200 dark:border-stone-800/80 transition-colors duration-500"
      />

      <TimelineSection
        title="Organisasi"
        subtitle="Keterlibatan aktif dan peran kepengurusan organisasi."
        items={organizationList}
        emptyText="Pengalaman organisasi belum ditambahkan."
        fallbackChar="O"
        sectionClassName="py-14 bg-white/75 dark:bg-stone-950/50 border-b border-stone-200 dark:border-stone-800/80 transition-colors duration-500"
      />

      <section className="py-14 bg-stone-50 dark:bg-transparent transition-colors duration-500">
        <ScrollReveal className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-stone-900 dark:text-white">
              Analisis Penggunaan Tools
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5">
              Frekuensi penggunaan teknologi dari daftar proyek aktif.
            </p>
          </div>
          <ToolsBarChart isDark={isDark} />

          <div className="mt-10 text-center">
            <Link
              to="/proyek"
              className="inline-flex items-center min-h-12 px-6 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              Lihat Penerapannya di Galeri Proyek
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
