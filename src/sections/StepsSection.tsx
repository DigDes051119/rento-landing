import { motion } from 'framer-motion';

const STEPS = [
  'Скачайте приложение и зарегистрируйтесь по номеру телефона.',
  'Выберите прокатную точку и укажите даты поездки.',
  'Укажите ваши параметры (рост, вес, размер ноги) и выберите комплект инвентаря.',
  'Оплатите бронь онлайн через систему Finik и получите персональный QR-код.',
  'Приедьте на базу, внесите залог и сканируйте QR-код: кассир передаст снаряжение за 2–3 минуты после быстрой фотофиксации состояния.',
];

export function StepsSection() {
  return (
    <section id="steps" className="mx-auto max-w-5xl px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Как это работает
        </h2>
      </div>

      <div className="space-y-4">
        {STEPS.map((step, index) => (
          <motion.div
            key={step}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: index * 0.06 }}
            className="flex items-start gap-4 rounded-2xl border border-[#007DE4]/15 bg-white p-5 shadow-sm"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#007DE4] text-sm font-bold text-white">
              {index + 1}
            </div>
            <p className="pt-1 text-base text-slate-700">{step}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
