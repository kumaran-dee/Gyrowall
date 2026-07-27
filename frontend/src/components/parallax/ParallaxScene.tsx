import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ParallaxLayer } from './ParallaxLayer';
import { useAppStore } from '../../store/useAppStore';

interface ParallaxSceneProps {
  parallaxX: number;
  parallaxY: number;
}

export const ParallaxScene: React.FC<ParallaxSceneProps> = ({
  parallaxX,
  parallaxY,
}) => {
  const { layers, settings } = useAppStore();

  const hasLayers = layers.foreground && layers.midground && layers.background;

  if (!hasLayers) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-900/40 border border-white/5 rounded-2xl p-6">
        <svg
          className="w-16 h-16 text-slate-600 mb-4 stroke-1 animate-pulse"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
          />
        </svg>
        <p className="text-sm font-medium">Upload a photo to see the 3D parallax preview</p>
        <p className="text-xs text-slate-500 mt-1">AI will automatically create three layers</p>
      </div>
    );
  }

  // Calculate dynamic movement factors based on depth strength setting
  const strengthFactor = settings.depthStrength / 50; // default 35/50 = 0.7

  const bgFactor = 0.2 * strengthFactor;
  const mgFactor = 0.5 * strengthFactor;
  const fgFactor = 1.0 * strengthFactor;

  return (
    <div className="w-full h-full relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-black">
      <Canvas
        camera={{
          position: [0, 0, 5],
          fov: settings.perspectiveAngle,
          near: 0.1,
          far: 1000,
        }}
        gl={{ antialias: true, alpha: false }}
        className="w-full h-full"
      >
        <color attach="background" args={['#09090b']} />
        <ambientLight intensity={1.5} />
        
        <Suspense fallback={null}>
          {/* Static Z positions stack background in rear, foreground in front */}
          {layers.background && (
            <ParallaxLayer
              textureUrl={layers.background}
              zDepth={-2}
              movementFactor={bgFactor}
              parallaxX={parallaxX}
              parallaxY={parallaxY}
              blurAmount={settings.blurAmount * 0.8}
            />
          )}

          {layers.midground && (
            <ParallaxLayer
              textureUrl={layers.midground}
              zDepth={0}
              movementFactor={mgFactor}
              parallaxX={parallaxX}
              parallaxY={parallaxY}
              blurAmount={settings.blurAmount * 0.4}
            />
          )}

          {layers.foreground && (
            <ParallaxLayer
              textureUrl={layers.foreground}
              zDepth={2}
              movementFactor={fgFactor}
              parallaxX={parallaxX}
              parallaxY={parallaxY}
              blurAmount={settings.blurAmount * 0.1}
            />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};
