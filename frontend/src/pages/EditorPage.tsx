import React from 'react';
import { Layout } from '../components/layout/Layout';
import { useAppStore } from '../store/useAppStore';
import { ImageProcessor } from '../components/upload/ImageProcessor';
import { ParallaxScene } from '../components/parallax/ParallaxScene';
import { SettingsPanel } from '../components/controls/SettingsPanel';
import { ExportPanel } from '../components/export/ExportPanel';
import { useParallaxEngine } from '../hooks/useParallaxEngine';
import { useMedia } from '../hooks/useMedia';
import { Button } from '../components/ui/Button';
import { generateDepthMap } from '../services/depthEstimation';
import { extractLayers } from '../services/segmentation';

export const EditorPage: React.FC = () => {
  const { layers, setOriginalImage, setLayers, resetProject } = useAppStore();
  const parallax = useParallaxEngine();
  const media = useMedia();

  const hasLayers = layers.foreground && layers.midground && layers.background;

  const handleCameraImport = async () => {
    const result = await media.pickImage('prompt');
    if (result.webPath && result.file) {
      // Process picked image using similar pipeline as ImageProcessor
      resetProject();
      setOriginalImage(result.webPath);
      
      const originalImage = new Image();
      originalImage.src = result.webPath;
      originalImage.onload = async () => {
        const depthMapUrl = await generateDepthMap(originalImage);
        setLayers({ depthMap: depthMapUrl });

        const depthImage = new Image();
        depthImage.src = depthMapUrl;
        depthImage.onload = async () => {
          const extracted = await extractLayers(originalImage, depthImage);
          setLayers({
            foreground: extracted.foreground,
            midground: extracted.midground,
            background: extracted.background,
          });
        };
      };
    }
  };

  return (
    <Layout>
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col lg:flex-row gap-8 items-stretch">
        
        {/* Left Side: Settings & Controls Panel */}
        <div className="w-full lg:w-80 flex flex-col gap-6 shrink-0">
          
          {hasLayers && (
            <div className="flex justify-between items-center bg-slate-900/40 border border-white/5 p-4 rounded-xl backdrop-blur-md">
              <span className="text-xs font-semibold text-slate-300">Active Design</span>
              <Button variant="glass" size="sm" className="text-xs" onClick={resetProject}>
                Reset Canvas
              </Button>
            </div>
          )}

          {hasLayers ? (
            <>
              <SettingsPanel />
              <ExportPanel />
            </>
          ) : (
            <div className="h-full flex flex-col justify-center p-8 bg-slate-900/20 border border-dashed border-slate-800 rounded-2xl text-center space-y-4">
              <h3 className="text-sm font-semibold text-slate-300">Upload Image</h3>
              <p className="text-xs text-slate-500">
                To start, upload an image or import directly from camera/gallery.
              </p>
              <Button variant="neon" size="sm" className="w-full" onClick={handleCameraImport}>
                Import from device
              </Button>
            </div>
          )}
        </div>

        {/* Right Side: Visual Preview / Upload DropZone */}
        <div className="flex-1 flex flex-col gap-6 min-h-[500px]">
          {hasLayers ? (
            <div className="flex-1 relative flex flex-col min-h-0">
              <div className="absolute top-4 left-4 z-10 flex gap-2">
                <span className="bg-slate-950/80 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full text-[10px] font-medium text-cyan-400 animate-pulse">
                  3D Engine Live
                </span>
                {parallax.isMobile && (
                  <span className="bg-slate-950/80 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full text-[10px] font-medium text-purple-400">
                    Gyro Active
                  </span>
                )}
              </div>

              {/* Parallax scene canvas wrapper */}
              <div className="flex-1 rounded-2xl overflow-hidden min-h-[400px]">
                <ParallaxScene parallaxX={parallax.x} parallaxY={parallax.y} />
              </div>

              {/* Device Permission Call for mobile device gyro */}
              {parallax.isMobile && !parallax.sensors.permissionGranted && (
                <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4 z-20">
                  <h3 className="text-lg font-bold text-white">Device Orientation Access</h3>
                  <p className="text-xs text-slate-400 max-w-xs">
                    Please approve motion access to render active live wallpapers via device tilt angles.
                  </p>
                  <Button variant="neon" onClick={parallax.sensors.requestPermission}>
                    Grant Access
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="w-full max-w-lg">
                <ImageProcessor onSuccess={() => {}} />
              </div>
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
};
