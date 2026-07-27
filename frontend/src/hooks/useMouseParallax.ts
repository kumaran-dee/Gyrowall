import { useState, useEffect } from 'react';

export interface MouseParallax {
  x: number;
  y: number;
}

export const useMouseParallax = (): MouseParallax => {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      
      // Calculate position normalized to [-1, 1]
      // (x / width) * 2 - 1
      const x = (event.clientX / innerWidth) * 2 - 1;
      const y = (event.clientY / innerHeight) * 2 - 1;

      setPosition({ x, y });
    };

    const handleMouseLeave = () => {
      // Smoothly return to center
      setPosition({ x: 0, y: 0 });
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return position;
};
