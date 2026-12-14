import { motion } from 'framer-motion';

const STACK_ITEMS = [
  {
    title: 'Умный поиск по карте',
    description:
      'Мгновенно находите ближайшие базы и предложения с точным расстоянием от вас.',
  },
  {
    title: 'Прозрачные цены',
    description:
      'Почасовая и суточная стоимость видна сразу на карточке без скрытых комиссий.',
  },
  {
    title: 'Быстрое бронирование',
    description:
      'Сохраняйте историю поездок, сравнивайте варианты и оформляйте бронь за секунды.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-6 md:grid-cols-3">
        {STACK_ITEMS.map((item, index) => (
          <motion.article
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="rounded-2xl border border-[#007DE4]/15 bg-[#E6F2FD]/50 p-6 transition hover:border-[#007DE4]/35 hover:bg-[#E6F2FD]/80"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
