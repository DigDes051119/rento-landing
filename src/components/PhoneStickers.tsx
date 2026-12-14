import { motion } from 'framer-motion';

const STICKERS = [
  // Top stickers around the phone
  {
    src: '/images/stickers/helmet.jpg',
    alt: 'Шлем',
    className: 'left-[10%] top-[6%] w-28 sm:left-[20%] sm:w-36',
    rotate: -14,
    floatDelay: 0,
  },
  {
    src: '/images/stickers/goggles.png',
    alt: 'Маска',
    className: 'right-[10%] top-[8%] w-28 sm:right-[20%] sm:w-36',
    rotate: 12,
    floatDelay: 0.4,
  },
  {
    src: '/images/stickers/skis.png',
    alt: 'Лыжи',
    className: 'left-[4%] top-[24%] w-36 sm:left-[14%] sm:w-48',
    rotate: -8,
    floatDelay: 0.8,
  },
  // Bottom stickers around the phone
  {
    src: '/images/stickers/poles.png',
    alt: 'Палки',
    className: 'left-[8%] bottom-[8%] w-32 sm:left-[18%] sm:w-44',
    rotate: 10,
    floatDelay: 0.3,
  },
  {
    src: '/images/stickers/boots.jpg',
    alt: 'Ботинки',
    className: 'right-[8%] bottom-[7%] w-28 sm:right-[18%] sm:w-40',
    rotate: -10,
    floatDelay: 0.7,
  },
];

export function PhoneStickers() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {STICKERS.map((sticker) => (
        <motion.div
          key={sticker.src}
          className={`absolute ${sticker.className}`}
          style={{ rotate: sticker.rotate }}
          animate={{ y: [-6, 6, -6] }}
          transition={{
            duration: 3.6,
            delay: sticker.floatDelay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Sparkle / glitter glow behind each sticker */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: [0.92, 1.15, 0.92],
              opacity: [0.55, 0.95, 0.55],
              rotate: [0, 18, 0],
            }}
            transition={{
              duration: 2.6,
              delay: sticker.floatDelay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -inset-4 -z-10 rounded-full bg-[radial-gradient(circle,rgba(0,125,228,0.45)_0%,rgba(230,242,253,0.9)_45%,transparent_72%)] blur-xl"
          />

          {/* Animated star sparkles */}
          <motion.span
            aria-hidden="true"
            animate={{ scale: [0.4, 1.2, 0.4], opacity: [0.2, 1, 0.2] }}
            transition={{
              duration: 1.8,
              delay: sticker.floatDelay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -right-2 -top-2 -z-10 text-lg text-[#007DE4]"
          >
            ✦
          </motion.span>
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1.1, 0.4, 1.1], opacity: [0.9, 0.2, 0.9] }}
            transition={{
              duration: 2.1,
              delay: sticker.floatDelay + 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -bottom-2 -left-2 -z-10 text-sm text-[#007DE4]"
          >
            ✦
          </motion.span>

          <img
            src={sticker.src}
            alt={sticker.alt}
            className="relative z-10 h-auto w-full rounded-2xl object-contain drop-shadow-[0_12px_24px_rgba(0,125,228,0.22)]"
          />
        </motion.div>
      ))}
    </div>
  );
}
