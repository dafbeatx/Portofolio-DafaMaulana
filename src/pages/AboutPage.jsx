import { Link } from 'react-router-dom';
import { profileData } from '../data/profile';
import { SkillsRadarChart, ToolsBarChart } from '../components/SkillCharts';
import { ScrollReveal } from '../components/LiveEditMotion';

export default function AboutPage({ isDark }) {
  return (
    <div className="pt-20">
      <section className="py-12 md:py-16 bg-white/90 dark:bg-stone-950/70 border-b border-stone-200 dark:border-stone-800/80 transition-colors duration-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-white mb-3">
              Profil &amp; Analisis Keahlian
            </h1>
            <p className="text-stone-600 dark:text-stone-400 max-w-2xl text-sm sm:text-base">
              Latar belakang profesional dan peta kompetensi di bidang pendidikan, visual, serta pengembangan web.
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

              <div className="grid grid-cols-2 gap-6 pt-6 border-t border-stone-200 dark:border-stone-800">
                {profileData.quickStats.map((stat) => (
                  <div key={stat.label}>
                    <div className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100} className="p-4 sm:p-6 rounded-2xl bg-stone-50/80 dark:bg-stone-900/75 border border-stone-200 dark:border-stone-800">
              <h2 className="text-base font-semibold text-stone-800 dark:text-stone-200 mb-4 text-center">
                Peta Kompetensi (Radar Skill)
              </h2>
              <SkillsRadarChart isDark={isDark} />
              <p className="text-center text-xs text-stone-500 dark:text-stone-400 mt-3">
                Penilaian mandiri terhadap efisiensi penggunaan alat (termasuk Photography).
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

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
