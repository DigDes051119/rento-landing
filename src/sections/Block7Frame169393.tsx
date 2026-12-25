import { memo, useEffect, useId, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

import { TRANSLATIONS, type Lang } from '../i18n/translations';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

interface Block7Frame169393Props {
  /** Normalized 0..1 progress for Block 7 (FAQ) */
  scrollYProgress: MotionValue<number>;
  /** Keeps Block 7 hidden while Block 6 is still finishing its reverse exit */
  suppressed?: boolean;
  /** Fires true while Block 7 is visible/animating so Block 6 waits before reappearing on scroll up */
  onVisibleChange?: (visible: boolean) => void;
  /** Incremented on direct header jumps so off-target autonomous state resets immediately */
  resetSignal?: number;
  lang?: Lang;
}

const FAQ_ITEMS = [
  {
    id: 0,
    question:
      'Как забрать снаряжение на базе и что делать, если на склоне не будет интернета?',
    shortQuestion: 'Как забрать снаряжение на базе и что делать, если ',
    answer:
      'Выдача занимает считанные минуты по персональному QR-коду бронирования. Ваш QR-код автоматически сохраняется в памяти смартфона при оформлении, поэтому он легко открывается на кассе даже при полном отсутствии мобильной связи.',
    top: 136,
    height: 108,
    textTop: 174,
    inactiveBg: '/images/block-7/vector-115.svg',
    inactiveInset: 'inset-[-0.47%_0_-0.46%_0]',
    nodeId: '170:487',
  },
  {
    id: 1,
    question:
      'Как система подбирает подходящий размер и настройки креплений?',
    shortQuestion:
      'Как система подбирает подходящий размер и настройки креплений?',
    answer:
      'При оформлении брони вы указываете рост, вес, размер обуви и уровень катания. Система автоматически рассчитывает длину лыж или сноуборда и передаёт параметры в прокат, чтобы крепления были настроены заранее к вашему приезду.',
    top: 261,
    height: 108,
    textTop: 300,
    inactiveBg: '/images/block-7/vector-115.svg',
    inactiveInset: 'inset-[-0.47%_0_-0.46%_0]',
    nodeId: '170:488',
  },
  {
    id: 2,
    question:
      'Чем отличаются классы инвентаря Basic, Premium и Professional?',
    shortQuestion:
      'Чем отличаются классы инвентаря Basic, Premium и Professional?',
    answer:
      'Basic — надёжный и комфортный инвентарь для новичков и экономии. Premium — современные модели известных брендов для уверенных любителей. Professional — топовое экспертное снаряжение для максимальной скорости и жёсткого контроля.',
    top: 395,
    height: 103,
    textTop: 433,
    inactiveBg: '/images/block-7/vector-116.svg',
    inactiveInset: 'inset-[-0.49%_0]',
    nodeId: '170:489',
  },
  {
    id: 3,
    question: 'Какими способами можно оплатить бронирование?',
    shortQuestion: 'Какими способами можно оплатить бронирование?',
    answer:
      'Оплата проходит онлайн прямо в приложении через Finik — быстро, безопасно и без скрытых комиссий. Сразу после оплаты вы получаете электронный чек и персональный офлайн QR-код.',
    top: 524,
    height: 100,
    textTop: 556,
    inactiveBg: '/images/block-7/vector-117.svg',
    inactiveInset: 'inset-[-0.5%_0]',
    nodeId: '170:490',
  },
  {
    id: 4,
    question: 'Как отменить поездку и вернуть оплаченные средства?',
    shortQuestion: 'Как отменить поездку и вернуть оплаченные средства?',
    answer:
      'Отменить бронь можно в пару нажатий в разделе «Мои бронирования». Средства возвращаются тем же способом оплаты без комиссии в соответствии с прозрачными условиями возврата.',
    top: 652,
    height: 104,
    textTop: 682,
    inactiveBg: '/images/block-7/vector-118.svg',
    inactiveInset: 'inset-[-0.48%_0_-0.49%_0]',
    nodeId: '170:491',
  },
  {
    id: 5,
    question:
      'Что делать, если на лыжах появится царапина или повреждение?',
    shortQuestion:
      'Что делать, если на лыжах появится царапина или повреждение?',
    answer:
      'Состояние инвентаря фиксируется при выдаче и сдаче в приложении, поэтому вы защищены от спорных штрафов за старые царапины. Обычный износ от катания не оплачивается отдельно.',
    top: 781,
    height: 101,
    textTop: 815,
    inactiveBg: '/images/block-7/vector-119.svg',
    inactiveInset: 'inset-[-0.5%_0]',
    nodeId: '170:492',
  },
  {
    id: 6,
    question: 'Как оформляется залог при получении снаряжения?',
    shortQuestion: 'Как оформляется залог при получении снаряжения?',
    answer:
      'Вам не нужно оставлять паспорт или наличные на кассе. Верификация проходит онлайн через приложение (в том числе через Түндүк), а условия залога полностью прозрачны ещё до оплаты.',
    top: 911,
    height: 103,
    textTop: 954,
    inactiveBg: '/images/block-7/vector-120.svg',
    inactiveInset: 'inset-[-0.49%_0]',
    nodeId: '170:493',
  },
] as const;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const MARKER_PATH =
  'M -60 1060 L 160 -60 L -40 580 L 420 -60 L 120 1060 L 680 -60 L 380 1060 L 940 -60 L 640 1060 L 1060 180 L 920 1060';

function DrawnMarkerSvg({
  src,
  scrollYProgress,
  start,
  end,
  wrapperClassName = 'absolute inset-0',
}: {
  src: string;
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
  wrapperClassName?: string;
}) {
  const maskId = 'b7-mask-' + useId().replace(/:/g, '');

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
                d={MARKER_PATH}
                fill="none"
                stroke="white"
                strokeWidth={270}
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

type AccentDir = 'ltr' | 'rtl' | 'ttb' | 'btt' | 'diag' | 'rdiag';

const ACCENT_MASK_PATHS: Record<AccentDir, string> = {
  ltr: 'M -80 480 Q 250 180, 520 520 T 1080 460',
  rtl: 'M 1080 520 Q 750 220, 480 540 T -80 480',
  ttb: 'M 480 -80 Q 220 260, 540 520 T 460 1080',
  btt: 'M 520 1080 Q 780 740, 460 480 T 540 -80',
  diag: 'M -80 -60 Q 320 220, 480 520 T 1080 1060',
  rdiag: 'M 1080 1060 Q 680 760, 520 480 T -80 -60',
};

function DrawnAccent({
  src,
  nodeId,
  className,
  insetClass,
  direction,
  start,
  end,
  playProgress,
}: {
  src: string;
  nodeId: string;
  className: string;
  insetClass: string;
  direction: AccentDir;
  start: number;
  end: number;
  playProgress: MotionValue<number>;
}) {
  const maskId = 'b7-acc-' + useId().replace(/:/g, '');

  const drawProgress = useTransform(playProgress, (v) =>
    easeInOutCubic(Math.min(1, Math.max(0, (v - start) / (end - start))))
  );

  const fullFillOpacity = useTransform(drawProgress, (p) =>
    Math.min(1, Math.max(0, (p - 0.88) / 0.12))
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
    <div className={className} data-node-id={nodeId}>
      <div className={`absolute ${insetClass}`}>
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
                  d={ACCENT_MASK_PATHS[direction]}
                  fill="none"
                  stroke="white"
                  strokeWidth={560}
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
    </div>
  );
}

const ACTIVE_ACCENTS: {
  src: string;
  nodeId: string;
  className: string;
  insetClass: string;
  direction: AccentDir;
  start: number;
  end: number;
}[] = [
  {
    src: '/images/block-7/group-85.svg',
    nodeId: '170:551',
    className:
      'absolute left-[calc(50%+18px)] top-[156px] h-[67.853px] w-[42.642px]',
    insetClass: 'inset-[-1.13%_-0.34%_-1.87%_-1.23%]',
    direction: 'ttb',
    start: 0.42,
    end: 0.52,
  },
  {
    src: '/images/block-7/vector-123.svg',
    nodeId: '170:518',
    className:
      'absolute left-[calc(75%+188.99px)] top-[124.09px] h-[6.744px] w-[170.697px]',
    insetClass: 'inset-[-34.8%_0_-23.59%_0]',
    direction: 'ltr',
    start: 0.44,
    end: 0.53,
  },
  {
    src: '/images/block-7/vector-124.svg',
    nodeId: '170:519',
    className:
      'absolute left-[calc(75%+125.35px)] top-[246.09px] h-[0.65px] w-[114.219px]',
    insetClass: 'inset-[-456.74%_0_-363.29%_0]',
    direction: 'rtl',
    start: 0.46,
    end: 0.55,
  },
  {
    src: '/images/block-7/vector-125.svg',
    nodeId: '170:522',
    className:
      'absolute left-[calc(50%+97.13px)] top-[243.51px] h-[1.207px] w-[89.314px]',
    insetClass: 'inset-[-241.06%_0_-167.08%_0]',
    direction: 'ltr',
    start: 0.47,
    end: 0.56,
  },
  {
    src: '/images/block-7/vector-126.svg',
    nodeId: '170:524',
    className:
      'absolute left-[calc(50%+95.71px)] top-[251.5px] h-[0.702px] w-[105.313px]',
    insetClass: 'inset-[-335.4%_0_-405.11%_0]',
    direction: 'ltr',
    start: 0.48,
    end: 0.57,
  },
  {
    src: '/images/block-7/vector-127.svg',
    nodeId: '170:528',
    className:
      'absolute left-[calc(50%+189.44px)] top-[128.65px] h-[12.143px] w-[11.525px]',
    insetClass: 'inset-[-9.39%_-8.5%_-7.42%_-10.69%]',
    direction: 'diag',
    start: 0.49,
    end: 0.55,
  },
  {
    src: '/images/block-7/vector-128.svg',
    nodeId: '170:529',
    className:
      'absolute left-[calc(50%+196.85px)] top-[131.12px] h-[12.143px] w-[18.523px]',
    insetClass: 'inset-[-9.54%_-3.94%_-11.93%_-2.92%]',
    direction: 'diag',
    start: 0.5,
    end: 0.56,
  },
  {
    src: '/images/block-7/vector-129.svg',
    nodeId: '170:530',
    className:
      'absolute left-[calc(50%+213.93px)] top-[133.39px] h-[10.085px] w-[18.934px]',
    insetClass: 'inset-[-13.43%_-2.63%_-15.78%_-2.23%]',
    direction: 'diag',
    start: 0.51,
    end: 0.57,
  },
  {
    src: '/images/block-7/vector-130.svg',
    nodeId: '170:531',
    className:
      'absolute left-[calc(50%+231.22px)] top-[129.89px] h-[12.554px] w-[22.227px]',
    insetClass: 'inset-[-9.63%_-2.56%_-12.03%_-1.81%]',
    direction: 'diag',
    start: 0.52,
    end: 0.58,
  },
  {
    src: '/images/block-7/vector-131.svg',
    nodeId: '170:538',
    className:
      'absolute left-[calc(75%+359.09px)] top-[213.79px] h-[29.819px] w-[45.111px]',
    insetClass: 'inset-[-2.67%_-1.11%_-2.73%_-0.96%]',
    direction: 'diag',
    start: 0.53,
    end: 0.6,
  },
  {
    src: '/images/block-7/vector-132.svg',
    nodeId: '170:539',
    className:
      'absolute left-[calc(75%+372.47px)] top-[224.68px] h-[19.497px] w-[34.216px]',
    insetClass: 'inset-[-6.91%_-0.82%_-5.35%_-1.31%]',
    direction: 'diag',
    start: 0.54,
    end: 0.61,
  },
  {
    src: '/images/block-7/vector-139.svg',
    nodeId: '170:565',
    className:
      'absolute left-[calc(75%+324.33px)] top-[136.12px] h-[102.751px] w-[55.096px]',
    insetClass: 'inset-[-0.56%_-0.28%_0_-1.72%]',
    direction: 'ttb',
    start: 0.55,
    end: 0.62,
  },
  {
    src: '/images/block-7/vector-140.svg',
    nodeId: '170:566',
    className:
      'absolute left-[calc(75%+339.68px)] top-[139.61px] h-[101.959px] w-[62.537px]',
    insetClass: 'inset-[-0.27%_-0.65%_0_-1.06%]',
    direction: 'btt',
    start: 0.56,
    end: 0.63,
  },
  {
    src: '/images/block-7/vector-141.svg',
    nodeId: '170:568',
    className:
      'absolute left-[calc(75%+358.12px)] top-[138.68px] h-[33.026px] w-[44.208px]',
    insetClass: 'inset-[-2.91%_-0.75%_-3.1%_-0.73%]',
    direction: 'diag',
    start: 0.57,
    end: 0.63,
  },
  {
    src: '/images/block-7/vector-142.svg',
    nodeId: '170:569',
    className:
      'absolute left-[calc(75%+339.14px)] top-[137.9px] h-[39.527px] w-[64.492px]',
    insetClass: 'inset-[-1.66%_0_-3.28%_-0.49%]',
    direction: 'diag',
    start: 0.58,
    end: 0.64,
  },
  {
    src: '/images/block-7/vector-143.svg',
    nodeId: '170:570',
    className:
      'absolute left-[calc(75%+326.66px)] top-[140.24px] h-[55.65px] w-[78.274px]',
    insetClass: 'inset-[-0.7%_0_-3.07%_-0.48%]',
    direction: 'diag',
    start: 0.59,
    end: 0.65,
  },
  {
    src: '/images/block-7/vector-144.svg',
    nodeId: '170:572',
    className:
      'absolute left-[calc(75%+355.07px)] top-[196.88px] h-[39.084px] w-[45.275px]',
    insetClass: 'inset-[-3.88%_-0.1%_-0.9%_-1.83%]',
    direction: 'diag',
    start: 0.6,
    end: 0.66,
  },
];

// Distinct per-card drawing choreography (order + stroke direction) so every FAQ card draws uniquely
const CARD_ACCENT_ORDERS: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], // 0: top-down cascade
  [11, 12, 13, 14, 15, 16, 9, 10, 1, 2, 3, 4, 5, 6, 7, 8, 0], // 1: right-to-left sweep
  [5, 6, 7, 8, 1, 3, 4, 2, 0, 11, 12, 13, 14, 15, 16, 9, 10], // 2: center-out burst
  [2, 3, 4, 9, 10, 16, 0, 11, 12, 13, 14, 15, 1, 5, 6, 7, 8], // 3: bottom-up sketch
  [0, 11, 5, 2, 12, 6, 3, 13, 7, 4, 14, 8, 1, 15, 9, 16, 10], // 4: alternating zigzag
  [0, 1, 3, 4, 2, 11, 13, 15, 12, 14, 16, 5, 6, 7, 8, 9, 10], // 5: fast double-beat
  [16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0], // 6: reverse diagonal sweep
];

const CARD_DIR_SWAPS: Record<number, Partial<Record<AccentDir, AccentDir>>> = {
  0: {},
  1: { ltr: 'rtl', ttb: 'btt', diag: 'rdiag' },
  2: { rtl: 'ltr', diag: 'rdiag' },
  3: { ttb: 'btt', ltr: 'rtl' },
  4: { btt: 'ttb', rdiag: 'diag' },
  5: { ltr: 'diag', rtl: 'rdiag' },
  6: { ltr: 'rtl', rtl: 'ltr', ttb: 'btt', btt: 'ttb', diag: 'rdiag' },
};

function FaqCardAccents({
  cardIndex,
  deltaY,
  isActive,
  playProgress,
}: {
  cardIndex: number;
  deltaY: number;
  isActive: boolean;
  playProgress: MotionValue<number>;
}) {
  const cardDraw = useMotionValue(isActive ? 1 : 0);
  const [shouldRender, setShouldRender] = useState(() => isActive);

  useEffect(() => {
    if (isActive) {
      setShouldRender(true);
    }
    const ctrl = animate(cardDraw, isActive ? 1 : 0, {
      duration: isActive ? 0.85 : 0.48,
      ease: 'easeInOut',
    });
    const unsub = cardDraw.on('change', (v) => {
      const next = isActive || v > 0.005;
      setShouldRender((prev) => (prev === next ? prev : next));
    });
    return () => {
      ctrl.stop();
      unsub();
    };
  }, [isActive, cardDraw]);

  // Combine block entrance/exit (0.42..0.66) with per-card selection draw/undraw (0..1)
  const effectiveProgress = useTransform(
    [playProgress, cardDraw],
    ([pp, cd]: number[]) => {
      const cardScaled = 0.42 + cd * 0.24;
      return Math.min(pp, cardScaled);
    }
  );

  const containerDisplay = useTransform(effectiveProgress, (ep) =>
    ep <= 0.42 ? 'none' : 'block'
  );

  if (!shouldRender) return null;

  const order = CARD_ACCENT_ORDERS[cardIndex % CARD_ACCENT_ORDERS.length];
  const dirSwap = CARD_DIR_SWAPS[cardIndex % 7] ?? {};
  const total = ACTIVE_ACCENTS.length;

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{
        display: containerDisplay,
        transform: `translateY(${deltaY}px)`,
      }}
    >
      {ACTIVE_ACCENTS.map((accent, idx) => {
        const rank = order.indexOf(idx);
        const slot = (rank >= 0 ? rank : idx) / (total - 1);
        const start = 0.42 + slot * 0.16;
        const end = Math.min(0.66, start + 0.085);
        const direction = dirSwap[accent.direction] ?? accent.direction;
        return (
          <DrawnAccent
            key={accent.nodeId}
            {...accent}
            direction={direction}
            start={start}
            end={end}
            playProgress={effectiveProgress}
          />
        );
      })}
    </motion.div>
  );
}

function FaqCard({
  item,
  question,
  shortQuestion,
  index,
  isActive,
  onSelect,
  playProgress,
}: {
  item: (typeof FAQ_ITEMS)[number];
  question: string;
  shortQuestion: string;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  playProgress: MotionValue<number>;
}) {
  const [hovered, setHovered] = useState(false);

  // Sequential blur + slide from right starting from the top card (index 0..6)
  const start = 0.4 + index * 0.068;
  const end = start + 0.14;

  const progress = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - start) / (end - start))))
  );

  const [isAnimating, setIsAnimating] = useState(() => {
    const p = progress.get();
    return p > 0.001 && p < 0.999;
  });
  useEffect(() => {
    const sync = (p: number) => {
      const next = p > 0.001 && p < 0.999;
      setIsAnimating((prev) => (prev === next ? prev : next));
    };
    sync(progress.get());
    return progress.on('change', sync);
  }, [progress]);

  const opacity = useTransform(progress, (p) => p);
  const x = useTransform(progress, (p) => (1 - p) * 90);
  const filter = useTransform(progress, (p) => {
    const blur = (1 - p) * 14;
    return blur <= 0.1 ? 'none' : `blur(${blur.toFixed(1)}px)`;
  });

  const cardBgSrc = isActive
    ? '/images/block-7/vector-114.svg'
    : item.inactiveBg;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="pointer-events-auto absolute cursor-pointer text-left focus:outline-none"
      style={{
        left: isActive
          ? 'calc(50% + 69px)'
          : hovered
            ? 'calc(50% + 104px)'
            : 'calc(50% + 128px)',
        top: `${item.top}px`,
        width: isActive ? '815px' : hovered ? '780px' : '756px',
        height: `${item.height}px`,
        opacity,
        x,
        filter,
        transition: 'left 260ms ease, width 260ms ease',
        willChange: isAnimating ? 'transform, opacity, filter' : 'auto',
      }}
      data-node-id={item.nodeId}
    >
      <div
        className={`absolute ${isActive ? 'inset-[-1.85%_-0.25%_-1.86%_-0.25%]' : item.inactiveInset}`}
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src={cardBgSrc}
        />
        {/* GPU-composited hover thickening layer (replaces expensive double drop-shadow filter) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: hovered ? 1 : 0,
            transition: 'opacity 180ms ease',
          }}
        >
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none"
            style={{ transform: 'translate(0.75px, 0.75px)' }}
            src={cardBgSrc}
          />
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none"
            style={{ transform: 'translate(-0.75px, -0.75px)' }}
            src={cardBgSrc}
          />
        </div>
      </div>
      <div
        className="relative flex size-full items-center overflow-hidden"
        style={{ paddingLeft: isActive ? '27px' : '23px' }}
      >
        <div className="flex-none rotate-[0.37deg]">
          <p
            className="whitespace-nowrap text-[33.836px] font-normal leading-normal text-[#434343]"
            style={{
              width: isActive ? '760px' : '710px',
              maskImage: isActive
                ? 'linear-gradient(to right, black 86%, transparent 99%)'
                : 'linear-gradient(to right, black 82%, transparent 98%)',
              WebkitMaskImage: isActive
                ? 'linear-gradient(to right, black 86%, transparent 99%)'
                : 'linear-gradient(to right, black 82%, transparent 98%)',
            }}
          >
            {isActive && index === 0 ? shortQuestion : question}
          </p>
        </div>
      </div>
    </motion.button>
  );
}

export const Block7Frame169393 = memo(function Block7Frame169393({
  scrollYProgress,
  suppressed = false,
  onVisibleChange,
  resetSignal = 0,
  lang = 'RU',
}: Block7Frame169393Props) {
  const faqTexts = TRANSLATIONS[lang].block7.items;
  const [scale, setScale] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedIndex, setDisplayedIndex] = useState(0);
  const playProgress = useMotionValue(0);
  const switchDraw = useMotionValue(1);
  const prevResetRef = useRef(resetSignal);
  const answerMaskId = 'b7-ans-' + useId().replace(/:/g, '');

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothX = useSpring(rawMouseX, { stiffness: 70, damping: 24, mass: 0.85 });
  const smoothY = useSpring(rawMouseY, { stiffness: 70, damping: 24, mass: 0.85 });

  // Subtle 3D tilt so elements gently face toward the cursor
  const stageTransform = useTransform(
    [smoothX, smoothY],
    ([mx, my]: number[]) => {
      const rotX = -my * 2.2;
      const rotY = mx * 3.0;
      return `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    }
  );
  const faqLayerX = useTransform(smoothX, (mx) => mx * 8);
  const faqLayerY = useTransform(smoothY, (my) => my * 6);
  const boxLayerX = useTransform(smoothX, (mx) => mx * 5);
  const boxLayerY = useTransform(smoothY, (my) => my * 4);
  const cardsLayerX = useTransform(smoothX, (mx) => mx * 11);
  const cardsLayerY = useTransform(smoothY, (my) => my * 7);

  useEffect(() => {
    const updateScale = () => {
      const sx = window.innerWidth / BASE_WIDTH;
      const sy = window.innerHeight / BASE_HEIGHT;
      setScale(Math.min(1, sx, sy));
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (suppressed || playProgress.get() <= 0.002) return;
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
  }, [rawMouseX, rawMouseY, suppressed, playProgress]);

  useEffect(() => {
    const isInRange = (v: number) => !suppressed && v >= 0.02 && v < 0.98;
    const isDirectJump = prevResetRef.current !== resetSignal;
    prevResetRef.current = resetSignal;
    if (resetSignal && !isInRange(scrollYProgress.get())) {
      playProgress.stop();
      playProgress.set(0);
      onVisibleChange?.(false);
    }
    if (suppressed) return;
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
          duration: isDirectJump ? 1.55 : 2.8,
          ease: isDirectJump ? [0.22, 1, 0.36, 1] : 'easeInOut',
        });
      }
    } else if (playProgress.get() > 0.02) {
      activeAnim = animate(playProgress, 0, {
        duration: 1.6,
        ease: 'easeInOut',
      });
    }

    const unsubPlay = playProgress.on('change', (pp) => {
      if (!entered && isVisible && pp <= 0.02) {
        isVisible = false;
        onVisibleChange?.(false);
      }
    });

    const unsub = scrollYProgress.on('change', (v) => {
      if (isInRange(v) && !entered) {
        entered = true;
        if (!isVisible) {
          isVisible = true;
          onVisibleChange?.(true);
        }
        activeAnim?.stop();
        activeAnim = animate(playProgress, 1, {
          duration: 2.8,
          ease: 'easeInOut',
        });
      } else if ((v < 0.015 || v >= 0.98) && entered) {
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
      unsubPlay();
      unsub();
    };
  }, [suppressed, playProgress, scrollYProgress, onVisibleChange, resetSignal]);

  const blockDisplay = useTransform(playProgress, (pp) =>
    suppressed || pp <= 0.002 ? 'none' : 'flex'
  );

  useEffect(() => {
    if (activeIndex === displayedIndex) return;
    let cancelled = false;
    const outAnim = animate(switchDraw, 0, {
      duration: 0.32,
      ease: 'easeInOut',
      onComplete: () => {
        if (cancelled) return;
        setDisplayedIndex(activeIndex);
        animate(switchDraw, 1, {
          duration: 0.52,
          ease: 'easeInOut',
        });
      },
    });
    return () => {
      cancelled = true;
      outAnim.stop();
    };
  }, [activeIndex, displayedIndex, switchDraw]);

  // Combined draw progress for left answer text (block entrance/exit + question switch)
  const answerDrawProgress = useTransform(
    [playProgress, switchDraw],
    ([pp, sd]: number[]) => {
      const enter = easeInOutCubic(
        Math.min(1, Math.max(0, (pp - 0.34) / 0.18))
      );
      return Math.min(enter, sd);
    }
  );
  const answerFullFillOpacity = useTransform(answerDrawProgress, (p) =>
    Math.min(1, Math.max(0, (p - 0.9) / 0.1))
  );
  const answerVisibility = useTransform(answerDrawProgress, (p) =>
    p <= 0.005 ? 'hidden' : 'visible'
  );
  const [isAnswerMasked, setIsAnswerMasked] = useState(
    () => answerDrawProgress.get() < 0.995
  );
  useEffect(() => {
    const sync = (p: number) => {
      const next = p < 0.995;
      setIsAnswerMasked((prev) => (prev === next ? prev : next));
    };
    sync(answerDrawProgress.get());
    return answerDrawProgress.on('change', sync);
  }, [answerDrawProgress]);

  const displayedText = faqTexts[displayedIndex];

  return (
    <motion.section
      className="pointer-events-none absolute inset-0 z-[38] items-center justify-center overflow-hidden"
      style={{
        display: blockDisplay,
        perspective: '1400px',
        perspectiveOrigin: '50% 50%',
      }}
      data-node-id="169:393"
      data-name="Block7-FAQ-169-393"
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
        {/* Left answer box + text + corner accents (lifted 3D layer) */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            x: boxLayerX,
            y: boxLayerY,
            z: 16,
            willChange: 'transform',
          }}
        >
        {/* Left tilted white answer box — draws in with comic marker strokes */}
        <div
          className="absolute left-[76px] top-[311.5px] h-[702.5px] w-[855px]"
          data-node-id="169:462"
        >
          <DrawnMarkerSvg
            src="/images/block-7/vector-113.svg"
            scrollYProgress={playProgress}
            start={0.16}
            end={0.4}
          />
        </div>

        {/* Left answer box corner accents — draw effect */}
        <DrawnAccent
          src="/images/block-7/vector-133.svg"
          nodeId="170:542"
          className="absolute left-[calc(25%+322.35px)] top-[909.11px] h-[94.58px] w-[112.644px]"
          insetClass="inset-[-0.13%_-1.17%_-1.48%_0]"
          direction="btt"
          start={0.34}
          end={0.45}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-7/vector-134.svg"
          nodeId="170:543"
          className="absolute left-[76.69px] top-[978.08px] h-[31.314px] w-[55.191px]"
          insetClass="inset-[0_0_-6.12%_-4.09%]"
          direction="ltr"
          start={0.36}
          end={0.46}
          playProgress={playProgress}
        />
        </motion.div>

        {/* Giant FAQ title + letter accents (elevated 3D layer) */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            x: faqLayerX,
            y: faqLayerY,
            z: 28,
            transformStyle: 'preserve-3d',
          }}
        >
        {/* Giant FAQ title SVG — draws in with comic marker strokes */}
        <div
          className="absolute left-[61px] top-[86px] h-[372px] w-[853px]"
          data-node-id="170:499"
          data-name="FAQ"
        >
          <DrawnMarkerSvg
            src="/images/block-7/faq.svg"
            scrollYProgress={playProgress}
            start={0.02}
            end={0.24}
          />
        </div>

        {/* Sketchy blue accents on FAQ letters — draw effect */}
        <DrawnAccent
          src="/images/block-7/vector-135.svg"
          nodeId="170:545"
          className="absolute left-[173.15px] top-[142.33px] h-[11.536px] w-[219.957px]"
          insetClass="inset-[-16.51%_0_-12.64%_0]"
          direction="ltr"
          start={0.14}
          end={0.24}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-7/vector-136.svg"
          nodeId="170:547"
          className="absolute left-[calc(25%+181.36px)] top-[143.25px] h-[238.127px] w-[192.654px]"
          insetClass="inset-[-0.12%_0_-0.89%_-0.8%]"
          direction="ttb"
          start={0.18}
          end={0.28}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-7/vector-137.svg"
          nodeId="170:548"
          className="absolute left-[calc(25%+277.11px)] top-[120.9px] h-[221.249px] w-[158.077px]"
          insetClass="inset-[-1.23%_-0.82%_-1.02%_-1.39%]"
          direction="btt"
          start={0.21}
          end={0.3}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-7/vector-138.svg"
          nodeId="170:549"
          className="absolute left-[calc(25%+321.69px)] top-[302.53px] h-[91.136px] w-[102.331px]"
          insetClass="inset-[-3.29%_-0.15%_-2.43%_0]"
          direction="diag"
          start={0.24}
          end={0.32}
          playProgress={playProgress}
        />
        </motion.div>

        {/* Active question & answer inside left white box — draws in & out with marker mask */}
        <motion.div
          className="absolute left-[125px] top-[512px] h-[452px] w-[766px] rotate-[0.37deg]"
          style={{
            visibility: answerVisibility,
            x: boxLayerX,
            y: boxLayerY,
            z: 24,
          }}
          data-node-id="170:466"
        >
          {isAnswerMasked ? (
            <svg
              viewBox="0 0 766 452"
              className="block size-full overflow-visible"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <mask id={answerMaskId}>
                  <rect width="766" height="452" fill="black" />
                  <motion.path
                    d={MARKER_PATH}
                    transform="scale(0.766 0.452)"
                    fill="none"
                    stroke="white"
                    strokeWidth={280}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ pathLength: answerDrawProgress }}
                  />
                  <motion.rect
                    width="766"
                    height="452"
                    fill="white"
                    style={{ opacity: answerFullFillOpacity }}
                  />
                </mask>
              </defs>
              <foreignObject
                x="0"
                y="0"
                width="766"
                height="452"
                mask={`url(#${answerMaskId})`}
              >
                <div className="flex h-[452px] w-[766px] flex-col items-start justify-between">
                  <p className="w-full text-[49.356px] font-medium leading-[1.12] text-[#434343]">
                    {displayedText.question}
                  </p>
                  <p
                    className="w-[760px] text-balance text-[33.836px] font-normal leading-[1.24] text-[#434343]"
                    data-node-id="170:467"
                  >
                    {displayedText.answer}
                  </p>
                </div>
              </foreignObject>
            </svg>
          ) : (
            <div className="flex h-[452px] w-[766px] flex-col items-start justify-between">
              <p className="w-full text-[49.356px] font-medium leading-[1.12] text-[#434343]">
                {displayedText.question}
              </p>
              <p
                className="w-[760px] text-balance text-[33.836px] font-normal leading-[1.24] text-[#434343]"
                data-node-id="170:467"
              >
                {displayedText.answer}
              </p>
            </div>
          )}
        </motion.div>

        {/* Right column: 7 clickable FAQ cards + per-card accents (3D parallax layer) */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            x: cardsLayerX,
            y: cardsLayerY,
            z: 32,
            willChange: 'transform',
          }}
        >
        {FAQ_ITEMS.map((item, idx) => (
          <FaqCard
            key={item.id}
            item={item}
            question={faqTexts[idx].question}
            shortQuestion={faqTexts[idx].shortQuestion}
            index={idx}
            isActive={idx === activeIndex}
            onSelect={() => setActiveIndex(idx)}
            playProgress={playProgress}
          />
        ))}

        {/* Per-card sketchy accents + left blue arrow: draws in uniquely per card on selection, reverses on deselection */}
        {FAQ_ITEMS.map((item, idx) => (
          <FaqCardAccents
            key={`accents-${item.id}`}
            cardIndex={idx}
            deltaY={item.top - 136}
            isActive={idx === activeIndex}
            playProgress={playProgress}
          />
        ))}
        </motion.div>
      </motion.div>
    </motion.section>
  );
});
