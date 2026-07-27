import { useEffect, useRef, useState } from 'react';
import { useMouseParallax } from './useMouseParallax';
import { useGyroscope } from './useGyroscope';
import { useAppStore } from '../store/useAppStore';

export interface ParallaxCoordinates {
  x: number; // Interpolated X
  y: number; // Interpolated Y
  targetX: number;
  targetY: number;
  isMobile: boolean;
  gyro: ReturnType<typeof useGyroscope>;
}

export const useParallaxEngine = (): ParallaxCoordinates => {
  const mouse = useMouseParallax();
  const gyro = useGyroscope();
  const settings = useAppStore((state) => state.settings);

  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);

  // References to keep values up-to-date in animation frame loop without re-running useEffect
  const currentCoords = useRef({ x: 0, y: 0 });
  const targetCoords = useRef({ x: 0, y: 0 });
  const animFrameId = useRef<number | null>(null);

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      const isMobileDevice = /android|ipad|iphone|ipod/i.test(userAgent);
      setIsMobile(isMobileDevice);
    };
    checkMobile();
  }, []);

  // Update targets based on device type
  useEffect(() => {
    if (isMobile && gyro.isSupported && gyro.permissionGranted) {
      // Scale up gyro factor slightly for more dynamic responsiveness on mobile devices
      targetCoords.current.x = gyro.x * 1.5;
      targetCoords.current.y = gyro.y * 1.5;
    } else {
      targetCoords.current.x = mouse.x;
      targetCoords.current.y = mouse.y;
    }
  }, [isMobile, mouse.x, mouse.y, gyro.x, gyro.y, gyro.permissionGranted, gyro.isSupported]);

  // RequestAnimationFrame interpolation loop
  useEffect(() => {
    const updateParallax = () => {
      const { smoothness, movementSpeed } = useAppStore.getState().settings;

      const targetX = targetCoords.current.x * movementSpeed;
      const targetY = targetCoords.current.y * movementSpeed;

      // Linear Interpolation (LERP) formula: current += (target - current) * smoothness
      currentCoords.current.x += (targetX - currentCoords.current.x) * smoothness;
      currentCoords.current.y += (targetY - currentCoords.current.y) * smoothness;

      setCoords({
        x: currentCoords.current.x,
        y: currentCoords.current.y,
      });

      animFrameId.current = requestAnimationFrame(updateParallax);
    };

    animFrameId.current = requestAnimationFrame(updateParallax);

    return () => {
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
    };
  }, []);

  return {
    x: coords.x,
    y: coords.y,
    targetX: targetCoords.current.x,
    targetY: targetCoords.current.y,
    isMobile,
    gyro,
  };
};
