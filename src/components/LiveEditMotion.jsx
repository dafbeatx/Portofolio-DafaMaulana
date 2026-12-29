import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Running text dengan efek mengetik & menghapus + kursor editor berkedip
 */
export function TypedText({
  phrases = [
    'Guru Informatika',
    'Visual Designer',
    'Content Creator',
    'Dokumenter Mafindo Bogor',
    'Web Developer',
  ],
  typingSpeed = 65,
  deletingSpeed = 38,
  pauseMs = 1500,
}) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reducedMotion || phrases.length === 0) return undefined;

    const current = phrases[phraseIdx] || '';
    let delay = isDeleting ? deletingSpeed : typingSpeed;

    if (!isDeleting && charCount === current.length) {
      delay = pauseMs;
    } else if (isDeleting && charCount === 0) {
      delay = 260;
    }

    const timer = setTimeout(() => {
      if (!isDeleting && charCount < current.length) {
        setCharCount((c) => c + 1);
      } else if (!isDeleting && charCount === current.length) {
        setIsDeleting(true);
      } else if (isDeleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setIsDeleting(false);
        setPhraseIdx((i) => (i + 1) % phrases.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charCount, deletingSpeed, isDeleting, pauseMs, phraseIdx, phrases, reducedMotion, typingSpeed]);

  if (reducedMotion) {
    return <span>{phrases[0]}</span>;
  }

  const currentPhrase = phrases[phraseIdx] || '';
  const displayed = currentPhrase.slice(0, charCount);

  return (
    <span className="inline-flex items-center">
      <span className="bg-indigo-500/10 dark:bg-indigo-400/15 px-1.5 py-0.5 rounded text-indigo-700 dark:text-indigo-300 font-medium">
        {displayed}
      </span>
      <span
        aria-hidden="true"
        className="editor-caret inline-block w-0.5 h-[1.15em] ml-0.5 bg-indigo-600 dark:bg-indigo-400 align-middle"
      />
    </span>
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

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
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
  const [mode, setMode] = useState('idle'); // 'idle' | 'interactive' | 'text'

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return undefined;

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
      curX += (targetX - curX) * 0.28;
      curY += (targetY - curY) * 0.28;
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
      className="fixed top-0 left-0 z-100 pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-[width,height,border-radius,opacity] duration-150"
      style={{ willChange: 'transform' }}
    >
      {mode === 'text' ? (
        <span className="block w-0.5 h-5 bg-indigo-500/80 dark:bg-indigo-400/85 shadow-sm" />
      ) : mode === 'interactive' ? (
        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-indigo-500/70 bg-indigo-500/10 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300 translate-x-3 translate-y-3">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
          edit
        </span>
      ) : (
        <span className="block w-4 h-4 rounded-full border border-indigo-500/50 dark:border-indigo-400/50 bg-indigo-500/5" />
      )}
    </div>
  );
}
