import { lazy, memo, Suspense, useEffect, useId, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../i18n/translations';
import { useGyroParallax } from './useGyroParallax';

const IPhone3D = lazy(() =>
  import('../components/IPhone3D').then((m) => ({ default: m.IPhone3D }))
);

interface MobileLandingProps {
  lang: Lang;
  onNavigateId: (sectionId: string) => void;
}

const PROBLEM_PHOTOS = [
  '/images/block-4/card-1-photo.webp',
  '/images/block-4/card-2-photo.webp',
  '/images/block-4/card-3-photo.webp',
  '/images/block-4/card-4-photo.webp',
] as const;

const STEP_IMAGES = [
  '/images/block-5/step-1.webp',
  '/images/block-5/step-2.webp',
  '/images/block-5/step-3-new.webp',
  '/images/block-5/step-3.webp',
  '/images/block-5/step-4.webp',
] as const;

const EQUIPMENT_ICONS = [
  '/images/block-6/icon-1.svg',
  '/images/block-6/icon-2.svg',
  '/images/block-6/icon-3.svg',
] as const;

const REVEAL_VIEWPORT = { once: true, amount: 0.16 } as const;
const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;
const HERO_START_DELAY = 1.75; // Starts right as the faster mobile loader dissolves

function buildMarkerZigzag(w: number, h: number, reverse = false) {
  const steps = 6;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = reverse ? w * (1 - t) : w * t;
    const y = i % 2 === 0 ? -h * 0.15 : h * 1.15;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

interface MobileDrawnRibbonProps {
  d: string;
  viewBox: string;
  width: number;
  height: number;
  title: string;
  body: string;
  accentSrc: string;
  accentClassName: string;
  textWrapClassName: string;
  textAlignClassName: string;
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
  exitStart: number;
  exitEnd: number;
  reverse?: boolean;
}

function MobileDrawnRibbon({
  d,
  viewBox,
  width,
  height,
  title,
  body,
  accentSrc,
  accentClassName,
  textWrapClassName,
  textAlignClassName,
  scrollYProgress,
  start,
  end,
  exitStart,
  exitEnd,
  reverse = false,
}: MobileDrawnRibbonProps) {
  const clipId = useId();
  const progress = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - start) / (end - start)));
    const exit =
      v <= exitStart
        ? 1
        : Math.max(0, 1 - (v - exitStart) / (exitEnd - exitStart));
    return enter * exit;
  });

  const visibility = useTransform(progress, (p) =>
    p <= 0.002 ? 'hidden' : 'visible'
  );
  const markerDisplay = useTransform(progress, (p) =>
    p <= 0.2 || p >= 0.995 ? 'none' : 'inline'
  );
  const outlineDisplay = useTransform(progress, (p) =>
    p <= 0.002 || p >= 0.995 ? 'none' : 'inline'
  );
  const outlineLength = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, p / 0.45))
  );
  const fillLength = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, (p - 0.22) / 0.78))
  );
  const solidOpacity = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, (p - 0.85) / 0.15))
  );

  // Diagonal wipe reveal & reverse un-wipe matching desktop Block3Frame8168
  const textClip = useTransform(progress, (p) => {
    const wipe = Math.min(1, Math.max(0, (p - 0.35) / 0.55)) * 118;
    if (!reverse) {
      const top = Math.min(100, wipe);
      const bot = Math.max(0, Math.min(100, wipe - 18));
      return `polygon(0% 0%, ${top.toFixed(1)}% 0%, ${bot.toFixed(1)}% 100%, 0% 100%)`;
    }
    const top = Math.max(0, 100 - wipe);
    const bot = Math.min(100, Math.max(0, 100 - (wipe - 18)));
    return `polygon(${top.toFixed(1)}% 0%, 100% 0%, 100% 100%, ${bot.toFixed(1)}% 100%)`;
  });

  const accentClip = useTransform(progress, (p) => {
    const a = Math.min(1, Math.max(0, (p - 0.5) / 0.4));
    const pct = ((1 - a) * 100).toFixed(1);
    return reverse ? `inset(0 0 0 ${pct}%)` : `inset(0 ${pct}% 0 0)`;
  });

  const markerPath = buildMarkerZigzag(width, height, reverse);
  const strokeWidth = Math.max(width / 3.4, height * 0.95);

  return (
    <motion.div
      className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-full max-w-[560px]"
      style={{ visibility }}
    >
      <motion.img
        src={accentSrc}
        alt=""
        aria-hidden="true"
        className={accentClassName}
        style={{ clipPath: accentClip }}
      />
      <div className="relative flex min-h-[132px] w-full flex-col justify-center px-6 py-5 sm:min-h-[156px] sm:px-10 sm:py-6">
        <svg
          viewBox={viewBox}
          preserveAspectRatio="none"
          className="absolute inset-0 block size-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <clipPath id={clipId}>
              <path d={d} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <motion.path
              d={markerPath}
              stroke="#007DE4"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pathLength: fillLength, display: markerDisplay }}
            />
          </g>
          <motion.path d={d} fill="#007DE4" style={{ opacity: solidOpacity }} />
          <motion.path
            d={d}
            fill="none"
            stroke="#007DE4"
            strokeWidth="4"
            strokeLinejoin="round"
            style={{ pathLength: outlineLength, display: outlineDisplay }}
          />
        </svg>

        <motion.div
          className={`relative z-10 ${textWrapClassName} ${textAlignClassName} text-white`}
          style={{ clipPath: textClip }}
        >
          <p className="text-[20px] font-bold uppercase leading-[1.08] sm:text-[26px]">
            {title}
          </p>
          <p className="mt-1.5 whitespace-pre-line text-[15px] font-normal uppercase leading-[1.15] text-white/95 sm:text-[18px]">
            {body}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

function MobileAdvantagesSection({
  lang,
  gyroX,
  gyroY,
}: {
  lang: Lang;
  gyroX: MotionValue<number>;
  gyroY: MotionValue<number>;
}) {
  const t = TRANSLATIONS[lang];
  const sectionRef = useRef<HTMLElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [is3DVisible, setIs3DVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMount3D(true);
      setIs3DVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMount3D(true);
          setIs3DVisible(true);
        } else {
          setIs3DVisible(false);
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(el);

    // Idle fallback so 3D chunk warms softly after Hero is already visible
    const idleTimer = window.setTimeout(() => setMount3D(true), 1800);

    return () => {
      observer.disconnect();
      window.clearTimeout(idleTimer);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const phoneParallaxX = useTransform(gyroX, [-1, 1], [-10, 10]);
  const phoneParallaxY = useTransform(gyroY, [-1, 1], [-6, 6]);
  const ribbonsParallaxX = useTransform(gyroX, [-1, 1], [10, -10]);
  const ribbonsParallaxY = useTransform(gyroY, [-1, 1], [6, -6]);

  return (
    <section
      ref={sectionRef}
      id="advantages"
      className="relative z-[40] h-[320vh] w-full scroll-mt-0"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Full-screen real 3D iPhone layer (deferred until near viewport or idle, paused when off-screen) */}
        <motion.div
          className="absolute inset-0 z-10"
          style={{ x: phoneParallaxX, y: phoneParallaxY }}
        >
          {mount3D && (
            <Suspense fallback={null}>
              <IPhone3D
                scrollYProgress={scrollYProgress}
                mobileMode
                active={is3DVisible}
                className="h-full w-full cursor-grab active:cursor-grabbing"
              />
            </Suspense>
          )}
        </motion.div>

        {/* Bottom stage slot for the 3 comic ink-outline -> marker-fill ribbons */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[6svh] z-20 px-3 sm:bottom-[7svh] sm:px-6"
          style={{ x: ribbonsParallaxX, y: ribbonsParallaxY }}
        >
          <div className="relative h-[160px] w-full sm:h-[180px]">
            {/* Ribbon 1 — QR pickup */}
            <MobileDrawnRibbon
              d="M1246.5 381.084L1221.21 0.565592L489.5 97.2486L474 119.566L318.5 139.066L252.5 128.564L0.5 161.861V395.566L1246.5 381.084Z"
              viewBox="0 0 1247.03 396.071"
              width={1247}
              height={396}
              title={t.block3.ribbon1Title}
              body={t.block3.ribbon1Body}
              accentSrc="/images/block-3/accent-3.svg"
              accentClassName="pointer-events-none absolute -top-5 right-5 z-10 h-7 w-auto sm:-top-6 sm:h-8"
              textWrapClassName="-rotate-[2.5deg]"
              textAlignClassName="text-center"
              scrollYProgress={scrollYProgress}
              start={0.32}
              end={0.42}
              exitStart={0.5}
              exitEnd={0.55}
            />

            {/* Ribbon 2 — Deposit & refund */}
            <MobileDrawnRibbon
              d="M1202.69 0.5068L1178.67 269.507L832.689 246.507L794.689 262.002L0.689057 204.86L67.6804 14.5311L714.189 6.54275L730.189 25.5068H848.689L873.689 4.57195L1202.69 0.5068Z"
              viewBox="0 0 1203.24 270.038"
              width={1203}
              height={270}
              title={t.block3.ribbon2Title}
              body={t.block3.ribbon2Body}
              accentSrc="/images/block-3/accent-2.svg"
              accentClassName="pointer-events-none absolute -bottom-3 left-6 z-10 h-4 w-auto sm:-bottom-3.5 sm:h-5"
              textWrapClassName="rotate-[2deg]"
              textAlignClassName="text-center"
              scrollYProgress={scrollYProgress}
              start={0.52}
              end={0.62}
              exitStart={0.7}
              exitEnd={0.75}
              reverse
            />

            {/* Ribbon 3 — Works offline */}
            <MobileDrawnRibbon
              d="M9.49331 0.530801L1054.49 65.2655L1034.99 286.531H406.993V263.531H287.493L247.493 286.531H29.5073L0.507292 257.531L9.49331 0.530801Z"
              viewBox="0 0 1055.04 287.031"
              width={1055}
              height={287}
              title={t.block3.ribbon3Title}
              body={t.block3.ribbon3Body}
              accentSrc="/images/block-3/accent-1.svg"
              accentClassName="pointer-events-none absolute -top-6 left-4 z-10 h-8 w-auto sm:-top-7 sm:h-9"
              textWrapClassName="rotate-[2deg]"
              textAlignClassName="text-center"
              scrollYProgress={scrollYProgress}
              start={0.72}
              end={0.82}
              exitStart={0.92}
              exitEnd={0.98}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export const MobileLanding = memo(function MobileLanding({
  lang,
  onNavigateId: _onNavigateId,
}: MobileLandingProps) {
  const t = TRANSLATIONS[lang];
  const [activeStep, setActiveStep] = useState(0);
  const [activeFaq, setActiveFaq] = useState<number>(0);

  const { gyroX, gyroY } = useGyroParallax();
  const frontX = useTransform(gyroX, [-1, 1], [-16, 16]);
  const frontY = useTransform(gyroY, [-1, 1], [-10, 10]);
  const midX = useTransform(gyroX, [-1, 1], [-10, 10]);
  const midY = useTransform(gyroY, [-1, 1], [-6, 6]);
  const backX = useTransform(gyroX, [-1, 1], [10, -10]);
  const backY = useTransform(gyroY, [-1, 1], [6, -6]);
  const waveX = useTransform(gyroX, [-1, 1], [14, -14]);

  return (
    <div
      className="relative z-10 w-full overflow-x-clip bg-transparent"
      style={{ fontFamily: "'Inter Tight', 'Guidy', system-ui, sans-serif" }}
    >
      {/* 1. HERO */}
      <section
        id="home"
        className="relative flex min-h-[100svh] flex-col items-center justify-between overflow-hidden bg-white px-4 pb-8 pt-20"
      >
        <div className="relative mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center pt-2">
          {/* Screen-reader accessible headline */}
          <h1 className="sr-only">{t.meta.title}</h1>

          {/* Enlarged foreground snowboarder + 2-frame boiling blue comic lines */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            className="relative z-20 -mt-4 -mb-[28%] aspect-[987/1234] w-[114vw] max-w-[600px] max-h-[74svh] select-none"
          >
            <motion.div
              initial={{ scale: 2.1, filter: 'blur(12px)', opacity: 0 }}
              animate={{ scale: 1, filter: 'blur(0px)', opacity: 1 }}
              transition={{
                duration: 1.2,
                delay: HERO_START_DELAY + 0.85,
                ease: REVEAL_EASE,
                opacity: {
                  duration: 0.22,
                  delay: HERO_START_DELAY + 0.85,
                  ease: REVEAL_EASE,
                },
              }}
              className="relative size-full"
            >
              <img
                src="/images/hero-4-2/hero-person.webp"
                alt="Rento snowboarder"
                fetchPriority="high"
                decoding="async"
                className="pointer-events-none absolute inset-0 size-full object-cover drop-shadow-[0_20px_30px_rgba(0,125,228,0.12)]"
              />

              {/* Blue comic lines draw-in after snowboarder lands */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
                animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
                transition={{
                  duration: 0.7,
                  delay: HERO_START_DELAY + 1.55,
                  ease: REVEAL_EASE,
                }}
                className="pointer-events-none absolute inset-0 z-10"
              >
                {/* Frame 1 blue lines overlay */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ animation: 'frame-toggle-a 0.4s steps(1, end) infinite' }}
                >
              <img
                alt=""
                src="/images/hero-4-2/vector-1.svg"
                className="absolute block max-w-none"
                style={{ left: '58.39%', top: '12.44%', width: '19.28%', height: '11.46%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-2.svg"
                className="absolute block max-w-none"
                style={{ left: '37.04%', top: '56.39%', width: '11.61%', height: '12.78%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-3.svg"
                className="absolute block max-w-none"
                style={{ left: '29.83%', top: '26.31%', width: '10.27%', height: '9.41%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-4.svg"
                className="absolute block max-w-none"
                style={{ left: '43.95%', top: '34.02%', width: '1.53%', height: '8.00%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-5.svg"
                className="absolute block max-w-none"
                style={{ left: '44.13%', top: '46.45%', width: '1.49%', height: '5.66%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-6.svg"
                className="absolute block max-w-none"
                style={{ left: '52.51%', top: '20.77%', width: '20.50%', height: '13.47%' }}
              />
            </div>

            {/* Frame 2 blue lines overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 opacity-0"
              style={{ animation: 'frame-toggle-b 0.4s steps(1, end) infinite' }}
            >
              <img
                alt=""
                src="/images/hero-4-2/vector-b-1.svg"
                className="absolute block max-w-none"
                style={{ left: '49.02%', top: '20.94%', width: '24.58%', height: '16.75%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-b-2.svg"
                className="absolute block max-w-none"
                style={{ left: '57.88%', top: '13.00%', width: '19.22%', height: '10.38%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-b-3.svg"
                className="absolute block max-w-none"
                style={{ left: '28.06%', top: '24.69%', width: '9.76%', height: '8.64%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-b-4.svg"
                className="absolute block max-w-none"
                style={{ left: '35.42%', top: '35.43%', width: '4.72%', height: '3.49%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-b-5.svg"
                className="absolute block max-w-none"
                style={{ left: '42.55%', top: '46.28%', width: '3.80%', height: '8.48%' }}
              />
              <img
                alt=""
                src="/images/hero-4-2/vector-b-6.svg"
                className="absolute block max-w-none"
                style={{ left: '36.16%', top: '59.01%', width: '14.24%', height: '10.30%' }}
              />
            </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Stacked equal-width language-specific WebP titles below snowboarder */}
          <motion.div
            aria-hidden="true"
            style={{ x: backX, y: backY }}
            className="pointer-events-none relative z-10 -mt-12 flex w-full max-w-[440px] flex-col items-center gap-1.5"
          >
            {lang === 'KG' ? (
              <>
                <motion.div
                  key="kg-top"
                  initial={{ x: -140, filter: 'blur(10px)', opacity: 0 }}
                  animate={{ x: 0, filter: 'blur(0px)', opacity: 1 }}
                  transition={{
                    duration: 0.95,
                    delay: HERO_START_DELAY,
                    ease: REVEAL_EASE,
                  }}
                  className="flex w-[94%] items-center justify-between gap-2"
                >
                  <img
                    src="/images/hero-4-2/title-too-kg.webp"
                    alt=""
                    fetchPriority="high"
                    decoding="async"
                    className="h-auto w-[42%] object-contain"
                  />
                  <img
                    src="/images/hero-4-2/title-boorloru-kg.webp"
                    alt=""
                    fetchPriority="high"
                    decoding="async"
                    className="h-auto w-[55%] object-contain"
                  />
                </motion.div>
                <motion.div
                  key="kg-bottom"
                  initial={{ y: 110, filter: 'blur(10px)', opacity: 0 }}
                  animate={{ y: 0, filter: 'blur(0px)', opacity: 1 }}
                  transition={{
                    duration: 0.95,
                    delay: HERO_START_DELAY + 0.5,
                    ease: REVEAL_EASE,
                  }}
                  className="flex w-[94%] items-center justify-between gap-2"
                >
                  <img
                    src="/images/hero-4-2/title-ashykcha-kg.webp"
                    alt=""
                    fetchPriority="high"
                    decoding="async"
                    className="h-auto w-[48%] object-contain"
                  />
                  <img
                    src="/images/hero-4-2/title-ubarasyz-kg.webp"
                    alt=""
                    fetchPriority="high"
                    decoding="async"
                    className="h-auto w-[50%] object-contain"
                  />
                </motion.div>
              </>
            ) : lang === 'EN' ? (
              <>
                <motion.img
                  key="en-hassle"
                  src="/images/hero-4-2/title-hassle-en.webp"
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  initial={{ x: -140, filter: 'blur(10px)', opacity: 0 }}
                  animate={{ x: 0, filter: 'blur(0px)', opacity: 1 }}
                  transition={{
                    duration: 0.95,
                    delay: HERO_START_DELAY,
                    ease: REVEAL_EASE,
                  }}
                  className="h-auto w-[92%] object-contain"
                />
                <motion.img
                  key="en-free"
                  src="/images/hero-4-2/title-free-en.webp"
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  initial={{ x: 140, filter: 'blur(10px)', opacity: 0 }}
                  animate={{ x: 0, filter: 'blur(0px)', opacity: 1 }}
                  transition={{
                    duration: 0.95,
                    delay: HERO_START_DELAY + 0.25,
                    ease: REVEAL_EASE,
                  }}
                  className="h-auto w-[92%] object-contain"
                />
                <motion.img
                  key="en-slopes"
                  src="/images/hero-4-2/title-slopes-en.webp"
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  initial={{ y: 110, filter: 'blur(10px)', opacity: 0 }}
                  animate={{ y: 0, filter: 'blur(0px)', opacity: 1 }}
                  transition={{
                    duration: 0.95,
                    delay: HERO_START_DELAY + 0.5,
                    ease: REVEAL_EASE,
                  }}
                  className="h-auto w-[92%] object-contain"
                />
              </>
            ) : (
              <>
                <motion.img
                  key="ru-sklony"
                  src="/images/hero-4-2/text-sklony.webp"
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  initial={{ x: -140, filter: 'blur(10px)', opacity: 0 }}
                  animate={{ x: 0, filter: 'blur(0px)', opacity: 1 }}
                  transition={{
                    duration: 0.95,
                    delay: HERO_START_DELAY,
                    ease: REVEAL_EASE,
                  }}
                  className="h-auto w-[92%] object-contain"
                />
                <motion.img
                  key="ru-bez"
                  src="/images/hero-4-2/text-bez-lishney.webp"
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  initial={{ x: 140, filter: 'blur(10px)', opacity: 0 }}
                  animate={{ x: 0, filter: 'blur(0px)', opacity: 1 }}
                  transition={{
                    duration: 0.95,
                    delay: HERO_START_DELAY + 0.25,
                    ease: REVEAL_EASE,
                  }}
                  className="h-auto w-[92%] object-contain"
                />
                <motion.img
                  key="ru-volokity"
                  src="/images/hero-4-2/text-volokity.webp"
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  initial={{ y: 110, filter: 'blur(10px)', opacity: 0 }}
                  animate={{ y: 0, filter: 'blur(0px)', opacity: 1 }}
                  transition={{
                    duration: 0.95,
                    delay: HERO_START_DELAY + 0.5,
                    ease: REVEAL_EASE,
                  }}
                  className="h-auto w-[92%] object-contain"
                />
              </>
            )}
          </motion.div>
        </div>
      </section>

      {/* 2. ADVANTAGES */}
      <MobileAdvantagesSection lang={lang} gyroX={gyroX} gyroY={gyroY} />

      {/* 3. WHY RENTO */}
      <section
        id="problems"
        className="relative scroll-mt-20 px-4 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[760px]">
          {/* Language SVG Titles */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.65, ease: REVEAL_EASE }}
            style={{ x: backX, y: backY }}
            className="mb-8 flex flex-col items-start gap-2"
          >
            <img
              src={
                lang === 'KG'
                  ? '/images/block-4/title-1-kg.svg'
                  : lang === 'EN'
                    ? '/images/block-4/title-1-en.svg'
                    : '/images/block-4/title-staryy-format.svg'
              }
              alt={
                lang === 'KG'
                  ? 'Ижаранын эски'
                  : lang === 'EN'
                    ? 'The old way'
                    : 'Старый формат'
              }
              loading="lazy"
              decoding="async"
              className="h-auto w-[92%] max-w-[520px] object-contain"
            />
            <img
              src={
                lang === 'KG'
                  ? '/images/block-4/title-2-kg.svg'
                  : lang === 'EN'
                    ? '/images/block-4/title-2-en.svg'
                    : '/images/block-4/title-prokata.svg'
              }
              alt={
                lang === 'KG' ? 'форматы' : lang === 'EN' ? 'to rent' : 'проката'
              }
              loading="lazy"
              decoding="async"
              className="ml-auto h-auto w-[56%] max-w-[300px] object-contain"
            />
          </motion.div>

          {/* 4 Sketchy Problem Cards */}
          <motion.div
            style={{ x: midX, y: midY }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2"
          >
            {t.block4.cards.map((card, idx) => (
              <motion.article
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.06,
                  ease: REVEAL_EASE,
                }}
                className={`overflow-hidden border-2 border-[#007DE4] bg-white shadow-[4px_4px_0_#007DE4] ${
                  idx % 2 === 0 ? '-rotate-[0.8deg]' : 'rotate-[0.8deg]'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden border-b-2 border-[#007DE4] bg-slate-50">
                  <img
                    src={PROBLEM_PHOTOS[idx]}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="text-[20px] font-bold uppercase leading-[1.12] text-[#007DE4]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[15px] uppercase leading-[1.25] text-[#434343]">
                    {card.body}
                  </p>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section
        id="how-it-works"
        className="relative scroll-mt-20 px-4 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[760px]">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.6, ease: REVEAL_EASE }}
            style={{ x: backX }}
            className="mb-6 text-[32px] font-bold uppercase leading-[1.05] text-[#434343] sm:text-[40px]"
          >
            {t.header.nav['how-it-works']}
          </motion.h2>

          <motion.div
            style={{ x: midX, y: midY }}
            className="border-2 border-[#007DE4] bg-white p-4 shadow-[4px_4px_0_#007DE4] sm:p-6"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1.1fr_0.9fr] sm:items-start">
              {/* Interactive 5-step list */}
              <div className="flex flex-col gap-2.5">
                {t.block5.steps.map((step, idx) => {
                  const isActive = idx === activeStep;
                  const badgeSrc =
                    idx === 0
                      ? '/images/block-5/vector-66.svg'
                      : '/images/block-5/vector-67.svg';
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border-2 px-3 py-3 text-left transition-all duration-200 ${
                        isActive
                          ? 'border-[#007DE4] bg-[#007DE4]/10 shadow-[2px_2px_0_#007DE4]'
                          : 'border-transparent bg-slate-50/80 hover:border-[#007DE4]/35'
                      }`}
                    >
                      <span className="relative mt-0.5 flex h-10 w-8 shrink-0 items-center justify-center">
                        <img
                          src={badgeSrc}
                          alt=""
                          aria-hidden="true"
                          className={`absolute inset-0 h-full w-full object-contain ${
                            idx > 0 ? 'rotate-180' : ''
                          }`}
                        />
                        <span className="relative z-10 text-[16px] font-bold leading-none text-white">
                          {idx + 1}
                        </span>
                      </span>
                      <span className="text-[15px] leading-[1.32] text-[#434343] sm:text-[16px]">
                        <span className="font-bold text-slate-900">
                          {step.bold}
                        </span>
                        <span>{step.rest}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Preview box */}
              <motion.div
                style={{ x: frontX, y: frontY }}
                className="relative aspect-[4/4.2] w-full overflow-hidden border-2 border-[#007DE4] bg-white"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeStep}
                    src={STEP_IMAGES[activeStep]}
                    alt={t.block5.steps[activeStep].alt}
                    loading="lazy"
                    decoding="async"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.28, ease: REVEAL_EASE }}
                    className="h-full w-full object-contain p-2"
                  />
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. CATALOG & TIERS */}
      <section
        id="inventory"
        className="relative scroll-mt-20 px-4 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[760px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.65, ease: REVEAL_EASE }}
            style={{ x: backX, y: backY }}
            className="mb-8 flex flex-col items-start gap-2"
          >
            <img
              src={
                lang === 'KG'
                  ? '/images/block-6/title-1-kg.svg'
                  : lang === 'EN'
                    ? '/images/block-6/title-1-en.svg'
                    : '/images/block-6/title-katalog.svg'
              }
              alt={
                lang === 'KG'
                  ? 'КАТАЛОГ ЖАНА'
                  : lang === 'EN'
                    ? 'GEAR CATALOG'
                    : 'КАТАЛОГ И КЛАССЫ'
              }
              loading="lazy"
              decoding="async"
              className="h-auto w-[92%] max-w-[500px] object-contain"
            />
            <img
              src={
                lang === 'KG'
                  ? '/images/block-6/title-2-kg.svg'
                  : lang === 'EN'
                    ? '/images/block-6/title-2-en.svg'
                    : '/images/block-6/title-inventarya.svg'
              }
              alt={
                lang === 'KG'
                  ? 'ИНВЕНТАРЬ'
                  : lang === 'EN'
                    ? 'RENTAL TIERS'
                    : 'ИНВЕНТАРЯ'
              }
              loading="lazy"
              decoding="async"
              className="ml-auto h-auto w-[62%] max-w-[340px] object-contain"
            />
          </motion.div>

          {/* 3 Tier Cards */}
          <motion.div
            style={{ x: midX, y: midY }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {t.block6.cards.map((card, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: REVEAL_EASE,
                }}
                className={`flex flex-col justify-between border-2 border-[#007DE4] bg-white p-5 shadow-[3px_3px_0_#007DE4] ${
                  idx === 0
                    ? '-rotate-[0.6deg]'
                    : idx === 2
                      ? 'rotate-[0.6deg]'
                      : ''
                }`}
              >
                <p className="text-[24px] font-medium leading-[1.15] text-[#434343]">
                  <span>{card.prefix}</span>
                  <span className="font-bold text-[#007DE4]">{card.tier}</span>
                </p>
                <div className="mt-4 space-y-0.5 text-[15px] leading-[1.35] text-[#434343]">
                  {card.lines.map((line, lineIdx) => (
                    <p key={lineIdx}>{line}</p>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* 3 Blue Equipment Bars */}
          <motion.div
            style={{ x: backX, y: midY }}
            className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {t.block6.bars.map((bar, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.06,
                  ease: REVEAL_EASE,
                }}
                className={`flex items-center gap-3.5 bg-[#007DE4] px-4 py-4 text-white shadow-[3px_3px_0_rgba(0,91,173,0.22)] ${
                  idx % 2 === 0 ? '-rotate-[0.5deg]' : 'rotate-[0.5deg]'
                }`}
              >
                <img
                  src={EQUIPMENT_ICONS[idx]}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <p className="text-[16px] font-semibold leading-tight">
                    {bar.title}
                  </p>
                  <p className="mt-1 text-[13px] leading-snug text-white/90">
                    {bar.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section id="faq" className="relative scroll-mt-20 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-[760px]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.6, ease: REVEAL_EASE }}
            style={{ x: backX, y: backY }}
            className="relative mb-8 inline-block"
          >
            <img
              src="/images/block-7/faq.svg"
              alt="FAQ"
              loading="lazy"
              decoding="async"
              className="h-auto w-[220px] sm:w-[300px]"
            />
            <img
              src="/images/block-7/vector-135.svg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute left-[22%] top-[14%] h-auto w-[34%]"
            />
          </motion.div>

          <motion.div
            style={{ x: midX, y: midY }}
            className="flex flex-col gap-3"
          >
            {t.block7.items.map((item, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className={`overflow-hidden bg-white transition-all duration-200 ${
                    isOpen
                      ? 'border-[2.5px] border-[#007DE4] shadow-[3px_3px_0_#007DE4]'
                      : 'border-[1.5px] border-[#007DE4]/75'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveFaq(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left"
                  >
                    <span className="text-[16px] font-medium leading-[1.3] text-[#434343] sm:text-[18px]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#007DE4] transition-transform duration-250 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.26, ease: REVEAL_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#007DE4]/20 px-4 pb-4 pt-3 text-[15px] leading-[1.45] text-[#434343]">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* 7. FINAL CTA */}
      <section
        id="book"
        className="relative scroll-mt-20 overflow-hidden px-4 pb-28 pt-14 sm:pb-36 sm:pt-20"
      >
        <div className="relative z-10 mx-auto max-w-[760px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.65, ease: REVEAL_EASE }}
            style={{ x: backX, y: backY }}
            className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"
          >
            <h2 className="m-0 text-[38px] font-semibold uppercase leading-[0.92] tracking-tight text-[#434343] sm:text-[52px]">
              {t.block8.headingLeft[0]}
              <br />
              {t.block8.headingLeft[1]}
              <br />
              {t.block8.headingLeft[2]}
            </h2>

            <h2 className="m-0 self-end text-right text-[38px] font-semibold uppercase leading-[0.95] tracking-tight text-[#007DE4] sm:self-start sm:text-[52px]">
              {t.block8.headingRight[0]}
              <br />
              {t.block8.headingRight[1]}
            </h2>
          </motion.div>

          {/* Tilted 3D Blue Pill Button + Snow Cap */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.7, delay: 0.1, ease: REVEAL_EASE }}
            style={{ x: frontX, y: frontY }}
            className="relative mx-auto mt-14 max-w-[520px] sm:mt-16"
          >
            <button
              type="button"
              onClick={() => {
                window.location.hash = 'book';
              }}
              className="group relative flex w-full -rotate-[3deg] cursor-pointer items-center justify-center rounded-[500px] border-[4px] border-[#339df4] px-6 py-7 text-white transition active:scale-[0.98] sm:border-[6px] sm:py-9"
              style={{
                backgroundImage:
                  'linear-gradient(180deg, rgb(51, 157, 244) 0%, rgb(8, 121, 223) 32%, rgb(0, 113, 213) 59%, rgb(7, 88, 181) 100%)',
                boxShadow:
                  'inset 0px -7px 14px 0px #0347926b, inset 0px 4px 8px 0px #9addff80',
              }}
            >
              {/* Snow cap sitting on top edge */}
              <img
                src="/images/block-8/snow-cap.svg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute -top-[18px] left-1/2 w-[92%] -translate-x-1/2 drop-shadow-[0_6px_6px_rgba(16,77,145,0.22)] sm:-top-[26px]"
              />
              <span className="relative z-10 whitespace-nowrap text-[24px] font-semibold uppercase tracking-wide sm:text-[32px]">
                {t.block8.cta}
              </span>
            </button>
          </motion.div>
        </div>

        {/* Bottom layered snow waves */}
        <motion.div
          aria-hidden="true"
          style={{ x: waveX }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] overflow-hidden sm:h-[150px]"
        >
          <img
            src="/images/block-8/wave-bg-1.svg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute bottom-0 left-[-10%] h-auto w-[120%] max-w-none"
          />
          <img
            src="/images/block-8/wave-bg-2.svg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute bottom-[-8px] left-[-6%] h-auto w-[112%] max-w-none"
          />
          <img
            src="/images/block-8/wave-bg-3.svg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute bottom-[-14px] left-[-6%] h-auto w-[112%] max-w-none"
          />
          <img
            src="/images/block-8/wave-bg-4.svg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute bottom-[-18px] left-[-6%] h-auto w-[112%] max-w-none"
          />
        </motion.div>
      </section>
    </div>
  );
});
