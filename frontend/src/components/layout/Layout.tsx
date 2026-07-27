import React from 'react';
import { Navbar } from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="relative min-h-screen bg-slate-950 flex flex-col overflow-hidden selection:bg-brand-500/20 selection:text-white">
      {/* Animated background mesh glowing effect */}
      <div className="absolute inset-0 bg-mesh opacity-40 pointer-events-none" />
      
      {/* Glow dot design highlights */}
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-500/10 blur-[150px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-neon-purple/5 blur-[150px] pointer-events-none animate-pulse-slow" />

      {/* Main navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 flex flex-col">
        {children}
      </main>
    </div>
  );
};
