import React from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { useMouseParallax } from '../hooks/useMouseParallax';

export const LandingPage: React.FC = () => {
  const mouse = useMouseParallax();

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-6 py-20 flex flex-col items-center text-center space-y-12">
        
        {/* Apple-style floating badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/60 border border-white/5 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Powered by Browser Computer Vision
          </span>
        </div>

        {/* Hero title */}
        <div className="space-y-4 max-w-4xl">
          <h1 className="font-display font-extrabold text-5xl md:text-7xl leading-none text-white tracking-tight">
            Turn Any Photo Into A{' '}
            <span className="text-gradient-premium">3D Live Wallpaper</span>
          </h1>
          <p className="text-slate-400 text-base md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
            Upload any standard photo. Our AI splits it into layers, computes a depth map, and generates a responsive 3D parallax wallpaper instantly.
          </p>
        </div>

        {/* Interactive CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link to="/editor">
            <Button variant="neon" size="lg" className="w-full sm:w-auto">
              Open Creator Workspace
            </Button>
          </Link>
          <a href="#features">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              Explore Engine Features
            </Button>
          </a>
        </div>

        {/* Premium Interactive Mockup Preview (moves dynamically with mouse) */}
        <div className="w-full max-w-4xl relative pt-12 flex justify-center">
          <div
            className="w-full aspect-[16/9] max-w-3xl rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative bg-slate-900"
            style={{
              perspective: '1000px',
            }}
          >
            {/* Interactive layers simulation */}
            <div
              className="absolute inset-0 transition-transform duration-100 ease-out"
              style={{
                transform: `rotateY(${mouse.x * 12}deg) rotateX(${-mouse.y * 12}deg) scale(1.05)`,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Simulated Background */}
              <div
                className="absolute inset-[-10%] bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-950 flex items-center justify-center"
                style={{
                  transform: 'translateZ(-40px)',
                }}
              >
                <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-sky-500/10 blur-3xl" />
                <div className="absolute bottom-10 right-10 w-44 h-44 rounded-full bg-purple-500/10 blur-3xl" />
              </div>

              {/* Simulated Midground Object */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  transform: 'translateZ(10px)',
                }}
              >
                <div className="w-48 h-48 rounded-3xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-2xl flex items-center justify-center p-6 border border-white/10">
                  <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
                  </svg>
                </div>
              </div>

              {/* Simulated Foreground Element */}
              <div
                className="absolute inset-0 flex items-end justify-between p-10 pointer-events-none"
                style={{
                  transform: 'translateZ(40px)',
                }}
              >
                <div className="bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-xs font-mono text-cyan-400">
                  DEPTH_VAL: 0.92
                </div>
                <div className="bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-xs font-mono text-purple-400">
                  FPS: 60 / GPU
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="w-full pt-20 border-t border-white/5 space-y-16">
          <div className="text-center space-y-4">
            <h2 className="font-display font-bold text-3xl md:text-5xl text-white">
              Packed with Premium Tech
            </h2>
            <p className="text-slate-400 text-sm max-w-lg mx-auto">
              Everything you need to create, preview, and deploy 3D live wallpapers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-white/5 backdrop-blur-md space-y-4">
              <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center border border-sky-500/20 text-brand-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white">Parallax Physics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Smooth interaction physics. Uses high-performance device gyroscopes on mobile and precise mouse coordinates on desktop.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-900/40 border border-white/5 backdrop-blur-md space-y-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20 text-purple-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white">Computer Vision AI</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                No expensive server needed. Deep learning executes inside your browser tab to map depth dimensions and separate layers.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-900/40 border border-white/5 backdrop-blur-md space-y-4">
              <div className="w-10 h-10 rounded-lg bg-pink-500/10 flex items-center justify-center border border-pink-500/20 text-pink-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white">Export Anywhere</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Download a fully self-contained HTML/JS file that works offline. Host it, configure it, or package it for custom desktop launchers.
              </p>
            </div>
          </div>
        </section>

      </div>
    </Layout>
  );
};
