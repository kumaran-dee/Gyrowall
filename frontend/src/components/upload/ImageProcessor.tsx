import React, { useState } from 'react';
import { DropZone } from './DropZone';
import { LoadingOverlay } from '../ui/LoadingOverlay';
import { generateDepthMap } from '../../services/depthEstimation';
import { extractLayers } from '../../services/segmentation';
import { useAppStore } from '../../store/useAppStore';

interface ImageProcessorProps {
  onSuccess?: () => void;
}

export const ImageProcessor: React.FC<ImageProcessorProps> = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [progress, setProgress] = useState(0);

  const { setOriginalImage, setLayers } = useAppStore();

  const processImage = async (file: File) => {
    setLoading(true);
    setProgress(10);
    setStatusText('Reading uploaded image...');

    try {
      // 1. Convert File to Image Element
      const objectUrl = URL.createObjectURL(file);
      const originalImage = new Image();
      originalImage.src = objectUrl;

      await new Promise<void>((resolve, reject) => {
        originalImage.onload = () => resolve();
        originalImage.onerror = () => reject(new Error('Failed to load image file'));
      });

      setOriginalImage(objectUrl);
      setProgress(30);
      setStatusText('Generating AI depth map...');

      // 2. Run Depth Map Estimation
      const depthMapUrl = await generateDepthMap(originalImage);
      setLayers({ depthMap: depthMapUrl });
      
      setProgress(60);
      setStatusText('Extracting Foreground, Midground, and Background layers...');

      // 3. Load depth map as an image to use for segmentation
      const depthImage = new Image();
      depthImage.src = depthMapUrl;

      await new Promise<void>((resolve, reject) => {
        depthImage.onload = () => resolve();
        depthImage.onerror = () => reject(new Error('Failed to load generated depth map'));
      });

      // 4. Perform segmentation
      const extracted = await extractLayers(originalImage, depthImage);

      setLayers({
        foreground: extracted.foreground,
        midground: extracted.midground,
        background: extracted.background,
      });

      setProgress(100);
      setStatusText('Layers extracted successfully!');
      
      // Short delay to show completion progress bar
      setTimeout(() => {
        setLoading(false);
        if (onSuccess) onSuccess();
      }, 600);
    } catch (error) {
      console.error('Image processing pipeline failed:', error);
      setStatusText('Error: Processing failed. Try another image.');
      setProgress(0);
      setTimeout(() => setLoading(false), 3000);
    }
  };

  return (
    <div className="w-full relative">
      <DropZone onFileSelect={processImage} />
      <LoadingOverlay isVisible={loading} statusText={statusText} progress={progress} />
    </div>
  );
};
