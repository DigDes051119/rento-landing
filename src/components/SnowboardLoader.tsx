import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface SnowboardLoaderProps {
  onComplete?: () => void;
}

export function SnowboardLoader({ onComplete }: SnowboardLoaderProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-white"
          style={{ perspective: '1400px' }}
        >
          {/* 3D Camera Container: zooms out from close-up (frame 1) to full view (frame 2) */}
          <motion.div
            initial={{
              scale: 3.1,
              x: '24%',
              y: '14%',
            }}
            animate={{
              scale: [3.1, 3.1, 1, 1],
              x: ['24%', '24%', '0%', '0%'],
              y: ['14%', '14%', '0%', '0%'],
            }}
            transition={{
              duration: 2.8,
              times: [0, 0.22, 0.62, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* 3D RENTO typography matching Figma rotation */}
            <div
              className="select-none font-black uppercase leading-none text-[#007DE4]"
              style={{
                fontSize: 'clamp(7rem, 22vw, 22rem)',
                letterSpacing: '-0.12em',
                transform:
                  'rotateX(32.309deg) rotateY(12.746deg) rotateZ(-2.318deg)',
              }}
            >
              RENTO
            </div>

            {/* Snowboarder riding across the top of the RENTO text */}
            <motion.img
              src="/images/snowboarder.svg"
              alt="Snowboarder"
              initial={{
                x: '-42%',
                y: '-28%',
                rotate: 15.14,
                scale: 1,
              }}
              animate={{
                x: ['-42%', '-36%', '10%', '62%'],
                y: ['-28%', '-30%', '-38%', '-48%'],
                rotate: [15.14, 14, 15.14, 16],
              }}
              transition={{
                duration: 2.8,
                times: [0, 0.22, 0.62, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-none absolute w-[18%] min-w-[72px] max-w-[180px]"
              style={{ willChange: 'transform' }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
