import { memo } from 'react';
import { motion } from 'framer-motion';
import { LOGO_PATHS } from './LogoDrawLoader';
import { NAV_ITEMS, type LangValue } from './LiquidGlassHeader';
import { TRANSLATIONS } from '../i18n/translations';

interface SiteFooterProps {
  onNavigate: (entryProgress: number, settleProgress: number) => void;
  onNavigateId?: (sectionId: string) => void;
  lang?: LangValue;
}

export const SiteFooter = memo(function SiteFooter({
  onNavigate,
  onNavigateId,
  lang = 'RU',
}: SiteFooterProps) {
  const t = TRANSLATIONS[lang].footer;
  const navT = TRANSLATIONS[lang].header.nav;
  const handleNav = (id: string, entry: number, settle: number) => {
    if (onNavigateId) {
      onNavigateId(id);
    } else {
      onNavigate(entry, settle);
    }
  };
  return (
    <footer
      className="relative z-[45] overflow-hidden bg-transparent pb-8 pt-6"
      style={{ fontFamily: "'Inter Tight', system-ui, sans-serif" }}
    >
      <div className="mx-auto max-w-[1920px] px-3 sm:px-8">
        {/* Outer frosted glass frame matching LiquidGlassHeader */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[36px] border border-white/65 bg-white/65 p-1.5 shadow-[0_10px_32px_rgba(0,125,228,0.08)] backdrop-blur-md sm:rounded-[64px] sm:p-2"
        >
          {/* Inner liquid-glass body (pure GPU-composited specular rim & bevel, zero oversized WebGL framebuffer) */}
          <div className="relative rounded-[28px] border border-white/90 bg-white/95 px-5 py-7 brightness-105 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.98),inset_0_-2px_8px_rgba(0,125,228,0.06),0_4px_14px_rgba(15,23,42,0.04)] sm:rounded-[56px] sm:px-14 sm:py-11">
            <div className="relative z-20">
              {/* Main footer content inside the glass pill */}
              <div className="flex flex-col justify-between gap-8 border-b border-slate-200/70 pb-7 lg:flex-row lg:items-center">
                {/* Left: Larger Brand Logo + CTA & Store pills */}
                <div className="flex flex-col items-start gap-5">
                  <a
                    href="#top"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('home', 0, 0);
                    }}
                    className="inline-flex items-center gap-3"
                  >
                    <span className="h-12 w-12 shrink-0">
                      <svg
                        viewBox="0 0 755 753"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="block h-full w-full -scale-y-100"
                      >
                        {LOGO_PATHS.map((d, i) => (
                          <path key={i} d={d} fill="#007DE4" />
                        ))}
                      </svg>
                    </span>
                    <span className="text-[32px] font-bold leading-none tracking-tight text-[#007DE4]">
                      rento
                    </span>
                  </a>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href="#book"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav('book', 0.97, 0.97);
                      }}
                      className="inline-flex h-11 items-center justify-center rounded-full bg-[#007DE4] px-6 text-[16px] font-semibold text-white transition hover:brightness-110"
                    >
                      {t.bookOnline}
                    </a>
                    <a
                      href="#app-store"
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-5 text-[16px] font-semibold text-slate-800 transition hover:border-[#007DE4]/40 hover:text-[#007DE4]"
                    >
                      <svg
                        className="h-3.5 w-3.5 fill-current"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.09-.52 2.72-1.3z" />
                      </svg>
                      <span>App Store</span>
                    </a>
                    <a
                      href="#google-play"
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-5 text-[16px] font-semibold text-slate-800 transition hover:border-[#007DE4]/40 hover:text-[#007DE4]"
                    >
                      <svg
                        className="h-3 w-3 fill-current"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M3.61 1.814L13.793 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .61-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.493-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
                      </svg>
                      <span>Google Play</span>
                    </a>
                  </div>
                </div>

                {/* Right: Balanced site sections + Contacts */}
                <div className="flex flex-col gap-8 sm:flex-row sm:gap-12">
                  <div>
                    <h4 className="text-[16px] font-bold uppercase tracking-wider text-[#007DE4]">
                      {t.sectionsTitle}
                    </h4>
                    <ul className="mt-3.5 grid grid-cols-2 gap-x-8 gap-y-2.5 text-[16px] sm:grid-cols-3">
                      {NAV_ITEMS.map((item) => (
                        <li key={item.value}>
                          <button
                            type="button"
                            onClick={() =>
                              handleNav(
                                item.value,
                                item.entryProgress,
                                item.settleProgress
                              )
                            }
                            className="cursor-pointer whitespace-nowrap text-slate-700 transition-colors hover:text-[#007DE4]"
                          >
                            {navT[item.value]}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-[16px] font-bold uppercase tracking-wider text-[#007DE4]">
                      {t.contactsTitle}
                    </h4>
                    <ul className="mt-3.5 space-y-2.5 text-[16px]">
                      <li>
                        <a
                          href="tel:+996312439217"
                          className="whitespace-nowrap text-slate-700 transition-colors hover:text-[#007DE4]"
                        >
                          +996 (312) 43-92-17
                        </a>
                      </li>
                      <li>
                        <a
                          href="mailto:info@mervey.io"
                          className="whitespace-nowrap text-slate-700 transition-colors hover:text-[#007DE4]"
                        >
                          info@mervey.io
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Bottom bar: Copyright + clickable legal links */}
              <div className="flex flex-col items-start justify-between gap-3 pt-5 text-[16px] text-slate-500 sm:flex-row sm:items-center">
                <p>Copyright © 2026 Mervey ltd.</p>
                <div className="flex flex-wrap items-center gap-5">
                  <a
                    href="#privacy"
                    className="transition-colors hover:text-[#007DE4] hover:underline underline-offset-4"
                  >
                    {t.privacy}
                  </a>
                  <a
                    href="#terms"
                    className="transition-colors hover:text-[#007DE4] hover:underline underline-offset-4"
                  >
                    {t.terms}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
});
