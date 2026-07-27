/**
 * Wallpaper Export Service
 * Provides helper functions to export project metadata as JSON,
 * download generated wallpapers, and bundle a standalone HTML/JS live wallpaper package.
 */

import { WallpaperSettings, WallpaperLayers } from '../store/useAppStore';

// 1. Export settings & layers as a single project JSON file
export function exportProjectJSON(
  projectName: string,
  settings: WallpaperSettings,
  layers: WallpaperLayers
) {
  const dataStr = JSON.stringify({ projectName, settings, layers }, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.download = `${projectName.toLowerCase().replace(/\s+/g, '-')}-project.json`;
  link.href = url;
  link.click();
  
  URL.revokeObjectURL(url);
}

// 2. Download specific layer from base64
export function downloadLayerImage(layerUrl: string, layerName: string) {
  const link = document.createElement('a');
  link.download = `${layerName}.png`;
  link.href = layerUrl;
  link.click();
}

// 3. Export a complete standalone HTML + JS parallax package.
// This allows the user to open a single HTML file on their desktop/mobile and get the wallpaper parallax effect immediately!
export function exportLiveWallpaperPackage(
  projectName: string,
  settings: WallpaperSettings,
  layers: WallpaperLayers
) {
  const bgImage = layers.background || '';
  const mgImage = layers.midground || '';
  const fgImage = layers.foreground || '';

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName} - 3D Live Wallpaper</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body, html {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #000;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #wallpaper-container {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .layer {
      position: absolute;
      width: 115%;
      height: 115%;
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      will-change: transform;
      transition: transform 0.08s ease-out;
    }
    #bg {
      background-image: url("${bgImage}");
      z-index: 1;
    }
    #mg {
      background-image: url("${mgImage}");
      z-index: 2;
    }
    #fg {
      background-image: url("${fgImage}");
      z-index: 3;
    }
    #info-toast {
      position: absolute;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.6);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #fff;
      padding: 12px 20px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      z-index: 10;
      pointer-events: none;
      letter-spacing: 0.5px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.4);
    }
  </style>
</head>
<body>
  <div id="wallpaper-container">
    <div id="bg" class="layer"></div>
    <div id="mg" class="layer"></div>
    <div id="fg" class="layer"></div>
    <div id="info-toast">${projectName} &bull; Gyrowall 3D</div>
  </div>

  <script>
    const bg = document.getElementById('bg');
    const mg = document.getElementById('mg');
    const fg = document.getElementById('fg');

    const depth = ${settings.depthStrength};
    const speed = ${settings.movementSpeed};
    const smoothness = ${settings.smoothness};

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    // Check device type
    const isMobile = /android|ipad|iphone|ipod/i.test(navigator.userAgent);

    if (isMobile) {
      // Gyroscope tracking for mobile
      window.addEventListener('deviceorientation', (e) => {
        const { beta, gamma } = e;
        if (beta === null || gamma === null) return;
        
        // Target normalized range [-1, 1]
        targetX = (gamma / 30) * speed * 1.5;
        targetY = ((beta - 45) / 30) * speed * 1.5;
      });
    } else {
      // Mouse tracking for desktop
      window.addEventListener('mousemove', (e) => {
        targetX = ((e.clientX / window.innerWidth) * 2 - 1) * speed;
        targetY = ((e.clientY / window.innerHeight) * 2 - 1) * speed;
      });
      window.addEventListener('mouseleave', () => {
        targetX = 0;
        targetY = 0;
      });
    }

    // Animation frame render loop
    function animate() {
      // Easing/interpolation: current += (target - current) * smoothness
      currentX += (targetX - currentX) * smoothness;
      currentY += (targetY - currentY) * smoothness;

      const bgStrength = 0.2 * (depth / 50);
      const mgStrength = 0.5 * (depth / 50);
      const fgStrength = 1.0 * (depth / 50);

      // Apply GPU-accelerated translate3d
      bg.style.transform = \`translate3d(\${currentX * bgStrength * 40}px, \${-currentY * bgStrength * 40}px, 0)\`;
      mg.style.transform = \`translate3d(\${currentX * mgStrength * 40}px, \${-currentY * mgStrength * 40}px, 0)\`;
      fg.style.transform = \`translate3d(\${currentX * fgStrength * 40}px, \${-currentY * fgStrength * 40}px, 0)\`;

      requestAnimationFrame(animate);
    }
    
    animate();
  </script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.download = `${projectName.toLowerCase().replace(/\s+/g, '-')}-wallpaper-package.html`;
  link.href = url;
  link.click();
  
  URL.revokeObjectURL(url);
}
