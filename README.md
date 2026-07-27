# GyroWall 3D — 3D Photo Live Wallpaper Creator (Android & Web)

GyroWall 3D is a premium, Apple-inspired full-stack application that transforms flat 2D photographs into immersive, responsive 3D parallax wallpapers. 

By executing a client-side depth analysis in the browser, GyroWall segment images into **Foreground**, **Midground**, and **Background** layers. It renders these layers dynamically inside a WebGL context responding to desktop mouse movements or mobile gyroscope orientation sensors.

This project is packaged as an installable **Android Application** (via Capacitor) and a Progressive Web App (**PWA**), offering complete offline saving capabilities.

---

## Technical Stack & Architecture

| Area | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, TypeScript, Tailwind CSS v4, Zustand, Framer Motion, Three.js, React Three Fiber (R3F) |
| **Mobile Native** | Capacitor 6, Android Native Wrapper, Capacitor Motion (Sensors), Capacitor Camera (Gallery) |
| **Offline Cache** | Vite PWA Service Workers, Workbox runtime cache, Capacitor Preferences |
| **Backend & DB** | Node.js, Express.js, TypeScript, Prisma ORM, JWT, Sharp, PostgreSQL database |
| **CI/CD** | GitHub Actions APK Automatic Compiler |

---

## Key Features

1. **AI-Driven Saliency Separation**: Instantly separates elements into 3 depth layers.
2. **Capacitor Mobile Integration**: Direct native camera/gallery import dialogs and native accelerometer/gyroscope sensor tracking.
3. **Offline-First Storage**: Saves designs locally to device memory if offline, with background cloud synchronization when connected.
4. **Vite PWA Offline Support**: Fully installable on iOS, Android, and Desktop browsers.
5. **Standalone HTML Package Export**: Downloads a single-file, offline HTML bundle with baked textures and interactive scripting.
6. **Automatic APK Build Pipeline**: Continuous integration setup to build android packages automatically on pushes.

---

## Folder Structure

```
Gyrowall/
├── frontend/               # React client and mobile app wrapper
│   ├── android/            # Capacitor native Android app directory
│   ├── src/
│   │   ├── components/     # UI forms, glass card sliders, canvas scenes
│   │   ├── hooks/          # useSensors, useMedia, useProjectSync
│   │   ├── pages/          # Landing, Editor, Dashboard, Auth screens
│   │   └── services/       # Depth calculation, canvas segmenters, export tools
│   ├── capacitor.config.ts # Capacitor configuration
│   └── vite.config.ts      # Vite PWA builder
├── backend/                # Express index server, upload API routes
├── database/               # Prisma configuration schemas
└── .github/workflows/
    └── android-build.yml   # GitHub actions build script
```

---

## Getting Started

### Manual Guides
- **Installation & Setup**: Follow the general setup guidelines in [README.md](README.md).
- **Sideloading & Hosting**: See [INSTALL.md](INSTALL.md) to run on Web or install on mobile.
- **Compiling Android APK**: See [BUILD_APK.md](BUILD_APK.md) to create native builds locally.

---

## Standalone Wallpaper Export
Click **Live Wallpaper Package** in the Editor to download a standalone HTML file containing:
- Base64 embedded layer textures (no external image hosting needed).
- Responsive full-screen CSS.
- Normalized mouse/gyro interaction tracking scripts.
Use this file as an interactive background using desktop tools (e.g. Wallpaper Engine).
