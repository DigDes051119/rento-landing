import { useEffect, useId, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

interface Block4Frame106122Props {
  /** Normalized 0..1 progress for the entire Block 4 sequence */
  scrollYProgress: MotionValue<number>;
}

const CARDS = [
  {
    src: '/images/block-4/group-70.svg',
    photoSrc: '/images/block-4/card-1-photo.webp',
    videoSrc: '/video/card-1.webm',
    photoInset: 'inset-[-0.19%_-0.35%_-0.21%_3.6%]',
    nodeId: '112:283',
    className:
      'absolute left-[58.26px] top-[422.41px] h-[889.089px] w-[444.742px]',
    insetClass: 'inset-[-0.19%_-0.34%_-0.21%_-0.73%]',
    viewBox: '0 0 449.49 892.587',
    outlineD:
      'M447.99 270.261V46.261L38.5407 1.67222V93.761L20.99 159.261V806.261L447.99 890.761V715.761L421.061 633.761V370.761L447.99 270.261Z',
    start: 0.02,
    outlineEnd: 0.06,
    end: 0.14,
    // Pop-up window & target Y offsets (relative to intro top 422.41px)
    popStart: 0.22,
    popPeak: 0.28,
    popHoldEnd: 0.37,
    popDownEnd: 0.42,
    raisedY: -321.5, // top -> 100.91px
    dockedY: 314.6, // top -> 737px when another card is active
    px: 6,
    py: 8,
    driftX: 1.5,
    driftY: 6.5,
    freqX: 0.72,
    freqY: 0.58,
    phase: 0.0,
    title: 'Долгие очереди',
    body: 'Выстаивание в живой очереди на кассе и примерке.',
    titleClass:
      'absolute left-[calc(37.5%-180.39px)] top-[calc(50%-376px)] flex h-[70.163px] w-[644.328px] items-center justify-center',
    bodyClass:
      'absolute left-[calc(37.5%-188px)] top-[calc(50%-301.41px)] flex h-[198.013px] w-[650.539px] items-center justify-center',
    rotateClass: 'rotate-[2.78deg]',
    titlePClass:
      'relative w-[643.193px] text-[53.285px] font-semibold uppercase leading-[1.08] text-[#007de4]',
    bodyPClass:
      'relative w-[643.193px] text-[53.285px] font-normal uppercase leading-[1.08] text-[#434343]',
    reverseText: false,
  },
  {
    src: '/images/block-4/group-71.svg',
    photoSrc: '/images/block-4/card-2-photo.webp',
    videoSrc: '/video/card-2.webm',
    photoInset: 'inset-[-0.18%_-0.33%_-0.16%_-0.33%]',
    nodeId: '112:291',
    className: 'absolute left-[501px] top-[390px] h-[931.384px] w-[449px]',
    insetClass: 'inset-[-0.18%_-0.33%_-0.32%_-0.33%]',
    viewBox: '0 0 452 936.007',
    outlineD:
      'M27.2231 296.648L1.5 392.648V609.148L27.2231 705.148V924.148H422.365V723.148L450.5 618.148V1.64843L27.2231 41.6484V296.648Z',
    start: 0.04,
    outlineEnd: 0.08,
    end: 0.16,
    popStart: 0.41,
    popPeak: 0.47,
    popHoldEnd: 0.56,
    popDownEnd: 0.61,
    raisedY: -296, // top -> 94px
    dockedY: 325, // top -> 715px when another card is active
    px: 7,
    py: -9,
    driftX: 1.5,
    driftY: 7,
    freqX: 0.61,
    freqY: 0.83,
    phase: 1.7,
    title: 'Сложный учёт залогов',
    body: 'Долгое оформление расписок и риск утери документов.',
    titleClass:
      'absolute left-[calc(62.5%-214px)] top-[calc(50%-306px)] flex h-[65.505px] w-[687.994px] items-center justify-center',
    bodyClass:
      'absolute left-[calc(62.5%-208.9px)] top-[calc(50%-229.88px)] flex h-[191.717px] w-[649.164px] items-center justify-center',
    rotateClass: 'rotate-[-2.21deg]',
    titlePClass:
      'relative whitespace-nowrap text-[53.285px] font-semibold uppercase leading-[1.08] text-[#007de4]',
    bodyPClass:
      'relative w-[643.193px] text-[53.285px] font-normal uppercase leading-[1.08] text-[#434343]',
    reverseText: false,
  },
  {
    src: '/images/block-4/group-72.svg',
    photoSrc: '/images/block-4/card-3-photo.webp',
    videoSrc: '/video/card-3.webm',
    photoInset: 'inset-[-0.18%_-0.33%_-0.17%_-0.33%]',
    nodeId: '112:297',
    className:
      'absolute left-[calc(25%+461.5px)] top-[624.5px] h-[869px] w-[455.5px]',
    insetClass: 'inset-[-0.18%_-0.33%_-0.17%_-0.33%]',
    viewBox: '0 0 458.5 872.092',
    outlineD:
      'M457 1.59225L30 27.0923V196.092V596.229L1.5 702.592V870.592H114.5H415.736L436.77 792.092V425.092L457 349.592V1.59225Z',
    start: 0.06,
    outlineEnd: 0.1,
    end: 0.18,
    popStart: 0.6,
    popPeak: 0.66,
    popHoldEnd: 0.75,
    popDownEnd: 0.8,
    raisedY: -519.5, // top -> 105px
    dockedY: 104, // top -> 728.5px when another card is active
    px: 8,
    py: 9,
    driftX: 1.5,
    driftY: 6,
    freqX: 0.86,
    freqY: 0.64,
    phase: 3.1,
    title: 'Неопределённость',
    body: 'Неизвестно, останется ли нужный размер на базе к вашему приезду.',
    titleClass:
      'absolute left-[calc(37.5%+219.04px)] top-[calc(50%-308.64px)] flex h-[63.309px] w-[564.16px] -translate-x-full items-center justify-center',
    bodyClass:
      'absolute left-[calc(37.5%+214.04px)] top-[calc(50%-238.67px)] flex h-[261.119px] w-[710.866px] -translate-x-full items-center justify-center',
    rotateClass: 'rotate-[2.48deg]',
    titlePClass:
      'relative whitespace-nowrap text-right text-[53.285px] font-semibold uppercase leading-[1.08] text-[#007de4]',
    bodyPClass:
      'relative w-[701.533px] text-right text-[53.285px] font-normal uppercase leading-[1.08] text-[#434343]',
    reverseText: true,
  },
  {
    src: '/images/block-4/group-73.svg',
    photoSrc: '/images/block-4/card-4-photo.webp',
    videoSrc: '/video/card-4.webm',
    photoInset: 'inset-[-0.18%_-0.4%_-0.18%_-0.34%]',
    nodeId: '112:304',
    className:
      'absolute left-[calc(75%-37.87px)] top-[563px] h-[889px] w-[441.871px]',
    insetClass: 'inset-[-0.18%_-0.4%_-0.18%_-0.34%]',
    viewBox: '0 0 445.129 892.21',
    outlineD:
      'M16.3712 890.576L443.371 842.576L427.16 751.576V387.076L443.371 326.576V1.57563L16.6391 22.5756V412.076L1.5 468.576V835.076L16.3712 890.576Z',
    start: 0.08,
    outlineEnd: 0.12,
    end: 0.2,
    popStart: 0.79,
    popPeak: 0.85,
    popHoldEnd: 1.1, // stays raised at the end of scroll
    popDownEnd: 1.2,
    raisedY: -467, // top -> 96px
    dockedY: 131, // top -> 694px when another card is active
    px: 9,
    py: -8,
    driftX: 1.5,
    driftY: 7.5,
    freqX: 0.55,
    freqY: 0.77,
    phase: 4.6,
    title: 'Спорные повреждения',
    body: 'Риск получить штраф за царапины, которые уже были на лыжах.',
    titleClass:
      'absolute left-[calc(62.5%+171.53px)] top-[calc(50%-354px)] flex h-[62.512px] w-[677.947px] -translate-x-full items-center justify-center',
    bodyClass:
      'absolute left-[calc(62.5%+176.91px)] top-[calc(50%-277.88px)] flex h-[191.288px] w-[706.915px] -translate-x-full items-center justify-center',
    rotateClass: 'rotate-[-1.99deg]',
    titlePClass:
      'relative whitespace-nowrap text-right text-[53.285px] font-semibold uppercase leading-[1.08] text-[#007de4]',
    bodyPClass:
      'relative w-[701.533px] text-right text-[53.285px] font-normal uppercase leading-[1.08] text-[#434343]',
    reverseText: true,
  },
] as const;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface DrawnCardLineProps {
  d: string;
  viewBox: string;
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
  index: number;
}

function DrawnCardLine({
  d,
  viewBox,
  scrollYProgress,
  start,
  end,
  index,
}: DrawnCardLineProps) {
  const visibility = useTransform(scrollYProgress, (v) =>
    v <= start ? 'hidden' : 'visible'
  );

  const clipPath = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - start) / (end - start)));
    if (t >= 0.999) return 'none';
    const pct = ((1 - t) * 100).toFixed(1);
    if (index % 2 === 0) {
      return `inset(0% 0% ${pct}% 0%)`;
    }
    return `inset(0% ${pct}% 0% 0%)`;
  });

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{ visibility, clipPath }}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="none"
        className="block size-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={d} fill="#007DE4" />
      </svg>
    </motion.div>
  );
}

interface DrawnCardProps {
  card: (typeof CARDS)[number];
  scrollYProgress: MotionValue<number>;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  clock: MotionValue<number>;
}

function DrawnCard({
  card,
  scrollYProgress,
  smoothX,
  smoothY,
  clock,
}: DrawnCardProps) {
  const [innerLines, setInnerLines] = useState<string[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const shapeId = 'card-shape-' + useId().replace(/:/g, '');
  const [, , vbW, vbH] = card.viewBox.split(' ').map(Number);

  useEffect(() => {
    let active = true;
    fetch(card.src)
      .then((res) => res.text())
      .then((svgText) => {
        if (!active) return;
        const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
        const paths = Array.from(doc.querySelectorAll('path'))
          .slice(1)
          .map((el) => el.getAttribute('d') || '')
          .filter(Boolean);
        setInnerLines(paths);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [card.src]);

  // Active pop-up amount (0 = inactive, 1 = raised with video & text)
  const activeAmt = useTransform(scrollYProgress, (v) => {
    const up = Math.min(
      1,
      Math.max(0, (v - card.popStart) / (card.popPeak - card.popStart))
    );
    const down =
      v <= card.popHoldEnd
        ? 1
        : Math.max(
            0,
            1 - (v - card.popHoldEnd) / (card.popDownEnd - card.popHoldEnd)
          );
    return easeInOutCubic(up) * easeInOutCubic(down);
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

  useEffect(() => {
    let loaded = false;
    const unsub = scrollYProgress.on('change', (v) => {
      const el = videoRef.current;
      if (!el || loaded || v <= 0.001) return;
      loaded = true;
      el.preload = 'auto';
      el.load();
    });
    return unsub;
  }, [scrollYProgress]);

  // Docked amount once the pop-up sequence begins (v >= 0.22)
  const seqAmt = useTransform(scrollYProgress, (v) =>
    easeInOutCubic(Math.min(1, Math.max(0, (v - 0.22) / 0.06)))
  );

  // Combined Y: intro (0) -> dockedY when another card is active -> raisedY when this card is active
  const cardSlideY = useTransform(
    [seqAmt, activeAmt],
    ([seq, act]: number[]) => {
      const restY = seq * card.dockedY;
      return restY + act * (card.raisedY - restY);
    }
  );

  // Individual mouse parallax + autonomous chaotic organic drift per card
  const moveX = useTransform([smoothX, clock], ([mx, t]: number[]) => {
    const drift =
      Math.sin(t * card.freqX + card.phase) * card.driftX +
      Math.cos(t * (card.freqX * 1.63) + card.phase) * (card.driftX * 0.45);
    return mx * card.px + drift;
  });
  const moveY = useTransform(
    [smoothY, clock, cardSlideY],
    ([my, t, sy]: number[]) => {
      const drift =
        Math.cos(t * card.freqY + card.phase) * card.driftY +
        Math.sin(t * (card.freqY * 1.47) + card.phase) * (card.driftY * 0.45);
      return sy + my * card.py + drift;
    }
  );

  // Hide completely before its turn begins
  const visibility = useTransform(scrollYProgress, (v) =>
    v <= card.start ? 'hidden' : 'visible'
  );

  // Phase 1: crisp comic outline draws around the card perimeter, followed by soft blue fill
  const outlineLength = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - card.start) / (card.outlineEnd - card.start)))
  );
  const fillOpacity = useTransform(scrollYProgress, (v) => {
    const mid = card.start + (card.outlineEnd - card.start) * 0.5;
    return Math.min(1, Math.max(0, (v - mid) / (card.outlineEnd - mid))) * 0.05;
  });

  // Photo drawing reveal inside the card as it rises (diagonal top-down comic wipe)
  const photoVisibility = useTransform(activeAmt, (a) =>
    a <= 0.05 ? 'hidden' : 'visible'
  );
  const photoClip = useTransform(activeAmt, (a) => {
    const t = Math.min(1, Math.max(0, (a - 0.15) / 0.85));
    if (t >= 0.999) return 'none';
    const sweep = t * 120;
    const leftY = Math.min(100, sweep);
    const rightY = Math.max(0, Math.min(100, sweep - 20));
    return `polygon(0% 0%, 100% 0%, 100% ${rightY.toFixed(1)}%, 0% ${leftY.toFixed(1)}%)`;
  });

  // Associated text beside the raised card (diagonal draw-in & draw-out)
  const textVisibility = useTransform(activeAmt, (a) =>
    a <= 0.2 ? 'hidden' : 'visible'
  );
  const textClip = useTransform(activeAmt, (a) => {
    const t = Math.min(1, Math.max(0, (a - 0.25) / 0.7));
    if (t >= 0.999) return 'none';
    const p = t * 118;
    if (!card.reverseText) {
      const top = Math.min(100, p);
      const bot = Math.max(0, Math.min(100, p - 18));
      return `polygon(0% 0%, ${top.toFixed(1)}% 0%, ${bot.toFixed(1)}% 100%, 0% 100%)`;
    }
    const top = Math.max(0, 100 - p);
    const bot = Math.min(100, Math.max(0, 100 - (p - 18)));
    return `polygon(${top.toFixed(1)}% 0%, 100% 0%, 100% 100%, ${bot.toFixed(1)}% 100%)`;
  });

  const linesWindow = card.end - card.outlineEnd;
  const lineCount = Math.max(1, innerLines.length);

  return (
    <>
      <motion.div
        className={card.className}
        style={{ visibility, x: moveX, y: moveY, willChange: 'transform' }}
        data-node-id={card.nodeId}
      >
        <div className={`pointer-events-none absolute ${card.insetClass}`}>
          {/* Card outline + subtle blue fill */}
          <svg
            viewBox={card.viewBox}
            preserveAspectRatio="none"
            className="block size-full overflow-visible"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <motion.path
              d={card.outlineD}
              fill="#007DE4"
              style={{ fillOpacity }}
            />
            <motion.path
              d={card.outlineD}
              stroke="#007DE4"
              strokeWidth="3"
              strokeLinejoin="round"
              style={{ pathLength: outlineLength }}
            />
          </svg>

          {/* Each individual line on the card draws separately in sequence after the card appears */}
          {innerLines.map((d, idx) => {
            const step = linesWindow / lineCount;
            const lineStart = card.outlineEnd + idx * step * 0.85;
            const lineEnd = Math.min(card.end, lineStart + step * 1.15);
            return (
              <DrawnCardLine
                key={idx}
                d={d}
                viewBox={card.viewBox}
                scrollYProgress={scrollYProgress}
                start={lineStart}
                end={lineEnd}
                index={idx}
              />
            );
          })}
        </div>

        {/* Comic 12fps WebM video illustration drawing in inside the card when raised */}
        <motion.div
          className={`pointer-events-none absolute ${card.insetClass}`}
          style={{
            visibility: photoVisibility,
            clipPath: photoClip,
          }}
        >
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              <clipPath id={shapeId} clipPathUnits="objectBoundingBox">
                <path
                  d={card.outlineD}
                  transform={`scale(${1 / vbW} ${1 / vbH})`}
                />
              </clipPath>
            </defs>
          </svg>
          <video
            ref={videoRef}
            src={card.videoSrc}
            muted
            loop
            playsInline
            preload="none"
            aria-label={card.title}
            className="block size-full max-w-none object-cover"
            style={{ clipPath: `url(#${shapeId})` }}
          />
        </motion.div>
      </motion.div>

      {/* Text beside the raised card */}
      <motion.div
        className={card.titleClass}
        style={{
          visibility: textVisibility,
          clipPath: textClip,
        }}
      >
        <div className={`flex-none ${card.rotateClass}`}>
          <p className={card.titlePClass}>{card.title}</p>
        </div>
      </motion.div>
      <motion.div
        className={card.bodyClass}
        style={{
          visibility: textVisibility,
          clipPath: textClip,
        }}
      >
        <div className={`flex-none ${card.rotateClass}`}>
          <p className={card.bodyPClass}>{card.body}</p>
        </div>
      </motion.div>
    </>
  );
}

export function Block4Frame106122({ scrollYProgress }: Block4Frame106122Props) {
  const [scale, setScale] = useState(1);

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothX = useSpring(rawMouseX, { stiffness: 60, damping: 24, mass: 0.9 });
  const smoothY = useSpring(rawMouseY, { stiffness: 60, damping: 24, mass: 0.9 });
  const clock = useMotionValue(0);

  // Subtle parallax for the two intro titles
  const title1ParallaxX = useTransform(smoothX, [-1, 1], [-12, 12]);
  const title1ParallaxY = useTransform(smoothY, [-1, 1], [-7, 7]);
  const title2ParallaxX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const title2ParallaxY = useTransform(smoothY, [-1, 1], [-10, 10]);

  useEffect(() => {
    const updateScale = () => {
      const sx = window.innerWidth / BASE_WIDTH;
      const sy = window.innerHeight / BASE_HEIGHT;
      setScale(Math.min(1, sx, sy));
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (scrollYProgress.get() <= 0.001) return;
      rawMouseX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawMouseY.set((e.clientY / window.innerHeight) * 2 - 1);
    };

    let rafId = 0;
    let running = false;
    const tick = (time: number) => {
      if (scrollYProgress.get() <= 0.001) {
        running = false;
        return;
      }
      clock.set(time * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!running && scrollYProgress.get() > 0.001) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    startLoop();
    const unsubScroll = scrollYProgress.on('change', (v) => {
      if (v > 0.001) startLoop();
    });

    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      unsubScroll();
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [rawMouseX, rawMouseY, clock, scrollYProgress]);

  const blockDisplay = useTransform(scrollYProgress, (v) =>
    v <= 0.001 ? 'none' : 'flex'
  );

  // Intro titles zoom out from shared right vanishing point [0.02..0.12], then fade out when Card 1 pops up [0.21..0.26]
  const title1Opacity = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - 0.02) / 0.045));
    const exit = v <= 0.21 ? 1 : Math.max(0, 1 - (v - 0.21) / 0.045);
    return enter * exit;
  });
  const title1Scale = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.02) / 0.1));
    const eased = 1 - Math.pow(1 - t, 3);
    return 0.04 + eased * 0.96;
  });

  const title2Opacity = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - 0.05) / 0.045));
    const exit = v <= 0.21 ? 1 : Math.max(0, 1 - (v - 0.21) / 0.045);
    return enter * exit;
  });
  const title2Scale = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.05) / 0.1));
    const eased = 1 - Math.pow(1 - t, 3);
    return 0.04 + eased * 0.96;
  });

  return (
    <motion.section
      className="pointer-events-none absolute inset-0 z-30 items-center justify-center overflow-hidden"
      style={{ display: blockDisplay }}
      data-node-id="106:122"
      data-name="Block4-106-122"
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
        {CARDS.map((card) => (
          <DrawnCard
            key={card.nodeId}
            card={card}
            scrollYProgress={scrollYProgress}
            smoothX={smoothX}
            smoothY={smoothY}
            clock={clock}
          />
        ))}

        {/* "СТАРЫЙ ФОРМАТ" (Figma 112:152) — zooms from shared right vanishing point + mouse parallax */}
        <motion.div
          className="absolute left-[78px] top-[134px] h-[240px] w-[1768px]"
          style={{
            opacity: title1Opacity,
            scale: title1Scale,
            x: title1ParallaxX,
            y: title1ParallaxY,
            transformOrigin: '1862px 206px',
            willChange: 'transform, opacity',
          }}
          data-node-id="112:152"
          data-name="Старый формат"
        >
          <img
            alt="Старый формат"
            className="absolute inset-0 block size-full max-w-none"
            src="/images/block-4/title-staryy-format.svg"
          />
        </motion.div>

        {/* "ПРОКАТА" (Figma 112:173) — zooms from the exact same vanishing point + mouse parallax */}
        <motion.div
          className="absolute left-[989px] top-[341px] h-[268px] w-[851px]"
          style={{
            opacity: title2Opacity,
            scale: title2Scale,
            x: title2ParallaxX,
            y: title2ParallaxY,
            transformOrigin: '951px -1px',
            willChange: 'transform, opacity',
          }}
          data-node-id="112:173"
          data-name="проката"
        >
          <img
            alt="проката"
            className="absolute inset-0 block size-full max-w-none"
            src="/images/block-4/title-prokata.svg"
          />
        </motion.div>
      </div>
    </motion.section>
  );
}
