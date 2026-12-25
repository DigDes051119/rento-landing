import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface RealisticSnowfallProps {
  enabled: boolean;
}

interface PuffParticle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftBase: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  angle: number;
  spin: number;
  spriteIdx: number;
  alpha: number;
}

/**
 * Generates high-resolution (128x128) volumetric, wispy white snow-fluff offscreen canvases
 * directly (no PNG data-URL round-trip) so drawing is fast and three-dimensional.
 */
function createSnowCanvases(): HTMLCanvasElement[] {
  const makeCanvas = (
    size: number,
    draw: (ctx: CanvasRenderingContext2D, s: number) => void
  ) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) draw(ctx, size);
    return canvas;
  };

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

  // 0: Wispy multi-tuft fluffy snow puff
  const tuftA = makeCanvas(128, (ctx, s) => {
    const c = s / 2;
    const shadow = ctx.createRadialGradient(c, c + 6, 4, c, c + 6, 44);
    shadow.addColorStop(0, 'rgba(130, 170, 210, 0.22)');
    shadow.addColorStop(0.6, 'rgba(150, 185, 220, 0.1)');
    shadow.addColorStop(1, 'rgba(150, 185, 220, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(c, c + 6, 44, 0, Math.PI * 2);
    ctx.fill();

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
  });

  // 1: Asymmetrical airy snow wisp
  const tuftB = makeCanvas(128, (ctx, s) => {
    const c = s / 2;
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
  });

  // 2: Soft out-of-focus foreground bokeh fluff
  const bokeh = makeCanvas(128, (ctx, s) => {
    const c = s / 2;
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
  });

  return [tuftA, tuftB, bokeh];
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function SnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprites = createSnowCanvases();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: PuffParticle[] = [];
    const addLayer = (
      count: number,
      rRange: [number, number],
      speedRange: [number, number],
      windRange: [number, number],
      spinRange: [number, number],
      spriteIndices: number[],
      alphaRange: [number, number]
    ) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          x: rand(-60, width + 60),
          y: rand(-height * 0.1, height + 60),
          r: rand(rRange[0], rRange[1]),
          speedY: rand(speedRange[0], speedRange[1]) * 60,
          driftBase: rand(windRange[0], windRange[1]) * 26,
          driftAmp: rand(8, 22),
          driftFreq: rand(0.35, 0.85),
          phase: rand(0, Math.PI * 2),
          angle: rand(0, Math.PI * 2),
          spin: rand(spinRange[0], spinRange[1]) * 0.55,
          spriteIdx:
            spriteIndices[Math.floor(Math.random() * spriteIndices.length)],
          alpha: rand(alphaRange[0], alphaRange[1]),
        });
      }
    };

    // Single combined simulation of all 3 depth planes (distant, mid, foreground bokeh)
    const isMobile = width < 1024;
    const sizeScale = isMobile ? 0.55 : 1;
    addLayer(
      isMobile ? 45 : 65,
      [8 * sizeScale, 15 * sizeScale],
      [0.45, 1.2],
      [-0.35, 0.9],
      [-0.3, 0.3],
      [0, 1],
      [0.72, 0.92]
    );
    addLayer(
      isMobile ? 30 : 45,
      [16 * sizeScale, 28 * sizeScale],
      [0.8, 1.9],
      [-0.55, 1.4],
      [-0.45, 0.45],
      [0, 1],
      [0.84, 1]
    );
    const fgScale = isMobile ? 0.34 : 1;
    addLayer(
      isMobile ? 12 : 18,
      [28 * fgScale, 44 * fgScale],
      [1.2, 2.5],
      [-0.7, 1.8],
      [-0.25, 0.25],
      [2],
      [0.82, 0.98]
    );

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let paused = document.hidden;

    const tick = (now: number) => {
      if (paused) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY * dt;
        p.x +=
          (p.driftBase + Math.sin(elapsed * p.driftFreq + p.phase) * p.driftAmp) *
          dt;
        p.angle += p.spin * dt;

        const pad = p.r * 2 + 16;
        if (p.y > height + pad) {
          p.y = -pad;
          p.x = rand(-pad, width + pad);
        }
        if (p.x > width + pad) p.x = -pad;
        else if (p.x < -pad) p.x = width + pad;

        const size = p.r * 2;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.drawImage(sprites[p.spriteIdx], -p.r, -p.r, size, size);
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!paused) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="block h-full w-full"
      style={{ contain: 'strict' }}
    />
  );
}

export function RealisticSnowfall({ enabled }: RealisticSnowfallProps) {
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
          <SnowCanvas />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
