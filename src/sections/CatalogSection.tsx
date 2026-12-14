import { motion } from 'framer-motion';

const CLASSES = [
  {
    name: 'Класс BASIC',
    description:
      'Надёжный и комфортный инвентарь для тех, кто только делает первые шаги на склоне или ценит экономию.',
  },
  {
    name: 'Класс PREMIUM',
    description:
      'Современное снаряжение известных брендов для уверенно катающихся любителей.',
  },
  {
    name: 'Класс PROFESSIONAL',
    description:
      'Топовые модели и экспертный инвентарь для максимальной скорости и жёсткого контроля.',
  },
];

const INVENTORY = [
  {
    title: 'Горнолыжные комплекты',
    items: 'Лыжи, ботинки, палки, шлемы.',
  },
  {
    title: 'Сноубордические комплекты',
    items: 'Сноуборды и специализированные ботинки.',
  },
  {
    title: 'Летнее оборудование',
    items: 'Велосипеды, SUP-доски и другое.',
  },
];

export function CatalogSection() {
  return (
    <section id="catalog" className="bg-[#E6F2FD]/35 px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Каталог и классы инвентаря
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Выбирайте то снаряжение, которое подходит именно вашему уровню
            катания и бюджету.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {CLASSES.map((item, index) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="rounded-3xl border border-[#007DE4]/15 bg-white p-7 shadow-sm"
            >
              <div className="text-lg font-bold text-[#007DE4]">{item.name}</div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-[#007DE4]/20 bg-white p-5 text-center text-sm text-slate-700">
          <span className="font-semibold text-[#007DE4]">
            Комбинируйте как удобно:
          </span>{' '}
          Вы можете взять лыжи класса <em>Premium</em>, а шлем или палки — из
          класса <em>Basic</em>.
        </div>

        <div className="mt-12">
          <h3 className="mb-6 text-center text-xl font-bold text-slate-900">
            🎿 Доступный инвентарь
          </h3>
          <div className="grid gap-4 md:grid-cols-3">
            {INVENTORY.map((inv) => (
              <div
                key={inv.title}
                className="rounded-2xl border border-[#007DE4]/15 bg-white p-5"
              >
                <div className="font-semibold text-slate-900">{inv.title}</div>
                <div className="mt-1 text-sm text-slate-600">{inv.items}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
