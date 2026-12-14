import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;
const HERO_START_DELAY = 3.65; // Starts smoothly as loader backdrop dissolves and logo flies up

interface HeroFrame42Props {
  scrollYProgress?: MotionValue<number>;
}

export function HeroFrame42({ scrollYProgress }: HeroFrame42Props) {
  const [scale, setScale] = useState(1);
  const fallbackScroll = useMotionValue(0);
  const progress = scrollYProgress ?? fallbackScroll;

  // Staggered sequential scroll-out exit animations (0.01..0.20)
  const heroVisibility = useTransform(progress, (v) =>
    v >= 0.22 ? 'hidden' : 'visible'
  );

  // 1. "склоны" exits first (return 'none' at rest so GPU doesn't allocate permanent filter surfaces)
  const sklonyExitX = useTransform(progress, [0.01, 0.08], [0, -260]);
  const sklonyExitOpacity = useTransform(progress, [0.01, 0.08], [1, 0]);
  const sklonyExitBlur = useTransform(progress, (v) => {
    if (v <= 0.01) return 'none';
    const t = Math.min(1, (v - 0.01) / 0.07);
    return `blur(${(t * 20).toFixed(1)}px)`;
  });

  // 2. "без лишней" exits second
  const bezLishneyExitX = useTransform(progress, [0.05, 0.12], [0, 260]);
  const bezLishneyExitOpacity = useTransform(progress, [0.05, 0.12], [1, 0]);
  const bezLishneyExitBlur = useTransform(progress, (v) => {
    if (v <= 0.05) return 'none';
    const t = Math.min(1, (v - 0.05) / 0.07);
    return `blur(${(t * 20).toFixed(1)}px)`;
  });

  // 3. "волокиты" exits third
  const volokityExitY = useTransform(progress, [0.09, 0.16], [0, 200]);
  const volokityExitOpacity = useTransform(progress, [0.09, 0.16], [1, 0]);
  const volokityExitBlur = useTransform(progress, (v) => {
    if (v <= 0.09) return 'none';
    const t = Math.min(1, (v - 0.09) / 0.07);
    return `blur(${(t * 20).toFixed(1)}px)`;
  });

  // 4. Snowboarder + blue lines exit last
  const personExitScale = useTransform(progress, [0.12, 0.2], [1, 1.5]);
  const personExitOpacity = useTransform(progress, [0.12, 0.2], [1, 0]);
  const personExitBlur = useTransform(progress, (v) => {
    if (v <= 0.12) return 'none';
    const t = Math.min(1, (v - 0.12) / 0.08);
    return `blur(${(t * 24).toFixed(1)}px)`;
  });

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothX = useSpring(rawMouseX, { stiffness: 75, damping: 28, mass: 0.8 });
  const smoothY = useSpring(rawMouseY, { stiffness: 75, damping: 28, mass: 0.8 });

  // Different parallax depths for each layer (texture stays static)
  const sklonyX = useTransform(smoothX, [-1, 1], [-26, 26]);
  const sklonyY = useTransform(smoothY, [-1, 1], [-18, 18]);

  const bezLishneyX = useTransform(smoothX, [-1, 1], [-40, 40]);
  const bezLishneyY = useTransform(smoothY, [-1, 1], [-26, 26]);

  const volokityX = useTransform(smoothX, [-1, 1], [-56, 56]);
  const volokityY = useTransform(smoothY, [-1, 1], [-34, 34]);

  const personX = useTransform(smoothX, [-1, 1], [-125, 125]);
  const personY = useTransform(smoothY, [-1, 1], [-76, 76]);

  const linesX = useTransform(smoothX, [-1, 1], [-145, 145]);
  const linesY = useTransform(smoothY, [-1, 1], [-88, 88]);

  useEffect(() => {
    const updateScale = () => {
      const sx = window.innerWidth / BASE_WIDTH;
      const sy = window.innerHeight / BASE_HEIGHT;
      setScale(Math.min(1, sx, sy));
    };

    let pointerX = 0;
    let pointerY = 0;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tick = (time: number) => {
      // Skip parallax work when Block 1 is completely scrolled out of view
      if (progress.get() < 0.22) {
        const t = time * 0.001;
        // Subtle organic chaotic drift combined with mouse position
        const driftX =
          Math.sin(t * 0.65) * 0.14 + Math.cos(t * 1.17) * 0.08;
        const driftY =
          Math.cos(t * 0.53) * 0.14 + Math.sin(t * 0.97) * 0.08;

        rawMouseX.set(pointerX + driftX);
        rawMouseY.set(pointerY + driftY);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [rawMouseX, rawMouseY, progress]);

  return (
    <section
      className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-white"
      data-node-id="4:2"
      data-name="2"
    >
      {/* Exact 1920x1080 Figma canvas scaled proportionally */}
      <motion.div
        className="relative z-0 shrink-0"
        style={{
          width: `${BASE_WIDTH}px`,
          height: `${BASE_HEIGHT}px`,
          scale,
          transformOrigin: 'center center',
          visibility: heroVisibility,
        }}
      >
        {/* Layer 1: Texts (below texture) */}
        <div
          className="absolute inset-[0_-4px_0_4px]"
          data-name="Texts layer"
        >
          {/* без лишней (flies in from right with blur) */}
          <motion.div
            className="absolute left-[calc(50%+186.68px)] top-[calc(50%+6.41px)] h-[254.829px] w-[1385.365px] -translate-x-1/2 -translate-y-1/2"
            data-node-id="31:886"
            data-name="без лишней"
            style={{ x: bezLishneyX, y: bezLishneyY, willChange: 'transform' }}
          >
            <motion.div
              style={{
                x: bezLishneyExitX,
                opacity: bezLishneyExitOpacity,
                filter: bezLishneyExitBlur,
              }}
              className="h-full w-full"
            >
            <motion.div
              className="absolute inset-[-6.2%_-1.14%]"
              initial={{ x: 140, filter: 'blur(10px)', opacity: 0 }}
              animate={{ x: 0, filter: 'blur(0px)', opacity: 1 }}
              transition={{
                duration: 1.25,
                delay: HERO_START_DELAY + 0.4,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <img
                alt="без лишней"
                className="block size-full max-w-none"
                src="/images/hero-4-2/text-bez-lishney.png"
              />
            </motion.div>
            </motion.div>
          </motion.div>

          {/* склоны (flies in from left with blur) */}
          <motion.div
            className="absolute left-[calc(50%-415.76px)] top-[calc(50%-171.25px)] h-[199.495px] w-[922.476px] -translate-x-1/2 -translate-y-1/2"
            data-node-id="31:883"
            data-name="склоны"
            style={{ x: sklonyX, y: sklonyY, willChange: 'transform' }}
          >
            <motion.div
              style={{
                x: sklonyExitX,
                opacity: sklonyExitOpacity,
                filter: sklonyExitBlur,
              }}
              className="h-full w-full"
            >
            <motion.div
              className="absolute inset-[-7.92%_-1.71%]"
              initial={{ x: -140, filter: 'blur(10px)', opacity: 0 }}
              animate={{ x: 0, filter: 'blur(0px)', opacity: 1 }}
              transition={{
                duration: 1.25,
                delay: HERO_START_DELAY,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <img
                alt="склоны"
                className="block size-full max-w-none"
                src="/images/hero-4-2/text-sklony.png"
              />
            </motion.div>
            </motion.div>
          </motion.div>

          {/* волокиты (flies in from bottom with blur) */}
          <motion.div
            className="absolute left-[calc(50%+0.5px)] top-[calc(50%+268.5px)] h-[191px] w-[1757px] -translate-x-1/2 -translate-y-1/2"
            data-node-id="31:889"
            data-name="волокиты"
            style={{ x: volokityX, y: volokityY, willChange: 'transform' }}
          >
            <motion.div
              style={{
                y: volokityExitY,
                opacity: volokityExitOpacity,
                filter: volokityExitBlur,
              }}
              className="h-full w-full"
            >
            <motion.div
              className="absolute inset-[-8.27%_-0.9%]"
              initial={{ y: 110, filter: 'blur(10px)', opacity: 0 }}
              animate={{ y: 0, filter: 'blur(0px)', opacity: 1 }}
              transition={{
                duration: 1.25,
                delay: HERO_START_DELAY + 0.8,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <img
                alt="волокиты"
                className="block size-full max-w-none"
                src="/images/hero-4-2/text-volokity.png"
              />
            </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* Layer 2: Snowboarder & vectors (above texture) */}
        <motion.div
          className="absolute inset-[0_-4px_0_4px] z-20"
          data-node-id="31:866"
          data-name="3D space"
          style={{
            scale: personExitScale,
            opacity: personExitOpacity,
            filter: personExitBlur,
          }}
        >

          {/* magnific_lJu7NzJgv9 1 (Snowboarder photo with upscale-to-original + blur reveal + parallax) */}
          <motion.div
            className="absolute left-[calc(50%+0.5px)] top-[calc(50%+173px)] h-[1234px] w-[987px] -translate-x-1/2 -translate-y-1/2"
            data-node-id="32:896"
            data-name="magnific_lJu7NzJgv9 1"
            style={{ x: personX, y: personY, willChange: 'transform' }}
            initial={{ scale: 2.1, filter: 'blur(12px)', opacity: 0 }}
            animate={{ scale: 1, filter: 'blur(0px)', opacity: 1 }}
            transition={{
              duration: 1.6,
              delay: HERO_START_DELAY + 1.4,
              ease: [0.16, 1, 0.3, 1],
              opacity: { duration: 0.25, delay: HERO_START_DELAY + 1.4, ease: [0.16, 1, 0.3, 1] },
            }}
          >
            <img
              alt="Сноубордист в прыжке"
              className="pointer-events-none absolute inset-0 size-full max-w-none object-cover"
              src="/images/hero-4-2/hero-person.png"
            />
          </motion.div>

          {/* Blue lines layer with independent foreground parallax + 2-frame boiling line alternation */}
          <motion.div
            className="pointer-events-none absolute inset-0"
            style={{ x: linesX, y: linesY, willChange: 'transform' }}
          >
          {/* Frame 1 lines — GPU-only CSS alternation starting after draw finishes */}
          <div
            style={{
              animation: `frame-toggle-a 0.4s steps(1, end) ${HERO_START_DELAY + 4.1}s infinite`,
              willChange: 'opacity',
            }}
          >
          {/* Vector 1 */}
          <motion.div
            className="absolute left-[1043.27px] top-[249.51px] h-[141.455px] w-[190.256px]"
            data-node-id="32:956"
            initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }}
            animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
            transition={{
              duration: 0.9,
              delay: HERO_START_DELAY + 2.5,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <div className="absolute inset-[-2.43%_-0.7%_0_0]">
              <img
                alt=""
                className="block size-full max-w-none"
                src="/images/hero-4-2/vector-1.svg"
              />
            </div>
          </motion.div>

          {/* Vector 2 */}
          <motion.div
            className="absolute left-[832.59px] top-[791.9px] h-[157.737px] w-[114.608px]"
            data-node-id="32:957"
            initial={{ clipPath: 'inset(100% 0 0 0)', opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0 0 0)', opacity: 1 }}
            transition={{
              duration: 0.85,
              delay: HERO_START_DELAY + 2.65,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <div className="absolute inset-[-0.29%_-0.12%_-1.57%_-2.45%]">
              <img
                alt=""
                className="block size-full max-w-none"
                src="/images/hero-4-2/vector-2.svg"
              />
            </div>
          </motion.div>

          {/* Vector 3 */}
          <motion.div
            className="absolute left-[761.45px] top-[420.68px] h-[116.069px] w-[101.35px]"
            data-node-id="32:960"
            initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }}
            animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
            transition={{
              duration: 0.8,
              delay: HERO_START_DELAY + 2.8,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <div className="absolute inset-[0_-0.42%_-0.56%_0]">
              <img
                alt=""
                className="block size-full max-w-none"
                src="/images/hero-4-2/vector-3.svg"
              />
            </div>
          </motion.div>

          {/* Vector 4 */}
          <motion.div
            className="absolute left-[900.78px] top-[515.86px] h-[98.698px] w-[15.116px]"
            data-node-id="32:961"
            initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }}
            animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
            transition={{
              duration: 0.75,
              delay: HERO_START_DELAY + 2.92,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <div className="absolute inset-[0_-1.23%_0_-6.59%]">
              <img
                alt=""
                className="block size-full max-w-none"
                src="/images/hero-4-2/vector-4.svg"
              />
            </div>
          </motion.div>

          {/* Vector 5 */}
          <motion.div
            className="absolute left-[902.56px] top-[669.25px] h-[69.8px] w-[14.671px]"
            data-node-id="32:962"
            initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }}
            animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
            transition={{
              duration: 0.75,
              delay: HERO_START_DELAY + 3.04,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <div className="absolute inset-[0_-0.16%_0_-3.59%]">
              <img
                alt=""
                className="block size-full max-w-none"
                src="/images/hero-4-2/vector-5.svg"
              />
            </div>
          </motion.div>

          {/* Vector 6 */}
          <motion.div
            className="absolute left-[985.25px] top-[352.26px] h-[166.274px] w-[202.286px]"
            data-node-id="32:963"
            initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }}
            animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
            transition={{
              duration: 0.9,
              delay: HERO_START_DELAY + 3.16,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <div className="absolute inset-[0_0_-0.12%_0]">
              <img
                alt=""
                className="block size-full max-w-none"
                src="/images/hero-4-2/vector-6.svg"
              />
            </div>
          </motion.div>
          </div>

          {/* Frame 2 lines (from Figma 82:106) — GPU-only CSS alternation */}
          <div
            className="opacity-0"
            style={{
              animation: `frame-toggle-b 0.4s steps(1, end) ${HERO_START_DELAY + 4.1}s infinite`,
              willChange: 'opacity',
            }}
          >
            <div
              className="absolute left-[950.85px] top-[354.36px] h-[206.742px] w-[242.558px]"
              data-node-id="82:172"
            >
              <div className="absolute inset-[-0.78%_-0.96%_0_-0.83%]">
                <img
                  alt=""
                  className="block size-full max-w-none"
                  src="/images/hero-4-2/vector-b-1.svg"
                />
              </div>
            </div>
            <div
              className="absolute left-[1038.3px] top-[256.4px] h-[128.074px] w-[189.698px]"
              data-node-id="82:177"
            >
              <div className="absolute inset-[-1.91%_-0.56%_0_0]">
                <img
                  alt=""
                  className="block size-full max-w-none"
                  src="/images/hero-4-2/vector-b-2.svg"
                />
              </div>
            </div>
            <div
              className="absolute left-[743.95px] top-[400.68px] h-[106.667px] w-[96.354px]"
              data-node-id="82:181"
            >
              <img
                alt=""
                className="absolute inset-0 block size-full max-w-none"
                src="/images/hero-4-2/vector-b-3.svg"
              />
            </div>
            <div
              className="absolute left-[816.63px] top-[533.22px] h-[43.022px] w-[46.564px]"
              data-node-id="82:182"
            >
              <div className="absolute inset-[0_-3.82%_0_-0.31%]">
                <img
                  alt=""
                  className="block size-full max-w-none"
                  src="/images/hero-4-2/vector-b-4.svg"
                />
              </div>
            </div>
            <div
              className="absolute left-[887px] top-[667.12px] h-[104.633px] w-[37.48px]"
              data-node-id="82:185"
            >
              <div className="absolute inset-[0_0_0_-2.77%]">
                <img
                  alt=""
                  className="block size-full max-w-none"
                  src="/images/hero-4-2/vector-b-5.svg"
                />
              </div>
            </div>
            <div
              className="absolute left-[823.91px] top-[824.23px] h-[127.161px] w-[140.551px]"
              data-node-id="82:188"
            >
              <div className="absolute inset-[0_0_-2.09%_-1.68%]">
                <img
                  alt=""
                  className="block size-full max-w-none"
                  src="/images/hero-4-2/vector-b-6.svg"
                />
              </div>
            </div>
          </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
