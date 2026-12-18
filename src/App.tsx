import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SmoothScroll } from './components/SmoothScroll';
import { LogoDrawLoader } from './components/LogoDrawLoader';
import { HeroFrame42 } from './sections/HeroFrame42';
import { Block3Frame8168 } from './sections/Block3Frame8168';
import { Block4Frame106122 } from './sections/Block4Frame106122';
import { Block5Frame129122 } from './sections/Block5Frame129122';
import { BottomEdgeWarp } from './components/BottomEdgeWarp';
import { LiquidGlassHeader } from './components/LiquidGlassHeader';

const loadIPhone3D = () => import('./components/IPhone3D');
const IPhone3D = lazy(() =>
  loadIPhone3D().then((m) => ({ default: m.IPhone3D }))
);

export default function App() {
  const { scrollYProgress } = useScroll();
  // Map Blocks 1-3 to [0..0.442] (~972vh), Block 4 to [0.413..0.716] (~667vh), Block 5 to [0.71..1.0] (~638vh)
  const b123Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, v / 0.442)
  );
  const b4Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.413) / 0.303))
  );
  const b5Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.71) / 0.29))
  );
  const [mount3D, setMount3D] = useState(false);
  const [logoDocked, setLogoDocked] = useState(false);

  useEffect(() => {
    // Dock loader logo directly into header pill after drawing completes
    const dockTimer = window.setTimeout(() => setLogoDocked(true), 3400);
    // Start downloading 3D chunk + preloading model/textures early during the lightweight SVG loader
    const prefetchTimer = window.setTimeout(() => {
      loadIPhone3D();
    }, 900);
    // Pre-mount & compile lightweight WebGL iPhone right after hero entrance finishes (or immediately on scroll)
    const warmTimer = window.setTimeout(() => {
      setMount3D(true);
    }, 6200);
    const unsub = scrollYProgress.on('change', (v) => {
      if (v > 0.001) {
        loadIPhone3D();
        setMount3D(true);
      }
    });
    return () => {
      window.clearTimeout(dockTimer);
      window.clearTimeout(prefetchTimer);
      window.clearTimeout(warmTimer);
      unsub();
    };
  }, [scrollYProgress]);

  const phoneOpacity = useTransform(b123Progress, (v) => {
    if (v <= 0.14 || v >= 0.98) return 0;
    if (v < 0.2) return (v - 0.14) / 0.06;
    return 1;
  });

  const phoneVisibility = useTransform(b123Progress, (v) =>
    v <= 0.13 || v >= 0.985 ? 'hidden' : 'visible'
  );

  const phonePointerEvents = useTransform(b123Progress, (v) =>
    v > 0.2 && v < 0.935 ? 'auto' : 'none'
  );

  return (
    <SmoothScroll>
      <LogoDrawLoader docked={logoDocked} />
      <LiquidGlassHeader logoDocked={logoDocked} />
      <BottomEdgeWarp />
      <main data-glass-ignore="" className="bg-white text-slate-900">
        <div className="relative h-[2200vh]">
          <div className="sticky top-0 h-screen w-screen overflow-hidden">
            {/* Hero block */}
            <div className="relative z-0 h-full w-full">
              <HeroFrame42 scrollYProgress={b123Progress} />
            </div>

            {/* Block 3 (Figma 93:211 -> 94:234 -> 95:250) below plastic textures and 3D iPhone */}
            <Block3Frame8168 scrollYProgress={b123Progress} />

            {/* Block 4 (Figma 106:122 -> 112:140 -> 112:332 -> 113:374 -> 113:414 -> reverse draw-out) */}
            <Block4Frame106122 scrollYProgress={b4Progress} />

            {/* Block 5 (Figma 129:122) */}
            <Block5Frame129122 scrollYProgress={b5Progress} />

            {/* Persistent alternating plastic textures above ribbons & hero, below 3D iPhone */}
            <div
              className="pointer-events-none absolute inset-0 z-[35] h-full w-full opacity-45"
              data-node-id="33:1001"
              data-name="Plastic Texture Rectangle (10) 1"
            >
              <img
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                style={{ animation: 'frame-toggle-a 1s steps(1, end) infinite' }}
                src="/images/hero-4-2/plastic-texture.webp"
              />
              <img
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
                style={{ animation: 'frame-toggle-b 1s steps(1, end) infinite' }}
                src="/images/hero-4-2/plastic-texture-2.webp"
              />
            </div>

            {/* 3D iPhone appearing centered from the back, rotating to screen, then sliding up out of frame */}
            <motion.div
              className="absolute inset-0 z-40 flex items-center justify-center"
              style={{
                opacity: phoneOpacity,
                visibility: phoneVisibility,
                pointerEvents: phonePointerEvents,
              }}
            >
              <div className="relative h-full w-full">
                {mount3D && (
                  <Suspense fallback={null}>
                    <IPhone3D scrollYProgress={b123Progress} />
                  </Suspense>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </SmoothScroll>
  );
}
