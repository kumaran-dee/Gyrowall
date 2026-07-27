import React, { useRef, useEffect } from 'react';
import { useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface ParallaxLayerProps {
  textureUrl: string;
  zDepth: number;         // Static Z depth position
  movementFactor: number;  // Multiplier for parallax displacement
  parallaxX: number;       // Interpolated horizontal movement from engine
  parallaxY: number;       // Interpolated vertical movement from engine
  blurAmount: number;      // CSS-style blur applied dynamically
}

export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  textureUrl,
  zDepth,
  movementFactor,
  parallaxX,
  parallaxY,
  blurAmount,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useLoader(THREE.TextureLoader, textureUrl);
  const { viewport } = useThree();

  useEffect(() => {
    if (texture) {
      texture.minFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
    }
  }, [texture]);

  // Adjust layer scaling so it slightly overflows the viewport
  // This ensures no raw borders show when tilting/sliding the images
  const aspect = texture.image ? texture.image.width / texture.image.height : 1.6;
  const viewportAspect = viewport.width / viewport.height;
  
  let scaleX = viewport.width;
  let scaleY = viewport.height;

  if (aspect > viewportAspect) {
    scaleX = viewport.height * aspect;
  } else {
    scaleY = viewport.width / aspect;
  }

  // Add small extra scale padding (e.g. 15% extra) to accommodate shifts
  const paddingFactor = 1.15;
  scaleX *= paddingFactor;
  scaleY *= paddingFactor;

  // Apply parallax displacements relative to static depth and dynamic movement factors
  useEffect(() => {
    if (meshRef.current) {
      // Background layers move in opposition, foregrounds track movement
      const targetX = parallaxX * movementFactor * 0.5;
      const targetY = -parallaxY * movementFactor * 0.5; // Invert vertical to match natural tilt feel

      meshRef.current.position.x = targetX;
      meshRef.current.position.y = targetY;
    }
  }, [parallaxX, parallaxY, movementFactor]);

  return (
    <mesh ref={meshRef} position={[0, 0, zDepth]}>
      <planeGeometry args={[scaleX, scaleY]} />
      <meshBasicMaterial
        map={texture}
        transparent={true}
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  );
};
