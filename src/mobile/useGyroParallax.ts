import { useEffect } from 'react';
import { useMotionValue, useSpring, type MotionValue } from 'framer-motion';

interface DeviceOrientationEventWithPermission extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

interface GyroParallaxResult {
  gyroX: MotionValue<number>;
  gyroY: MotionValue<number>;
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export function useGyroParallax(): GyroParallaxResult {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const gyroX = useSpring(rawX, { stiffness: 70, damping: 22, mass: 0.7 });
  const gyroY = useSpring(rawY, { stiffness: 70, damping: 22, mass: 0.7 });

  useEffect(() => {
    let hasGyroData = false;
    let listeningOrientation = false;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      hasGyroData = true;
      const nx = clamp(e.gamma / 35, -1, 1);
      const ny = clamp((e.beta - 45) / 30, -1, 1);
      rawX.set(nx);
      rawY.set(ny);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (hasGyroData) return;
      const nx = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      const ny = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
      rawX.set(nx);
      rawY.set(ny);
    };

    const startOrientation = () => {
      if (listeningOrientation) return;
      listeningOrientation = true;
      window.addEventListener('deviceorientation', handleOrientation, {
        passive: true,
      });
    };

    const doe = (
      typeof DeviceOrientationEvent !== 'undefined'
        ? DeviceOrientationEvent
        : null
    ) as unknown as DeviceOrientationEventWithPermission | null;

    const needsPermission =
      doe !== null && typeof doe.requestPermission === 'function';

    const handleFirstGesture = () => {
      if (!needsPermission || !doe?.requestPermission) return;
      doe
        .requestPermission()
        .then((res) => {
          if (res === 'granted') {
            startOrientation();
          }
        })
        .catch(() => {});
    };

    if (needsPermission) {
      window.addEventListener('touchstart', handleFirstGesture, {
        once: true,
        passive: true,
      });
      window.addEventListener('click', handleFirstGesture, {
        once: true,
        passive: true,
      });
    } else if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      startOrientation();
    }

    // Fallback for desktop DevTools mobile emulation without real gyroscope sensors
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
    };
  }, [rawX, rawY]);

  return { gyroX, gyroY };
}
