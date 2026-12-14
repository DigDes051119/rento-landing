import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Что делать, если на горнолыжной базе не работает мобильный интернет?',
    a: 'QR-код вашей брони автоматически сохраняется в локальную память смартфона при оформлении и доступен без доступа к сети.',
  },
  {
    q: 'Как происходит внесение и возврат залога?',
    a: 'Залог оформляется при получении снаряжения на кассе. После завершения катания и осмотра снаряжения кассиром залог сразу возвращается клиенту.',
  },
  {
    q: 'Что делать, если мои планы изменились и нужно отменить поездку?',
    a: 'Вы можете отменить бронирование прямо в приложении. При отмене соблюдаются правила точки (например, бесплатная отмена за 24 часа), а возврат средств осуществляется на вашу карту через Finik.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-4xl px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Часто задаваемые вопросы
        </h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={item.q}
              className="rounded-2xl border border-[#007DE4]/15 bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold text-slate-900"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#007DE4] transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-5 pb-5 pt-3 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
