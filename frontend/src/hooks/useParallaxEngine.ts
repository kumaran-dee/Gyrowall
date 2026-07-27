import { useEffect, useRef, useState } from 'react';
import { useSensors } from './useSensors';
import { useAppStore } from '../store/useAppStore';

export interface ParallaxCoordinates {
  x: number; // Interpolated X
  y: number; // Interpolated Y
  targetX: number;
  targetY: number;
  isMobile: boolean;
  sensors: ReturnType<typeof useSensors>;
}

export const useParallaxEngine = (): ParallaxCoordinates => {
  const sensors = useSensors();
  const settings = useAppStore((state) => state.settings);

  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);

  // References to keep values up-to-date in animation frame loop without re-running useEffect
  const currentCoords = useRef({ x: 0, y: 0 });
  const targetCoords = useRef({ x: 0, y: 0 });
  const animFrameId = useRef<number | null>(null);

  // Detect mobile device or platform
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      const isMobileDevice = /android|ipad|iphone|ipod/i.test(userAgent) || sensors.isNative;
      setIsMobile(isMobileDevice);
    };
    checkMobile();
  }, [sensors.isNative]);

  // Update targets based on sensor readings
  useEffect(() => {
    // scale up by movement speed factor
    targetCoords.current.x = sensors.x;
    targetCoords.current.y = sensors.y;
  }, [sensors.x, sensors.y]);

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
    sensors,
  };
};
