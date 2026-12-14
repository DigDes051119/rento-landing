import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SmoothScroll } from './components/SmoothScroll';
import { LogoDrawLoader } from './components/LogoDrawLoader';
import { HeroFrame42 } from './sections/HeroFrame42';
import { IPhone3D } from './components/IPhone3D';
import { Block3Frame8168 } from './sections/Block3Frame8168';
import { BottomEdgeWarp } from './components/BottomEdgeWarp';
import { LiquidGlassHeader } from './components/LiquidGlassHeader';

export default function App() {
  const { scrollYProgress } = useScroll();
  const [mount3D, setMount3D] = useState(false);
  const [logoDocked, setLogoDocked] = useState(false);

  useEffect(() => {
    // Dock loader logo directly into header pill after drawing completes
    const dockTimer = window.setTimeout(() => setLogoDocked(true), 3400);
    // Warm up lightweight 3D iPhone right after loader finishes (or immediately on scroll)
    const warmTimer = window.setTimeout(() => setMount3D(true), 4200);
    const unsub = scrollYProgress.on('change', (v) => {
      if (v > 0.005) setMount3D(true);
    });
    return () => {
      window.clearTimeout(dockTimer);
      window.clearTimeout(warmTimer);
      unsub();
    };
  }, [scrollYProgress]);

  const phoneOpacity = useTransform(scrollYProgress, (v) => {
    if (v <= 0.14) return 0;
    if (v >= 0.2) return 1;
    return (v - 0.14) / 0.06;
  });

  const phoneY = useTransform(scrollYProgress, (v) => {
    if (v <= 0.16) return '65vh';
    if (v >= 0.3) return '0vh';
    const t = (v - 0.16) / 0.14;
    return `${(1 - t) * 65}vh`;
  });

  const phonePointerEvents = useTransform(scrollYProgress, (v) =>
    v > 0.2 ? 'auto' : 'none'
  );

  return (
    <SmoothScroll>
      <LogoDrawLoader docked={logoDocked} />
      <LiquidGlassHeader logoDocked={logoDocked} />
      <BottomEdgeWarp />
      <main className="bg-white text-slate-900">
        <div className="relative h-[620vh]">
          <div className="sticky top-0 h-screen w-screen overflow-hidden">
            {/* Hero block */}
            <div className="relative z-0 h-full w-full">
              <HeroFrame42 scrollYProgress={scrollYProgress} />
            </div>

            {/* Block 3 (Figma 93:211 -> 94:234) below plastic textures and 3D iPhone */}
            <Block3Frame8168 scrollYProgress={scrollYProgress} />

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
                src="/images/hero-4-2/plastic-texture.png"
              />
              <img
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
                style={{ animation: 'frame-toggle-b 1s steps(1, end) infinite' }}
                src="/images/hero-4-2/plastic-texture-2.png"
              />
            </div>

            {/* 3D iPhone appearing centered from the back, then rotating to screen (stays in block 3) */}
            <motion.div
              className="absolute inset-0 z-40 flex items-center justify-center"
              style={{
                opacity: phoneOpacity,
                y: phoneY,
                pointerEvents: phonePointerEvents,
              }}
            >
              <div className="relative h-full w-full">
                {mount3D && <IPhone3D scrollYProgress={scrollYProgress} />}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </SmoothScroll>
  );
}
