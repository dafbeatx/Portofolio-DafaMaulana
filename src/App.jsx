import { Suspense, lazy, useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import CyberPatternBg from './components/CyberPatternBg';
import { EditCursorOverlay, PageTransitionWrapper } from './components/LiveEditMotion';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ContactPage from './pages/ContactPage';
import { ProjectsProvider } from './context/ProjectsContext';
import { EducationProvider } from './context/EducationContext';
import { OrganizationsProvider } from './context/OrganizationsContext';
import { WorkHistoryProvider } from './context/WorkHistoryContext';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function getInitialDark() {
  const saved = localStorage.getItem('color-theme');
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export default function App() {
  const [isDark, setIsDark] = useState(getInitialDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('color-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  return (
    <ProjectsProvider>
      <EducationProvider>
        <OrganizationsProvider>
          <WorkHistoryProvider>
            <HashRouter>
        <ScrollToTop />
        <div className="relative isolate min-h-screen flex flex-col">
          <CyberPatternBg />
          <EditCursorOverlay />
          <Navbar isDark={isDark} onToggleTheme={toggleTheme} />
          <main className="grow">
            <Suspense
              fallback={
                <div className="pt-28 pb-16 text-center text-stone-500 dark:text-stone-400">
                  Memuat halaman...
                </div>
              }
            >
              <PageTransitionWrapper>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/tentang" element={<AboutPage isDark={isDark} />} />
                  <Route path="/proyek" element={<ProjectsPage />} />
                  <Route path="/proyek/:slug" element={<ProjectDetailPage />} />
                  <Route path="/kontak" element={<ContactPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </PageTransitionWrapper>
            </Suspense>
          </main>
          <Footer />
          <FloatingWhatsApp />
        </div>
          </HashRouter>
          </WorkHistoryProvider>
        </OrganizationsProvider>
      </EducationProvider>
    </ProjectsProvider>
  );
}
