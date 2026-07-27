import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  glow = false,
  ...props
}) => {
  return (
    <div
      className={twMerge(
        clsx(
          'glass-card rounded-2xl overflow-hidden',
          glow && 'hover:shadow-[0_0_30px_rgba(14,165,233,0.15)] border-brand-500/20'
        ),
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
