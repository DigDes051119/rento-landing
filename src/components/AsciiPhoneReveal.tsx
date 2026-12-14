import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const GLYPHS = [' ', '·', '+', 'x', '8', '●'] as const;
const CELL_SIZE = 8;
const FRAME_INTERVAL = 1000 / 30;

export function AsciiPhoneReveal() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
    const timer = window.setTimeout(() => {
      setRevealed(true);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = '/images/phone-mockup.png';

    let rafId = 0;
    let isMounted = true;

    img.onload = () => {
      if (!isMounted) return;

      const width = 340;
      const height = Math.round((img.height / img.width) * width);
      canvas.width = width;
      canvas.height = height;

      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;

      offCtx.drawImage(img, 0, 0, width, height);
      const imageData = offCtx.getImageData(0, 0, width, height).data;

      let lastTime = 0;

      const render = (time: number) => {
        if (!isMounted) return;
        rafId = requestAnimationFrame(render);
        if (time - lastTime < FRAME_INTERVAL) return;
        lastTime = time;

        ctx.clearRect(0, 0, width, height);
        ctx.font = `600 ${CELL_SIZE}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const waveTime = time * 0.0025;

        for (let y = 0; y < height; y += CELL_SIZE) {
          for (let x = 0; x < width; x += CELL_SIZE) {
            const idx = (y * width + x) * 4;
            const r = imageData[idx];
            const g = imageData[idx + 1];
            const b = imageData[idx + 2];
            const a = imageData[idx + 3];

            if (a < 25) continue;

            // Invert luminance for light theme: darker pixels = denser blue glyphs
            const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const wave = Math.sin(x * 0.03 + y * 0.02 - waveTime) * 0.08;
            const darkness = Math.min(1, Math.max(0, 1 - luminance + wave));

            const glyphIndex = Math.min(
              GLYPHS.length - 1,
              Math.floor(darkness * GLYPHS.length)
            );
            const glyph = GLYPHS[glyphIndex];
            if (glyph === ' ') continue;

            ctx.fillStyle =
              darkness > 0.45
                ? `rgba(0, 125, 228, ${0.35 + darkness * 0.65})`
                : `rgba(147, 197, 253, ${0.45 + darkness * 0.55})`;

            ctx.fillText(glyph, x + CELL_SIZE / 2, y + CELL_SIZE / 2);
          }
        }

      };

      rafId = requestAnimationFrame(render);
    };

    return () => {
      isMounted = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      {/* Soft blue glow behind phone */}
      <div className="pointer-events-none absolute -inset-6 rounded-[3rem] bg-[#E6F2FD] blur-2xl" />

      <div className="relative w-[280px] sm:w-[320px] md:w-[340px]">
        {/* ASCII Dithering layer */}
        <motion.canvas
          ref={canvasRef}
          animate={{
            opacity: revealed ? 0.35 : 1,
            scale: revealed ? 1.03 : 1,
          }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="block w-full rounded-[2.5rem]"
        />

        {/* Real phone emerging on top of the ASCII effect */}
        <motion.img
          src="/images/phone-mockup.png"
          alt="Rento mobile app preview"
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          animate={
            revealed
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 28, scale: 0.94 }
          }
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_24px_48px_rgba(0,125,228,0.22)]"
        />
      </div>
    </div>
  );
}
