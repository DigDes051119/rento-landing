import { motion } from 'framer-motion';
import { Clock, Lock, Smartphone, Sparkles } from 'lucide-react';

const TRUST_BADGES = [
  {
    icon: Clock,
    title: 'Выдача за 2–3 минуты',
    text: 'по цифровому QR-коду',
  },
  {
    icon: Lock,
    title: 'Прозрачные условия залога',
    text: 'быстрый возврат при сдаче оборудования',
  },
  {
    icon: Smartphone,
    title: 'Работает офлайн',
    text: 'QR-код брони открывается на склоне даже без интернета',
  },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#E6F2FD]/60 via-white to-white px-6 pb-20 pt-24 lg:pt-32">
      <div className="mx-auto max-w-5xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#007DE4]/20 bg-[#E6F2FD] px-4 py-1.5 text-sm font-semibold text-[#007DE4]"
        >
          <Sparkles className="h-4 w-4" />
          <span>RENTO</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl"
        >
          Катайтесь на лыжах без бумажной волокиты и длинных очередей!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600"
        >
          Забудьте о долгих ожиданиях и выстаивании живых очередей на кассе.
          Забронируйте комплект онлайн, быстро внесите залог и заберите готовое
          снаряжение на базе всего за 2–3 минуты.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#catalog"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#007DE4] px-7 py-4 text-base font-semibold text-white shadow-lg shadow-[#007DE4]/25 transition hover:bg-[#0069c2]"
          >
            🎿 Забронировать снаряжение
          </a>
          <a
            href="#steps"
            className="inline-flex items-center gap-2 rounded-2xl border border-[#007DE4]/25 bg-white px-7 py-4 text-base font-semibold text-[#007DE4] transition hover:bg-[#E6F2FD]"
          >
            📲 Скачать приложение (iOS / Android)
          </a>
        </motion.div>

        <div className="mt-14 grid gap-4 text-left sm:grid-cols-3">
          {TRUST_BADGES.map((badge, index) => {
            const Icon = badge.icon;
            return (
              <motion.div
                key={badge.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 + index * 0.08 }}
                className="rounded-2xl border border-[#007DE4]/15 bg-[#E6F2FD]/45 p-5"
              >
                <Icon className="mb-3 h-5 w-5 text-[#007DE4]" />
                <div className="font-semibold text-slate-900">
                  {badge.title}
                </div>
                <div className="mt-1 text-sm text-slate-600">{badge.text}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
