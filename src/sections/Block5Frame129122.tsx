import { memo, useEffect, useId, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

interface Block5Frame129122Props {
  /** Normalized 0..1 progress for Block 5 */
  scrollYProgress: MotionValue<number>;
  /** Keeps Block 5 hidden while Block 6 is still finishing its exit animation */
  suppressed?: boolean;
}

const BLUE_BARS = [
  {
    src: '/images/block-5/vector-68.svg',
    nodeId: '130:221',
    className: 'absolute left-[133px] top-[196px] h-[112px] w-[783.5px]',
    openStart: 0.18,
    openEnd: 0.22,
    closeStart: 0.28,
    closeEnd: 0.32,
  },
  {
    src: '/images/block-5/vector-69.svg',
    nodeId: '130:223',
    className: 'absolute left-[132px] top-[354px] h-[104px] w-[550.5px]',
    openStart: 0.31,
    openEnd: 0.35,
    closeStart: 0.43,
    closeEnd: 0.47,
  },
  {
    src: '/images/block-5/vector-70.svg',
    nodeId: '130:235-new',
    className: 'absolute left-[132px] top-[510px] h-[110px] w-[780px]',
    openStart: 0.46,
    openEnd: 0.5,
    closeStart: 0.58,
    closeEnd: 0.62,
  },
  {
    src: '/images/block-5/vector-71.svg',
    nodeId: '130:235',
    className: 'absolute left-[132.5px] top-[664px] h-[112px] w-[776px]',
    openStart: 0.61,
    openEnd: 0.65,
    closeStart: 0.72,
    closeEnd: 0.76,
  },
  {
    src: '/images/block-5/vector-70.svg',
    nodeId: '130:236',
    className: 'absolute left-[132px] top-[822px] h-[106px] w-[776px]',
    openStart: 0.75,
    openEnd: 0.79,
    closeStart: 1.1, // stays open until reverse 3D exit
    closeEnd: 1.2,
  },
] as const;

const STEP_ILLUSTRATIONS = [
  {
    src: '/images/block-5/step-1.webp',
    topSrc: '/images/block-5/step-1-top.webp',
    alt: 'Шаг 1 — Регистрация',
    inStart: 0.19,
    inEnd: 0.23,
    outStart: 0.3,
    outEnd: 0.34,
    clipToBox: false,
  },
  {
    src: '/images/block-5/step-2.webp',
    topSrc: '/images/block-5/step-2-top.webp',
    alt: 'Шаг 2 — Выбор прокатной точки',
    inStart: 0.32,
    inEnd: 0.36,
    outStart: 0.45,
    outEnd: 0.49,
    clipToBox: false,
  },
  {
    src: '/images/block-5/step-3-new.webp',
    topSrc: '/images/block-5/step-3-new-top.webp',
    alt: 'Шаг 3 — Укажите параметры и комплект инвентаря',
    inStart: 0.47,
    inEnd: 0.51,
    outStart: 0.6,
    outEnd: 0.64,
    clipToBox: true,
  },
  {
    src: '/images/block-5/step-3.webp',
    topSrc: '/images/block-5/step-3-top.webp',
    alt: 'Шаг 4 — Онлайн-оплата брони',
    inStart: 0.62,
    inEnd: 0.66,
    outStart: 0.74,
    outEnd: 0.78,
    clipToBox: false,
  },
  {
    src: '/images/block-5/step-4.webp',
    topSrc: '/images/block-5/step-4-top.webp',
    alt: 'Шаг 5 — Сканирование QR-кода',
    inStart: 0.76,
    inEnd: 0.8,
    outStart: 1.1,
    outEnd: 1.2,
    clipToBox: false,
  },
] as const;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Realistic back-and-forth comic marker stroke paths (in 0..1000 x 0..1000 mask space)
const BAR_MARKER_PATH =
  'M -40 160 L 140 -60 L 20 540 L 340 -60 L 180 1060 L 540 -60 L 380 1060 L 740 -60 L 580 1060 L 940 -60 L 780 1060 L 1060 220 L 940 1060';

const ILLUST_MARKER_PATH =
  'M -40 120 L 220 -60 L -40 440 L 520 -60 L -40 780 L 840 -60 L 40 1060 L 1060 120 L 360 1060 L 1060 440 L 680 1060 L 1060 800 L 960 1060';

function DrawnBlueBar({
  bar,
  scrollYProgress,
}: {
  bar: (typeof BLUE_BARS)[number];
  scrollYProgress: MotionValue<number>;
}) {
  const maskId = 'bar-marker-' + useId().replace(/:/g, '');

  // 1 = fully covering the step text, 0 = completely un-drawn (text revealed)
  const cover = useTransform(scrollYProgress, (v) => {
    if (v <= bar.openStart) return 1;
    if (v < bar.openEnd) {
      const t = (v - bar.openStart) / (bar.openEnd - bar.openStart);
      return 1 - easeInOutCubic(t);
    }
    if (v <= bar.closeStart) return 0;
    if (v < bar.closeEnd) {
      const t = (v - bar.closeStart) / (bar.closeEnd - bar.closeStart);
      return easeInOutCubic(t);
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
    <div className={bar.className} data-node-id={bar.nodeId}>
      {phase === 'solid' ? (
        <img
          src={bar.src}
          alt=""
          decoding="async"
          className="absolute inset-0 block size-full max-w-none"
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
                d={BAR_MARKER_PATH}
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
            href={bar.src}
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

const RIGHT_BOX_CLIP_D =
  'M0.559825 64.5613H161.06L713.56 0.561262V695.061L0.559825 753.561L34.5598 427.561L0.559825 296.561V64.5613Z';
const RIGHT_BOX_CSS_CLIP =
  'polygon(0.08% 8.56%, 22.56% 8.56%, 99.93% 0.07%, 99.93% 92.17%, 0.08% 99.93%, 4.84% 56.7%, 0.08% 39.33%)';

function StepIllustration({
  item,
  src,
  scrollYProgress,
  opacity = 1,
}: {
  item: (typeof STEP_ILLUSTRATIONS)[number];
  src: string;
  scrollYProgress: MotionValue<number>;
  opacity?: number;
}) {
  const maskId = 'illust-marker-' + useId().replace(/:/g, '');
  const boxClipId = 'illust-box-' + useId().replace(/:/g, '');

  const amt = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(
      1,
      Math.max(0, (v - item.inStart) / (item.inEnd - item.inStart))
    );
    const exit =
      v <= item.outStart
        ? 1
        : Math.max(0, 1 - (v - item.outStart) / (item.outEnd - item.outStart));
    return easeInOutCubic(enter) * easeInOutCubic(exit);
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
    <div
      className="pointer-events-none absolute left-[calc(50%+145.5px)] top-[138px] h-[753px] w-[713px]"
      style={{ opacity }}
    >
      {phase === 'solid' ? (
        <img
          src={src}
          alt={item.alt}
          decoding="async"
          className={`absolute inset-0 block size-full max-w-none ${item.clipToBox ? 'object-cover' : 'object-fill'}`}
          style={
            item.clipToBox ? { clipPath: RIGHT_BOX_CSS_CLIP } : undefined
          }
        />
      ) : (
        <svg
          viewBox={item.clipToBox ? '0 0 714.06 754.109' : '0 0 1000 1000'}
          preserveAspectRatio="none"
          className="absolute inset-0 block size-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {item.clipToBox && (
              <clipPath id={boxClipId}>
                <path d={RIGHT_BOX_CLIP_D} />
              </clipPath>
            )}
            <mask id={maskId}>
              <rect
                width={item.clipToBox ? 714.06 : 1000}
                height={item.clipToBox ? 754.109 : 1000}
                fill="black"
              />
              <motion.path
                d={ILLUST_MARKER_PATH}
                transform={
                  item.clipToBox ? 'scale(0.71406 0.754109)' : undefined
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
          <g clipPath={item.clipToBox ? `url(#${boxClipId})` : undefined}>
            <image
              href={src}
              x="0"
              y="0"
              width={item.clipToBox ? 714.06 : 1000}
              height={item.clipToBox ? 754.109 : 1000}
              preserveAspectRatio={item.clipToBox ? 'xMidYMid slice' : 'none'}
              mask={`url(#${maskId})`}
            />
          </g>
        </svg>
      )}
    </div>
  );
}

export const Block5Frame129122 = memo(function Block5Frame129122({
  scrollYProgress,
  suppressed = false,
}: Block5Frame129122Props) {
  const [scale, setScale] = useState(1);

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothX = useSpring(rawMouseX, { stiffness: 70, damping: 24, mass: 0.85 });
  const smoothY = useSpring(rawMouseY, { stiffness: 70, damping: 24, mass: 0.85 });
  const reenterAmt = useMotionValue(suppressed ? 0 : 1);
  const prevSuppressedRef = useRef(suppressed);

  useEffect(() => {
    const wasSuppressed = prevSuppressedRef.current;
    prevSuppressedRef.current = suppressed;
    if (suppressed) {
      reenterAmt.set(0);
      return;
    }
    if (wasSuppressed) {
      reenterAmt.set(0);
      const ctrl = animate(reenterAmt, 1, {
        duration: 1.2,
        ease: [0.22, 1, 0.36, 1],
      });
      return () => ctrl.stop();
    }
  }, [suppressed, reenterAmt]);

  useEffect(() => {
    const updateScale = () => {
      const sx = window.innerWidth / BASE_WIDTH;
      const sy = window.innerHeight / BASE_HEIGHT;
      setScale(Math.min(1, sx, sy));
    };
    const handleMouseMove = (e: MouseEvent) => {
      const v = scrollYProgress.get();
      if (suppressed || v <= 0.001 || v >= 0.995) return;
      rawMouseX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawMouseY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [rawMouseX, rawMouseY, scrollYProgress, suppressed]);

  const blockDisplay = useTransform(scrollYProgress, (v) =>
    suppressed || v <= 0.001 || v >= 0.995 ? 'none' : 'flex'
  );

  const blockOpacity = useTransform(
    [scrollYProgress, reenterAmt],
    ([v, ra]: number[]) => {
      if (v <= 0.001 || v >= 0.995) return 0;
      const enter = 1 - Math.pow(1 - Math.min(1, v / 0.08), 3);
      const exit =
        v <= 0.92 ? 1 : Math.max(0, 1 - (v - 0.92) / (0.995 - 0.92));
      return enter * exit * Math.min(1, ra * 2.2);
    }
  );

  // Wide-angle 3D perspective camera fly-in from high above onto the card, then reverse 3D fly-out on scroll exit
  const flyProgress = useTransform(
    [scrollYProgress, reenterAmt],
    ([v, ra]: number[]) => {
      const enter = 1 - Math.pow(1 - Math.min(1, Math.max(0, v / 0.18)), 3);
      const exit =
        v <= 0.86
          ? 1
          : Math.pow(
              Math.max(0, 1 - (v - 0.86) / (0.995 - 0.86)),
              2.2
            );
      return enter * exit * ra;
    }
  );

  const perspectiveOrigin = useTransform(flyProgress, (p) => {
    if (p >= 0.995) return '50% 50%';
    const oy = Math.round((16 + p * 34) * 2) / 2; // round to 0.5% steps during fly-in/out
    return `50% ${oy}%`;
  });

  const stageTransform = useTransform(
    [flyProgress, smoothX, smoothY],
    ([p, mx, my]: number[]) => {
      const rotX = (1 - p) * 76 + p * (-my * 3.5);
      const rotY = (1 - p) * -7 + p * (mx * 4.5);
      const rotZ = (1 - p) * -7;
      const tz = (1 - p) * -760;
      const ty = (1 - p) * 340;
      const s = scale * (0.76 + p * 0.24);
      return `translate3d(0px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    }
  );

  // Layered 3D mouse parallax offsets for depth separation
  const textLayerX = useTransform(smoothX, (mx) => mx * 7);
  const textLayerY = useTransform(smoothY, (my) => my * 5);
  const barsLayerX = useTransform(smoothX, (mx) => mx * 13);
  const barsLayerY = useTransform(smoothY, (my) => my * 9);
  const rightLayerX = useTransform(smoothX, (mx) => mx * -11);
  const rightLayerY = useTransform(smoothY, (my) => my * 8);
  const rightTopLayerX = useTransform(smoothX, (mx) => mx * -28);
  const rightTopLayerY = useTransform(smoothY, (my) => my * 20);
  const accentsLayerX = useTransform(smoothX, (mx) => mx * 17);
  const accentsLayerY = useTransform(smoothY, (my) => my * 12);

  // Hide the blue zigzag inside the right box as soon as Step 1 illustration starts appearing
  const zigzagOpacity = useTransform(scrollYProgress, (v) => {
    if (v <= 0.19) return 1;
    if (v >= 0.24) return 0;
    return 1 - (v - 0.19) / 0.05;
  });
  const zigzagVisibility = useTransform(scrollYProgress, (v) =>
    v >= 0.24 ? 'hidden' : 'visible'
  );

  return (
    <motion.section
      className="pointer-events-none absolute inset-0 z-[38] items-center justify-center overflow-hidden"
      style={{
        display: blockDisplay,
        opacity: blockOpacity,
        perspective: '680px',
        perspectiveOrigin,
        willChange: 'opacity',
      }}
      data-node-id="129:122"
      data-name="Block5-129-122"
    >
      <motion.div
        className="relative shrink-0"
        style={{
          width: `${BASE_WIDTH}px`,
          height: `${BASE_HEIGHT}px`,
          transform: stageTransform,
          transformOrigin: 'center center',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {/* Outer tilted white card with blue border — alternating 2-frame comic boil */}
        <div
          className="absolute left-[76px] top-[99px] h-[904.5px] w-[1769.104px]"
          data-node-id="130:153"
        >
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none"
            style={{
              animation: 'frame-toggle-a 0.5s steps(1, end) infinite',
              willChange: 'opacity',
            }}
            src="/images/block-5/vector-65.svg"
          />
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none opacity-0"
            style={{
              animation: 'frame-toggle-b 0.5s steps(1, end) infinite',
              willChange: 'opacity',
            }}
            src="/images/block-5/vector-65-frame2.svg"
          />
        </div>

        {/* Step 1..4 text rows — lifted 3D parallax layer */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            x: textLayerX,
            y: textLayerY,
            z: 18,
            willChange: 'transform',
          }}
        >
        {/* Step 1 row */}
        <div
          className="absolute left-[144px] top-[212px] flex w-[763px] items-center gap-[16px]"
          data-node-id="130:170"
        >
          <div
            className="relative inline-grid shrink-0 grid-cols-[max-content] grid-rows-[max-content] place-items-start leading-[0]"
            data-node-id="130:169"
          >
            <div
              className="relative col-1 row-1 ml-0 mt-0 h-[61px] w-[50.5px]"
              data-node-id="130:166"
            >
              <img
                alt=""
                className="absolute inset-0 block size-full max-w-none"
                src="/images/block-5/vector-66.svg"
              />
            </div>
            <div
              className="relative col-1 row-1 ml-[17.84px] mt-[18px] flex h-[25.089px] w-[14.16px] items-center justify-center"
              data-node-id="130:167"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative whitespace-nowrap text-[33.836px] font-bold leading-normal text-white">
                  1
                </p>
              </div>
            </div>
          </div>
          <div
            className="relative flex h-[70.451px] w-[696.944px] shrink-0 items-center justify-center"
            data-node-id="130:157"
          >
            <div className="flex-none rotate-[0.37deg]">
              <p className="relative w-[696.536px] text-[33.836px] font-normal leading-normal text-[#434343]">
                <span className="font-bold">Скачайте приложение</span>
                <span> и зарегистрируйтесь по номеру телефона.</span>
              </p>
            </div>
          </div>
        </div>

        {/* Step 2 row */}
        <div
          className="absolute left-[144px] top-[368px] flex items-center gap-[16px]"
          data-node-id="130:171"
        >
          <div
            className="relative inline-grid shrink-0 grid-cols-[max-content] grid-rows-[max-content] place-items-start leading-[0]"
            data-node-id="130:172"
          >
            <div
              className="relative col-1 row-1 ml-0 mt-0 flex h-[61px] w-[50.5px] items-center justify-center"
              data-node-id="130:173"
            >
              <div className="flex-none rotate-180">
                <div className="relative h-[61px] w-[50.5px]">
                  <img
                    alt=""
                    className="absolute inset-0 block size-full max-w-none"
                    src="/images/block-5/vector-67.svg"
                  />
                </div>
              </div>
            </div>
            <div
              className="relative col-1 row-1 ml-[14.84px] mt-[18.27px] flex h-[25.134px] w-[21.159px] items-center justify-center"
              data-node-id="130:174"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative whitespace-nowrap text-[33.836px] font-bold leading-normal text-white">
                  2
                </p>
              </div>
            </div>
          </div>
          <div
            className="relative flex h-[68.934px] w-[459.609px] shrink-0 items-center justify-center"
            data-node-id="130:175"
          >
            <div className="flex-none rotate-[0.37deg]">
              <p className="relative w-[459.197px] text-[33.836px] font-normal leading-normal text-[#434343]">
                <span className="font-bold">Выберите прокатную точку</span>
                <span> и укажите даты поездки.</span>
              </p>
            </div>
          </div>
        </div>

        {/* Step 3 row (NEW) */}
        <div
          className="absolute left-[144px] top-[524px] flex items-center gap-[16px]"
          data-node-id="130:224-new"
        >
          <div className="relative inline-grid shrink-0 grid-cols-[max-content] grid-rows-[max-content] place-items-start leading-[0]">
            <div className="relative col-1 row-1 ml-0 mt-0 flex h-[61px] w-[50.5px] items-center justify-center">
              <div className="flex-none rotate-180">
                <div className="relative h-[61px] w-[50.5px]">
                  <img
                    alt=""
                    className="absolute inset-0 block size-full max-w-none"
                    src="/images/block-5/vector-67.svg"
                  />
                </div>
              </div>
            </div>
            <div className="relative col-1 row-1 ml-[13.84px] mt-[17.84px] flex h-[25.14px] w-[22.159px] items-center justify-center">
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative whitespace-nowrap text-[33.836px] font-bold leading-normal text-white">
                  3
                </p>
              </div>
            </div>
          </div>
          <div className="relative flex h-[70px] w-[690px] shrink-0 items-center justify-center">
            <div className="flex-none rotate-[0.37deg]">
              <p className="relative w-[688px] text-[33.836px] font-normal leading-normal text-[#434343]">
                <span className="font-bold">Укажите параметры</span>
                <span>
                  {' '}
                  - рост, вес, размер ноги и выберите комплект инвентаря.
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Step 4 row */}
        <div
          className="absolute left-[144px] top-[682px] flex items-center gap-[16px]"
          data-node-id="130:224"
        >
          <div
            className="relative inline-grid shrink-0 grid-cols-[max-content] grid-rows-[max-content] place-items-start leading-[0]"
            data-node-id="130:225"
          >
            <div
              className="relative col-1 row-1 ml-0 mt-0 flex h-[61px] w-[50.5px] items-center justify-center"
              data-node-id="130:226"
            >
              <div className="flex-none rotate-180">
                <div className="relative h-[61px] w-[50.5px]">
                  <img
                    alt=""
                    className="absolute inset-0 block size-full max-w-none"
                    src="/images/block-5/vector-67.svg"
                  />
                </div>
              </div>
            </div>
            <div
              className="relative col-1 row-1 ml-[13.84px] mt-[17.84px] flex h-[25.14px] w-[22.159px] items-center justify-center"
              data-node-id="130:227"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative whitespace-nowrap text-[33.836px] font-bold leading-normal text-white">
                  4
                </p>
              </div>
            </div>
          </div>
          <div
            className="relative flex h-[70px] w-[690px] shrink-0 items-center justify-center"
            data-node-id="130:228"
          >
            <div className="flex-none rotate-[0.37deg]">
              <p className="relative w-[688px] text-[33.836px] font-normal leading-normal text-[#434343]">
                <span className="font-bold">Оплатите бронь онлайн</span>
                <span> через Finik и получите персональный офлайн QR-код.</span>
              </p>
            </div>
          </div>
        </div>

        {/* Step 5 row */}
        <div
          className="absolute left-[144px] top-[838px] flex items-center gap-[16px]"
          data-node-id="130:229"
        >
          <div
            className="relative inline-grid shrink-0 grid-cols-[max-content] grid-rows-[max-content] place-items-start leading-[0]"
            data-node-id="130:230"
          >
            <div
              className="relative col-1 row-1 ml-0 mt-0 flex h-[61px] w-[50.5px] items-center justify-center"
              data-node-id="130:231"
            >
              <div className="flex-none rotate-180">
                <div className="relative h-[61px] w-[50.5px]">
                  <img
                    alt=""
                    className="absolute inset-0 block size-full max-w-none"
                    src="/images/block-5/vector-67.svg"
                  />
                </div>
              </div>
            </div>
            <div
              className="relative col-1 row-1 ml-[13.84px] mt-[18.34px] flex h-[25.14px] w-[22.159px] items-center justify-center"
              data-node-id="130:232"
            >
              <div className="flex-none rotate-[0.37deg]">
                <p className="relative whitespace-nowrap text-[33.836px] font-bold leading-normal text-white">
                  5
                </p>
              </div>
            </div>
          </div>
          <div
            className="relative flex h-[70.312px] w-[675.204px] shrink-0 items-center justify-center"
            data-node-id="130:233"
          >
            <div className="flex-none rotate-[0.37deg]">
              <p className="relative w-[674.796px] text-[33.836px] font-normal leading-normal text-[#434343]">
                <span className="font-bold">Приезжайте на базу</span>
                <span>
                  {' '}
                  и сканируйте QR-код — снаряжение будет готово к выдаче.
                </span>
              </p>
            </div>
          </div>
        </div>

        </motion.div>

        {/* 4 blue tilted horizontal bars — elevated 3D parallax layer */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            x: barsLayerX,
            y: barsLayerY,
            z: 34,
            willChange: 'transform',
          }}
        >
        {/* 4 blue tilted horizontal bars — comic draw-out & draw-in per step */}
        {BLUE_BARS.map((bar) => (
          <DrawnBlueBar
            key={bar.nodeId}
            bar={bar}
            scrollYProgress={scrollYProgress}
          />
        ))}
        </motion.div>

        {/* Right white tilted box + zigzag + illustrations — counter-parallax 3D layer */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            x: rightLayerX,
            y: rightLayerY,
            z: 28,
            willChange: 'transform',
          }}
        >
        {/* Right white tilted box */}
        <div
          className="absolute left-[calc(50%+145.5px)] top-[138px] h-[753px] w-[713px]"
          data-node-id="130:237"
        >
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none"
            src="/images/block-5/vector-72.svg"
          />
        </div>

        {/* Big sketchy blue zigzag inside right box (hides once Step 1 illustration appears) */}
        <motion.div
          className="absolute left-[calc(50%+149.04px)] top-[200.72px] h-[666.892px] w-[695.542px]"
          style={{ opacity: zigzagOpacity, visibility: zigzagVisibility }}
          data-node-id="132:394"
        >
          <div className="absolute inset-[0_0_-0.39%_-0.22%]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-84.svg"
            />
          </div>
        </motion.div>

        {/* Step 1..4 right-box illustrations drawing in over the zigzag */}
        {STEP_ILLUSTRATIONS.map((item) => (
          <StepIllustration
            key={item.src}
            item={item}
            src={item.src}
            scrollYProgress={scrollYProgress}
            opacity={0.5}
          />
        ))}
        </motion.div>

        {/* Step 1..4 foreground overlay images — elevated 3D parallax layer further out from base illustrations */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            x: rightTopLayerX,
            y: rightTopLayerY,
            z: 96,
            willChange: 'transform',
          }}
        >
          {STEP_ILLUSTRATIONS.map((item) => (
            <StepIllustration
              key={item.topSrc}
              item={item}
              src={item.topSrc}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </motion.div>

        {/* Sketchy blue accent strokes — top floating 3D parallax layer */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            x: accentsLayerX,
            y: accentsLayerY,
            z: 48,
            willChange: 'transform',
          }}
        >
        <div
          className="absolute left-[115px] top-[263px] h-[50.716px] w-[65.464px]"
          data-node-id="131:243"
        >
          <div className="absolute inset-[-0.36%_0_-4.69%_-4.12%]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-73.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[calc(25%+364.13px)] top-[193px] h-[53.95px] w-[96.425px]"
          data-node-id="131:249"
        >
          <div className="absolute inset-[-1.02%_-2.95%_0_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-74.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[calc(25%+151.1px)] top-[356.6px] h-[104.219px] w-[75.732px]"
          data-node-id="131:250"
        >
          <div className="absolute inset-[-0.62%_-3.95%_0_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-75.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[361.97px] top-[776px] h-[0.782px] w-[245.09px]"
          data-node-id="131:251"
        >
          <div className="absolute inset-[-334.95%_0_-334.72%_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-76.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[128.36px] top-[666.6px] h-[1.489px] w-[106.7px]"
          data-node-id="131:253"
        >
          <div className="absolute inset-[-158.99%_0_-152.24%_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-77.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[128.62px] top-[900px] h-[40.707px] w-[56.284px]"
          data-node-id="131:254"
        >
          <div className="absolute inset-[0_0_-6.34%_-4.77%]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-78.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[calc(25%+201.44px)] top-[821px] h-[0.327px] w-[195.255px]"
          data-node-id="131:255"
        >
          <div className="absolute inset-[-874.67%_0_-866.34%_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-79.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[calc(25%+308.33px)] top-[920px] h-[3.271px] w-[66.78px]"
          data-node-id="131:256"
        >
          <div className="absolute inset-[-49.23%_0_-49.88%_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-80.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[calc(50%+145.43px)] top-[455.96px] h-[310.278px] w-[30.385px]"
          data-node-id="131:261"
        >
          <div className="absolute inset-[0_-8.15%_0_-1.09%]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-81.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[calc(50%+315.63px)] top-[163.08px] h-[39.125px] w-[346.318px]"
          data-node-id="131:262"
        >
          <div className="absolute inset-[-1.86%_0_-1.99%_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-82.svg"
            />
          </div>
        </div>
        <div
          className="absolute left-[calc(75%+237.19px)] top-[744.12px] h-[102.862px] w-[147.278px]"
          data-node-id="131:264"
        >
          <div className="absolute inset-[0_-1.57%_-0.23%_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-5/vector-83.svg"
            />
          </div>
        </div>
        </motion.div>
      </motion.div>
    </motion.section>
  );
});
