import { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';

interface CardData {
  tag: string;
  metric: string;
  subtitle: string;
  footer: string;
  gradient: string;
}

const CARDS: CardData[] = [
  {
    tag: 'Выдача',
    metric: '2–3 мин',
    subtitle: 'По цифровому QR-коду',
    footer: 'Без живых очередей и бумажной волокиты на кассе.',
    gradient:
      'radial-gradient(circle at 50% 42%, rgba(0,125,228,0.42) 0%, rgba(230,242,253,0.9) 55%, #ffffff 100%)',
  },
  {
    tag: 'Офлайн',
    metric: '100%',
    subtitle: 'Работает без сети',
    footer: 'QR-код брони сохраняется в памяти смартфона на склоне.',
    gradient:
      'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.45) 0%, rgba(230,242,253,0.92) 55%, #ffffff 100%)',
  },
  {
    tag: 'Подбор',
    metric: 'AI',
    subtitle: 'Точная настройка',
    footer: 'Расчёт длины лыж и затяжки креплений по вашим параметрам.',
    gradient:
      'radial-gradient(circle at 50% 42%, rgba(99,102,241,0.38) 0%, rgba(230,242,253,0.92) 55%, #ffffff 100%)',
  },
  {
    tag: 'Оплата',
    metric: 'Finik',
    subtitle: 'Мгновенный чек',
    footer: 'Прозрачные тарифы, безопасная оплата и быстрый возврат залога.',
    gradient:
      'radial-gradient(circle at 50% 42%, rgba(0,125,228,0.48) 0%, rgba(186,230,253,0.85) 55%, #ffffff 100%)',
  },
  {
    tag: 'Инвентарь',
    metric: '3 класса',
    subtitle: 'Basic · Premium · Pro',
    footer: 'Комбинируйте лыжи, сноуборд, шлем и ботинки под свой уровень.',
    gradient:
      'radial-gradient(circle at 50% 42%, rgba(14,165,233,0.42) 0%, rgba(230,242,253,0.9) 55%, #ffffff 100%)',
  },
];

function CurvedCard({
  card,
  index,
  total,
  progress,
}: {
  card: CardData;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  // Active index moves from 0 to total - 1 as user scrolls
  const offset = useTransform(progress, (p) => index - p * (total - 1));

  const x = useTransform(offset, (o) => o * 470);
  const rotateY = useTransform(offset, [-1.4, 0, 1.4], [58, 0, -58]);
  const skewY = useTransform(offset, [-1.4, 0, 1.4], [-8, 0, 8]);
  const scale = useTransform(offset, [-1.4, 0, 1.4], [0.78, 1, 0.78]);
  const scaleX = useTransform(offset, [-1.4, 0, 1.4], [1.38, 1, 1.38]);
  const opacity = useTransform(
    offset,
    [-1.7, -1, 0, 1, 1.7],
    [0, 0.75, 1, 0.75, 0]
  );
  const blur = useTransform(
    offset,
    [-1.3, -0.6, 0, 0.6, 1.3],
    ['blur(22px)', 'blur(5px)', 'blur(0px)', 'blur(5px)', 'blur(22px)']
  );
  const zIndex = useTransform(offset, (o) => Math.round(10 - Math.abs(o) * 4));

  return (
    <motion.article
      style={{
        x,
        rotateY,
        skewY,
        scale,
        scaleX,
        opacity,
        filter: blur,
        zIndex,
        background: card.gradient,
        willChange: 'transform, filter, opacity',
      }}
      className="absolute flex h-[420px] w-[320px] flex-col justify-between rounded-[2rem] border border-[#007DE4]/15 p-7 shadow-[0_24px_60px_rgba(0,125,228,0.12)] sm:h-[460px] sm:w-[350px]"
    >
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#007DE4]">
        <span>{card.tag}</span>
        <span className="rounded-full bg-white/80 px-3 py-1 text-[11px] text-slate-600">
          Rento
        </span>
      </div>

      <div className="my-auto text-center">
        <div className="text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          {card.metric}
        </div>
        <div className="mt-2 text-sm font-medium text-[#007DE4]">
          {card.subtitle}
        </div>
      </div>

      <div className="rounded-2xl bg-white/85 p-4 text-xs leading-relaxed text-slate-600 backdrop-blur-md">
        {card.footer}
      </div>
    </motion.article>
  );
}

export function ScrollCardsCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      ref={containerRef}
      className="relative h-[240vh] bg-white"
    >
      <div
        className="sticky top-0 flex h-screen w-screen items-center justify-center overflow-hidden"
        style={{ perspective: '850px' }}
      >
        <div className="relative flex h-[480px] w-full items-center justify-center">
          {CARDS.map((card, index) => (
            <CurvedCard
              key={card.tag}
              card={card}
              index={index}
              total={CARDS.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
