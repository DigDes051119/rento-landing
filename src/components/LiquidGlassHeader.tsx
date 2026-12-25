import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { ChevronDown, Snowflake } from 'lucide-react';
import { LOGO_PATHS } from './LogoDrawLoader';
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
} from './liquid-glass/glass-button-group';
import { GlassLayer } from './liquid-glass/glass-layer';
import { TRANSLATIONS } from '../i18n/translations';

export const NAV_ITEMS = [
  {
    value: 'home',
    label: 'Главная',
    entryProgress: 0,
    settleProgress: 0,
  },
  {
    value: 'advantages',
    label: 'Преимущества',
    entryProgress: 0.27,
    settleProgress: 0.32,
  },
  {
    value: 'problems',
    label: 'Зачем Rento',
    entryProgress: 0.402,
    settleProgress: 0.452,
  },
  {
    value: 'how-it-works',
    label: 'Как это работает',
    entryProgress: 0.688,
    settleProgress: 0.716,
  },
  {
    value: 'inventory',
    label: 'Инвентарь',
    entryProgress: 0.846,
    settleProgress: 0.846,
  },
  {
    value: 'faq',
    label: 'FAQ',
    entryProgress: 0.915,
    settleProgress: 0.915,
  },
  {
    value: 'book',
    label: 'Запись',
    entryProgress: 0.97,
    settleProgress: 0.97,
  },
] as const;

type NavValue = (typeof NAV_ITEMS)[number]['value'];

const LANG_ITEMS = ['RU', 'KG', 'EN'] as const;
export type LangValue = (typeof LANG_ITEMS)[number];

interface LiquidGlassHeaderProps {
  logoDocked: boolean;
  onNavigate?: (entryProgress: number, settleProgress: number) => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  lang: LangValue;
  onLangChange: (lang: LangValue) => void;
}

export const LiquidGlassHeader = memo(function LiquidGlassHeader({
  logoDocked,
  onNavigate,
  snowEnabled,
  onToggleSnow,
  lang,
  onLangChange,
}: LiquidGlassHeaderProps) {
  const [active, setActive] = useState<NavValue>('home');
  const [menuPulse, setMenuPulse] = useState(0);
  const [pillRect, setPillRect] = useState({ x: 4, width: 80 });
  const menuGroupRef = useRef<HTMLDivElement>(null);
  const menuPillRef = useRef<HTMLDivElement>(null);
  const navBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const navLockUntilRef = useRef(0);
  const lastMenuMeasureRef = useRef(0);
  const lastLangMeasureRef = useRef(0);

  const [langOpen, setLangOpen] = useState(false);
  const [langPulse, setLangPulse] = useState(0);
  const langContainerRef = useRef<HTMLDivElement>(null);
  const langPillRef = useRef<HTMLDivElement>(null);
  const langCloseTimerRef = useRef(0);
  const t = TRANSLATIONS[lang].header;
  const activeLangIndex = LANG_ITEMS.indexOf(lang);

  useEffect(() => {
    if (!langOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        langContainerRef.current &&
        !langContainerRef.current.contains(e.target as Node)
      ) {
        setLangOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langOpen]);

  useEffect(() => {
    return () => window.clearTimeout(langCloseTimerRef.current);
  }, []);

  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      if (performance.now() < navLockUntilRef.current) return;
      let next: NavValue = 'home';
      if (v >= 0.961) next = 'book';
      else if (v >= 0.901) next = 'faq';
      else if (v >= 0.837) next = 'inventory';
      else if (v >= 0.678) next = 'how-it-works';
      else if (v >= 0.395) next = 'problems';
      else if (v >= 0.258) next = 'advantages';

      setActive((prev) => {
        if (prev !== next) setMenuPulse((p) => p + 1);
        return next;
      });
    });
    return () => unsub();
  }, [scrollYProgress]);

  useLayoutEffect(() => {
    const updatePill = () => {
      const idx = NAV_ITEMS.findIndex((item) => item.value === active);
      const btn = navBtnRefs.current[idx];
      if (!btn) return;
      setPillRect({ x: btn.offsetLeft, width: btn.offsetWidth });
    };
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [active, logoDocked, lang]);

  const handleNavClick = (item: (typeof NAV_ITEMS)[number]) => {
    navLockUntilRef.current = performance.now() + 550;
    if (active !== item.value) {
      setActive(item.value);
      setMenuPulse((p) => p + 1);
    }
    if (onNavigate) {
      onNavigate(item.entryProgress, item.settleProgress);
    } else {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({
        top: Math.max(0, item.settleProgress * maxScroll),
        behavior: 'smooth',
      });
    }
  };

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-5 z-[65] px-5 sm:px-8"
      style={{ fontFamily: "'Guidy', system-ui, sans-serif" }}
    >
      <div className="mx-auto flex max-w-[1920px] items-center justify-between gap-3 2xl:grid 2xl:grid-cols-[1fr_auto_1fr] 2xl:gap-4">
        {/* Left corner: Segmented navigation menu pill + separate "Для партнеров" pill */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={logoDocked ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
          transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto flex items-center justify-start gap-2.5"
        >
          <div className="rounded-full border border-white/65 bg-white/65 p-1.5 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-md">
            <div
              ref={menuGroupRef}
              role="radiogroup"
              aria-label={t.navAria}
              data-glass-host=""
              className="relative isolate inline-flex items-center gap-0.5 rounded-full bg-white/95 p-1 brightness-105"
            >
              <GlassLayer material="tinted" />

              {/* Persistent WebGL2 liquid glass pill that glides smoothly between menu items */}
              <motion.div
                ref={menuPillRef}
                aria-hidden="true"
                data-glass-host=""
                initial={false}
                animate={{ x: pillRect.x, width: pillRect.width }}
                transition={{
                  type: 'spring',
                  stiffness: 380,
                  damping: 30,
                  mass: 0.9,
                }}
                onUpdate={() => {
                  const now = performance.now();
                  if (now - lastMenuMeasureRef.current >= 90) {
                    lastMenuMeasureRef.current = now;
                    menuPillRef.current?.dispatchEvent(
                      new Event('glass-measure')
                    );
                  }
                }}
                onAnimationComplete={() => {
                  menuPillRef.current?.dispatchEvent(new Event('glass-measure'));
                }}
                className="pointer-events-none absolute top-1 left-0 z-10 h-12 rounded-full bg-[#007DE4]"
              >
                <GlassLayer material="tinted" pulse={menuPulse} />
              </motion.div>

              {NAV_ITEMS.map((item, idx) => {
                const selected = active === item.value;
                return (
                  <button
                    key={item.value}
                    ref={(el) => {
                      navBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleNavClick(item)}
                    className={`relative z-20 inline-flex h-12 cursor-pointer items-center justify-center rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] ${
                      selected
                        ? 'text-white'
                        : 'text-slate-800 hover:text-slate-950'
                    }`}
                  >
                    {t.nav[item.value]}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Center: Rento Logo pill — logo mark lands ON TOP of the pill, then "rento" slides out */}
        <div className="pointer-events-auto flex justify-center">
          <a
            href="#top"
            aria-label="Rento"
            className="relative flex h-15 items-center justify-center gap-2 px-6"
          >
            {/* Glass pill background sits underneath the flying logo mark */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={
                logoDocked
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.92 }
              }
              transition={{
                duration: 0.65,
                delay: 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="pointer-events-none absolute inset-0 -z-10 rounded-full border border-white/65 bg-white/65 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-md"
            />

            {logoDocked && (
              <motion.div
                layoutId="rento-brand-mark"
                transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-20 h-8 w-8 shrink-0"
              >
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
              </motion.div>
            )}
            <motion.span
              initial={{ opacity: 0, x: -14, width: 0 }}
              animate={
                logoDocked
                  ? { opacity: 1, x: 0, width: 'auto' }
                  : { opacity: 0, x: -14, width: 0 }
              }
              transition={{
                duration: 0.75,
                delay: 0.85,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative z-10 overflow-hidden whitespace-nowrap text-[22px] font-bold tracking-tight text-[#007DE4]"
            >
              rento
            </motion.span>
          </a>
        </div>

        {/* Right corner: Snowfall toggle + Language switcher + "Для партнеров" pill & Store download buttons pill */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={logoDocked ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
          transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto flex items-center justify-end gap-2.5"
        >
          <div className="flex items-center gap-2 rounded-full border border-white/65 bg-white/65 p-1.5 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-md">
            <GlassButtonGroup aria-label={t.snowAria} size="lg">
              <GlassButtonGroup
                className={
                  snowEnabled
                    ? 'bg-[#007DE4] text-white brightness-105'
                    : 'bg-white/95 text-slate-800 brightness-105'
                }
              >
                <GlassButtonGroupItem
                  aria-pressed={snowEnabled}
                  aria-label={snowEnabled ? t.snowOff : t.snowOn}
                  title={snowEnabled ? t.snowOff : t.snowOn}
                  className="h-12 w-12 px-0"
                  onClick={onToggleSnow}
                >
                  <Snowflake className="h-5 w-5" />
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </GlassButtonGroup>

            {/* Compact Liquid Glass language dropdown trigger + animated vertical switcher */}
            <div ref={langContainerRef} className="relative">
              <GlassButtonGroup aria-label={t.langAria} size="lg">
                <GlassButtonGroup className="bg-[#007DE4] text-white brightness-105">
                  <GlassButtonGroupItem
                    aria-haspopup="listbox"
                    aria-expanded={langOpen}
                    className="h-12 gap-1 px-3.5 text-sm font-semibold"
                    onClick={() => {
                      window.clearTimeout(langCloseTimerRef.current);
                      setLangOpen((prev) => !prev);
                    }}
                  >
                    <span>{lang}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        langOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </GlassButtonGroupItem>
                </GlassButtonGroup>
              </GlassButtonGroup>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.95 }}
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 30,
                      mass: 0.85,
                    }}
                    className="absolute left-1/2 top-[calc(100%+12px)] z-50 -translate-x-1/2 rounded-[28px] border border-white/65 bg-white/65 p-1.5 shadow-[0_12px_32px_rgba(0,125,228,0.14)] backdrop-blur-md"
                  >
                    <div
                      role="radiogroup"
                      aria-label={t.langAria}
                      data-glass-host=""
                      className="relative isolate flex flex-col items-center gap-1 rounded-[22px] bg-white/95 p-1 brightness-105"
                    >
                      <GlassLayer material="tinted" />

                      {/* Persistent WebGL2 liquid glass pill gliding vertically between languages */}
                      <motion.div
                        ref={langPillRef}
                        aria-hidden="true"
                        data-glass-host=""
                        initial={false}
                        animate={{ y: activeLangIndex * 48 }}
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 28,
                          mass: 0.9,
                        }}
                        onUpdate={() => {
                          const now = performance.now();
                          if (now - lastLangMeasureRef.current >= 90) {
                            lastLangMeasureRef.current = now;
                            langPillRef.current?.dispatchEvent(
                              new Event('glass-measure')
                            );
                          }
                        }}
                        onAnimationComplete={() => {
                          langPillRef.current?.dispatchEvent(
                            new Event('glass-measure')
                          );
                        }}
                        className="pointer-events-none absolute top-1 left-1 z-10 h-11 w-14 rounded-full bg-[#007DE4]"
                      >
                        <GlassLayer material="tinted" pulse={langPulse} />
                      </motion.div>

                      {LANG_ITEMS.map((item) => {
                        const selected = lang === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              window.clearTimeout(langCloseTimerRef.current);
                              if (lang !== item) {
                                onLangChange(item);
                                setLangPulse((p) => p + 1);
                              }
                              langCloseTimerRef.current = window.setTimeout(
                                () => setLangOpen(false),
                                260
                              );
                            }}
                            className={`relative z-20 inline-flex h-11 w-14 cursor-pointer items-center justify-center rounded-full text-sm font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] ${
                              selected
                                ? 'text-white'
                                : 'text-slate-700 hover:text-slate-950'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <GlassButtonGroup aria-label={t.partnersAria} size="lg">
              <GlassButtonGroup className="bg-white/95 text-slate-800 brightness-105">
                <GlassButtonGroupItem
                  className="h-12 px-3.5 text-[13px]"
                  onClick={() => {
                    window.location.hash = 'partners';
                  }}
                >
                  <span>{t.partners}</span>
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </GlassButtonGroup>
          </div>

          <div className="rounded-full border border-white/65 bg-white/65 p-1.5 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-md">
            <GlassButtonGroup aria-label={t.downloadAria} size="lg">
              <GlassButtonGroup className="bg-white/95 text-slate-900 brightness-105">
                <GlassButtonGroupItem
                  className="h-12 px-3 text-sm"
                  onClick={() => {
                    window.location.hash = 'app-store';
                  }}
                >
                  <svg
                    className="h-4 w-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.09-.52 2.72-1.3z" />
                  </svg>
                  <span>App Store</span>
                </GlassButtonGroupItem>
              </GlassButtonGroup>

              <GlassButtonGroup className="bg-white/95 text-slate-900 brightness-105">
                <GlassButtonGroupItem
                  className="h-12 px-3 text-sm"
                  onClick={() => {
                    window.location.hash = 'google-play';
                  }}
                >
                  <svg
                    className="h-3.5 w-3.5 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M3.61 1.814L13.793 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .61-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.493-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
                  </svg>
                  <span>Google Play</span>
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </GlassButtonGroup>
          </div>
        </motion.div>
      </div>
    </header>
  );
});
