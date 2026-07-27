import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import {
  exportProjectJSON,
  exportLiveWallpaperPackage,
  downloadLayerImage,
} from '../../services/exportService';
import { useProjectSync } from '../../hooks/useProjectSync';

export const ExportPanel: React.FC = () => {
  const { projectName, settings, layers, projectId, setProjectId } = useAppStore();
  const { isAuthenticated } = useAuthStore();
  const { saveProjectLocal } = useProjectSync();
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus('Saving wallpaper...');

    try {
      const project = await saveProjectLocal(projectName, settings, layers, projectId);
      
      // Update store project ID with whichever got allocated (local_ or database uuid)
      setProjectId(project.id);
      
      if (isAuthenticated) {
        if (project.synced) {
          setSaveStatus('Saved locally and synced to cloud!');
        } else {
          setSaveStatus('Saved locally! Cloud sync pending connection.');
        }
      } else {
        setSaveStatus('Saved locally (Offline Mode)!');
      }
    } catch (err: any) {
      console.error(err);
      setSaveStatus('Failed to save project. Check local permissions.');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  const hasLayers = layers.foreground && layers.midground && layers.background;

  return (
    <GlassCard className="p-6 space-y-6">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-200">Export & Share</h3>
        <p className="text-xs text-slate-500">
          Save your creation or download as a standalone interactive wallpaper.
        </p>
      </div>

      <div className="space-y-3">
        {/* Standalone Live Wallpaper */}
        <Button
          variant="neon"
          className="w-full flex items-center justify-between"
          disabled={!hasLayers}
          onClick={() => exportLiveWallpaperPackage(projectName, settings, layers)}
        >
          <span className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span>Live Wallpaper Package</span>
          </span>
          <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full font-normal">
            HTML + JS
          </span>
        </Button>

        {/* Save Local/Cloud */}
        <Button
          variant="primary"
          className="w-full flex items-center justify-center gap-2"
          disabled={!hasLayers}
          isLoading={saving}
          onClick={handleSave}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
            />
          </svg>
          <span>{projectId ? 'Update Project' : 'Save Project'}</span>
        </Button>

        {saveStatus && (
          <div className="text-center text-xs font-medium text-brand-400 animate-pulse">
            {saveStatus}
          </div>
        )}

        <div className="h-px bg-slate-800/80 my-4" />

        {/* Advanced download buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            size="sm"
            className="text-xs"
            onClick={() => exportProjectJSON(projectName, settings, layers)}
          >
            Export JSON
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="text-xs"
            disabled={!hasLayers}
            onClick={() => {
              if (layers.foreground) downloadLayerImage(layers.foreground, 'foreground');
              if (layers.midground) downloadLayerImage(layers.midground, 'midground');
              if (layers.background) downloadLayerImage(layers.background, 'background');
            }}
          >
            Save Layers
          </Button>
        </div>
      </div>
    </GlassCard>
  );
};
