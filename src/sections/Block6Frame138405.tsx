import { memo, useEffect, useId, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

import { TRANSLATIONS } from '../i18n/translations';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

interface Block6Frame138405Props {
  /** Normalized 0..1 progress for Block 6 */
  scrollYProgress: MotionValue<number>;
  /** Fires true while Block 6 is visible/animating so adjacent blocks wait before appearing */
  onVisibleChange?: (visible: boolean) => void;
  /** Keeps Block 6 hidden while Block 7 is still finishing its reverse exit */
  suppressed?: boolean;
  /** Incremented on direct header jumps so off-target autonomous state resets immediately */
  resetSignal?: number;
  lang?: 'RU' | 'KG' | 'EN';
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Realistic back-and-forth comic marker stroke paths (in 0..1000 x 0..1000 mask space)
const CARD_MARKER_PATH =
  'M -40 120 L 220 -60 L -40 440 L 520 -60 L -40 780 L 840 -60 L 40 1060 L 1060 120 L 360 1060 L 1060 440 L 680 1060 L 1060 800 L 960 1060';

const BAR_MARKER_PATH =
  'M -60 1060 L 140 -60 L -40 620 L 340 -60 L 180 1060 L 540 -60 L 380 1060 L 740 -60 L 580 1060 L 940 -60 L 780 1060 L 1060 220 L 940 1060';

interface DrawnMarkerSvgProps {
  src: string;
  markerPath: string;
  strokeWidth: number;
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
  wrapperClassName: string;
}

function DrawnMarkerSvg({
  src,
  markerPath,
  strokeWidth,
  scrollYProgress,
  start,
  end,
  wrapperClassName,
}: DrawnMarkerSvgProps) {
  const maskId = 'b6-mask-' + useId().replace(/:/g, '');

  const drawProgress = useTransform(scrollYProgress, (v) =>
    easeInOutCubic(Math.min(1, Math.max(0, (v - start) / (end - start))))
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
    <div className={wrapperClassName}>
      {phase === 'solid' ? (
        <img
          src={src}
          alt=""
          decoding="async"
          className="block size-full max-w-none"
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

type AccentDirection = 'ltr' | 'rtl' | 'ttb' | 'btt' | 'diag';

interface DrawnAccentLineProps {
  src: string;
  nodeId: string;
  className: string;
  insetClass: string;
  direction: AccentDirection;
  start: number;
  end: number;
  scrollYProgress: MotionValue<number>;
  parallaxX?: MotionValue<number>;
  parallaxY?: MotionValue<number>;
}

const ACCENT_LINES: Omit<
  DrawnAccentLineProps,
  'scrollYProgress' | 'parallaxX' | 'parallaxY'
>[] = [
  // Header underlines
  {
    src: '/images/block-6/vector-108.svg',
    nodeId: '148:644',
    className: 'absolute h-[2.885px] left-[73.87px] top-[264.95px] w-[353.221px]',
    insetClass: 'inset-[-42.24%_0_-120.36%_0]',
    direction: 'ltr',
    start: 0.14,
    end: 0.22,
  },
  {
    src: '/images/block-6/vector-109.svg',
    nodeId: '148:651',
    className:
      'absolute h-[6.28px] left-[calc(50%+123.52px)] top-[385.75px] w-[318.833px]',
    insetClass: 'inset-[-21.61%_0_-38.61%_0]',
    direction: 'rtl',
    start: 0.18,
    end: 0.26,
  },
  // Card 1 accents
  {
    src: '/images/block-6/vector-88.svg',
    nodeId: '148:610',
    className:
      'absolute h-[153.465px] left-[63.45px] top-[544.56px] w-[8.339px]',
    insetClass: 'inset-[0_-14.42%_0_-50.82%]',
    direction: 'ttb',
    start: 0.31,
    end: 0.38,
  },
  {
    src: '/images/block-6/vector-89.svg',
    nodeId: '148:611',
    className:
      'absolute h-[77.871px] left-[calc(25%+97.39px)] top-[428.92px] w-[70.703px]',
    insetClass: 'inset-[-3.63%_-1.87%_0.25%_0]',
    direction: 'diag',
    start: 0.33,
    end: 0.4,
  },
  // Card 2 accents
  {
    src: '/images/block-6/vector-90.svg',
    nodeId: '148:612',
    className:
      'absolute h-[4.308px] left-[calc(25%+207.36px)] top-[815.1px] w-[204.927px]',
    insetClass: 'inset-[-53.93%_0_-75.29%_0]',
    direction: 'ltr',
    start: 0.39,
    end: 0.46,
  },
  {
    src: '/images/block-6/vector-91.svg',
    nodeId: '148:618',
    className:
      'absolute h-[118.169px] left-[calc(50%+132.79px)] top-[475.92px] w-[78.4px]',
    insetClass: 'inset-[-0.91%_0.81%_-0.56%_1.27%]',
    direction: 'ttb',
    start: 0.41,
    end: 0.46,
  },
  {
    src: '/images/block-6/vector-92.svg',
    nodeId: '148:619',
    className:
      'absolute h-[96.58px] left-[calc(50%+156.09px)] top-[496.37px] w-[77.832px]',
    insetClass: 'inset-[-1.29%_0.77%_-0.77%_1.19%]',
    direction: 'btt',
    start: 0.43,
    end: 0.48,
  },
  {
    src: '/images/block-6/vector-93.svg',
    nodeId: '148:620',
    className:
      'absolute h-[42.669px] left-[calc(50%+165.74px)] top-[504.83px] w-[59.653px]',
    insetClass: 'inset-[-0.72%_-1.24%_0_0.33%]',
    direction: 'ltr',
    start: 0.45,
    end: 0.5,
  },
  {
    src: '/images/block-6/vector-94.svg',
    nodeId: '148:621',
    className:
      'absolute h-[64.766px] left-[calc(50%+152.68px)] top-[527.05px] w-[108.511px]',
    insetClass: 'inset-[0.98%_-0.56%_1.48%_-0.92%]',
    direction: 'diag',
    start: 0.46,
    end: 0.51,
  },
  // Card 3 accents
  {
    src: '/images/block-6/vector-95.svg',
    nodeId: '148:622',
    className:
      'absolute h-[50.58px] left-[calc(75%+387.2px)] top-[411.68px] w-[51.036px]',
    insetClass: 'inset-[1.02%_-1.72%_1.23%_-3.01%]',
    direction: 'diag',
    start: 0.47,
    end: 0.53,
  },
  {
    src: '/images/block-6/vector-96.svg',
    nodeId: '148:623',
    className:
      'absolute h-[62.427px] left-[calc(75%+358.04px)] top-[414.42px] w-[61.972px]',
    insetClass: 'inset-[0.85%_-1.48%_1.26%_-2.39%]',
    direction: 'diag',
    start: 0.49,
    end: 0.55,
  },
  {
    src: '/images/block-6/vector-97.svg',
    nodeId: '148:627',
    className:
      'absolute h-[6.77px] left-[calc(50%+324.14px)] top-[795.77px] w-[11.11px]',
    insetClass: 'inset-[-63.9%_-18.59%_-62.94%_-34.56%]',
    direction: 'ltr',
    start: 0.5,
    end: 0.55,
  },
  {
    src: '/images/block-6/vector-98.svg',
    nodeId: '148:628',
    className:
      'absolute h-[6.241px] left-[calc(50%+354.09px)] top-[796.53px] w-[7.733px]',
    insetClass: 'inset-[-69.2%_-47.77%_-62.57%_-40.87%]',
    direction: 'ltr',
    start: 0.51,
    end: 0.56,
  },
  {
    src: '/images/block-6/vector-99.svg',
    nodeId: '148:630',
    className:
      'absolute h-[8.272px] left-[calc(50%+387.69px)] top-[796.96px] w-[6.099px]',
    insetClass: 'inset-[-49.74%_-53.47%_-45.45%_-66.82%]',
    direction: 'ltr',
    start: 0.52,
    end: 0.57,
  },
  {
    src: '/images/block-6/vector-100.svg',
    nodeId: '148:631',
    className:
      'absolute h-[5.147px] left-[calc(50%+322.15px)] top-[817.66px] w-[4.243px]',
    insetClass: 'inset-[-76.37%_-84.31%_-81.04%_-95.55%]',
    direction: 'ltr',
    start: 0.53,
    end: 0.58,
  },
  {
    src: '/images/block-6/vector-101.svg',
    nodeId: '148:632',
    className:
      'absolute h-[4.409px] left-[calc(50%+349.83px)] top-[817.69px] w-[5.266px]',
    insetClass: 'inset-[-68.93%_-80.33%_-95.81%_-58.79%]',
    direction: 'ltr',
    start: 0.54,
    end: 0.58,
  },
  {
    src: '/images/block-6/vector-102.svg',
    nodeId: '148:633',
    className:
      'absolute h-[3.976px] left-[calc(50%+380.31px)] top-[818.02px] w-[0.994px]',
    insetClass: 'inset-[-19.34%_-386.14%_-96.77%_-387.01%]',
    direction: 'ttb',
    start: 0.54,
    end: 0.59,
  },
  {
    src: '/images/block-6/vector-103.svg',
    nodeId: '148:634',
    className:
      'absolute h-[5.965px] left-[calc(50%+377.98px)] top-[818.17px] w-[8.381px]',
    insetClass: 'inset-[-58.48%_-50.33%_-70.5%_-24.05%]',
    direction: 'ltr',
    start: 0.55,
    end: 0.59,
  },
  {
    src: '/images/block-6/vector-104.svg',
    nodeId: '148:635',
    className:
      'absolute h-[6.5px] left-[calc(50%+350.76px)] top-[817.1px] w-[2.276px]',
    insetClass: 'inset-[-65.5%_-182.31%_-45.05%_-185.95%]',
    direction: 'ttb',
    start: 0.55,
    end: 0.6,
  },
  // Bottom bar accents
  {
    src: '/images/block-6/vector-105.svg',
    nodeId: '148:637',
    className:
      'absolute h-[33.287px] left-[74.83px] top-[965.32px] w-[119.963px]',
    insetClass: 'inset-[0.21%_0.26%_-10.23%_-0.92%]',
    direction: 'ltr',
    start: 0.58,
    end: 0.65,
  },
  {
    src: '/images/block-6/vector-106.svg',
    nodeId: '148:639',
    className:
      'absolute h-[60.485px] left-[calc(50%+171.86px)] top-[921.43px] w-[116.376px]',
    insetClass: 'inset-[1.37%_-2.77%_-5.09%_-1.3%]',
    direction: 'rtl',
    start: 0.66,
    end: 0.73,
  },
  {
    src: '/images/block-6/vector-107.svg',
    nodeId: '148:641',
    className:
      'absolute h-[65.335px] left-[calc(75%+348.27px)] top-[840.1px] w-[70.48px]',
    insetClass: 'inset-[-0.9%_-3.97%_-0.89%_-3.81%]',
    direction: 'diag',
    start: 0.74,
    end: 0.81,
  },
];

function DrawnAccentLine({
  src,
  nodeId,
  className,
  insetClass,
  direction,
  start,
  end,
  scrollYProgress,
  parallaxX,
  parallaxY,
}: DrawnAccentLineProps) {
  const visibility = useTransform(scrollYProgress, (v) =>
    v <= start ? 'hidden' : 'visible'
  );

  const clipPath = useTransform(scrollYProgress, (v) => {
    const t = easeOutCubic(Math.min(1, Math.max(0, (v - start) / (end - start))));
    if (t >= 0.999) return 'none';
    const pct = ((1 - t) * 100).toFixed(1);
    if (direction === 'ltr') return `inset(0% ${pct}% 0% 0%)`;
    if (direction === 'rtl') return `inset(0% 0% 0% ${pct}%)`;
    if (direction === 'ttb') return `inset(0% 0% ${pct}% 0%)`;
    if (direction === 'btt') return `inset(${pct}% 0% 0% 0%)`;
    const p = t * 120;
    const x1 = Math.min(100, p);
    const x2 = Math.max(0, Math.min(100, p - 20));
    return `polygon(0% 0%, ${x1.toFixed(1)}% 0%, ${x2.toFixed(1)}% 100%, 0% 100%)`;
  });

  return (
    <motion.div
      className={className}
      data-node-id={nodeId}
      style={
        parallaxX && parallaxY
          ? { x: parallaxX, y: parallaxY, willChange: 'transform' }
          : undefined
      }
    >
      <motion.div
        className={`absolute ${insetClass}`}
        style={{ visibility, clipPath }}
      >
        <img alt="" className="block size-full max-w-none" src={src} />
      </motion.div>
    </motion.div>
  );
}

export const Block6Frame138405 = memo(function Block6Frame138405({
  scrollYProgress,
  onVisibleChange,
  suppressed = false,
  resetSignal = 0,
  lang = 'RU',
}: Block6Frame138405Props) {
  const [scale, setScale] = useState(1);

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothX = useSpring(rawMouseX, { stiffness: 65, damping: 24, mass: 0.9 });
  const smoothY = useSpring(rawMouseY, { stiffness: 65, damping: 24, mass: 0.9 });
  const clock = useMotionValue(0);
  const playProgress = useMotionValue(0);
  const prevResetRef = useRef(resetSignal);

  // Independent mouse parallax + subtle chaotic autonomous drift per element
  const leftTitleX = useTransform(
    [smoothX, clock],
    ([mx, t]: number[]) => mx * 11 + Math.sin(t * 0.68 + 0.4) * 2.5 + Math.cos(t * 1.15) * 1.1
  );
  const leftTitleY = useTransform(
    [smoothY, clock],
    ([my, t]: number[]) => my * -7 + Math.cos(t * 0.54 + 1.2) * 3.2 + Math.sin(t * 0.97) * 1.2
  );
  const rightTitleX = useTransform(
    [smoothX, clock],
    ([mx, t]: number[]) => mx * -14 + Math.sin(t * 0.77 + 2.3) * 3 + Math.cos(t * 1.31) * 1.3
  );
  const rightTitleY = useTransform(
    [smoothY, clock],
    ([my, t]: number[]) => my * 9 + Math.cos(t * 0.63 + 3.1) * 2.8 + Math.sin(t * 1.09) * 1.2
  );

  // Bottom blue bars — each moves independently on mouse + gentle chaotic float
  const bar1X = useTransform(
    [smoothX, clock],
    ([mx, t]: number[]) => mx * 7 + Math.sin(t * 0.82 + 0.9) * 2.2 + Math.cos(t * 1.43) * 0.9
  );
  const bar1Y = useTransform(
    [smoothY, clock],
    ([my, t]: number[]) => my * -6 + Math.cos(t * 0.61 + 2.0) * 3.5 + Math.sin(t * 1.11) * 1.1
  );
  const bar2X = useTransform(
    [smoothX, clock],
    ([mx, t]: number[]) => mx * -9 + Math.sin(t * 0.58 + 3.7) * 2.4 + Math.cos(t * 1.07) * 1.0
  );
  const bar2Y = useTransform(
    [smoothY, clock],
    ([my, t]: number[]) => my * 8 + Math.cos(t * 0.74 + 4.4) * 3.0 + Math.sin(t * 1.28) * 1.0
  );
  const bar3X = useTransform(
    [smoothX, clock],
    ([mx, t]: number[]) => mx * 10 + Math.sin(t * 0.69 + 5.1) * 2.6 + Math.cos(t * 1.36) * 0.9
  );
  const bar3Y = useTransform(
    [smoothY, clock],
    ([my, t]: number[]) => my * -5 + Math.cos(t * 0.53 + 1.5) * 3.4 + Math.sin(t * 1.02) * 1.2
  );

  const accentParallax: Record<
    string,
    { x: MotionValue<number>; y: MotionValue<number> }
  > = {
    '148:644': { x: leftTitleX, y: leftTitleY },
    '148:651': { x: rightTitleX, y: rightTitleY },
    '148:637': { x: bar1X, y: bar1Y },
    '148:639': { x: bar2X, y: bar2Y },
    '148:641': { x: bar3X, y: bar3Y },
  };

  useEffect(() => {
    const updateScale = () => {
      const sx = window.innerWidth / BASE_WIDTH;
      const sy = window.innerHeight / BASE_HEIGHT;
      setScale(Math.min(1, sx, sy));
    };
    const isLoopActive = () => {
      const v = scrollYProgress.get();
      return (
        !suppressed &&
        (playProgress.get() > 0.002 || (v > 0.005 && v < 0.92))
      );
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!isLoopActive()) return;
      rawMouseX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawMouseY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    let rafId = 0;
    let running = false;
    const tick = (time: number) => {
      if (!isLoopActive()) {
        running = false;
        return;
      }
      clock.set(time * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!running && isLoopActive()) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    startLoop();
    const isInRange = (v: number) => !suppressed && v >= 0.01 && v < 0.9;
    const isDirectJump = prevResetRef.current !== resetSignal;
    prevResetRef.current = resetSignal;
    if (resetSignal && !isInRange(scrollYProgress.get())) {
      playProgress.stop();
      playProgress.set(0);
      onVisibleChange?.(false);
    }
    let entered = isInRange(scrollYProgress.get());
    let isVisible = playProgress.get() > 0.02;
    let activeAnim: ReturnType<typeof animate> | null = null;
    if (entered) {
      if (!isVisible) {
        isVisible = true;
        onVisibleChange?.(true);
      }
      if (playProgress.get() < 1) {
        if (isDirectJump && playProgress.get() < 0.04) {
          playProgress.set(0.04);
        }
        activeAnim = animate(playProgress, 1, {
          duration: isDirectJump ? 1.85 : 3.2,
          ease: isDirectJump ? [0.22, 1, 0.36, 1] : 'easeInOut',
        });
      }
    }

    const unsubPlay = playProgress.on('change', (pp) => {
      if (pp > 0.002 && !suppressed) startLoop();
      if (!entered && isVisible && pp <= 0.02) {
        isVisible = false;
        onVisibleChange?.(false);
      }
    });

    const unsubScroll = scrollYProgress.on('change', (v) => {
      if (isLoopActive()) startLoop();
      if (isInRange(v) && !entered) {
        entered = true;
        if (!isVisible) {
          isVisible = true;
          onVisibleChange?.(true);
        }
        activeAnim?.stop();
        activeAnim = animate(playProgress, 1, {
          duration: 4.2,
          ease: 'easeInOut',
        });
      } else if ((suppressed || v < 0.005 || v >= 0.9) && entered) {
        entered = false;
        activeAnim?.stop();
        activeAnim = animate(playProgress, 0, {
          duration: 2.2,
          ease: 'easeInOut',
        });
      }
    });

    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      activeAnim?.stop();
      unsubPlay();
      unsubScroll();
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [
    rawMouseX,
    rawMouseY,
    clock,
    playProgress,
    scrollYProgress,
    onVisibleChange,
    suppressed,
    resetSignal,
  ]);

  const blockDisplay = useTransform(playProgress, (pp) =>
    suppressed || pp <= 0.002 ? 'none' : 'flex'
  );

  // Left title ("КАТАЛОГ И КЛАССЫ") zooms in from afar from the right side [0.02..0.16]
  const leftTitleOpacity = useTransform(playProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.02) / 0.06))
  );
  const leftTitleScale = useTransform(playProgress, (v) => {
    const t = easeOutCubic(Math.min(1, Math.max(0, (v - 0.02) / 0.14)));
    return 0.04 + t * 0.96;
  });

  // Right title ("ИНВЕНТАРЯ") zooms in from afar from the left side [0.06..0.20]
  const rightTitleOpacity = useTransform(playProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.06) / 0.06))
  );
  const rightTitleScale = useTransform(playProgress, (v) => {
    const t = easeOutCubic(Math.min(1, Math.max(0, (v - 0.06) / 0.14)));
    return 0.04 + t * 0.96;
  });

  // Card text reveals inside the marker-drawn cards
  const card1TextOpacity = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.22) / 0.14)))
  );
  const card2TextOpacity = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.3) / 0.14)))
  );
  const card3TextOpacity = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.38) / 0.14)))
  );

  // Bottom bar content reveals on top of the marker-drawn blue bars
  const bar1ContentOpacity = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.5) / 0.1)))
  );
  const bar2ContentOpacity = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.58) / 0.1)))
  );
  const bar3ContentOpacity = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.66) / 0.1)))
  );

  return (
    <motion.section
      className="pointer-events-none absolute inset-0 z-30 items-center justify-center overflow-hidden"
      style={{ display: blockDisplay }}
      data-node-id="138:405"
      data-name="Block6-138-405"
    >
      <div
        className="relative shrink-0"
        style={{
          width: `${BASE_WIDTH}px`,
          height: `${BASE_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* Left Title — Figma SVG 148:523, zooms from afar from the right side + subtle mouse parallax */}
        <motion.div
          className="absolute left-[81px] top-[114px] h-[129px] w-[1492px]"
          style={{
            opacity: leftTitleOpacity,
            scale: leftTitleScale,
            x: leftTitleX,
            y: leftTitleY,
            transformOrigin: '1820px 65px',
            willChange: 'transform, opacity',
          }}
          data-node-id="148:523"
          data-name="каталог и классы"
        >
          <img
            alt={
              lang === 'KG'
                ? 'КАТАЛОГ ЖАНА'
                : lang === 'EN'
                  ? 'GEAR CATALOG'
                  : 'КАТАЛОГ И КЛАССЫ'
            }
            className="absolute inset-0 block size-full max-w-none"
            src={
              lang === 'KG'
                ? '/images/block-6/title-1-kg.svg'
                : lang === 'EN'
                  ? '/images/block-6/title-1-en.svg'
                  : '/images/block-6/title-katalog.svg'
            }
          />
        </motion.div>

        {/* Right Title — Figma SVG 148:530, zooms from afar from the left side + subtle mouse parallax */}
        <motion.div
          className="absolute left-[944px] top-[236px] h-[134px] w-[901px]"
          style={{
            opacity: rightTitleOpacity,
            scale: rightTitleScale,
            x: rightTitleX,
            y: rightTitleY,
            transformOrigin: '-900px 67px',
            willChange: 'transform, opacity',
          }}
          data-node-id="148:530"
          data-name="инвентаря"
        >
          <img
            alt={
              lang === 'KG'
                ? 'ИНВЕНТАРЬ'
                : lang === 'EN'
                  ? 'RENTAL TIERS'
                  : 'ИНВЕНТАРЯ'
            }
            className="absolute inset-0 block size-full max-w-none"
            src={
              lang === 'KG'
                ? '/images/block-6/title-2-kg.svg'
                : lang === 'EN'
                  ? '/images/block-6/title-2-en.svg'
                  : '/images/block-6/title-inventarya.svg'
            }
          />
        </motion.div>

        {/* Bottom Blue Bar 1 (Left) — comic marker draw + subtle mouse parallax */}
        <motion.div
          className="absolute left-[76px] top-[846px] h-[140.5px] w-[568px]"
          style={{ x: bar1X, y: bar1Y, willChange: 'transform' }}
          data-node-id="148:462"
        >
          <DrawnMarkerSvg
            src="/images/block-6/rect-1.svg"
            markerPath={BAR_MARKER_PATH}
            strokeWidth={290}
            scrollYProgress={playProgress}
            start={0.46}
            end={0.6}
            wrapperClassName="absolute inset-0"
          />
        </motion.div>

        {/* Bottom Blue Bar 3 (Right) — comic marker draw + subtle mouse parallax */}
        <motion.div
          className="absolute left-[calc(50%+321px)] top-[848.5px] h-[130px] w-[563px]"
          style={{ x: bar3X, y: bar3Y, willChange: 'transform' }}
          data-node-id="148:463"
        >
          <DrawnMarkerSvg
            src="/images/block-6/rect-2.svg"
            markerPath={BAR_MARKER_PATH}
            strokeWidth={290}
            scrollYProgress={playProgress}
            start={0.62}
            end={0.76}
            wrapperClassName="absolute inset-0"
          />
        </motion.div>

        {/* Bottom Blue Bar 2 (Middle) — comic marker draw + subtle mouse parallax */}
        <motion.div
          className="absolute left-[calc(25%+195px)] top-[849.5px] h-[133px] w-[566px]"
          style={{ x: bar2X, y: bar2Y, willChange: 'transform' }}
          data-node-id="148:464"
        >
          <DrawnMarkerSvg
            src="/images/block-6/rect-3.svg"
            markerPath={BAR_MARKER_PATH}
            strokeWidth={290}
            scrollYProgress={playProgress}
            start={0.54}
            end={0.68}
            wrapperClassName="absolute inset-0"
          />
        </motion.div>

        {/* White Card 1: Класс Basic */}
        <div
          className="contents"
          data-node-id="148:577"
        >
          <div
            className="absolute left-[76px] top-[445.25px] h-[361.752px] w-[563px]"
            data-node-id="148:546"
          >
            <DrawnMarkerSvg
              src="/images/block-6/card-1.svg"
              markerPath={CARD_MARKER_PATH}
              strokeWidth={260}
              scrollYProgress={playProgress}
              start={0.18}
              end={0.34}
              wrapperClassName="absolute inset-[-0.14%_0]"
            />
          </div>
          <motion.div style={{ opacity: card1TextOpacity }}>
            <div
              className="absolute left-[104px] top-[487.5px] flex h-[37.712px] w-[268.225px] items-center justify-center"
              data-node-id="148:495"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative whitespace-nowrap text-[49.356px] font-medium leading-[0] text-[#434343]">
                  <span className="leading-normal">{TRANSLATIONS[lang].block6.cards[0].prefix}</span>
                  <span className="font-semibold leading-normal text-[#007de4]">
                    {TRANSLATIONS[lang].block6.cards[0].tier}
                  </span>
                </p>
              </div>
            </div>
            <div
              className="absolute left-[103px] top-[600px] flex h-[151.108px] w-[487.679px] items-center justify-center"
              data-node-id="148:504"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative w-[486.743px] text-[33.836px] font-normal leading-normal text-[#434343]">
                  {TRANSLATIONS[lang].block6.cards[0].lines[0]}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* White Card 2: Класс Premium */}
        <div
          className="contents"
          data-node-id="148:552"
        >
          <div
            className="absolute left-[calc(25%+195px)] top-[434.34px] h-[376.406px] w-[579.5px]"
            data-node-id="148:548"
          >
            <DrawnMarkerSvg
              src="/images/block-6/card-2.svg"
              markerPath={CARD_MARKER_PATH}
              strokeWidth={260}
              scrollYProgress={playProgress}
              start={0.26}
              end={0.42}
              wrapperClassName="absolute inset-[-0.14%_0_-0.13%_0]"
            />
          </div>
          <motion.div style={{ opacity: card2TextOpacity }}>
            <div
              className="absolute left-[calc(25%+229px)] top-[487.5px] flex h-[38.211px] w-[346.223px] items-center justify-center"
              data-node-id="148:506"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative whitespace-nowrap text-[49.356px] font-medium leading-[0] text-[#434343]">
                  <span className="leading-normal">{TRANSLATIONS[lang].block6.cards[1].prefix}</span>
                  <span className="font-semibold leading-normal text-[#007de4]">
                    {TRANSLATIONS[lang].block6.cards[1].tier}
                  </span>
                </p>
              </div>
            </div>
            <div
              className="absolute left-[calc(25%+229px)] top-[600px] flex h-[151.108px] w-[487.679px] items-center justify-center"
              data-node-id="148:507"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative w-[486.743px] text-[33.836px] font-normal leading-normal text-[#434343]">
                  {TRANSLATIONS[lang].block6.cards[1].lines[0]}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* White Card 3: Класс Professional */}
        <div
          className="contents"
          data-node-id="148:550"
        >
          <div
            className="absolute left-[calc(50%+321px)] top-[424px] h-[390.5px] w-[563px]"
            data-node-id="148:501"
          >
            <DrawnMarkerSvg
              src="/images/block-6/card-3.svg"
              markerPath={CARD_MARKER_PATH}
              strokeWidth={260}
              scrollYProgress={playProgress}
              start={0.34}
              end={0.5}
              wrapperClassName="absolute inset-[-0.13%_0]"
            />
          </div>
          <motion.div style={{ opacity: card3TextOpacity }}>
            <div
              className="absolute left-[calc(50%+359px)] top-[487.5px] flex h-[38.697px] w-[422.221px] items-center justify-center"
              data-node-id="148:508"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative whitespace-nowrap text-[49.356px] font-medium leading-[0] text-[#434343]">
                  <span className="leading-normal">{TRANSLATIONS[lang].block6.cards[2].prefix}</span>
                  <span className="font-semibold leading-normal text-[#007de4]">
                    {TRANSLATIONS[lang].block6.cards[2].tier}
                  </span>
                </p>
              </div>
            </div>
            <div
              className="absolute left-[calc(50%+359px)] top-[600px] flex h-[150.947px] w-[462.437px] items-center justify-center"
              data-node-id="148:509"
            >
              <div className="flex-none rotate-[0.37deg]">
                <div className="relative w-[461.5px] text-[33.836px] font-normal leading-[0] text-[#434343]">
                  <p className="mb-0 leading-normal">{TRANSLATIONS[lang].block6.cards[2].lines[0]}</p>
                  <p className="mb-0 leading-normal">{TRANSLATIONS[lang].block6.cards[2].lines[1]}</p>
                  <p className="leading-normal">
                    {TRANSLATIONS[lang].block6.cards[2].lines[2]}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Item 1 */}
        <motion.div
          className="absolute left-[104px] top-[846px] flex h-[140.5px] items-center gap-[27px]"
          style={{
            opacity: bar1ContentOpacity,
            x: bar1X,
            y: bar1Y,
            willChange: 'transform',
          }}
          data-node-id="148:580"
        >
          <div className="relative h-[61px] w-[58px] shrink-0" data-node-id="148:579">
            <img
              alt=""
              className="absolute inset-0 block size-full max-w-none"
              src="/images/block-6/icon-1.svg"
            />
          </div>
          <div
            className="relative flex shrink-0 rotate-[0.37deg] flex-col items-start gap-[6px]"
            data-node-id="148:576"
          >
            <p
              className="whitespace-nowrap text-[28px] font-medium leading-tight text-white"
              data-node-id="148:573"
            >
              {TRANSLATIONS[lang].block6.bars[0].title}
            </p>
            <p
              className="whitespace-nowrap text-[24px] font-normal leading-tight text-white"
              data-node-id="148:571"
            >
              {TRANSLATIONS[lang].block6.bars[0].body}
            </p>
          </div>
        </motion.div>

        {/* Bottom Item 2 */}
        <motion.div
          className="absolute left-[calc(25%+229px)] top-[849.5px] flex h-[133px] items-center gap-[27px]"
          style={{
            opacity: bar2ContentOpacity,
            x: bar2X,
            y: bar2Y,
            willChange: 'transform',
          }}
          data-node-id="148:581"
        >
          <div className="relative h-[58px] w-[61px] shrink-0" data-node-id="148:582">
            <img
              alt=""
              className="absolute inset-0 block size-full max-w-none"
              src="/images/block-6/icon-2.svg"
            />
          </div>
          <div
            className="relative flex shrink-0 rotate-[0.37deg] flex-col items-start gap-[6px]"
            data-node-id="148:586"
          >
            <p
              className="whitespace-nowrap text-[28px] font-medium leading-tight text-white"
              data-node-id="148:587"
            >
              {TRANSLATIONS[lang].block6.bars[1].title}
            </p>
            <p
              className="whitespace-nowrap text-[24px] font-normal leading-tight text-white"
              data-node-id="148:588"
            >
              {TRANSLATIONS[lang].block6.bars[1].body}
            </p>
          </div>
        </motion.div>

        {/* Bottom Item 3 */}
        <motion.div
          className="absolute left-[calc(50%+356px)] top-[848.5px] flex h-[130px] items-center gap-[27px]"
          style={{
            opacity: bar3ContentOpacity,
            x: bar3X,
            y: bar3Y,
            willChange: 'transform',
          }}
          data-node-id="148:592"
        >
          <div className="relative h-[58px] w-[61px] shrink-0" data-node-id="148:593">
            <img
              alt=""
              className="absolute inset-0 block size-full max-w-none"
              src="/images/block-6/icon-3.svg"
            />
          </div>
          <div
            className="relative flex shrink-0 rotate-[0.37deg] flex-col items-start gap-[6px]"
            data-node-id="148:597"
          >
            <p
              className="whitespace-nowrap text-[28px] font-medium leading-tight text-white"
              data-node-id="148:598"
            >
              {TRANSLATIONS[lang].block6.bars[2].title}
            </p>
            <p
              className="whitespace-nowrap text-[24px] font-normal leading-tight text-white"
              data-node-id="148:599"
            >
              {TRANSLATIONS[lang].block6.bars[2].body}
            </p>
          </div>
        </motion.div>

        {/* All 22 sketchy accent lines — refined directional draw-in */}
        {ACCENT_LINES.map((line) => (
          <DrawnAccentLine
            key={line.nodeId}
            {...line}
            scrollYProgress={playProgress}
            parallaxX={accentParallax[line.nodeId]?.x}
            parallaxY={accentParallax[line.nodeId]?.y}
          />
        ))}
      </div>
    </motion.section>
  );
});
