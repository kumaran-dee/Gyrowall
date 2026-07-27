import { useState, useEffect } from 'react';

export interface GyroscopeOrientation {
  x: number; // Normalized target X movement
  y: number; // Normalized target Y movement
  isSupported: boolean;
  permissionGranted: boolean;
  requestPermission: () => Promise<boolean>;
}

export const useGyroscope = (): GyroscopeOrientation => {
  const [orientation, setOrientation] = useState({ x: 0, y: 0 });
  const [isSupported, setIsSupported] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    // Check if DeviceOrientationEvent is available
    if (window.DeviceOrientationEvent) {
      setIsSupported(true);
      
      // If permission is not required (e.g. Android or older iOS)
      if (
        typeof (DeviceOrientationEvent as any).requestPermission !== 'function'
      ) {
        setPermissionGranted(true);
        window.addEventListener('deviceorientation', handleOrientation);
      }
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  const handleOrientation = (event: DeviceOrientationEvent) => {
    const { beta, gamma } = event;
    if (beta === null || gamma === null) return;

    // Normal range: beta (tilt front/back) -45 to 45 degrees, gamma (tilt left/right) -45 to 45 degrees
    // Clamp and map to [-1, 1] range
    const maxAngle = 30;
    const x = Math.max(-1, Math.min(1, gamma / maxAngle));
    const y = Math.max(-1, Math.min(1, (beta - 45) / maxAngle)); // Offset by typical holding angle (45 degrees)

    setOrientation({ x, y });
  };

  const requestPermission = async (): Promise<boolean> => {
    if (
      typeof (DeviceOrientationEvent as any).requestPermission === 'function'
    ) {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        if (permissionState === 'granted') {
          setPermissionGranted(true);
          window.addEventListener('deviceorientation', handleOrientation);
          return true;
        }
      } catch (error) {
        console.error('Error requesting DeviceOrientation permission:', error);
      }
      return false;
    }
    
    // No permission needed
    setPermissionGranted(true);
    return true;
  };

  return {
    ...orientation,
    isSupported,
    permissionGranted,
    requestPermission,
  };
};
