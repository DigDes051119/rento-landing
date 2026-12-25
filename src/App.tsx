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
import {
  LiquidGlassHeader,
  type LangValue,
} from './components/LiquidGlassHeader';
import { RealisticSnowfall } from './components/RealisticSnowfall';
import { SiteFooter } from './components/SiteFooter';
import { MobileHeader } from './mobile/MobileHeader';
import { MobileLanding } from './mobile/MobileLanding';
import { TRANSLATIONS } from './i18n/translations';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

const loadIPhone3D = () => import('./components/IPhone3D');
const IPhone3D = lazy(() =>
  loadIPhone3D().then((m) => ({ default: m.IPhone3D }))
);

export default function App() {
  const isMobile = useIsMobile();
  const { scrollYProgress } = useScroll();
  // Map Blocks 1-3 to [0..0.422] (~971vh), Block 4 to [0.395..0.685] (~667vh), Block 5 to [0.678..0.835] (~361vh), Block 6 to [0.837..0.903] (~152vh), Block 7 (FAQ) to [0.901..0.962] (~140vh), Block 8 (CTA) to [0.961..1.0] (~90vh, 1 scroll to footer)
  const b123Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, v / 0.422)
  );
  const b4Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.395) / 0.29))
  );
  const b5Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.678) / 0.157))
  );
  const b6Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.837) / 0.066))
  );
  const b7Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.901) / 0.061))
  );
  const b8Progress = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.961) / 0.039))
  );
  const [mount3D, setMount3D] = useState(false);
  const [logoDocked, setLogoDocked] = useState(false);
  const [b6Visible, setB6Visible] = useState(false);
  const [b7Visible, setB7Visible] = useState(false);
  const [b8Visible, setB8Visible] = useState(false);
  const [warmStage, setWarmStage] = useState(0);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [lang, setLang] = useState<LangValue>('RU');
  const [stageTransitioning, setStageTransitioning] = useState(false);
  const [navJumpId, setNavJumpId] = useState(0);
  const navTimersRef = useRef<number[]>([]);

  const handleToggleSnow = useCallback(() => {
    setSnowEnabled((prev) => !prev);
  }, []);

  const handleNavigateSectionId = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleNavigateSection = useCallback(
    (entryProgress: number, settleProgress: number) => {
      navTimersRef.current.forEach((id) => window.clearTimeout(id));
      navTimersRef.current = [];
      setWarmStage(6);
      setStageTransitioning(true);

      const t1 = window.setTimeout(() => {
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        scrollToImmediate(entryProgress * maxScroll);
        setNavJumpId((id) => id + 1);

        window.requestAnimationFrame(() => {
          setStageTransitioning(false);
          if (Math.abs(settleProgress - entryProgress) > 0.001) {
            scrollToSmooth(settleProgress * maxScroll, 0.32);
          }
        });
      }, 85);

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
    const meta = TRANSLATIONS[lang].meta;
    document.documentElement.lang = meta.htmlLang;
    document.title = meta.title;
  }, [lang]);

  useEffect(() => {
    // Dock loader logo directly into header pill after drawing completes (faster on mobile)
    const dockTimer = window.setTimeout(
      () => setLogoDocked(true),
      isMobile ? 1650 : 3400
    );
    if (isMobile) {
      const mobilePrefetchTimer = window.setTimeout(() => {
        loadIPhone3D();
      }, 250);
      return () => {
        window.clearTimeout(dockTimer);
        window.clearTimeout(mobilePrefetchTimer);
      };
    }
    // Start downloading 3D chunk + preloading model/textures early during the lightweight SVG loader
    const prefetchTimer = window.setTimeout(() => {
      loadIPhone3D();
    }, 650);
    // Compile Three.js WebGL shaders & upload phone textures behind the white LogoDrawLoader before Hero starts!
    const warmTimer = window.setTimeout(() => {
      setMount3D(true);
    }, 1750);

    // Stagger hidden section mounts ONE AT A TIME across idle frames so no single frame ever spikes!
    const stageTimers: number[] = [];
    for (let s = 1; s <= 6; s++) {
      const tid = window.setTimeout(() => {
        const step = () =>
          setWarmStage((prev) => (prev >= s ? prev : s));
        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(step, { timeout: 400 });
        } else {
          step();
        }
      }, 750 + s * 240);
      stageTimers.push(tid);
    }

    // Idle-warm key WebP & SVG assets one-by-one in small staggered batches
    const idleImages = [
      '/images/block-5/vector-65.svg',
      '/images/block-5/vector-65-frame2.svg',
      '/images/block-5/vector-72.svg',
      '/images/block-5/step-1.webp',
      '/images/block-5/step-1-top.webp',
      '/images/block-5/step-2.webp',
      '/images/block-5/step-2-top.webp',
      '/images/block-5/step-3-new.webp',
      '/images/block-5/step-3-new-top.webp',
      '/images/block-5/step-3.webp',
      '/images/block-5/step-3-top.webp',
      '/images/block-5/step-4.webp',
      '/images/block-5/step-4-top.webp',
      '/images/block-6/title-katalog.svg',
      '/images/block-6/title-inventarya.svg',
      '/images/block-6/card-1.svg',
      '/images/block-6/card-2.svg',
      '/images/block-6/card-3.svg',
      '/images/block-7/faq.svg',
      '/images/block-7/group-85.svg',
      '/images/block-8/ski-equipment.webp',
      '/images/block-8/snow-cap.svg',
    ];
    let imgIdx = 0;
    let imgTimer = 0;
    const pumpNextImage = () => {
      if (imgIdx >= idleImages.length) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = idleImages[imgIdx++];
      imgTimer = window.setTimeout(pumpNextImage, 90);
    };
    const warmImagesTimer = window.setTimeout(pumpNextImage, 2300);

    const unsub = scrollYProgress.on('change', (v) => {
      if (v > 0.001) {
        loadIPhone3D();
        setMount3D(true);
      }
      if (v > 0.05) setWarmStage((prev) => (prev >= 1 ? prev : 1));
      if (v > 0.25) setWarmStage((prev) => (prev >= 2 ? prev : 2));
      if (v > 0.5) setWarmStage((prev) => (prev >= 3 ? prev : 3));
      if (v > 0.7) setWarmStage(6);
    });
    return () => {
      window.clearTimeout(dockTimer);
      window.clearTimeout(prefetchTimer);
      window.clearTimeout(warmTimer);
      window.clearTimeout(warmImagesTimer);
      window.clearTimeout(imgTimer);
      stageTimers.forEach((id) => window.clearTimeout(id));
      unsub();
    };
  }, [scrollYProgress, isMobile]);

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

  if (isMobile) {
    return (
      <div className="relative min-h-screen w-full overflow-x-clip bg-white text-slate-900">
        <LogoDrawLoader docked={logoDocked} fast />
        <RealisticSnowfall enabled={snowEnabled} />
        <MobileHeader
          logoDocked={logoDocked}
          onNavigateId={handleNavigateSectionId}
          snowEnabled={snowEnabled}
          onToggleSnow={handleToggleSnow}
          lang={lang}
          onLangChange={setLang}
        />
        <main data-glass-ignore="" className="relative bg-white text-slate-900">
          {/* Persistent alternating plastic textures across all screens & footer */}
          <div
            className="pointer-events-none fixed inset-0 z-[35] h-full w-full opacity-40"
            style={{ contain: 'strict' }}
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
          <MobileLanding lang={lang} onNavigateId={handleNavigateSectionId} />
          <SiteFooter
            onNavigate={handleNavigateSection}
            onNavigateId={handleNavigateSectionId}
            lang={lang}
          />
        </main>
      </div>
    );
  }

  return (
    <SmoothScroll>
      <LogoDrawLoader docked={logoDocked} />
      <RealisticSnowfall enabled={snowEnabled} />
      <LiquidGlassHeader
        logoDocked={logoDocked}
        onNavigate={handleNavigateSection}
        snowEnabled={snowEnabled}
        onToggleSnow={handleToggleSnow}
        lang={lang}
        onLangChange={setLang}
      />
      <BottomEdgeWarp />
      <main data-glass-ignore="" className="relative bg-white text-slate-900">
        {/* Persistent alternating plastic textures across all screens & footer */}
        <div
          className="pointer-events-none fixed inset-0 z-[35] h-full w-full opacity-45"
          style={{ contain: 'strict' }}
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
        <div className="relative h-[2300vh]">
          <div className="sticky top-0 h-screen w-screen overflow-hidden">
            <motion.div
              animate={{
                opacity: stageTransitioning ? 0 : 1,
              }}
              transition={{ duration: 0.11, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-full"
            >
            {/* Hero block */}
            <div className="relative z-0 h-full w-full">
              <HeroFrame42 scrollYProgress={b123Progress} lang={lang} />
            </div>

            {/* Staggered pre-warmed section shells: mounted one-by-one in idle frames, 0 ms/frame when display:none */}
            {warmStage >= 1 && (
              <Block3Frame8168 scrollYProgress={b123Progress} lang={lang} />
            )}

            {warmStage >= 2 && (
              <Block4Frame106122 scrollYProgress={b4Progress} lang={lang} />
            )}

            {warmStage >= 3 && (
              <Block5Frame129122
                scrollYProgress={b5Progress}
                suppressed={b6Visible}
                lang={lang}
              />
            )}

            {warmStage >= 4 && (
              <Block6Frame138405
                scrollYProgress={b6Progress}
                onVisibleChange={setB6Visible}
                suppressed={b7Visible}
                resetSignal={navJumpId}
                lang={lang}
              />
            )}

            {warmStage >= 5 && (
              <Block7Frame169393
                scrollYProgress={b7Progress}
                suppressed={b6Visible || b8Visible}
                onVisibleChange={setB7Visible}
                resetSignal={navJumpId}
                lang={lang}
              />
            )}

            {warmStage >= 6 && (
              <Block8Frame175440
                scrollYProgress={b8Progress}
                suppressed={b7Visible}
                onVisibleChange={setB8Visible}
                resetSignal={navJumpId}
                lang={lang}
              />
            )}

            {/* 3D iPhone warmed once behind loader and kept mounted (frameloop="never" when off-screen, zero remount freeze) */}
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
        <SiteFooter onNavigate={handleNavigateSection} lang={lang} />
      </main>
    </SmoothScroll>
  );
}
