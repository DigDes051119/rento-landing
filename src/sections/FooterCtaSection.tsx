export function FooterCtaSection() {
  return (
    <footer className="bg-[#007DE4] px-6 py-20 text-white">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-extrabold sm:text-5xl">
          Готовы покорять склоны без лишних забот?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-[#E6F2FD]">
          Забронируйте идеальный комплект снаряжения прямо сейчас и заберите его
          на базе за 2–3 минуты!
        </p>

        <div className="mt-8">
          <a
            href="#catalog"
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-bold text-[#007DE4] shadow-lg transition hover:bg-[#E6F2FD]"
          >
            🚀 Забронировать онлайн
          </a>
        </div>

        <div className="mt-10 text-sm text-[#E6F2FD]/90">
          Поддержка языков: Русский / Кыргызский
        </div>
      </div>
    </footer>
  );
}
