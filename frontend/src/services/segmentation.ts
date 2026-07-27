/**
 * Image Layer Segmentation Service
 * Separates an image into Foreground, Midground, and Background layers
 * using the generated depth map. Applies alpha feathering to avoid harsh boundaries.
 */

export interface ExtractedLayers {
  foreground: string;
  midground: string;
  background: string;
}

export function extractLayers(
  imageElement: HTMLImageElement,
  depthMapElement: HTMLImageElement
): Promise<ExtractedLayers> {
  return new Promise((resolve, reject) => {
    try {
      const width = imageElement.naturalWidth;
      const height = imageElement.naturalHeight;

      // Create canvases for extracting layers
      const fgCanvas = document.createElement('canvas');
      const mgCanvas = document.createElement('canvas');
      const bgCanvas = document.createElement('canvas');

      [fgCanvas, mgCanvas, bgCanvas].forEach((canvas) => {
        canvas.width = width;
        canvas.height = height;
      });

      const fgCtx = fgCanvas.getContext('2d');
      const mgCtx = mgCanvas.getContext('2d');
      const bgCtx = bgCanvas.getContext('2d');

      const imgCanvas = document.createElement('canvas');
      imgCanvas.width = width;
      imgCanvas.height = height;
      const imgCtx = imgCanvas.getContext('2d');

      const depthCanvas = document.createElement('canvas');
      depthCanvas.width = width;
      depthCanvas.height = height;
      const depthCtx = depthCanvas.getContext('2d');

      if (!fgCtx || !mgCtx || !bgCtx || !imgCtx || !depthCtx) {
        throw new Error('Canvas 2D Context initialization failed');
      }

      // Draw sources
      imgCtx.drawImage(imageElement, 0, 0, width, height);
      depthCtx.drawImage(depthMapElement, 0, 0, width, height);

      const imgData = imgCtx.getImageData(0, 0, width, height);
      const depthData = depthCtx.getImageData(0, 0, width, height);

      const fgData = fgCtx.createImageData(width, height);
      const mgData = mgCtx.createImageData(width, height);
      const bgData = bgCtx.createImageData(width, height);

      const rawImg = imgData.data;
      const rawDepth = depthData.data;

      // Define depth threshold bands (0 to 255)
      // Foreground: high depth values (closer to camera)
      // Midground: mid depth values
      // Background: low depth values (farther away)
      const BG_THRESHOLD = 85;
      const FG_THRESHOLD = 170;

      // Feathering range to smooth layer transitions
      const FEATHER = 25;

      for (let i = 0; i < rawImg.length; i += 4) {
        const r = rawImg[i];
        const g = rawImg[i + 1];
        const b = rawImg[i + 2];
        const a = rawImg[i + 3];

        // Depth value (since grayscale, read R channel)
        const depth = rawDepth[i];

        // 1. Calculate Background Layer alpha
        let bgAlpha = 0;
        if (depth <= BG_THRESHOLD) {
          bgAlpha = a;
        } else if (depth < BG_THRESHOLD + FEATHER) {
          // Fade out background
          const t = (depth - BG_THRESHOLD) / FEATHER;
          bgAlpha = Math.round(a * (1.0 - t));
        }

        // 2. Calculate Midground Layer alpha
        let mgAlpha = 0;
        if (depth > BG_THRESHOLD - FEATHER && depth < FG_THRESHOLD + FEATHER) {
          if (depth <= BG_THRESHOLD) {
            // Fade in midground from background boundary
            const t = (BG_THRESHOLD - depth) / FEATHER;
            mgAlpha = Math.round(a * (1.0 - t));
          } else if (depth >= FG_THRESHOLD) {
            // Fade out midground to foreground boundary
            const t = (depth - FG_THRESHOLD) / FEATHER;
            mgAlpha = Math.round(a * (1.0 - t));
          } else {
            // Fully midground
            mgAlpha = a;
          }
        }

        // 3. Calculate Foreground Layer alpha
        let fgAlpha = 0;
        if (depth >= FG_THRESHOLD) {
          fgAlpha = a;
        } else if (depth > FG_THRESHOLD - FEATHER) {
          // Fade in foreground
          const t = (depth - (FG_THRESHOLD - FEATHER)) / FEATHER;
          fgAlpha = Math.round(a * t);
        }

        // Apply pixels and alphas to the layer images
        // Background
        bgData.data[i] = r;
        bgData.data[i + 1] = g;
        bgData.data[i + 2] = b;
        bgData.data[i + 3] = bgAlpha;

        // Midground
        mgData.data[i] = r;
        mgData.data[i + 1] = g;
        mgData.data[i + 2] = b;
        mgData.data[i + 3] = mgAlpha;

        // Foreground
        fgData.data[i] = r;
        fgData.data[i + 1] = g;
        fgData.data[i + 2] = b;
        fgData.data[i + 3] = fgAlpha;
      }

      fgCtx.putImageData(fgData, 0, 0);
      mgCtx.putImageData(mgData, 0, 0);
      bgCtx.putImageData(bgData, 0, 0);

      // Now expand/dilate backgrounds and midgrounds slightly to hide parallax gaps.
      // This is a canvas-level layer expansion to prevent transparent edges when shifting.
      expandLayer(bgCtx, bgCanvas, width, height, 15);
      expandLayer(mgCtx, mgCanvas, width, height, 8);

      resolve({
        foreground: fgCanvas.toDataURL('image/png'),
        midground: mgCanvas.toDataURL('image/png'),
        background: bgCanvas.toDataURL('image/png'),
      });
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Procedural layer dilator/expander to fill gaps
 * Minimizes background/midground visual gaps when layers move under mouse/gyro controls.
 */
function expandLayer(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  offset: number
) {
  // Simple technique: Draw the canvas offset slightly in 8 cardinal directions to duplicate edges and overlap
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = width;
  tempCanvas.height = height;
  const tempCtx = tempCanvas.getContext('2d');
  if (!tempCtx) return;

  // Copy current canvas
  tempCtx.drawImage(canvas, 0, 0);

  // Clear original
  ctx.clearRect(0, 0, width, height);

  // Redraw slightly larger or offset
  ctx.save();
  ctx.globalAlpha = 0.5;
  
  // Render offset shadows to fill gap
  for (let x = -offset; x <= offset; x += offset / 2 || 1) {
    for (let y = -offset; y <= offset; y += offset / 2 || 1) {
      ctx.drawImage(tempCanvas, x, y, width, height);
    }
  }
  ctx.restore();

  // Draw core layer crisp on top
  ctx.drawImage(tempCanvas, 0, 0);
}
