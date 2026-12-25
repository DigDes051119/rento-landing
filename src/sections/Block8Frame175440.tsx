import { memo, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

import { TRANSLATIONS, type Lang } from '../i18n/translations';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

interface Block8Frame175440Props {
  /** Normalized 0..1 progress for Block 8 (Final CTA) */
  scrollYProgress: MotionValue<number>;
  /** Keeps Block 8 hidden while Block 7 is still finishing its reverse exit */
  suppressed?: boolean;
  /** Fires true while Block 8 is visible/animating so Block 7 waits before reappearing on scroll up */
  onVisibleChange?: (visible: boolean) => void;
  /** Incremented on direct header jumps so off-target autonomous state resets immediately */
  resetSignal?: number;
  lang?: Lang;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

type RevealDirection = 'ltr' | 'rtl' | 'ttb' | 'btt' | 'diag';

interface DrawnAccentProps {
  src: string;
  nodeId: string;
  className: string;
  insetClass: string;
  direction: RevealDirection;
  start: number;
  end: number;
  playProgress: MotionValue<number>;
}

function DrawnAccent({
  src,
  nodeId,
  className,
  insetClass,
  direction,
  start,
  end,
  playProgress,
}: DrawnAccentProps) {
  const progress = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - start) / (end - start))))
  );

  const clipPath = useTransform(progress, (p) => {
    const pct = (1 - p) * 100;
    const f = pct.toFixed(2);
    switch (direction) {
      case 'ltr':
        return `inset(-12% ${f}% -12% -12%)`;
      case 'rtl':
        return `inset(-12% -12% -12% ${f}%)`;
      case 'ttb':
        return `inset(-12% -12% ${f}% -12%)`;
      case 'btt':
        return `inset(${f}% -12% -12% -12%)`;
      case 'diag':
        return `inset(-12% ${f}% ${f}% -12%)`;
    }
  });

  const opacity = useTransform(progress, (p) => Math.min(1, p * 2.2));

  return (
    <motion.div
      className={className}
      style={{ clipPath, opacity }}
      data-node-id={nodeId}
    >
      <div className={`absolute ${insetClass}`}>
        <img alt="" className="block size-full max-w-none" src={src} />
      </div>
    </motion.div>
  );
}

export const Block8Frame175440 = memo(function Block8Frame175440({
  scrollYProgress,
  suppressed = false,
  onVisibleChange,
  resetSignal = 0,
  lang = 'RU',
}: Block8Frame175440Props) {
  const t = TRANSLATIONS[lang].block8;
  const [scale, setScale] = useState(1);
  const playProgress = useMotionValue(0);
  const prevResetRef = useRef(resetSignal);

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothX = useSpring(rawMouseX, { stiffness: 75, damping: 24, mass: 0.85 });
  const smoothY = useSpring(rawMouseY, { stiffness: 75, damping: 24, mass: 0.85 });

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setScale(Math.min(vw / BASE_WIDTH, vh / BASE_HEIGHT));
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (suppressed || playProgress.get() <= 0.002) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      rawMouseX.set(nx);
      rawMouseY.set(ny);
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [rawMouseX, rawMouseY, suppressed, playProgress]);

  useEffect(() => {
    const isDirectJump = prevResetRef.current !== resetSignal;
    prevResetRef.current = resetSignal;
    if (resetSignal && scrollYProgress.get() < 0.015) {
      playProgress.stop();
      playProgress.set(0);
      onVisibleChange?.(false);
    }
    if (suppressed) return;
    let entered = scrollYProgress.get() >= 0.02;
    let isVisible = playProgress.get() > 0.02;
    let activeAnim: ReturnType<typeof animate> | null = null;

    if (entered) {
      if (!isVisible) {
        isVisible = true;
        onVisibleChange?.(true);
      }
      if (playProgress.get() < 1) {
        if (isDirectJump && playProgress.get() < 0.05) {
          playProgress.set(0.05);
        }
        activeAnim = animate(playProgress, 1, {
          duration: isDirectJump ? 1.25 : 2.1,
          ease: isDirectJump ? [0.22, 1, 0.36, 1] : 'easeInOut',
        });
      }
    } else if (playProgress.get() > 0.02) {
      activeAnim = animate(playProgress, 0, {
        duration: 1.6,
        ease: 'easeInOut',
      });
    }

    const unsubPlay = playProgress.on('change', (pp) => {
      if (!entered && isVisible && pp <= 0.02) {
        isVisible = false;
        onVisibleChange?.(false);
      }
    });

    const unsub = scrollYProgress.on('change', (v) => {
      if (v >= 0.02 && !entered) {
        entered = true;
        if (!isVisible) {
          isVisible = true;
          onVisibleChange?.(true);
        }
        activeAnim?.stop();
        activeAnim = animate(playProgress, 1, {
          duration: 2.1,
          ease: 'easeInOut',
        });
      } else if (v < 0.015 && entered) {
        entered = false;
        activeAnim?.stop();
        activeAnim = animate(playProgress, 0, {
          duration: 1.6,
          ease: 'easeInOut',
        });
      }
    });

    return () => {
      activeAnim?.stop();
      unsubPlay();
      unsub();
    };
  }, [suppressed, playProgress, scrollYProgress, onVisibleChange, resetSignal]);

  const blockDisplay = useTransform(playProgress, (pp) =>
    suppressed || pp <= 0.002 ? 'none' : 'flex'
  );

  // Titles entrance (0.04..0.38)
  const leftTitleP = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.04) / 0.34)))
  );
  const leftTitleOpacity = useTransform(leftTitleP, (p) => p);
  const leftTitleX = useTransform(leftTitleP, (p) => (1 - p) * -70);

  const rightTitleP = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.1) / 0.34)))
  );
  const rightTitleOpacity = useTransform(rightTitleP, (p) => p);
  const rightTitleX = useTransform(rightTitleP, (p) => (1 - p) * 70);

  // Ski poles entrance (0.18..0.52)
  const polesP = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.18) / 0.34)))
  );
  const polesOpacity = useTransform(polesP, (p) => p);
  const polesY = useTransform(polesP, (p) => (1 - p) * 90);
  const polesX = useTransform(polesP, (p) => (1 - p) * -40);

  // CTA button + snow cap rise up from behind bottom snow waves (0.24..0.64)
  const ctaP = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, (v - 0.24) / 0.4)))
  );
  const ctaOpacity = useTransform(ctaP, (p) => Math.min(1, p * 1.4));
  const ctaY = useTransform(ctaP, (p) => (1 - p) * 140);
  const ctaScale = useTransform(ctaP, (p) => 0.94 + p * 0.06);

  // Bottom snow drifts slide up slightly (0.0..0.32)
  const snowP = useTransform(playProgress, (v) =>
    easeOutCubic(Math.min(1, Math.max(0, v / 0.32)))
  );
  const snowY = useTransform(snowP, (p) => (1 - p) * 70);

  // Subtle independent mouse parallax
  const titleParallaxX = useTransform(smoothX, (mx) => mx * 10);
  const titleParallaxY = useTransform(smoothY, (my) => my * 8);
  const polesParallaxX = useTransform(smoothX, (mx) => mx * -14);
  const polesParallaxY = useTransform(smoothY, (my) => my * -10);
  const ctaParallaxX = useTransform(smoothX, (mx) => mx * 16);
  const ctaParallaxY = useTransform(smoothY, (my) => my * 12);

  return (
    <motion.section
      className="pointer-events-none fixed inset-0 z-[39] items-center justify-center overflow-hidden"
      style={{ display: blockDisplay }}
      data-node-id="175:440"
      data-name="212279576"
    >
      <div
        className="relative shrink-0 overflow-hidden"
        style={{
          width: `${BASE_WIDTH}px`,
          height: `${BASE_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* Back snow drift wave */}
        <motion.div
          className="pointer-events-none absolute inset-[79.63%_-10.83%_-1.76%_-8.75%]"
          style={{ y: snowY }}
          data-node-id="177:529"
        >
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none"
            src="/images/block-8/wave-bg-1.svg"
          />
        </motion.div>

        {/* Ski poles illustration */}
        <motion.div
          className="pointer-events-none absolute left-0 top-[481px] flex h-[617.782px] w-[655.991px] items-center justify-center"
          style={{
            opacity: polesOpacity,
            x: polesX,
            y: polesY,
          }}
          data-node-id="65:207"
        >
          <motion.div
            className="flex-none rotate-[38.8deg]"
            style={{ x: polesParallaxX, y: polesParallaxY }}
          >
            <div
              className="relative h-[328px] w-[578px]"
              data-name="magnific_3d-cartoon-gradient-skiing-equipment-set-1297398-3002_YMyl9H0WeC 2"
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <img
                  alt={t.polesAlt}
                  className="absolute left-[-141.13%] top-[-14.06%] h-[239.06%] w-[241.13%] max-w-none"
                  src="/images/block-8/ski-equipment.webp"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Main CTA Button: ЗАПИСАТЬСЯ ОНЛАЙН + Snow Cap */}
        <motion.div
          className="pointer-events-auto absolute left-0 top-0 h-full w-full"
          style={{
            opacity: ctaOpacity,
            y: ctaY,
            scale: ctaScale,
          }}
          data-node-id="175:447"
        >
          <motion.button
            type="button"
            onClick={() => {
              window.location.hash = 'book';
            }}
            whileHover={{ scale: 1.018, y: -4 }}
            whileTap={{ scale: 0.985, y: 2 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            style={{ x: ctaParallaxX, y: ctaParallaxY }}
            className="group absolute left-[491px] top-[529px] h-[525.24px] w-[1391.768px] cursor-pointer text-left focus:outline-none"
          >
            {/* Blue pill button body */}
            <div
              className="absolute left-0 top-[32.94px] flex h-[492.301px] w-[1391.768px] items-center justify-center"
              data-node-id="175:444"
              data-name="Кнопка · Записаться онлайн"
            >
              <div className="flex-none rotate-[-4.24deg]" data-node-id="175:445">
                <div
                  className="pointer-events-none relative h-[392.285px] w-[1366.491px] rounded-[500px] border-[7px] border-solid border-[#339df4] transition-[filter] duration-200 group-hover:brightness-105"
                  data-name="Синяя лицевая часть"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[500px]"
                    style={{
                      backgroundImage:
                        'linear-gradient(180deg, rgb(51, 157, 244) 0%, rgb(8, 121, 223) 32%, rgb(0, 113, 213) 59%, rgb(7, 88, 181) 100%)',
                    }}
                  />
                  <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_-9px_16px_0px_#0347926b,inset_0px_5px_10px_0px_#9addff80]" />
                </div>
              </div>

              <div
                className="absolute left-[353.94px] top-[198.86px] flex h-[95.33px] w-[683.46px] items-center justify-center"
                data-node-id="175:446"
              >
                <div className="flex-none rotate-[-4.24deg]">
                  <p
                    className="relative whitespace-nowrap text-[61.726px] font-semibold leading-normal not-italic text-white"
                    style={{
                      fontFamily: "'Inter Tight', 'Guidy', system-ui, sans-serif",
                    }}
                  >
                    {t.cta}
                  </p>
                </div>
              </div>
            </div>

            {/* Snow cap sitting on top of the button */}
            <div
              className="pointer-events-none absolute left-[50.12px] top-0 flex h-[224.851px] w-[1266.313px] items-center justify-center"
              data-node-id="177:366"
            >
              <div className="flex-none rotate-[-4.24deg]">
                <div
                  className="relative h-[132px] w-[1260px] drop-shadow-[0px_8px_6.5px_#104d913b]"
                  data-name="Снежная шапка"
                >
                  <div
                    className="absolute left-0 top-0 h-[132px] w-[1260px]"
                    data-node-id="177:533"
                  >
                    <div
                      className="absolute left-0 top-0 h-[132px] w-[1260px] overflow-clip"
                      data-node-id="177:934"
                    >
                      <div
                        className="absolute inset-[5.24%_0.24%_4.26%_0.22%]"
                        data-node-id="177:935"
                      >
                        <img
                          alt=""
                          className="absolute inset-0 block size-full max-w-none"
                          src="/images/block-8/snow-cap.svg"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.button>
        </motion.div>

        {/* Foreground layered snow waves */}
        <motion.div
          className="pointer-events-none absolute inset-[85.03%_-5.52%_-5.25%_-3.44%]"
          style={{ y: snowY }}
          data-node-id="178:454"
        >
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none"
            src="/images/block-8/wave-bg-2.svg"
          />
        </motion.div>
        <motion.div
          className="pointer-events-none absolute inset-[90.74%_-5.52%_-5.25%_-3.44%]"
          style={{ y: snowY }}
          data-node-id="177:530"
        >
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none"
            src="/images/block-8/wave-bg-3.svg"
          />
        </motion.div>
        <motion.div
          className="pointer-events-none absolute inset-[97.58%_-5.52%_-5.25%_-3.44%]"
          style={{ y: snowY }}
          data-node-id="177:531"
        >
          <img
            alt=""
            className="absolute inset-0 block size-full max-w-none"
            src="/images/block-8/wave-bg-4.svg"
          />
        </motion.div>

        {/* Left Heading: ГОТОВЫ ПОКОРЯТЬ СКЛОНЫ */}
        <motion.div
          className={
            lang === 'KG'
              ? 'pointer-events-none absolute left-[74px] top-[164px] flex h-[313.723px] items-center justify-start'
              : 'pointer-events-none absolute left-[74px] top-[164px] flex h-[313.723px] w-[741.894px] items-center justify-center'
          }
          style={{ opacity: leftTitleOpacity, x: leftTitleX }}
          data-node-id="178:451"
        >
          <motion.div
            className="flex-none rotate-[0.37deg]"
            style={{ x: titleParallaxX, y: titleParallaxY }}
          >
            <h2
              className={
                lang === 'KG'
                  ? 'm-0 whitespace-nowrap text-[91px] font-semibold uppercase leading-[0.9] tracking-tight text-[#434343]'
                  : 'm-0 text-[116.72px] font-semibold uppercase leading-[0.88] tracking-tight text-[#434343]'
              }
              style={{
                fontFamily: "'Inter Tight', 'Guidy', system-ui, sans-serif",
              }}
            >
              {t.headingLeft[0]}
              <br />
              {t.headingLeft[1]}
              <br />
              {t.headingLeft[2]}
            </h2>
          </motion.div>
        </motion.div>

        {/* Right Heading: БЕЗ ЛИШНИХ ЗАБОТ? */}
        <motion.div
          className="pointer-events-none absolute left-[1081.62px] top-[164px] flex h-[201.873px] w-[764.239px] items-center justify-center"
          style={{ opacity: rightTitleOpacity, x: rightTitleX }}
          data-node-id="178:452"
        >
          <motion.div
            className="flex-none rotate-[0.37deg]"
            style={{ x: titleParallaxX, y: titleParallaxY }}
          >
            <h2
              className={
                lang === 'KG'
                  ? 'm-0 whitespace-nowrap text-[91px] font-semibold uppercase leading-[0.963] tracking-tight text-[#007DE4]'
                  : 'm-0 text-[116.72px] font-semibold uppercase leading-[0.963] tracking-tight text-[#007DE4]'
              }
              style={{
                fontFamily: "'Inter Tight', 'Guidy', system-ui, sans-serif",
              }}
            >
              {t.headingRight[0]}
              <br />
              {t.headingRight[1]}
            </h2>
          </motion.div>
        </motion.div>

        {/* 7 Sketchy blue accent vectors with progressive draw-in */}
        <DrawnAccent
          src="/images/block-8/vector-145.svg"
          nodeId="181:488"
          className="pointer-events-none absolute left-[302.86px] top-[598.35px] h-[129.039px] w-[46.35px]"
          insetClass="inset-[0_-1.75%_0_-2.41%]"
          direction="ttb"
          start={0.42}
          end={0.62}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-8/vector-146.svg"
          nodeId="181:490"
          className="pointer-events-none absolute left-[132.45px] top-[648.91px] h-[49.662px] w-[57.808px]"
          insetClass="inset-[-6.78%_-3.31%_0_-0.8%]"
          direction="ltr"
          start={0.46}
          end={0.66}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-8/vector-147.svg"
          nodeId="181:491"
          className="pointer-events-none absolute left-[246.08px] top-[785.51px] h-[105.633px] w-[64.975px]"
          insetClass="inset-[-0.22%_-0.7%_-0.38%_-1.15%]"
          direction="btt"
          start={0.5}
          end={0.7}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-8/vector-148.svg"
          nodeId="181:493"
          className="pointer-events-none absolute left-[435.19px] top-[387.91px] h-[110.261px] w-[205.86px]"
          insetClass="inset-[0_-0.99%_-1.51%_0]"
          direction="ltr"
          start={0.38}
          end={0.64}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-8/vector-149.svg"
          nodeId="181:494"
          className="pointer-events-none absolute left-[calc(50%+98.29px)] top-[132.21px] h-[41.958px] w-[115.079px]"
          insetClass="inset-[-4.46%_-2.31%_-7.66%_-2.78%]"
          direction="ltr"
          start={0.44}
          end={0.68}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-8/vector-150.svg"
          nodeId="181:495"
          className="pointer-events-none absolute left-[calc(75%+389.12px)] top-[647.69px] h-[159.248px] w-[68.66px]"
          insetClass="inset-[-0.41%_-3.84%_-1.11%_-4.41%]"
          direction="ttb"
          start={0.56}
          end={0.8}
          playProgress={playProgress}
        />
        <DrawnAccent
          src="/images/block-8/vector-151.svg"
          nodeId="181:497"
          className="pointer-events-none absolute left-[calc(50%+92.44px)] top-[347.75px] h-[93.26px] w-[586.989px]"
          insetClass="inset-[-1.02%_0_-0.59%_0]"
          direction="ltr"
          start={0.48}
          end={0.76}
          playProgress={playProgress}
        />
      </div>
    </motion.section>
  );
});
