import { useEffect, useState, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { Motion } from '@capacitor/motion';
import { useMouseParallax } from './useMouseParallax';

export interface SensorData {
  x: number; // Normalized target X movement [-1, 1]
  y: number; // Normalized target Y movement [-1, 1]
  isNative: boolean;
  permissionGranted: boolean;
  requestPermission: () => Promise<boolean>;
}

export const useSensors = (speed: number = 1.0): SensorData => {
  const isNative = Capacitor.isNativePlatform();
  const mouse = useMouseParallax();
  
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [permissionGranted, setPermissionGranted] = useState(false);
  const listenerRef = useRef<any>(null);

  useEffect(() => {
    // On Web (Non-Native), we check if standard DeviceOrientationEvent is available
    // or fallback directly to Mouse movement.
    if (!isNative) {
      setPermissionGranted(true);
      setCoords({ x: mouse.x * speed, y: mouse.y * speed });
      return;
    }

    // On Native mobile platforms, check and init sensors
    checkSensorPermissions();

    return () => {
      removeSensorListener();
    };
  }, [isNative, mouse.x, mouse.y, speed]);

  const checkSensorPermissions = async () => {
    try {
      // Capacitor Motion automatically handles standard permissions.
      // We will attempt to start the listener directly. If it fails, permission is needed.
      await addSensorListener();
      setPermissionGranted(true);
    } catch (err) {
      console.warn('Sensor access requires explicit permission request:', err);
      setPermissionGranted(false);
    }
  };

  const addSensorListener = async () => {
    if (listenerRef.current) return;

    // Use DeviceOrientation from @capacitor/motion
    listenerRef.current = await Motion.addListener('orientation', (event) => {
      const { beta, gamma } = event;
      if (beta === null || gamma === null) return;

      // Normal holding angle offset: beta is tilt front/back (typically 45 deg), gamma is side tilt
      const maxAngle = 30; // clamp angle bounds
      const x = Math.max(-1, Math.min(1, gamma / maxAngle));
      const y = Math.max(-1, Math.min(1, (beta - 45) / maxAngle));

      setCoords({
        x: x * speed,
        y: y * speed,
      });
    });
  };

  const removeSensorListener = () => {
    if (listenerRef.current) {
      listenerRef.current.remove();
      listenerRef.current = null;
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    if (!isNative) return true;

    try {
      // In iOS 13+ or standard mobile browsers/environments, standard permissions apply.
      // Capacitor does a direct native callback setup when setting listeners.
      await addSensorListener();
      setPermissionGranted(true);
      return true;
    } catch (error) {
      console.error('Sensor permissions rejected by device:', error);
      setPermissionGranted(false);
      return false;
    }
  };

  return {
    x: isNative ? coords.x : mouse.x * speed,
    y: isNative ? coords.y : mouse.y * speed,
    isNative,
    permissionGranted: isNative ? permissionGranted : true,
    requestPermission,
  };
};
