# Gyrowall 3D — 3D Photo Live Wallpaper Creator

Gyrowall 3D is a premium, Apple-inspired full-stack web application that allows users to transform any flat 2D photograph (JPEG, PNG, WebP) into an interactive 3D live wallpaper. 

By executing a client-side computer-vision analysis in the browser, Gyrowall automatically calculates a depth map and segments the image into separate depth planes (**Foreground**, **Midground**, and **Background**). It then renders them dynamically inside a WebGL/Three.js scene responding smoothly to desktop mouse movements or mobile gyroscope orientation changes.

---

## Technical Stack

| Area | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, TypeScript, Tailwind CSS v4, Zustand, Framer Motion, Three.js, React Three Fiber (R3F) |
| **Backend** | Node.js, Express.js, TypeScript, Prisma ORM, JWT, Sharp |
| **Database** | PostgreSQL, Prisma Schema |
| **Parallax Engine** | RequestAnimationFrame, LERP damping interpolation, DeviceOrientation API, 3D WebGL meshes |

---

## Key Features

1. **AI-Driven Client-Side Saliency Separation**: Instantly maps depth contours and segments elements into three distinct depth layers.
2. **GPU-Accelerated WebGL Parallax Engine**: Renders interactive 3D depth displacements.
3. **Advanced Settings Sidebar**: Adjust depth speed, perspective limits, parallax physics (friction/damping), and focal blurs.
4. **Offline HTML Package Export**: Downloads a single-file, offline-ready HTML package including baked base64 layers and interaction scripts. Run your wallpaper anywhere!
5. **Project Clouds**: Secure registration, login, and project cloud synchronization.

---

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Docker](https://www.docker.com/) (Optional, for database setup)

### 1. Database Setup
If using Docker, start the pre-configured PostgreSQL container from the root directory:
```bash
docker-compose up -d
```
This launches a Postgres instance on port `5432` with username `postgres`, password `postgres`, and database name `gyrowall`.

### 2. Backend Configuration & Run
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies (already completed in workspace):
   ```bash
   npm install
   ```
3. Generate database client and push the schema to the database:
   ```bash
   # Generates Prisma client
   npm run db:generate

   # Applies migration schema to PostgreSQL database
   npx prisma db push
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
The backend API starts running on `http://localhost:3001`.

### 3. Frontend Configuration & Run
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Start the Vite React development server:
   ```bash
   npm run dev
   ```
The frontend application starts running on `http://localhost:5173`. Open this URL in your web browser.

---

## Standalone Wallpaper Export
When you click **Live Wallpaper Package** in the Editor, Gyrowall downloads a single, offline HTML file containing:
- Base64 embedded layer textures (no external image hosting needed).
- Responsive full-screen CSS.
- Normalized mouse/gyro interaction tracking scripts.

You can set this standalone file as an interactive background using tools like Wallpaper Engine, Webpage wallpaper wrappers, or host it publicly.
