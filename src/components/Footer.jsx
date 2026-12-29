import { profileData } from '../data/profile';

export default function Footer() {
  return (
    <footer className="py-12 pb-24 md:pb-12 bg-stone-900 dark:bg-black/85 text-white border-t border-stone-800 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <p className="font-bold text-lg">{profileData.name}</p>
          <p className="text-sm text-stone-400">Guru Informatika, Visual Designer &amp; Content Creator</p>
        </div>

        <div className="flex flex-wrap justify-center gap-6 text-sm">
          {profileData.contacts.socials.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-300 hover:text-white transition-colors py-2"
            >
              {s.label}
            </a>
          ))}
        </div>

        <p className="text-sm text-stone-400">© 2026 {profileData.name}.</p>
      </div>
    </footer>
  );
}
