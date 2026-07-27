import React from 'react';
import { motion } from 'framer-motion';

interface LoadingOverlayProps {
  isVisible: boolean;
  statusText?: string;
  progress?: number;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isVisible,
  statusText = 'AI processing in progress...',
  progress,
}) => {
  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center z-50 p-6">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Animated AI Core Loader */}
        <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-full border border-sky-500/20"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
          />
          <motion.div
            className="absolute inset-2 rounded-full border-t-2 border-r-2 border-brand-500"
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
          />
          <motion.div
            className="absolute inset-5 rounded-full border-b-2 border-neon-purple"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
          />
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-500 to-neon-purple animate-pulse" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gradient-premium tracking-wide">
            {statusText}
          </h3>
          <p className="text-xs text-slate-400">
            Automatically separating depth layers (Foreground, Midground, Background)
          </p>
        </div>

        {progress !== undefined && (
          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-white/5">
            <motion.div
              className="h-full bg-gradient-to-r from-brand-500 via-sky-400 to-neon-purple"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
