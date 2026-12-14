import { useState } from 'react';
import { motion } from 'framer-motion';
import { LOGO_PATHS } from './LogoDrawLoader';
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
} from './liquid-glass/glass-button-group';

const NAV_ITEMS = [
  { value: 'home', label: 'Главная' },
  { value: 'contacts', label: 'Контакты' },
  { value: 'partners', label: 'Для партнеров' },
] as const;

type NavValue = (typeof NAV_ITEMS)[number]['value'];

interface LiquidGlassHeaderProps {
  logoDocked: boolean;
}

export function LiquidGlassHeader({ logoDocked }: LiquidGlassHeaderProps) {
  const [active, setActive] = useState<NavValue>('home');

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-5 z-[65] px-5 sm:px-8"
      style={{ fontFamily: "'Guidy', system-ui, sans-serif" }}
    >
      <div className="mx-auto grid max-w-[1920px] grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Left corner: Navigation menu pill */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={logoDocked ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
          transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto flex justify-start"
        >
          <div className="rounded-full border border-white/65 bg-white/65 p-1.5 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-lg">
            <GlassButtonGroup aria-label="Навигация" size="lg">
              {NAV_ITEMS.map((item) => {
                const isActive = active === item.value;
                return (
                  <GlassButtonGroup
                    key={item.value}
                    className={
                      isActive
                        ? 'bg-[#007DE4] text-white brightness-105'
                        : 'bg-white/95 text-slate-800 brightness-105'
                    }
                  >
                    <GlassButtonGroupItem
                      className="h-12 px-3 text-sm"
                      onClick={() => setActive(item.value)}
                    >
                      <span>{item.label}</span>
                    </GlassButtonGroupItem>
                  </GlassButtonGroup>
                );
              })}
            </GlassButtonGroup>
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
              className="pointer-events-none absolute inset-0 -z-10 rounded-full border border-white/65 bg-white/65 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-lg"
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

        {/* Right corner: Store download buttons pill */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={logoDocked ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
          transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto flex justify-end"
        >
          <div className="rounded-full border border-white/65 bg-white/65 p-1.5 shadow-[0_6px_20px_rgba(0,125,228,0.06)] backdrop-blur-lg">
            <GlassButtonGroup aria-label="Скачать приложение" size="lg">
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
}
