import { memo, useEffect, useId, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

import { TRANSLATIONS, type Lang } from '../i18n/translations';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

interface Block3Frame8168Props {
  scrollYProgress: MotionValue<number>;
  lang?: Lang;
}

interface DrawnRibbonProps {
  d: string;
  viewBox: string;
  width: number;
  height: number;
  className: string;
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
  exitStart?: number;
  exitEnd?: number;
  reverse?: boolean;
  nodeId: string;
}

function buildMarkerZigzag(w: number, h: number, reverse = false) {
  // Wide diagonal marker strokes that completely fill the clipped ribbon interior
  const steps = 6;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = reverse ? w * (1 - t) : w * t;
    const y = i % 2 === 0 ? -h * 0.15 : h * 1.15;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function DrawnRibbon({
  d,
  viewBox,
  width,
  height,
  className,
  scrollYProgress,
  start,
  end,
  exitStart = 2,
  exitEnd = 2.1,
  reverse = false,
  nodeId,
}: DrawnRibbonProps) {
  const clipId = useId();

  // Normalized 0..1 progress: draws in during [start..end], un-draws in reverse during [exitStart..exitEnd]
  const progress = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - start) / (end - start)));
    const exit =
      v <= exitStart
        ? 1
        : Math.max(0, 1 - (v - exitStart) / (exitEnd - exitStart));
    return enter * exit;
  });

  // Hide entire ribbon when progress === 0 (before enter or after reverse-draw completes)
  const ribbonOpacity = useTransform(progress, (p) => (p <= 0.001 ? 0 : 1));
  // Disable heavy clipped zigzag stroke when hidden or when solid fill is locked at 100%
  const markerDisplay = useTransform(progress, (p) =>
    p <= 0.25 || p >= 0.995 ? 'none' : 'inline'
  );
  const outlineDisplay = useTransform(progress, (p) =>
    p <= 0.001 || p >= 0.995 ? 'none' : 'inline'
  );

  // Phase 1: exact comic ink outline draws around the ribbon shape (0..0.45)
  const outlineLength = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, p / 0.45))
  );

  // Phase 2: broad marker stroke fills the exact clipped shape (0.25..1.0)
  const fillLength = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, (p - 0.25) / 0.75))
  );

  // Seamless solid lock-in at the very end (0.85..1.0)
  const solidOpacity = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, (p - 0.85) / 0.15))
  );

  const markerPath = buildMarkerZigzag(width, height, reverse);
  const strokeWidth = Math.max(width / 3.4, height * 0.95);

  return (
    <motion.div
      className={className}
      style={{ opacity: ribbonOpacity, willChange: 'transform' }}
      data-node-id={nodeId}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="none"
        className="block size-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={d} />
          </clipPath>
        </defs>

        {/* Marker fill strictly clipped to the exact Figma ribbon shape (disabled once solid fill locks in) */}
        <g clipPath={`url(#${clipId})`}>
          <motion.path
            d={markerPath}
            stroke="#007DE4"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength: fillLength, display: markerDisplay }}
          />
        </g>

        {/* Solid unclipped polygon takes over seamlessly at end (10x faster during pan & parallax) */}
        <motion.path d={d} fill="#007DE4" style={{ opacity: solidOpacity }} />

        {/* Crisp hand-drawn outline tracing the exact Figma ribbon contour */}
        <motion.path
          d={d}
          fill="none"
          stroke="#007DE4"
          strokeWidth="4"
          strokeLinejoin="round"
          style={{ pathLength: outlineLength, display: outlineDisplay }}
        />
      </svg>
    </motion.div>
  );
}

interface DrawnTextProps {
  text: string;
  className: string;
  rotateClass: string;
  pClassName: string;
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
  exitStart?: number;
  exitEnd?: number;
  reverse?: boolean;
  nodeId: string;
}

function DrawnText({
  text,
  className,
  rotateClass,
  pClassName,
  scrollYProgress,
  start,
  end,
  exitStart = 2,
  exitEnd = 2.1,
  reverse = false,
  nodeId,
}: DrawnTextProps) {
  const duration = end - start;

  // Hide before enter or after reverse-wipe completes
  const visibility = useTransform(scrollYProgress, (v) =>
    v <= start || v >= exitEnd ? 'hidden' : 'visible'
  );

  // Clean diagonal wipe reveal & reverse un-wipe
  const fillClip = useTransform(scrollYProgress, (v) => {
    const enterT = Math.min(1, Math.max(0, (v - start) / duration));
    const exitT =
      v <= exitStart
        ? 1
        : Math.max(0, 1 - (v - exitStart) / (exitEnd - exitStart));
    const p = enterT * exitT * 118;
    if (!reverse) {
      const top = Math.min(100, p);
      const bot = Math.max(0, Math.min(100, p - 18));
      return `polygon(0% 0%, ${top.toFixed(1)}% 0%, ${bot.toFixed(1)}% 100%, 0% 100%)`;
    }
    const top = Math.max(0, 100 - p);
    const bot = Math.min(100, Math.max(0, 100 - (p - 18)));
    return `polygon(${top.toFixed(1)}% 0%, 100% 0%, 100% 100%, ${bot.toFixed(1)}% 100%)`;
  });

  return (
    <motion.div
      className={className}
      style={{ visibility }}
      data-node-id={nodeId}
    >
      <div className={`flex-none ${rotateClass}`}>
        <motion.p
          className={`${pClassName} text-white`}
          style={{
            clipPath: fillClip,
            willChange: 'transform',
          }}
        >
          {text}
        </motion.p>
      </div>
    </motion.div>
  );
}

export const Block3Frame8168 = memo(function Block3Frame8168({
  scrollYProgress,
  lang = 'RU',
}: Block3Frame8168Props) {
  const t = TRANSLATIONS[lang].block3;
  const [scale, setScale] = useState(1);

  // Smooth mouse parallax for ribbons + texts (active only when Block 3 is visible)
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothX = useSpring(rawMouseX, { stiffness: 65, damping: 26, mass: 0.9 });
  const smoothY = useSpring(rawMouseY, { stiffness: 65, damping: 26, mass: 0.9 });

  const g1ParallaxX = useTransform(smoothX, [-1, 1], [-36, 36]);
  const g1ParallaxY = useTransform(smoothY, [-1, 1], [-20, 20]);
  const g1RotY = useTransform(smoothX, [-1, 1], [-6.5, 6.5]);
  const g1RotX = useTransform(smoothY, [-1, 1], [5.5, -5.5]);

  const g2ParallaxX = useTransform(smoothX, [-1, 1], [38, -38]);
  const g2ParallaxY = useTransform(smoothY, [-1, 1], [-28, 28]);
  const g2RotY = useTransform(smoothX, [-1, 1], [-9, 9]);
  const g2RotX = useTransform(smoothY, [-1, 1], [7.5, -7.5]);

  const g3ParallaxX = useTransform(smoothX, [-1, 1], [-48, 48]);
  const g3ParallaxY = useTransform(smoothY, [-1, 1], [24, -24]);
  const g3RotY = useTransform(smoothX, [-1, 1], [-8, 8]);
  const g3RotX = useTransform(smoothY, [-1, 1], [6.5, -6.5]);

  useEffect(() => {
    const updateScale = () => {
      const sx = window.innerWidth / BASE_WIDTH;
      const sy = window.innerHeight / BASE_HEIGHT;
      setScale(Math.min(1, sx, sy));
    };
    const handleMouseMove = (e: MouseEvent) => {
      const v = scrollYProgress.get();
      if (v < 0.55 || v >= 0.96) return;
      rawMouseX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawMouseY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [rawMouseX, rawMouseY, scrollYProgress]);

  const blockDisplay = useTransform(scrollYProgress, (v) =>
    v < 0.55 || v >= 0.96 ? 'none' : 'flex'
  );

  // Unified camera pan 1 -> 2 (Figma 93:211 -> 94:234: dx = -501px, dy = -171px)
  const pan12 = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.655) / 0.04));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  });

  // Unified camera pan 2 -> 3 (Figma 94:234 -> 95:250: dx = +400px, dy = -324px)
  const pan23 = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.76) / 0.035));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  });

  const ribbon1PanX = useTransform([pan12, pan23], ([a, b]: number[]) => -501 * a + 400 * b);
  const ribbon1PanY = useTransform([pan12, pan23], ([a, b]: number[]) => -171 * a - 324 * b);
  const ribbon2PanX = useTransform(pan23, (b) => 400 * b);
  const ribbon2PanY = useTransform(pan23, (b) => -324 * b);

  // Step 1, 2, 3 accent stroke drawing & reverse un-drawing animations (2-scroll hold 0.845..0.90)
  const accent3Clip = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - 0.62) / 0.028));
    const exit = v <= 0.932 ? 1 : Math.max(0, 1 - (v - 0.932) / 0.012);
    return `inset(0 ${((1 - enter * exit) * 100).toFixed(2)}% 0 0)`;
  });
  const accent2Clip = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - 0.725) / 0.028));
    const exit = v <= 0.916 ? 1 : Math.max(0, 1 - (v - 0.916) / 0.012);
    return `inset(0 0 0 ${((1 - enter * exit) * 100).toFixed(2)}%)`;
  });
  const accent1Clip = useTransform(scrollYProgress, (v) => {
    const enter = Math.min(1, Math.max(0, (v - 0.82) / 0.025));
    const exit = v <= 0.9 ? 1 : Math.max(0, 1 - (v - 0.9) / 0.012);
    return `inset(0 ${((1 - enter * exit) * 100).toFixed(2)}% 0 0)`;
  });

  return (
    <motion.section
      className="pointer-events-none absolute inset-0 z-30 items-center justify-center overflow-hidden"
      style={{ display: blockDisplay }}
      data-node-id="94:234"
      data-name="Block3-Zoomed"
    >
      <div
        className="relative shrink-0"
        style={{
          width: `${BASE_WIDTH}px`,
          height: `${BASE_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          perspective: '1400px',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Group 1 (Figma 93:211 -> pans -501px, -171px into Figma 94:236) + mouse parallax */}
        <motion.div
          className="absolute inset-0"
          style={{
            x: ribbon1PanX,
            y: ribbon1PanY,
            transformStyle: 'preserve-3d',
            willChange: 'transform',
          }}
        >
          <motion.div
            className="absolute inset-0"
            style={{
              x: g1ParallaxX,
              y: g1ParallaxY,
              rotateX: g1RotX,
              rotateY: g1RotY,
              transformOrigin: 'center center',
              willChange: 'transform',
            }}
          >
          {/* Enlarged Ribbon 1 (Figma 93:213 / 94:237) */}
          <DrawnRibbon
            d="M1246.5 381.084L1221.21 0.565592L489.5 97.2486L474 119.566L318.5 139.066L252.5 128.564L0.5 161.861V395.566L1246.5 381.084Z"
            viewBox="0 0 1247.03 396.071"
            width={1247}
            height={396}
            className="absolute left-[200px] top-[44px] h-[649.563px] w-[2049px]"
            scrollYProgress={scrollYProgress}
            start={0.56}
            end={0.615}
            exitStart={0.932}
            exitEnd={0.954}
            nodeId="93:213"
          />

          {/* Enlarged Text 1: comic outline -> solid fill lettering draw */}
          <DrawnText
            text={t.ribbon1Title}
            className={
              lang === 'KG'
                ? 'absolute left-[calc(30%-320.09px)] top-[calc(50%-177px)] z-10 flex h-[120px] items-center justify-start'
                : 'absolute left-[calc(30%-320.09px)] top-[calc(50%-217.73px)] z-10 flex h-[153.162px] w-[437.093px] items-center justify-center'
            }
            rotateClass="rotate-[-3.52deg]"
            pClassName={
              lang === 'KG'
                ? 'relative whitespace-nowrap text-[68px] font-bold uppercase leading-[1.08]'
                : 'relative w-[430px] text-[65.405px] font-semibold uppercase leading-[1.08]'
            }
            scrollYProgress={scrollYProgress}
            start={0.6}
            end={0.63}
            exitStart={0.93}
            exitEnd={0.944}
            nodeId="93:218"
          />
          <DrawnText
            text={t.ribbon1Body}
            className={
              lang === 'KG'
                ? 'absolute left-[calc(30%-312.61px)] top-[calc(50%-64px)] z-10 flex h-[160.7px] w-[559.674px] items-center justify-center'
                : 'absolute left-[calc(30%-312.61px)] top-[calc(50%-49.61px)] z-10 flex h-[160.7px] w-[559.674px] items-center justify-center'
            }
            rotateClass="rotate-[-3.52deg]"
            pClassName="relative w-[552px] text-[65.405px] font-normal uppercase leading-[1.08]"
            scrollYProgress={scrollYProgress}
            start={0.615}
            end={0.645}
            exitStart={0.928}
            exitEnd={0.942}
            nodeId="93:217"
          />

          {/* Enlarged comic accent stroke above Ribbon 1 (Figma 93:225 / 94:240) */}
          <motion.div
            className="absolute left-[calc(40%+90px)] top-[170.09px] h-[72.393px] w-[233.859px]"
            style={{ clipPath: accent3Clip, willChange: 'clip-path' }}
            data-node-id="93:225"
          >
            <div className="absolute inset-[-0.56%_0_-0.4%_0]">
              <img
                alt=""
                className="block size-full max-w-none"
                src="/images/block-3/accent-3.svg"
              />
            </div>
          </motion.div>
          </motion.div>
        </motion.div>

        {/* Group 2 (Figma 94:244 -> pans +400px, -324px into Figma 95:256) + mouse parallax */}
        <motion.div
          className="absolute inset-0"
          style={{
            x: ribbon2PanX,
            y: ribbon2PanY,
            transformStyle: 'preserve-3d',
            willChange: 'transform',
          }}
        >
        <motion.div
          className="absolute inset-0"
          style={{
            x: g2ParallaxX,
            y: g2ParallaxY,
            rotateX: g2RotX,
            rotateY: g2RotY,
            transformOrigin: 'center center',
            willChange: 'transform',
          }}
        >
        <DrawnRibbon
          d="M1202.69 0.5068L1178.67 269.507L832.689 246.507L794.689 262.002L0.689057 204.86L67.6804 14.5311L714.189 6.54275L730.189 25.5068H848.689L873.689 4.57195L1202.69 0.5068Z"
          viewBox="0 0 1203.24 270.038"
          width={1203}
          height={270}
          className="absolute left-[109.95px] top-[533px] h-[392.321px] w-[1753.049px]"
          scrollYProgress={scrollYProgress}
          start={0.68}
          end={0.725}
          exitStart={0.916}
          exitEnd={0.938}
          reverse
          nodeId="94:245"
        />

        {/* Enlarged Text 2: comic outline -> solid fill lettering draw (right-to-left) */}
        <DrawnText
          text={t.ribbon2Title}
          className="absolute left-[calc(80%+271.8px)] top-[calc(50%+45.5px)] z-10 flex h-[135.58px] w-[633.434px] -translate-x-full items-center justify-center"
          rotateClass="rotate-[2.71deg]"
          pClassName={
            lang === 'KG'
              ? 'relative w-[629.132px] text-right text-[64px] font-bold uppercase leading-[1.08]'
              : 'relative w-[629.132px] text-right text-[54.556px] font-bold uppercase leading-[1.08]'
          }
          scrollYProgress={scrollYProgress}
          start={0.71}
          end={0.738}
          exitStart={0.914}
          exitEnd={0.928}
          reverse
          nodeId="94:246"
        />
        <DrawnText
          text={t.ribbon2Body}
          className={
            lang === 'KG'
              ? 'absolute left-[calc(80%+267.63px)] top-[calc(50%+191.34px)] z-10 flex h-[135.58px] w-[780px] -translate-x-full items-center justify-end'
              : 'absolute left-[calc(80%+267.63px)] top-[calc(50%+191.34px)] z-10 flex h-[135.58px] w-[633.434px] -translate-x-full items-center justify-center'
          }
          rotateClass="rotate-[2.71deg]"
          pClassName={
            lang === 'KG'
              ? 'relative w-[780px] whitespace-pre-line text-right text-[48px] font-normal uppercase leading-[1.1]'
              : 'relative w-[629.132px] text-right text-[54.556px] font-normal uppercase leading-[1.08]'
          }
          scrollYProgress={scrollYProgress}
          start={0.722}
          end={0.75}
          exitStart={0.912}
          exitEnd={0.926}
          reverse
          nodeId="94:247"
        />

        {/* Enlarged comic accent stroke below Ribbon 2 (Figma 94:248) */}
        <motion.div
          className="absolute left-[calc(60%+47.31px)] top-[902.33px] h-[25.67px] w-[305.914px]"
          style={{ clipPath: accent2Clip, willChange: 'clip-path' }}
          data-node-id="94:248"
        >
          <div className="absolute inset-[-14.1%_0_-12.36%_0]">
            <img
              alt=""
              className="block size-full max-w-none"
              src="/images/block-3/accent-2.svg"
            />
          </div>
        </motion.div>
        </motion.div>
        </motion.div>

        {/* Group 3 (Figma 95:250 / 93:231): Enlarged Ribbon 3 + text + accent with 3D mouse parallax */}
        <motion.div
          className="absolute inset-0"
          style={{
            x: g3ParallaxX,
            y: g3ParallaxY,
            rotateX: g3RotX,
            rotateY: g3RotY,
            transformOrigin: 'center center',
            willChange: 'transform',
          }}
        >
          <DrawnRibbon
            d="M9.49331 0.530801L1054.49 65.2655L1034.99 286.531H406.993V263.531H287.493L247.493 286.531H29.5073L0.507292 257.531L9.49331 0.530801Z"
            viewBox="0 0 1055.04 287.031"
            width={1055}
            height={287}
            className="absolute left-[154.11px] top-[524.59px] h-[435.417px] w-[1604.629px]"
            scrollYProgress={scrollYProgress}
            start={0.785}
            end={0.825}
            exitStart={0.9}
            exitEnd={0.922}
            nodeId="93:215"
          />

          {/* Enlarged Text 3: comic outline -> solid fill lettering draw */}
          <DrawnText
            text={t.ribbon3Title}
            className="absolute left-[calc(30%-367.1px)] top-[calc(50%+47.01px)] z-10 flex h-[70.163px] w-[644.328px] items-center justify-center"
            rotateClass="rotate-[2.78deg]"
            pClassName={
              lang === 'KG'
                ? 'relative w-[643.193px] text-[60px] font-bold uppercase leading-[1.08]'
                : 'relative w-[643.193px] text-[53.285px] font-semibold uppercase leading-[1.08]'
            }
            scrollYProgress={scrollYProgress}
            start={0.81}
            end={0.835}
            exitStart={0.898}
            exitEnd={0.912}
            nodeId="93:219"
          />
          <DrawnText
            text={t.ribbon3Body}
            className="absolute left-[calc(30%-377.81px)] top-[calc(50%+121.6px)] z-10 flex h-[261.937px] w-[653.644px] items-center justify-center"
            rotateClass="rotate-[2.78deg]"
            pClassName="relative w-[643.193px] text-[53.285px] font-normal uppercase leading-[1.08]"
            scrollYProgress={scrollYProgress}
            start={0.82}
            end={0.845}
            exitStart={0.896}
            exitEnd={0.91}
            nodeId="93:220"
          />

          {/* Enlarged comic accent stroke above Ribbon 3 (Figma 93:223) */}
          <motion.div
            className="absolute left-[140px] top-[498px] h-[100.371px] w-[343.31px]"
            style={{ clipPath: accent1Clip, willChange: 'clip-path' }}
            data-node-id="93:223"
          >
            <div className="absolute inset-[-3.75%_0_0_-0.78%]">
              <img
                alt=""
                className="block size-full max-w-none"
                src="/images/block-3/accent-1.svg"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
});
