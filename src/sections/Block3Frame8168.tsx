import { useEffect, useId, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

interface Block3Frame8168Props {
  scrollYProgress: MotionValue<number>;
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
  reverse = false,
  nodeId,
}: DrawnRibbonProps) {
  const clipId = useId();
  const mid = start + (end - start) * 0.45;
  const fillStart = start + (end - start) * 0.25;

  // Hide entire ribbon until its own turn begins (prevents round strokeLinecap dot peeking out early)
  const ribbonOpacity = useTransform(scrollYProgress, (v) =>
    v <= start ? 0 : 1
  );
  // Turn off the heavy 600px clipped zigzag stroke once the solid ribbon fill reaches 100% (v >= end)
  const markerDisplay = useTransform(scrollYProgress, (v) =>
    v <= fillStart || v >= end ? 'none' : 'inline'
  );
  const outlineDisplay = useTransform(scrollYProgress, (v) =>
    v >= end ? 'none' : 'inline'
  );

  // Phase 1: exact comic ink outline draws around the ribbon shape
  const outlineLength = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - start) / (mid - start)))
  );

  // Phase 2: broad marker stroke fills the exact clipped shape from one side to the other
  const fillLength = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - fillStart) / (end - fillStart)))
  );

  // Subtle solid lock-in at the very end to guarantee 100% seamless fill
  const solidOpacity = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - (end - 0.025)) / 0.025))
  );

  const markerPath = buildMarkerZigzag(width, height, reverse);
  const strokeWidth = Math.max(width / 3.4, height * 0.95);

  return (
    <motion.div
      className={className}
      style={{ opacity: ribbonOpacity }}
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
  reverse = false,
  nodeId,
}: DrawnTextProps) {
  const duration = end - start;

  // Hide before its turn begins
  const visibility = useTransform(scrollYProgress, (v) =>
    v <= start ? 'hidden' : 'visible'
  );

  // Clean diagonal wipe reveal for the white text
  const fillClip = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - start) / duration));
    const p = t * 118;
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
            willChange: 'clip-path',
          }}
        >
          {text}
        </motion.p>
      </div>
    </motion.div>
  );
}

export function Block3Frame8168({ scrollYProgress }: Block3Frame8168Props) {
  const [scale, setScale] = useState(1);

  // Smooth mouse parallax for ribbons + texts (active only when Block 3 is visible)
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothX = useSpring(rawMouseX, { stiffness: 65, damping: 26, mass: 0.9 });
  const smoothY = useSpring(rawMouseY, { stiffness: 65, damping: 26, mass: 0.9 });

  const g1ParallaxX = useTransform(smoothX, [-1, 1], [-24, 24]);
  const g1ParallaxY = useTransform(smoothY, [-1, 1], [-16, 16]);
  const g2ParallaxX = useTransform(smoothX, [-1, 1], [-34, 34]);
  const g2ParallaxY = useTransform(smoothY, [-1, 1], [-20, 20]);
  const g3ParallaxX = useTransform(smoothX, [-1, 1], [-44, 44]);
  const g3ParallaxY = useTransform(smoothY, [-1, 1], [-26, 26]);

  useEffect(() => {
    const updateScale = () => {
      const sx = window.innerWidth / BASE_WIDTH;
      const sy = window.innerHeight / BASE_HEIGHT;
      setScale(Math.min(1, sx, sy));
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (scrollYProgress.get() < 0.6) return;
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

  const blockVisibility = useTransform(scrollYProgress, (v) =>
    v < 0.56 ? 'hidden' : 'visible'
  );

  // Unified camera pan 1 -> 2 (Figma 93:211 -> 94:234: dx = -501px, dy = -171px)
  const pan12 = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.71) / 0.07));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  });

  // Unified camera pan 2 -> 3 (Figma 94:234 -> 95:250: dx = +400px, dy = -324px)
  const pan23 = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.85) / 0.06));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  });

  const ribbon1PanX = useTransform([pan12, pan23], ([a, b]: number[]) => -501 * a + 400 * b);
  const ribbon1PanY = useTransform([pan12, pan23], ([a, b]: number[]) => -171 * a - 324 * b);
  const ribbon2PanX = useTransform(pan23, (b) => 400 * b);
  const ribbon2PanY = useTransform(pan23, (b) => -324 * b);

  // Step 1, 2, 3 accent stroke drawing animations
  const accent3Clip = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.66) / 0.04));
    return `inset(0 ${((1 - t) * 100).toFixed(2)}% 0 0)`;
  });
  const accent2Clip = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.82) / 0.04));
    return `inset(0 0 0 ${((1 - t) * 100).toFixed(2)}%)`;
  });
  const accent1Clip = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.95) / 0.04));
    return `inset(0 ${((1 - t) * 100).toFixed(2)}% 0 0)`;
  });

  return (
    <motion.section
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
      style={{ visibility: blockVisibility }}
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
        }}
      >
        {/* Group 1 (Figma 93:211 -> pans -501px, -171px into Figma 94:236) + mouse parallax */}
        <motion.div
          className="absolute inset-0"
          style={{ x: ribbon1PanX, y: ribbon1PanY, willChange: 'transform' }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ x: g1ParallaxX, y: g1ParallaxY, willChange: 'transform' }}
          >
          {/* Enlarged Ribbon 1 (Figma 93:213 / 94:237) */}
          <DrawnRibbon
            d="M1246.5 381.084L1221.21 0.565592L489.5 97.2486L474 119.566L318.5 139.066L252.5 128.564L0.5 161.861V395.566L1246.5 381.084Z"
            viewBox="0 0 1247.03 396.071"
            width={1247}
            height={396}
            className="absolute left-[200px] top-[44px] h-[649.563px] w-[2049px]"
            scrollYProgress={scrollYProgress}
            start={0.58}
            end={0.66}
            nodeId="93:213"
          />

          {/* Enlarged Text 1: comic outline -> solid fill lettering draw */}
          <DrawnText
            text="Выдача за 2–3 минуты"
            className="absolute left-[calc(30%-320.09px)] top-[calc(50%-217.73px)] z-10 flex h-[153.162px] w-[437.093px] items-center justify-center"
            rotateClass="rotate-[-3.52deg]"
            pClassName="relative w-[430px] text-[65.405px] font-semibold uppercase leading-[1.08]"
            scrollYProgress={scrollYProgress}
            start={0.64}
            end={0.685}
            nodeId="93:218"
          />
          <DrawnText
            text="по цифровому QR-коду"
            className="absolute left-[calc(30%-312.61px)] top-[calc(50%-49.61px)] z-10 flex h-[160.7px] w-[559.674px] items-center justify-center"
            rotateClass="rotate-[-3.52deg]"
            pClassName="relative w-[552px] text-[65.405px] font-normal uppercase leading-[1.08]"
            scrollYProgress={scrollYProgress}
            start={0.66}
            end={0.705}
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
          style={{ x: ribbon2PanX, y: ribbon2PanY, willChange: 'transform' }}
        >
        <motion.div
          className="absolute inset-0"
          style={{ x: g2ParallaxX, y: g2ParallaxY, willChange: 'transform' }}
        >
        <DrawnRibbon
          d="M1202.69 0.5068L1178.67 269.507L832.689 246.507L794.689 262.002L0.689057 204.86L67.6804 14.5311L714.189 6.54275L730.189 25.5068H848.689L873.689 4.57195L1202.69 0.5068Z"
          viewBox="0 0 1203.24 270.038"
          width={1203}
          height={270}
          className="absolute left-[109.95px] top-[533px] h-[392.321px] w-[1753.049px]"
          scrollYProgress={scrollYProgress}
          start={0.75}
          end={0.82}
          reverse
          nodeId="94:245"
        />

        {/* Enlarged Text 2: comic outline -> solid fill lettering draw (right-to-left) */}
        <DrawnText
          text="Прозрачные условия залога"
          className="absolute left-[calc(80%+271.8px)] top-[calc(50%+45.5px)] z-10 flex h-[135.58px] w-[633.434px] -translate-x-full items-center justify-center"
          rotateClass="rotate-[2.71deg]"
          pClassName="relative w-[629.132px] text-right text-[54.556px] font-bold uppercase leading-[1.08]"
          scrollYProgress={scrollYProgress}
          start={0.8}
          end={0.835}
          reverse
          nodeId="94:246"
        />
        <DrawnText
          text="быстрый возврат при сдаче оборудования"
          className="absolute left-[calc(80%+267.63px)] top-[calc(50%+191.34px)] z-10 flex h-[135.58px] w-[633.434px] -translate-x-full items-center justify-center"
          rotateClass="rotate-[2.71deg]"
          pClassName="relative w-[629.132px] text-right text-[54.556px] font-normal uppercase leading-[1.08]"
          scrollYProgress={scrollYProgress}
          start={0.815}
          end={0.85}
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

        {/* Group 3 (Figma 95:250 / 93:231): Enlarged Ribbon 3 + text + accent with mouse parallax */}
        <motion.div
          className="absolute inset-0"
          style={{ x: g3ParallaxX, y: g3ParallaxY, willChange: 'transform' }}
        >
          <DrawnRibbon
            d="M9.49331 0.530801L1054.49 65.2655L1034.99 286.531H406.993V263.531H287.493L247.493 286.531H29.5073L0.507292 257.531L9.49331 0.530801Z"
            viewBox="0 0 1055.04 287.031"
            width={1055}
            height={287}
            className="absolute left-[154.11px] top-[524.59px] h-[435.417px] w-[1604.629px]"
            scrollYProgress={scrollYProgress}
            start={0.89}
            end={0.96}
            nodeId="93:215"
          />

          {/* Enlarged Text 3: comic outline -> solid fill lettering draw */}
          <DrawnText
            text="Работает офлайн"
            className="absolute left-[calc(30%-367.1px)] top-[calc(50%+47.01px)] z-10 flex h-[70.163px] w-[644.328px] items-center justify-center"
            rotateClass="rotate-[2.78deg]"
            pClassName="relative w-[643.193px] text-[53.285px] font-semibold uppercase leading-[1.08]"
            scrollYProgress={scrollYProgress}
            start={0.94}
            end={0.975}
            nodeId="93:219"
          />
          <DrawnText
            text="QR-код брони открывается на склоне даже без интернета"
            className="absolute left-[calc(30%-377.81px)] top-[calc(50%+121.6px)] z-10 flex h-[261.937px] w-[653.644px] items-center justify-center"
            rotateClass="rotate-[2.78deg]"
            pClassName="relative w-[643.193px] text-[53.285px] font-normal uppercase leading-[1.08]"
            scrollYProgress={scrollYProgress}
            start={0.955}
            end={0.995}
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
}
