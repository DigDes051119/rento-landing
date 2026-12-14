import { motion } from 'framer-motion';
import { CreditCard, Lock, QrCode, Sliders } from 'lucide-react';

const ADVANTAGES = [
  {
    icon: Sliders,
    title: 'Умный подбор и быстрая настройка',
    description:
      'Введите в приложении ваш рост, вес, размер ноги и уровень катания (начинающий, любитель, профессионал). Система автоматически рассчитает рекомендуемую длину лыж и безопасный уровень затяжки креплений для сотрудника проката.',
  },
  {
    icon: QrCode,
    title: 'Офлайн QR-код для выдачи',
    description:
      'Даже если на горнолыжной базе полностью пропадёт мобильная связь или интернет, ваш QR-код бронирования сохранится в памяти устройства и легко откроется на кассе.',
  },
  {
    icon: CreditCard,
    title: 'Безопасная онлайн-оплата Finik',
    description:
      'Оплачивайте бронирование прямо в приложении удобным способом через Finik с прозрачными тарифами и моментальным получением электронного чека.',
  },
  {
    icon: Lock,
    title: 'Быстрое оформление залога',
    description:
      'Оформление залога происходит за секунды прямо при получении снаряжения с прозрачной фиксацией в системе и гарантированным возвратом после катания.',
  },
];

export function AdvantagesSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Ключевые преимущества сервиса
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {ADVANTAGES.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="rounded-3xl border border-[#007DE4]/15 bg-white p-7 shadow-sm transition hover:border-[#007DE4]/35 hover:shadow-md"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E6F2FD] text-[#007DE4]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
