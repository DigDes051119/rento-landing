import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  SmoothScroll,
  scrollToImmediate,
  scrollToSmooth,
} from './components/SmoothScroll';
import { LogoDrawLoader } from './components/LogoDrawLoader';
import { HeroFrame42 } from './sections/HeroFrame42';
import { Block3Frame8168 } from './sections/Block3Frame8168';
import { Block4Frame106122 } from './sections/Block4Frame106122';
import { Block5Frame129122 } from './sections/Block5Frame129122';
import { Block6Frame138405 } from './sections/Block6Frame138405';
import { Block7Frame169393 } from './sections/Block7Frame169393';
import { Block8Frame175440 } from './sections/Block8Frame175440';
import { BottomEdgeWarp } from './components/BottomEdgeWarp';
import { LiquidGlassHeader } from './components/LiquidGlassHeader';
import { RealisticSnowfall } from './components/RealisticSnowfall';
import { SiteFooter } from './components/SiteFooter';

const loadIPhone3D = () => import('./components/IPhone3D');
const IPhone3D = lazy(() =>
  loadIPhone3D().then((m) => ({ default: m.IPhone3D }))
);

export default function App() {
  const { scrollYProgress } = useScroll();
  // Map Blocks 1-3 to [0..0.381] (~971vh), Block 4 to [0.356..0.618] (~668vh), Block 5 to [0.611..0.753] (~362vh), Block 6 to [0.755..0.814] (~150vh), Block 7 (FAQ) to [0.813..0.965] (~388vh), Block 8 (CTA) to [0.964..1.0] (~92vh, 1 scroll to footer)
  const b123Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, v / 0.381)
  );
  const b4Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.356) / 0.262))
  );
  const b5Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.611) / 0.142))
  );
  const b6Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.755) / 0.059))
  );
  const b7Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.813) / 0.152))
  );
  const b8Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.964) / 0.036))
  );
  const [mount3D, setMount3D] = useState(false);
  const [logoDocked, setLogoDocked] = useState(false);
  const [b6Visible, setB6Visible] = useState(false);
  const [b7Visible, setB7Visible] = useState(false);
  const [b8Visible, setB8Visible] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(false);
  const [stageTransitioning, setStageTransitioning] = useState(false);
  const [navJumpId, setNavJumpId] = useState(0);
  const navTimersRef = useRef<number[]>([]);

  const handleNavigateSection = useCallback(
    (entryProgress: number, settleProgress: number) => {
      navTimersRef.current.forEach((id) => window.clearTimeout(id));
      navTimersRef.current = [];
      setStageTransitioning(true);

      const t1 = window.setTimeout(() => {
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        scrollToImmediate(entryProgress * maxScroll);
        setNavJumpId((id) => id + 1);

        // Give React + Framer Motion one settle beat while hidden before fading in
        const t2 = window.setTimeout(() => {
          setStageTransitioning(false);
          if (Math.abs(settleProgress - entryProgress) > 0.001) {
            scrollToSmooth(settleProgress * maxScroll, 0.55);
          }
        }, 60);
        navTimersRef.current.push(t2);
      }, 200);

      navTimersRef.current.push(t1);
    },
    []
  );

  useEffect(() => {
    return () => {
      navTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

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
      <RealisticSnowfall enabled={snowEnabled} />
      <LiquidGlassHeader
        logoDocked={logoDocked}
        onNavigate={handleNavigateSection}
        snowEnabled={snowEnabled}
        onToggleSnow={() => setSnowEnabled((prev) => !prev)}
      />
      <BottomEdgeWarp />
      <main data-glass-ignore="" className="relative bg-white text-slate-900">
        {/* Persistent alternating plastic textures across all screens & footer */}
        <div
          className="pointer-events-none fixed inset-0 z-[35] h-full w-full opacity-45"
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
        <div className="relative h-[2550vh]">
          <div className="sticky top-0 h-screen w-screen overflow-hidden">
            <motion.div
              animate={{
                opacity: stageTransitioning ? 0 : 1,
              }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-full"
            >
            {/* Hero block */}
            <div className="relative z-0 h-full w-full">
              <HeroFrame42 scrollYProgress={b123Progress} />
            </div>

            {/* Block 3 (Figma 93:211 -> 94:234 -> 95:250) below plastic textures and 3D iPhone */}
            <Block3Frame8168 scrollYProgress={b123Progress} />

            {/* Block 4 (Figma 106:122 -> 112:140 -> 112:332 -> 113:374 -> 113:414 -> reverse draw-out) */}
            <Block4Frame106122 scrollYProgress={b4Progress} />

            {/* Block 5 (Figma 129:122) */}
            <Block5Frame129122
              scrollYProgress={b5Progress}
              suppressed={b6Visible}
            />

            {/* Block 6 (Figma 138:405) */}
            <Block6Frame138405
              scrollYProgress={b6Progress}
              onVisibleChange={setB6Visible}
              suppressed={b7Visible}
              resetSignal={navJumpId}
            />

            {/* Block 7 — FAQ (Figma 169:393) */}
            <Block7Frame169393
              scrollYProgress={b7Progress}
              suppressed={b6Visible || b8Visible}
              onVisibleChange={setB7Visible}
              resetSignal={navJumpId}
            />

            {/* Block 8 — Final CTA (Figma 175:440) */}
            <Block8Frame175440
              scrollYProgress={b8Progress}
              suppressed={b7Visible}
              onVisibleChange={setB8Visible}
              resetSignal={navJumpId}
            />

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
            </motion.div>
          </div>
        </div>
        <SiteFooter onNavigate={handleNavigateSection} />
      </main>
    </SmoothScroll>
  );
}
