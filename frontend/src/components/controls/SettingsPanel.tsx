import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { Slider } from '../ui/Slider';
import { Toggle } from '../ui/Toggle';
import { GlassCard } from '../ui/GlassCard';

export const SettingsPanel: React.FC = () => {
  const { settings, updateSettings, projectName, setProjectName } = useAppStore();

  return (
    <GlassCard className="p-6 space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Wallpaper Title
        </label>
        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl text-sm font-medium glass-input text-slate-200"
          placeholder="Untitled Wallpaper"
        />
      </div>

      <div className="h-px bg-slate-800/80" />

      <div className="space-y-5">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Parallax Physics
        </h4>

        <Slider
          label="Depth Strength"
          min={5}
          max={100}
          value={settings.depthStrength}
          onChange={(val) => updateSettings({ depthStrength: val })}
          suffix="%"
        />

        <Slider
          label="Movement Speed"
          min={0.2}
          max={5.0}
          step={0.1}
          value={settings.movementSpeed}
          onChange={(val) => updateSettings({ movementSpeed: val })}
          suffix="x"
        />

        <Slider
          label="Tilt Perspective"
          min={5}
          max={45}
          value={settings.perspectiveAngle}
          onChange={(val) => updateSettings({ perspectiveAngle: val })}
          suffix="°"
        />

        <Slider
          label="Animation Smoothness (Damping)"
          min={0.01}
          max={0.3}
          step={0.01}
          value={settings.smoothness}
          onChange={(val) => updateSettings({ smoothness: val })}
        />
      </div>

      <div className="h-px bg-slate-800/80" />

      <div className="space-y-4">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Post Processing
        </h4>

        <Slider
          label="Bokeh Blur Amount"
          min={0}
          max={20}
          value={settings.blurAmount}
          onChange={(val) => updateSettings({ blurAmount: val })}
          suffix="px"
        />

        <Toggle
          label="Invert Depth Map"
          checked={settings.invertDepth}
          onChange={(val) => updateSettings({ invertDepth: val })}
          description="Invert foreground and background elements"
        />
      </div>
    </GlassCard>
  );
};
