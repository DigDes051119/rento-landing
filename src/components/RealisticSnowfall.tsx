import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Snowfall from 'react-snowfall';

interface RealisticSnowfallProps {
  enabled: boolean;
}

/**
 * Generates high-resolution (128x128) volumetric, wispy white snow-fluff sprites
 * (soft cloud tufts, fibrous edges, and out-of-focus bokeh fluff) so flakes look airy
 * and three-dimensional rather than flat discs.
 */
function createSnowSprites(): {
  midFluff: HTMLImageElement[];
  bokehFluff: HTMLImageElement[];
} {
  if (typeof document === 'undefined') {
    return { midFluff: [], bokehFluff: [] };
  }

  const makeSprite = (
    size: number,
    draw: (ctx: CanvasRenderingContext2D, s: number) => void
  ) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) draw(ctx, size);
    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
  };

  // Helper to paint an airy radial puff
  const paintPuff = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    alpha: number
  ) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    g.addColorStop(0.38, `rgba(252, 254, 255, ${alpha * 0.72})`);
    g.addColorStop(0.72, `rgba(235, 246, 255, ${alpha * 0.28})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  // 1. Wispy multi-tuft fluffy snow puff (cluster of soft puffs + subtle underside depth)
  const tuftA = makeSprite(128, (ctx, s) => {
    const c = s / 2;
    ctx.save();
    // Very gentle cool ambient shadow underneath for 3D volume on white backgrounds
    const shadow = ctx.createRadialGradient(c, c + 6, 4, c, c + 6, 44);
    shadow.addColorStop(0, 'rgba(130, 170, 210, 0.22)');
    shadow.addColorStop(0.6, 'rgba(150, 185, 220, 0.1)');
    shadow.addColorStop(1, 'rgba(150, 185, 220, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(c, c + 6, 44, 0, Math.PI * 2);
    ctx.fill();

    // Overlapping soft cotton-like puffs
    const lobes: [number, number, number, number][] = [
      [0, 0, 32, 0.92],
      [-14, -10, 24, 0.75],
      [15, -8, 25, 0.72],
      [-12, 13, 23, 0.68],
      [14, 12, 22, 0.65],
      [2, -18, 20, 0.65],
      [-20, 2, 18, 0.55],
      [20, 3, 18, 0.55],
    ];
    for (const [dx, dy, r, a] of lobes) {
      paintPuff(ctx, c + dx, c + dy, r, a);
    }
    ctx.restore();
  });

  // 2. Asymmetrical airy snow wisp
  const tuftB = makeSprite(128, (ctx, s) => {
    const c = s / 2;
    ctx.save();
    const shadow = ctx.createRadialGradient(c - 2, c + 5, 4, c - 2, c + 5, 42);
    shadow.addColorStop(0, 'rgba(130, 170, 210, 0.2)');
    shadow.addColorStop(1, 'rgba(150, 185, 220, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(c - 2, c + 5, 42, 0, Math.PI * 2);
    ctx.fill();

    const lobes: [number, number, number, number][] = [
      [-4, 0, 28, 0.9],
      [14, -12, 22, 0.74],
      [-16, -11, 20, 0.68],
      [12, 14, 24, 0.7],
      [-14, 15, 19, 0.62],
      [0, 2, 26, 0.88],
    ];
    for (const [dx, dy, r, a] of lobes) {
      paintPuff(ctx, c + dx, c + dy, r, a);
    }
    ctx.restore();
  });

  // 3. Soft out-of-focus foreground bokeh fluff
  const bokeh = makeSprite(128, (ctx, s) => {
    const c = s / 2;
    ctx.save();
    const shadow = ctx.createRadialGradient(c, c + 4, 6, c, c + 4, 52);
    shadow.addColorStop(0, 'rgba(135, 175, 215, 0.16)');
    shadow.addColorStop(1, 'rgba(135, 175, 215, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(c, c + 4, 52, 0, Math.PI * 2);
    ctx.fill();

    paintPuff(ctx, c, c, 46, 0.78);
    paintPuff(ctx, c - 10, c - 8, 30, 0.55);
    paintPuff(ctx, c + 12, c + 6, 28, 0.5);
    ctx.restore();
  });

  return { midFluff: [tuftA, tuftB], bokehFluff: [bokeh] };
}

export function RealisticSnowfall({ enabled }: RealisticSnowfallProps) {
  const { midFluff, bokehFluff } = useMemo(() => createSnowSprites(), []);

  return (
    <AnimatePresence>
      {enabled && (
        <motion.div
          key="realistic-snowfall"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: 'easeInOut' }}
          className="pointer-events-none fixed inset-0 z-[55] overflow-hidden"
          aria-hidden="true"
        >
          {/* Distant small airy white fluff */}
          <Snowfall
            snowflakeCount={65}
            images={midFluff}
            radius={[8, 15]}
            speed={[0.45, 1.2]}
            wind={[-0.35, 0.9]}
            rotationSpeed={[-0.3, 0.3]}
            style={{
              position: 'fixed',
              width: '100vw',
              height: '100vh',
            }}
          />
          {/* Mid-ground volumetric fluffy snow tufts */}
          <Snowfall
            snowflakeCount={45}
            images={midFluff}
            radius={[16, 28]}
            speed={[0.8, 1.9]}
            wind={[-0.55, 1.4]}
            rotationSpeed={[-0.45, 0.45]}
            style={{
              position: 'fixed',
              width: '100vw',
              height: '100vh',
            }}
          />
          {/* Close-up dreamy out-of-focus foreground fluff */}
          <Snowfall
            snowflakeCount={18}
            images={bokehFluff}
            radius={[28, 44]}
            speed={[1.2, 2.5]}
            wind={[-0.7, 1.8]}
            rotationSpeed={[-0.25, 0.25]}
            style={{
              position: 'fixed',
              width: '100vw',
              height: '100vh',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
