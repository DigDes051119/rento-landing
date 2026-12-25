import {
  lazy,
  memo,
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { TRANSLATIONS, type Lang } from '../i18n/translations';
import { useGyroParallax } from './useGyroParallax';

const IPhone3D = lazy(() =>
  import('../components/IPhone3D').then((m) => ({ default: m.IPhone3D }))
);

interface MobileLandingProps {
  lang: Lang;
  onNavigateId: (sectionId: string) => void;
}

const MOBILE_PROBLEM_CARDS = [
  {
    videoSrc: '/video/card-1.webm',
    photoSrc: '/images/block-4/card-1-photo.webp',
    viewBox: '0 0 449.49 892.587',
    outlineD:
      'M447.99 270.261V46.261L38.5407 1.67222V93.761L20.99 159.261V806.261L447.99 890.761V715.761L421.061 633.761V370.761L447.99 270.261Z',
    inStart: 0.16,
    inEnd: 0.23,
    outStart: 0.34,
    outEnd: 0.38,
    rotateClass: 'rotate-[1.2deg]',
  },
  {
    videoSrc: '/video/card-2.webm',
    photoSrc: '/images/block-4/card-2-photo.webp',
    viewBox: '0 0 452 936.007',
    outlineD:
      'M27.2231 296.648L1.5 392.648V609.148L27.2231 705.148V924.148H422.365V723.148L450.5 618.148V1.64843L27.2231 41.6484V296.648Z',
    inStart: 0.36,
    inEnd: 0.43,
    outStart: 0.54,
    outEnd: 0.58,
    rotateClass: '-rotate-[1.2deg]',
  },
  {
    videoSrc: '/video/card-3.webm',
    photoSrc: '/images/block-4/card-3-photo.webp',
    viewBox: '0 0 458.5 872.092',
    outlineD:
      'M457 1.59225L30 27.0923V196.092V596.229L1.5 702.592V870.592H114.5H415.736L436.77 792.092V425.092L457 349.592V1.59225Z',
    inStart: 0.56,
    inEnd: 0.63,
    outStart: 0.74,
    outEnd: 0.78,
    rotateClass: 'rotate-[1.2deg]',
  },
  {
    videoSrc: '/video/card-4.webm',
    photoSrc: '/images/block-4/card-4-photo.webp',
    viewBox: '0 0 445.129 892.21',
    outlineD:
      'M16.3712 890.576L443.371 842.576L427.16 751.576V387.076L443.371 326.576V1.57563L16.6391 22.5756V412.076L1.5 468.576V835.076L16.3712 890.576Z',
    inStart: 0.76,
    inEnd: 0.83,
    outStart: 0.94,
    outEnd: 0.99,
    rotateClass: '-rotate-[1.2deg]',
  },
] as const;

function easeInOutCubicMobile(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function MobileProblemCard({
  card,
  title,
  body,
  scrollYProgress,
  parallaxX,
  parallaxY,
}: {
  card: (typeof MOBILE_PROBLEM_CARDS)[number];
  title: string;
  body: string;
  scrollYProgress: MotionValue<number>;
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
}) {
  const clipId = 'mob-prob-' + useId().replace(/:/g, '');
  const markerMaskId = 'mob-prob-mask-' + useId().replace(/:/g, '');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [, , vbW, vbH] = card.viewBox.split(' ').map(Number);

  // Diagonal back-and-forth comic marker stroke path matching desktop Block4Frame106122
  const cardMarkerPath = [
    `M ${(-vbW * 0.1).toFixed(1)} ${(vbH * 0.08).toFixed(1)}`,
    `L ${(vbW * 0.45).toFixed(1)} ${(-vbH * 0.06).toFixed(1)}`,
    `L ${(-vbW * 0.1).toFixed(1)} ${(vbH * 0.34).toFixed(1)}`,
    `L ${(vbW * 1.1).toFixed(1)} ${(vbH * 0.04).toFixed(1)}`,
    `L ${(-vbW * 0.1).toFixed(1)} ${(vbH * 0.62).toFixed(1)}`,
    `L ${(vbW * 1.1).toFixed(1)} ${(vbH * 0.34).toFixed(1)}`,
    `L ${(-vbW * 0.1).toFixed(1)} ${(vbH * 0.92).toFixed(1)}`,
    `L ${(vbW * 1.1).toFixed(1)} ${(vbH * 0.66).toFixed(1)}`,
    `L ${(vbW * 0.25).toFixed(1)} ${(vbH * 1.08).toFixed(1)}`,
    `L ${(vbW * 1.1).toFixed(1)} ${(vbH * 0.94).toFixed(1)}`,
  ].join(' ');
  const cardMarkerStroke = Math.max(vbW * 0.58, vbH * 0.26);

  const activeAmt = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(
      1,
      Math.max(0, (v - card.inStart) / (card.inEnd - card.inStart))
    );
    const exit =
      v <= card.outStart
        ? 1
        : Math.max(0, 1 - (v - card.outStart) / (card.outEnd - card.outStart));
    return easeInOutCubicMobile(enter) * easeInOutCubicMobile(exit);
  });

  useEffect(() => {
    const unsub = activeAmt.on('change', (a) => {
      const v = videoRef.current;
      if (!v) return;
      if (a > 0.05) {
        if (v.paused) {
          v.muted = true;
          v.play().catch(() => {});
        }
      } else if (!v.paused) {
        v.pause();
      }
    });
    return unsub;
  }, [activeAmt]);

  const visibility = useTransform(activeAmt, (a) =>
    a <= 0.005 ? 'hidden' : 'visible'
  );
  const y = useTransform(activeAmt, (a) => (1 - a) * 20);
  // Stage 1: blue comic outline draws first on enter, erases last on exit
  const outlineLength = useTransform(activeAmt, (a) =>
    Math.min(1, Math.max(0, a / 0.42))
  );
  // Stage 2: diagonal marker stroke paints video in on enter, erases first on exit
  const markerLength = useTransform(activeAmt, (a) =>
    Math.min(1, Math.max(0, (a - 0.18) / 0.82))
  );
  const fullFillOpacity = useTransform(markerLength, (m) =>
    Math.min(1, Math.max(0, (m - 0.9) / 0.1))
  );
  const textClip = useTransform(activeAmt, (a) => {
    const t = Math.min(1, Math.max(0, (a - 0.25) / 0.7));
    if (t >= 0.999) return 'none';
    const p = t * 118;
    const top = Math.min(100, p);
    const bot = Math.max(0, Math.min(100, p - 18));
    return `polygon(0% 0%, ${top.toFixed(1)}% 0%, ${bot.toFixed(1)}% 100%, 0% 100%)`;
  });

  return (
    <motion.div
      style={{ visibility, y, x: parallaxX }}
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-5 px-4 pt-16 pb-8"
    >
      <motion.div
        style={{ y: parallaxY }}
        className={`relative h-[52svh] max-h-[480px] w-auto max-w-[78vw] ${card.rotateClass}`}
      >
        <svg
          viewBox={card.viewBox}
          preserveAspectRatio="xMidYMid meet"
          className="block h-full w-auto overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <clipPath id={clipId}>
              <path d={card.outlineD} />
            </clipPath>
            <mask id={markerMaskId}>
              <rect width={vbW} height={vbH} fill="black" />
              <motion.path
                d={cardMarkerPath}
                fill="none"
                stroke="white"
                strokeWidth={cardMarkerStroke}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ pathLength: markerLength }}
              />
              <motion.rect
                width={vbW}
                height={vbH}
                fill="white"
                style={{ opacity: fullFillOpacity }}
              />
            </mask>
          </defs>

          <g clipPath={`url(#${clipId})`}>
            <foreignObject
              x="0"
              y="0"
              width={vbW}
              height={vbH}
              mask={`url(#${markerMaskId})`}
            >
              <video
                ref={videoRef}
                src={card.videoSrc}
                poster={card.photoSrc}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={title}
                className="block size-full max-w-none object-cover"
              />
            </foreignObject>
          </g>

          <motion.path
            d={card.outlineD}
            fill="none"
            stroke="#007DE4"
            strokeWidth="6"
            strokeLinejoin="round"
            style={{ pathLength: outlineLength }}
          />
        </svg>
      </motion.div>

      <motion.div
        style={{ clipPath: textClip }}
        className="w-full max-w-[360px] text-center"
      >
        <h3 className="text-[24px] font-bold uppercase leading-[1.08] text-[#007DE4] sm:text-[28px]">
          {title}
        </h3>
        <p className="mt-2 text-[16px] uppercase leading-[1.22] text-[#434343] sm:text-[18px]">
          {body}
        </p>
      </motion.div>
    </motion.div>
  );
}

function MobileProblemsSection({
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
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const backX = useTransform(gyroX, [-1, 1], [10, -10]);
  const backY = useTransform(gyroY, [-1, 1], [6, -6]);
  const midX = useTransform(gyroX, [-1, 1], [-10, 10]);
  const midY = useTransform(gyroY, [-1, 1], [-6, 6]);

  const title1Opacity = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, v / 0.035));
    const exit = v <= 0.13 ? 1 : Math.max(0, 1 - (v - 0.13) / 0.04);
    return enter * exit;
  });
  const title1Scale = useTransform(scrollYProgress, (v) => {
    const tt = Math.min(1, Math.max(0, v / 0.085));
    const eased = 1 - Math.pow(1 - tt, 3);
    return 0.04 + eased * 0.96;
  });

  const title2Opacity = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - 0.025) / 0.035));
    const exit = v <= 0.13 ? 1 : Math.max(0, 1 - (v - 0.13) / 0.04);
    return enter * exit;
  });
  const title2Scale = useTransform(scrollYProgress, (v) => {
    const tt = Math.min(1, Math.max(0, (v - 0.025) / 0.085));
    const eased = 1 - Math.pow(1 - tt, 3);
    return 0.04 + eased * 0.96;
  });

  const titleVisibility = useTransform(scrollYProgress, (v) =>
    v >= 0.175 ? 'hidden' : 'visible'
  );

  return (
    <section
      ref={sectionRef}
      id="problems"
      className="relative h-[380vh] w-full scroll-mt-0"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-4 pb-8 pt-16">
        {/* Intro language SVG titles — staggered right-vanishing-point zoom matching desktop */}
        <motion.div
          style={{
            visibility: titleVisibility,
            x: backX,
            y: backY,
          }}
          className="pointer-events-none flex w-full max-w-[520px] flex-col items-center gap-2"
        >
          <motion.img
            style={{
              opacity: title1Opacity,
              scale: title1Scale,
              transformOrigin: '100% 100%',
            }}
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
          <motion.img
            style={{
              opacity: title2Opacity,
              scale: title2Scale,
              transformOrigin: '100% 0%',
            }}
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
            className="h-auto w-[92%] max-w-[520px] object-contain"
          />
        </motion.div>

        {/* 4 sequential sticky comic video cards */}
        {MOBILE_PROBLEM_CARDS.map((card, idx) => (
          <MobileProblemCard
            key={card.videoSrc}
            card={card}
            title={t.block4.cards[idx].title}
            body={t.block4.cards[idx].body}
            scrollYProgress={scrollYProgress}
            parallaxX={midX}
            parallaxY={midY}
          />
        ))}
      </div>
    </section>
  );
}

const BAR_MARKER_PATH_MOBILE =
  'M -40 160 L 140 -60 L 20 540 L 340 -60 L 180 1060 L 540 -60 L 380 1060 L 740 -60 L 580 1060 L 940 -60 L 780 1060 L 1060 220 L 940 1060';

const ILLUST_MARKER_PATH_MOBILE =
  'M -40 120 L 220 -60 L -40 440 L 520 -60 L -40 780 L 840 -60 L 40 1060 L 1060 120 L 360 1060 L 1060 440 L 680 1060 L 1060 800 L 960 1060';

const MOBILE_STEPS_META = [
  {
    barSrc: '/images/block-5/vector-68.svg',
    illustSrc: '/images/block-5/step-1.webp',
    topSrc: '/images/block-5/step-1-top.webp',
    openStart: 0.12,
    openEnd: 0.17,
    closeStart: 0.24,
    closeEnd: 0.29,
    clipToBox: false,
  },
  {
    barSrc: '/images/block-5/vector-69.svg',
    illustSrc: '/images/block-5/step-2.webp',
    topSrc: '/images/block-5/step-2-top.webp',
    openStart: 0.27,
    openEnd: 0.32,
    closeStart: 0.4,
    closeEnd: 0.45,
    clipToBox: false,
  },
  {
    barSrc: '/images/block-5/vector-70.svg',
    illustSrc: '/images/block-5/step-3-new.webp',
    topSrc: '/images/block-5/step-3-new-top.webp',
    openStart: 0.43,
    openEnd: 0.48,
    closeStart: 0.56,
    closeEnd: 0.61,
    clipToBox: true,
  },
  {
    barSrc: '/images/block-5/vector-71.svg',
    illustSrc: '/images/block-5/step-3.webp',
    topSrc: '/images/block-5/step-3-top.webp',
    openStart: 0.59,
    openEnd: 0.64,
    closeStart: 0.72,
    closeEnd: 0.77,
    clipToBox: false,
  },
  {
    barSrc: '/images/block-5/vector-70.svg',
    illustSrc: '/images/block-5/step-4.webp',
    topSrc: '/images/block-5/step-4-top.webp',
    openStart: 0.75,
    openEnd: 0.8,
    closeStart: 1.1,
    closeEnd: 1.2,
    clipToBox: false,
  },
] as const;

const MOBILE_RIGHT_BOX_CLIP_D =
  'M0.559825 64.5613H161.06L713.56 0.561262V695.061L0.559825 753.561L34.5598 427.561L0.559825 296.561V64.5613Z';
const MOBILE_RIGHT_BOX_CSS_CLIP =
  'polygon(0.08% 8.56%, 22.56% 8.56%, 99.93% 0.07%, 99.93% 92.17%, 0.08% 99.93%, 4.84% 56.7%, 0.08% 39.33%)';

function MobileDrawnBlueBar({
  meta,
  scrollYProgress,
}: {
  meta: (typeof MOBILE_STEPS_META)[number];
  scrollYProgress: MotionValue<number>;
}) {
  const maskId = 'mob-bar-' + useId().replace(/:/g, '');
  const cover = useTransform(scrollYProgress, (v) => {
    if (v <= meta.openStart) return 1;
    if (v < meta.openEnd) {
      const t = (v - meta.openStart) / (meta.openEnd - meta.openStart);
      return 1 - easeInOutCubicMobile(t);
    }
    if (v <= meta.closeStart) return 0;
    if (v < meta.closeEnd) {
      const t = (v - meta.closeStart) / (meta.closeEnd - meta.closeStart);
      return easeInOutCubicMobile(t);
    }
    return 1;
  });

  const getPhase = (c: number): 'hidden' | 'masked' | 'solid' =>
    c <= 0.005 ? 'hidden' : c >= 0.995 ? 'solid' : 'masked';
  const [phase, setPhase] = useState<'hidden' | 'masked' | 'solid'>(() =>
    getPhase(cover.get())
  );
  useEffect(() => {
    const sync = (c: number) => {
      const next = getPhase(c);
      setPhase((prev) => (prev === next ? prev : next));
    };
    sync(cover.get());
    return cover.on('change', sync);
  }, [cover]);

  if (phase === 'hidden') return null;

  return (
    <div className="pointer-events-none absolute -inset-x-1 -inset-y-1 z-20">
      {phase === 'solid' ? (
        <img
          src={meta.barSrc}
          alt=""
          decoding="async"
          className="absolute inset-0 block size-full max-w-none"
          style={{ objectFit: 'fill' }}
        />
      ) : (
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="absolute inset-0 block size-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <mask id={maskId}>
              <rect width="1000" height="1000" fill="black" />
              <motion.path
                d={BAR_MARKER_PATH_MOBILE}
                fill="none"
                stroke="white"
                strokeWidth="290"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ pathLength: cover }}
              />
            </mask>
          </defs>
          <image
            href={meta.barSrc}
            x="0"
            y="0"
            width="1000"
            height="1000"
            preserveAspectRatio="none"
            mask={`url(#${maskId})`}
          />
        </svg>
      )}
    </div>
  );
}

function MobileStepIllustration({
  meta,
  src,
  alt,
  scrollYProgress,
  zClass = 'z-10',
}: {
  meta: (typeof MOBILE_STEPS_META)[number];
  src: string;
  alt: string;
  scrollYProgress: MotionValue<number>;
  zClass?: string;
}) {
  const maskId = 'mob-ill-' + useId().replace(/:/g, '');
  const boxClipId = 'mob-box-' + useId().replace(/:/g, '');

  const amt = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(
      1,
      Math.max(0, (v - meta.openStart) / (meta.openEnd - meta.openStart))
    );
    const exit =
      v <= meta.closeStart
        ? 1
        : Math.max(
            0,
            1 - (v - meta.closeStart) / (meta.closeEnd - meta.closeStart)
          );
    return easeInOutCubicMobile(enter) * easeInOutCubicMobile(exit);
  });

  const getPhase = (a: number): 'hidden' | 'masked' | 'solid' =>
    a <= 0.005 ? 'hidden' : a >= 0.995 ? 'solid' : 'masked';
  const [phase, setPhase] = useState<'hidden' | 'masked' | 'solid'>(() =>
    getPhase(amt.get())
  );
  useEffect(() => {
    const sync = (a: number) => {
      const next = getPhase(a);
      setPhase((prev) => (prev === next ? prev : next));
    };
    sync(amt.get());
    return amt.on('change', sync);
  }, [amt]);

  if (phase === 'hidden') return null;

  return (
    <div className={`pointer-events-none absolute inset-0 ${zClass}`}>
      {phase === 'solid' ? (
        <img
          src={src}
          alt={alt}
          decoding="async"
          className={`block size-full max-w-none ${
            meta.clipToBox ? 'object-cover' : 'object-contain'
          }`}
          style={
            meta.clipToBox
              ? { clipPath: MOBILE_RIGHT_BOX_CSS_CLIP }
              : undefined
          }
        />
      ) : (
        <svg
          viewBox={meta.clipToBox ? '0 0 714.06 754.109' : '0 0 1000 1000'}
          preserveAspectRatio={meta.clipToBox ? 'none' : 'xMidYMid meet'}
          className="block size-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {meta.clipToBox && (
              <clipPath id={boxClipId}>
                <path d={MOBILE_RIGHT_BOX_CLIP_D} />
              </clipPath>
            )}
            <mask id={maskId}>
              <rect
                width={meta.clipToBox ? 714.06 : 1000}
                height={meta.clipToBox ? 754.109 : 1000}
                fill="black"
              />
              <motion.path
                d={ILLUST_MARKER_PATH_MOBILE}
                transform={
                  meta.clipToBox ? 'scale(0.71406 0.754109)' : undefined
                }
                fill="none"
                stroke="white"
                strokeWidth="260"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ pathLength: amt }}
              />
            </mask>
          </defs>
          <g clipPath={meta.clipToBox ? `url(#${boxClipId})` : undefined}>
            <image
              href={src}
              x="0"
              y="0"
              width={meta.clipToBox ? 714.06 : 1000}
              height={meta.clipToBox ? 754.109 : 1000}
              preserveAspectRatio={
                meta.clipToBox ? 'xMidYMid slice' : 'xMidYMid meet'
              }
              mask={`url(#${maskId})`}
            />
          </g>
        </svg>
      )}
    </div>
  );
}

function MobileHowItWorksSection({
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
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const flyProgress = useTransform(scrollYProgress, (v) => {
    const enter = 1 - Math.pow(1 - Math.min(1, Math.max(0, v / 0.12)), 3);
    const exit =
      v <= 0.9 ? 1 : Math.pow(Math.max(0, 1 - (v - 0.9) / 0.1), 2);
    return enter * exit;
  });

  const cardTransform = useTransform(
    [flyProgress, gyroX, gyroY],
    ([p, gx, gy]: number[]) => {
      const rotX = (1 - p) * 36 + p * (-gy * 3);
      const rotY = p * (gx * 3.5);
      const ty = (1 - p) * 80;
      const sc = 0.88 + p * 0.12;
      return `translate3d(0px, ${ty.toFixed(1)}px, 0px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    }
  );
  const cardOpacity = useTransform(flyProgress, (p) => Math.min(1, p * 2.2));
  const zigzagOpacity = useTransform(scrollYProgress, (v) => {
    if (v <= 0.13) return 1;
    if (v >= 0.18) return 0;
    return 1 - (v - 0.13) / 0.05;
  });
  const topLayerX = useTransform(gyroX, [-1, 1], [-12, 12]);
  const topLayerY = useTransform(gyroY, [-1, 1], [-8, 8]);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative h-[340vh] w-full scroll-mt-0"
    >
      <div
        className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden px-3 pb-5 pt-18"
        style={{ perspective: '760px' }}
      >
        <motion.div
          style={{
            transform: cardTransform,
            opacity: cardOpacity,
            transformStyle: 'preserve-3d',
            willChange: 'transform, opacity',
          }}
          className="relative flex h-full max-h-[780px] w-full max-w-[500px] flex-col justify-between px-4 py-5 sm:px-6 sm:py-6"
        >
          {/* Outer tilted white comic card with blue border — 2-frame boil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <img
              alt=""
              src="/images/block-5/vector-65.svg"
              className="absolute inset-0 block size-full max-w-none"
              style={{
                objectFit: 'fill',
                animation: 'frame-toggle-a 0.5s steps(1, end) infinite',
              }}
            />
            <img
              alt=""
              src="/images/block-5/vector-65-frame2.svg"
              className="absolute inset-0 block size-full max-w-none opacity-0"
              style={{
                objectFit: 'fill',
                animation: 'frame-toggle-b 0.5s steps(1, end) infinite',
              }}
            />
          </div>

          {/* Top half: 5 steps with real hand-drawn blue marker bars */}
          <div className="relative z-10 flex flex-col gap-2.5 pt-9 sm:gap-3 sm:pt-11">
            {t.block5.steps.map((step, idx) => {
              const meta = MOBILE_STEPS_META[idx];
              const badgeSrc =
                idx === 0
                  ? '/images/block-5/vector-66.svg'
                  : '/images/block-5/vector-67.svg';
              return (
                <div
                  key={idx}
                  className="relative flex min-h-[48px] items-center gap-2.5 px-1.5 py-1 sm:min-h-[54px] sm:gap-3"
                >
                  <div className="relative flex h-9 w-7.5 shrink-0 items-center justify-center sm:h-10 sm:w-8.5">
                    <img
                      src={badgeSrc}
                      alt=""
                      aria-hidden="true"
                      className={`absolute inset-0 h-full w-full object-contain ${
                        idx > 0 ? 'rotate-180' : ''
                      }`}
                    />
                    <span className="relative z-10 text-[16px] font-bold leading-none text-white sm:text-[18px]">
                      {idx + 1}
                    </span>
                  </div>
                  <p className="relative flex-1 rotate-[0.37deg] pr-4 text-[13.5px] leading-[1.2] text-[#434343] sm:text-[15.5px]">
                    <span className="font-bold">{step.bold}</span>
                    <span>{step.rest}</span>
                  </p>

                  {/* Real hand-drawn blue marker bar covering inactive steps */}
                  <MobileDrawnBlueBar
                    meta={meta}
                    scrollYProgress={scrollYProgress}
                  />
                </div>
              );
            })}
          </div>

          {/* Bottom half: tilted sketchy comic illustration box */}
          <div className="relative z-10 mx-auto mt-2 aspect-[713/753] w-[90%] max-w-[380px] shrink-0">
            <img
              alt=""
              aria-hidden="true"
              src="/images/block-5/vector-72.svg"
              className="pointer-events-none absolute inset-0 block size-full max-w-none"
              style={{ objectFit: 'fill' }}
            />
            <motion.img
              alt=""
              aria-hidden="true"
              src="/images/block-5/vector-84.svg"
              style={{ opacity: zigzagOpacity }}
              className="pointer-events-none absolute inset-[8%] block size-[84%] max-w-none object-contain"
            />

            {MOBILE_STEPS_META.map((meta, idx) => (
              <MobileStepIllustration
                key={meta.illustSrc}
                meta={meta}
                src={meta.illustSrc}
                alt={t.block5.steps[idx].alt}
                scrollYProgress={scrollYProgress}
                zClass="z-10"
              />
            ))}

            {/* Elevated 3D popped-out parallax layer */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-20"
              style={{ x: topLayerX, y: topLayerY }}
            >
              {MOBILE_STEPS_META.map((meta, idx) => (
                <MobileStepIllustration
                  key={meta.topSrc}
                  meta={meta}
                  src={meta.topSrc}
                  alt={t.block5.steps[idx].alt}
                  scrollYProgress={scrollYProgress}
                  zClass="z-20"
                />
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const EQUIPMENT_ICONS = [
  '/images/block-6/icon-1.svg',
  '/images/block-6/icon-2.svg',
  '/images/block-6/icon-3.svg',
] as const;

const REVEAL_VIEWPORT = { once: true, amount: 0.16 } as const;
const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;
const HERO_START_DELAY = 1.75; // Starts right as the faster mobile loader dissolves

const REVEAL_CLIPS = {
  ltr: 'inset(-12% 100% -12% -12%)',
  rtl: 'inset(-12% -12% -12% 100%)',
  ttb: 'inset(-12% -12% 100% -12%)',
  btt: 'inset(100% -12% -12% -12%)',
} as const;

function MobileRevealLine({
  src,
  className,
  direction = 'ltr',
  delay = 0,
}: {
  src: string;
  className: string;
  direction?: keyof typeof REVEAL_CLIPS;
  delay?: number;
}) {
  return (
    <motion.img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      initial={{ clipPath: REVEAL_CLIPS[direction], opacity: 0 }}
      whileInView={{ clipPath: 'inset(-12% -12% -12% -12%)', opacity: 1 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.65, delay, ease: REVEAL_EASE }}
      className={`pointer-events-none ${className}`}
    />
  );
}

const INVENTORY_CARD_SVGS = [
  '/images/block-6/card-1.svg',
  '/images/block-6/card-2.svg',
  '/images/block-6/card-3.svg',
] as const;

const INVENTORY_BAR_SVGS = [
  '/images/block-6/rect-1.svg',
  '/images/block-6/rect-3.svg',
  '/images/block-6/rect-2.svg',
] as const;

const INV_CARD_MARKER_PATH =
  'M -40 120 L 220 -60 L -40 440 L 520 -60 L -40 780 L 840 -60 L 40 1060 L 1060 120 L 360 1060 L 1060 440 L 680 1060 L 1060 800 L 960 1060';

const INV_BAR_MARKER_PATH =
  'M -60 1060 L 140 -60 L -40 620 L 340 -60 L 180 1060 L 540 -60 L 380 1060 L 740 -60 L 580 1060 L 940 -60 L 780 1060 L 1060 220 L 940 1060';

function MobileMarkerSvg({
  src,
  markerPath,
  strokeWidth,
  progress,
  start,
  end,
}: {
  src: string;
  markerPath: string;
  strokeWidth: number;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const maskId = 'mob-inv-' + useId().replace(/:/g, '');
  const drawProgress = useTransform(progress, (v) =>
    easeInOutCubicMobile(Math.min(1, Math.max(0, (v - start) / (end - start))))
  );
  const fullFillOpacity = useTransform(drawProgress, (p) =>
    Math.min(1, Math.max(0, (p - 0.9) / 0.1))
  );

  const getPhase = (p: number): 'hidden' | 'masked' | 'solid' =>
    p <= 0.002 ? 'hidden' : p >= 0.995 ? 'solid' : 'masked';
  const [phase, setPhase] = useState<'hidden' | 'masked' | 'solid'>(() =>
    getPhase(drawProgress.get())
  );
  useEffect(() => {
    const sync = (p: number) => {
      const next = getPhase(p);
      setPhase((prev) => (prev === next ? prev : next));
    };
    sync(drawProgress.get());
    return drawProgress.on('change', sync);
  }, [drawProgress]);

  if (phase === 'hidden') return null;

  return (
    <div className="pointer-events-none absolute inset-0">
      {phase === 'solid' ? (
        <img
          src={src}
          alt=""
          decoding="async"
          className="block size-full max-w-none"
          style={{ objectFit: 'fill' }}
        />
      ) : (
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          overflow="visible"
          className="block size-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <mask id={maskId}>
              <rect width="1000" height="1000" fill="black" />
              <motion.path
                d={markerPath}
                fill="none"
                stroke="white"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ pathLength: drawProgress }}
              />
              <motion.rect
                width="1000"
                height="1000"
                fill="white"
                style={{ opacity: fullFillOpacity }}
              />
            </mask>
          </defs>
          <image
            href={src}
            x="0"
            y="0"
            width="1000"
            height="1000"
            preserveAspectRatio="none"
            mask={`url(#${maskId})`}
          />
        </svg>
      )}
    </div>
  );
}

function MobileScrollLine({
  src,
  className,
  style,
  direction = 'ltr',
  progress,
  start,
  end,
}: {
  src: string;
  className?: string;
  style?: CSSProperties;
  direction?: keyof typeof REVEAL_CLIPS;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const p = useTransform(progress, (v) =>
    easeInOutCubicMobile(Math.min(1, Math.max(0, (v - start) / (end - start))))
  );
  const clipPath = useTransform(p, (val) => {
    const pct = ((1 - val) * 100).toFixed(1);
    switch (direction) {
      case 'ltr':
        return `inset(-12% ${pct}% -12% -12%)`;
      case 'rtl':
        return `inset(-12% -12% -12% ${pct}%)`;
      case 'ttb':
        return `inset(-12% -12% ${pct}% -12%)`;
      case 'btt':
        return `inset(${pct}% -12% -12% -12%)`;
    }
  });
  const opacity = useTransform(p, (val) => Math.min(1, val * 2.5));

  return (
    <motion.img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      style={{ ...style, clipPath, opacity }}
      className={`pointer-events-none ${className ?? ''}`}
    />
  );
}

function MobileInventorySection({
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
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // 0 -> 1 on enter [0.08..0.38], hold [0.38..0.70], 1 -> 0 reverse exit [0.70..0.94]
  const playProgress = useTransform(scrollYProgress, (v) => {
    if (v <= 0.08) return 0;
    if (v < 0.38) return (v - 0.08) / 0.3;
    if (v <= 0.7) return 1;
    if (v < 0.94) return 1 - (v - 0.7) / 0.24;
    return 0;
  });

  const backX = useTransform(gyroX, [-1, 1], [10, -10]);
  const backY = useTransform(gyroY, [-1, 1], [6, -6]);
  const midX = useTransform(gyroX, [-1, 1], [-10, 10]);
  const midY = useTransform(gyroY, [-1, 1], [-6, 6]);

  const title1P = useTransform(playProgress, (v) =>
    1 - Math.pow(1 - Math.min(1, Math.max(0, v / 0.24)), 3)
  );
  const title1Scale = useTransform(title1P, (p) => 0.1 + p * 0.9);
  const title1Opacity = useTransform(title1P, (p) => Math.min(1, p * 2.2));

  const title2P = useTransform(playProgress, (v) =>
    1 - Math.pow(1 - Math.min(1, Math.max(0, (v - 0.06) / 0.24)), 3)
  );
  const title2Scale = useTransform(title2P, (p) => 0.1 + p * 0.9);
  const title2Opacity = useTransform(title2P, (p) => Math.min(1, p * 2.2));

  const card1TextOpacity = useTransform(playProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.26) / 0.1))
  );
  const card2TextOpacity = useTransform(playProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.34) / 0.1))
  );
  const card3TextOpacity = useTransform(playProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.42) / 0.1))
  );
  const cardTextOpacities = [
    card1TextOpacity,
    card2TextOpacity,
    card3TextOpacity,
  ];
  const cardWindows: [number, number][] = [
    [0.18, 0.36],
    [0.26, 0.44],
    [0.34, 0.52],
  ];

  const bar1TextOpacity = useTransform(playProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.54) / 0.1))
  );
  const bar2TextOpacity = useTransform(playProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.62) / 0.1))
  );
  const bar3TextOpacity = useTransform(playProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.7) / 0.1))
  );
  const barTextOpacities = [bar1TextOpacity, bar2TextOpacity, bar3TextOpacity];
  const barWindows: [number, number][] = [
    [0.46, 0.62],
    [0.54, 0.7],
    [0.62, 0.78],
  ];

  return (
    <section
      ref={sectionRef}
      id="inventory"
      className="relative h-[240vh] w-full scroll-mt-0"
    >
      <div className="sticky top-0 flex min-h-[100svh] w-full items-center justify-center overflow-hidden px-4 pb-6 pt-18">
        <div className="mx-auto w-full max-w-[760px]">
          <motion.div
            style={{ x: backX, y: backY }}
            className="mb-4 flex flex-col items-start gap-1 sm:mb-6"
          >
            <motion.img
              style={{
                scale: title1Scale,
                opacity: title1Opacity,
                transformOrigin: '100% 50%',
              }}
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
              className="h-auto w-[86%] max-w-[460px] object-contain"
            />
            <MobileScrollLine
              src="/images/block-6/vector-108.svg"
              direction="ltr"
              progress={playProgress}
              start={0.14}
              end={0.26}
              className="-mt-0.5 h-auto w-[40%] max-w-[200px]"
            />
            <motion.img
              style={{
                scale: title2Scale,
                opacity: title2Opacity,
                transformOrigin: '0% 50%',
              }}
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
              className="ml-auto mt-0.5 h-auto w-[58%] max-w-[320px] object-contain"
            />
            <MobileScrollLine
              src="/images/block-6/vector-109.svg"
              direction="rtl"
              progress={playProgress}
              start={0.18}
              end={0.3}
              className="ml-auto -mt-0.5 h-auto w-[36%] max-w-[180px]"
            />
          </motion.div>

          {/* 3 Tier Cards with marker draw-in & reverse erase */}
          <motion.div
            style={{ x: midX, y: midY }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
          >
            {t.block6.cards.map((card, idx) => (
              <div
                key={idx}
                className="relative flex flex-col justify-between px-4 py-3.5 sm:px-5 sm:py-5"
              >
                <MobileMarkerSvg
                  src={INVENTORY_CARD_SVGS[idx]}
                  markerPath={INV_CARD_MARKER_PATH}
                  strokeWidth={260}
                  progress={playProgress}
                  start={cardWindows[idx][0]}
                  end={cardWindows[idx][1]}
                />

                {idx === 0 && (
                  <>
                    <MobileScrollLine
                      src="/images/block-6/vector-88.svg"
                      direction="ttb"
                      progress={playProgress}
                      start={0.28}
                      end={0.4}
                      className="absolute -left-1.5 top-[22%] z-20 h-[44%] w-auto"
                    />
                    <MobileScrollLine
                      src="/images/block-6/vector-89.svg"
                      direction="ltr"
                      progress={playProgress}
                      start={0.32}
                      end={0.44}
                      className="absolute -right-1.5 -top-2.5 z-20 h-9 w-auto"
                    />
                  </>
                )}
                {idx === 1 && (
                  <>
                    <MobileScrollLine
                      src="/images/block-6/vector-90.svg"
                      direction="ltr"
                      progress={playProgress}
                      start={0.36}
                      end={0.48}
                      className="absolute -bottom-1 left-[8%] z-20 h-auto w-[46%]"
                    />
                    <MobileScrollLine
                      src="/images/block-6/vector-91.svg"
                      direction="ttb"
                      progress={playProgress}
                      start={0.4}
                      end={0.5}
                      className="absolute right-1.5 top-[10%] z-20 h-11 w-auto"
                    />
                    <MobileScrollLine
                      src="/images/block-6/vector-94.svg"
                      direction="ltr"
                      progress={playProgress}
                      start={0.44}
                      end={0.54}
                      className="absolute right-1 top-[20%] z-20 h-7 w-auto"
                    />
                  </>
                )}
                {idx === 2 && (
                  <>
                    <MobileScrollLine
                      src="/images/block-6/vector-95.svg"
                      direction="ltr"
                      progress={playProgress}
                      start={0.46}
                      end={0.56}
                      className="absolute -right-1.5 -top-2.5 z-20 h-8 w-auto"
                    />
                    <MobileScrollLine
                      src="/images/block-6/vector-96.svg"
                      direction="ltr"
                      progress={playProgress}
                      start={0.5}
                      end={0.6}
                      className="absolute right-2.5 -top-2 z-20 h-9 w-auto"
                    />
                  </>
                )}

                <motion.div
                  style={{ opacity: cardTextOpacities[idx] }}
                  className="relative z-10"
                >
                  <p className="text-[20px] font-medium leading-[1.12] text-[#434343] sm:text-[22px]">
                    <span>{card.prefix}</span>
                    <span className="font-bold text-[#007DE4]">
                      {card.tier}
                    </span>
                  </p>
                  <div className="mt-1.5 space-y-0.5 text-[13.5px] leading-[1.28] text-[#434343] sm:mt-3 sm:text-[14.5px]">
                    {card.lines.map((line, lineIdx) => (
                      <p key={lineIdx}>{line}</p>
                    ))}
                  </div>
                </motion.div>
              </div>
            ))}
          </motion.div>

          {/* 3 Blue Equipment Bars with marker draw-in & reverse erase */}
          <motion.div
            style={{ x: backX, y: midY }}
            className="mt-4 grid grid-cols-1 gap-2.5 sm:mt-5 sm:grid-cols-3 sm:gap-3"
          >
            {t.block6.bars.map((bar, idx) => (
              <div
                key={idx}
                className="relative flex items-center gap-3 px-4 py-3 text-white sm:py-4"
              >
                <MobileMarkerSvg
                  src={INVENTORY_BAR_SVGS[idx]}
                  markerPath={INV_BAR_MARKER_PATH}
                  strokeWidth={290}
                  progress={playProgress}
                  start={barWindows[idx][0]}
                  end={barWindows[idx][1]}
                />
                {idx === 0 && (
                  <MobileScrollLine
                    src="/images/block-6/vector-108.svg"
                    direction="ltr"
                    progress={playProgress}
                    start={0.58}
                    end={0.7}
                    className="absolute -bottom-1.5 left-4 z-20 h-auto w-[46%]"
                  />
                )}
                {idx === 2 && (
                  <MobileScrollLine
                    src="/images/block-6/vector-109.svg"
                    direction="rtl"
                    progress={playProgress}
                    start={0.72}
                    end={0.84}
                    className="absolute -top-1.5 right-4 z-20 h-auto w-[42%]"
                  />
                )}
                <motion.div
                  style={{ opacity: barTextOpacities[idx] }}
                  className="relative z-10 flex items-center gap-3"
                >
                  <img
                    src={EQUIPMENT_ICONS[idx]}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9"
                  />
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold leading-tight sm:text-[15.5px]">
                      {bar.title}
                    </p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-white/90 sm:text-[13px]">
                      {bar.body}
                    </p>
                  </div>
                </motion.div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const MOBILE_FAQ_INACTIVE_BGS = [
  '/images/block-7/vector-115.svg',
  '/images/block-7/vector-115.svg',
  '/images/block-7/vector-116.svg',
  '/images/block-7/vector-117.svg',
  '/images/block-7/vector-118.svg',
  '/images/block-7/vector-119.svg',
  '/images/block-7/vector-120.svg',
] as const;

const MOBILE_FAQ_ACTIVE_ACCENTS: {
  src: string;
  className?: string;
  style?: CSSProperties;
  direction: keyof typeof REVEAL_CLIPS;
  delay: number;
}[] = [
  {
    src: '/images/block-7/vector-123.svg',
    style: { left: '72%', top: '-10%', width: '22%', height: 'auto' },
    direction: 'ltr',
    delay: 0.03,
  },
  {
    src: '/images/block-7/vector-124.svg',
    style: { left: '64%', bottom: '-3%', width: '15%', height: 'auto' },
    direction: 'rtl',
    delay: 0.05,
  },
  {
    src: '/images/block-7/vector-125.svg',
    style: { left: '3%', bottom: '0%', width: '11%', height: 'auto' },
    direction: 'ltr',
    delay: 0.06,
  },
  {
    src: '/images/block-7/vector-126.svg',
    style: { left: '2.8%', bottom: '-6%', width: '13%', height: 'auto' },
    direction: 'ltr',
    delay: 0.08,
  },
  {
    src: '/images/block-7/vector-127.svg',
    style: { left: '14.3%', top: '-7%', width: '1.7%', height: '11%' },
    direction: 'ltr',
    delay: 0.09,
  },
  {
    src: '/images/block-7/vector-128.svg',
    style: { left: '15.2%', top: '-4.5%', width: '2.4%', height: '11%' },
    direction: 'ltr',
    delay: 0.1,
  },
  {
    src: '/images/block-7/vector-129.svg',
    style: { left: '17.3%', top: '-2.5%', width: '2.4%', height: '9.5%' },
    direction: 'ltr',
    delay: 0.11,
  },
  {
    src: '/images/block-7/vector-130.svg',
    style: { left: '19.4%', top: '-5.5%', width: '2.8%', height: '11.5%' },
    direction: 'ltr',
    delay: 0.12,
  },
  {
    src: '/images/block-7/vector-131.svg',
    style: { right: '1.2%', bottom: '0.5%', width: '5.5%', height: '28%' },
    direction: 'rtl',
    delay: 0.13,
  },
  {
    src: '/images/block-7/vector-132.svg',
    style: { right: '0.8%', bottom: '0%', width: '4.2%', height: '18%' },
    direction: 'rtl',
    delay: 0.14,
  },
  {
    src: '/images/block-7/vector-139.svg',
    style: { right: '3.5%', top: '0.5%', width: '6.8%', height: '94%' },
    direction: 'ttb',
    delay: 0.15,
  },
  {
    src: '/images/block-7/vector-140.svg',
    style: { right: '0.6%', top: '3%', width: '7.7%', height: '94%' },
    direction: 'btt',
    delay: 0.16,
  },
  {
    src: '/images/block-7/vector-141.svg',
    style: { right: '0.6%', top: '2.5%', width: '5.4%', height: '31%' },
    direction: 'rtl',
    delay: 0.17,
  },
  {
    src: '/images/block-7/vector-142.svg',
    style: { right: '0.4%', top: '1.8%', width: '7.9%', height: '37%' },
    direction: 'rtl',
    delay: 0.18,
  },
  {
    src: '/images/block-7/vector-143.svg',
    style: { right: '0.2%', top: '3.8%', width: '9.6%', height: '52%' },
    direction: 'rtl',
    delay: 0.19,
  },
  {
    src: '/images/block-7/vector-144.svg',
    style: { right: '0.8%', bottom: '7.5%', width: '5.6%', height: '36%' },
    direction: 'rtl',
    delay: 0.2,
  },
];

function MobileFaqCard({
  question,
  index,
  isActive,
  onSelect,
  playProgress,
}: {
  question: string;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  playProgress: MotionValue<number>;
}) {
  const start = 0.28 + index * 0.045;
  const end = start + 0.16;
  const p = useTransform(playProgress, (v) =>
    easeInOutCubicMobile(Math.min(1, Math.max(0, (v - start) / (end - start))))
  );
  const opacity = p;
  const x = useTransform(p, (val) => (1 - val) * 48);

  return (
    <motion.div style={{ opacity, x }} className="relative">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={isActive}
        className={`relative flex min-h-[58px] w-full cursor-pointer items-center px-4 py-3 text-left transition-transform duration-200 sm:min-h-[68px] sm:px-6 ${
          isActive ? '-translate-x-1.5' : ''
        }`}
      >
        <img
          src={
            isActive
              ? '/images/block-7/vector-114.svg'
              : MOBILE_FAQ_INACTIVE_BGS[index]
          }
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 block size-full max-w-none"
        />
        <span className="relative z-10 rotate-[0.37deg] pr-5 text-[14px] font-normal leading-[1.25] text-[#434343] sm:pr-7 sm:text-[16.5px]">
          {question}
        </span>

        <AnimatePresence>
          {isActive &&
            MOBILE_FAQ_ACTIVE_ACCENTS.map((acc) => (
              <motion.img
                key={acc.src}
                src={acc.src}
                alt=""
                aria-hidden="true"
                initial={{ clipPath: REVEAL_CLIPS[acc.direction], opacity: 0 }}
                animate={{
                  clipPath: 'inset(-15% -15% -15% -15%)',
                  opacity: 1,
                }}
                exit={{ clipPath: REVEAL_CLIPS[acc.direction], opacity: 0 }}
                transition={{
                  duration: 0.34,
                  delay: acc.delay,
                  ease: REVEAL_EASE,
                }}
                style={acc.style}
                className={`pointer-events-none absolute z-20 max-w-none ${acc.className ?? ''}`}
              />
            ))}
        </AnimatePresence>
      </button>
    </motion.div>
  );
}

function MobileFaqSection({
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
  const contentRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [boxHeight, setBoxHeight] = useState<number | 'auto'>('auto');

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    setBoxHeight(el.getBoundingClientRect().height);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setBoxHeight(entry.target.getBoundingClientRect().height);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const playProgress = useMotionValue(0);

  useEffect(() => {
    const isInRange = (v: number) => v >= 0.08 && v < 0.92;
    let entered = isInRange(scrollYProgress.get());
    let activeAnim: ReturnType<typeof animate> | null = null;

    if (entered && playProgress.get() < 1) {
      activeAnim = animate(playProgress, 1, {
        duration: 2.8,
        ease: 'easeInOut',
      });
    }

    const unsub = scrollYProgress.on('change', (v) => {
      if (isInRange(v) && !entered) {
        entered = true;
        activeAnim?.stop();
        activeAnim = animate(playProgress, 1, {
          duration: 2.8,
          ease: 'easeInOut',
        });
      } else if ((v < 0.06 || v >= 0.94) && entered) {
        entered = false;
        activeAnim?.stop();
        activeAnim = animate(playProgress, 0, {
          duration: 1.6,
          ease: 'easeInOut',
        });
      }
    });

    return () => {
      activeAnim?.stop();
      unsub();
    };
  }, [playProgress, scrollYProgress]);

  const backX = useTransform(gyroX, [-1, 1], [10, -10]);
  const backY = useTransform(gyroY, [-1, 1], [6, -6]);
  const midX = useTransform(gyroX, [-1, 1], [-8, 8]);
  const midY = useTransform(gyroY, [-1, 1], [-5, 5]);
  const frontX = useTransform(gyroX, [-1, 1], [-12, 12]);
  const frontY = useTransform(gyroY, [-1, 1], [-7, 7]);

  const answerTextOpacity = useTransform(playProgress, [0.32, 0.48], [0, 1]);
  const activeItem = t.block7.items[activeIndex] ?? t.block7.items[0];

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="relative scroll-mt-20 px-4 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[760px]">
        {/* Full-width FAQ title SVG + 4 desktop sketchy blue letter accents */}
        <motion.div
          style={{ x: backX, y: backY }}
          className="relative z-20 aspect-[853/372] w-full"
        >
          <MobileMarkerSvg
            src="/images/block-7/faq.svg"
            markerPath={INV_CARD_MARKER_PATH}
            strokeWidth={320}
            progress={playProgress}
            start={0.02}
            end={0.28}
          />
          <MobileScrollLine
            src="/images/block-7/vector-135.svg"
            direction="ltr"
            progress={playProgress}
            start={0.16}
            end={0.3}
            style={{
              left: '13.15%',
              top: '15.14%',
              width: '25.79%',
              height: '3.1%',
            }}
            className="absolute z-20"
          />
          <MobileScrollLine
            src="/images/block-7/vector-136.svg"
            direction="ttb"
            progress={playProgress}
            start={0.2}
            end={0.34}
            style={{
              left: '70.38%',
              top: '15.39%',
              width: '22.59%',
              height: '64.01%',
            }}
            className="absolute z-20"
          />
          <MobileScrollLine
            src="/images/block-7/vector-137.svg"
            direction="btt"
            progress={playProgress}
            start={0.24}
            end={0.38}
            style={{
              left: '81.61%',
              top: '9.38%',
              width: '18.53%',
              height: '59.48%',
            }}
            className="absolute z-20"
          />
          <MobileScrollLine
            src="/images/block-7/vector-138.svg"
            direction="ltr"
            progress={playProgress}
            start={0.28}
            end={0.42}
            style={{
              left: '86.83%',
              top: '58.21%',
              width: '12.00%',
              height: '24.50%',
            }}
            className="absolute z-20"
          />
        </motion.div>

        {/* Tilted white answer box backed by Figma vector-113.svg + corner accents */}
        <motion.div
          style={{ x: midX, y: midY }}
          animate={{ height: boxHeight }}
          transition={{ duration: 0.36, ease: REVEAL_EASE }}
          className="relative z-10 -mt-[6%] w-full overflow-visible sm:-mt-[7%]"
        >
          <MobileMarkerSvg
            src="/images/block-7/vector-113.svg"
            markerPath={INV_CARD_MARKER_PATH}
            strokeWidth={340}
            progress={playProgress}
            start={0.14}
            end={0.42}
          />
          <MobileScrollLine
            src="/images/block-7/vector-133.svg"
            direction="btt"
            progress={playProgress}
            start={0.32}
            end={0.46}
            className="absolute bottom-[1.5%] right-[1.5%] z-20 h-[14%] w-auto"
          />
          <MobileScrollLine
            src="/images/block-7/vector-134.svg"
            direction="ltr"
            progress={playProgress}
            start={0.34}
            end={0.48}
            className="absolute bottom-[0.5%] left-[0.2%] z-20 h-[5%] w-auto"
          />

          <motion.div
            style={{ opacity: answerTextOpacity }}
            className="relative z-10"
          >
            <div
              ref={contentRef}
              className="rotate-[0.37deg] px-6 pb-8 pt-10 sm:px-10 sm:pb-10 sm:pt-14"
            >
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: REVEAL_EASE }}
              >
                <p className="text-[19px] font-medium leading-[1.18] text-[#434343] sm:text-[24px]">
                  {activeItem.question}
                </p>
                <p className="mt-3 text-[14.5px] font-normal leading-[1.38] text-[#434343] sm:mt-4 sm:text-[16.5px]">
                  {activeItem.answer}
                </p>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        {/* 7 clickable Figma SVG question cards with sketchy accents & cross-hatch */}
        <motion.div
          style={{ x: frontX, y: frontY }}
          className="mt-6 flex flex-col gap-3 pl-2 pr-1 sm:mt-8 sm:gap-3.5 sm:pl-2"
        >
          {t.block7.items.map((item, idx) => (
            <MobileFaqCard
              key={idx}
              question={item.question}
              index={idx}
              isActive={activeIndex === idx}
              onSelect={() => setActiveIndex(idx)}
              playProgress={playProgress}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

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

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMount3D(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMount3D(true);
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);

    // Warm 3D chunk & WebGL shaders behind the loader (matching desktop strategy)
    const warmTimer = window.setTimeout(() => setMount3D(true), 700);

    return () => {
      observer.disconnect();
      window.clearTimeout(warmTimer);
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
        {/* Full-screen real 3D iPhone layer (warmed behind loader, always active when mounted) */}
        <motion.div
          className="absolute inset-0 z-10"
          style={{ x: phoneParallaxX, y: phoneParallaxY }}
        >
          {mount3D && (
            <Suspense fallback={null}>
              <IPhone3D
                scrollYProgress={scrollYProgress}
                mobileMode
                active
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
              textWrapClassName="-rotate-[2.5deg] pt-4 sm:pt-5"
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

  const { gyroX, gyroY } = useGyroParallax();
  const frontX = useTransform(gyroX, [-1, 1], [-16, 16]);
  const frontY = useTransform(gyroY, [-1, 1], [-10, 10]);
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
      <MobileProblemsSection lang={lang} gyroX={gyroX} gyroY={gyroY} />

      {/* 4. HOW IT WORKS */}
      <MobileHowItWorksSection lang={lang} gyroX={gyroX} gyroY={gyroY} />

      {/* 5. CATALOG & TIERS */}
      <MobileInventorySection lang={lang} gyroX={gyroX} gyroY={gyroY} />

      {/* 6. FAQ */}
      <MobileFaqSection lang={lang} gyroX={gyroX} gyroY={gyroY} />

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
            className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="relative">
              <h2 className="m-0 text-[38px] font-semibold uppercase leading-[0.92] tracking-tight text-[#434343] sm:text-[52px]">
                {t.block8.headingLeft[0]}
                <br />
                {t.block8.headingLeft[1]}
                <br />
                {t.block8.headingLeft[2]}
              </h2>
              <MobileRevealLine
                src="/images/block-8/vector-148.svg"
                direction="ltr"
                delay={0.18}
                className="absolute -bottom-5 left-[44%] h-12 w-auto sm:-bottom-6 sm:h-14"
              />
            </div>

            <div className="relative self-end sm:self-start">
              <MobileRevealLine
                src="/images/block-8/vector-149.svg"
                direction="ltr"
                delay={0.22}
                className="absolute -top-5 left-2 h-5 w-auto sm:-top-6 sm:h-6"
              />
              <h2 className="m-0 text-right text-[38px] font-semibold uppercase leading-[0.95] tracking-tight text-[#007DE4] sm:text-[52px]">
                {t.block8.headingRight[0]}
                <br />
                {t.block8.headingRight[1]}
              </h2>
              <MobileRevealLine
                src="/images/block-8/vector-151.svg"
                direction="ltr"
                delay={0.28}
                className="mt-1 h-auto w-full"
              />
            </div>
          </motion.div>

          {/* Tilted 3D Blue Pill Button + Snow Cap + all CTA sketchy accents */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.7, delay: 0.1, ease: REVEAL_EASE }}
            style={{ x: frontX, y: frontY }}
            className="relative mx-auto mt-16 max-w-[520px] sm:mt-20"
          >
            {/* Left & right sketchy blue accents around CTA button & ski poles */}
            <MobileRevealLine
              src="/images/block-8/vector-145.svg"
              direction="ttb"
              delay={0.2}
              className="absolute -left-2 -top-8 z-0 h-14 w-auto"
            />
            <MobileRevealLine
              src="/images/block-8/vector-146.svg"
              direction="ltr"
              delay={0.26}
              className="absolute -left-4 top-8 z-0 h-6 w-auto"
            />
            <MobileRevealLine
              src="/images/block-8/vector-147.svg"
              direction="btt"
              delay={0.32}
              className="absolute -bottom-8 left-4 z-0 h-12 w-auto"
            />
            <MobileRevealLine
              src="/images/block-8/vector-150.svg"
              direction="ttb"
              delay={0.36}
              className="absolute -right-2 -top-6 z-20 h-16 w-auto"
            />

            <button
              type="button"
              onClick={() => {
                window.location.hash = 'book';
              }}
              className="group relative z-10 flex w-full -rotate-[3deg] cursor-pointer items-center justify-center rounded-[500px] border-[4px] border-[#339df4] px-6 py-7 text-white transition active:scale-[0.98] sm:border-[6px] sm:py-9"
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
