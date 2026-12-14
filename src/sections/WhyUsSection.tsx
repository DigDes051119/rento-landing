import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';

const COMPARISON_ROWS = [
  {
    oldTitle: 'Долгие очереди',
    oldDesc: 'Выстаивание в живой очереди на кассе и примерке.',
    newTitle: 'Выдача за 2–3 минуты',
    newDesc: 'Сканирование QR-кода на кассе и немедленная выдача.',
  },
  {
    oldTitle: 'Сложный учёт залогов',
    oldDesc: 'Долгое оформление расписок и риск утери документов.',
    newTitle: 'Понятные условия залога',
    newDesc:
      'Быстрое оформление и гарантированный возврат залога при сдаче.',
  },
  {
    oldTitle: 'Неопределённость',
    oldDesc: 'Неизвестно, останется ли нужный размер на базе к вашему приезду.',
    newTitle: 'Гарантия наличия',
    newDesc: 'Точный учёт позиций и бронирование на конкретную дату и время.',
  },
  {
    oldTitle: 'Спорные повреждения',
    oldDesc: 'Риск получить штраф за царапины, которые уже были на лыжах.',
    newTitle: 'Фотофиксация',
    newDesc:
      'Кассир фиксирует состояние оборудования «до» и «после» прямо в системе.',
  },
];

export function WhyUsSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Проблема vs Решение
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
          <div className="mb-6 text-lg font-bold text-slate-500">
            Раньше (Старый прокат)
          </div>
          <div className="space-y-5">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.oldTitle} className="flex gap-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                <div>
                  <div className="font-semibold text-slate-800">
                    {row.oldTitle}
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    {row.oldDesc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl border border-[#007DE4]/25 bg-[#E6F2FD]/60 p-6 sm:p-8"
        >
          <div className="mb-6 text-lg font-bold text-[#007DE4]">
            Теперь (Наш цифровой сервис)
          </div>
          <div className="space-y-5">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.newTitle} className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#007DE4]" />
                <div>
                  <div className="font-semibold text-slate-900">
                    {row.newTitle}
                  </div>
                  <div className="mt-1 text-sm text-slate-700">
                    {row.newDesc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
