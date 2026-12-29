import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Efek teks diketik satu kali seperti sedang diedit, dengan kursor berkedip
 */
export function LiveEditHeadline({ text = 'Dafa Maulana', speed = 75 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    const interval = setInterval(() => {
      setCount((prev) => {
        if (prev >= text.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <span className="inline-flex items-center">
      <span>{text.slice(0, count)}</span>
      <span
        aria-hidden="true"
        className="editor-caret inline-block w-[3px] h-[0.95em] ml-1 bg-indigo-500 dark:bg-indigo-400 align-middle"
      />
    </span>
  );
}

/**
 * Running text halus gaya bar status editor
 */
export function EditorRunningText({
  items = [
    'Video Dokumenter',
    'Photography',
    'Desain Visual',
    'Web Pendidikan',
    'Guru Informatika',
    'Mafindo Bogor',
  ],
}) {
  const track = [...items, ...items];

  return (
    <div
      aria-label="Bidang karya berjalan"
      className="w-full overflow-hidden border-y border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-950/60 py-2.5"
    >
      <div className="editor-marquee flex w-max items-center gap-8 text-xs sm:text-sm font-medium text-stone-600 dark:text-stone-300">
        {track.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-3 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
            <span>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Animasi masuk saat elemen di-scroll ke layar, seolah baru diedit/ditempelkan
 */
export function ScrollReveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            requestAnimationFrame(() => setVisible(true));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`edit-reveal ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Animasi transisi setiap pindah halaman + garis penyapu editor di bagian atas
 */
export function PageTransitionWrapper({ children }) {
  const { pathname } = useLocation();

  return (
    <div key={pathname} className="page-edit-enter relative">
      <div aria-hidden="true" className="page-edit-sweep" />
      {children}
    </div>
  );
}

/**
 * Indikator kursor editor halus untuk perangkat desktop (pointer halus)
 */
export function EditCursorOverlay() {
  const dotRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState('idle');

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return undefined;

    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = null;

    const handleMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;

      const el = e.target;
      if (el instanceof Element) {
        if (el.closest('a, button, summary, [role="button"], select')) {
          setMode('interactive');
        } else if (el.closest('input, textarea, p, h1, h2, h3, li')) {
          setMode('text');
        } else {
          setMode('idle');
        }
      }
    };

    const handleLeave = () => {
      targetX = -100;
      targetY = -100;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.3;
      curY += (targetY - curY) * 0.3;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-100 pointer-events-none -translate-x-1/2 -translate-y-1/2"
      style={{ willChange: 'transform' }}
    >
      {mode === 'text' ? (
        <span className="block w-0.5 h-5 bg-indigo-500 dark:bg-indigo-400 shadow-sm" />
      ) : mode === 'interactive' ? (
        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-indigo-500/80 bg-indigo-500/15 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300 translate-x-3 translate-y-3">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
          edit
        </span>
      ) : (
        <span className="block w-4 h-4 rounded-full border border-indigo-500/60 dark:border-indigo-400/60 bg-indigo-500/10" />
      )}
    </div>
  );
}
