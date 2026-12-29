import { useEffect, useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { profileData } from '../data/profile';

const navLinks = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/tentang', label: 'Tentang & Data' },
  { to: '/proyek', label: 'Proyek' },
  { to: '/kontak', label: 'Kontak' },
];

export default function Navbar({ isDark, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const desktopLinkClass = ({ isActive }) =>
    isActive
      ? 'text-indigo-600 dark:text-indigo-400 px-3 py-2 rounded-md text-sm font-semibold transition-colors'
      : 'text-stone-600 dark:text-stone-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-sm font-medium transition-colors';

  const mobileLinkClass = ({ isActive }) =>
    isActive
      ? 'block px-3 py-3 rounded-md text-base font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60'
      : 'block px-3 py-3 rounded-md text-base font-medium text-stone-700 dark:text-stone-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-stone-50 dark:hover:bg-stone-800';

  const ThemeIcon = () => (
    <>
      <svg
        className="w-5 h-5 text-yellow-500 dark:hidden"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
        />
      </svg>
      <svg
        className="w-5 h-5 text-indigo-400 hidden dark:block"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
        />
      </svg>
    </>
  );

  return (
    <header>
      <nav
        id="navbar"
        aria-label="Navigasi utama"
        className="fixed top-0 w-full z-50 glass-panel shadow-sm transition-all duration-300"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="shrink-0 flex items-center">
              <Link
                to="/"
                className="font-bold text-xl tracking-tight text-indigo-900 dark:text-indigo-400 transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                {profileData.brandMark}
                <span className="text-indigo-500">.</span>
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-6">
              {navLinks.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={desktopLinkClass}>
                  {item.label}
                </NavLink>
              ))}

              <button
                type="button"
                onClick={onToggleTheme}
                aria-pressed={isDark}
                aria-label={isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
                className="p-2.5 min-w-[44px] min-h-[44px] rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors flex items-center justify-center"
              >
                <ThemeIcon />
              </button>
            </div>

            <div className="md:hidden flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-pressed={isDark}
                aria-label={isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
                className="p-2.5 min-w-[44px] min-h-[44px] rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors flex items-center justify-center"
              >
                <ThemeIcon />
              </button>

              <button
                ref={menuBtnRef}
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label="Buka menu navigasi"
                className="text-stone-700 dark:text-stone-200 hover:text-indigo-600 px-3 py-2 min-h-[44px] rounded-lg border border-stone-200 dark:border-stone-700 text-sm font-medium flex items-center gap-1.5"
              >
                <span aria-hidden="true">☰</span>
                <span>Menu</span>
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-700"
          >
            <div className="px-3 pt-2 pb-3 space-y-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={mobileLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
