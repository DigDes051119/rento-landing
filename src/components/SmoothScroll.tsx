import { ReactNode, useEffect } from 'react';
import Lenis from 'lenis';

interface SmoothScrollProps {
  children: ReactNode;
}

let activeLenis: Lenis | null = null;

export function scrollToImmediate(top: number) {
  if (activeLenis) {
    activeLenis.scrollTo(top, { immediate: true, force: true });
  } else {
    window.scrollTo({ top, behavior: 'auto' });
  }
}

export function scrollToSmooth(top: number, duration = 0.55) {
  if (activeLenis) {
    activeLenis.scrollTo(top, { duration });
  } else {
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    activeLenis = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      if (activeLenis === lenis) activeLenis = null;
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
