import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  maxSize?: number; // in bytes, default 10MB
}

export const DropZone: React.FC<DropZoneProps> = ({
  onFileSelect,
  maxSize = 10 * 1024 * 1024, // 10MB
}) => {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError(null);

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors[0]?.code === 'file-too-large') {
          setError('File is too large. Max size is 10MB.');
        } else {
          setError('Invalid file type. Only JPG, PNG, and WebP are supported.');
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize,
    multiple: false,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`relative group cursor-pointer border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ${
          isDragActive
            ? 'border-brand-500 bg-brand-500/10'
            : 'border-slate-800 bg-slate-900/20 hover:border-slate-700 hover:bg-slate-900/30'
        }`}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center justify-center space-y-4">
          {/* Animated upload icon */}
          <div className="relative w-16 h-16 flex items-center justify-center bg-slate-900 border border-slate-800 rounded-2xl group-hover:scale-110 group-hover:border-slate-700 transition-all duration-300">
            <svg
              className={`w-8 h-8 text-slate-400 group-hover:text-brand-400 transition-colors ${
                isDragActive ? 'animate-bounce' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5h10.5a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0017.25 4.5H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25z"
              />
            </svg>
          </div>

          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-slate-200">
              {isDragActive ? 'Drop your image here' : 'Drag & drop image here'}
            </h4>
            <p className="text-xs text-slate-500">
              or click to browse from your device
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 text-[10px] text-slate-500 font-medium">
            <span>PNG, JPG, WebP</span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
            <span>Max 10MB</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400"
          >
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
