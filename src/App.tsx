import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SmoothScroll } from './components/SmoothScroll';
import { LoaderFrame2 } from './components/LoaderFrame2';
import { HeroFrame42 } from './sections/HeroFrame42';
import { IPhone3D } from './components/IPhone3D';
import { BottomEdgeWarp } from './components/BottomEdgeWarp';
import { LiquidGlassHeader } from './components/LiquidGlassHeader';

export default function App() {
  const { scrollYProgress } = useScroll();
  const [mount3D, setMount3D] = useState(false);

  useEffect(() => {
    // Defer heavy WebGL iPhone mount until both loader AND hero entrance finish (or user scrolls)
    const timer = window.setTimeout(() => setMount3D(true), 7000);
    const unsub = scrollYProgress.on('change', (v) => {
      if (v > 0.02) setMount3D(true);
    });
    return () => {
      window.clearTimeout(timer);
      unsub();
    };
  }, [scrollYProgress]);

  const phoneOpacity = useTransform(scrollYProgress, (v) => {
    if (v <= 0.24) return 0;
    if (v >= 0.34) return 1;
    return (v - 0.24) / 0.1;
  });

  const phoneY = useTransform(scrollYProgress, (v) => {
    if (v <= 0.28) return '65vh';
    if (v >= 0.5) return '0vh';
    const t = (v - 0.28) / 0.22;
    return `${(1 - t) * 65}vh`;
  });

  const phonePointerEvents = useTransform(scrollYProgress, (v) =>
    v > 0.35 ? 'auto' : 'none'
  );

  return (
    <SmoothScroll>
      <LoaderFrame2 />
      <LiquidGlassHeader />
      <BottomEdgeWarp />
      <main className="bg-white text-slate-900">
        <div className="relative h-[280vh]">
          <div className="sticky top-0 h-screen w-screen overflow-hidden">
            {/* Hero block with persistent alternating textures */}
            <div className="relative z-0 h-full w-full">
              <HeroFrame42 scrollYProgress={scrollYProgress} />
            </div>

            {/* 3D iPhone appearing centered from the back, then rotating to screen (above textures) */}
            <motion.div
              className="absolute inset-0 z-40 flex items-center justify-center"
              style={{
                opacity: phoneOpacity,
                y: phoneY,
                pointerEvents: phonePointerEvents,
              }}
            >
              <div className="relative w-full max-w-4xl">
                {mount3D && <IPhone3D scrollYProgress={scrollYProgress} />}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </SmoothScroll>
  );
}
