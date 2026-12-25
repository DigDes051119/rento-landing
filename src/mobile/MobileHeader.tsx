import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Snowflake, X } from 'lucide-react';
import { LOGO_PATHS } from '../components/LogoDrawLoader';
import { NAV_ITEMS } from '../components/LiquidGlassHeader';
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
} from '../components/liquid-glass/glass-button-group';
import { GlassLayer } from '../components/liquid-glass/glass-layer';
import { TRANSLATIONS, type Lang } from '../i18n/translations';

const LANG_ITEMS: readonly Lang[] = ['RU', 'KG', 'EN'];
type NavValue = (typeof NAV_ITEMS)[number]['value'];

interface MobileHeaderProps {
  logoDocked: boolean;
  onNavigateId: (sectionId: string) => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
}

export const MobileHeader = memo(function MobileHeader({
  logoDocked,
  onNavigateId,
  snowEnabled,
  onToggleSnow,
  lang,
  onLangChange,
}: MobileHeaderProps) {
  const t = TRANSLATIONS[lang].header;
  const [active, setActive] = useState<NavValue>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [langPulse, setLangPulse] = useState(0);
  const langContainerRef = useRef<HTMLDivElement>(null);
  const langPillRef = useRef<HTMLDivElement>(null);
  const langCloseTimerRef = useRef(0);
  const lastLangMeasureRef = useRef(0);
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
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    return () => window.clearTimeout(langCloseTimerRef.current);
  }, []);

  const handleNav = (value: NavValue) => {
    setActive(value);
    setMenuOpen(false);
    setLangOpen(false);
    onNavigateId(value);
  };

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-4 z-[65] px-3"
      style={{ fontFamily: "'Guidy', system-ui, sans-serif" }}
    >
      <div className="mx-auto max-w-[680px]">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Rento Logo pill — exact desktop Liquid Glass composition */}
          <div className="pointer-events-auto flex justify-start">
            <a
              href="#home"
              aria-label="Rento"
              onClick={(e) => {
                e.preventDefault();
                handleNav('home');
              }}
              className="relative flex h-13 items-center justify-center gap-2 px-4"
            >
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
                  delay: 0.35,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="pointer-events-none absolute inset-0 -z-10 rounded-full border border-white/65 bg-white/65 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-md"
              />

              {logoDocked && (
                <motion.div
                  layoutId="rento-brand-mark"
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-20 h-7 w-7 shrink-0"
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
                initial={{ opacity: 0, x: -12, width: 0 }}
                animate={
                  logoDocked
                    ? { opacity: 1, x: 0, width: 'auto' }
                    : { opacity: 0, x: -12, width: 0 }
                }
                transition={{
                  duration: 0.7,
                  delay: 0.65,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative z-10 overflow-hidden whitespace-nowrap text-[20px] font-bold tracking-tight text-[#007DE4]"
              >
                rento
              </motion.span>
            </a>
          </div>

          {/* Right: Controls pill — exact desktop Liquid Glass frame & buttons */}
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={logoDocked ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
            transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/65 bg-white/65 p-1.5 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-md"
          >
            {/* Snowfall toggle */}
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
                  className="h-10 w-10 px-0"
                  onClick={onToggleSnow}
                >
                  <Snowflake className="h-4.5 w-4.5" />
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
                    className="h-10 gap-1 px-3 text-[13px] font-semibold"
                    onClick={() => {
                      window.clearTimeout(langCloseTimerRef.current);
                      setMenuOpen(false);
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
                        animate={{ y: activeLangIndex * 44 }}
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
                        className="pointer-events-none absolute top-1 left-1 z-10 h-10 w-13 rounded-full bg-[#007DE4]"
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
                            className={`relative z-20 inline-flex h-10 w-13 cursor-pointer items-center justify-center rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] ${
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

            {/* Burger / Close button */}
            <GlassButtonGroup aria-label={t.navAria} size="lg">
              <GlassButtonGroup
                className={
                  menuOpen
                    ? 'bg-[#007DE4] text-white brightness-105'
                    : 'bg-white/95 text-slate-800 brightness-105'
                }
              >
                <GlassButtonGroupItem
                  aria-label={t.navAria}
                  aria-expanded={menuOpen}
                  className="h-10 w-10 px-0"
                  onClick={() => {
                    setLangOpen(false);
                    setMenuOpen((prev) => !prev);
                  }}
                >
                  {menuOpen ? (
                    <X className="h-4.5 w-4.5" />
                  ) : (
                    <Menu className="h-4.5 w-4.5" />
                  )}
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </GlassButtonGroup>
          </motion.div>
        </div>

        {/* Slide-down double-layered Liquid Glass drawer matching desktop header & footer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              aria-label={t.navAria}
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="pointer-events-auto mt-2.5 rounded-[32px] border border-white/65 bg-white/65 p-1.5 shadow-[0_12px_32px_rgba(0,125,228,0.12)] backdrop-blur-md"
            >
              <div className="rounded-[26px] border border-white/90 bg-white/95 p-3 brightness-105 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.98),inset_0_-2px_8px_rgba(0,125,228,0.06)]">
                <div className="flex flex-col gap-1">
                  {NAV_ITEMS.map((item) => {
                    const selected = active === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => handleNav(item.value)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-full px-4 py-2.5 text-left text-[15px] font-semibold transition-colors duration-200 ${
                          selected
                            ? 'bg-[#007DE4] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]'
                            : 'text-slate-800 hover:bg-[#007DE4]/10 hover:text-slate-950'
                        }`}
                      >
                        <span>{t.nav[item.value]}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="my-3 h-px bg-slate-200/75" />

                <div className="flex flex-col gap-2">
                  <GlassButtonGroup aria-label={t.partnersAria} size="lg" className="w-full">
                    <GlassButtonGroup className="w-full bg-white/95 text-slate-800 brightness-105">
                      <GlassButtonGroupItem
                        className="h-11 w-full px-4 text-[14px]"
                        onClick={() => {
                          setMenuOpen(false);
                          window.location.hash = 'partners';
                        }}
                      >
                        <span>{t.partners}</span>
                      </GlassButtonGroupItem>
                    </GlassButtonGroup>
                  </GlassButtonGroup>

                  <GlassButtonGroup aria-label={t.downloadAria} size="lg" className="w-full">
                    <GlassButtonGroup className="flex-1 bg-white/95 text-slate-900 brightness-105">
                      <GlassButtonGroupItem
                        className="h-11 w-full px-3 text-[13px]"
                        onClick={() => {
                          setMenuOpen(false);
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

                    <GlassButtonGroup className="flex-1 bg-white/95 text-slate-900 brightness-105">
                      <GlassButtonGroupItem
                        className="h-11 w-full px-3 text-[13px]"
                        onClick={() => {
                          setMenuOpen(false);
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
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
});
