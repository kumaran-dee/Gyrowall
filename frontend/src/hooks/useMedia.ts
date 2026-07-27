import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

export interface PickedMedia {
  webPath: string | null;
  file: File | null;
  error: string | null;
}

export const useMedia = () => {
  const isNative = Capacitor.isNativePlatform();

  const pickImage = async (
    source: 'camera' | 'gallery' | 'prompt' = 'prompt'
  ): Promise<PickedMedia> => {
    try {
      let cameraSource = CameraSource.Prompt;
      if (source === 'camera') cameraSource = CameraSource.Camera;
      if (source === 'gallery') cameraSource = CameraSource.Photos;

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: cameraSource,
      });

      if (!image.webPath) {
        throw new Error('Image selection did not return a valid path');
      }

      let file: File | null = null;
      
      // On Web PWA or native, retrieve the Blob/File if we need to upload it to the backend server
      if (image.webPath) {
        const response = await fetch(image.webPath);
        const blob = await response.blob();
        file = new File([blob], `wallpaper_upload_${Date.now()}.png`, {
          type: blob.type,
        });
      }

      return {
        webPath: image.webPath,
        file,
        error: null,
      };
    } catch (err: any) {
      console.warn('Media picking cancelled or failed:', err);
      return {
        webPath: null,
        file: null,
        error: err.message || 'Image selection cancelled',
      };
    }
  };

  return {
    pickImage,
    isNative,
  };
};
