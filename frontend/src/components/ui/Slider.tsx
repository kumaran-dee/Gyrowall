import React from 'react';

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
}

export const Slider: React.FC<SliderProps> = ({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  suffix = '',
}) => {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-medium text-slate-400">
        <span>{label}</span>
        <span className="font-mono text-brand-400">
          {value}
          {suffix}
        </span>
      </div>
      <div className="relative flex items-center group">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-slate-800/80 rounded-lg appearance-none cursor-pointer accent-brand-500 focus:outline-none focus:ring-0 group-hover:bg-slate-700/80 transition-colors"
        />
      </div>
    </div>
  );
};
