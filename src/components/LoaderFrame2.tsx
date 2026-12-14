import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function LoaderFrame2() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 3900);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex h-screen w-screen items-center justify-center overflow-hidden bg-white"
          data-node-id="33:1038"
          data-name="2"
        >
      {/* Camera zoom-out animation */}
      <motion.div
        className="relative aspect-video max-h-[1080px] w-full max-w-[1920px]"
        style={{
          transformOrigin: '10% 30%',
          willChange: 'transform',
        }}
        initial={{ scale: 5.2, x: '4%', y: '18%' }}
        animate={{ scale: 1, x: '0%', y: '0%' }}
        transition={{ duration: 3.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Orthographic 3D tilt without perspective distortion */}
        <div className="relative h-full w-full">
          <div
            className="absolute"
            style={{
              left: '5.5%',
              top: '34.5%',
              width: '90.5%',
              aspectRatio: '1738 / 430',
              transform:
                'rotateX(32.3087deg) rotateY(12.7464deg) rotateZ(-2.3176deg)',
            }}
          >
            {/* Exact RENTO SVG from Figma node 33:1038 */}
            <img
              src="/images/rento-wordmark.svg"
              alt="RENTO"
              className="pointer-events-none block h-full w-full select-none"
            />

            {/* Snowboarder gliding along the top edge and tipping/falling off the end of O */}
            <motion.div
              className="pointer-events-none absolute bottom-[96%] left-[1%] w-[8.5%]"
              style={{ willChange: 'transform, opacity' }}
              initial={{ x: '0%', y: '0%', rotate: 15.14, opacity: 1 }}
              animate={{
                x: ['0%', '1040%', '1125%', '1190%', '1245%'],
                y: ['0%', '0%', '16%', '110%', '560%'],
                rotate: [15.14, 15.14, 28, 52, 76],
                opacity: [1, 1, 1, 1, 0],
              }}
              transition={{
                duration: 3.8,
                times: [0, 0.72, 0.8, 0.89, 1],
                ease: ['linear', 'easeInOut', 'easeInOut', 'easeIn'],
              }}
            >
              <img
                src="/images/snowboarder.svg"
                alt="Snowboarder"
                className="block h-auto w-full"
              />
            </motion.div>
          </div>
        </div>
      </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
