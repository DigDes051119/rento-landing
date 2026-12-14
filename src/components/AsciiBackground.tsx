import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const GLYPHS = [' ', '·', '+', 'x', '8', '●'] as const;
const CELL_SIZE = 12;

function createGlyphSprites(size: number) {
  const colors = ['#7DB9F5', '#007DE4'] as const;
  const sprites: HTMLCanvasElement[][] = [];

  for (const color of colors) {
    const row: HTMLCanvasElement[] = [];
    for (const glyph of GLYPHS) {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      if (glyph !== ' ') {
        const gCtx = c.getContext('2d');
        if (gCtx) {
          gCtx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
          gCtx.textAlign = 'center';
          gCtx.textBaseline = 'middle';
          gCtx.fillStyle = color;
          gCtx.fillText(glyph, size / 2, size / 2);
        }
      }
      row.push(c);
    }
    sprites.push(row);
  }

  return sprites;
}

export function AsciiBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprites = createGlyphSprites(CELL_SIZE);
    let width = 0;
    let height = 0;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width;
      canvas.height = height;
    };

    resize();
    window.addEventListener('resize', resize);

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      const t = time * 0.0011;
      const cols = Math.ceil(width / CELL_SIZE);
      const rows = Math.ceil(height / CELL_SIZE);

      const cx = 0.5 + Math.sin(t * 0.35) * 0.08;
      const cy = 0.5 + Math.cos(t * 0.28) * 0.06;

      for (let row = 0; row < rows; row++) {
        const ny = row / Math.max(1, rows);
        const py = row * CELL_SIZE;

        for (let col = 0; col < cols; col++) {
          const nx = col / Math.max(1, cols);

          const dx = (nx - cx) * 1.35;
          const dy = ny - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const wave =
            Math.sin(nx * 6 - t * 1.2) * 0.25 +
            Math.cos(ny * 5 + t * 0.9) * 0.25 +
            Math.sin((nx + ny) * 7 - t) * 0.15;

          const intensity = Math.max(0, 1 - dist * 1.25 + wave * 0.45);
          if (intensity <= 0.1) continue;

          const glyphIndex = Math.min(
            GLYPHS.length - 1,
            Math.floor(intensity * GLYPHS.length)
          );
          if (glyphIndex === 0) continue;

          const colorIndex = intensity > 0.55 ? 1 : 0;
          ctx.drawImage(sprites[colorIndex][glyphIndex], col * CELL_SIZE, py);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      {/* GPU-accelerated color-shifting gradient underneath the ASCII effect */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          aria-hidden="true"
          animate={{
            x: ['-8%', '8%', '-4%', '-8%'],
            y: ['-6%', '6%', '4%', '-6%'],
            scale: [1, 1.12, 1.04, 1],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          style={{ willChange: 'transform' }}
          className="absolute -inset-1/4 rounded-full bg-[radial-gradient(circle_at_center,rgba(0,125,228,0.22)_0%,rgba(230,242,253,0.85)_45%,rgba(255,255,255,0)_75%)]"
        />
      </div>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </>
  );
}
