import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

import { TRANSLATIONS } from '../i18n/translations';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

interface Block4Frame106122Props {
  /** Normalized 0..1 progress for the entire Block 4 sequence */
  scrollYProgress: MotionValue<number>;
  lang?: 'RU' | 'KG' | 'EN';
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
    start: 0.015,
    outlineEnd: 0.045,
    end: 0.11,
    // Pop-up window & target Y offsets (relative to intro top 422.41px)
    popStart: 0.17,
    popPeak: 0.22,
    popHoldEnd: 0.29,
    popDownEnd: 0.33,
    // Reverse draw-out window (after all cards rise back up)
    exitStart: 0.92,
    exitOutlineStart: 0.96,
    exitEnd: 0.99,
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
    start: 0.03,
    outlineEnd: 0.06,
    end: 0.125,
    popStart: 0.32,
    popPeak: 0.37,
    popHoldEnd: 0.44,
    popDownEnd: 0.48,
    exitStart: 0.88,
    exitOutlineStart: 0.92,
    exitEnd: 0.95,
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
    start: 0.045,
    outlineEnd: 0.075,
    end: 0.14,
    popStart: 0.47,
    popPeak: 0.52,
    popHoldEnd: 0.59,
    popDownEnd: 0.63,
    exitStart: 0.84,
    exitOutlineStart: 0.88,
    exitEnd: 0.91,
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
    start: 0.06,
    outlineEnd: 0.09,
    end: 0.155,
    popStart: 0.62,
    popPeak: 0.67,
    popHoldEnd: 0.74,
    popDownEnd: 0.78,
    exitStart: 0.8,
    exitOutlineStart: 0.84,
    exitEnd: 0.87,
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
  exitStart: number;
  exitEnd: number;
  index: number;
}

function DrawnCardLine({
  d,
  viewBox,
  scrollYProgress,
  start,
  end,
  exitStart,
  exitEnd,
  index,
}: DrawnCardLineProps) {
  const visibility = useTransform(scrollYProgress, (v) =>
    v <= start || v >= exitEnd ? 'hidden' : 'visible'
  );

  const clipPath = useTransform(scrollYProgress, (v) => {
    const enterT = Math.min(1, Math.max(0, (v - start) / (end - start)));
    const exitT =
      v <= exitStart
        ? 1
        : Math.max(0, 1 - (v - exitStart) / (exitEnd - exitStart));
    const t = Math.min(enterT, exitT);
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
  title: string;
  body: string;
  cardIndex: number;
  lang: 'RU' | 'KG' | 'EN';
  scrollYProgress: MotionValue<number>;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  clock: MotionValue<number>;
}

function DrawnCard({
  card,
  title,
  body,
  cardIndex,
  lang,
  scrollYProgress,
  smoothX,
  smoothY,
  clock,
}: DrawnCardProps) {
  const [innerLines, setInnerLines] = useState<string[]>([]);
  const combinedInnerD = useMemo(() => innerLines.join(' '), [innerLines]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const shapeId = 'card-shape-' + useId().replace(/:/g, '');
  const markerMaskId = 'card-marker-' + useId().replace(/:/g, '');
  const [, , vbW, vbH] = card.viewBox.split(' ').map(Number);

  // Back-and-forth diagonal comic marker stroke path covering the card's exact viewBox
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
    let timerId = 0;
    const triggerLoad = () => {
      const el = videoRef.current;
      if (!el || loaded) return;
      loaded = true;
      el.preload = 'auto';
      el.load();
    };
    // Stagger WebM demuxer/decoder initialization across idle frames so entering Block 4 never spikes
    timerId = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(triggerLoad, { timeout: 600 });
      } else {
        triggerLoad();
      }
    }, 1800 + cardIndex * 450);

    const unsub = scrollYProgress.on('change', (v) => {
      if (loaded || v <= 0.001) return;
      window.clearTimeout(timerId);
      timerId = window.setTimeout(triggerLoad, cardIndex * 160);
    });
    return () => {
      window.clearTimeout(timerId);
      unsub();
    };
  }, [scrollYProgress, cardIndex]);

  // Docked amount once the pop-up sequence begins [0.17..0.22], then rises back up after Card 4 [0.74..0.79]
  const seqAmt = useTransform(scrollYProgress, (v) => {
    const enter = easeInOutCubic(Math.min(1, Math.max(0, (v - 0.17) / 0.05)));
    const exit =
      v <= 0.74
        ? 1
        : easeInOutCubic(Math.max(0, 1 - (v - 0.74) / 0.05));
    return enter * exit;
  });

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

  // Hide completely before its turn begins and after reverse draw-out completes
  const visibility = useTransform(scrollYProgress, (v) =>
    v <= card.start || v >= card.exitEnd ? 'hidden' : 'visible'
  );

  // Phase 1: crisp comic outline draws around the card perimeter, followed by soft blue fill; reverses on exit
  const outlineLength = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(
      1,
      Math.max(0, (v - card.start) / (card.outlineEnd - card.start))
    );
    const exit =
      v <= card.exitOutlineStart
        ? 1
        : Math.max(
            0,
            1 -
              (v - card.exitOutlineStart) /
                (card.exitEnd - card.exitOutlineStart)
          );
    return Math.min(enter, exit);
  });
  const fillOpacity = useTransform(scrollYProgress, (v) => {
    const mid = card.start + (card.outlineEnd - card.start) * 0.5;
    const enter = Math.min(1, Math.max(0, (v - mid) / (card.outlineEnd - mid)));
    const exitMid =
      card.exitOutlineStart + (card.exitEnd - card.exitOutlineStart) * 0.5;
    const exit =
      v <= card.exitOutlineStart
        ? 1
        : Math.max(
            0,
            1 - (v - card.exitOutlineStart) / (exitMid - card.exitOutlineStart)
          );
    return Math.min(enter, exit) * 0.05;
  });

  // Video drawing reveal inside the card as it rises (realistic back-and-forth comic marker strokes)
  const photoVisibility = useTransform(activeAmt, (a) =>
    a <= 0.05 ? 'hidden' : 'visible'
  );
  const photoDrawLength = useTransform(activeAmt, (a) =>
    Math.min(1, Math.max(0, (a - 0.12) / 0.88))
  );
  const [isPhotoMasked, setIsPhotoMasked] = useState(
    () => photoDrawLength.get() < 0.995
  );
  useEffect(() => {
    const sync = (p: number) => {
      const next = p < 0.995;
      setIsPhotoMasked((prev) => (prev === next ? prev : next));
    };
    sync(photoDrawLength.get());
    return photoDrawLength.on('change', sync);
  }, [photoDrawLength]);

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

  const getLinesPhase = (v: number): 'hidden' | 'drawing' | 'solid' =>
    v <= card.outlineEnd || v >= card.exitOutlineStart
      ? 'hidden'
      : v >= card.end && v <= card.exitStart
        ? 'solid'
        : 'drawing';
  const [linesPhase, setLinesPhase] = useState<'hidden' | 'drawing' | 'solid'>(
    () => getLinesPhase(scrollYProgress.get())
  );
  useEffect(() => {
    const sync = (v: number) => {
      const next = getLinesPhase(v);
      setLinesPhase((prev) => (prev === next ? prev : next));
    };
    sync(scrollYProgress.get());
    return scrollYProgress.on('change', sync);
  }, [scrollYProgress, card.outlineEnd, card.end, card.exitStart, card.exitOutlineStart]);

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

          {/* Collapse 30+ inner line SVGs into 1 static path once drawn, unmount when hidden */}
          {linesPhase === 'solid' && combinedInnerD ? (
            <svg
              viewBox={card.viewBox}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 block size-full overflow-visible"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d={combinedInnerD} fill="#007DE4" />
            </svg>
          ) : linesPhase === 'drawing' ? (
            innerLines.map((d, idx) => {
              const step = linesWindow / lineCount;
              const lineStart = card.outlineEnd + idx * step * 0.85;
              const lineEnd = Math.min(card.end, lineStart + step * 1.15);
              const exitLinesWindow = card.exitOutlineStart - card.exitStart;
              const exitStep = exitLinesWindow / lineCount;
              const revIdx = lineCount - 1 - idx;
              const lineExitStart = card.exitStart + revIdx * exitStep * 0.85;
              const lineExitEnd = Math.min(
                card.exitOutlineStart,
                lineExitStart + exitStep * 1.15
              );
              return (
                <DrawnCardLine
                  key={idx}
                  d={d}
                  viewBox={card.viewBox}
                  scrollYProgress={scrollYProgress}
                  start={lineStart}
                  end={lineEnd}
                  exitStart={lineExitStart}
                  exitEnd={lineExitEnd}
                  index={idx}
                />
              );
            })
          ) : null}
        </div>

        {/* Comic 12fps WebM video illustration drawing in with realistic marker strokes inside the card */}
        <motion.div
          className={`pointer-events-none absolute ${card.insetClass}`}
          style={{ visibility: photoVisibility }}
        >
          <svg
            viewBox={card.viewBox}
            preserveAspectRatio="none"
            className="block size-full overflow-hidden"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <clipPath id={shapeId}>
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
                  style={{ pathLength: photoDrawLength }}
                />
              </mask>
            </defs>
            <g
              clipPath={`url(#${shapeId})`}
              mask={isPhotoMasked ? `url(#${markerMaskId})` : undefined}
            >
              <foreignObject x="0" y="0" width={vbW} height={vbH}>
                <video
                  ref={videoRef}
                  src={card.videoSrc}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-label={title}
                  className="block size-full max-w-none object-cover"
                />
              </foreignObject>
            </g>
          </svg>
        </motion.div>
      </motion.div>

      {/* Text beside the raised card */}
      {(lang === 'KG' || lang === 'EN') && cardIndex >= 1 ? (
        <motion.div
          className={
            cardIndex === 1
              ? 'absolute left-[calc(62.5%-208.9px)] top-[calc(50%-306px)] flex items-start justify-start'
              : cardIndex === 2
                ? 'absolute left-[calc(37.5%+214.04px)] top-[calc(50%-308.64px)] flex -translate-x-full items-start justify-end'
                : 'absolute left-[calc(62.5%+176.91px)] top-[calc(50%-354px)] flex -translate-x-full items-start justify-end'
          }
          style={{
            visibility: textVisibility,
            clipPath: textClip,
          }}
        >
          <div
            className={`flex flex-none flex-col gap-[20px] ${card.rotateClass} ${
              card.reverseText ? 'items-end text-right' : 'items-start text-left'
            }`}
          >
            <p className={card.titlePClass}>{title}</p>
            <p className={card.bodyPClass}>{body}</p>
          </div>
        </motion.div>
      ) : (
        <>
          <motion.div
            className={card.titleClass}
            style={{
              visibility: textVisibility,
              clipPath: textClip,
            }}
          >
            <div className={`flex-none ${card.rotateClass}`}>
              <p className={card.titlePClass}>{title}</p>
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
              <p className={card.bodyPClass}>{body}</p>
            </div>
          </motion.div>
        </>
      )}
    </>
  );
}

export const Block4Frame106122 = memo(function Block4Frame106122({
  scrollYProgress,
  lang = 'RU',
}: Block4Frame106122Props) {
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
      const v = scrollYProgress.get();
      if (v <= 0.001 || v >= 0.995) return;
      rawMouseX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawMouseY.set((e.clientY / window.innerHeight) * 2 - 1);
    };

    let rafId = 0;
    let running = false;
    const isActive = (v: number) => v > 0.001 && v < 0.995;
    const tick = (time: number) => {
      if (!isActive(scrollYProgress.get())) {
        running = false;
        return;
      }
      clock.set(time * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!running && isActive(scrollYProgress.get())) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    startLoop();
    const unsubScroll = scrollYProgress.on('change', (v) => {
      if (isActive(v)) startLoop();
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
    v <= 0.001 || v >= 0.995 ? 'none' : 'flex'
  );

  // Intro titles zoom out from shared right vanishing point [0.015..0.095], then fade out when Card 1 pops up [0.16..0.20]
  const title1Opacity = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - 0.015) / 0.035));
    const exit = v <= 0.16 ? 1 : Math.max(0, 1 - (v - 0.16) / 0.035);
    return enter * exit;
  });
  const title1Scale = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.015) / 0.08));
    const eased = 1 - Math.pow(1 - t, 3);
    return 0.04 + eased * 0.96;
  });

  const title2Opacity = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - 0.04) / 0.035));
    const exit = v <= 0.16 ? 1 : Math.max(0, 1 - (v - 0.16) / 0.035);
    return enter * exit;
  });
  const title2Scale = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.04) / 0.08));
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
        {CARDS.map((card, idx) => (
          <DrawnCard
            key={card.nodeId}
            card={card}
            title={TRANSLATIONS[lang].block4.cards[idx].title}
            body={TRANSLATIONS[lang].block4.cards[idx].body}
            cardIndex={idx}
            lang={lang}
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
            alt={
              lang === 'KG'
                ? 'Ижаранын эски'
                : lang === 'EN'
                  ? 'The old way'
                  : 'Старый формат'
            }
            className="absolute inset-0 block size-full max-w-none"
            src={
              lang === 'KG'
                ? '/images/block-4/title-1-kg.svg'
                : lang === 'EN'
                  ? '/images/block-4/title-1-en.svg'
                  : '/images/block-4/title-staryy-format.svg'
            }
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
            alt={
              lang === 'KG' ? 'форматы' : lang === 'EN' ? 'to rent' : 'проката'
            }
            className="absolute inset-0 block size-full max-w-none"
            src={
              lang === 'KG'
                ? '/images/block-4/title-2-kg.svg'
                : lang === 'EN'
                  ? '/images/block-4/title-2-en.svg'
                  : '/images/block-4/title-prokata.svg'
            }
          />
        </motion.div>
      </div>
    </motion.section>
  );
});
