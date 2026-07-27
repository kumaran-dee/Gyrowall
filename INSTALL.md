# Deploying & Installing GyroWall 3D

This document provides deployment guidelines to distribute GyroWall 3D as a Web Progressive Web App (PWA) and an installable native Android App.

---

## 1. Web Progressive Web App (PWA)

GyroWall 3D is configured as a fully compliant Progressive Web App.

### Web Deployment
1. Build the production files:
   ```bash
   cd frontend
   npm run build
   ```
2. Upload the `frontend/dist/` directory to any static web hosting provider (e.g., Netlify, Vercel, Firebase Hosting, Cloudflare Pages, or Nginx).
3. Ensure you serve assets over secure **HTTPS**. PWAs and sensor APIs will *not* initialize on unsecured HTTP connections (except localhost).

### Client Installation
- **Mobile Safari (iOS)**: Open your hosted website, click the **Share** button, and choose **Add to Home Screen**.
- **Mobile Chrome (Android)**: Open your hosted website. A banner saying **Add GyroWall 3D to Home Screen** will slide up from the bottom. Click it to install.
- **Desktop Chrome / Edge**: Click the **PWA Install icon** in the right corner of the address bar.

---

## 2. Android App (Sideloading APK)

To test the mobile app on a physical device before compiling a release version:
1. Generate the debug package following [BUILD_APK.md](BUILD_APK.md).
2. Transfer `app-debug.apk` to your phone via USB cable, email, or a cloud drive.
3. On your Android device, open a File Manager application and tap the transferred `.apk` file.
4. If prompted, approve **Install from unknown sources** in your device security settings.
5. Tap **Install** to finish sideloading.

---

## 3. Server Deployment (Backend Cloud Sync)

To enable cloud backup sync for project settings:
1. Spin up the database container on your server:
   ```bash
   docker-compose up -d
   ```
2. Configure environmental variables on your hosting machine. (See [backend/.env.example](backend/.env.example)).
3. Point your frontend configuration to target your hosted backend URL:
   - Modify the proxy server target or Axios baseUrl mapping.
